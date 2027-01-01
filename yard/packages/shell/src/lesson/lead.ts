// Leads through a first lesson: a few positions on the game's own board with one order each, and every end of a turn
// pressed by whoever learns. It knows no game: a position is a state of somebody's rules, an order is a key, and where
// they lie is a `Table`. Lifted from a game (2026-12-23); the battleship game's lesson is where it comes from.

/** How a fight ended in the middle of a step. */
export type Fought = "won" | "lost";
/** What it needs of a board. */
export interface Table<S> {
  /**
   * Lays this state, with only these keys open, and tells of every change: an order, the end of a turn, an undo. `shown`
   * comes when the board has played it. `over`: the change has ended the fight, and there is no state of it any more.
   */
  begin(state: S, opens: (now: S, key: string) => boolean, changed: (now: S, shown: Promise<void>) => void, over: (how: Fought, shown: Promise<void>) => void): void;
}

/** A sentence, or one that is read from the state as it is and as it began. */
export type Say<S> = string | ((now: S, was: S) => string);
export type Step<S> = {
  readonly over: string;
  readonly state: S;
  /** The orders that are open until the one that is asked for is `given`. */
  readonly moves: RegExp;
  given(now: S): boolean;
  /** What stays open beside the end of the turn once it is given; with it the end is one of the ways on, and is not marked as the one. */
  readonly also?: RegExp;
  /** The end of the turn stays closed then: what `also` opens is the only way on. */
  readonly shut?: true;
  readonly asks: Say<S>;
  /** Said once it is given, and after each end of a turn but the last: so many ends it has. None, and the order itself is the end of it. */
  readonly then: readonly Say<S>[];
  /** What came of it, as the rules played it. */
  good(now: S, was: S): boolean;
  readonly answer: Say<S>;
  /** Why it went wrong; a step that cannot go wrong has none. */
  readonly wrong?: Say<S>;
  /** Its box stands low, over the hand, till it is played: what it speaks of is at the page's top, where the box is. The shell does so on a phone; on a desk a game's own sheet says where. */
  readonly low?: true;
};

/** What stands in the box: where in the lesson, the heading, the sentence, and what can be pressed. `waits`: for an order, for the end of a turn, or for nothing more. */
export type Said = { readonly at: number; readonly of: number; readonly over: string; readonly text: string; readonly waits: "order" | "end" | null; readonly good: boolean | null; readonly low?: true; /** A turn of a lost fight that plays by itself ("Show me", lookback/show.ts): what the page offers besides is the run's that waits, and is kept back. */ readonly shown?: true; readonly buttons: readonly { readonly word: string; readonly is: "on" | "skip" | "plain"; go(): void }[] };

/** Whether a step asks now for what stands at the page's top to be read, and stands low for it (`Step.low`): a game has that open and whole till it is done. */
export const asksToRead = (said: Said | null): boolean => said?.low === true && said.waits !== null;

export type Turns = { readonly turn: number };
/** The order that ends a turn, whatever the game calls it (`Lesson.order`). */
export const END = "end";
const ends = <S extends Turns>(l: Step<S>, now: S): number => now.turn - l.state.turn;
/** Whether the order was given, and every end of a turn that belongs to it has been pressed. */
export const played = <S extends Turns>(l: Step<S>, now: S): boolean => ends(l, now) >= l.then.length && (ends(l, now) > 0 || l.given(now));
/** Which keys are open: the orders of the step, then the end of the turn as often as it has one. */
export function opens<S extends Turns>(l: Step<S>, now: S, key: string): boolean {
  if (played(l, now)) return false;
  if (ends(l, now) > 0) return key === END;
  return l.given(now) ? (key === END && l.shut !== true) || l.also?.test(key) === true : l.moves.test(key);
}
/** The sentence for this state, and how it went once it is played. `fought`: the fight has ended, and this was its last state: a step that won it went well, whatever else it asked for. */
export function told<S extends Turns>(l: Step<S>, now: S, fought: Fought | null = null): Pick<Said, "text" | "waits" | "good"> {
  const say = (x: Say<S>): string => (typeof x === "string" ? x : x(now, l.state)), n = ends(l, now);
  if (fought !== null || played(l, now)) { const good = fought === null ? l.good(now, l.state) : fought === "won"; return { text: say(good ? l.answer : (l.wrong ?? l.answer)), waits: null, good }; }
  return n > 0 || l.given(now) ? { text: say(l.then[n] as Say<S>), waits: n === 0 && l.also !== undefined ? "order" : "end", good: null } : { text: say(l.asks), waits: "order", good: null };
}

/** Leads through the steps. `leave` when they are over, or skipped, which can be done at every moment. */
export function lead<S extends Turns>(table: Table<S>, steps: readonly Step<S>[], say: (said: Said) => void, leave: (how: "done" | "skipped") => void): void {
  let run = 0;
  const out = (how: "done" | "skipped") => (): void => { run++; leave(how); };
  const ask = (at: number): void => {
    const l = steps[at] as Step<S>, mine = ++run, last = at + 1 >= steps.length, next = { word: last ? "Done" : "Next", go: last ? out("done") : () => ask(at + 1) };
    const box = (now: S, fought: Fought | null = null): void => {
      const it = told(l, now, fought), good = it.good;
      say({ at, of: steps.length, over: l.over, ...it, ...(l.low === true ? { low: true } : {}), buttons: [...(good === false ? [{ word: "Again", is: "on" as const, go: () => ask(at) }] : []), ...(good === null ? [] : [{ ...next, is: good ? ("on" as const) : ("plain" as const) }]), { word: "Skip", is: "skip", go: out("skipped") }] });
    };
    let newest = l.state, changes = 0;
    // What a turn came to is said once it has been seen.
    const seen = (shown: Promise<void>, fought: Fought | null): void => {
      const n = changes, now = newest;
      void shown.then(() => { if (mine === run && n === changes) box(now, fought); });
    };
    table.begin(l.state, (now, key) => opens(l, now, key), (now, shown) => {
      [newest, changes] = [now, changes + 1];
      if (ends(l, now) === 0 && l.then.length > 0) return box(now);
      seen(shown, null);
    }, (how, shown) => { changes++; seen(shown, how); });
    box(l.state);
  };
  ask(0);
}
