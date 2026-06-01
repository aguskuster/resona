import type { Lang, Meeting } from '../types';
import { RESONA_I18N } from '../i18n';

function download(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 200);
}

const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;');

function safeFilename(title: string) {
  return title.replace(/[^\w\s-]/g, '').slice(0, 40);
}

export function exportExcel(m: Meeting, lang: Lang) {
  const T = RESONA_I18N[lang];
  const rows: string[] = [];
  const sect = (title: string) =>
    rows.push(
      `<tr><td colspan="2" style="background:#6C5CE7;color:#fff;font-weight:bold">${esc(title)}</td></tr>`,
    );
  const kv = (k: string, v: unknown) =>
    rows.push(
      `<tr><td style="font-weight:bold;background:#F2ECE3">${esc(k)}</td><td>${esc(v)}</td></tr>`,
    );

  sect(m.title[lang]);
  kv(T.clientData, '');
  kv(T.fName, m.client.name);
  kv(T.fCompany, m.client.company);
  kv(T.fRole, m.client.role);
  kv(T.fEmail, m.client.email);
  kv(T.fPhone, m.client.phone);
  kv(T.duration, m.duration);
  kv(T.meetingDate, m.meetingDate ?? '');
  sect(T.summary);
  rows.push(`<tr><td colspan="2">${esc(m.summary[lang])}</td></tr>`);
  sect(T.keyPoints);
  m.keyPoints[lang].forEach((p) =>
    rows.push(`<tr><td colspan="2">• ${esc(p)}</td></tr>`),
  );
  sect(T.nextSteps);
  m.nextSteps[lang].forEach((s) =>
    rows.push(`<tr><td>${s.done ? '✓' : '○'}</td><td>${esc(s.t)}</td></tr>`),
  );
  sect(T.tags);
  rows.push(`<tr><td colspan="2">${m.tags[lang].join(', ')}</td></tr>`);

  const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><table border="1" cellspacing="0" cellpadding="6" style="font-family:Calibri,Arial">${rows.join('')}</table></body></html>`;
  download(
    `${safeFilename(m.title[lang])}.xls`,
    new Blob([html], { type: 'application/vnd.ms-excel' }),
  );
}

export function exportDoc(m: Meeting, lang: Lang) {
  const T = RESONA_I18N[lang];
  const empty = (v: string) =>
    v ||
    `<span style="color:#999;font-style:italic">${T.notDetected}</span>`;
  const body = `
    <h1 style="color:#2A251F;margin-bottom:4px">${esc(m.title[lang])}</h1>
    <p style="color:#6E665B">${T.duration}: ${m.duration} · ${T.meetingDate}: ${m.meetingDate ?? ''}</p>
    <h2 style="color:#6C5CE7">${T.clientData}</h2>
    <p>${T.fName}: ${empty(esc(m.client.name))}<br>${T.fCompany}: ${empty(esc(m.client.company))}<br>${T.fRole}: ${empty(esc(m.client.role))}<br>${T.fEmail}: ${empty(esc(m.client.email))}<br>${T.fPhone}: ${empty(esc(m.client.phone))}</p>
    <h2 style="color:#6C5CE7">${T.summary}</h2><p>${esc(m.summary[lang])}</p>
    <h2 style="color:#6C5CE7">${T.keyPoints}</h2><ul>${m.keyPoints[lang]
      .map((p) => `<li>${esc(p)}</li>`)
      .join('')}</ul>
    <h2 style="color:#6C5CE7">${T.nextSteps}</h2><ul>${m.nextSteps[lang]
      .map((s) => `<li>${s.done ? '☑' : '☐'} ${esc(s.t)}</li>`)
      .join('')}</ul>
    <h2 style="color:#6C5CE7">${T.tags}</h2><p>${m.tags[lang].join(' · ')}</p>`;
  const html = `<html><head><meta charset="utf-8"></head><body style="font-family:Calibri,Arial;line-height:1.5">${body}</body></html>`;
  download(
    `${safeFilename(m.title[lang])}.doc`,
    new Blob([html], { type: 'application/msword' }),
  );
}

export function fichaToText(m: Meeting, lang: Lang): string {
  const T = RESONA_I18N[lang];
  return [
    m.title[lang],
    '',
    `${T.clientData}: ${m.client.name} · ${m.client.company} · ${m.client.email || '—'} · ${m.client.phone || '—'}`,
    `${T.duration}: ${m.duration}`,
    '',
    `${T.summary}: ${m.summary[lang]}`,
    '',
    `${T.keyPoints}:`,
    ...m.keyPoints[lang].map((p) => '• ' + p),
    '',
    `${T.nextSteps}:`,
    ...m.nextSteps[lang].map((s) => (s.done ? '[x] ' : '[ ] ') + s.t),
    '',
    `${T.tags}: ${m.tags[lang].join(', ')}`,
  ].join('\n');
}
