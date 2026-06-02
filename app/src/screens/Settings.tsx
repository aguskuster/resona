import { useState } from 'react';
import {
  Avatar,
  Button,
  Card,
  Field,
  Icon,
  useToast,
} from '../ui';
import { MicRecorder } from './MicRecorder';
import type { User } from '../types';
import type { Strings } from '../i18n';
import { supabase } from '../lib/supabase';
import { localizedAuthError } from '../lib/auth-errors';

export function Settings({
  t,
  user,
  onUpdateUser,
  onBack,
  onLogout,
}: {
  t: Strings;
  user: User;
  onUpdateUser: (p: Partial<User>) => void;
  onBack: () => void;
  onLogout: () => void;
}) {
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState(user.profile?.role || '');
  const [about, setAbout] = useState(user.profile?.about || '');
  const [reRecord, setReRecord] = useState(false);
  const [pw, setPw] = useState({ cur: '', next: '' });

  const [busyPersonal, setBusyPersonal] = useState(false);
  const [busyProfile, setBusyProfile] = useState(false);
  const [busyPw, setBusyPw] = useState(false);

  const savePersonal = async () => {
    if (busyPersonal) return;
    setBusyPersonal(true);
    try {
      const { data: authData } = await supabase.auth.getUser();
      const authUser = authData?.user;
      if (!authUser) {
        toast(t.errAuthGeneric);
        return;
      }

      // 1. Update name in profiles FIRST (lower-risk, no side effects if it fails)
      if (name !== user.name) {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ name })
          .eq('id', authUser.id);
        if (profileError) {
          toast(t.errAuthGeneric);
          return;
        }
      }

      // 2. THEN update email (triggers verification email — only do this if name update succeeded)
      let emailChanged = false;
      if (email !== user.email) {
        const { error: emailError } = await supabase.auth.updateUser({ email });
        if (emailError) {
          toast(t.errAuthGeneric);
          // Note: name was already updated successfully; partial success is intentional
          onUpdateUser({ name });
          return;
        }
        emailChanged = true;
      }

      onUpdateUser({ name, email });
      // If email changed, show a distinct message about verification
      toast(emailChanged ? t.emailVerifyPending : t.accountUpdated);
    } catch {
      toast(t.errAuthGeneric);
    } finally {
      setBusyPersonal(false);
    }
  };

  const saveProfile = async () => {
    if (busyProfile) return;
    setBusyProfile(true);
    try {
      const { data: authData } = await supabase.auth.getUser();
      const authUser = authData?.user;
      if (!authUser) {
        toast(t.errAuthGeneric);
        return;
      }
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ role, about })
        .eq('id', authUser.id);
      if (profileError) {
        toast(t.errAuthGeneric);
        return;
      }
      onUpdateUser({ profile: { role, about } });
      toast(t.profileUpdated);
    } catch {
      toast(t.errAuthGeneric);
    } finally {
      setBusyProfile(false);
    }
  };

  const savePassword = async () => {
    if (busyPw) return;
    setBusyPw(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: pw.next });
      if (error) {
        toast(localizedAuthError(error, t));
        return;
      }
      setPw({ cur: '', next: '' });
      toast(t.pwUpdated);
    } catch {
      toast(t.errAuthGeneric);
    } finally {
      setBusyPw(false);
    }
  };

  return (
    <div className="main" style={{ maxWidth: 720 }}>
      <button
        className="btn btn-quiet btn-sm"
        style={{ marginBottom: 14 }}
        onClick={onBack}
      >
        <Icon name="arrowleft" size={16} /> {t.back}
      </button>
      <h1 className="h1" style={{ marginBottom: 26 }}>
        {t.settings}
      </h1>

      <div className="col" style={{ gap: 18 }}>
        <Card>
          <div className="h3" style={{ marginBottom: 18 }}>
            {t.personal}
          </div>
          <div className="row" style={{ gap: 18, marginBottom: 20 }}>
            <Avatar name={name} src={user.avatar} size={68} />
            <Button variant="ghost" size="sm" icon="camera">
              {t.changeAvatar}
            </Button>
          </div>
          <div className="col" style={{ gap: 16 }}>
            <Field
              label={t.name}
              icon="user"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Field
              label={t.email}
              icon="mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div
            className="row"
            style={{ marginTop: 18, justifyContent: 'flex-end' }}
          >
            <Button
              variant="primary"
              disabled={busyPersonal}
              onClick={savePersonal}
            >
              {busyPersonal ? <Icon name="loader" className="spin" /> : null}
              {t.save}
            </Button>
          </div>
        </Card>

        <Card>
          <div className="h3" style={{ marginBottom: 4 }}>
            {t.yourProfile}
          </div>
          <p
            className="muted"
            style={{
              marginTop: 4,
              marginBottom: 18,
              fontSize: 14,
              lineHeight: 1.5,
            }}
          >
            {t.yourProfileSub}
          </p>
          <div className="col" style={{ gap: 16 }}>
            <Field
              label={t.obRole}
              icon="briefcase"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
            {!reRecord ? (
              <Field label={t.obAbout}>
                <div className="input-wrap">
                  <textarea
                    className="input"
                    style={{ minHeight: 96 }}
                    value={about}
                    onChange={(e) => setAbout(e.target.value)}
                  />
                </div>
              </Field>
            ) : (
              <div className="col" style={{ gap: 8 }}>
                <label style={{ fontSize: 13, fontWeight: 650 }}>
                  {t.obAbout}
                </label>
                <MicRecorder t={t} onTranscribed={setAbout} presetText="" />
              </div>
            )}
            <button
              className="btn btn-quiet btn-sm"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => setReRecord((r) => !r)}
            >
              <Icon name="mic" size={15} /> {reRecord ? t.cancel : t.rerecord}
            </button>
          </div>
          <div
            className="row"
            style={{ marginTop: 18, justifyContent: 'flex-end' }}
          >
            <Button
              variant="primary"
              disabled={busyProfile}
              onClick={saveProfile}
            >
              {busyProfile ? <Icon name="loader" className="spin" /> : null}
              {t.save}
            </Button>
          </div>
        </Card>

        <Card>
          <div className="h3" style={{ marginBottom: 18 }}>
            {t.changePw}
          </div>
          <div className="col" style={{ gap: 16 }}>
            <Field
              label={t.currentPw}
              icon="lock"
              type="password"
              value={pw.cur}
              onChange={(e) => setPw((s) => ({ ...s, cur: e.target.value }))}
            />
            <Field
              label={t.newPw}
              icon="lock"
              type="password"
              value={pw.next}
              onChange={(e) => setPw((s) => ({ ...s, next: e.target.value }))}
            />
          </div>
          <div
            className="row"
            style={{ marginTop: 18, justifyContent: 'flex-end' }}
          >
            <Button
              variant="primary"
              disabled={!pw.cur || pw.next.length < 8 || busyPw}
              onClick={savePassword}
            >
              {busyPw ? <Icon name="loader" className="spin" /> : null}
              {t.changePw}
            </Button>
          </div>
        </Card>

        <Card
          style={{
            borderColor:
              'color-mix(in oklab, var(--danger) 30%, var(--line))',
          }}
        >
          <div
            className="h3"
            style={{ marginBottom: 16, color: 'var(--danger)' }}
          >
            {t.dangerZone}
          </div>
          <div className="row between wrap" style={{ gap: 12 }}>
            <Button variant="ghost" icon="logout" onClick={onLogout}>
              {t.logout}
            </Button>
            <Button
              variant="ghost"
              icon="trash"
              style={{
                color: 'var(--danger)',
                borderColor:
                  'color-mix(in oklab, var(--danger) 35%, var(--line))',
              }}
            >
              {t.deleteAccount}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
