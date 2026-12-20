import { splitHighlightParts } from '@/lib/search';

interface HighlightTextProps {
  text: string;
  terms: string[];
}

export function HighlightText({ text, terms }: HighlightTextProps) {
  if (!terms.length) return <>{text}</>;
  const parts = splitHighlightParts(text, terms);
  return (
    <>
      {parts.map((part, idx) =>
        part.match ? <mark key={idx}>{part.text}</mark> : <span key={idx}>{part.text}</span>
      )}
    </>
  );
}
