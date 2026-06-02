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
import { supabase } from './lib/supabase';
import { rowToMeeting, meetingToRow, meetingChangesToRow } from './lib/adapters';
import type { Database } from './lib/database.types';

type MeetingRow = Database['public']['Tables']['meetings']['Row'];
type ProfileRow = Database['public']['Tables']['profiles']['Row'];
type MeetingInsert = Database['public']['Tables']['meetings']['Insert'];
type MeetingUpdate = Database['public']['Tables']['meetings']['Update'];

const K_LANG = 'resona.lang';

interface StoreState {
  lang: Lang;
  setLang: (l: Lang) => void;

  user: User | null;
  loading: boolean;
  setUser: (u: User | null) => void;
  patchUser: (changes: Partial<User>) => void;

  meetings: Meeting[];
  addMeeting: (m: Meeting) => Promise<Meeting>;
  patchMeeting: (id: string, changes: Partial<Meeting>) => void;
  removeMeeting: (id: string) => void;

  logout: () => Promise<void>;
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

  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [meetings, setMeetings] = useState<Meeting[]>([]);

  const setUser = useCallback((u: User | null) => setUserState(u), []);

  // ---------------------------------------------------------------------------
  // Hydration helper
  // ---------------------------------------------------------------------------
  const hydrate = useCallback(async (uid: string) => {
    const [authRes, profRes, meetRes] = await Promise.all([
      supabase.auth.getUser(),
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle() as unknown as Promise<{
        data: ProfileRow | null;
        error: unknown;
      }>,
      supabase
        .from('meetings')
        .select('*')
        .eq('owner', uid)
        .order('loaded', { ascending: false }) as unknown as Promise<{
        data: MeetingRow[] | null;
        error: unknown;
      }>,
    ]);

    const email = authRes.data.user?.email ?? '';
    const prof = profRes.data;

    if (prof) {
      setUserState({
        name: prof.name,
        email,
        avatar: prof.avatar_url ?? undefined,
        profile: { role: prof.role ?? '', about: prof.about ?? '' },
      });
    } else if (authRes.data.user) {
      // Profile row doesn't exist yet (Task 1.6 will insert it).
      // Fall back to auth metadata.
      const u = authRes.data.user;
      const metaName = (u.user_metadata as { name?: string } | null)?.name;
      setUserState({
        name: metaName ?? u.email?.split('@')[0] ?? '',
        email,
        profile: { role: '', about: '' },
      });
    }

    setMeetings((meetRes.data ?? []).map((row) => rowToMeeting(row as MeetingRow)));
  }, []);

  // ---------------------------------------------------------------------------
  // Realtime subscription
  // ---------------------------------------------------------------------------
  const subscribeRealtime = useCallback((uid: string) => {
    const channel = supabase
      .channel(`meetings:${uid}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'meetings',
          filter: `owner=eq.${uid}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setMeetings((ms) => {
              if (ms.some((m) => m.id === (payload.new as { id: string }).id))
                return ms;
              return [rowToMeeting(payload.new as MeetingRow), ...ms];
            });
          } else if (payload.eventType === 'UPDATE') {
            setMeetings((ms) =>
              ms.map((m) =>
                m.id === (payload.new as { id: string }).id
                  ? rowToMeeting(payload.new as MeetingRow)
                  : m,
              ),
            );
          } else if (payload.eventType === 'DELETE') {
            setMeetings((ms) =>
              ms.filter((m) => m.id !== (payload.old as { id: string }).id),
            );
          }
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // ---------------------------------------------------------------------------
  // Mount effect: session check + auth state listener
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let unsub: () => void = () => {};
    let channelCleanup: () => void = () => {};
    let cancelled = false;

    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (cancelled) return;
      if (session) {
        await hydrate(session.user.id);
        if (cancelled) return;
        channelCleanup = subscribeRealtime(session.user.id);
      }
      setLoading(false);

      const { data: sub } = supabase.auth.onAuthStateChange(
        async (event, s) => {
          // Ignore TOKEN_REFRESHED / USER_UPDATED — they fire ~every 55 min
          // and would needlessly re-fetch profile + all meetings, plus
          // leave the realtime channel down during the round-trip.
          if (event !== 'SIGNED_IN' && event !== 'SIGNED_OUT') return;
          if (cancelled) return;

          channelCleanup();
          channelCleanup = () => {};
          if (s) {
            await hydrate(s.user.id);
            if (cancelled) return;
            channelCleanup = subscribeRealtime(s.user.id);
          } else {
            setUserState(null);
            setMeetings([]);
          }
        },
      );
      unsub = () => sub.subscription.unsubscribe();
    })();

    return () => {
      cancelled = true;
      channelCleanup();
      unsub();
    };
  }, [hydrate, subscribeRealtime]);

  // ---------------------------------------------------------------------------
  // Mutations
  // ---------------------------------------------------------------------------

  const patchUser = useCallback((changes: Partial<User>) => {
    setUserState((u) => (u ? { ...u, ...changes } : u));
    // Task 1.6 handles writing to profiles row — nothing to do here.
  }, []);

  const addMeeting = useCallback(
    async (m: Meeting): Promise<Meeting> => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) throw new Error('Not authenticated');
      const row = meetingToRow(m, authUser.id);
      const { data, error } = await supabase
        .from('meetings')
        .insert(row as MeetingInsert)
        .select()
        .single();
      if (error) throw error;
      const inserted = rowToMeeting(data as MeetingRow);
      setMeetings((ms) => {
        // Avoid duplicates in case realtime already fired
        if (ms.some((x) => x.id === inserted.id)) return ms;
        return [inserted, ...ms];
      });
      return inserted;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const patchMeeting = useCallback((id: string, changes: Partial<Meeting>) => {
    // Optimistic local update
    setMeetings((ms) => ms.map((m) => (m.id === id ? { ...m, ...changes } : m)));
    // Background sync
    const rowChanges = meetingChangesToRow(changes);
    supabase
      .from('meetings')
      .update(rowChanges as MeetingUpdate)
      .eq('id', id)
      .then(({ error }) => {
        if (error) console.error('[store] patchMeeting failed', error);
        // future: toast + rollback
      });
  }, []);

  const removeMeeting = useCallback((id: string) => {
    // Optimistic local removal
    setMeetings((ms) => ms.filter((m) => m.id !== id));
    // Background sync
    supabase
      .from('meetings')
      .delete()
      .eq('id', id)
      .then(({ error }) => {
        if (error) console.error('[store] removeMeeting failed', error);
      });
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    // onAuthStateChange listener clears user + meetings
  }, []);

  // ---------------------------------------------------------------------------
  // Context value
  // ---------------------------------------------------------------------------

  const value = useMemo<StoreState>(
    () => ({
      lang,
      setLang,
      user,
      loading,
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
      loading,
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
