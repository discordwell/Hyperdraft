/** Text in which the game's own words are marked: each says what it means on hover, and the words in that say theirs. */
import { Fragment, useMemo, type ReactNode } from 'react';

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The text split at the terms in it, longest first, whole words, whatever their case; a term's plural counts. */
export function splitAtTerms(text: string, terms: readonly string[]): { text: string; term: string | null }[] {
  if (!terms.length || !text) return [{ text, term: null }];
  const sorted = [...terms].sort((a, b) => b.length - a.length);
  const find = new RegExp(`(?<![\\w])(${sorted.map(escape).join('|')})(?:s|es)?(?![\\w])`, 'gi');
  const parts: { text: string; term: string | null }[] = [];
  let last = 0;
  for (const m of text.matchAll(find)) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), term: null });
    parts.push({ text: m[0], term: sorted.find((t) => t.toLowerCase() === m[1].toLowerCase()) ?? null });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), term: null });
  return parts;
}

/** The terms a text uses, once each, in order. */
export function termsIn(text: string, terms: Readonly<Record<string, string>>): string[] {
  return [...new Set(splitAtTerms(text, Object.keys(terms)).flatMap((p) => (p.term ? [p.term] : [])))];
}

export function Words({ text, terms, onTerm, draw }: {
  text: string;
  terms: Readonly<Record<string, string>>;
  /** Hovered, focused or tapped. Without it the words are only marked. */
  onTerm?: (term: string) => void;
  /** How what stands between the terms is drawn: `GameModule.signs`. */
  draw?: (text: string) => ReactNode;
}): ReactNode {
  const parts = useMemo(() => splitAtTerms(text, Object.keys(terms)), [text, terms]);
  return parts.map((p, i) => (p.term === null ? <Fragment key={i}>{draw ? draw(p.text) : p.text}</Fragment> : onTerm ? (
    <button
      key={i} type="button" className="t-term"
      onPointerEnter={() => onTerm(p.term!)} onFocus={() => onTerm(p.term!)} onClick={() => onTerm(p.term!)}
    >{p.text}</button>
  ) : <b key={i} className="t-term">{p.text}</b>));
}
