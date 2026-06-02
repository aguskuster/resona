// deno-lint-ignore-file no-explicit-any
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { transcribe } from './whisper.ts';
import { corsHeaders } from '../_shared/cors.ts';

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

    // 4. Transcribe via Whisper
    const filename = meeting.audio_path.split('/').pop() || 'audio.mp3';
    const result = await transcribe(audioBlob, filename);

    // 5. Build a simple transcript: one line per segment, no speaker label yet
    //    (Phase 3 will replace with Claude-structured bilingual transcripts)
    const transcript = result.segments.map((s) => ['', s.text.trim()]);

    // 6. Persist + advance status
    //    For now both _es and _en hold the same transcript (Whisper detected
    //    one language; Claude in Phase 3 will produce true bilingual versions)
    await supa.from('meetings').update({
      transcript_es: transcript,
      transcript_en: transcript,
      status: 'done',
      status_step: 4,
    }).eq('id', meetingId);

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    const msg = (e as Error).message || 'unknown error';
    await fail(msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
