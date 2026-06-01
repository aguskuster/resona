import {
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { Icon, type IconName } from './Icon';

export interface FieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: ReactNode;
  error?: ReactNode;
  hint?: ReactNode;
  icon?: IconName;
  type?: string;
  as?: 'input' | 'textarea';
  textareaProps?: TextareaHTMLAttributes<HTMLTextAreaElement>;
  children?: ReactNode;
}

export function Field({
  label,
  error,
  hint,
  icon,
  as,
  children,
  textareaProps,
  type = 'text',
  ...rest
}: FieldProps) {
  const [show, setShow] = useState(false);
  const isPw = type === 'password';
  const realType = isPw ? (show ? 'text' : 'password') : type;

  let control: ReactNode;
  if (children) {
    control = children;
  } else if (as === 'textarea') {
    control = (
      <textarea
        {...(textareaProps || {})}
        className={`input ${icon ? 'has-icon' : ''} ${error ? 'input-err' : ''}`}
      />
    );
  } else {
    control = (
      <input
        {...rest}
        className={`input ${icon ? 'has-icon' : ''} ${error ? 'input-err' : ''}`}
        type={realType}
      />
    );
  }

  return (
    <div className="field">
      {label && <label>{label}</label>}
      <div className="input-wrap">
        {icon && (
          <span className="lead-icon">
            <Icon name={icon} />
          </span>
        )}
        {control}
        {isPw && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            style={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              border: 0,
              background: 'transparent',
              color: 'var(--ink-3)',
              cursor: 'pointer',
              padding: 6,
              display: 'flex',
            }}
          >
            <Icon name={show ? 'eyeoff' : 'eye'} size={18} />
          </button>
        )}
      </div>
      {error && <span className="err-txt">{error}</span>}
      {hint && !error && <span className="hint">{hint}</span>}
    </div>
  );
}
