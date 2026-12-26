// The run: from its opening to the last boss. `runOf(book)` gives its rules: newRun, legal, step, ended, observe.
//
// A state is a place (the chart, a fight, a shop, a rest, an event, the pause between acts, the end) and a queue of
// asks (cards or artifacts on offer, a card to pick from the deck). While an ask waits, it is the page; when none
// does, the place is.

import type { Book } from "./book.ts";
import { missing } from "./check.ts";
import { newDice, rolls } from "./dice.ts";
import type { FightAct } from "./fight-door.ts";
import { type Observation, observe } from "./observe.ts";
import { pageOf } from "./pages.ts";
import { artifactsOf } from "./parts/offers.ts";
import type { Act, Difficulty, Game, Place, Refused, RunEvent, RunState, Stepped, StopKind, Tally } from "./types.ts";
import { Work } from "./work.ts";

export type Run<G extends Game = {}> = {
  /** `meets`: cards of the Book's `offers.first` that are among the first ones offered, whatever the dice say. */
  newRun(setup: { readonly seed: number; readonly difficulty: Difficulty; readonly meets?: readonly string[] }): RunState<G>;
  legal(s: RunState<G>): readonly Act<G>[];
  /** One act by its key. The state given is never changed. */
  step(s: RunState<G>, key: string): Stepped<G> | Refused;
  ended(s: RunState<G>): "won" | "lost" | null;
  /** What the player may see. */
  observe(s: RunState<G>): Observation<G>;
};

const none = <K extends string>(kinds: readonly K[]): Record<K, number> => Object.fromEntries(kinds.map((k) => [k, 0])) as Record<K, number>;

const newTally = (book: Book): Tally => ({
  stops: none<StopKind>([...book.map.kinds, "boss"]),
  met: none(Object.keys(book.unknown ?? {})) as Tally["met"],
  won: none(["fight", "hard", "boss"]),
  turns: 0, healthLost: 0, healthMended: 0,
  goldEarned: 0, goldSpent: none(["cards", "artifacts", "odd", "removal", "events"]),
  seen: none(["common", "uncommon", "rare"]), taken: none(["common", "uncommon", "rare"]),
  passed: 0, removed: 0, upgraded: 0, lostTo: null,
});

/** The rules of a run of one game. Throws where the Book speaks of something it does not hold. */
export const runOf = <G extends Game = {}>(book: Book<G>): Run<G> => rulesFor(book as unknown as Book) as unknown as Run<G>;

function rulesFor(book: Book): Run {
  const wrong = missing(book);
  if (wrong.length > 0) throw new Error(`the Book cannot make a run:\n- ${wrong.join("\n- ")}`);
  const { numbers, door } = book;

  const legal = (s: RunState): readonly Act[] => {
    const { rules, at } = pageOf(book, s);
    return rules.legal(book, s, at);
  };

  const step = (s: RunState, key: string): Stepped | Refused => {
    // A fight's step copies only the fight: it is made thousands of times a second by the test players.
    if (s.place.at === "fight" && s.asks.length === 0) {
      const act = key.startsWith("f:") ? door.read(s.place.fight, key.slice(2)) : null;
      return act ? fightStep(s, s.place, act) : { ok: false, why: `"${key}" cannot be done in this fight now` };
    }
    const act = legal(s).find((a) => a.key === key);
    if (!act) return { ok: false, why: `"${key}" cannot be done now` };
    const w = new Work(book, structuredClone(s));
    const { rules, at } = pageOf(book, w.s);
    rules.act(w, act, at);
    return { ok: true, state: stands(w), events: w.log, reveals: rolls(w.s.dice) !== rolls(s.dice) };
  };

  function fightStep(s: RunState, place: Extract<Place, { at: "fight" }>, act: FightAct): Stepped {
    const r = door.step(place.fight, act);
    const events = r.events.map((event): RunEvent => ({ e: "fight", event }));
    const over = door.over(r.state);
    if (over === null) return { ok: true, state: { ...s, place: { ...place, fight: r.state } }, events, reveals: r.reveals };
    const w = new Work(book, structuredClone({ ...s, place: { ...place, fight: null } }));
    w.fightOver(over, door.result(r.state));
    return { ok: true, state: stands(w), events: [...events, ...w.log], reveals: true };
  }

  /** The state a step leaves. A place or an ask that nobody holds is told by the step that leads to it, and not by a state that can no longer be asked. */
  function stands(w: Work): RunState {
    w.settle();
    pageOf(book, w.s);
    return w.s;
  }

  return {
    newRun({ seed, difficulty, meets }) {
      if (numbers.foeHits[difficulty] === undefined) throw new Error(`there is no difficulty "${difficulty}": \`numbers.foeHits\` has ${Object.keys(numbers.foeHits).join(" and ")}`);
      const w = new Work(book, {
        difficulty, dice: newDice(seed), act: 1, chart: { stops: [] }, boss: "", path: [], place: { at: "chart" }, asks: [],
        health: numbers.health, healthMax: numbers.health, ...(book.gold ? { gold: book.gold.start } : {}),
        deck: book.starter.map((id, i) => ({ uid: `c${i + 1}`, id, level: 0 })), artifacts: [],
        rare: book.offers?.rare.start ?? 0, removals: 0, begins: [], promises: [], left: [], chosen: [], own: book.own?.() ?? null,
        shown: { events: [], artifacts: [], groups: [] }, nextUid: book.starter.length + 1, tally: newTally(book), ...(meets ? { meets } : {}),
      });
      w.beginAct(1);
      w.offer({ from: "opening", gold: 0, mended: 0, gained: null, cards: null, artifacts: artifactsOf(book, w.s, "opening", book.prizes?.opening ?? 0) });
      book.begin?.(w);
      return stands(w);
    },
    legal,
    step,
    ended: (s) => (s.place.at === "end" ? (s.place.won ? "won" : "lost") : null),
    observe: (s) => observe(book, s, legal(s)),
  };
}
