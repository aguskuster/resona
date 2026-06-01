import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Lang, Meeting, User } from './types';
import { RESONA_SEED } from './seed';

const K_USER = 'resona.user';
const K_LANG = 'resona.lang';
const K_MEETINGS = 'resona.meetings';

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / private mode — ignore */
  }
}

interface StoreState {
  lang: Lang;
  setLang: (l: Lang) => void;

  user: User | null;
  setUser: (u: User | null) => void;
  patchUser: (changes: Partial<User>) => void;

  meetings: Meeting[];
  addMeeting: (m: Meeting) => void;
  patchMeeting: (id: string, changes: Partial<Meeting>) => void;
  removeMeeting: (id: string) => void;

  logout: () => void;
}

const StoreCtx = createContext<StoreState | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = localStorage.getItem(K_LANG);
    return stored === 'en' ? 'en' : 'es';
  });
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(K_LANG, l);
  }, []);

  const [user, setUserState] = useState<User | null>(() =>
    readJSON<User | null>(K_USER, null),
  );
  useEffect(() => {
    if (user) writeJSON(K_USER, user);
    else localStorage.removeItem(K_USER);
  }, [user]);

  const setUser = useCallback((u: User | null) => setUserState(u), []);
  const patchUser = useCallback(
    (changes: Partial<User>) =>
      setUserState((u) => (u ? { ...u, ...changes } : u)),
    [],
  );

  const [meetings, setMeetings] = useState<Meeting[]>(() => {
    const stored = readJSON<Meeting[] | null>(K_MEETINGS, null);
    return stored ?? RESONA_SEED.map((m) => ({ ...m }));
  });
  useEffect(() => {
    writeJSON(K_MEETINGS, meetings);
  }, [meetings]);

  const addMeeting = useCallback(
    (m: Meeting) => setMeetings((ms) => [m, ...ms]),
    [],
  );
  const patchMeeting = useCallback(
    (id: string, changes: Partial<Meeting>) =>
      setMeetings((ms) =>
        ms.map((m) => (m.id === id ? { ...m, ...changes } : m)),
      ),
    [],
  );
  const removeMeeting = useCallback(
    (id: string) => setMeetings((ms) => ms.filter((m) => m.id !== id)),
    [],
  );

  const logout = useCallback(() => {
    setUserState(null);
    try {
      localStorage.removeItem(K_MEETINGS);
    } catch {
      /* ignore */
    }
    setMeetings(RESONA_SEED.map((m) => ({ ...m })));
  }, []);

  const value = useMemo<StoreState>(
    () => ({
      lang,
      setLang,
      user,
      setUser,
      patchUser,
      meetings,
      addMeeting,
      patchMeeting,
      removeMeeting,
      logout,
    }),
    [
      lang,
      setLang,
      user,
      setUser,
      patchUser,
      meetings,
      addMeeting,
      patchMeeting,
      removeMeeting,
      logout,
    ],
  );

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore(): StoreState {
  const v = useContext(StoreCtx);
  if (!v) throw new Error('useStore must be used within StoreProvider');
  return v;
}
