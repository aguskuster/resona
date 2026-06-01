import {
  useState,
  useEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';

export interface InlineEditProps {
  value: string;
  onChange: (v: string) => void;
  as?: 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'p';
  multiline?: boolean;
  placeholder?: string;
  className?: string;
  style?: CSSProperties;
  emptyLabel?: string;
}

export function InlineEdit({
  value,
  onChange,
  as = 'span',
  multiline = false,
  placeholder,
  className = '',
  style,
  emptyLabel,
}: InlineEditProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      const el = ref.current;
      el.setSelectionRange(el.value.length, el.value.length);
      if (multiline && el instanceof HTMLTextAreaElement) {
        el.style.height = 'auto';
        el.style.height = el.scrollHeight + 'px';
      }
    }
  }, [editing, multiline]);

  const commit = () => {
    setEditing(false);
    if (draft !== value) onChange(draft);
  };

  if (editing) {
    if (multiline) {
      return (
        <textarea
          ref={ref as React.RefObject<HTMLTextAreaElement>}
          className="ie-input"
          value={draft}
          style={style}
          onChange={(e) => {
            setDraft(e.target.value);
            const el = e.target;
            el.style.height = 'auto';
            el.style.height = el.scrollHeight + 'px';
          }}
          onBlur={commit}
          onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => {
            if (e.key === 'Escape') {
              setDraft(value);
              setEditing(false);
            }
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) commit();
          }}
        />
      );
    }
    return (
      <input
        ref={ref as React.RefObject<HTMLInputElement>}
        className="ie-input"
        value={draft}
        style={{
          ...style,
          width: `${Math.max((draft || placeholder || '').length, 4) + 1}ch`,
        }}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          }
          if (e.key === 'Escape') {
            setDraft(value);
            setEditing(false);
          }
        }}
      />
    );
  }

  const isEmpty = !value;
  const Tag = as as React.ElementType;
  return (
    <Tag
      className={`ie ${className}`}
      style={style}
      onClick={() => setEditing(true)}
      tabIndex={0}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === 'Enter') setEditing(true);
      }}
    >
      {isEmpty ? (
        <span className="faint" style={{ fontStyle: 'italic' }}>
          {emptyLabel || placeholder}
        </span>
      ) : (
        value
      )}
    </Tag>
  );
}
