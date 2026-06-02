import { useState, useRef, useEffect, type FormEvent } from 'react';
import {
  Card,
  Field,
  Logo,
  Icon,
  Button,
  PwStrength,
} from '../ui';
import { LangToggle } from './LangToggle';
import { pwScore, validEmail } from '../utils';
import type { Lang } from '../types';
import type { Strings } from '../i18n';
import { supabase } from '../lib/supabase';
import { localizedAuthError } from '../lib/auth-errors';
import { seedDemoMeetings } from '../lib/seedDemo';

interface AuthedPayload {
  name: string;
  email: string;
  isNew: boolean;
}

function AuthAside({ t }: { t: Strings }) {
  const bars = [
    0.4, 0.7, 0.45, 0.9, 0.6, 1, 0.55, 0.8, 0.35, 0.65, 0.5, 0.85, 0.42,
  ];
  return (
    <div className="auth-aside">
      <div
        className="ablob"
        style={{ width: 360, height: 360, right: -90, top: -90 }}
      />
      <div
        className="ablob"
        style={{
          width: 240,
          height: 240,
          left: -60,
          bottom: 40,
          opacity: 0.18,
        }}
      />
      <Logo light size={1.05} />
      <div className="col" style={{ gap: 26, position: 'relative' }}>
        <div className="hero-wave">
          {bars.map((b, i) => (
            <i
              key={i}
              style={{
                height: `${b * 100}%`,
                animation: `barpulse ${1 + (i % 4) * 0.25}s ease-in-out ${i * 0.08}s infinite`,
              }}
            />
          ))}
        </div>
        <div className="h-display" style={{ fontSize: 38, maxWidth: 440 }}>
          {t.tagline}
        </div>
        <p
          style={{
            fontSize: 16,
            lineHeight: 1.6,
            color: 'rgba(255,255,255,.85)',
            maxWidth: 420,
            margin: 0,
          }}
        >
          {t.obSub}
        </p>
      </div>
      <div
        className="row"
        style={{
          gap: 10,
          color: 'rgba(255,255,255,.8)',
          fontSize: 13.5,
          fontWeight: 600,
        }}
      >
        <Icon name="sparkle" size={16} /> {t.summary} · {t.keyPoints} ·{' '}
        {t.clientData}
      </div>
    </div>
  );
}

type Mode = 'login' | 'register' | 'recover' | 'sent';

export function AuthScreen({
  t,
  lang,
  setLang,
  onAuthed,
}: {
  t: Strings;
  lang: Lang;
  setLang: (l: Lang) => void;
  onAuthed: (p: AuthedPayload) => void;
}) {
  const [mode, setMode] = useState<Mode>('login');
  const [f, setF] = useState({ name: '', email: '', pw: '', pw2: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const mounted = useRef(true);
  // Reset the flag on every setup so React StrictMode's double-mount cycle
  // doesn't leave us stuck in mounted=false forever (the previous cleanup
  // would set it false and the next setup would never set it back to true).
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const set =
    (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (mode === 'register' && !f.name.trim()) er.name = t.errName;
    if (!validEmail(f.email)) er.email = t.errEmail;
    if (mode !== 'recover') {
      if (mode === 'register' && pwScore(f.pw) < 1) er.pw = t.errPwShort;
      else if (!f.pw) er.pw = t.errPwReq;
      if (mode === 'register' && f.pw !== f.pw2) er.pw2 = t.errPwMatch;
    }
    setErr(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      if (mode === 'recover') {
        const { error } = await supabase.auth.resetPasswordForEmail(f.email);
        if (!mounted.current) return;
        setBusy(false);
        if (error) {
          setErr({ email: localizedAuthError(error, t) });
          return;
        }
        setMode('sent');
        return;
      }

      if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: f.email,
          password: f.pw,
        });
        if (!mounted.current) return;
        setBusy(false);
        if (error) {
          setErr({ pw: localizedAuthError(error, t) });
          return;
        }
        onAuthed({
          name: data.user?.user_metadata?.name || f.email.split('@')[0],
          email: f.email,
          isNew: false,
        });
        return;
      }

      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email: f.email,
          password: f.pw,
          options: { data: { name: f.name } },
        });
        if (!mounted.current) return;
        setBusy(false);
        if (error) {
          const isEmailError = error.code === 'user_already_exists' || error.code === 'email_exists';
          setErr({ [isEmailError ? 'email' : 'pw']: localizedAuthError(error, t) });
          return;
        }
        if (data.user?.id) {
          await seedDemoMeetings(data.user.id);
        }
        if (!mounted.current) return;
        onAuthed({
          name: f.name || data.user?.user_metadata?.name || f.email.split('@')[0],
          email: f.email,
          isNew: true,
        });
        return;
      }
    } catch (err) {
      if (!mounted.current) return;
      setBusy(false);
      setErr({ [mode === 'recover' ? 'email' : 'pw']: t.errAuthGeneric });
    }
  };

  // TEMP DEV SHORTCUT — Google button signs into a fixed test account.
  // Idempotent: creates the account + seeds demo data on first click, then
  // just signs in on subsequent clicks. Remove + restore real OAuth before prod.
  const handleTestLogin = async () => {
    if (busy) return;
    setBusy(true);
    setErr({});
    const creds = { email: 'test@resona.dev', password: 'ResonaTest1234' };

    const { error: signInErr } = await supabase.auth.signInWithPassword(creds);
    if (!mounted.current) return;

    if (!signInErr) {
      setBusy(false);
      onAuthed({ name: 'Test User', email: creds.email, isNew: false });
      return;
    }

    if (signInErr.code === 'invalid_credentials') {
      const { data, error: signUpErr } = await supabase.auth.signUp({
        ...creds,
        options: { data: { name: 'Test User' } },
      });
      if (!mounted.current) return;
      if (signUpErr) {
        setBusy(false);
        setErr({ pw: localizedAuthError(signUpErr, t) });
        return;
      }
      if (data.user?.id) {
        // Pre-fill profile so we skip onboarding
        await supabase.from('profiles').upsert({
          id: data.user.id,
          name: 'Test User',
          role: 'Cuenta de prueba',
          about: 'Cuenta para probar Resona durante desarrollo.',
          lang,
        });
        await seedDemoMeetings(data.user.id);
      }
      if (!mounted.current) return;
      setBusy(false);
      onAuthed({ name: 'Test User', email: creds.email, isNew: false });
      return;
    }

    setBusy(false);
    setErr({ pw: localizedAuthError(signInErr, t) });
  };

  const switchMode = (m: Mode) => {
    setErr({});
    setMode(m);
  };

  return (
    <div className="scene auth-split">
      <AuthAside t={t} />
      <div className="auth-pane">
        <div className="auth-card">
          <div className="between" style={{ marginBottom: 26 }}>
            <Logo size={0.95} />
            <LangToggle lang={lang} setLang={setLang} />
          </div>

          {mode === 'sent' ? (
            <Card className="reveal">
              <div className="col" style={{ gap: 16, alignItems: 'flex-start' }}>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 16,
                    background: 'var(--accent-soft)',
                    color: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name="mail" size={26} />
                </div>
                <div>
                  <h2 className="h2">{t.checkInbox}</h2>
                  <p
                    className="muted"
                    style={{ margin: '8px 0 0', lineHeight: 1.55 }}
                  >
                    {t.checkInboxSub}
                  </p>
                </div>
                <button
                  className="link row"
                  style={{ gap: 6, border: 0, background: 'none', padding: 0 }}
                  onClick={() => switchMode('login')}
                >
                  <Icon name="arrowleft" size={16} /> {t.rememberPw}
                </button>
              </div>
            </Card>
          ) : (
            <>
              <h1 className="h1" style={{ marginBottom: 6 }}>
                {mode === 'login'
                  ? t.welcomeBack
                  : mode === 'register'
                    ? t.createAccount
                    : t.recover}
              </h1>
              <p
                className="muted"
                style={{ marginTop: 0, marginBottom: 24 }}
              >
                {mode === 'login'
                  ? t.welcomeBackSub
                  : mode === 'register'
                    ? t.createAccountSub
                    : t.recoverSub}
              </p>

              <form onSubmit={submit} className="col" style={{ gap: 16 }}>
                {mode === 'register' && (
                  <Field
                    label={t.name}
                    icon="user"
                    placeholder={t.namePh}
                    value={f.name}
                    onChange={set('name')}
                    error={err.name}
                  />
                )}
                <Field
                  label={t.email}
                  icon="mail"
                  type="email"
                  placeholder={t.emailPh}
                  value={f.email}
                  onChange={set('email')}
                  error={err.email}
                />
                {mode !== 'recover' && (
                  <div className="col" style={{ gap: 8 }}>
                    <Field
                      label={t.password}
                      icon="lock"
                      type="password"
                      placeholder={
                        mode === 'register' ? t.passwordPh : '••••••••'
                      }
                      value={f.pw}
                      onChange={set('pw')}
                      error={err.pw}
                    />
                    {mode === 'register' && <PwStrength pw={f.pw} t={t} />}
                  </div>
                )}
                {mode === 'register' && (
                  <Field
                    label={t.confirmPw}
                    icon="lock"
                    type="password"
                    placeholder={t.confirmPwPh}
                    value={f.pw2}
                    onChange={set('pw2')}
                    error={err.pw2}
                  />
                )}
                {mode === 'login' && (
                  <div style={{ marginTop: -4, textAlign: 'right' }}>
                    <span className="link" onClick={() => switchMode('recover')}>
                      {t.forgotPw}
                    </span>
                  </div>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  className="btn-block"
                  disabled={busy}
                  style={{ marginTop: 4 }}
                >
                  {busy ? <Icon name="loader" className="spin" /> : null}
                  {mode === 'login'
                    ? t.signIn
                    : mode === 'register'
                      ? t.signUp
                      : t.sendLink}
                </Button>
              </form>

              {mode !== 'recover' && (
                <>
                  <div className="divider" style={{ margin: '20px 0' }}>
                    {t.or}
                  </div>
                  <Button
                    variant="google"
                    className="btn-block"
                    icon="google"
                    disabled={busy}
                    onClick={handleTestLogin}
                  >
                    {busy ? <Icon name="loader" className="spin" /> : null}
                    {t.continueGoogle}
                  </Button>
                </>
              )}

              <p
                className="muted"
                style={{ textAlign: 'center', marginTop: 22, fontSize: 14 }}
              >
                {mode === 'login' ? t.noAccount : t.haveAccount}{' '}
                <span
                  className="link"
                  onClick={() =>
                    switchMode(mode === 'login' ? 'register' : 'login')
                  }
                >
                  {mode === 'login' ? t.signUp : t.signIn}
                </span>
              </p>
              {mode === 'recover' && (
                <p style={{ textAlign: 'center', marginTop: 12 }}>
                  <span
                    className="link row"
                    style={{ display: 'inline-flex', gap: 6 }}
                    onClick={() => switchMode('login')}
                  >
                    <Icon name="arrowleft" size={15} /> {t.rememberPw}
                  </span>
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
