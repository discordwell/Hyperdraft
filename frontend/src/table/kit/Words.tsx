/** Text in which the game's own words are marked: each says what it means on hover, and the words in that say theirs. */
import { Fragment, useMemo, type ReactNode } from 'react';

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The text split at the terms in it, longest first, whole words, whatever their case; a term's plural counts. The `name` of the
 * card that says it is a name, whatever words it is made of: Conclave Mentor has no Mentor.
 */
export function splitAtTerms(text: string, terms: readonly string[], name?: string): { text: string; term: string | null }[] {
  if (!terms.length || !text) return [{ text, term: null }];
  const sorted = [...terms].sort((a, b) => b.length - a.length);
  const named = name && !terms.some((t) => t.toLowerCase() === name.toLowerCase()) ? [name] : [];
  const find = new RegExp(`(?<![\\w])(${[...named, ...sorted].map(escape).join('|')})(?:s|es)?(?![\\w])`, 'gi');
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
export function termsIn(text: string, terms: Readonly<Record<string, string>>, name?: string): string[] {
  return [...new Set(splitAtTerms(text, Object.keys(terms), name).flatMap((p) => (p.term ? [p.term] : [])))];
}

export function Words({ text, terms, name, onTerm, draw }: {
  text: string;
  terms: Readonly<Record<string, string>>;
  /** The card whose text it is. */
  name?: string;
  /** Hovered or focused, or `pressed`. Without it the words are only marked. */
  onTerm?: (term: string, pressed: boolean) => void;
  /** How what stands between the terms is drawn: `GameModule.signs`. */
  draw?: (text: string) => ReactNode;
}): ReactNode {
  const parts = useMemo(() => splitAtTerms(text, Object.keys(terms), name), [text, terms, name]);
  return parts.map((p, i) => {
    const stop = i > 0 && parts[i - 1].term !== null ? /^[.,:;!?)]+/.exec(p.text)?.[0] ?? '' : ''; // a full stop stays with the word before it
    if (p.term === null) return <Fragment key={i}>{draw ? draw(p.text.slice(stop.length)) : p.text.slice(stop.length)}</Fragment>;
    const ends = /^[.,:;!?)]+/.exec(parts[i + 1]?.text ?? '')?.[0] ?? '';
    const word = onTerm ? (
      <button type="button" className="t-term" onPointerEnter={() => onTerm(p.term!, false)} onFocus={() => onTerm(p.term!, false)} onClick={() => onTerm(p.term!, true)}>{p.text}</button>
    ) : <b className="t-term">{p.text}</b>;
    return ends ? <span key={i} className="t-whole">{word}{ends}</span> : <Fragment key={i}>{word}</Fragment>;
  });
}
