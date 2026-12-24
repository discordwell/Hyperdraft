// In which order the cards' pictures are drawn, and how soon (stills.ts draws them): first those a card on the page waits
// for, then those the player may meet next, nearest first, then every other card's while the page has nothing to do.
// Regression (a first-time player on a slow machine, 2026-12-22): a picture was asked for as its card was shown, behind
// every other, and each of its four pieces waited up to a second and a half for an idle page, so a reward and a card just
// drawn stood as bare signs for some seconds. Measured there: the most of a picture's time is its way back from the
// graphics card, behind the fight's own frames (2 to 7 s), so several are on that way at once. No three here.

import { askFor } from "../../../../packages/shell/src/art/coming.ts";
import type { Still, Stills } from "../../../../packages/shell/src/cinema/use-still.ts";

/** The longest a piece of the work waits on a page that is never idle, in ms: for a card on the page, and for one that comes next. */
const WAITS = { now: 30, next: 60 } as const;
/** A piece of a picture nobody waits for is done where this much of an idle moment is left, in ms, looked for this often. */
const SPARE = 10, LOOKS = 120;
/** How many are drawn at once, and how many of those nobody waits for. */
const LANES = 6, IDLE_LANES = 3;

export type Pictures = Stills & {
  /** What to draw once no card on the page waits: `next`, nearest first, then `rest` in idle moments. Each call takes the place of the one before. */
  readonly soon: (next: readonly string[], rest: readonly string[]) => void;
};

/** An idle moment, `within` so many ms or then all the same: how much of it is left, in ms. */
export type Moment = (within: number) => Promise<number>;
export const idleMoment: Moment = (within) =>
  new Promise((then) => {
    if (typeof requestIdleCallback === "function") requestIdleCallback((left) => then(left.didTimeout ? 0 : left.timeRemaining()), { timeout: within });
    else setTimeout(() => then(0), 40);
  });

/**
 * Draws pictures with `draw`, which waits on `pause` before each piece of its work: one piece at a time, whichever picture it
 * is of. `done`: none is in hand and all that `soon` names are drawn; told again after any that is asked for later.
 */
export function pictureQueue(draw: (card: string, pause: () => Promise<void>) => Promise<Still>, moment: Moment = idleMoment, done: () => void = () => {}): Pictures {
  const drawn = new Map<string, Still>();
  const waiting = new Map<string, { readonly tells: Set<() => void>; readonly over: () => void }>();
  const inHand = new Set<string>();
  let next: readonly string[] = [], rest: readonly string[] = [];

  /** How long a piece may be put off: hardly while a card on the page waits for its picture, a little for one that comes next. */
  const within = (): number | null => (waiting.size > 0 ? WAITS.now : next.some((card) => inHand.has(card)) ? WAITS.next : null);
  async function itsMoment(): Promise<void> {
    for (;;) {
      const left = await moment(within() ?? LOOKS);
      if (within() !== null || left >= SPARE) return;
    }
  }
  let turn: Promise<void> = Promise.resolve();
  const pause = (): Promise<void> => (turn = turn.then(itsMoment));

  async function work(card: string): Promise<void> {
    inHand.add(card);
    let still: Still = "none";
    try {
      still = await draw(card, pause);
    } catch (error) {
      console.warn("A card's picture was not drawn", card, error);
    }
    inHand.delete(card);
    drawn.set(card, still);
    const row = waiting.get(card);
    waiting.delete(card);
    row?.over();
    for (const tell of row?.tells ?? []) tell();
    start();
    rested();
  }
  const undrawn = (from: Iterable<string>): string | undefined => { for (const card of from) if (!drawn.has(card) && !inHand.has(card)) return card; return undefined; };
  const rested = (): void => { if (inHand.size === 0 && rest.length > 0 && undrawn(rest) === undefined) done(); };
  function start(): void {
    while (inHand.size < LANES) {
      const card = undrawn(waiting.keys()) ?? undrawn(next) ?? (inHand.size < IDLE_LANES ? undrawn(rest) : undefined);
      if (card === undefined) return;
      void work(card);
    }
  }

  return {
    of: (card) => drawn.get(card) ?? "waiting",
    ask(card, told) {
      if (drawn.has(card)) return () => {};
      let row = waiting.get(card);
      if (row === undefined) waiting.set(card, (row = { tells: new Set(), over: askFor(`act/${card}`) }));
      const { tells } = row;
      tells.add(told);
      start();
      return () => void tells.delete(told);
    },
    soon(soonest, after) {
      next = soonest;
      rest = after;
      start();
      rested();
    },
  };
}
