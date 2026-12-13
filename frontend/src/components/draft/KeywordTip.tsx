/**
 * A keyword, or an icon with a number, that names itself (PLAN §3.2 rule 6): on hover or focus a
 * tooltip gives the term and its one sentence, mounted only while shown, and the term links to its
 * entry in the game's wiki glossary, opened in a new tab so a live match is never left.
 */

import { useId, useState, type ReactNode } from 'react';
import type { GameModeId } from '../brand/modes';

/**
 * A term's glossary anchor: lowercased, each run of characters outside a-z and 0-9 replaced by one
 * "-", and leading and trailing "-" removed. FE-2's wiki page uses the same rule.
 */
export function glossarySlug(term: string): string {
  return term
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function glossaryHref(game: GameModeId, term: string): string {
  return `/draft/${game}/wiki#glossary-${glossarySlug(term)}`;
}

export interface KeywordTipProps {
  game: GameModeId;
  term: string;
  /** The term's one sentence, as the glossary gives it. */
  meaning: string;
  /** What the board draws in place of the term, such as an icon with a number. */
  children?: ReactNode;
  className?: string;
}

export function KeywordTip({ game, term, meaning, children, className = '' }: KeywordTipProps) {
  const [shown, setShown] = useState(false);
  const id = useId();
  return (
    <span className={`relative inline-block ${className}`} onMouseEnter={() => setShown(true)} onMouseLeave={() => setShown(false)}>
      <a
        href={glossaryHref(game, term)}
        target="_blank"
        rel="noopener noreferrer"
        aria-describedby={shown ? id : undefined}
        onFocus={() => setShown(true)}
        onBlur={() => setShown(false)}
        className="underline decoration-dotted underline-offset-2"
      >
        {children ?? term}
      </a>
      {shown && (
        <span
          role="tooltip"
          id={id}
          className="pointer-events-none absolute bottom-full left-1/2 z-[80] mb-1 w-max max-w-[16rem] -translate-x-1/2 rounded bg-gray-900 px-2 py-1 text-left text-xs font-normal text-gray-100 shadow-lg ring-1 ring-gray-700"
        >
          <strong className="font-semibold">{term}</strong> {meaning}
        </span>
      )}
    </span>
  );
}
