import { useEffect, useRef, useState } from 'react';
import { Icon, Waveform } from '../ui';
import { fmtDuration } from '../utils';
import { RESONA_I18N, type Strings } from '../i18n';

export function MicRecorder({
  t,
  onTranscribed,
  presetText,
}: {
  t: Strings;
  onTranscribed?: (s: string) => void;
  presetText?: string;
}) {
  type Phase = 'idle' | 'rec' | 'transcribing' | 'done';
  const [phase, setPhase] = useState<Phase>(presetText ? 'done' : 'idle');
  const [secs, setSecs] = useState(0);
  const [text, setText] = useState(presetText || '');
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const start = () => {
    setPhase('rec');
    setSecs(0);
    timer.current = setInterval(() => setSecs((s) => s + 1), 1000);
  };
  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    setPhase('transcribing');
    setTimeout(() => {
      const sample =
        t === RESONA_I18N.es
          ? 'Soy consultor de procesos para pymes industriales. Ayudo a equipos de operaciones a ordenar su gestión y reducir costos.'
          : "I'm a process consultant for industrial SMBs. I help operations teams tidy up their workflows and cut costs.";
      setText(sample);
      setPhase('done');
      onTranscribed?.(sample);
    }, 2100);
  };

  return (
    <div className="col" style={{ gap: 18 }}>
      {phase !== 'done' && (
        <div className="mic-stage">
          {phase === 'rec' || phase === 'transcribing' ? (
            <Waveform bars={32} active height={64} />
          ) : (
            <p
              className="muted"
              style={{
                textAlign: 'center',
                maxWidth: 320,
                margin: 0,
                lineHeight: 1.55,
              }}
            >
              {t.obRecPrompt}
            </p>
          )}

          {phase !== 'transcribing' ? (
            <button
              className={`mic-btn ${phase === 'rec' ? 'rec' : ''}`}
              onClick={phase === 'rec' ? stop : start}
            >
              <Icon name={phase === 'rec' ? 'pause' : 'mic'} />
            </button>
          ) : (
            <div
              className="row"
              style={{ gap: 10, color: 'var(--accent)', fontWeight: 700 }}
            >
              <Icon name="loader" className="spin" size={20} /> {t.obTranscribing}
            </div>
          )}

          {phase === 'rec' && (
            <div className="mic-time tnum">{fmtDuration(secs)}</div>
          )}
          {phase === 'idle' && (
            <span className="faint" style={{ fontWeight: 600 }}>
              {t.obTapToStart}
            </span>
          )}
          {phase === 'rec' && (
            <span
              style={{ fontWeight: 700, color: 'var(--danger)' }}
              className="row"
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 99,
                  background: 'var(--danger)',
                  marginRight: 8,
                }}
              />
              {t.obRecording} · {t.obTapToStop}
            </span>
          )}
        </div>
      )}

      {phase === 'done' && (
        <div className="col reveal" style={{ gap: 10 }}>
          <div className="row between">
            <span
              className="row faint"
              style={{ gap: 7, fontWeight: 650, color: 'var(--pos)' }}
            >
              <Icon name="check" size={16} /> {t.obTranscribed}
            </span>
            <button
              className="btn btn-quiet btn-sm"
              onClick={() => {
                setText('');
                setPhase('idle');
              }}
            >
              <Icon name="mic" size={15} /> {t.rerecord}
            </button>
          </div>
          <textarea
            className="input"
            style={{ minHeight: 110 }}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              onTranscribed?.(e.target.value);
            }}
          />
        </div>
      )}
    </div>
  );
}
