/**
 * A keyword, or an icon with a number, that names itself (PLAN §3.2 rule 6): on hover a tooltip gives
 * the term and its one sentence, mounted only while shown. It has two forms:
 * - Outside a control, the term links to its entry in the game's wiki glossary, opened in a new tab so
 *   a live match is never left, and the tooltip shows on keyboard focus too.
 * - Inside a control (a face that is a button, say: `CONTROL`), the term is plain text with the
 *   tooltip on hover, since a control may not hold a link. There the glossary link is in the face's
 *   inspector (right-click), whose keyword list links each term (`Inspector.tsx`).
 * It renders the plain form first and switches to the link once a layout effect finds no control
 * around it, so a control never holds a link, even for one frame. The effect checks again after each
 * of its renders, so a face that becomes a control (a hand card once it is the person's turn) drops
 * the link in that same commit, and gets it back when it stops being one. A board that sets a control's
 * role around a subtree that does not render with it (a memo'd face whose props did not change) must
 * re-render that subtree. While a `DisabledReason` around it shows its reason, its own tooltip stays
 * closed: the control shows one tooltip.
 */

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { GameModeId } from '../brand/modes';
import { useTipCovered } from './RefusalNote';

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

/** An element a link may not sit in: the interactive elements and roles. */
export const CONTROL =
  'a[href], button, summary, label, select, textarea, [role="button"], [role="link"], [role="menuitem"], [role="option"], [role="tab"], [role="checkbox"], [role="switch"]';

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
  const [linked, setLinked] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const id = useId();
  const covered = useTipCovered();
  const open = shown && !covered;

  useLayoutEffect(() => {
    const next = !rootRef.current?.parentElement?.closest(CONTROL);
    if (next !== linked) setLinked(next);
  });

  const look = 'underline decoration-dotted underline-offset-2';
  const describedBy = open ? id : undefined;
  return (
    <span
      ref={rootRef}
      className={`relative inline-block ${className}`}
      onMouseEnter={() => setShown(true)}
      onMouseLeave={() => setShown(false)}
    >
      {linked ? (
        <a
          href={glossaryHref(game, term)}
          target="_blank"
          rel="noopener noreferrer"
          aria-describedby={describedBy}
          onFocus={() => setShown(true)}
          onBlur={() => setShown(false)}
          className={look}
        >
          {children ?? term}
        </a>
      ) : (
        <span aria-describedby={describedBy} className={look}>
          {children ?? term}
        </span>
      )}
      {open && (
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
