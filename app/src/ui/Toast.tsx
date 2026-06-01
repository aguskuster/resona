import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { Icon, type IconName } from './Icon';

export interface ToastOptions {
  icon?: IconName;
  loading?: boolean;
  sticky?: boolean;
  duration?: number;
}

export type ToastFn = (msg: string, opts?: ToastOptions) => string;

interface ToastItem {
  id: string;
  msg: string;
  icon: IconName;
  loading?: boolean;
}

const ToastCtx = createContext<ToastFn>(() => '');

export function useToast(): ToastFn {
  return useContext(ToastCtx);
}

export function ToastHost({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const push: ToastFn = useCallback((msg, opts = {}) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((ts) => [
      ...ts,
      { id, msg, icon: opts.icon || 'check', loading: opts.loading },
    ]);
    if (!opts.sticky) {
      setTimeout(
        () => setToasts((ts) => ts.filter((x) => x.id !== id)),
        opts.duration || 2400,
      );
    }
    return id;
  }, []);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toast-wrap">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <Icon name={t.loading ? 'loader' : t.icon} className={t.loading ? 'tk spin' : 'tk'} />
            {t.msg}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
