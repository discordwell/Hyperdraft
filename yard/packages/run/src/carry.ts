// A run that outlives its build. A game is built many times a day while somebody is in the middle of a run: `printOf` says
// that what the run was saved under is no longer what stands here, and `carried` takes it over or refuses it whole.

import type { Book } from "./book.ts";
import { strays } from "./check.ts";
import type { Run } from "./run.ts";
import type { Game, RunState } from "./types.ts";
import { Work } from "./work.ts";

type Fields = Readonly<Record<string, unknown>>;
const isFields = (x: unknown): x is Fields => typeof x === "object" && x !== null && !Array.isArray(x);

/** The state, its fight at its first turn. */
function begun(book: Book, s: RunState): RunState {
  const w = new Work(book, structuredClone(s.place.at === "fight" ? { ...s, place: { ...s.place, fight: null } } : s));
  w.settle();
  return w.s;
}

/**
 * What a saved run depends on, as a short print: an engine's `contentHash`. It is made of the Book, `more` (what the fight
 * reads that no Book holds, its foes), and a run and a fight as they begin, for the form of the fight's own state and
 * the map's rules stand in no Book either.
 */
export function printOf<G extends Game>(book: Book<G>, run: Run<G>, ...more: readonly unknown[]): string {
  const b = book as unknown as Book;
  const s = run.newRun({ seed: 1, difficulty: "hard" }) as unknown as RunState;
  const [group] = Object.entries(b.groups);
  const first = group === undefined ? s : begun(b, { ...s, act: group[1].act, asks: [], place: { at: "fight", rank: group[1].rank, group: group[0], then: [], fight: null } });
  let h = 0x811c9dc5;
  for (const c of JSON.stringify([book, first, more])) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, "0");
}

/**
 * Whether `was` can be read as `now` is: every field is there, and of its kind. What is null in one of them may be anything in the other. `listed`: it stands in a list, and what
 * it holds in turn may have one of several forms (what somebody means to do), so that is not looked into: a fight began again because nobody in a new one meant to jump.
 */
function fits(now: unknown, was: unknown, listed = false): boolean {
  if (now === null || was === null) return true;
  if (Array.isArray(now)) return Array.isArray(was) && (now.length === 0 || was.every((x) => now.some((y) => fits(y, x, true))));
  if (isFields(now)) return isFields(was) && Object.entries(now).every(([k, v]) => k in was && (listed && isFields(v) ? was[k] === null || isFields(was[k]) : fits(v, was[k])));
  return typeof now === typeof was;
}

/** `was`, and what it lacks of `now`. */
const filled = <T>(now: T, was: T): T => (isFields(now) && isFields(was) ? { ...was, ...Object.fromEntries(Object.entries(now).map(([k, v]) => [k, k in was ? filled(v, was[k]) : v])) } : was);

/** Whether the Book still holds everything the state names. */
function known(book: Book, s: RunState): boolean {
  const shelf = s.place.at === "shop" ? s.place.shelf : null;
  const offers = s.asks.flatMap((a) => (a.ask === "offer" ? [a] : []));
  const cards = [...s.deck, ...s.left, ...(shelf?.cards ?? []), ...offers.flatMap((a) => a.cards ?? [])];
  const artifacts = [...s.artifacts, ...(shelf?.artifacts ?? [])].map((x) => x.id).concat(offers.flatMap((a) => a.artifacts ?? []));
  const events = [...s.promises.map((x) => x.id), ...(s.place.at === "event" ? [s.place.id] : [])];
  const groups = [...(s.boss === "" ? [] : [s.boss]), ...(s.place.at === "fight" ? [s.place.group] : [])];
  return s.act <= book.numbers.acts
    && cards.every(({ id, level }) => level <= (book.cards[id]?.up.length ?? -1))
    && artifacts.every((id) => book.artifacts?.[id] !== undefined)
    && (shelf?.odd ?? []).every(({ id }) => book.shop?.odd?.[id] !== undefined)
    && events.every((id) => book.events?.[id] !== undefined)
    && groups.every((id) => book.groups[id] !== undefined)
    && strays(book, s.chart, s.act).length === 0;
}

/** Whether its page can be shown and everything it offers can be done. */
function plays(run: Run, s: RunState): boolean {
  try {
    run.observe(s);
    return run.legal(s).every((a) => run.step(s, a.key).ok);
  } catch {
    return false;
  }
}

/**
 * A run that another build saved, as this one's, or null where it cannot go on: an engine's `migrateSave`. It keeps its
 * chart, its deck and its health. A fight whose own state has another form now, or cannot be played on, begins again at its
 * first turn. A run that holds a card, an artifact or a foe group that is gone is refused.
 */
export function carried<G extends Game>(book: Book<G>, run: Run<G>, saved: unknown): RunState<G> | null {
  const [b, r, was] = [book as unknown as Book, run as unknown as Run, saved as RunState];
  const now = r.newRun({ seed: 1, difficulty: "hard" });
  const s: RunState = { ...was, own: filled(now.own, was.own), tally: filled(now.tally, was.tally) };
  const as = (x: RunState): RunState<G> | null => (plays(r, x) ? (x as unknown as RunState<G>) : null);
  if (!known(b, s) || !fits(now.own, s.own)) return null;
  if (s.place.at !== "fight" || s.place.fight === null) return as(s);
  const anew = begun(b, s);
  return (fits((anew.place as typeof s.place).fight, s.place.fight) ? as(s) : null) ?? as(anew);
}
