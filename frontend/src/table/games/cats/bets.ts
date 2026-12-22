/** What a cat in your hand may meet and bring, as the server worked it out (`src/ai/cat_house/bets.py`), and which of it is being shown. */
import type { Hold } from '../../kit/acting';
import type { CatsBoard, PlaceName, Who } from './types';

/** The least, the usual and the most. */
export type Span = [least: number, usual: number, most: number];
export interface Change { points: Span; better: Span }
/** One cat of theirs you may meet: its key, its number here (null: it depends on the place), whether it beats yours. */
export type Rival = [key: string, number: number | null, beats: boolean | null];
export interface Bet {
  rivals: Rival[];
  /** What each house changes by if you win it, and if you do not; null where it cannot come to that. */
  won: Record<Who, Change> | null;
  lost: Record<Who, Change> | null;
  /** Who may have something to choose then: counted as its best choice, between letting it be and what else it may want. */
  asks: Who[];
}
/** By your cat. While you lead, by the place as well. */
export type Bets = Record<string, Bet | Record<PlaceName, Bet>>;

const isBet = (b: Bet | Record<PlaceName, Bet> | undefined): b is Bet => !!b && 'rivals' in b;

/** The bet that is being looked at: the cat in hand over a place, or against the blanket; none in hand: the cat you have led. */
export function betOf(board: CatsBoard, hold: Hold | null, over: PlaceName | null): Bet | null {
  const of = hold?.source ? board.bets[hold.source] : board.phase === 'answer' && board.leader === 'you' && board.trick?.lead ? board.bets[board.trick.lead] : undefined;
  return isBet(of) ? of : of && over ? of[over] : null;
}

/** The bet of the cat in hand at one place: while you lead every place has one, against a blanket only the place at stake.
 * Against a cat in sight what is open is what somebody chooses, and that may lie at any place: only the score tells it. */
export function betAt(board: CatsBoard, hold: Hold | null, place: PlaceName): Bet | null {
  const of = hold?.source ? board.bets[hold.source] : undefined;
  return isBet(of) ? (board.trick?.covered && board.trick.place === place ? of : null) : of?.[place] ?? null;
}

export interface Brings extends Change {
  /** What it hangs on: that you win, that they do; null: who wins is certain. */
  if: Who | null;
  /** Who has a choice that decides the rest, where who wins is certain. */
  asks: Who | null;
}

/** What a bet may bring a house: yours if you win, theirs if they do. Where that cannot be, what is left to it. */
export function brings(bet: Bet, who: Who): Brings {
  const [first, second] = who === 'you' ? [bet.won, bet.lost] : [bet.lost, bet.won];
  const end = first ?? second!;
  const open = bet.won && bet.lost;
  return { ...end[who], if: open ? who : null, asks: open ? null : bet.asks[0] ?? null };
}

/** Good for you or bad for you: their gain is your loss. Neither, where it is mostly nothing. */
export const wayOf = ([, usual]: Span, who: Who): 'good' | 'bad' | undefined => (usual ? (usual > 0 === (who === 'you') ? 'good' : 'bad') : undefined);

export const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
/** "+6"; "~+6" where that is only the usual. */
export const usually = ([least, usual, most]: Span): string => `${least === most ? '' : '~'}${signed(usual)}`;
/** "3 to 11"; nothing where there is no doubt. */
export const between = ([least, , most]: Span): string | null => (least === most ? null : `${least} to ${most}`.replace(/-/g, '−'));

/** The kinds of cat that may lie under the blanket, before you hold an answer over it. */
export function covered(board: CatsBoard): Rival[] | null {
  if (!board.trick?.covered) return null;
  const any = Object.values(board.bets).find(isBet);
  return any ? [...any.rivals].sort(([a], [b]) => a.localeCompare(b)).map(([key]) => [key, null, null]) : null;
}

/** Said over the faces, in the fewest words that are true. */
export function rivalsSay(rivals: Rival[], blanket: boolean, held: boolean, name: (key: string) => string): string {
  const n = rivals.length, beats = rivals.filter(([, , b]) => b).length, open = rivals.filter(([, , b]) => b === null).length;
  if (blanket) {
    if (n === 1 && !held) return `It can only be ${name(rivals[0][0])}`;
    if (!held) return `One of these ${n}`;
    if (beats + open === 0) return n === 1 ? 'You beat it' : `You beat all ${n}`;
    if (beats === n) return n === 1 ? 'It beats you' : `All ${n} beat you`;
    return `${beats}${open ? ` to ${beats + open}` : ''} of ${n} beat you`;
  }
  return beats === 0 ? 'Nobody can beat this' : beats === n ? 'Everybody beats this' : `${beats} of ${n} can beat this`;
}
