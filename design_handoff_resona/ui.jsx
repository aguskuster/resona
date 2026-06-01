/* ============================================================
   RESONA — UI primitives  (exports to window)
   ============================================================ */
const { useState, useEffect, useRef, useCallback } = React;

/* ---------- Icons (stroke, 24px grid) ---------- */
const ICONS = {
  mail: "M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z|M3.5 7l8.5 6 8.5-6",
  lock: "M6 10V8a6 6 0 0 1 12 0v2|M5 10h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z|M5 20c0-3.3 3.1-6 7-6s7 2.7 7 6",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z|M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  eyeoff: "M3 3l18 18|M10.6 10.6a3 3 0 0 0 4.2 4.2|M9.4 5.3A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.4 4.1|M6.2 6.7A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 2.6-.3",
  google: "",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z|M21 21l-4.3-4.3",
  plus: "M12 5v14|M5 12h14",
  mic: "M12 15a3.5 3.5 0 0 0 3.5-3.5V6a3.5 3.5 0 1 0-7 0v5.5A3.5 3.5 0 0 0 12 15z|M5.5 11.5a6.5 6.5 0 0 0 13 0|M12 18v3",
  micoff: "M3 3l18 18|M9 9v2.5a3.5 3.5 0 0 0 5 3.2|M15 11.4V6a3.5 3.5 0 0 0-6.9-.8|M5.5 11.5a6.5 6.5 0 0 0 9.5 5.8M12 18v3",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M12 7v5l3.5 2",
  calendar: "M7 3v3M17 3v3|M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v11A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5z|M4 10h16",
  building: "M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16|M15 9h2a2 2 0 0 1 2 2v10|M8 7h2M8 11h2M8 15h2",
  briefcase: "M4 8.5A1.5 1.5 0 0 1 5.5 7h13A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z|M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7|M4 12h16",
  phone: "M5 4h3l1.5 4-2 1.5a12 12 0 0 0 5 5l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5C9.6 19.4 4.6 14.4 3.5 6.6A1.5 1.5 0 0 1 5 4z",
  check: "M5 12.5l4.5 4.5L19 7",
  checkmini: "M4 8l3 3 6-7",
  copy: "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1z|M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1",
  trash: "M4 7h16|M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2|M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13|M10 11v6M14 11v6",
  edit: "M12 20h9|M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  download: "M12 3v12|M7 11l5 5 5-5|M5 21h14",
  excel: "M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z|M14 3v5h5|M9.5 12l4 5M13.5 12l-4 5",
  doc: "M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z|M14 3v5h5|M9 13h6M9 16h6M9 10h2",
  upload: "M12 16V4|M7 9l5-5 5 5|M5 20h14",
  file: "M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z|M14 3v5h5",
  chevdown: "M6 9l6 6 6-6",
  chevright: "M9 6l6 6-6 6",
  chevleft: "M15 6l-6 6 6 6",
  x: "M6 6l12 12M18 6L6 18",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z|M19.4 13a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 0 1-4 0v-.1A1.6 1.6 0 0 0 7 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H1a2 2 0 0 1 0-4h.1A1.6 1.6 0 0 0 2.6 7a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H7a1.6 1.6 0 0 0 1-1.5V1a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V7a1.6 1.6 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z",
  logout: "M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4|M16 17l5-5-5-5|M21 12H9",
  waveform: "M5 10v4M9 6v12M13 8v8M17 4v16M21 9v6",
  sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
  arrowright: "M5 12h14|M13 6l6 6-6 6",
  arrowleft: "M19 12H5|M11 6l-6 6 6 6",
  refresh: "M21 12a9 9 0 1 1-2.6-6.4M21 4v4h-4",
  alert: "M12 9v4M12 17h.01|M10.3 4l-7.5 13A2 2 0 0 0 4.5 20h15a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0z",
  play: "M7 5l11 7-11 7z",
  pause: "M8 5v14M16 5v14",
  loader: "M12 3v3M12 18v3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M3 12h3M18 12h3M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1",
  camera: "M4 8.5A1.5 1.5 0 0 1 5.5 7H7l1.2-2h7.6L17 7h1.5A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z|M12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  filter: "M4 5h16l-6 7v6l-4 2v-8z",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M3 12h18|M12 3c2.5 2.4 3.9 5.6 4 9-.1 3.4-1.5 6.6-4 9-2.5-2.4-3.9-5.6-4-9 .1-3.4 1.5-6.6 4-9z",
};

function Icon({ name, size = 18, style, className, strokeWidth = 1.9 }) {
  if (name === "google") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" style={style} className={className} aria-hidden="true">
        <path fill="#4285F4" d="M21.6 12.2c0-.6-.1-1.2-.2-1.8H12v3.5h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.2z" />
        <path fill="#34A853" d="M12 22c2.7 0 5-1 6.6-2.6l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" />
        <path fill="#FBBC05" d="M6.4 13.8a6 6 0 0 1 0-3.6V7.6H3.1a10 10 0 0 0 0 8.8z" />
        <path fill="#EA4335" d="M12 6.3c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 3.1 7.6l3.3 2.6C7.2 8 9.4 6.3 12 6.3z" />
      </svg>
    );
  }
  const paths = (ICONS[name] || "").split("|").filter(Boolean);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
         style={style} className={className} aria-hidden="true">
      {paths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

/* ---------- Button ---------- */
function Button({ variant = "primary", size, icon, iconRight, children, className = "", ...rest }) {
  const cls = ["btn", `btn-${variant}`, size === "sm" ? "btn-sm" : "", !children ? "btn-icon" : "", className].filter(Boolean).join(" ");
  const { variant: _v, size: _s, icon: _i, iconRight: _ir, ...domRest } = rest;
  return (
    <button {...domRest} className={cls}>
      {icon && <Icon name={icon} />}
      {children}
      {iconRight && <Icon name={iconRight} />}
    </button>
  );
}

/* ---------- Card ---------- */
function Card({ children, className = "", pad = true, style, ...rest }) {
  return <div {...rest} className={`card ${pad ? "card-pad" : ""} ${className}`} style={style}>{children}</div>;
}

/* ---------- Avatar ---------- */
function Avatar({ name = "", src, size = 38, style }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase() || "?";
  return (
    <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.4, ...style }}>
      {src ? <img src={src} alt={name} /> : initials}
    </div>
  );
}

/* ---------- Input field ---------- */
function Field({ label, error, hint, icon, type = "text", as, children, ...rest }) {
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  const realType = isPw ? (show ? "text" : "password") : type;
  const Tag = as === "textarea" ? "textarea" : "input";
  return (
    <div className="field">
      {label && <label>{label}</label>}
      <div className="input-wrap">
        {icon && <span className="lead-icon"><Icon name={icon} /></span>}
        {children ? children : (
          <Tag {...rest} className={`input ${icon ? "has-icon" : ""} ${error ? "input-err" : ""}`} type={realType} />
        )}
        {isPw && (
          <button type="button" onClick={() => setShow(s => !s)}
            style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", border: 0, background: "transparent", color: "var(--ink-3)", cursor: "pointer", padding: 6, display: "flex" }}>
            <Icon name={show ? "eyeoff" : "eye"} size={18} />
          </button>
        )}
      </div>
      {error && <span className="err-txt">{error}</span>}
      {hint && !error && <span className="hint">{hint}</span>}
    </div>
  );
}

/* ---------- Password strength ---------- */
function pwScore(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 4);
}
function PwStrength({ pw, t }) {
  if (!pw) return null;
  const s = pwScore(pw);
  const labels = [t.pwWeak, t.pwWeak, t.pwOk, t.pwGood, t.pwStrong];
  const colors = ["var(--danger)", "var(--danger)", "var(--warn)", "#7aa83a", "var(--pos)"];
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="pw-bar">
        {[0, 1, 2, 3].map(i => <span key={i} className="pw-seg" style={{ background: i < s ? colors[s] : "var(--line)" }} />)}
      </div>
      <span className="hint" style={{ color: colors[s], fontWeight: 600 }}>{labels[s]}</span>
    </div>
  );
}

/* ---------- Waveform (animated / static) ---------- */
function Waveform({ bars = 40, active = false, height = 56, color, seed = 1, className = "" }) {
  const heights = useRef(null);
  if (!heights.current || heights.current.length !== bars) {
    const arr = [];
    let x = seed * 9973;
    for (let i = 0; i < bars; i++) {
      x = (x * 1103515245 + 12345) & 0x7fffffff;
      const base = 0.22 + (x % 1000) / 1000 * 0.78;
      // gentle envelope so the middle is taller
      const env = 0.55 + 0.45 * Math.sin((i / bars) * Math.PI);
      arr.push(Math.max(0.16, base * env));
    }
    heights.current = arr;
  }
  return (
    <div className={`wave ${active ? "" : "static"} ${className}`} style={{ height }}>
      {heights.current.map((h, i) => (
        <span key={i} className="bar" style={{
          height: `${h * 100}%`,
          background: color,
          animation: active ? `barpulse ${0.7 + (i % 5) * 0.12}s ease-in-out ${i * 0.045}s infinite` : "none",
        }} />
      ))}
    </div>
  );
}

/* mini waveform for cards */
function MiniWave({ secs = 1, bars = 28 }) {
  const arr = useRef(null);
  if (!arr.current) {
    const a = []; let x = secs * 7919 + 13;
    for (let i = 0; i < bars; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; a.push(4 + (x % 1000) / 1000 * 18); }
    arr.current = a;
  }
  return <div className="mwave">{arr.current.map((h, i) => <i key={i} style={{ height: h }} />)}</div>;
}

/* ---------- Tag chip ---------- */
function Tag({ label, onRemove }) {
  const c = window.RESONA_TAGS.colorFor(label);
  return (
    <span className={`tag ${onRemove ? "" : "no-x"}`} style={{ background: c.bg, color: c.fg, borderColor: c.line }}>
      {label}
      {onRemove && <button className="tag-x" onClick={onRemove} aria-label="remove"><Icon name="x" size={11} strokeWidth={2.4} /></button>}
    </span>
  );
}

/* ---------- Sentiment chip ---------- */
function Sentiment({ value, t }) {
  const map = { pos: ["sent-pos", t.sentPos], neu: ["sent-neu", t.sentNeu], warn: ["sent-warn", t.sentWarn] };
  const [cls, label] = map[value] || map.neu;
  return <span className={`sent ${cls}`}><span className="dot" />{label}</span>;
}

/* ---------- Logo ---------- */
function Logo({ size = 1, light = false, mark = true, word = true }) {
  const h = 18 * size;
  const bars = [0.5, 0.85, 0.32, 1, 0.62];
  return (
    <div className="row" style={{ gap: 9 * size }}>
      {mark && (
        <div className="row" style={{
          alignItems: "center", gap: 2.5 * size, padding: `${7 * size}px ${8 * size}px`,
          background: light ? "rgba(255,255,255,.16)" : "var(--accent)", borderRadius: 11 * size,
          boxShadow: light ? "none" : "0 4px 12px -4px color-mix(in oklab, var(--accent) 70%, transparent)",
        }}>
          {bars.map((b, i) => (
            <span key={i} style={{ width: 3 * size, height: h * b, borderRadius: 999, background: light ? "#fff" : "var(--accent-ink)" }} />
          ))}
        </div>
      )}
      {word && (
        <span style={{ fontWeight: 800, fontSize: 20 * size, letterSpacing: "-.02em", color: light ? "#fff" : "var(--ink)" }}>
          Resona
        </span>
      )}
    </div>
  );
}

/* ---------- Inline-editable value ---------- */
function InlineEdit({ value, onChange, as = "span", multiline = false, placeholder, className = "", style, emptyLabel }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef(null);
  useEffect(() => { setDraft(value); }, [value]);
  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      const el = ref.current;
      el.setSelectionRange(el.value.length, el.value.length);
      if (multiline) { el.style.height = "auto"; el.style.height = el.scrollHeight + "px"; }
    }
  }, [editing]);
  const commit = () => { setEditing(false); if (draft !== value) onChange(draft); };
  if (editing) {
    const Tag = multiline ? "textarea" : "input";
    return (
      <Tag ref={ref} className="ie-input" value={draft}
        style={{ ...style, ...(multiline ? {} : { width: `${Math.max((draft || placeholder || "").length, 4) + 1}ch` }) }}
        onChange={e => {
          setDraft(e.target.value);
          if (multiline) { e.target.style.height = "auto"; e.target.style.height = e.target.scrollHeight + "px"; }
        }}
        onBlur={commit}
        onKeyDown={e => {
          if (e.key === "Enter" && !multiline) { e.preventDefault(); commit(); }
          if (e.key === "Escape") { setDraft(value); setEditing(false); }
          if (e.key === "Enter" && multiline && (e.metaKey || e.ctrlKey)) commit();
        }} />
    );
  }
  const isEmpty = !value;
  const Tag = as;
  return (
    <Tag className={`ie ${className}`} style={style} onClick={() => setEditing(true)} tabIndex={0}
      onKeyDown={e => { if (e.key === "Enter") setEditing(true); }}>
      {isEmpty ? <span className="faint" style={{ fontStyle: "italic" }}>{emptyLabel || placeholder}</span> : value}
    </Tag>
  );
}

/* ---------- Toast system ---------- */
const ToastCtx = React.createContext(() => {});
function useToast() { return React.useContext(ToastCtx); }
function ToastHost({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((msg, opts = {}) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(ts => [...ts, { id, msg, icon: opts.icon || "check", loading: opts.loading }]);
    if (!opts.sticky) setTimeout(() => setToasts(ts => ts.filter(x => x.id !== id)), opts.duration || 2400);
    return id;
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toast-wrap">
        {toasts.map(t => (
          <div key={t.id} className="toast">
            <Icon name={t.loading ? "loader" : t.icon} className={t.loading ? "tk spin" : "tk"} />
            {t.msg}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- helpers ---------- */
function formatDate(iso, lang, opts) {
  try {
    return new Date(iso + "T00:00:00").toLocaleDateString(lang === "es" ? "es-AR" : "en-US",
      opts || { day: "numeric", month: "short", year: "numeric" });
  } catch { return iso; }
}
function relativeDay(iso, lang) {
  const d = new Date(iso + "T00:00:00"); const now = new Date();
  const days = Math.round((now - d) / 86400000);
  const T = window.RESONA_I18N[lang];
  if (days <= 0) return T.today;
  if (days === 1) return lang === "es" ? "ayer" : "yesterday";
  if (days < 7) return lang === "es" ? `hace ${days} días` : `${days} days ago`;
  return formatDate(iso, lang, { day: "numeric", month: "short" });
}
function fmtDuration(secs) {
  const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
  const p = n => String(n).padStart(2, "0");
  return h > 0 ? `${p(h)}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}

Object.assign(window, {
  Icon, Button, Card, Avatar, Field, PwStrength, pwScore,
  Waveform, MiniWave, Tag, Sentiment, Logo, InlineEdit,
  ToastHost, useToast, formatDate, relativeDay, fmtDuration,
});
