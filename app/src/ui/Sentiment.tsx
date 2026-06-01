import type { Sentiment as SentimentValue } from '../types';
import type { Strings } from '../i18n';

export function Sentiment({
  value,
  t,
}: {
  value: SentimentValue;
  t: Strings;
}) {
  const map: Record<SentimentValue, [string, string]> = {
    pos: ['sent-pos', t.sentPos],
    neu: ['sent-neu', t.sentNeu],
    warn: ['sent-warn', t.sentWarn],
  };
  const [cls, label] = map[value] || map.neu;
  return (
    <span className={`sent ${cls}`}>
      <span className="dot" />
      {label}
    </span>
  );
}
