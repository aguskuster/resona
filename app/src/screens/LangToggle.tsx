import type { Lang } from '../types';

export function LangToggle({
  lang,
  setLang,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
}) {
  return (
    <div className="seg" role="group" aria-label="language">
      <button
        className={lang === 'es' ? 'on' : ''}
        onClick={() => setLang('es')}
      >
        ES
      </button>
      <button
        className={lang === 'en' ? 'on' : ''}
        onClick={() => setLang('en')}
      >
        EN
      </button>
    </div>
  );
}
