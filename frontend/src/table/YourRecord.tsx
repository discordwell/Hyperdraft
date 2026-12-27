/**
 * The one strip that says how you have done at a game, on its door, at the end of a match and on its box on the shelf: a sign for each of
 * your last matches, the game's own (`games/<id>/sign.ts`), and how many you have won in a row, in a laurel. Nothing before the first
 * match has ended. No word stands on it: what a sign says is told under a mouse, under a finger, and to who has it read aloud.
 *
 * Won, the sign is whole; lost, spoiled; drawn, half of each. A draft has one for each of its matches. Hard is the large one, Regular the small one.
 */
import { useEffect, useRef, useState } from 'react';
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

/** What was touched with a finger, in words, until the next touch: a mouse reads them where it rests. */
function useTouched() {
  const own = useRef<HTMLSpanElement>(null), [words, tell] = useState<string | null>(null);
  useEffect(() => {
    const touch = (e: PointerEvent) => {
      const at = e.pointerType === 'mouse' ? null : own.current?.contains(e.target as Node) ? (e.target as Element).closest('[title]') : null;
      tell((was) => (at?.getAttribute('title') === was ? null : at?.getAttribute('title') ?? null));
    };
    window.addEventListener('pointerup', touch);
    return () => window.removeEventListener('pointerup', touch);
  }, []);
  return { own, words };
}

export function YourRecord({ game, of, level, few = false }: Props) {
  const record = recordOf(game), kind = of ?? (Object.keys(record.runs).length ? 'runs' : 'matches');
  const totals: Partial<Record<Level, Tally>> = record[kind], { last, level: latest } = lastOf(totals);
  const { own, words } = useTouched();
  if (!latest) return null;
  const at = (kind === 'matches' && level) || latest, tally = totals[at], shown = last.slice(!few ? -LAST : kind === 'runs' ? -3 : -6), Sign = signOf(game);
  const row = tally && tally.streak > 1 ? inARow(kind, tally, at) : null;
  return (
    <span ref={own} className="t-record" data-few={few || undefined}>
      <span className="t-record-words">{sum(kind, shown)}</span>
      <span className="t-record-last" role="img" aria-label={`The newest at the end: ${shown.map((e) => `${cameTo(e)} on ${LEVEL_WORDS[e.level]}`).join(', ')}`}>
        {shown.map((e) => <i key={e.id} data-level={e.level} title={says(kind, e, totals[e.level])}><One of={Sign} one={e} /></i>)}
      </span>
      {row && <span className="t-record-now" role="img" aria-label={row} title={row}><Laurel /><b>{tally!.streak}</b><Laurel right /></span>}
      {words && !few && <span key={words} ref={inside} className="t-record-told">{words}</span>}
    </span>
  );
}

/** What is told hangs under its mark, and is moved inside the page where that stands at the edge (Clankers on a phone: "Won on R", 2026-12-27). */
function inside(el: HTMLElement | null): void {
  const r = el?.getBoundingClientRect(), wide = document.documentElement.clientWidth;
  if (r && r.right > wide - 8) el!.style.translate = `${Math.max(8 - r.left, wide - 8 - r.right)}px 0`;
}

/** How it stands between you and the AI of yours you played last. */
export function GuestRecord({ game }: { game: string }) {
  const guest = lastGuest(recordOf(game)), Sign = signOf(game);
  if (!guest) return null;
  const words = `Against your ${guest.name}: ${guest.won} won, ${guest.lost} lost`;
  return <span className="t-record-guest" role="img" aria-label={words} title={words}><span>{guest.name}</span><i><Sign won /></i><b>{guest.won}</b><i><Sign won={false} /></i><b>{guest.lost}</b></span>;
}

/** On a deck: you have won with it, on Hard (the large sign), on Regular (the small one). */
export function WonWith({ game, deck }: { game: string; deck: string }) {
  const won = recordOf(game).decks[deck], Sign = signOf(game);
  if (!won) return null;
  const on = (['hard', 'regular'] as const).filter((l) => won[l]), words = `Won ${on.map((l) => `${won[l]} on ${LEVEL_WORDS[l]}`).join(', ')}`;
  return <em className="t-record-deck" role="img" aria-label={words} title={words}>{on.map((l) => <i key={l} data-level={l}><Sign won /></i>)}</em>;
}
