export function Logo({
  size = 1,
  light = false,
  mark = true,
  word = true,
}: {
  size?: number;
  light?: boolean;
  mark?: boolean;
  word?: boolean;
}) {
  const h = 18 * size;
  const bars = [0.5, 0.85, 0.32, 1, 0.62];
  return (
    <div className="row" style={{ gap: 9 * size }}>
      {mark && (
        <div
          className="row"
          style={{
            alignItems: 'center',
            gap: 2.5 * size,
            padding: `${7 * size}px ${8 * size}px`,
            background: light ? 'rgba(255,255,255,.16)' : 'var(--accent)',
            borderRadius: 11 * size,
            boxShadow: light
              ? 'none'
              : '0 4px 12px -4px color-mix(in oklab, var(--accent) 70%, transparent)',
          }}
        >
          {bars.map((b, i) => (
            <span
              key={i}
              style={{
                width: 3 * size,
                height: h * b,
                borderRadius: 999,
                background: light ? '#fff' : 'var(--accent-ink)',
              }}
            />
          ))}
        </div>
      )}
      {word && (
        <span
          style={{
            fontWeight: 800,
            fontSize: 20 * size,
            letterSpacing: '-.02em',
            color: light ? '#fff' : 'var(--ink)',
          }}
        >
          Resona
        </span>
      )}
    </div>
  );
}
