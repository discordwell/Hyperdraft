/**
 * How you have done at a game: how often you have won and lost, a sign of the game's own and its number (`games/<id>/sign.ts`), and how many you have won in a row, in a laurel. It
 * stands on the button of the strength it counts, at the end of a match, and on the game's box on the shelf. Nothing before the first match has ended. A draft has a sign for each of its
 * matches, won or lost. No sentence stands on it: under a mouse, and under a finger where that presses nothing else, it is told in words.
 */
import { Card, Laurel, type MatchSign } from './MatchSigns';
import { LAST, lastGuest, lastOf, recordOf, type RunTally, type Shown, type Tally } from './record';
import { useTold } from './told';
import { LEVEL_WORDS, type Level } from './types';
import './record.css';

const SIGNS = import.meta.glob<MatchSign>('./games/*/sign.ts', { eager: true, import: 'default' });
const signOf = (game: string): MatchSign => SIGNS[`./games/${game}/sign.ts`] ?? Card;

const cameTo = ({ won, lost }: Shown): string => (won + lost > 1 ? `${won}–${lost}` : won ? 'Won' : lost ? 'Lost' : 'Drawn');
const sum = (shown: readonly Shown[]): string => (shown.length === 1 ? `Last draft: ${cameTo(shown[0]).toLowerCase()}` : `Last ${shown.length} drafts`);
/** What this draft came to, and the best there has been at its strength. */
const says = (one: Shown, tally: Tally | undefined): string => `${cameTo(one)} on ${LEVEL_WORDS[one.level]}.${tally ? ` Your best draft there: ${(tally as RunTally).top.join('–')}.` : ''}`;
const inARow = ({ streak, best, won, played }: Tally, level: Level): string => `${streak} drafts without a loss in a row on ${LEVEL_WORDS[level]}, ${best} at best. ${won} of ${played} won in all.`;

type Kind = 'matches' | 'runs';
interface Props {
  game: string;
  /** Default: its drafts, if you have finished one. */
  of?: Kind;
  /** Whose score it is; default: the strength played last. */
  level?: Level;
  /** For a small place, a box on the shelf: of both strengths together; of drafts the last three. */
  few?: boolean;
  /** On the last page of a match: the number that it has made one more. */
  just?: 'won' | 'lost';
}

function One({ of: Sign, one: { won, lost } }: { of: MatchSign; one: Pick<Shown, 'won' | 'lost'> }) {
  if (!won && !lost) return <span className="t-record-half"><Sign won /><Sign won={false} /></span>;
  return <>{Array.from({ length: won + lost }, (_, i) => <Sign key={i} won={i < won} />)}</>;
}

/** How often you have won and lost: the whole sign and its number, the spoiled one and its number. A sign without a number was asked about by seven new players of five games, after
 * their first match ("a tiny candle hangs alone"), and a row of them by who had played two (2026-12-29). `just`: which number this match has made one more. */
function Score({ of: Sign, won, lost, just }: { of: MatchSign; won: number; lost: number; just?: 'won' | 'lost' }) {
  return (
    <span className="t-record-score">
      <i><Sign won /></i><b data-now={just === 'won' ? '' : undefined}>{won}</b><small>won</small><i><Sign won={false} /></i><b data-now={just === 'lost' ? '' : undefined}>{lost}</b><small>lost</small>
    </span>
  );
}
const Row = ({ streak }: { streak: number }) => (streak > 1 ? <span className="t-record-now"><Laurel /><b>{streak}</b><Laurel right /><small>in a row</small></span> : null);
const scoreSays = ({ won, lost, streak, best }: Tally, level: Level): string => (
  `On ${LEVEL_WORDS[level]}: ${won} won, ${lost} lost.${streak > 1 ? ` ${streak} won in a row${best > streak ? `, ${best} at best` : ''}.` : best > 1 ? ` ${best} won in a row at best.` : ''}`);

/** Your score at one strength, on the button that begins a match at it. Nothing before the first has ended. Whoever points at it is told it in words; a finger on it presses the button. */
export function ScoreOn({ game, level }: { game: string; level: Level }) {
  const tally = recordOf(game).matches[level], { own, on, label } = useTold<HTMLSpanElement>(false);
  if (!tally || !(tally.won + tally.lost)) return null;
  return <span ref={own} className="t-record t-record-on" aria-hidden data-tells={scoreSays(tally, level)} {...on}><Score of={signOf(game)} {...tally} /><Row streak={tally.streak} />{label}</span>;
}
/** The same in words, for who has the button read aloud. */
export const scoreWords = (game: string, level: Level): string | undefined => {
  const tally = recordOf(game).matches[level];
  return tally && tally.won + tally.lost ? scoreSays(tally, level) : undefined;
};

export function YourRecord({ game, of, level, few = false, just }: Props) {
  const record = recordOf(game), kind = of ?? (Object.keys(record.runs).length ? 'runs' : 'matches');
  const totals: Partial<Record<Level, Tally>> = record[kind], { last, level: latest } = lastOf(totals);
  const { own, on, label } = useTold<HTMLSpanElement>(!few);
  if (!latest) return null;
  const Sign = signOf(game);
  if (kind === 'matches') { // on its box: of both strengths; else of one
    const at = level ?? latest, all = Object.values(record.matches), tally = totals[at];
    const [won, lost] = [all.reduce((n, t) => n + t.won, 0), all.reduce((n, t) => n + t.lost, 0)];
    if (few) return won + lost ? <span className="t-record" data-few="" role="img" aria-label={`${won} won, ${lost} lost`}><Score of={Sign} won={won} lost={lost} /><Row streak={totals[latest]!.streak} /></span> : null;
    if (!tally || !(tally.won + tally.lost)) return null;
    const words = scoreSays(tally, at);
    return <span ref={own} className="t-record" role="img" aria-label={words} data-tells={words} {...on}><Score of={Sign} {...tally} just={just} /><Row streak={tally.streak} />{label}</span>;
  }
  const tally = totals[latest], shown = last.slice(!few ? -LAST : -3), row = tally && tally.streak > 1 ? inARow(tally, latest) : null;
  return (
    <span ref={own} className="t-record" data-few={few || undefined} {...on}>
      <span className="t-record-words">{sum(shown)}</span>
      <span className="t-record-last" role="img" aria-label={`The newest at the end: ${shown.map((e) => `${cameTo(e)} on ${LEVEL_WORDS[e.level]}`).join(', ')}`}>
        {shown.map((e) => <i key={e.id} data-level={e.level} data-tells={says(e, totals[e.level])}><One of={Sign} one={e} /></i>)}
      </span>
      {row && <span className="t-record-now" role="img" aria-label={row} data-tells={row}><Laurel /><b>{tally!.streak}</b><Laurel right /></span>}
      {label}
    </span>
  );
}

/** How it stands between you and the AI of yours you played last. */
export function GuestRecord({ game }: { game: string }) {
  const guest = lastGuest(recordOf(game)), Sign = signOf(game), { own, on, label } = useTold<HTMLSpanElement>();
  if (!guest) return null;
  const words = `Against your ${guest.name}: ${guest.won} won, ${guest.lost} lost`;
  return <span ref={own} className="t-record-guest" role="img" aria-label={words} data-tells={words} {...on}><span>{guest.name}</span><i><Sign won /></i><b>{guest.won}</b><i><Sign won={false} /></i><b>{guest.lost}</b>{label}</span>;
}

/** On a deck: you have won with it, on Hard (the large sign), on Regular (the small one). */
export function WonWith({ game, deck }: { game: string; deck: string }) {
  const won = recordOf(game).decks[deck], Sign = signOf(game), { own, on: tells, label } = useTold<HTMLElement>();
  if (!won) return null;
  const on = (['hard', 'regular'] as const).filter((l) => won[l]), words = `Won ${on.map((l) => `${won[l]} on ${LEVEL_WORDS[l]}`).join(', ')}`;
  return <em ref={own} className="t-record-deck" role="img" aria-label={words} data-tells={words} {...tells}>{on.map((l) => <i key={l} data-level={l}><Sign won /></i>)}{label}</em>;
}
