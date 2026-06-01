import type { CSSProperties } from 'react';

export interface AvatarProps {
  name?: string;
  src?: string;
  size?: number;
  style?: CSSProperties;
}

export function Avatar({ name = '', src, size = 38, style }: AvatarProps) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || '?';
  return (
    <div
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        ...style,
      }}
    >
      {src ? <img src={src} alt={name} /> : initials}
    </div>
  );
}
