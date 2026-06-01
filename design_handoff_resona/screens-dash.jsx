/* ============================================================
   RESONA — App shell, Dashboard, New meeting + Processing
   ============================================================ */
const { useState, useEffect, useRef, useMemo, useCallback } = React;
const { Icon, Button, Card, Avatar, Field, Waveform, MiniWave, Tag, Sentiment, Logo,
  useToast, formatDate, relativeDay, fmtDuration, LangToggle } = window;

/* ---------------- App header ---------------- */
function AppHeader({ t, lang, setLang, user, onNav, active }) {
  const [menu, setMenu] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setMenu(false); };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <header className="appbar">
      <button onClick={() => onNav({ screen: "dash" })} style={{ border: 0, background: "none", cursor: "pointer", padding: 0 }}>
        <Logo size={0.92} />
      </button>
      <div className="grow" />
      <Button variant="soft" size="sm" icon="plus" className="hide-sm" onClick={() => onNav({ screen: "new" })}>
        {t.newMeeting}
      </Button>
      <LangToggle lang={lang} setLang={setLang} />
      <div style={{ position: "relative" }} ref={ref}>
        <button onClick={() => setMenu(m => !m)} style={{ border: 0, background: "none", cursor: "pointer", padding: 0, borderRadius: 99, boxShadow: menu ? "0 0 0 3px var(--accent-soft)" : "none" }}>
          <Avatar name={user.name} src={user.avatar} size={40} />
        </button>
        {menu && (
          <div className="menu" style={{ right: 0, top: 50 }}>
            <div style={{ padding: "8px 11px 10px" }}>
              <div style={{ fontWeight: 750, fontSize: 14 }}>{user.name}</div>
              <div className="faint" style={{ fontSize: 12.5, fontWeight: 500 }}>{user.email}</div>
            </div>
            <div className="menu-sep" />
            <button className="menu-item" onClick={() => { setMenu(false); onNav({ screen: "settings" }); }}>
              <Icon name="settings" /> {t.settings}
            </button>
            <button className="menu-item" onClick={() => { setMenu(false); onNav({ screen: "new" }); }}>
              <Icon name="plus" /> {t.newMeeting}
            </button>
            <div className="menu-sep" />
            <button className="menu-item danger" onClick={() => onNav({ logout: true })}>
              <Icon name="logout" /> {t.logout}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

/* ---------------- Dashboard ---------------- */
function Dashboard({ t, lang, meetings, onOpen, onNew }) {
  const [q, setQ] = useState("");
  const [tagFilter, setTagFilter] = useState(null);

  const allTags = useMemo(() => {
    const s = new Set();
    meetings.forEach(m => m.tags[lang].forEach(tg => s.add(tg)));
    return [...s];
  }, [meetings, lang]);

  const filtered = meetings.filter(m => {
    const hay = (m.title[lang] + " " + m.client.name + " " + m.client.company + " " + m.tags[lang].join(" ")).toLowerCase();
    const okQ = !q || hay.includes(q.toLowerCase());
    const okTag = !tagFilter || m.tags[lang].includes(tagFilter);
    return okQ && okTag;
  });

  if (meetings.length === 0) {
    return (
      <div className="main">
        <div className="empty card">
          <div className="em-ic"><Icon name="waveform" size={42} /></div>
          <div>
            <h2 className="h1" style={{ marginBottom: 10 }}>{t.emptyTitle}</h2>
            <p className="muted" style={{ maxWidth: 440, margin: "0 auto", lineHeight: 1.6 }}>{t.emptySub}</p>
          </div>
          <Button variant="primary" icon="upload" onClick={onNew}>{t.emptyCta}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="main">
      <div className="between" style={{ marginBottom: 22, alignItems: "flex-end" }}>
        <div>
          <h1 className="h1">{t.myMeetings}</h1>
          <p className="muted" style={{ margin: "6px 0 0", fontWeight: 600 }}>{t.meetingsCount(meetings.length)}</p>
        </div>
        <Button variant="primary" icon="plus" className="hide-sm" onClick={onNew}>{t.newMeeting}</Button>
      </div>

      {/* search + tag filters */}
      <div className="col" style={{ gap: 14, marginBottom: 24 }}>
        <Field icon="search">
          <input className="input has-icon" placeholder={t.searchPh} value={q} onChange={e => setQ(e.target.value)} />
        </Field>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="chip" style={tagFilter === null ? { background: "var(--accent)", color: "#fff" } : {}} onClick={() => setTagFilter(null)}>
            <Icon name="filter" size={14} /> {t.allTags}
          </button>
          {allTags.map(tg => {
            const c = window.RESONA_TAGS.colorFor(tg);
            const on = tagFilter === tg;
            return (
              <button key={tg} className="chip" onClick={() => setTagFilter(on ? null : tg)}
                style={on ? { background: c.fg, color: "#fff", borderColor: c.fg } : { background: c.bg, color: c.fg, borderColor: c.line }}>
                {tg}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          <div className="em-ic" style={{ background: "var(--bg-2)", color: "var(--ink-3)" }}><Icon name="search" size={40} /></div>
          <p className="muted" style={{ fontWeight: 600 }}>{t.noResults}</p>
          <Button variant="ghost" size="sm" onClick={() => { setQ(""); setTagFilter(null); }}>{t.clearFilters}</Button>
        </div>
      ) : (
        <div className="mgrid">
          {filtered.map(m => (
            <div key={m.id} className="card mcard" onClick={() => onOpen(m.id)}>
              <div className="mtop">
                <Sentiment value={m.sentiment} t={t} />
                <MiniWave secs={m.durSecs} />
              </div>
              <div className="mtitle">{m.title[lang]}</div>
              <div className="mmeta">
                <span className="row" style={{ gap: 5 }}><Icon name="building" size={14} />{m.client.company}</span>
                <span className="d" />
                <span className="row" style={{ gap: 5 }}><Icon name="clock" size={14} />{m.duration}</span>
                <span className="d" />
                <span>{relativeDay(m.loaded, lang)}</span>
              </div>
              <div className="mtags">
                {m.tags[lang].slice(0, 3).map(tg => <Tag key={tg} label={tg} />)}
                {m.tags[lang].length > 3 && <span className="chip" style={{ height: 26 }}>+{m.tags[lang].length - 3}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- New meeting (upload → process) ---------------- */
const PROC_STEPS = ["nmStep1", "nmStep2", "nmStep3", "nmStep4"];

function NewMeeting({ t, lang, onCancel, onDone }) {
  const [file, setFile] = useState(null);
  const [ctx, setCtx] = useState("");
  const [drag, setDrag] = useState(false);
  const [phase, setPhase] = useState("upload"); // upload | processing | error
  const [step, setStep] = useState(0);
  const inputRef = useRef(null);
  const timers = useRef([]);

  const pick = (fl) => {
    if (!fl) return;
    const secs = 600 + Math.floor(Math.random() * 2400);
    setFile({ name: fl.name || "reunion.mp3", size: fl.size || 4.2 * 1024 * 1024, durSecs: secs });
  };

  const fakeSize = (b) => (b / 1024 / 1024).toFixed(1) + " MB";

  const process = () => {
    setPhase("processing"); setStep(0);
    timers.current.forEach(clearTimeout); timers.current = [];
    // walk steps; fail on a deterministic-ish chance to show error handling? keep success.
    const durations = [1400, 1300, 1300, 1100];
    let acc = 0;
    durations.forEach((d, i) => {
      acc += d;
      timers.current.push(setTimeout(() => setStep(i + 1), acc));
    });
    timers.current.push(setTimeout(() => onDone(buildMeeting()), acc + 600));
  };

  const buildMeeting = () => {
    // craft a fresh meeting from the seed template, language-aware
    const base = window.RESONA_SEED[0];
    const id = "new-" + Date.now();
    const isEs = lang === "es";
    return {
      id, sentiment: "pos", isNew: true,
      loaded: new Date().toISOString().slice(0, 10),
      meetingDate: new Date().toISOString().slice(0, 10),
      duration: fmtDuration(file.durSecs), durSecs: file.durSecs,
      client: { name: isEs ? "Sofía Iturbe" : "Sofía Iturbe", company: "Helia Comercio", role: isEs ? "Jefa de Compras" : "Head of Procurement", email: "sofia@helia.com", phone: "" },
      tags: { es: ["cliente-nuevo", "e-commerce", "demo"], en: ["new-client", "e-commerce", "demo"] },
      title: { es: "Reunión con Sofía Iturbe — Helia Comercio", en: "Meeting with Sofía Iturbe — Helia Comercio" },
      summary: {
        es: "Demo con Helia, un e-commerce de productos para el hogar. Sofía quiere centralizar las minutas de proveedores y dejar de pasar todo a mano. Buena recepción del flujo de subir audio y exportar la ficha. Pidió una prueba con su equipo de compras.",
        en: "Demo with Helia, a home-goods e-commerce. Sofía wants to centralize supplier minutes and stop transcribing by hand. Great reception to the upload-and-export flow. She asked for a trial with her procurement team.",
      },
      keyPoints: {
        es: ["E-commerce de hogar, varias reuniones con proveedores por semana.", "Hoy toman notas a mano y se pierden detalles.", "Interesada en exportar a Excel para su seguimiento.", "Quiere una prueba con 3 personas de compras."],
        en: ["Home-goods e-commerce, several supplier meetings per week.", "Today they take notes by hand and lose details.", "Interested in exporting to Excel for their tracking.", "Wants a trial with 3 procurement people."],
      },
      nextSteps: {
        es: [{ t: "Habilitar prueba para el equipo de compras", done: false }, { t: "Enviar plantilla de export a Excel", done: false }],
        en: [{ t: "Enable trial for the procurement team", done: false }, { t: "Send Excel export template", done: false }],
      },
      transcript: {
        es: [["Sofía", "Tenemos muchas reuniones con proveedores y se nos escapan cosas."], ["Vos", "Subís el audio y te queda todo ordenado y exportable."], ["Sofía", "Probémoslo con el equipo."]],
        en: [["Sofía", "We have lots of supplier meetings and things slip through."], ["You", "You upload the audio and everything's organized and exportable."], ["Sofía", "Let's try it with the team."]],
      },
    };
  };

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /* -------- processing view -------- */
  if (phase === "processing") {
    return (
      <div className="main" style={{ maxWidth: 620 }}>
        <Card className="reveal" style={{ padding: 30 }}>
          <div className="col" style={{ alignItems: "center", gap: 8, marginBottom: 22, textAlign: "center" }}>
            <h2 className="h2">{t.nmProcessing}</h2>
            <p className="muted" style={{ margin: 0 }}>{t.nmProcessingSub}</p>
          </div>
          <Waveform bars={48} active height={72} className="" />
          <div className="pbar" style={{ margin: "22px 0 20px" }}>
            <i style={{ width: `${(step / 4) * 100}%` }} />
          </div>
          <div className="psteps">
            {PROC_STEPS.map((s, i) => {
              const state = i < step ? "done" : i === step ? "active" : "";
              return (
                <div key={s} className={`pstep ${state}`}>
                  <span className="pst-ic">
                    {state === "done" ? <Icon name="checkmini" size={15} strokeWidth={2.6} />
                      : state === "active" ? <Icon name="loader" className="spin" size={15} />
                        : <span style={{ width: 6, height: 6, borderRadius: 99, background: "currentColor" }} />}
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

  /* -------- error view -------- */
  if (phase === "error") {
    return (
      <div className="main" style={{ maxWidth: 560 }}>
        <Card className="reveal col" style={{ gap: 18, alignItems: "flex-start" }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: "var(--warn-bg)", color: "var(--warn)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="alert" size={26} />
          </div>
          <div>
            <h2 className="h2">{t.nmErrTitle}</h2>
            <p className="muted" style={{ margin: "8px 0 0", lineHeight: 1.55 }}>{t.nmErrSub}</p>
          </div>
          <div className="row" style={{ gap: 10 }}>
            <Button variant="primary" icon="refresh" onClick={process}>{t.nmRetry}</Button>
            <Button variant="ghost" onClick={() => setPhase("upload")}>{t.nmReplace}</Button>
          </div>
        </Card>
      </div>
    );
  }

  /* -------- upload view -------- */
  return (
    <div className="main" style={{ maxWidth: 620 }}>
      <button className="btn btn-quiet btn-sm" style={{ marginBottom: 14 }} onClick={onCancel}>
        <Icon name="arrowleft" size={16} /> {t.back}
      </button>
      <h1 className="h1" style={{ marginBottom: 6 }}>{t.nmTitle}</h1>
      <p className="muted" style={{ marginTop: 0, marginBottom: 24 }}>{t.nmSub}</p>

      <input ref={inputRef} type="file" accept="audio/*" style={{ display: "none" }}
        onChange={e => pick(e.target.files[0])} />

      {!file ? (
        <div className={`dropzone ${drag ? "drag" : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0] || { name: "reunion-cliente.mp3" }); }}>
          <div className="dz-ic"><Icon name="upload" size={30} /></div>
          <div>
            <div className="h3" style={{ marginBottom: 4 }}>{t.nmDrop}</div>
            <div className="muted">{t.nmDropSub}</div>
          </div>
          <div className="row faint" style={{ gap: 8, fontSize: 12.5, fontWeight: 600 }}>MP3 · M4A · WAV</div>
        </div>
      ) : (
        <div className="col" style={{ gap: 18 }}>
          <div className="filepill">
            <div className="fp-ic"><Icon name="file" size={22} /></div>
            <div className="grow col" style={{ gap: 4 }}>
              <div style={{ fontWeight: 700 }}>{file.name}</div>
              <div className="faint" style={{ fontSize: 13, fontWeight: 600 }} className="row">
                <span className="row" style={{ gap: 6 }}><Icon name="clock" size={13} />{fmtDuration(file.durSecs)} · {fakeSize(file.size)}</span>
              </div>
            </div>
            <button className="btn btn-quiet btn-sm" onClick={() => setFile(null)}>{t.nmReplace}</button>
          </div>
          <div style={{ paddingTop: 4 }}>
            <MiniWaveLong secs={file.durSecs} />
          </div>
          <Field label={t.nmContext} hint={t.nmContextHint}>
            <textarea className="input" style={{ minHeight: 72 }} placeholder={t.nmContextPh} value={ctx} onChange={e => setCtx(e.target.value)} />
          </Field>
          <div className="row between">
            <span className="faint row" style={{ gap: 7, fontSize: 13, fontWeight: 600 }}>
              <Icon name="micoff" size={16} /> {t.nmRecordSoon}
            </span>
            <Button variant="primary" icon="sparkle" onClick={process}>{t.nmProcess}</Button>
          </div>
        </div>
      )}
    </div>
  );
}

/* wide static waveform preview for an uploaded file */
function MiniWaveLong({ secs }) {
  const bars = 72;
  const arr = useMemo(() => {
    const a = []; let x = secs * 7919 + 5;
    for (let i = 0; i < bars; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; const env = 0.5 + 0.5 * Math.sin(i / bars * Math.PI * 3); a.push(0.18 + (x % 1000) / 1000 * 0.82 * env); }
    return a;
  }, [secs]);
  return (
    <div className="wave static" style={{ height: 44, gap: 2 }}>
      {arr.map((h, i) => <span key={i} className="bar" style={{ height: `${h * 100}%`, width: 3 }} />)}
    </div>
  );
}

Object.assign(window, { AppHeader, Dashboard, NewMeeting });
