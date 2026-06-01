import { useRef, useMemo } from 'react';

export interface WaveformProps {
  bars?: number;
  active?: boolean;
  height?: number;
  color?: string;
  seed?: number;
  className?: string;
}

export function Waveform({
  bars = 40,
  active = false,
  height = 56,
  color,
  seed = 1,
  className = '',
}: WaveformProps) {
  const heights = useRef<number[] | null>(null);
  if (!heights.current || heights.current.length !== bars) {
    const arr: number[] = [];
    let x = seed * 9973;
    for (let i = 0; i < bars; i++) {
      x = (x * 1103515245 + 12345) & 0x7fffffff;
      const base = 0.22 + ((x % 1000) / 1000) * 0.78;
      const env = 0.55 + 0.45 * Math.sin((i / bars) * Math.PI);
      arr.push(Math.max(0.16, base * env));
    }
    heights.current = arr;
  }
  return (
    <div
      className={`wave ${active ? '' : 'static'} ${className}`}
      style={{ height }}
    >
      {heights.current.map((h, i) => (
        <span
          key={i}
          className="bar"
          style={{
            height: `${h * 100}%`,
            background: color,
            animation: active
              ? `barpulse ${0.7 + (i % 5) * 0.12}s ease-in-out ${i * 0.045}s infinite`
              : 'none',
          }}
        />
      ))}
    </div>
  );
}

export function MiniWave({ secs = 1, bars = 28 }: { secs?: number; bars?: number }) {
  const arr = useRef<number[] | null>(null);
  if (!arr.current) {
    const a: number[] = [];
    let x = secs * 7919 + 13;
    for (let i = 0; i < bars; i++) {
      x = (x * 1103515245 + 12345) & 0x7fffffff;
      a.push(4 + ((x % 1000) / 1000) * 18);
    }
    arr.current = a;
  }
  return (
    <div className="mwave">
      {arr.current.map((h, i) => (
        <i key={i} style={{ height: h }} />
      ))}
    </div>
  );
}

export function MiniWaveLong({ secs }: { secs: number }) {
  const bars = 72;
  const arr = useMemo(() => {
    const a: number[] = [];
    let x = secs * 7919 + 5;
    for (let i = 0; i < bars; i++) {
      x = (x * 1103515245 + 12345) & 0x7fffffff;
      const env = 0.5 + 0.5 * Math.sin(((i / bars) * Math.PI * 3));
      a.push(0.18 + ((x % 1000) / 1000) * 0.82 * env);
    }
    return a;
  }, [secs]);
  return (
    <div className="wave static" style={{ height: 44, gap: 2 }}>
      {arr.map((h, i) => (
        <span
          key={i}
          className="bar"
          style={{ height: `${h * 100}%`, width: 3 }}
        />
      ))}
    </div>
  );
}
