/* ============================================================
   RESONA — Root app: routing, state, tweaks
   ============================================================ */
const { useState, useEffect, useMemo, useRef } = React;
const {
  AuthScreen, Onboarding, AppHeader, Dashboard, NewMeeting, Ficha, Settings,
  ToastHost, Button, Icon, Logo,
  useTweaks, TweaksPanel, TweakSection, TweakColor, TweakRadio,
} = window;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "palette": ["#6C5CE7", "#15B8A6"],
  "font": "Plus Jakarta Sans",
  "corners": "cozy"
}/*EDITMODE-END*/;

const FONT_STACKS = {
  "Plus Jakarta Sans": '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
  "Manrope": '"Manrope", ui-sans-serif, system-ui, sans-serif',
  "DM Sans": '"DM Sans", ui-sans-serif, system-ui, sans-serif',
};
const CORNER_SETS = {
  cozy:  { xl: "26px", lg: "20px", r: "15px", sm: "10px" },
  soft:  { xl: "20px", lg: "15px", r: "12px", sm: "8px" },
  crisp: { xl: "12px", lg: "9px",  r: "7px",  sm: "5px" },
};

function applyTweaks(t) {
  const root = document.documentElement.style;
  const pal = Array.isArray(t.palette) ? t.palette : [t.palette];
  root.setProperty("--accent", pal[0]);
  root.setProperty("--accent-2", pal[1] || pal[0]);
  root.setProperty("--font", FONT_STACKS[t.font] || FONT_STACKS["Plus Jakarta Sans"]);
  const c = CORNER_SETS[t.corners] || CORNER_SETS.cozy;
  root.setProperty("--r-xl", c.xl); root.setProperty("--r-lg", c.lg);
  root.setProperty("--r", c.r); root.setProperty("--r-sm", c.sm);
}

function App() {
  const [tw, setTweak] = useTweaks(TWEAK_DEFAULTS);
  useEffect(() => { applyTweaks(tw); }, [tw]);

  const [lang, setLangState] = useState(() => localStorage.getItem("resona.lang") || "es");
  const setLang = (l) => { setLangState(l); localStorage.setItem("resona.lang", l); };
  const t = window.RESONA_I18N[lang];

  const [view, setView] = useState("auth"); // auth | onboarding | app
  const [screen, setScreen] = useState("dash"); // dash | new | ficha | settings
  const [user, setUser] = useState(null);
  const [meetings, setMeetings] = useState(() => window.RESONA_SEED.map(m => ({ ...m })));
  const [activeId, setActiveId] = useState(null);

  const active = meetings.find(m => m.id === activeId);

  // top of page on screen change
  useEffect(() => { window.scrollTo(0, 0); }, [screen, view, activeId]);

  const onAuthed = ({ name, email, isNew }) => {
    setUser({ name, email, profile: { role: "", about: "" } });
    setView(isNew ? "onboarding" : "app");
    setScreen("dash");
  };
  const finishOnboarding = (profile) => {
    setUser(u => ({ ...u, profile }));
    setView("app"); setScreen("dash");
  };
  const logout = () => { setUser(null); setView("auth"); setScreen("dash"); setActiveId(null); };

  const nav = (cmd) => {
    if (cmd.logout) return logout();
    if (cmd.screen) setScreen(cmd.screen);
  };
  const openMeeting = (id) => { setActiveId(id); setScreen("ficha"); };
  const patchMeeting = (changes) => setMeetings(ms => ms.map(m => m.id === activeId ? { ...m, ...changes } : m));
  const addMeeting = (m) => { setMeetings(ms => [m, ...ms]); setActiveId(m.id); setScreen("ficha"); };
  const deleteMeeting = (id) => { setMeetings(ms => ms.filter(m => m.id !== id)); setActiveId(null); setScreen("dash"); };

  const tweakPanel = (
    <TweaksPanel title="Tweaks">
      <TweakSection label={lang === "es" ? "Color de acento" : "Accent color"} />
      <TweakColor label={lang === "es" ? "Paleta" : "Palette"} value={tw.palette}
        options={[
          ["#6C5CE7", "#15B8A6"],
          ["#0E9C8A", "#3F8BE0"],
          ["#3B6FE0", "#7C5CE7"],
          ["#EE6C4D", "#E0A23B"],
          ["#D6457E", "#8A4FD0"],
        ]}
        onChange={v => setTweak("palette", v)} />
      <TweakSection label={lang === "es" ? "Tipografía" : "Typeface"} />
      <TweakRadio label={lang === "es" ? "Fuente" : "Font"} value={tw.font}
        options={["Plus Jakarta Sans", "Manrope", "DM Sans"]}
        onChange={v => setTweak("font", v)} />
      <TweakSection label={lang === "es" ? "Esquinas" : "Corners"} />
      <TweakRadio label={lang === "es" ? "Redondeo" : "Roundness"} value={tw.corners}
        options={["crisp", "soft", "cozy"]}
        onChange={v => setTweak("corners", v)} />
    </TweaksPanel>
  );

  let body;
  if (view === "auth") {
    body = <AuthScreen t={t} lang={lang} setLang={setLang} onAuthed={onAuthed} />;
  } else if (view === "onboarding") {
    body = <Onboarding t={t} lang={lang} setLang={setLang} user={user} onDone={finishOnboarding} />;
  } else {
    body = (
      <div className="shell">
        <AppHeader t={t} lang={lang} setLang={setLang} user={user} onNav={nav} active={screen} />
        {screen === "dash" && <Dashboard t={t} lang={lang} meetings={meetings} onOpen={openMeeting} onNew={() => setScreen("new")} />}
        {screen === "new" && <NewMeeting t={t} lang={lang} onCancel={() => setScreen("dash")} onDone={addMeeting} />}
        {screen === "ficha" && active && <Ficha key={active.id} t={t} lang={lang} meeting={active} userName={user.name} onBack={() => setScreen("dash")} patch={patchMeeting} onDelete={deleteMeeting} />}
        {screen === "ficha" && !active && <Dashboard t={t} lang={lang} meetings={meetings} onOpen={openMeeting} onNew={() => setScreen("new")} />}
        {screen === "settings" && <Settings t={t} lang={lang} user={user} onUpdateUser={(p) => setUser(u => ({ ...u, ...p }))} onBack={() => setScreen("dash")} onLogout={logout} />}
        {screen === "dash" && (
          <button className="btn btn-primary fab" onClick={() => setScreen("new")}>
            <Icon name="plus" /> {t.newMeeting}
          </button>
        )}
      </div>
    );
  }

  return (
    <ToastHost>
      {body}
      {tweakPanel}
    </ToastHost>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
