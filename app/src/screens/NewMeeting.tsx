import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Card,
  Field,
  Icon,
  MiniWaveLong,
  Waveform,
} from '../ui';
import type { Lang, Meeting } from '../types';
import type { Strings } from '../i18n';
import { fmtDuration, todayISO } from '../utils';

const PROC_STEPS = ['nmStep1', 'nmStep2', 'nmStep3', 'nmStep4'] as const;

interface PickedFile {
  name: string;
  size: number;
  durSecs: number;
}

export function NewMeeting({
  t,
  lang,
  onCancel,
  onDone,
}: {
  t: Strings;
  lang: Lang;
  onCancel: () => void;
  onDone: (m: Meeting) => void;
}) {
  const [file, setFile] = useState<PickedFile | null>(null);
  const [ctx, setCtx] = useState('');
  const [drag, setDrag] = useState(false);
  const [phase, setPhase] = useState<'upload' | 'processing' | 'error'>(
    'upload',
  );
  const [step, setStep] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const pick = (fl: File | { name?: string; size?: number } | null) => {
    if (!fl) return;
    const secs = 600 + Math.floor(Math.random() * 2400);
    setFile({
      name: fl.name || 'reunion.mp3',
      size: fl.size || 4.2 * 1024 * 1024,
      durSecs: secs,
    });
  };

  const fakeSize = (b: number) => (b / 1024 / 1024).toFixed(1) + ' MB';

  const buildMeeting = (): Meeting => {
    // Real UUID — Postgres schema requires `id uuid`, and meetingToRow passes it through.
    const id = crypto.randomUUID();
    const durSecs = file?.durSecs ?? 1800;
    return {
      id,
      sentiment: 'pos',
      isNew: true,
      loaded: todayISO(),
      meetingDate: todayISO(),
      duration: fmtDuration(durSecs),
      durSecs,
      client: {
        name: 'Sofía Iturbe',
        company: 'Helia Comercio',
        role: lang === 'es' ? 'Jefa de Compras' : 'Head of Procurement',
        email: 'sofia@helia.com',
        phone: '',
      },
      tags: {
        es: ['cliente-nuevo', 'e-commerce', 'demo'],
        en: ['new-client', 'e-commerce', 'demo'],
      },
      title: {
        es: 'Reunión con Sofía Iturbe — Helia Comercio',
        en: 'Meeting with Sofía Iturbe — Helia Comercio',
      },
      summary: {
        es:
          'Demo con Helia, un e-commerce de productos para el hogar. Sofía quiere centralizar las minutas de proveedores y dejar de pasar todo a mano. Buena recepción del flujo de subir audio y exportar la ficha. Pidió una prueba con su equipo de compras.',
        en:
          'Demo with Helia, a home-goods e-commerce. Sofía wants to centralize supplier minutes and stop transcribing by hand. Great reception to the upload-and-export flow. She asked for a trial with her procurement team.',
      },
      keyPoints: {
        es: [
          'E-commerce de hogar, varias reuniones con proveedores por semana.',
          'Hoy toman notas a mano y se pierden detalles.',
          'Interesada en exportar a Excel para su seguimiento.',
          'Quiere una prueba con 3 personas de compras.',
        ],
        en: [
          'Home-goods e-commerce, several supplier meetings per week.',
          'Today they take notes by hand and lose details.',
          'Interested in exporting to Excel for their tracking.',
          'Wants a trial with 3 procurement people.',
        ],
      },
      nextSteps: {
        es: [
          { t: 'Habilitar prueba para el equipo de compras', done: false },
          { t: 'Enviar plantilla de export a Excel', done: false },
        ],
        en: [
          { t: 'Enable trial for the procurement team', done: false },
          { t: 'Send Excel export template', done: false },
        ],
      },
      transcript: {
        es: [
          [
            'Sofía',
            'Tenemos muchas reuniones con proveedores y se nos escapan cosas.',
          ],
          ['Vos', 'Subís el audio y te queda todo ordenado y exportable.'],
          ['Sofía', 'Probémoslo con el equipo.'],
        ],
        en: [
          ['Sofía', 'We have lots of supplier meetings and things slip through.'],
          [
            'You',
            "You upload the audio and everything's organized and exportable.",
          ],
          ['Sofía', "Let's try it with the team."],
        ],
      },
    };
  };

  const process = () => {
    setPhase('processing');
    setStep(0);
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const durations = [1400, 1300, 1300, 1100];
    let acc = 0;
    durations.forEach((d, i) => {
      acc += d;
      timers.current.push(setTimeout(() => setStep(i + 1), acc));
    });
    timers.current.push(setTimeout(() => onDone(buildMeeting()), acc + 600));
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
            <Button variant="primary" icon="refresh" onClick={process}>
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
        onChange={(e) => pick(e.target.files?.[0] || null)}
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
            pick(e.dataTransfer.files[0] || { name: 'reunion-cliente.mp3' });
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
            <Button variant="primary" icon="sparkle" onClick={process}>
              {t.nmProcess}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
