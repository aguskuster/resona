import { useState } from 'react';
import {
  Avatar,
  Button,
  Card,
  Field,
  Icon,
  Logo,
} from '../ui';
import { LangToggle } from './LangToggle';
import { MicRecorder } from './MicRecorder';
import type { Lang, User, UserProfile } from '../types';
import type { Strings } from '../i18n';

export function Onboarding({
  t,
  lang,
  setLang,
  user,
  onDone,
}: {
  t: Strings;
  lang: Lang;
  setLang: (l: Lang) => void;
  user: User;
  onDone: (profile: UserProfile) => void;
}) {
  const [method, setMethod] = useState<'write' | 'record'>('write');
  const [role, setRole] = useState('');
  const [about, setAbout] = useState('');
  const canFinish = role.trim() && about.trim();

  return (
    <div className="scene" style={{ background: 'var(--bg)' }}>
      <div
        style={{
          width: '100%',
          maxWidth: 600,
          margin: '0 auto',
          padding: '32px 24px 80px',
        }}
      >
        <div className="between" style={{ marginBottom: 36 }}>
          <Logo size={0.95} />
          <LangToggle lang={lang} setLang={setLang} />
        </div>

        <div className="steps" style={{ marginBottom: 22 }}>
          <span className="sd on" />
          <span className="sd off" />
        </div>

        <div className="row" style={{ gap: 14, marginBottom: 8 }}>
          <Avatar name={user.name} size={48} />
          <div>
            <div
              className="faint"
              style={{ fontWeight: 700, fontSize: 13 }}
            >
              {t.obWelcome}, {user.name.split(' ')[0]}
            </div>
            <h1 className="h1">{t.obTitle}</h1>
          </div>
        </div>
        <p
          className="muted"
          style={{
            marginTop: 4,
            marginBottom: 26,
            lineHeight: 1.6,
            maxWidth: 520,
          }}
        >
          {t.obSub}
        </p>

        <Card className="col" style={{ gap: 22 }}>
          <Field
            label={t.obRole}
            icon="briefcase"
            placeholder={t.obRolePh}
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />

          <div className="col" style={{ gap: 12 }}>
            <label style={{ fontSize: 13, fontWeight: 650 }}>{t.obAbout}</label>
            <div className="choice">
              <button
                className={method === 'write' ? 'on' : ''}
                onClick={() => setMethod('write')}
              >
                <span className="ci">
                  <Icon name="edit" size={19} />
                </span>
                <span className="ct">{t.obWrite}</span>
                <span className="cs">{t.obWriteSub}</span>
              </button>
              <button
                className={method === 'record' ? 'on' : ''}
                onClick={() => setMethod('record')}
              >
                <span className="ci">
                  <Icon name="mic" size={19} />
                </span>
                <span className="ct">{t.obRecord}</span>
                <span className="cs">{t.obRecordSub}</span>
              </button>
            </div>

            {method === 'write' ? (
              <textarea
                className="input"
                style={{ minHeight: 120 }}
                placeholder={t.obAboutPh}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
              />
            ) : (
              <div style={{ paddingTop: 6 }}>
                <MicRecorder
                  t={t}
                  onTranscribed={setAbout}
                  presetText={about}
                />
              </div>
            )}
          </div>
        </Card>

        <div
          className="row"
          style={{ marginTop: 24, justifyContent: 'flex-end' }}
        >
          <Button
            variant="primary"
            iconRight="arrowright"
            disabled={!canFinish}
            onClick={() => onDone({ role, about })}
          >
            {t.obFinish}
          </Button>
        </div>
      </div>
    </div>
  );
}
