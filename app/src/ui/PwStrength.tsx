import { pwScore } from '../utils';
import type { Strings } from '../i18n';

export function PwStrength({ pw, t }: { pw: string; t: Strings }) {
  if (!pw) return null;
  const s = pwScore(pw);
  const labels = [t.pwWeak, t.pwWeak, t.pwOk, t.pwGood, t.pwStrong];
  const colors = [
    'var(--danger)',
    'var(--danger)',
    'var(--warn)',
    '#7aa83a',
    'var(--pos)',
  ];
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="pw-bar">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="pw-seg"
            style={{ background: i < s ? colors[s] : 'var(--line)' }}
          />
        ))}
      </div>
      <span className="hint" style={{ color: colors[s], fontWeight: 600 }}>
        {labels[s]}
      </span>
    </div>
  );
}
