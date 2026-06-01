import { useMemo, useState } from 'react';
import {
  Button,
  Card,
  Field,
  Icon,
  MiniWave,
  Sentiment,
  Tag,
} from '../ui';
import { tagColor } from '../i18n';
import type { Strings } from '../i18n';
import type { Lang, Meeting } from '../types';
import { relativeDay } from '../utils';

export function Dashboard({
  t,
  lang,
  meetings,
  onOpen,
  onNew,
}: {
  t: Strings;
  lang: Lang;
  meetings: Meeting[];
  onOpen: (id: string) => void;
  onNew: () => void;
}) {
  const [q, setQ] = useState('');
  const [tagFilter, setTagFilter] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const s = new Set<string>();
    meetings.forEach((m) => m.tags[lang].forEach((tg) => s.add(tg)));
    return [...s];
  }, [meetings, lang]);

  const filtered = meetings.filter((m) => {
    const hay = (
      m.title[lang] +
      ' ' +
      m.client.name +
      ' ' +
      m.client.company +
      ' ' +
      m.tags[lang].join(' ')
    ).toLowerCase();
    const okQ = !q || hay.includes(q.toLowerCase());
    const okTag = !tagFilter || m.tags[lang].includes(tagFilter);
    return okQ && okTag;
  });

  if (meetings.length === 0) {
    return (
      <div className="main">
        <div className="empty card">
          <div className="em-ic">
            <Icon name="waveform" size={42} />
          </div>
          <div>
            <h2 className="h1" style={{ marginBottom: 10 }}>
              {t.emptyTitle}
            </h2>
            <p
              className="muted"
              style={{ maxWidth: 440, margin: '0 auto', lineHeight: 1.6 }}
            >
              {t.emptySub}
            </p>
          </div>
          <Button variant="primary" icon="upload" onClick={onNew}>
            {t.emptyCta}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="main">
      <div
        className="between"
        style={{ marginBottom: 22, alignItems: 'flex-end' }}
      >
        <div>
          <h1 className="h1">{t.myMeetings}</h1>
          <p
            className="muted"
            style={{ margin: '6px 0 0', fontWeight: 600 }}
          >
            {t.meetingsCount(meetings.length)}
          </p>
        </div>
        <Button
          variant="primary"
          icon="plus"
          className="hide-sm"
          onClick={onNew}
        >
          {t.newMeeting}
        </Button>
      </div>

      <div className="col" style={{ gap: 14, marginBottom: 24 }}>
        <Field icon="search">
          <input
            className="input has-icon"
            placeholder={t.searchPh}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </Field>
        <div className="row wrap" style={{ gap: 8 }}>
          <button
            className="chip"
            style={
              tagFilter === null
                ? { background: 'var(--accent)', color: '#fff' }
                : {}
            }
            onClick={() => setTagFilter(null)}
          >
            <Icon name="filter" size={14} /> {t.allTags}
          </button>
          {allTags.map((tg) => {
            const c = tagColor(tg);
            const on = tagFilter === tg;
            return (
              <button
                key={tg}
                className="chip"
                onClick={() => setTagFilter(on ? null : tg)}
                style={
                  on
                    ? {
                        background: c.fg,
                        color: '#fff',
                        borderColor: c.fg,
                      }
                    : {
                        background: c.bg,
                        color: c.fg,
                        borderColor: c.line,
                      }
                }
              >
                {tg}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          <div
            className="em-ic"
            style={{ background: 'var(--bg-2)', color: 'var(--ink-3)' }}
          >
            <Icon name="search" size={40} />
          </div>
          <p className="muted" style={{ fontWeight: 600 }}>
            {t.noResults}
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQ('');
              setTagFilter(null);
            }}
          >
            {t.clearFilters}
          </Button>
        </div>
      ) : (
        <div className="mgrid">
          {filtered.map((m) => (
            <Card
              key={m.id}
              className="mcard"
              pad={false}
              onClick={() => onOpen(m.id)}
            >
              <div className="mtop">
                <Sentiment value={m.sentiment} t={t} />
                <MiniWave secs={m.durSecs} />
              </div>
              <div className="mtitle">{m.title[lang]}</div>
              <div className="mmeta">
                <span className="row" style={{ gap: 5 }}>
                  <Icon name="building" size={14} />
                  {m.client.company}
                </span>
                <span className="d" />
                <span className="row" style={{ gap: 5 }}>
                  <Icon name="clock" size={14} />
                  {m.duration}
                </span>
                <span className="d" />
                <span>{relativeDay(m.loaded, lang)}</span>
              </div>
              <div className="mtags">
                {m.tags[lang].slice(0, 3).map((tg) => (
                  <Tag key={tg} label={tg} />
                ))}
                {m.tags[lang].length > 3 && (
                  <span className="chip" style={{ height: 26 }}>
                    +{m.tags[lang].length - 3}
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
