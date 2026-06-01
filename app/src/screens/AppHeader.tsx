import { useEffect, useRef, useState } from 'react';
import { Avatar, Button, Icon, Logo } from '../ui';
import { LangToggle } from './LangToggle';
import type { Lang, User } from '../types';
import type { Strings } from '../i18n';

export type NavCommand =
  | { screen: 'dash' | 'new' | 'settings' }
  | { logout: true };

export function AppHeader({
  t,
  lang,
  setLang,
  user,
  onNav,
}: {
  t: Strings;
  lang: Lang;
  setLang: (l: Lang) => void;
  user: User;
  onNav: (c: NavCommand) => void;
}) {
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setMenu(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  return (
    <header className="appbar">
      <button
        onClick={() => onNav({ screen: 'dash' })}
        style={{
          border: 0,
          background: 'none',
          cursor: 'pointer',
          padding: 0,
        }}
      >
        <Logo size={0.92} />
      </button>
      <div className="grow" />
      <Button
        variant="soft"
        size="sm"
        icon="plus"
        className="hide-sm"
        onClick={() => onNav({ screen: 'new' })}
      >
        {t.newMeeting}
      </Button>
      <LangToggle lang={lang} setLang={setLang} />
      <div style={{ position: 'relative' }} ref={ref}>
        <button
          onClick={() => setMenu((m) => !m)}
          style={{
            border: 0,
            background: 'none',
            cursor: 'pointer',
            padding: 0,
            borderRadius: 99,
            boxShadow: menu ? '0 0 0 3px var(--accent-soft)' : 'none',
          }}
        >
          <Avatar name={user.name} src={user.avatar} size={40} />
        </button>
        {menu && (
          <div className="menu" style={{ right: 0, top: 50 }}>
            <div style={{ padding: '8px 11px 10px' }}>
              <div style={{ fontWeight: 750, fontSize: 14 }}>{user.name}</div>
              <div
                className="faint"
                style={{ fontSize: 12.5, fontWeight: 500 }}
              >
                {user.email}
              </div>
            </div>
            <div className="menu-sep" />
            <button
              className="menu-item"
              onClick={() => {
                setMenu(false);
                onNav({ screen: 'settings' });
              }}
            >
              <Icon name="settings" /> {t.settings}
            </button>
            <button
              className="menu-item"
              onClick={() => {
                setMenu(false);
                onNav({ screen: 'new' });
              }}
            >
              <Icon name="plus" /> {t.newMeeting}
            </button>
            <div className="menu-sep" />
            <button
              className="menu-item danger"
              onClick={() => onNav({ logout: true })}
            >
              <Icon name="logout" /> {t.logout}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
