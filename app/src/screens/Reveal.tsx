import { useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';

export function Reveal({
  i = 0,
  children,
  ...rest
}: { i?: number; children?: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const tm = setTimeout(() => setShown(true), 50 + i * 90);
    return () => clearTimeout(tm);
  }, [i]);
  return (
    <div
      style={{
        transition: 'opacity .5s var(--ease), transform .5s var(--ease)',
        opacity: shown ? 1 : 0,
        transform: shown ? 'none' : 'translateY(16px)',
        willChange: 'opacity, transform',
      }}
      {...rest}
    >
      {children}
    </div>
  );
}
