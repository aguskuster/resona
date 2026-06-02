import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  Avatar,
  Button,
  Card,
  Icon,
  InlineEdit,
  Sentiment,
  Tag,
  useToast,
} from '../ui';
import type { IconName } from '../ui';
import type { Lang, Meeting, Sentiment as SentimentValue, ProcessingLogEntry } from '../types';
import type { Strings } from '../i18n';
import { formatDate, relativeDay } from '../utils';
import { Reveal } from './Reveal';
import { exportDoc, exportExcel, fichaToText } from './exports';

// statusStep 0..4 → i18n key for the current sub-step label
const PROC_STEP_LABELS = ['nmStep1', 'nmStep1', 'nmStep2', 'nmStep3', 'nmStep4'] as const;

function SentimentPicker({
  value,
  onChange,
  t,
  options,
}: {
  value: SentimentValue;
  onChange: (v: SentimentValue) => void;
  t: Strings;
  options: SentimentValue[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  return (
    <span style={{ position: 'relative' }} ref={ref}>
      <span style={{ cursor: 'pointer' }} onClick={() => setOpen((o) => !o)}>
        <Sentiment value={value} t={t} />
      </span>
      {open && (
        <div className="menu" style={{ left: 0, top: 38, minWidth: 200 }}>
          {options.map((o) => (
            <button
              key={o}
              className="menu-item"
              onClick={() => {
                onChange(o);
                setOpen(false);
              }}
            >
              <Sentiment value={o} t={t} />
            </button>
          ))}
        </div>
      )}
    </span>
  );
}

function ClientRow({
  t,
  icon,
  label,
  val,
  onChange,
}: {
  t: Strings;
  icon: IconName;
  label: string;
  val: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="kv">
      <span className="kv-ic">
        <Icon name={icon} size={17} />
      </span>
      <div className="col" style={{ gap: 2, minWidth: 0, flex: 1 }}>
        <span className="kv-l">{label}</span>
        <span className="kv-v" style={{ wordBreak: 'break-word' }}>
          <InlineEdit
            value={val}
            onChange={onChange}
            emptyLabel={t.notDetected}
            placeholder={label}
          />
        </span>
      </div>
    </div>
  );
}

export function Ficha({
  t,
  lang,
  meeting,
  userName,
  onBack,
  patch,
  onDelete,
}: {
  t: Strings;
  lang: Lang;
  meeting: Meeting;
  userName: string;
  onBack: () => void;
  patch: (changes: Partial<Meeting>) => void;
  onDelete: (id: string) => void;
}) {
  const toast = useToast();
  const [exportMenu, setExportMenu] = useState(false);
  const [moreMenu, setMoreMenu] = useState(false);
  const [showTr, setShowTr] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [addingTag, setAddingTag] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const m = meeting;

  const isProcessing = m.status && m.status !== 'done' && m.status !== 'error';
  const isError = m.status === 'error';

  const handleRetry = async () => {
    if (retrying) return;
    setRetrying(true);
    // Optimistic local update — clear error UI immediately
    patch({ status: 'pending', statusStep: 0, errorMsg: null });
    const { error } = await supabase.functions.invoke('process-meeting', {
      body: { meeting_id: m.id },
    });
    setRetrying(false);
    if (error) {
      toast(t.errAuthGeneric);
      // Roll back optimistic state — show the original error again
      patch({ status: 'error', errorMsg: error.message });
    }
  };
  const expRef = useRef<HTMLDivElement | null>(null);
  const moreRef = useRef<HTMLDivElement | null>(null);
  const tagRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (expRef.current && !expRef.current.contains(e.target as Node))
        setExportMenu(false);
      if (moreRef.current && !moreRef.current.contains(e.target as Node))
        setMoreMenu(false);
      if (tagRef.current && !tagRef.current.contains(e.target as Node)) {
        setAddingTag(false);
      }
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const setClient = (k: keyof Meeting['client'], v: string) =>
    patch({ client: { ...m.client, [k]: v } });
  const setTitle = (v: string) => patch({ title: { ...m.title, [lang]: v } });
  const setSummary = (v: string) =>
    patch({ summary: { ...m.summary, [lang]: v } });
  const setSentiment = (v: SentimentValue) => patch({ sentiment: v });

  const toggleStep = (i: number) => {
    const arr = m.nextSteps[lang].map((s, j) =>
      j === i ? { ...s, done: !s.done } : s,
    );
    const other: Lang = lang === 'es' ? 'en' : 'es';
    const arrOther = m.nextSteps[other].map((s, j) =>
      j === i ? { ...s, done: arr[i].done } : s,
    );
    patch({
      nextSteps:
        lang === 'es'
          ? { es: arr, en: arrOther }
          : { en: arr, es: arrOther },
    });
  };
  const removeTag = (tag: string) => {
    const idx = m.tags[lang].indexOf(tag);
    const other: Lang = lang === 'es' ? 'en' : 'es';
    patch({
      tags:
        lang === 'es'
          ? {
              es: m.tags.es.filter((_, j) => j !== idx),
              en: m.tags.en.filter((_, j) => j !== idx),
            }
          : {
              en: m.tags.en.filter((_, j) => j !== idx),
              es: m.tags.es.filter((_, j) => j !== idx),
            },
    });
    void other;
  };
  const addTag = () => {
    const v = newTag.trim().toLowerCase().replace(/\s+/g, '-');
    if (!v) {
      setAddingTag(false);
      return;
    }
    patch({
      tags: {
        es: lang === 'es' ? [...m.tags.es, v] : [...m.tags.es, v],
        en: lang === 'en' ? [...m.tags.en, v] : [...m.tags.en, v],
      },
    });
    setNewTag('');
    setAddingTag(false);
  };

  const doExport = (kind: 'excel' | 'doc') => {
    setExportMenu(false);
    toast(t.exporting, { loading: true });
    setTimeout(() => {
      if (kind === 'excel') exportExcel(m, lang);
      else exportDoc(m, lang);
    }, 650);
    setTimeout(() => toast(t.exported, { icon: 'download' }), 760);
  };

  const sentiments: SentimentValue[] = ['pos', 'neu', 'warn'];

  return (
    <div className="main main-wide">
      <div className="between" style={{ marginBottom: 22 }}>
        <button className="btn btn-quiet btn-sm" onClick={onBack}>
          <Icon name="arrowleft" size={16} />{' '}
          <span className="hide-sm">{t.myMeetings}</span>
        </button>
        <div className="row" style={{ gap: 8 }}>
          <div style={{ position: 'relative' }} ref={expRef}>
            <Button
              variant="primary"
              size="sm"
              icon="download"
              iconRight="chevdown"
              onClick={() => setExportMenu((s) => !s)}
            >
              <span className="ficha-actions-text">
                {lang === 'es' ? 'Exportar' : 'Export'}
              </span>
            </Button>
            {exportMenu && (
              <div className="menu" style={{ right: 0, top: 42 }}>
                <button
                  className="menu-item"
                  onClick={() => doExport('excel')}
                >
                  <Icon name="excel" /> {t.exportExcel}
                </button>
                <button
                  className="menu-item"
                  onClick={() => doExport('doc')}
                >
                  <Icon name="doc" /> {t.exportDoc}
                </button>
              </div>
            )}
          </div>
          <div style={{ position: 'relative' }} ref={moreRef}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMoreMenu((s) => !s)}
            >
              <Icon name="chevdown" size={16} />
            </Button>
            {moreMenu && (
              <div className="menu" style={{ right: 0, top: 42 }}>
                <button
                  className="menu-item"
                  onClick={() => {
                    setMoreMenu(false);
                    navigator.clipboard?.writeText(fichaToText(m, lang));
                    toast(t.copied, { icon: 'copy' });
                  }}
                >
                  <Icon name="copy" /> {t.copyFicha}
                </button>
                <div className="menu-sep" />
                <button
                  className="menu-item danger"
                  onClick={() => {
                    setMoreMenu(false);
                    setConfirmDel(true);
                  }}
                >
                  <Icon name="trash" /> {t.deleteMeeting}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {isProcessing && (
        <Card className="reveal" style={{ marginBottom: 18, padding: 22 }}>
          <div className="row" style={{ gap: 14 }}>
            <Icon name="loader" className="spin" size={22} style={{ color: 'var(--accent)' }} />
            <div className="col" style={{ gap: 4 }}>
              <div className="h3">{t.nmProcessing}</div>
              <div className="muted" style={{ fontSize: 13.5 }}>
                {t[PROC_STEP_LABELS[m.statusStep ?? 1]]}
              </div>
            </div>
          </div>
          <div className="pbar" style={{ marginTop: 16 }}>
            <i style={{ width: `${((m.statusStep ?? 0) / 4) * 100}%` }} />
          </div>
        </Card>
      )}

      {isError && (
        <Card className="reveal" style={{ marginBottom: 18, padding: 22, borderColor: 'color-mix(in oklab, var(--danger) 35%, var(--line))' }}>
          <div className="row" style={{ gap: 14, alignItems: 'flex-start' }}>
            <div style={{
              width: 44, height: 44, borderRadius: 14,
              background: 'var(--warn-bg)', color: 'var(--warn)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Icon name="alert" size={22} />
            </div>
            <div className="col" style={{ gap: 6, flex: 1 }}>
              <div className="h3">{t.nmErrTitle}</div>
              <div className="muted" style={{ fontSize: 13.5, lineHeight: 1.5 }}>
                {m.errorMsg || t.nmErrSub}
              </div>
            </div>
            <Button
              variant="primary"
              size="sm"
              icon="refresh"
              disabled={retrying}
              onClick={handleRetry}
            >
              {t.nmRetry}
            </Button>
          </div>
        </Card>
      )}

      <div className="ficha" style={{ opacity: isProcessing ? 0.55 : 1, pointerEvents: isProcessing ? 'none' : 'auto' }}>
        <div className="ficha-main">
          <Reveal i={0}>
            <Card>
              <div className="row wrap" style={{ gap: 10, marginBottom: 14 }}>
                <SentimentPicker
                  value={m.sentiment}
                  onChange={setSentiment}
                  t={t}
                  options={sentiments}
                />
                <span className="chip">
                  <Avatar name={userName} size={18} style={{ fontSize: 9 }} />{' '}
                  {t.youAre} · {userName}
                </span>
                {m.isNew && (
                  <span
                    className="chip"
                    style={{
                      background: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }}
                  >
                    <Icon name="sparkle" size={13} /> {t.today}
                  </span>
                )}
              </div>
              <h1 className="h1" style={{ lineHeight: 1.15 }}>
                <InlineEdit value={m.title[lang]} onChange={setTitle} />
              </h1>
              <div
                className="row wrap"
                style={{
                  gap: 18,
                  marginTop: 16,
                  color: 'var(--ink-2)',
                  fontWeight: 600,
                  fontSize: 13.5,
                }}
              >
                <span className="row" style={{ gap: 7 }}>
                  <Icon name="calendar" size={16} /> {t.loadedOn}{' '}
                  {relativeDay(m.loaded, lang)}
                </span>
                <span className="row" style={{ gap: 7 }}>
                  <Icon name="clock" size={16} /> {t.duration}{' '}
                  <b className="mono" style={{ color: 'var(--ink)' }}>
                    {m.duration}
                  </b>
                </span>
                {m.meetingDate && (
                  <span className="row" style={{ gap: 7 }}>
                    <Icon name="waveform" size={16} />{' '}
                    {formatDate(m.meetingDate, lang)}
                  </span>
                )}
              </div>
            </Card>
          </Reveal>

          <Reveal i={1}>
            <Card>
              <div
                className="h3"
                style={{ marginBottom: 10, color: 'var(--accent)' }}
              >
                {t.summary}
              </div>
              <div style={{ fontSize: 15.5, lineHeight: 1.65 }}>
                <InlineEdit
                  as="div"
                  multiline
                  value={m.summary[lang]}
                  onChange={setSummary}
                />
              </div>
            </Card>
          </Reveal>

          <Reveal i={2}>
            <Card>
              <div
                className="h3"
                style={{ marginBottom: 16, color: 'var(--accent)' }}
              >
                {t.keyPoints}
              </div>
              <ul className="bullets">
                {m.keyPoints[lang].map((p, i) => (
                  <li key={i}>
                    <span className="bdot" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </Reveal>

          <Reveal i={3}>
            <Card>
              <div
                className="h3"
                style={{ marginBottom: 12, color: 'var(--accent)' }}
              >
                {t.nextSteps}
              </div>
              <div className="checklist">
                {m.nextSteps[lang].map((s, i) => (
                  <div
                    key={i}
                    className={`check ${s.done ? 'done' : ''}`}
                    onClick={() => toggleStep(i)}
                  >
                    <span className="box">
                      <Icon name="checkmini" size={13} strokeWidth={2.8} />
                    </span>
                    <span className="ctext">{s.t}</span>
                  </div>
                ))}
              </div>
            </Card>
          </Reveal>

          {(m.processingLog?.length ?? 0) > 0 && (
            <Reveal i={4}>
              <Card>
                <button className="tr-toggle" onClick={() => setShowLogs(s => !s)}>
                  <span className="h3">{t.logsTitle}</span>
                  <span className="chip">
                    {showLogs ? t.logsHide : t.logsShow}{' '}
                    <Icon name={showLogs ? 'chevdown' : 'chevright'} size={15} />
                  </span>
                </button>
                {showLogs && (
                  <div className="reveal" style={{ marginTop: 14 }}>
                    <ProcessingLogTimeline entries={m.processingLog ?? []} t={t} />
                  </div>
                )}
              </Card>
            </Reveal>
          )}

          <Reveal i={5}>
            <Card>
              <button
                className="tr-toggle"
                onClick={() => setShowTr((s) => !s)}
              >
                <span className="h3">{t.transcript}</span>
                <span className="chip">
                  {showTr ? t.hideTranscript : t.showTranscript}{' '}
                  <Icon
                    name={showTr ? 'chevdown' : 'chevright'}
                    size={15}
                  />
                </span>
              </button>
              {showTr && (
                <div className="tr-body reveal" style={{ marginTop: 16 }}>
                  {m.transcript[lang].map((ln, i) => (
                    <div key={i} className="tr-line">
                      <span className="who">{ln[0]}</span>
                      <span>{ln[1]}</span>
                    </div>
                  ))}
                  <div
                    className="faint"
                    style={{ fontSize: 12.5, fontStyle: 'italic' }}
                  >
                    {lang === 'es'
                      ? '— fragmento de la transcripción completa —'
                      : '— excerpt of the full transcript —'}
                  </div>
                </div>
              )}
            </Card>
          </Reveal>
        </div>

        <div className="ficha-side">
          <Reveal i={1}>
            <Card>
              <div className="h3" style={{ marginBottom: 6 }}>
                {t.clientData}
              </div>
              <ClientRow
                t={t}
                icon="user"
                label={t.fName}
                val={m.client.name}
                onChange={(v) => setClient('name', v)}
              />
              <ClientRow
                t={t}
                icon="building"
                label={t.fCompany}
                val={m.client.company}
                onChange={(v) => setClient('company', v)}
              />
              <ClientRow
                t={t}
                icon="briefcase"
                label={t.fRole}
                val={m.client.role}
                onChange={(v) => setClient('role', v)}
              />
              <ClientRow
                t={t}
                icon="mail"
                label={t.fEmail}
                val={m.client.email}
                onChange={(v) => setClient('email', v)}
              />
              <ClientRow
                t={t}
                icon="phone"
                label={t.fPhone}
                val={m.client.phone}
                onChange={(v) => setClient('phone', v)}
              />
              <Button
                variant="soft"
                className="btn-block"
                icon="user"
                style={{ marginTop: 16 }}
                onClick={() => toast(t.contactSaved, { icon: 'check' })}
              >
                {t.saveContact}
              </Button>
            </Card>
          </Reveal>

          <Reveal i={2}>
            <Card>
              <div className="h3" style={{ marginBottom: 14 }}>
                {t.tags}
              </div>
              <div className="row wrap" style={{ gap: 8 }}>
                {m.tags[lang].map((tg) => (
                  <Tag key={tg} label={tg} onRemove={() => removeTag(tg)} />
                ))}
                <span ref={tagRef}>
                  {addingTag ? (
                    <input
                      autoFocus
                      className="ie-input"
                      style={{ width: '12ch', fontSize: 12.5 }}
                      value={newTag}
                      placeholder={t.addTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') addTag();
                        if (e.key === 'Escape') setAddingTag(false);
                      }}
                      onBlur={addTag}
                    />
                  ) : (
                    <button
                      className="chip"
                      style={{
                        cursor: 'pointer',
                        borderColor: 'var(--line-2)',
                        border: '1px dashed var(--line-2)',
                        background: 'transparent',
                      }}
                      onClick={() => setAddingTag(true)}
                    >
                      <Icon name="plus" size={13} /> {t.addTag}
                    </button>
                  )}
                </span>
              </div>
            </Card>
          </Reveal>

          <Reveal i={3}>
            <Card style={{ background: 'var(--surface-2)' }}>
              <div className="h3" style={{ marginBottom: 12 }}>
                {lang === 'es' ? 'Exportar ficha' : 'Export card'}
              </div>
              <div className="col" style={{ gap: 8 }}>
                <Button
                  variant="ghost"
                  className="btn-block"
                  icon="excel"
                  onClick={() => doExport('excel')}
                  style={{ justifyContent: 'flex-start' }}
                >
                  {t.exportExcel}
                </Button>
                <Button
                  variant="ghost"
                  className="btn-block"
                  icon="doc"
                  onClick={() => doExport('doc')}
                  style={{ justifyContent: 'flex-start' }}
                >
                  {t.exportDoc}
                </Button>
                <Button
                  variant="quiet"
                  className="btn-block"
                  icon="copy"
                  onClick={() => {
                    navigator.clipboard?.writeText(fichaToText(m, lang));
                    toast(t.copied, { icon: 'copy' });
                  }}
                  style={{ justifyContent: 'flex-start' }}
                >
                  {t.copyFicha}
                </Button>
              </div>
            </Card>
          </Reveal>
        </div>
      </div>

      {confirmDel && (
        <div className="overlay" onClick={() => setConfirmDel(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: 'var(--warn-bg)',
                color: 'var(--danger)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <Icon name="trash" size={24} />
            </div>
            <h2 className="h2" style={{ marginBottom: 8 }}>
              {t.deleteConfirm}
            </h2>
            <p
              className="muted"
              style={{ marginTop: 0, lineHeight: 1.55 }}
            >
              {t.deleteConfirmSub}
            </p>
            <div
              className="row"
              style={{ gap: 10, marginTop: 22, justifyContent: 'flex-end' }}
            >
              <Button variant="ghost" onClick={() => setConfirmDel(false)}>
                {t.cancel}
              </Button>
              <Button
                variant="primary"
                icon="trash"
                style={{ background: 'var(--danger)' }}
                onClick={() => {
                  setConfirmDel(false);
                  onDelete(m.id);
                }}
              >
                {t.delete}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Processing log helpers
// ---------------------------------------------------------------------------

const STEP_LABELS: Record<string, keyof Strings> = {
  started: 'logStepStarted',
  meeting_loaded: 'logStepMeetingLoaded',
  audio_downloaded: 'logStepAudioDownloaded',
  whisper_done: 'logStepWhisperDone',
  transcript_persisted: 'logStepTranscriptPersisted',
  claude_done: 'logStepClaudeDone',
  persisted: 'logStepPersisted',
  error: 'logStepError',
};

function formatMs(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function ProcessingLogTimeline({
  entries,
  t,
}: {
  entries: ProcessingLogEntry[];
  t: Strings;
}) {
  if (entries.length === 0) {
    return <div className="muted" style={{ fontSize: 14 }}>{t.logsEmpty}</div>;
  }

  const totalMs = entries[entries.length - 1].ms_from_start;

  return (
    <div className="col" style={{ gap: 8 }}>
      {entries.map((e, i) => {
        const labelKey = STEP_LABELS[e.step];
        const label = labelKey ? t[labelKey] : e.step;
        const prevMs = i > 0 ? entries[i - 1].ms_from_start : 0;
        const delta = e.ms_from_start - prevMs;
        return (
          <div key={i} className="row" style={{ gap: 12, fontSize: 13.5, alignItems: 'baseline' }}>
            <span
              className="mono tnum"
              style={{ minWidth: 64, color: 'var(--ink-2)', fontWeight: 600 }}
            >
              {formatMs(e.ms_from_start)}
            </span>
            <span style={{ flex: 1, fontWeight: 600 }}>{String(label)}</span>
            {i > 0 && delta > 50 && (
              <span
                className="chip mono"
                style={{
                  background: delta > 5000 ? 'var(--warn-bg)' : 'var(--bg-2)',
                  color: delta > 5000 ? 'var(--warn)' : 'var(--ink-2)',
                  fontSize: 11.5,
                  height: 22,
                }}
              >
                +{formatMs(delta)}
              </span>
            )}
            {e.detail && (
              <span className="faint mono" style={{ fontSize: 11.5 }}>
                {Object.entries(e.detail)
                  .map(([k, v]) => `${k}=${typeof v === 'number' && k === 'ms' ? formatMs(v) : v}`)
                  .join(' · ')}
              </span>
            )}
          </div>
        );
      })}
      <div
        className="row between"
        style={{
          borderTop: '1px solid var(--line)',
          paddingTop: 10,
          marginTop: 6,
          fontWeight: 700,
        }}
      >
        <span>{t.logsTotal}</span>
        <span className="mono tnum">{formatMs(totalMs)}</span>
      </div>
    </div>
  );
}
