/* ============================================================
   RESONA — Ficha (meeting detail) + Settings
   ============================================================ */
const { useState, useEffect, useRef, useMemo } = React;
const { Icon, Button, Card, Avatar, Field, Waveform, Tag, Sentiment, Logo, InlineEdit,
  useToast, formatDate, relativeDay, fmtDuration, MicRecorder, LangToggle } = window;

/* ---- export helpers (generate real downloadable files) ---- */
function download(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 200);
}
function exportExcel(m, lang) {
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const rows = [];
  const sect = (title) => rows.push(`<tr><td colspan="2" style="background:#6C5CE7;color:#fff;font-weight:bold">${esc(title)}</td></tr>`);
  const kv = (k, v) => rows.push(`<tr><td style="font-weight:bold;background:#F2ECE3">${esc(k)}</td><td>${esc(v)}</td></tr>`);
  const T = window.RESONA_I18N[lang];
  sect(m.title[lang]);
  kv(T.clientData, ""); kv(T.fName, m.client.name); kv(T.fCompany, m.client.company); kv(T.fRole, m.client.role); kv(T.fEmail, m.client.email); kv(T.fPhone, m.client.phone);
  kv(T.duration, m.duration); kv(T.meetingDate, m.meetingDate);
  sect(T.summary); rows.push(`<tr><td colspan="2">${esc(m.summary[lang])}</td></tr>`);
  sect(T.keyPoints); m.keyPoints[lang].forEach(p => rows.push(`<tr><td colspan="2">• ${esc(p)}</td></tr>`));
  sect(T.nextSteps); m.nextSteps[lang].forEach(s => rows.push(`<tr><td>${s.done ? "✓" : "○"}</td><td>${esc(s.t)}</td></tr>`));
  sect(T.tags); rows.push(`<tr><td colspan="2">${m.tags[lang].join(", ")}</td></tr>`);
  const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><table border="1" cellspacing="0" cellpadding="6" style="font-family:Calibri,Arial">${rows.join("")}</table></body></html>`;
  download(`${m.title[lang].replace(/[^\w\s-]/g, "").slice(0, 40)}.xls`, new Blob([html], { type: "application/vnd.ms-excel" }));
}
function exportDoc(m, lang) {
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const T = window.RESONA_I18N[lang];
  const empty = (v) => v || `<span style="color:#999;font-style:italic">${T.notDetected}</span>`;
  const body = `
    <h1 style="color:#2A251F;margin-bottom:4px">${esc(m.title[lang])}</h1>
    <p style="color:#6E665B">${T.duration}: ${m.duration} · ${T.meetingDate}: ${m.meetingDate}</p>
    <h2 style="color:#6C5CE7">${T.clientData}</h2>
    <p>${T.fName}: ${empty(esc(m.client.name))}<br>${T.fCompany}: ${empty(esc(m.client.company))}<br>${T.fRole}: ${empty(esc(m.client.role))}<br>${T.fEmail}: ${empty(esc(m.client.email))}<br>${T.fPhone}: ${empty(esc(m.client.phone))}</p>
    <h2 style="color:#6C5CE7">${T.summary}</h2><p>${esc(m.summary[lang])}</p>
    <h2 style="color:#6C5CE7">${T.keyPoints}</h2><ul>${m.keyPoints[lang].map(p => `<li>${esc(p)}</li>`).join("")}</ul>
    <h2 style="color:#6C5CE7">${T.nextSteps}</h2><ul>${m.nextSteps[lang].map(s => `<li>${s.done ? "☑" : "☐"} ${esc(s.t)}</li>`).join("")}</ul>
    <h2 style="color:#6C5CE7">${T.tags}</h2><p>${m.tags[lang].join(" · ")}</p>`;
  const html = `<html><head><meta charset="utf-8"></head><body style="font-family:Calibri,Arial;line-height:1.5">${body}</body></html>`;
  download(`${m.title[lang].replace(/[^\w\s-]/g, "").slice(0, 40)}.doc`, new Blob([html], { type: "application/msword" }));
}
function fichaToText(m, lang) {
  const T = window.RESONA_I18N[lang];
  return [
    m.title[lang], "",
    `${T.clientData}: ${m.client.name} · ${m.client.company} · ${m.client.email || "—"} · ${m.client.phone || "—"}`,
    `${T.duration}: ${m.duration}`, "",
    `${T.summary}: ${m.summary[lang]}`, "",
    `${T.keyPoints}:`, ...m.keyPoints[lang].map(p => "• " + p), "",
    `${T.nextSteps}:`, ...m.nextSteps[lang].map(s => (s.done ? "[x] " : "[ ] ") + s.t), "",
    `${T.tags}: ${m.tags[lang].join(", ")}`,
  ].join("\n");
}

/* ---- staggered card wrapper for progressive reveal ----
   JS-state driven (not pure CSS animation) so the committed/resting
   style is always opacity:1 — content can never get stuck hidden in a
   backgrounded tab, and it screenshots reliably. */
function Reveal({ i = 0, children, ...rest }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const tm = setTimeout(() => setShown(true), 50 + i * 90);
    return () => clearTimeout(tm);
  }, []);
  return (
    <div style={{
      transition: "opacity .5s var(--ease), transform .5s var(--ease)",
      opacity: shown ? 1 : 0,
      transform: shown ? "none" : "translateY(16px)",
      willChange: "opacity, transform",
    }} {...rest}>{children}</div>
  );
}

/* ---------------- Ficha ---------------- */
function Ficha({ t, lang, meeting, userName, onBack, patch, onDelete }) {
  const toast = useToast();
  const [exportMenu, setExportMenu] = useState(false);
  const [moreMenu, setMoreMenu] = useState(false);
  const [showTr, setShowTr] = useState(false);
  const [newTag, setNewTag] = useState("");
  const [addingTag, setAddingTag] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const m = meeting;
  const expRef = useRef(null), moreRef = useRef(null), tagRef = useRef(null);

  useEffect(() => {
    const h = (e) => {
      if (expRef.current && !expRef.current.contains(e.target)) setExportMenu(false);
      if (moreRef.current && !moreRef.current.contains(e.target)) setMoreMenu(false);
      if (tagRef.current && !tagRef.current.contains(e.target)) { setAddingTag(false); }
    };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, []);

  const setClient = (k, v) => patch({ client: { ...m.client, [k]: v } });
  const setTitle = (v) => patch({ title: { ...m.title, [lang]: v } });
  const setSummary = (v) => patch({ summary: { ...m.summary, [lang]: v } });
  const setSentiment = (v) => patch({ sentiment: v });

  const toggleStep = (i) => {
    const arr = m.nextSteps[lang].map((s, j) => j === i ? { ...s, done: !s.done } : s);
    // mirror toggle across both languages by index
    const other = lang === "es" ? "en" : "es";
    const arrOther = m.nextSteps[other].map((s, j) => j === i ? { ...s, done: arr[i].done } : s);
    patch({ nextSteps: { [lang]: arr, [other]: arrOther } });
  };
  const removeTag = (tag) => {
    const idx = m.tags[lang].indexOf(tag);
    const other = lang === "es" ? "en" : "es";
    patch({ tags: { [lang]: m.tags[lang].filter((_, j) => j !== idx), [other]: m.tags[other].filter((_, j) => j !== idx) } });
  };
  const addTag = () => {
    const v = newTag.trim().toLowerCase().replace(/\s+/g, "-");
    if (!v) { setAddingTag(false); return; }
    const other = lang === "es" ? "en" : "es";
    patch({ tags: { [lang]: [...m.tags[lang], v], [other]: [...m.tags[other], v] } });
    setNewTag(""); setAddingTag(false);
  };

  const doExport = (kind) => {
    setExportMenu(false);
    const id = toast(t.exporting, { loading: true, sticky: true });
    setTimeout(() => {
      kind === "excel" ? exportExcel(m, lang) : exportDoc(m, lang);
    }, 650);
    setTimeout(() => { window.__dismissToast?.(id); }, 700);
    // simpler: just show downloaded toast after delay
    setTimeout(() => toast(t.exported, { icon: "download" }), 760);
  };

  const sentiments = ["pos", "neu", "warn"];

  return (
    <div className="main main-wide">
      {/* action bar */}
      <div className="between" style={{ marginBottom: 22 }}>
        <button className="btn btn-quiet btn-sm" onClick={onBack}>
          <Icon name="arrowleft" size={16} /> <span className="hide-sm">{t.myMeetings}</span>
        </button>
        <div className="row" style={{ gap: 8 }}>
          <div style={{ position: "relative" }} ref={expRef}>
            <Button variant="primary" size="sm" icon="download" iconRight="chevdown" onClick={() => setExportMenu(s => !s)}>
              <span className="ficha-actions-text">{lang === "es" ? "Exportar" : "Export"}</span>
            </Button>
            {exportMenu && (
              <div className="menu" style={{ right: 0, top: 42 }}>
                <button className="menu-item" onClick={() => doExport("excel")}><Icon name="excel" /> {t.exportExcel}</button>
                <button className="menu-item" onClick={() => doExport("doc")}><Icon name="doc" /> {t.exportDoc}</button>
              </div>
            )}
          </div>
          <div style={{ position: "relative" }} ref={moreRef}>
            <Button variant="ghost" size="sm" onClick={() => setMoreMenu(s => !s)}><Icon name="chevdown" size={16} /></Button>
            {moreMenu && (
              <div className="menu" style={{ right: 0, top: 42 }}>
                <button className="menu-item" onClick={() => { setMoreMenu(false); navigator.clipboard?.writeText(fichaToText(m, lang)); toast(t.copied, { icon: "copy" }); }}>
                  <Icon name="copy" /> {t.copyFicha}
                </button>
                <div className="menu-sep" />
                <button className="menu-item danger" onClick={() => { setMoreMenu(false); setConfirmDel(true); }}>
                  <Icon name="trash" /> {t.deleteMeeting}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="ficha">
        <div className="ficha-main">
          {/* header card */}
          <Reveal i={0}>
            <Card>
              <div className="row wrap" style={{ gap: 10, marginBottom: 14 }}>
                <SentimentPicker value={m.sentiment} onChange={setSentiment} t={t} options={sentiments} />
                <span className="chip"><Avatar name={userName} size={18} style={{ fontSize: 9 }} /> {t.youAre} · {userName}</span>
                {m.isNew && <span className="chip" style={{ background: "var(--accent-soft)", color: "var(--accent)" }}><Icon name="sparkle" size={13} /> {t.today}</span>}
              </div>
              <h1 className="h1" style={{ lineHeight: 1.15 }}>
                <InlineEdit value={m.title[lang]} onChange={setTitle} />
              </h1>
              <div className="row wrap" style={{ gap: 18, marginTop: 16, color: "var(--ink-2)", fontWeight: 600, fontSize: 13.5 }}>
                <span className="row" style={{ gap: 7 }}><Icon name="calendar" size={16} /> {t.loadedOn} {relativeDay(m.loaded, lang)}</span>
                <span className="row" style={{ gap: 7 }}><Icon name="clock" size={16} /> {t.duration} <b className="mono" style={{ color: "var(--ink)" }}>{m.duration}</b></span>
                {m.meetingDate && <span className="row" style={{ gap: 7 }}><Icon name="waveform" size={16} /> {formatDate(m.meetingDate, lang)}</span>}
              </div>
            </Card>
          </Reveal>

          {/* summary */}
          <Reveal i={1}>
            <Card>
              <div className="h3" style={{ marginBottom: 10, color: "var(--accent)" }}>{t.summary}</div>
              <div style={{ fontSize: 15.5, lineHeight: 1.65 }}>
                <InlineEdit as="div" multiline value={m.summary[lang]} onChange={setSummary} />
              </div>
            </Card>
          </Reveal>

          {/* key points */}
          <Reveal i={2}>
            <Card>
              <div className="h3" style={{ marginBottom: 16, color: "var(--accent)" }}>{t.keyPoints}</div>
              <ul className="bullets">
                {m.keyPoints[lang].map((p, i) => (
                  <li key={i}><span className="bdot" /><span>{p}</span></li>
                ))}
              </ul>
            </Card>
          </Reveal>

          {/* next steps */}
          <Reveal i={3}>
            <Card>
              <div className="h3" style={{ marginBottom: 12, color: "var(--accent)" }}>{t.nextSteps}</div>
              <div className="checklist">
                {m.nextSteps[lang].map((s, i) => (
                  <div key={i} className={`check ${s.done ? "done" : ""}`} onClick={() => toggleStep(i)}>
                    <span className="box"><Icon name="checkmini" size={13} strokeWidth={2.8} /></span>
                    <span className="ctext">{s.t}</span>
                  </div>
                ))}
              </div>
            </Card>
          </Reveal>

          {/* transcript */}
          <Reveal i={4}>
            <Card>
              <button className="tr-toggle" onClick={() => setShowTr(s => !s)}>
                <span className="h3">{t.transcript}</span>
                <span className="chip">{showTr ? t.hideTranscript : t.showTranscript} <Icon name={showTr ? "chevdown" : "chevright"} size={15} /></span>
              </button>
              {showTr && (
                <div className="tr-body reveal" style={{ marginTop: 16 }}>
                  {m.transcript[lang].map((ln, i) => (
                    <div key={i} className="tr-line"><span className="who">{ln[0]}</span><span>{ln[1]}</span></div>
                  ))}
                  <div className="faint" style={{ fontSize: 12.5, fontStyle: "italic" }}>
                    {lang === "es" ? "— fragmento de la transcripción completa —" : "— excerpt of the full transcript —"}
                  </div>
                </div>
              )}
            </Card>
          </Reveal>
        </div>

        {/* side */}
        <div className="ficha-side">
          {/* client */}
          <Reveal i={1}>
            <Card>
              <div className="h3" style={{ marginBottom: 6 }}>{t.clientData}</div>
              <ClientRow t={t} icon="user" label={t.fName} val={m.client.name} onChange={v => setClient("name", v)} />
              <ClientRow t={t} icon="building" label={t.fCompany} val={m.client.company} onChange={v => setClient("company", v)} />
              <ClientRow t={t} icon="briefcase" label={t.fRole} val={m.client.role} onChange={v => setClient("role", v)} />
              <ClientRow t={t} icon="mail" label={t.fEmail} val={m.client.email} onChange={v => setClient("email", v)} />
              <ClientRow t={t} icon="phone" label={t.fPhone} val={m.client.phone} onChange={v => setClient("phone", v)} />
              <Button variant="soft" className="btn-block" icon="user" style={{ marginTop: 16 }}
                onClick={() => toast(t.contactSaved, { icon: "check" })}>{t.saveContact}</Button>
            </Card>
          </Reveal>

          {/* tags */}
          <Reveal i={2}>
            <Card>
              <div className="h3" style={{ marginBottom: 14 }}>{t.tags}</div>
              <div className="row wrap" style={{ gap: 8 }}>
                {m.tags[lang].map(tg => <Tag key={tg} label={tg} onRemove={() => removeTag(tg)} />)}
                <span ref={tagRef}>
                  {addingTag ? (
                    <input autoFocus className="ie-input" style={{ width: "12ch", fontSize: 12.5 }} value={newTag}
                      placeholder={t.addTag}
                      onChange={e => setNewTag(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") addTag(); if (e.key === "Escape") setAddingTag(false); }}
                      onBlur={addTag} />
                  ) : (
                    <button className="chip" style={{ cursor: "pointer", borderColor: "var(--line-2)", border: "1px dashed var(--line-2)", background: "transparent" }} onClick={() => setAddingTag(true)}>
                      <Icon name="plus" size={13} /> {t.addTag}
                    </button>
                  )}
                </span>
              </div>
            </Card>
          </Reveal>

          {/* export panel */}
          <Reveal i={3}>
            <Card style={{ background: "var(--surface-2)" }}>
              <div className="h3" style={{ marginBottom: 12 }}>{lang === "es" ? "Exportar ficha" : "Export card"}</div>
              <div className="col" style={{ gap: 8 }}>
                <Button variant="ghost" className="btn-block" icon="excel" onClick={() => doExport("excel")} style={{ justifyContent: "flex-start" }}>{t.exportExcel}</Button>
                <Button variant="ghost" className="btn-block" icon="doc" onClick={() => doExport("doc")} style={{ justifyContent: "flex-start" }}>{t.exportDoc}</Button>
                <Button variant="quiet" className="btn-block" icon="copy" onClick={() => { navigator.clipboard?.writeText(fichaToText(m, lang)); toast(t.copied, { icon: "copy" }); }} style={{ justifyContent: "flex-start" }}>{t.copyFicha}</Button>
              </div>
            </Card>
          </Reveal>
        </div>
      </div>

      {confirmDel && (
        <div className="overlay" onClick={() => setConfirmDel(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: "var(--warn-bg)", color: "var(--danger)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
              <Icon name="trash" size={24} />
            </div>
            <h2 className="h2" style={{ marginBottom: 8 }}>{t.deleteConfirm}</h2>
            <p className="muted" style={{ marginTop: 0, lineHeight: 1.55 }}>{t.deleteConfirmSub}</p>
            <div className="row" style={{ gap: 10, marginTop: 22, justifyContent: "flex-end" }}>
              <Button variant="ghost" onClick={() => setConfirmDel(false)}>{t.cancel}</Button>
              <Button variant="primary" icon="trash" style={{ background: "var(--danger)" }} onClick={() => { setConfirmDel(false); onDelete(m.id); }}>{t.delete}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SentimentPicker({ value, onChange, t, options }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <span style={{ position: "relative" }} ref={ref}>
      <span style={{ cursor: "pointer" }} onClick={() => setOpen(o => !o)}><Sentiment value={value} t={t} /></span>
      {open && (
        <div className="menu" style={{ left: 0, top: 38, minWidth: 200 }}>
          {options.map(o => (
            <button key={o} className="menu-item" onClick={() => { onChange(o); setOpen(false); }}>
              <Sentiment value={o} t={t} />
            </button>
          ))}
        </div>
      )}
    </span>
  );
}

function ClientRow({ t, icon, label, val, onChange }) {
  return (
    <div className="kv">
      <span className="kv-ic"><Icon name={icon} size={17} /></span>
      <div className="col" style={{ gap: 2, minWidth: 0, flex: 1 }}>
        <span className="kv-l">{label}</span>
        <span className="kv-v" style={{ wordBreak: "break-word" }}>
          <InlineEdit value={val} onChange={onChange} emptyLabel={t.notDetected} placeholder={label} />
        </span>
      </div>
    </div>
  );
}

/* ---------------- Settings ---------------- */
function Settings({ t, lang, user, onUpdateUser, onBack, onLogout }) {
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState(user.profile?.role || "");
  const [about, setAbout] = useState(user.profile?.about || "");
  const [reRecord, setReRecord] = useState(false);
  const [pw, setPw] = useState({ cur: "", next: "" });

  return (
    <div className="main" style={{ maxWidth: 720 }}>
      <button className="btn btn-quiet btn-sm" style={{ marginBottom: 14 }} onClick={onBack}>
        <Icon name="arrowleft" size={16} /> {t.back}
      </button>
      <h1 className="h1" style={{ marginBottom: 26 }}>{t.settings}</h1>

      <div className="col" style={{ gap: 18 }}>
        {/* avatar + personal */}
        <Card>
          <div className="h3" style={{ marginBottom: 18 }}>{t.personal}</div>
          <div className="row" style={{ gap: 18, marginBottom: 20 }}>
            <Avatar name={name} src={user.avatar} size={68} />
            <Button variant="ghost" size="sm" icon="camera">{t.changeAvatar}</Button>
          </div>
          <div className="col" style={{ gap: 16 }}>
            <Field label={t.name} icon="user" value={name} onChange={e => setName(e.target.value)} />
            <Field label={t.email} icon="mail" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="row" style={{ marginTop: 18, justifyContent: "flex-end" }}>
            <Button variant="primary" onClick={() => { onUpdateUser({ name, email }); toast(t.accountUpdated); }}>{t.save}</Button>
          </div>
        </Card>

        {/* profile */}
        <Card>
          <div className="h3" style={{ marginBottom: 4 }}>{t.yourProfile}</div>
          <p className="muted" style={{ marginTop: 4, marginBottom: 18, fontSize: 14, lineHeight: 1.5 }}>{t.yourProfileSub}</p>
          <div className="col" style={{ gap: 16 }}>
            <Field label={t.obRole} icon="briefcase" value={role} onChange={e => setRole(e.target.value)} />
            {!reRecord ? (
              <Field label={t.obAbout}>
                <div className="input-wrap">
                  <textarea className="input" style={{ minHeight: 96 }} value={about} onChange={e => setAbout(e.target.value)} />
                </div>
              </Field>
            ) : (
              <div className="col" style={{ gap: 8 }}>
                <label style={{ fontSize: 13, fontWeight: 650 }}>{t.obAbout}</label>
                <MicRecorder t={t} onTranscribed={setAbout} presetText="" />
              </div>
            )}
            <button className="btn btn-quiet btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => setReRecord(r => !r)}>
              <Icon name="mic" size={15} /> {reRecord ? t.cancel : t.rerecord}
            </button>
          </div>
          <div className="row" style={{ marginTop: 18, justifyContent: "flex-end" }}>
            <Button variant="primary" onClick={() => { onUpdateUser({ profile: { role, about } }); toast(t.profileUpdated); }}>{t.save}</Button>
          </div>
        </Card>

        {/* password */}
        <Card>
          <div className="h3" style={{ marginBottom: 18 }}>{t.changePw}</div>
          <div className="col" style={{ gap: 16 }}>
            <Field label={t.currentPw} icon="lock" type="password" value={pw.cur} onChange={e => setPw(s => ({ ...s, cur: e.target.value }))} />
            <Field label={t.newPw} icon="lock" type="password" value={pw.next} onChange={e => setPw(s => ({ ...s, next: e.target.value }))} />
          </div>
          <div className="row" style={{ marginTop: 18, justifyContent: "flex-end" }}>
            <Button variant="primary" disabled={!pw.cur || pw.next.length < 8} onClick={() => { setPw({ cur: "", next: "" }); toast(t.pwUpdated); }}>{t.changePw}</Button>
          </div>
        </Card>

        {/* danger */}
        <Card style={{ borderColor: "color-mix(in oklab, var(--danger) 30%, var(--line))" }}>
          <div className="h3" style={{ marginBottom: 16, color: "var(--danger)" }}>{t.dangerZone}</div>
          <div className="row between wrap" style={{ gap: 12 }}>
            <Button variant="ghost" icon="logout" onClick={onLogout}>{t.logout}</Button>
            <Button variant="ghost" icon="trash" style={{ color: "var(--danger)", borderColor: "color-mix(in oklab, var(--danger) 35%, var(--line))" }}>{t.deleteAccount}</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

Object.assign(window, { Ficha, Settings });
