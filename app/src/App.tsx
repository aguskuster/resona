import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { Icon, ToastHost } from './ui';
import { RESONA_I18N } from './i18n';
import { StoreProvider, useStore } from './store';
import { AuthScreen } from './screens/Auth';
import { Onboarding } from './screens/Onboarding';
import { AppHeader, type NavCommand } from './screens/AppHeader';
import { Dashboard } from './screens/Dashboard';
import { NewMeeting } from './screens/NewMeeting';
import { Ficha } from './screens/Ficha';
import { Settings } from './screens/Settings';
import type { UserProfile } from './types';

function useScrollTopOnRouteChange() {
  const loc = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);
}

function AuthRoute() {
  useScrollTopOnRouteChange();
  const { lang, setLang, user } = useStore();
  const nav = useNavigate();
  const t = RESONA_I18N[lang];
  // Defer navigation until the store's onAuthStateChange listener has
  // populated `user`. Otherwise Shell sees user=null and bounces back to /login.
  const [pendingPath, setPendingPath] = useState<string | null>(null);

  useEffect(() => {
    if (user && pendingPath) {
      nav(pendingPath, { replace: true });
      setPendingPath(null);
    }
  }, [user, pendingPath, nav]);

  return (
    <AuthScreen
      t={t}
      lang={lang}
      setLang={setLang}
      onAuthed={({ isNew }) => {
        setPendingPath(isNew ? '/onboarding' : '/meetings');
      }}
    />
  );
}

function OnboardingRoute() {
  useScrollTopOnRouteChange();
  const { lang, setLang, user, loading, patchUser } = useStore();
  const nav = useNavigate();
  const t = RESONA_I18N[lang];

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <Onboarding
      t={t}
      lang={lang}
      setLang={setLang}
      user={user}
      onDone={(profile: UserProfile) => {
        patchUser({ profile });
        nav('/meetings', { replace: true });
      }}
    />
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  useScrollTopOnRouteChange();
  const { lang, setLang, user, loading, logout } = useStore();
  const nav = useNavigate();
  const t = RESONA_I18N[lang];

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const onNav = (cmd: NavCommand) => {
    if ('logout' in cmd) {
      logout().then(() => nav('/login', { replace: true }));
      return;
    }
    if (cmd.screen === 'dash') nav('/meetings');
    else if (cmd.screen === 'new') nav('/meetings/new');
    else if (cmd.screen === 'settings') nav('/settings');
  };

  return (
    <div className="shell">
      <AppHeader
        t={t}
        lang={lang}
        setLang={setLang}
        user={user}
        onNav={onNav}
      />
      {children}
    </div>
  );
}

function DashboardRoute() {
  const { lang, meetings } = useStore();
  const nav = useNavigate();
  const t = RESONA_I18N[lang];

  return (
    <Shell>
      <Dashboard
        t={t}
        lang={lang}
        meetings={meetings}
        onOpen={(id) => nav(`/meetings/${id}`)}
        onNew={() => nav('/meetings/new')}
      />
      <button
        className="btn btn-primary fab"
        onClick={() => nav('/meetings/new')}
      >
        <Icon name="plus" /> {t.newMeeting}
      </button>
    </Shell>
  );
}

function NewMeetingRoute() {
  const { lang, addMeeting } = useStore();
  const nav = useNavigate();
  const t = RESONA_I18N[lang];

  return (
    <Shell>
      <NewMeeting
        t={t}
        lang={lang}
        onCancel={() => nav('/meetings')}
        onDone={async (m) => {
          const inserted = await addMeeting(m);
          nav(`/meetings/${inserted.id}`, { replace: true });
        }}
      />
    </Shell>
  );
}

function FichaRoute() {
  const { id } = useParams();
  const { lang, user, loading, meetings, patchMeeting, removeMeeting } = useStore();
  const nav = useNavigate();
  const t = RESONA_I18N[lang];
  const active = meetings.find((m) => m.id === id);

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!active) return <Navigate to="/meetings" replace />;

  return (
    <Shell>
      <Ficha
        key={active.id}
        t={t}
        lang={lang}
        meeting={active}
        userName={user.name}
        onBack={() => nav('/meetings')}
        patch={(changes) => patchMeeting(active.id, changes)}
        onDelete={(rid) => {
          removeMeeting(rid);
          nav('/meetings', { replace: true });
        }}
      />
    </Shell>
  );
}

function SettingsRoute() {
  const { lang, user, loading, patchUser, logout } = useStore();
  const nav = useNavigate();
  const t = RESONA_I18N[lang];

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <Shell>
      <Settings
        t={t}
        user={user}
        onUpdateUser={(p) => patchUser(p)}
        onBack={() => nav('/meetings')}
        onLogout={async () => {
          await logout();
          nav('/login', { replace: true });
        }}
      />
    </Shell>
  );
}

function RootRedirect() {
  const { user, loading } = useStore();
  if (loading) return null;
  return <Navigate to={user ? '/meetings' : '/login'} replace />;
}

export function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ToastHost>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<AuthRoute />} />
            <Route path="/onboarding" element={<OnboardingRoute />} />
            <Route path="/meetings" element={<DashboardRoute />} />
            <Route path="/meetings/new" element={<NewMeetingRoute />} />
            <Route path="/meetings/:id" element={<FichaRoute />} />
            <Route path="/settings" element={<SettingsRoute />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastHost>
      </BrowserRouter>
    </StoreProvider>
  );
}
