/**
 * The one strip that says how you have done at a game, on its door, at the end of a match and on its box on the shelf:
 * your last matches as squares, how many you have won in a row, and your best. Nothing before the first match has ended.
 *
 * A square is as full as what was won of it: a win full, a loss empty, a draw half, a draft of 2-1 two thirds. Hard is the
 * large one, Regular the small one.
 */
import type { CSSProperties } from 'react';
import { LAST, lastGuest, lastOf, recordOf, type RunTally, type Shown } from './record';
import { LEVEL_WORDS, type Level } from './types';
import './record.css';

const share = ({ won, lost }: Shown): number => (won + lost ? won / (won + lost) : 0.5);
const cameTo = ({ won, lost }: Shown): string => (won + lost > 1 ? `${won}–${lost}` : won ? 'Won' : lost ? 'Lost' : 'Drawn');
/** The squares in words, so that an empty one is known for a lost one. */
const sum = (kind: 'matches' | 'runs', shown: readonly Shown[]): string => (
  shown.length === 1 ? `last ${kind === 'runs' ? 'draft' : 'match'}: ${cameTo(shown[0]).toLowerCase()}`
    : kind === 'runs' ? `last ${shown.length} drafts` : `last ${shown.length} matches: ${shown.filter((e) => e.won > e.lost).length} won`);

interface Props {
  game: string;
  /** Default: its drafts, if you have finished one. */
  of?: 'matches' | 'runs';
  /** The level its numbers are for; default, and for drafts always: the one played last. */
  level?: Level;
  /** For a small place: fewer squares, and the streak while there is one. */
  few?: boolean;
}

export function YourRecord({ game, of, level, few = false }: Props) {
  const record = recordOf(game);
  const kind = of ?? (Object.keys(record.runs).length ? 'runs' : 'matches');
  const totals = record[kind];
  const { last, level: latest } = lastOf(totals);
  if (!latest) return null;
  const at = (kind === 'matches' && level) || latest;
  const tally = totals[at];
  const shown = last.slice(few ? -6 : -LAST);
  const top = kind === 'runs' && tally ? (tally as RunTally).top.join('–') : null;
  return (
    <span className="t-record" data-few={few || undefined}>
      {!few && <span>{sum(kind, shown)}</span>}
      <span className="t-record-last" role="img" aria-label={`Your last, the newest at the end: ${shown.map((e) => `${cameTo(e)} on ${LEVEL_WORDS[e.level]}`).join(', ')}`}>
        {shown.map((e) => <i key={e.id} data-level={e.level} title={`${cameTo(e)} on ${LEVEL_WORDS[e.level]}`} style={{ '--won': share(e) } as CSSProperties} />)}
      </span>
      {!tally && <span className="t-record-now"><span>{LEVEL_WORDS[at]}</span><span>none yet</span></span>}
      {tally && (!few || tally.streak > 0) && (
        <span className="t-record-now" title={`${LEVEL_WORDS[at]}: ${tally.won} won of ${tally.played}`}>
          {!few && <span>{LEVEL_WORDS[at]}</span>}
          <span>streak <b>{tally.streak}</b></span>
          {!few && <span>best <b>{top ?? tally.best}</b></span>}
        </span>
      )}
    </span>
  );
}

/** How it stands between you and the AI of yours you played last. */
export function GuestRecord({ game }: { game: string }) {
  const guest = lastGuest(recordOf(game));
  return guest && <span className="t-record-guest">Against your {guest.name}: <b>{guest.won}</b> won, <b>{guest.lost}</b> lost</span>;
}

/** On a deck: you have won with it, on Hard (the large square), on Regular (the small one). */
export function WonWith({ game, deck }: { game: string; deck: string }) {
  const won = recordOf(game).decks[deck];
  if (!won) return null;
  const words = `Won ${(['hard', 'regular'] as const).filter((l) => won[l]).map((l) => `${won[l]} on ${LEVEL_WORDS[l]}`).join(', ')}`;
  return <em className="t-record-deck" role="img" aria-label={words} title={words}>{won.hard && <i data-level="hard" />}{won.regular && <i data-level="regular" />}</em>;
}
