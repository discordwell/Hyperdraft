// The Foreman's board as he calls another number (2026-12-24, as asked: "The board goes down and comes up with the new number
// on a knock of chalk, under the deal"). It decides her turn, and it went from one number to the next between two frames.

/** ms from when it begins to go down: it is down, and wiped; the chalk is on it, and the new number with it; it is up again. */
export const SLATE = { down: 150, knock: 280, ms: 480 } as const;
/** How far down it goes, in his cells, so many at a time: each is a picture of its own. */
const LOW = { cells: 14, by: 2 } as const;
/** No number on it. */
const WIPED = 0;

/** What he is drawn as (cast.ts, after the `+`) with `n` on his board, and that held so many cells low. */
export const boardAs = (n: number, low = 0): string => `calls-${n}${low === 0 ? "" : `-${low}`}`;
/** And back: the number, none on a wiped one, and how low it is. */
export function boardIn(doing: string): { readonly n: number; readonly low: number } | null {
  const [, n, low] = /^calls-(\d)(?:-(\d+))?$/.exec(doing) ?? [];
  return n === undefined ? null : { n: Number(n), low: Number(low ?? 0) };
}
/** His board `t` ms after it begins to go down with `was` on it, to come up with `n`. */
export function boardAt(was: number, n: number, t: number): string {
  if (t <= 0) return boardAs(was);
  if (t >= SLATE.ms) return boardAs(n);
  const down = Math.min(1, t/SLATE.down)**1.6, up = Math.max(0, (t-SLATE.knock)/(SLATE.ms-SLATE.knock)), low = LOW.by*Math.round(LOW.cells*(up > 0 ? (1-up)**2 : down)/LOW.by);
  return boardAs(t < SLATE.down ? was : t < SLATE.knock ? WIPED : n, low);
}
