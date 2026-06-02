// deno-lint-ignore-file no-explicit-any
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { transcribe } from './whisper.ts';
import { extractFicha } from './extract.ts';
import { corsHeaders } from '../_shared/cors.ts';
import { ProcessingLog } from './log.ts';

interface RequestBody {
  meeting_id: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  let meetingId: string;
  try {
    const body = await req.json() as RequestBody;
    meetingId = body.meeting_id;
    if (!meetingId) throw new Error('meeting_id required');
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supa = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  const fail = async (msg: string) => {
    await supa.from('meetings').update({
      status: 'error',
      error_msg: msg.slice(0, 500),
    }).eq('id', meetingId);
  };

  const log = new ProcessingLog();
  await log.reset(supa, meetingId);  // wipes previous log entries on retry
  await log.append(supa, meetingId, 'started');

  try {
    // 1. Load the meeting row
    const { data: meeting, error: loadErr } = await supa
      .from('meetings')
      .select('id, audio_path, owner')
      .eq('id', meetingId)
      .single();

    if (loadErr || !meeting) {
      throw new Error(`meeting ${meetingId} not found`);
    }
    if (!meeting.audio_path) {
      throw new Error('meeting has no audio_path');
    }

    await log.append(supa, meetingId, 'meeting_loaded');

    // 2. Mark as transcribing
    await supa.from('meetings').update({
      status: 'transcribing',
      status_step: 1,
      error_msg: null,
    }).eq('id', meetingId);

    // 3. Download audio from Storage
    const { data: audioBlob, error: dlErr } = await supa.storage
      .from('audio')
      .download(meeting.audio_path);

    if (dlErr || !audioBlob) {
      throw new Error(`storage download failed: ${dlErr?.message}`);
    }

    await log.append(supa, meetingId, 'audio_downloaded', { bytes: audioBlob.size });

    // 4. Transcribe via Whisper
    const filename = meeting.audio_path.split('/').pop() || 'audio.mp3';
    const whisperStart = Date.now();
    const result = await transcribe(audioBlob, filename);
    await log.append(supa, meetingId, 'whisper_done', {
      ms: Date.now() - whisperStart,
      language: result.language,
      chars: result.text.length,
    });

    // 5. Build raw transcript fallback (no speaker labels yet)
    const whisperText = result.text || result.segments.map((s) => s.text.trim()).join(' ');
    const transcriptFallback = result.segments.map((s) => ['', s.text.trim()]);

    // 6. step 2: extracting — persist raw transcript NOW so it survives Claude failure
    await supa.from('meetings').update({
      status: 'extracting',
      status_step: 2,
      // persist raw Whisper transcript immediately; Claude will overwrite with
      // labelled bilingual version if it succeeds
      transcript_es: transcriptFallback,
      transcript_en: transcriptFallback,
    }).eq('id', meetingId);

    await log.append(supa, meetingId, 'transcript_persisted');

    // 7. Fetch user profile for the meeting owner
    const { data: profile, error: profErr } = await supa
      .from('profiles')
      .select('name, role, about')
      .eq('id', meeting.owner)
      .maybeSingle();

    if (profErr) {
      console.error('[process-meeting] profile fetch failed', profErr);
    }

    // 8. Fetch the meeting's user-provided context
    const { data: meetingFull } = await supa
      .from('meetings')
      .select('context')
      .eq('id', meetingId)
      .single();

    // 9. Call Claude extraction
    const claudeStart = Date.now();
    const ficha = await extractFicha({
      transcript: whisperText,
      userProfile: {
        name: profile?.name ?? '',
        role: profile?.role ?? '',
        about: profile?.about ?? '',
      },
      context: meetingFull?.context ?? '',
    });
    await log.append(supa, meetingId, 'claude_done', {
      ms: Date.now() - claudeStart,
    });

    // 10. step 3 — "armando puntos clave / generando tags" — quick step before final persist
    await supa.from('meetings').update({ status_step: 3 }).eq('id', meetingId);

    // 11. Persist all extracted fields + final status
    await supa.from('meetings').update({
      title_es: ficha.title.es,
      title_en: ficha.title.en,
      summary_es: ficha.summary.es,
      summary_en: ficha.summary.en,
      key_points_es: ficha.key_points.es,
      key_points_en: ficha.key_points.en,
      next_steps_es: ficha.next_steps.es,
      next_steps_en: ficha.next_steps.en,
      tags_es: ficha.tags.es,
      tags_en: ficha.tags.en,
      transcript_es: ficha.transcript.es,
      transcript_en: ficha.transcript.en,
      client_name: ficha.client.name,
      client_company: ficha.client.company,
      client_role: ficha.client.role,
      client_email: ficha.client.email,
      client_phone: ficha.client.phone,
      sentiment: ficha.sentiment,
      meeting_date: ficha.meeting_date,
      status: 'done',
      status_step: 4,
    }).eq('id', meetingId);

    await log.append(supa, meetingId, 'persisted');

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    const msg = (e as Error).message || 'unknown error';
    await log.append(supa, meetingId, 'error', { message: msg.slice(0, 200) }).catch(() => {});
    await fail(msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
