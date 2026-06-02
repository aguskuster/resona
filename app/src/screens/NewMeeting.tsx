import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Card,
  Field,
  Icon,
  MiniWaveLong,
  Waveform,
} from '../ui';
import type { Lang } from '../types';
import type { Strings } from '../i18n';
import { fmtDuration } from '../utils';
import { supabase } from '../lib/supabase';
import { uploadAudio, readDuration } from '../lib/audio-upload';

const PROC_STEPS = ['nmStep1', 'nmStep2', 'nmStep3', 'nmStep4'] as const;

interface PickedFile {
  raw: File;
  name: string;
  size: number;
  durSecs: number;
}

export function NewMeeting({
  t,
  lang: _lang,
  onCancel,
  onDone,
}: {
  t: Strings;
  lang: Lang;
  onCancel: () => void;
  onDone: (m: { id: string }) => void;
}) {
  const [file, setFile] = useState<PickedFile | null>(null);
  const [ctx, setCtx] = useState('');
  const [drag, setDrag] = useState(false);
  const [phase, setPhase] = useState<'upload' | 'processing' | 'error'>(
    'upload',
  );
  const [step, setStep] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  // Hold the realtime channel so we can clean up on unmount or cancel
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(
    () => () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    },
    [],
  );

  const pick = async (fl: File | null) => {
    if (!fl) return;
    const durSecs = await readDuration(fl).catch(() => 0);
    setFile({ raw: fl, name: fl.name, size: fl.size, durSecs });
  };

  const fakeSize = (b: number) => (b / 1024 / 1024).toFixed(1) + ' MB';

  const process = async () => {
    if (!file) return;

    setPhase('processing');
    setStep(0);

    // Clean up any existing channel before starting a new one
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    try {
      const { data: authData } = await supabase.auth.getUser();
      const authUser = authData?.user;
      if (!authUser?.id) throw new Error('Not authenticated');

      const { path, durSecs } = await uploadAudio(file.raw, authUser.id);

      const { data: row, error } = await supabase
        .from('meetings')
        .insert({
          owner: authUser.id,
          audio_path: path,
          duration_secs: durSecs,
          duration: fmtDuration(durSecs),
          context: ctx,
          status: 'pending',
          status_step: 0,
          is_new: true,
        })
        .select()
        .single();

      if (error) throw error;

      setStep(row.status_step ?? 0);

      const channel = supabase
        .channel(`meeting-status:${row.id}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'meetings',
            filter: `id=eq.${row.id}`,
          },
          (payload) => {
            const updated = payload.new as { status: string; status_step: number };
            setStep(updated.status_step);
            if (updated.status === 'done') {
              onDone({ id: row.id });
            } else if (updated.status === 'error') {
              setPhase('error');
            }
          },
        )
        .subscribe();

      channelRef.current = channel;

      // Fire-and-forget: errors are surfaced via the meeting row's status='error'
      supabase.functions.invoke('process-meeting', {
        body: { meeting_id: row.id },
      }).then(({ error }) => {
        if (error) console.error('[process-meeting] invoke failed', error);
      });
    } catch {
      setPhase('error');
    }
  };

  if (phase === 'processing') {
    return (
      <div className="main" style={{ maxWidth: 620 }}>
        <Card className="reveal" style={{ padding: 30 }}>
          <div
            className="col"
            style={{
              alignItems: 'center',
              gap: 8,
              marginBottom: 22,
              textAlign: 'center',
            }}
          >
            <h2 className="h2">{t.nmProcessing}</h2>
            <p className="muted" style={{ margin: 0 }}>
              {t.nmProcessingSub}
            </p>
          </div>
          <Waveform bars={48} active height={72} />
          <div className="pbar" style={{ margin: '22px 0 20px' }}>
            <i style={{ width: `${(step / 4) * 100}%` }} />
          </div>
          <div className="psteps">
            {PROC_STEPS.map((s, i) => {
              const state = i < step ? 'done' : i === step ? 'active' : '';
              return (
                <div key={s} className={`pstep ${state}`}>
                  <span className="pst-ic">
                    {state === 'done' ? (
                      <Icon name="checkmini" size={15} strokeWidth={2.6} />
                    ) : state === 'active' ? (
                      <Icon name="loader" className="spin" size={15} />
                    ) : (
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: 99,
                          background: 'currentColor',
                        }}
                      />
                    )}
                  </span>
                  <span className="pst-t">{t[s]}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="main" style={{ maxWidth: 560 }}>
        <Card className="reveal col" style={{ gap: 18, alignItems: 'flex-start' }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              background: 'var(--warn-bg)',
              color: 'var(--warn)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="alert" size={26} />
          </div>
          <div>
            <h2 className="h2">{t.nmErrTitle}</h2>
            <p className="muted" style={{ margin: '8px 0 0', lineHeight: 1.55 }}>
              {t.nmErrSub}
            </p>
          </div>
          <div className="row" style={{ gap: 10 }}>
            <Button variant="primary" icon="refresh" onClick={() => void process()}>
              {t.nmRetry}
            </Button>
            <Button variant="ghost" onClick={() => setPhase('upload')}>
              {t.nmReplace}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="main" style={{ maxWidth: 620 }}>
      <button
        className="btn btn-quiet btn-sm"
        style={{ marginBottom: 14 }}
        onClick={onCancel}
      >
        <Icon name="arrowleft" size={16} /> {t.back}
      </button>
      <h1 className="h1" style={{ marginBottom: 6 }}>
        {t.nmTitle}
      </h1>
      <p className="muted" style={{ marginTop: 0, marginBottom: 24 }}>
        {t.nmSub}
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        style={{ display: 'none' }}
        onChange={(e) => void pick(e.target.files?.[0] ?? null)}
      />

      {!file ? (
        <div
          className={`dropzone ${drag ? 'drag' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            const dropped = e.dataTransfer.files[0];
            if (dropped) void pick(dropped);
          }}
        >
          <div className="dz-ic">
            <Icon name="upload" size={30} />
          </div>
          <div>
            <div className="h3" style={{ marginBottom: 4 }}>
              {t.nmDrop}
            </div>
            <div className="muted">{t.nmDropSub}</div>
          </div>
          <div
            className="row faint"
            style={{ gap: 8, fontSize: 12.5, fontWeight: 600 }}
          >
            MP3 · M4A · WAV
          </div>
        </div>
      ) : (
        <div className="col" style={{ gap: 18 }}>
          <div className="filepill">
            <div className="fp-ic">
              <Icon name="file" size={22} />
            </div>
            <div className="grow col" style={{ gap: 4 }}>
              <div style={{ fontWeight: 700 }}>{file.name}</div>
              <div
                className="faint row"
                style={{ fontSize: 13, fontWeight: 600 }}
              >
                <span className="row" style={{ gap: 6 }}>
                  <Icon name="clock" size={13} />
                  {fmtDuration(file.durSecs)} · {fakeSize(file.size)}
                </span>
              </div>
            </div>
            <button
              className="btn btn-quiet btn-sm"
              onClick={() => setFile(null)}
            >
              {t.nmReplace}
            </button>
          </div>
          <div style={{ paddingTop: 4 }}>
            <MiniWaveLong secs={file.durSecs} />
          </div>
          <Field label={t.nmContext} hint={t.nmContextHint}>
            <textarea
              className="input"
              style={{ minHeight: 72 }}
              placeholder={t.nmContextPh}
              value={ctx}
              onChange={(e) => setCtx(e.target.value)}
            />
          </Field>
          <div className="row between">
            <span
              className="faint row"
              style={{ gap: 7, fontSize: 13, fontWeight: 600 }}
            >
              <Icon name="micoff" size={16} /> {t.nmRecordSoon}
            </span>
            <Button variant="primary" icon="sparkle" onClick={() => void process()}>
              {t.nmProcess}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
