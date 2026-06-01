import { tagColor } from '../i18n';
import { Icon } from './Icon';

export function Tag({
  label,
  onRemove,
}: {
  label: string;
  onRemove?: () => void;
}) {
  const c = tagColor(label);
  return (
    <span
      className={`tag ${onRemove ? '' : 'no-x'}`}
      style={{ background: c.bg, color: c.fg, borderColor: c.line }}
    >
      {label}
      {onRemove && (
        <button className="tag-x" onClick={onRemove} aria-label="remove">
          <Icon name="x" size={11} strokeWidth={2.4} />
        </button>
      )}
    </span>
  );
}
