/**
 * The one strip that says how you have done at a game, on its door, at the end of a match and on its box on the shelf: a sign for each of
 * your last matches, the game's own (`games/<id>/sign.ts`), and how many you have won in a row, in a laurel. Nothing before the first
 * match has ended. No word stands on it: what a sign says is told under a mouse, under a finger, and to who has it read aloud.
 *
 * Won, the sign is whole; lost, spoiled; drawn, half of each. A draft has one for each of its matches. Hard is the large one, Regular the small one.
 */
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Card, Laurel, type MatchSign } from './MatchSigns';
import { LAST, lastGuest, lastOf, recordOf, type RunTally, type Shown, type Tally } from './record';
import { LEVEL_WORDS, type Level } from './types';
import './record.css';

const SIGNS = import.meta.glob<MatchSign>('./games/*/sign.ts', { eager: true, import: 'default' });
const signOf = (game: string): MatchSign => SIGNS[`./games/${game}/sign.ts`] ?? Card;

const cameTo = ({ won, lost }: Shown): string => (won + lost > 1 ? `${won}–${lost}` : won ? 'Won' : lost ? 'Lost' : 'Drawn');
const sum = (kind: Kind, shown: readonly Shown[]): string => (
  shown.length === 1 ? `Last ${kind === 'runs' ? 'draft' : 'match'}: ${cameTo(shown[0]).toLowerCase()}`
    : kind === 'runs' ? `Last ${shown.length} drafts` : `Last ${shown.length} matches: ${shown.filter((e) => e.won > e.lost).length} won`);
/** What this one came to, and the best there has been at its strength. */
const says = (kind: Kind, one: Shown, tally: Tally | undefined): string => {
  const best = !tally ? '' : kind === 'runs' ? ` Your best draft there: ${(tally as RunTally).top.join('–')}.` : tally.best > 1 ? ` Your best there: ${tally.best} in a row.` : '';
  return `${cameTo(one)} on ${LEVEL_WORDS[one.level]}.${best}`;
};
const inARow = (kind: Kind, { streak, best, won, played }: Tally, level: Level): string => (
  `${streak} ${kind === 'runs' ? 'drafts without a loss' : 'won'} in a row on ${LEVEL_WORDS[level]}, ${best} at best. ${won} of ${played} won in all.`);

type Kind = 'matches' | 'runs';
interface Props {
  game: string;
  /** Default: its drafts, if you have finished one. */
  of?: Kind;
  /** The level its streak is for; default, and for drafts always: the one played last. */
  level?: Level;
  /** For a small place, a box on the shelf: the last six, of drafts the last three. */
  few?: boolean;
}

function One({ of: Sign, one: { won, lost } }: { of: MatchSign; one: Pick<Shown, 'won' | 'lost'> }) {
  if (!won && !lost) return <span className="t-record-half"><Sign won /><Sign won={false} /></span>;
  return <>{Array.from({ length: won + lost }, (_, i) => <Sign key={i} won={i < won} />)}</>;
}

/** What a mark says, beside it: at once while a mouse is on it, and under a finger, held or not, until the next touch. It had a `title`: whoever pointed at it and pressed it
 * saw nothing (Clankers, SCP; 2026-12-27). It hangs on the page itself, for a deck's picture cuts off what reaches out of it. `touched`: a finger may ask too. */
export function useTold<T extends HTMLElement>(touched = true) {
  const own = useRef<T>(null), [told, tell] = useState<{ words: string; at: Element } | null>(null);
  const ask = (target: EventTarget | null) => {
    const at = target instanceof Element && own.current?.contains(target) ? target.closest('[data-tells]') : null;
    return at && { at, words: at.getAttribute('data-tells')! };
  };
  useEffect(() => {
    if (!touched) return;
    const touch = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      const now = ask(e.target);
      tell((was) => (now?.at === was?.at ? null : now));
    };
    const rolls = (e: PointerEvent) => { if (e.isTrusted) tell(null); }; // the finger was there to move the page (who only holds it is sent one too, by `reading.ts`)
    window.addEventListener('pointerdown', touch);
    window.addEventListener('pointercancel', rolls);
    return () => {
      window.removeEventListener('pointerdown', touch);
      window.removeEventListener('pointercancel', rolls);
    };
  }, [touched]);
  const mouse = {
    onPointerOver: (e: ReactPointerEvent) => { if (e.pointerType === 'mouse') tell(ask(e.target)); },
    onPointerLeave: (e: ReactPointerEvent) => { if (e.pointerType === 'mouse') tell(null); },
  };
  return { own, mouse, label: told && createPortal(<span key={told.words} ref={(el) => beside(el, told.at)} className="t-record-told">{told.words}</span>, told.at.closest('.t-table') ?? document.body) };
}

/** Under its mark, or over it where the page ends, and inside the page (on a phone it was cut off after "Won on R", 2026-12-27). */
function beside(el: HTMLElement | null, at: Element): void {
  if (!el) return;
  const mark = at.getBoundingClientRect(), { width, height } = el.getBoundingClientRect(), { clientWidth: wide, clientHeight: high } = document.documentElement;
  el.style.left = `${Math.max(8, Math.min(wide - 8 - width, mark.left))}px`;
  el.style.top = `${mark.bottom + 8 + height > high - 8 ? mark.top - 8 - height : mark.bottom + 8}px`;
}

export function YourRecord({ game, of, level, few = false }: Props) {
  const record = recordOf(game), kind = of ?? (Object.keys(record.runs).length ? 'runs' : 'matches');
  const totals: Partial<Record<Level, Tally>> = record[kind], { last, level: latest } = lastOf(totals);
  const { own, mouse, label } = useTold<HTMLSpanElement>(!few);
  if (!latest) return null;
  const at = (kind === 'matches' && level) || latest, tally = totals[at], shown = last.slice(!few ? -LAST : kind === 'runs' ? -3 : -6), Sign = signOf(game);
  const row = tally && tally.streak > 1 ? inARow(kind, tally, at) : null;
  return (
    <span ref={own} className="t-record" data-few={few || undefined} {...mouse}>
      <span className="t-record-words">{sum(kind, shown)}</span>
      <span className="t-record-last" role="img" aria-label={`The newest at the end: ${shown.map((e) => `${cameTo(e)} on ${LEVEL_WORDS[e.level]}`).join(', ')}`}>
        {shown.map((e) => <i key={e.id} data-level={e.level} data-tells={says(kind, e, totals[e.level])}><One of={Sign} one={e} /></i>)}
      </span>
      {row && <span className="t-record-now" role="img" aria-label={row} data-tells={row}><Laurel /><b>{tally!.streak}</b><Laurel right /></span>}
      {label}
    </span>
  );
}

/** How it stands between you and the AI of yours you played last. */
export function GuestRecord({ game }: { game: string }) {
  const guest = lastGuest(recordOf(game)), Sign = signOf(game), { own, mouse, label } = useTold<HTMLSpanElement>();
  if (!guest) return null;
  const words = `Against your ${guest.name}: ${guest.won} won, ${guest.lost} lost`;
  return <span ref={own} className="t-record-guest" role="img" aria-label={words} data-tells={words} {...mouse}><span>{guest.name}</span><i><Sign won /></i><b>{guest.won}</b><i><Sign won={false} /></i><b>{guest.lost}</b>{label}</span>;
}

/** On a deck: you have won with it, on Hard (the large sign), on Regular (the small one). */
export function WonWith({ game, deck }: { game: string; deck: string }) {
  const won = recordOf(game).decks[deck], Sign = signOf(game), { own, mouse, label } = useTold<HTMLElement>();
  if (!won) return null;
  const on = (['hard', 'regular'] as const).filter((l) => won[l]), words = `Won ${on.map((l) => `${won[l]} on ${LEVEL_WORDS[l]}`).join(', ')}`;
  return <em ref={own} className="t-record-deck" role="img" aria-label={words} data-tells={words} {...mouse}>{on.map((l) => <i key={l} data-level={l}><Sign won /></i>)}{label}</em>;
}
