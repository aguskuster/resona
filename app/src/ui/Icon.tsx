import type { CSSProperties } from 'react';

export type IconName =
  | 'mail' | 'lock' | 'user' | 'eye' | 'eyeoff' | 'google'
  | 'search' | 'plus' | 'mic' | 'micoff' | 'clock' | 'calendar'
  | 'building' | 'briefcase' | 'phone' | 'check' | 'checkmini'
  | 'copy' | 'trash' | 'edit' | 'download' | 'excel' | 'doc'
  | 'upload' | 'file' | 'chevdown' | 'chevright' | 'chevleft'
  | 'x' | 'settings' | 'logout' | 'waveform' | 'sparkle'
  | 'arrowright' | 'arrowleft' | 'refresh' | 'alert'
  | 'play' | 'pause' | 'loader' | 'camera' | 'filter' | 'globe';

const ICONS: Record<Exclude<IconName, 'google'>, string> = {
  mail: 'M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z|M3.5 7l8.5 6 8.5-6',
  lock: 'M6 10V8a6 6 0 0 1 12 0v2|M5 10h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z|M5 20c0-3.3 3.1-6 7-6s7 2.7 7 6',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z|M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeoff: 'M3 3l18 18|M10.6 10.6a3 3 0 0 0 4.2 4.2|M9.4 5.3A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.4 4.1|M6.2 6.7A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 2.6-.3',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z|M21 21l-4.3-4.3',
  plus: 'M12 5v14|M5 12h14',
  mic: 'M12 15a3.5 3.5 0 0 0 3.5-3.5V6a3.5 3.5 0 1 0-7 0v5.5A3.5 3.5 0 0 0 12 15z|M5.5 11.5a6.5 6.5 0 0 0 13 0|M12 18v3',
  micoff: 'M3 3l18 18|M9 9v2.5a3.5 3.5 0 0 0 5 3.2|M15 11.4V6a3.5 3.5 0 0 0-6.9-.8|M5.5 11.5a6.5 6.5 0 0 0 9.5 5.8M12 18v3',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M12 7v5l3.5 2',
  calendar: 'M7 3v3M17 3v3|M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v11A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5z|M4 10h16',
  building: 'M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16|M15 9h2a2 2 0 0 1 2 2v10|M8 7h2M8 11h2M8 15h2',
  briefcase: 'M4 8.5A1.5 1.5 0 0 1 5.5 7h13A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z|M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7|M4 12h16',
  phone: 'M5 4h3l1.5 4-2 1.5a12 12 0 0 0 5 5l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5C9.6 19.4 4.6 14.4 3.5 6.6A1.5 1.5 0 0 1 5 4z',
  check: 'M5 12.5l4.5 4.5L19 7',
  checkmini: 'M4 8l3 3 6-7',
  copy: 'M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1z|M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1',
  trash: 'M4 7h16|M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2|M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13|M10 11v6M14 11v6',
  edit: 'M12 20h9|M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  download: 'M12 3v12|M7 11l5 5 5-5|M5 21h14',
  excel: 'M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z|M14 3v5h5|M9.5 12l4 5M13.5 12l-4 5',
  doc: 'M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z|M14 3v5h5|M9 13h6M9 16h6M9 10h2',
  upload: 'M12 16V4|M7 9l5-5 5 5|M5 20h14',
  file: 'M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z|M14 3v5h5',
  chevdown: 'M6 9l6 6 6-6',
  chevright: 'M9 6l6 6-6 6',
  chevleft: 'M15 6l-6 6 6 6',
  x: 'M6 6l12 12M18 6L6 18',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z|M19.4 13a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 0 1-4 0v-.1A1.6 1.6 0 0 0 7 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H1a2 2 0 0 1 0-4h.1A1.6 1.6 0 0 0 2.6 7a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H7a1.6 1.6 0 0 0 1-1.5V1a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V7a1.6 1.6 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z',
  logout: 'M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4|M16 17l5-5-5-5|M21 12H9',
  waveform: 'M5 10v4M9 6v12M13 8v8M17 4v16M21 9v6',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
  arrowright: 'M5 12h14|M13 6l6 6-6 6',
  arrowleft: 'M19 12H5|M11 6l-6 6 6 6',
  refresh: 'M21 12a9 9 0 1 1-2.6-6.4M21 4v4h-4',
  alert: 'M12 9v4M12 17h.01|M10.3 4l-7.5 13A2 2 0 0 0 4.5 20h15a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0z',
  play: 'M7 5l11 7-11 7z',
  pause: 'M8 5v14M16 5v14',
  loader: 'M12 3v3M12 18v3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M3 12h3M18 12h3M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1',
  camera: 'M4 8.5A1.5 1.5 0 0 1 5.5 7H7l1.2-2h7.6L17 7h1.5A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z|M12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  filter: 'M4 5h16l-6 7v6l-4 2v-8z',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M3 12h18|M12 3c2.5 2.4 3.9 5.6 4 9-.1 3.4-1.5 6.6-4 9-2.5-2.4-3.9-5.6-4-9 .1-3.4 1.5-6.6 4-9z',
};

export interface IconProps {
  name: IconName;
  size?: number;
  style?: CSSProperties;
  className?: string;
  strokeWidth?: number;
}

export function Icon({
  name,
  size = 18,
  style,
  className,
  strokeWidth = 1.9,
}: IconProps) {
  if (name === 'google') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        style={style}
        className={className}
        aria-hidden="true"
      >
        <path
          fill="#4285F4"
          d="M21.6 12.2c0-.6-.1-1.2-.2-1.8H12v3.5h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.2z"
        />
        <path
          fill="#34A853"
          d="M12 22c2.7 0 5-1 6.6-2.6l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"
        />
        <path
          fill="#FBBC05"
          d="M6.4 13.8a6 6 0 0 1 0-3.6V7.6H3.1a10 10 0 0 0 0 8.8z"
        />
        <path
          fill="#EA4335"
          d="M12 6.3c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 3.1 7.6l3.3 2.6C7.2 8 9.4 6.3 12 6.3z"
        />
      </svg>
    );
  }
  const paths = (ICONS[name] || '').split('|').filter(Boolean);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      className={className}
      aria-hidden="true"
    >
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
