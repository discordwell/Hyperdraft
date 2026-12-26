// Leads through a lesson: a few positions with one order each, and every end of a turn pressed by whoever learns. It
// knows no game: a position is a state of somebody's rules, an order is a key, and where they lie is a `Table`.

/** What it needs of a board. */
export interface Table<S> {
  /**
   * Lays this state, with only these keys open, and tells of every change: an order, the end of a turn, an undo. `shown` comes when the board has played it.
   * `carries`: something is carried, and this is the state if it were let go of here; null over nothing that takes it, undefined when it is carried no more.
   */
  begin(state: S, opens: (now: S, key: string) => boolean, changed: (now: S, shown: Promise<void>) => void, carries: (would: S | null | undefined) => void): void;
}

/** A sentence, or one that is read from the state as it is and as it began. */
export type Say<S> = string | ((now: S, was: S) => string);
export type Step<S> = {
  readonly over: string;
  readonly state: S;
  /** The orders that are open until the one that is asked for is `given`. */
  readonly moves: RegExp;
  given(now: S): boolean;
  /** What stays open beside the end of the turn once it is given. */
  readonly also?: RegExp;
  readonly asks: Say<S>;
  /** Said once it is given, and after each end of a turn but the last: so many ends it has. None, and the order itself is the end of it. */
  readonly then: readonly Say<S>[];
  /** What came of it, as the rules played it. */
  good(now: S, was: S): boolean;
  readonly answer: Say<S>;
  /** The order that the board gives by itself once it went well, so that it is seen once, with no word about it (asked for so, 2026-12-23). */
  readonly shows?: RegExp;
  /** Why it went wrong; a step that cannot go wrong has none. */
  readonly wrong?: Say<S>;
};

/** What stands in the box: where in the lesson, the heading, the sentence, and what can be pressed. `waits`: for an order, for the end of a turn, or for nothing more. */
export type Said = { readonly at: number; readonly of: number; readonly over: string; readonly text: string; readonly waits: "order" | "end" | null; readonly good: boolean | null; readonly buttons: readonly { readonly word: string; readonly is: "on" | "skip" | "plain"; go(): void }[] };

type Turns = { readonly turn: number };
/** The key that ends a turn. */
export const END = "end";
const ends = <S extends Turns>(l: Step<S>, now: S): number => now.turn - l.state.turn;
/** Whether the order was given, and every end of a turn that belongs to it has been pressed. */
export const played = <S extends Turns>(l: Step<S>, now: S): boolean => ends(l, now) >= l.then.length && (ends(l, now) > 0 || l.given(now));
/** Which keys are open: the orders of the step, then the end of the turn as often as it has one, then what the board shows. */
export function opens<S extends Turns>(l: Step<S>, now: S, key: string): boolean {
  if (played(l, now)) return l.shows?.test(key) === true && l.good(now, l.state);
  if (ends(l, now) > 0) return key === END;
  return l.given(now) ? key === END || l.also?.test(key) === true : l.moves.test(key);
}
/** The sentence for this state, and how it went once it is played. What is carried away from where it was asked for is not `given` until it is back (asked for so, 2026-12-23). */
export function told<S extends Turns>(l: Step<S>, now: S, would?: S | null): Pick<Said, "text" | "waits" | "good"> {
  const say = (x: Say<S>): string => (typeof x === "string" ? x : x(now, l.state)), n = ends(l, now);
  if (played(l, now)) { const good = l.good(now, l.state); return { text: say(good ? l.answer : (l.wrong ?? l.answer)), waits: null, good }; }
  return n > 0 || (l.given(now) && (would === undefined || (would !== null && l.given(would)))) ? { text: say(l.then[n] as Say<S>), waits: "end", good: null } : { text: say(l.asks), waits: "order", good: null };
}

/** Leads through the steps. `leave` when they are over, or before that, which can be done at every moment. */
export function lead<S extends Turns>(table: Table<S>, steps: readonly Step<S>[], say: (said: Said) => void, leave: (how: "done" | "skipped") => void): void {
  let run = 0;
  const out = (how: "done" | "skipped") => (): void => { run++; leave(how); };
  const ask = (at: number): void => {
    const l = steps[at] as Step<S>, mine = ++run, last = at + 1 >= steps.length, next = { word: last ? "Done" : "Next", go: last ? out("done") : () => ask(at + 1) };
    let newest = l.state, would: S | null | undefined;
    const box = (now: S): void => {
      const it = told(l, now, would), good = it.good;
      say({ at, of: steps.length, over: l.over, ...it, buttons: [...(good === false ? [{ word: "Again", is: "on" as const, go: () => ask(at) }] : []), ...(good === null ? [] : [{ ...next, is: good ? ("on" as const) : ("plain" as const) }]), /* beside Done there is nothing left to leave (asked for so, 2026-12-23); whoever came by choice leaves, and skips nothing (2026-12-24) */ ...(last && good !== null ? [] : [{ word: "Leave", is: "skip" as const, go: out("skipped") }])] });
    };
    table.begin(l.state, (now, key) => opens(l, now, key), (now, shown) => {
      newest = now;
      // What a turn came to is said once it has been seen.
      if (ends(l, now) === 0 && l.then.length > 0) return box(now);
      void shown.then(() => { if (mine === run && newest === now) box(now); });
    }, (there) => {
      would = there;
      if (mine === run && ends(l, newest) === 0 && !played(l, newest)) box(newest);
    });
    box(l.state);
  };
  ask(0);
}
