import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  pad?: boolean;
  children?: ReactNode;
  style?: CSSProperties;
}

export function Card({
  children,
  className = '',
  pad = true,
  style,
  ...rest
}: CardProps) {
  return (
    <div
      {...rest}
      className={`card ${pad ? 'card-pad' : ''} ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}
