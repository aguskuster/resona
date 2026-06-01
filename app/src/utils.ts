import type { Lang } from './types';
import { RESONA_I18N } from './i18n';

export function formatDate(
  iso: string,
  lang: Lang,
  opts?: Intl.DateTimeFormatOptions,
): string {
  try {
    return new Date(iso + 'T00:00:00').toLocaleDateString(
      lang === 'es' ? 'es-AR' : 'en-US',
      opts || { day: 'numeric', month: 'short', year: 'numeric' },
    );
  } catch {
    return iso;
  }
}

export function relativeDay(iso: string, lang: Lang): string {
  const d = new Date(iso + 'T00:00:00');
  const now = new Date();
  const days = Math.round((now.getTime() - d.getTime()) / 86400000);
  const T = RESONA_I18N[lang];
  if (days <= 0) return T.today;
  if (days === 1) return lang === 'es' ? 'ayer' : 'yesterday';
  if (days < 7) return lang === 'es' ? `hace ${days} días` : `${days} days ago`;
  return formatDate(iso, lang, { day: 'numeric', month: 'short' });
}

export function fmtDuration(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${p(h)}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}

export function pwScore(pw: string): number {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 4);
}

export const validEmail = (e: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
