/**
 * A game's two-screen introduction (PLAN §3.4), shown before this browser's first match of the game
 * and reopenable from Rules. The content is data, since the per-game `draft/<game>.ts` files hold no
 * JSX: a heading and a text per screen, in which each game term is marked `[[Term]]`, or
 * `[[Term|shown words]]` where the text inflects it, and the card names the game draws with its own
 * face component. Every marked term renders as a KeywordTip linked to the glossary.
 */

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { GameModeId } from '../brand/modes';
import { keepTabInside } from './focus';
import { KeywordTip } from './KeywordTip';

export interface IntroScreen {
  heading: string;
  text: string;
  /** Card names, drawn by `renderFace`. */
  cards?: readonly string[];
}

export interface IntroContent {
  game: GameModeId;
  /** Each glossary term the game has, with its one sentence. */
  terms: Readonly<Record<string, string>>;
  /** Exactly two. Screen 1: the goal and what you do on a turn. Screen 2: the game's own mechanic. */
  screens: readonly [IntroScreen, IntroScreen];
}

export type IntroPart = { text: string } | { term: string; shown: string };

const MARK = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;

/** A heading or text split into plain runs and marked terms. */
export function introParts(text: string): IntroPart[] {
  const parts: IntroPart[] = [];
  let last = 0;
  for (const match of text.matchAll(MARK)) {
    const at = match.index ?? 0;
    if (at > last) parts.push({ text: text.slice(last, at) });
    parts.push({ term: match[1].trim(), shown: (match[2] ?? match[1]).trim() });
    last = at + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

/** The glossary's own spelling of `term` and its sentence, matched without regard to case. */
export function findTerm(terms: Readonly<Record<string, string>>, term: string): [string, string] | null {
  if (term in terms) return [term, terms[term]];
  const key = Object.keys(terms).find((k) => k.toLowerCase() === term.toLowerCase());
  return key === undefined ? null : [key, terms[key]];
}

function Marked({ text, content }: { text: string; content: IntroContent }) {
  return (
    <>
      {introParts(text).map((part, i) => {
        if ('text' in part) return part.text;
        const found = findTerm(content.terms, part.term);
        if (!found) return <span key={i}>{part.shown}</span>;
        return (
          <KeywordTip key={i} game={content.game} term={found[0]} meaning={found[1]}>
            {part.shown}
          </KeywordTip>
        );
      })}
    </>
  );
}

export interface IntroScreensProps {
  content: IntroContent;
  onClose: () => void;
  /** Draws a card by name with the game's own face; without it the name is shown. */
  renderFace?: (name: string) => ReactNode;
}

export function IntroScreens({ content, onClose, renderFace }: IntroScreensProps) {
  const [index, setIndex] = useState<0 | 1>(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const titleId = useId();
  const screen = content.screens[index];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    primaryRef.current?.focus();
  }, [index]);

  const button = 'rounded-lg px-4 py-2 text-sm font-bold';

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={(e) => keepTabInside(e, dialogRef.current)}
        className="w-full max-w-lg rounded-xl border border-gray-600 bg-gray-800 p-6 text-gray-100"
      >
        <h2 id={titleId} className="mb-3 text-2xl font-bold text-white">
          <Marked text={screen.heading} content={content} />
        </h2>
        <p className="leading-relaxed text-gray-200">
          <Marked text={screen.text} content={content} />
        </p>
        {screen.cards && screen.cards.length > 0 && (
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {screen.cards.map((name) => (
              <div key={name}>
                {renderFace ? (
                  renderFace(name)
                ) : (
                  <span data-card={name} className="inline-block rounded border border-gray-600 px-2 py-1 text-sm">
                    {name}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
        <div className="mt-6 flex items-center justify-between">
          <span className="text-xs tabular-nums text-gray-400">{index + 1}/2</span>
          <div className="flex gap-2">
            {index === 1 && (
              <button type="button" onClick={() => setIndex(0)} className={`${button} bg-gray-700 text-gray-200 hover:bg-gray-600`}>
                Back
              </button>
            )}
            {index === 0 && (
              <button
                ref={primaryRef}
                type="button"
                data-intro-next=""
                onClick={() => setIndex(1)}
                className={`${button} bg-emerald-600 text-white hover:bg-emerald-500`}
              >
                Next
              </button>
            )}
            <button
              ref={index === 1 ? primaryRef : undefined}
              type="button"
              onClick={onClose}
              className={`${button} ${index === 1 ? 'bg-emerald-600 text-white hover:bg-emerald-500' : 'bg-gray-700 text-gray-200 hover:bg-gray-600'}`}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Games whose introduction this page session has shown; it holds when storage is blocked. */
const shownThisSession = new Set<GameModeId>();
const storageKey = (game: GameModeId) => `hd.intro.${game}`;

function storedAsShown(game: GameModeId): boolean {
  try {
    return window.localStorage.getItem(storageKey(game)) !== null;
  } catch {
    return false;
  }
}

function recordShown(game: GameModeId): void {
  shownThisSession.add(game);
  try {
    window.localStorage.setItem(storageKey(game), '1');
  } catch {
    // Blocked storage: the flag above keeps it to once per page session, and the match goes on.
  }
}

/**
 * Whether to open the introduction before this match: true before this browser's first match of
 * `game`, and recorded as shown once it opens. `show` reopens it from Rules.
 */
export function useFirstMatchIntro(game: GameModeId): { open: boolean; show: () => void; close: () => void } {
  const [open, setOpen] = useState(() => !shownThisSession.has(game) && !storedAsShown(game));
  useEffect(() => {
    if (open) recordShown(game);
  }, [open, game]);
  const show = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  return { open, show, close };
}
