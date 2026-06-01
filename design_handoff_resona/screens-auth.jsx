/* ============================================================
   RESONA — Auth (login / register / recover) + Onboarding
   ============================================================ */
const { useState, useEffect, useRef, useMemo, useCallback } = React;
const { Icon, Button, Card, Avatar, Field, PwStrength, pwScore, Waveform, Logo, InlineEdit, useToast, fmtDuration } = window;

const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

/* ---------------- Auth aside (visual) ---------------- */
function AuthAside({ t }) {
  const bars = [0.4, 0.7, 0.45, 0.9, 0.6, 1, 0.55, 0.8, 0.35, 0.65, 0.5, 0.85, 0.42];
  return (
    <div className="auth-aside">
      <div className="ablob" style={{ width: 360, height: 360, right: -90, top: -90 }} />
      <div className="ablob" style={{ width: 240, height: 240, left: -60, bottom: 40, opacity: .18 }} />
      <Logo light size={1.05} />
      <div className="col" style={{ gap: 26, position: "relative" }}>
        <div className="hero-wave">
          {bars.map((b, i) => (
            <i key={i} style={{ height: `${b * 100}%`, animation: `barpulse ${1 + (i % 4) * 0.25}s ease-in-out ${i * 0.08}s infinite` }} />
          ))}
        </div>
        <div className="h-display" style={{ fontSize: 38, maxWidth: 440 }}>{t.tagline}</div>
        <p style={{ fontSize: 16, lineHeight: 1.6, color: "rgba(255,255,255,.85)", maxWidth: 420, margin: 0 }}>
          {t.obSub}
        </p>
      </div>
      <div className="row" style={{ gap: 10, color: "rgba(255,255,255,.8)", fontSize: 13.5, fontWeight: 600 }}>
        <Icon name="sparkle" size={16} /> {t.summary} · {t.keyPoints} · {t.clientData}
      </div>
    </div>
  );
}

/* ---------------- Auth screen ---------------- */
function AuthScreen({ t, lang, setLang, onAuthed }) {
  const [mode, setMode] = useState("login"); // login | register | recover | sent
  const [f, setF] = useState({ name: "", email: "", pw: "", pw2: "" });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF(s => ({ ...s, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (mode === "register" && !f.name.trim()) er.name = t.errName;
    if (!validEmail(f.email)) er.email = t.errEmail;
    if (mode !== "recover") {
      if (mode === "register" && pwScore(f.pw) < 1) er.pw = t.errPwShort;
      else if (!f.pw) er.pw = t.errPwReq;
      if (mode === "register" && f.pw !== f.pw2) er.pw2 = t.errPwMatch;
    }
    setErr(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      if (mode === "recover") { setMode("sent"); return; }
      onAuthed({ name: f.name || f.email.split("@")[0], email: f.email, isNew: mode === "register" });
    }, 720);
  };

  const switchMode = (m) => { setErr({}); setMode(m); };

  return (
    <div className="scene auth-split">
      <AuthAside t={t} />
      <div className="auth-pane">
        <div className="auth-card">
          <div className="between" style={{ marginBottom: 26 }}>
            <Logo size={0.95} />
            <LangToggle lang={lang} setLang={setLang} />
          </div>

          {mode === "sent" ? (
            <Card className="reveal">
              <div className="col" style={{ gap: 16, alignItems: "flex-start" }}>
                <div style={{ width: 52, height: 52, borderRadius: 16, background: "var(--accent-soft)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name="mail" size={26} />
                </div>
                <div>
                  <h2 className="h2">{t.checkInbox}</h2>
                  <p className="muted" style={{ margin: "8px 0 0", lineHeight: 1.55 }}>{t.checkInboxSub}</p>
                </div>
                <button className="link row" style={{ gap: 6, border: 0, background: "none", padding: 0 }} onClick={() => switchMode("login")}>
                  <Icon name="arrowleft" size={16} /> {t.rememberPw}
                </button>
              </div>
            </Card>
          ) : (
            <>
              <h1 className="h1" style={{ marginBottom: 6 }}>
                {mode === "login" ? t.welcomeBack : mode === "register" ? t.createAccount : t.recover}
              </h1>
              <p className="muted" style={{ marginTop: 0, marginBottom: 24 }}>
                {mode === "login" ? t.welcomeBackSub : mode === "register" ? t.createAccountSub : t.recoverSub}
              </p>

              <form onSubmit={submit} className="col" style={{ gap: 16 }}>
                {mode === "register" && (
                  <Field label={t.name} icon="user" placeholder={t.namePh} value={f.name} onChange={set("name")} error={err.name} />
                )}
                <Field label={t.email} icon="mail" type="email" placeholder={t.emailPh} value={f.email} onChange={set("email")} error={err.email} />
                {mode !== "recover" && (
                  <div className="col" style={{ gap: 8 }}>
                    <Field label={t.password} icon="lock" type="password" placeholder={mode === "register" ? t.passwordPh : "••••••••"} value={f.pw} onChange={set("pw")} error={err.pw} />
                    {mode === "register" && <PwStrength pw={f.pw} t={t} />}
                  </div>
                )}
                {mode === "register" && (
                  <Field label={t.confirmPw} icon="lock" type="password" placeholder={t.confirmPwPh} value={f.pw2} onChange={set("pw2")} error={err.pw2} />
                )}
                {mode === "login" && (
                  <div style={{ marginTop: -4, textAlign: "right" }}>
                    <span className="link" onClick={() => switchMode("recover")}>{t.forgotPw}</span>
                  </div>
                )}
                <Button type="submit" variant="primary" className="btn-block" disabled={busy} style={{ marginTop: 4 }}>
                  {busy ? <Icon name="loader" className="spin" /> : null}
                  {mode === "login" ? t.signIn : mode === "register" ? t.signUp : t.sendLink}
                </Button>
              </form>

              {mode !== "recover" && (
                <>
                  <div className="divider" style={{ margin: "20px 0" }}>{t.or}</div>
                  <Button variant="google" className="btn-block" icon="google" onClick={() => onAuthed({ name: "Alex Rivera", email: "alex@gmail.com", isNew: mode === "register" })}>
                    {t.continueGoogle}
                  </Button>
                </>
              )}

              <p className="muted" style={{ textAlign: "center", marginTop: 22, fontSize: 14 }}>
                {mode === "login" ? t.noAccount : t.haveAccount}{" "}
                <span className="link" onClick={() => switchMode(mode === "login" ? "register" : "login")}>
                  {mode === "login" ? t.signUp : t.signIn}
                </span>
              </p>
              {mode === "recover" && (
                <p style={{ textAlign: "center", marginTop: 12 }}>
                  <span className="link row" style={{ display: "inline-flex", gap: 6 }} onClick={() => switchMode("login")}>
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

/* ---------------- Language toggle ---------------- */
function LangToggle({ lang, setLang }) {
  return (
    <div className="seg" role="group" aria-label="language">
      <button className={lang === "es" ? "on" : ""} onClick={() => setLang("es")}>ES</button>
      <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>EN</button>
    </div>
  );
}

/* ---------------- Mic recorder (shared) ---------------- */
function MicRecorder({ t, onTranscribed, presetText }) {
  const [phase, setPhase] = useState(presetText ? "done" : "idle"); // idle | rec | transcribing | done
  const [secs, setSecs] = useState(0);
  const [text, setText] = useState(presetText || "");
  const timer = useRef(null);

  useEffect(() => () => clearInterval(timer.current), []);

  const start = () => {
    setPhase("rec"); setSecs(0);
    timer.current = setInterval(() => setSecs(s => s + 1), 1000);
  };
  const stop = () => {
    clearInterval(timer.current);
    setPhase("transcribing");
    setTimeout(() => {
      const sample = t === window.RESONA_I18N.es
        ? "Soy consultor de procesos para pymes industriales. Ayudo a equipos de operaciones a ordenar su gestión y reducir costos."
        : "I'm a process consultant for industrial SMBs. I help operations teams tidy up their workflows and cut costs.";
      setText(sample); setPhase("done"); onTranscribed?.(sample);
    }, 2100);
  };

  return (
    <div className="col" style={{ gap: 18 }}>
      {phase !== "done" && (
        <div className="mic-stage">
          {phase === "rec"
            ? <Waveform bars={32} active height={64} />
            : phase === "transcribing"
              ? <Waveform bars={32} active height={64} />
              : <p className="muted" style={{ textAlign: "center", maxWidth: 320, margin: 0, lineHeight: 1.55 }}>{t.obRecPrompt}</p>}

          {phase !== "transcribing" ? (
            <button className={`mic-btn ${phase === "rec" ? "rec" : ""}`} onClick={phase === "rec" ? stop : start}>
              <Icon name={phase === "rec" ? "pause" : "mic"} />
            </button>
          ) : (
            <div className="row" style={{ gap: 10, color: "var(--accent)", fontWeight: 700 }}>
              <Icon name="loader" className="spin" size={20} /> {t.obTranscribing}
            </div>
          )}

          {phase === "rec" && <div className="mic-time tnum">{fmtDuration(secs)}</div>}
          {phase === "idle" && <span className="faint" style={{ fontWeight: 600 }}>{t.obTapToStart}</span>}
          {phase === "rec" && <span style={{ fontWeight: 700, color: "var(--danger)" }} className="row"><span style={{ width: 8, height: 8, borderRadius: 99, background: "var(--danger)", marginRight: 8 }} />{t.obRecording} · {t.obTapToStop}</span>}
        </div>
      )}

      {phase === "done" && (
        <div className="col reveal" style={{ gap: 10 }}>
          <div className="row between">
            <span className="row faint" style={{ gap: 7, fontWeight: 650, color: "var(--pos)" }}><Icon name="check" size={16} /> {t.obTranscribed}</span>
            <button className="btn btn-quiet btn-sm" onClick={() => { setText(""); setPhase("idle"); }}>
              <Icon name="mic" size={15} /> {t.rerecord}
            </button>
          </div>
          <textarea className="input" style={{ minHeight: 110 }} value={text}
            onChange={e => { setText(e.target.value); onTranscribed?.(e.target.value); }} />
        </div>
      )}
    </div>
  );
}

/* ---------------- Onboarding ---------------- */
function Onboarding({ t, lang, setLang, user, onDone }) {
  const [method, setMethod] = useState("write"); // write | record
  const [role, setRole] = useState("");
  const [about, setAbout] = useState("");
  const canFinish = role.trim() && about.trim();

  return (
    <div className="scene" style={{ background: "var(--bg)" }}>
      <div style={{ width: "100%", maxWidth: 600, margin: "0 auto", padding: "32px 24px 80px" }}>
        <div className="between" style={{ marginBottom: 36 }}>
          <Logo size={0.95} />
          <LangToggle lang={lang} setLang={setLang} />
        </div>

        <div className="steps" style={{ marginBottom: 22 }}>
          <span className="sd on" /><span className="sd off" />
        </div>

        <div className="row" style={{ gap: 14, marginBottom: 8 }}>
          <Avatar name={user.name} size={48} />
          <div>
            <div className="faint" style={{ fontWeight: 700, fontSize: 13 }}>{t.obWelcome}, {user.name.split(" ")[0]}</div>
            <h1 className="h1">{t.obTitle}</h1>
          </div>
        </div>
        <p className="muted" style={{ marginTop: 4, marginBottom: 26, lineHeight: 1.6, maxWidth: 520 }}>{t.obSub}</p>

        <Card className="col" style={{ gap: 22 }}>
          <Field label={t.obRole} icon="briefcase" placeholder={t.obRolePh} value={role} onChange={e => setRole(e.target.value)} />

          <div className="col" style={{ gap: 12 }}>
            <label style={{ fontSize: 13, fontWeight: 650 }}>{t.obAbout}</label>
            <div className="choice">
              <button className={method === "write" ? "on" : ""} onClick={() => setMethod("write")}>
                <span className="ci"><Icon name="edit" size={19} /></span>
                <span className="ct">{t.obWrite}</span>
                <span className="cs">{t.obWriteSub}</span>
              </button>
              <button className={method === "record" ? "on" : ""} onClick={() => setMethod("record")}>
                <span className="ci"><Icon name="mic" size={19} /></span>
                <span className="ct">{t.obRecord}</span>
                <span className="cs">{t.obRecordSub}</span>
              </button>
            </div>

            {method === "write" ? (
              <textarea className="input" style={{ minHeight: 120 }} placeholder={t.obAboutPh} value={about} onChange={e => setAbout(e.target.value)} />
            ) : (
              <div style={{ paddingTop: 6 }}>
                <MicRecorder t={t} onTranscribed={setAbout} presetText={about} />
              </div>
            )}
          </div>
        </Card>

        <div className="row" style={{ marginTop: 24, justifyContent: "flex-end" }}>
          <Button variant="primary" iconRight="arrowright" disabled={!canFinish}
            onClick={() => onDone({ role, about })}>
            {t.obFinish}
          </Button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { AuthScreen, Onboarding, MicRecorder, LangToggle, validEmail });
