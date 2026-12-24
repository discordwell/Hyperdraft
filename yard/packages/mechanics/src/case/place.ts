// Placing symbols (rules 27, 28, 31, 33, 35, 38, 42, 183). Unit: case track (U3).
//
// Rule 27 is implemented by search, not by a greedy pass. The open beat's
// steps (rule 183) each take any part of the pool they accept, up to what each
// still needs; when every step of the beat fills, the rest moves on to the next
// beat (rule 33) and is placed there the same way. When the open beat has no
// step left that takes symbols (only a Defeat is left), the steps of later
// beats hold what it leaves, as many as they still need, and that counts as
// progress on them; otherwise what no step takes is lost (rule 28, rulings 10
// and 16). The plan that finishes the most
// steps wins, then the one that leaves the most progress on the steps left
// open, then the one that puts more on the leftmost step where two plans
// differ, then the one that uses fewer wilds. What you put on a step with your
// own hand goes there before any of that, and next the step you marked takes as
// many as it can. A spend holds about ten symbols
// and a beat a step or two, and each beat's best plan for a given rest of the
// pool is worked out once, so the search is small. The pool is a multiset, so
// the order of the cards never matters.

import type { BeatState, CaseProgress, OptionalState, StepDef, StepKey, Sym, SymbolsGoal } from "@yard/core";
import { SYMBOLS } from "@yard/core";

/** What a spend puts on the case: real symbols (wilds from cards already removed) and wilds. */
export type Pool = { readonly symbols: readonly Sym[]; readonly wilds: number };

/** Where symbols go: the steps left to right, and the optional step, first if marked and otherwise with what the case has no use for. */
export type Allocation = {
  readonly optional: number;
  readonly steps: readonly { readonly key: StepKey; readonly n: number }[];
  /** Rule 28: symbols no open step takes that later steps hold. */
  readonly held: number;
  /** Rule 28: symbols neither the case nor the optional step can use. */
  readonly lost: number;
};

/** The symbols one placement uses. */
export type Take = { readonly symbols: readonly Sym[]; readonly wilds: number };

/**
 * What you put on a step with your own hand: these very symbols of the pool go there, as many of them as it still takes.
 * Regression (a player, 2026-12-24): it said how many and not which. With a lens on Roy's step already, the lips dropped
 * there were counted as granted by that lens and laid on Ray's, so the step refused the card.
 */
export type Wish = { readonly key: StepKey; readonly take: Take; /** Wilds the cards put there make between them (a Hunch, the Floor), which go with them. */ readonly made: number };
const NO_WISH: readonly Wish[] = [];

/** An Allocation that also says which symbols go where, so a caller can apply one step and re-plan with the exact rest. */
export type PlacementPlan = {
  readonly optional: Take;
  /**
   * Only steps that take at least one symbol, in the case's order (beat after
   * beat, left to right). A step that fills at once (rule 35) passes the
   * symbols on without an entry.
   */
  readonly steps: readonly { readonly key: StepKey; readonly take: Take }[];
  /** Rule 28: on a placement that holds (holdsNow), what no open step takes and the steps of later beats still need, held for when the next beat opens. */
  readonly held: Take;
  readonly lost: number;
};

/**
 * Rule 27, as a pure function: the allocation that finishes the most steps,
 * then leaves the most progress on the steps that end up open, ties going to
 * the leftmost step. Order of cards never matters. Only the open beat's steps
 * take progress (31, 183); when its last step fills the rest moves on to the
 * next beat (33), where a step that does not take symbols takes none unless it
 * fills at once (a Defeat already true, `defeatDoneKeys` lists those, 35).
 * The step marked `first` takes what it can before any other, the optional one
 * too (42); not marked, that one takes what the case has no use for, never one
 * it could use.
 */
export function planPlacement(progress: CaseProgress, pool: Pool, first: StepKey | null, defeatDoneKeys: readonly StepKey[]): Allocation {
  const plan = planPlacementDetail(progress, pool, first, defeatDoneKeys);
  return {
    optional: takeSize(plan.optional),
    steps: plan.steps.map((s) => ({ key: s.key, n: takeSize(s.take) })),
    held: takeSize(plan.held),
    lost: plan.lost,
  };
}

/**
 * planPlacement with the symbols of each placement. Ties go to the plan that uses fewer wilds, so wilds stay for a
 * re-plan. `hold` is whether the placement holds (ruling 16), read by holdsNow as it starts; a caller that plans again
 * part way through a placement passes the value it started with. `wishes` and then `first` come before the rest of rule 27's order.
 */
export function planPlacementDetail(progress: CaseProgress, pool: Pool, first: StepKey | null, defeatDoneKeys: readonly StepKey[], hold = holdsNow(progress, defeatDoneKeys), wishes = NO_WISH): PlacementPlan {
  const bag = bagOf(pool);
  const key = planKey(progress, bag, first, defeatDoneKeys, hold, wishes);
  const h = hashKey(key);
  const bucket = plans.get(h);
  if (bucket !== undefined) for (const e of bucket) if (sameKey(e.key, key)) return e.plan;
  const plan = searchPlacement(progress, bag, first, defeatDoneKeys, hold, wishes);
  if (plans.size >= PLAN_CACHE || ids.size >= PLAN_CACHE) {
    plans.clear();
    ids.clear();
    return plan;
  }
  const entry = { key: [...key], plan };
  if (bucket === undefined) plans.set(h, [entry]);
  else bucket.push(entry);
  return plan;
}

/**
 * Plans already searched (loops-game, 2026-12-05), by everything a plan reads (planKey). A search bot ends the same
 * turn on the same case hundreds of thousands of times a run with a few thousand distinct pools and cases, and a plan
 * is a pure function of these, so each is searched once. Plans are read-only, so callers share them. Keyed by a hash
 * of the key's numbers, each entry holding the whole key, so two keys that hash alike are told apart.
 */
const plans = new Map<number, { readonly key: readonly number[]; readonly plan: PlacementPlan }[]>();
const PLAN_CACHE = 100_000;
/** A number for each step key and symbol goal a key has named (goals by identity: content's objects, shared by every copy of a state). */
const ids = new Map<StepKey | SymbolsGoal, number>();
/** The key being built, reused. */
const scratch: number[] = [];

function idOf(x: StepKey | SymbolsGoal): number {
  let n = ids.get(x);
  if (n === undefined) {
    n = ids.size + 1;
    ids.set(x, n);
  }
  return n;
}

/** Everything planPlacementDetail reads, as numbers: the step that goes first and whether the placement holds; the Defeat ways already true; the pool; each beat's steps (key, filled, symbols placed, symbol goal); the optional step; the wishes. */
function planKey(progress: CaseProgress, bag: Bag, first: StepKey | null, defeatDoneKeys: readonly StepKey[], hold: boolean, wishes: readonly Wish[]): number[] {
  const k = scratch;
  k.length = 0;
  k.push(first === null ? 0 : idOf(first), hold ? 1 : 0, defeatDoneKeys.length);
  for (const d of defeatDoneKeys) k.push(idOf(d));
  k.push(bag.wilds, ...bag.counts, progress.beats.length);
  for (const b of progress.beats) {
    k.push(b.any === true ? -b.steps.length : b.steps.length, b.nextTurn === true ? 1 : 0);
    for (const st of b.steps) {
      const goal = symbolGoalOf(st.def);
      k.push(idOf(st.key), st.filled ? 1 : 0, st.placed, goal === null ? 0 : idOf(goal));
    }
  }
  const o = progress.optional;
  if (o === null) k.push(-1);
  else k.push(o.filled ? 1 : 0, o.placed, idOf(o.def.key), idOf(o.def.goal), o.def.asked === true ? 1 : 0);
  for (const w of wishes) {
    const { counts, wilds } = bagOf(w.take);
    k.push(idOf(w.key), wilds, w.made, ...counts);
  }
  return k;
}

function hashKey(k: readonly number[]): number {
  let h = 0x811c9dc5;
  for (const x of k) {
    h ^= x;
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function sameKey(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

function searchPlacement(progress: CaseProgress, bag: Bag, first: StepKey | null, defeatDoneKeys: readonly StepKey[], hold: boolean, wishes: readonly Wish[]): PlacementPlan {
  const total = bagSize(bag);
  const said: Said = { wishes, first };
  const search = new BeatSearch(progress.beats, new Set(defeatDoneKeys), hold, said);
  const open = progress.beats.findIndex((b) => b.steps.some((s) => !s.filled));
  // One that waits for the next turn takes nothing in this one (content BeatDef `nextTurn`).
  const start = progress.beats[open]?.nextTurn === true ? -1 : open;
  let best: Laid | null = null;
  for (const optional of optionalTakes(progress.optional, bag, said)) {
    const walk = start === -1 ? NO_WALK : search.from(start, minus(bag, optional));
    const laid: Laid = { optional: progress.optional === null ? null : { key: progress.optional.def.key, take: optional }, walk };
    if (best === null || better(laid, best, said)) best = laid;
  }
  const walk = best?.walk ?? NO_WALK;
  const optional = best?.optional?.take ?? EMPTY_TAKE;
  const steps = walk.steps.map((s) => ({ key: s.key, take: s.take }));
  const placed = takeSize(optional) + steps.reduce((n, s) => n + takeSize(s.take), 0);
  return { optional, steps, held: walk.held, lost: total - placed - takeSize(walk.held) };
}

/**
 * The ways to put some of the pool on the optional step, the most first. Marked first, it takes as many as it can, which
 * ones chosen for the case's sake (rule 42). Otherwise the case goes first, and of its equal plans the one that leaves this
 * step the most is taken. One that takes symbols only when asked takes, of a card put on it by hand, that card's.
 */
function optionalTakes(o: OptionalState | null, bag: Bag, { wishes, first }: Said): readonly Take[] {
  if (o === null || o.filled) return NOTHING;
  const { goal, key } = o.def;
  const left = Math.max(0, goal.count - o.placed);
  if (first === key) return wishes.length === 0 ? takesOf(bag, goal, left) : upTo(bag, goal, left);
  if (o.def.asked !== true) return upTo(bag, goal, left);
  const wish = wishes.find((w) => w.key === key);
  return wish === undefined ? NOTHING : upTo(bagOf(shared(expandBag(bag), withMade(wish))), goal, left);
}

/**
 * Rule 28 (ruling 10, 2026-12-04: "symbols that no open step takes are held and
 * placed when the next beat opens"): of `pool`, the most that the unfilled
 * steps after the open beat can still take, each up to what it needs, in any
 * order; real symbols before wilds. A step whose Defeat way is already true
 * (`defeatDoneKeys`) fills at once as its beat opens and holds none. With no
 * open beat, or none after it, nothing is held. Callers hold only when
 * holdsNow says so (ruling 16).
 */
export function holdable(progress: CaseProgress, pool: Pool, defeatDoneKeys: readonly StepKey[]): Take {
  const open = progress.beats.findIndex((b) => b.steps.some((s) => !s.filled));
  if (open === -1) return EMPTY_TAKE;
  return holdFrom(progress.beats, open + 1, bagOf(pool), new Set(defeatDoneKeys));
}

/**
 * Rule 28 as narrowed by ruling 16 (2026-12-04: "symbols are held only on a
 * turn when no open step takes any symbol at all (the open beat has only its
 * Defeat left). On any other turn a symbol no open step takes is lost"): true
 * when the open beat, read as a placement starts, has an unfilled step and none
 * of its unfilled steps takes symbols. A step that fills at once (a Defeat
 * already true, a symbol goal already met) is passed over, and so is a beat of
 * only such steps, as rule 33 passes it. A step with two ways whose symbol way
 * is still short takes symbols. With no open beat nothing is held.
 */
export function holdsNow(progress: CaseProgress, defeatDoneKeys: readonly StepKey[]): boolean {
  const done = new Set(defeatDoneKeys);
  for (const b of progress.beats) {
    if (b.any === true && b.steps.some((s) => s.filled || done.has(s.key))) continue;
    const waiting = b.steps.filter((s) => {
      if (s.filled || done.has(s.key)) return false;
      const goal = symbolGoalOf(s.def);
      return goal === null || goal.count - s.placed > 0;
    });
    if (waiting.length === 0) continue;
    if (b.nextTurn === true) return false;
    return waiting.every((s) => symbolGoalOf(s.def) === null);
  }
  return false;
}

/** Rule 42: what the optional step takes of symbols the case has no use for, as many as it needs and its wilds last. */
export function spareTake(progress: CaseProgress, waste: Pool): Take {
  return optionalTakes(progress.optional, bagOf(waste), UNSAID)[0]!;
}

/** The symbol goal of a step, or null (rule 37: at most one way takes symbols). */
export function symbolGoalOf(def: StepDef): SymbolsGoal | null {
  for (const goal of def.goals) if (goal.goal === "symbols") return goal;
  return null;
}

export function takeSize(t: Take): number {
  return t.symbols.length + t.wilds;
}

// ---------------------------------------------------------------------------

/** Counts per symbol in rule 1 order, plus wilds. */
type Bag = { readonly counts: readonly number[]; readonly wilds: number };
/** A placement on the step at `at`, its place in the case's order. */
type Placement = { readonly key: StepKey; readonly at: number; readonly take: Take };
/** A plan from the open beat on: steps it finishes, progress left on the steps it leaves open (held symbols included), its placements in the case's order, and what it holds. */
type Walk = { readonly filled: number; readonly progress: number; readonly steps: readonly Placement[]; readonly held: Take };

const EMPTY_TAKE: Take = { symbols: [], wilds: 0 };
const NOTHING: readonly Take[] = [EMPTY_TAKE];

/** What you have said of where symbols are to go: on which step you put which, and the one you marked to go first. */
type Said = { readonly wishes: readonly Wish[]; readonly first: StepKey | null };
const UNSAID: Said = { wishes: NO_WISH, first: null };

/** Where a whole pool goes: what of it the optional step gets, and the rest from the open beat on. */
type Laid = { readonly optional: { readonly key: StepKey; readonly take: Take } | null; readonly walk: Walk };
const NO_WALK: Walk = { filled: 0, progress: 0, steps: [], held: EMPTY_TAKE };

function bagOf(pool: Pool): Bag {
  const counts = SYMBOLS.map(() => 0);
  for (const x of pool.symbols) counts[SYMBOLS.indexOf(x)]!++;
  return { counts, wilds: pool.wilds };
}

function bagSize(b: Bag): number {
  return b.counts.reduce((a, n) => a + n, 0) + b.wilds;
}

function minus(b: Bag, t: Take): Bag {
  const counts = b.counts.map((n, i) => n - t.symbols.filter((s) => s === SYMBOLS[i]).length);
  return { counts, wilds: b.wilds - t.wilds };
}

/** What two takes have in common, symbol by symbol and wild by wild. */
export function shared(a: Take, b: Take): Take {
  const rest = [...b.symbols];
  const symbols = a.symbols.filter((s) => {
    const i = rest.indexOf(s);
    if (i !== -1) rest.splice(i, 1);
    return i !== -1;
  });
  return { symbols, wilds: Math.min(a.wilds, b.wilds) };
}

/** All a wish asks for: the cards' own symbols, and the wilds they make. */
export const withMade = (w: Wish): Take => ({ symbols: w.take.symbols, wilds: w.take.wilds + w.made });

/** What lies on this step by a plan. */
const takeAt = ({ optional, walk }: Laid, key: StepKey): Take => (optional?.key === key ? optional.take : (walk.steps.find((s) => s.key === key)?.take ?? EMPTY_TAKE));

/** How much of what you put on steps yourself a plan has there. */
const granted = (l: Laid, wishes: readonly Wish[]): number => wishes.reduce((sum, w) => sum + takeSize(shared(takeAt(l, w.key), withMade(w))), 0);

/** Rule 27's order: what you put somewhere yourself, then more on the step you marked, then more steps finished, then more progress on the steps left open, then more on the leftmost step where the two differ. */
function better(a: Laid, b: Laid, { wishes, first }: Said): boolean {
  if (wishes.length > 0) {
    const d = granted(a, wishes) - granted(b, wishes);
    if (d !== 0) return d > 0;
  }
  if (first !== null) {
    const d = takeSize(takeAt(a, first)) - takeSize(takeAt(b, first));
    if (d !== 0) return d > 0;
  }
  if (a.walk.filled !== b.walk.filled) return a.walk.filled > b.walk.filled;
  if (a.walk.progress !== b.walk.progress) return a.walk.progress > b.walk.progress;
  return leftmost(a.walk.steps, b.walk.steps) > 0;
}

/** Positive when `a` puts more on the leftmost step where the two plans differ, negative when `b` does, 0 when they place alike. */
function leftmost(a: readonly Placement[], b: readonly Placement[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i];
    const y = b[i];
    if (x === undefined || y === undefined) return x === undefined ? (y === undefined ? 0 : -1) : 1;
    if (x.at !== y.at) return x.at < y.at ? 1 : -1;
    const d = takeSize(x.take) - takeSize(y.take);
    if (d !== 0) return d;
  }
  return 0;
}

/** The best plan from a beat on for each rest of the pool, each worked out once (rules 31, 33, 35, 183). */
class BeatSearch {
  private readonly memo = new Map<string, Walk>();
  /** Each beat's first step's place in the case's order. */
  private readonly offsets: number[] = [];
  private readonly beats: readonly BeatState[];
  private readonly done: ReadonlySet<StepKey>;
  /** Ruling 16: whether this placement holds what the open beat leaves (holdsNow). */
  private readonly hold: boolean;
  private readonly said: Said;

  constructor(beats: readonly BeatState[], done: ReadonlySet<StepKey>, hold: boolean, said: Said) {
    this.said = said;
    this.beats = beats;
    this.done = done;
    this.hold = hold;
    let at = 0;
    for (const b of beats) {
      this.offsets.push(at);
      at += b.steps.length;
    }
  }

  /** The best plan with beat `bi` open and `bag` to place. */
  from(bi: number, bag: Bag): Walk {
    const beat = this.beats[bi];
    if (beat === undefined) return NO_WALK;
    const memoKey = `${bi}:${bag.counts.join(",")}:${bag.wilds}`;
    const known = this.memo.get(memoKey);
    if (known !== undefined) return known;
    const open = beat.steps.flatMap((s, j) => {
      if (s.filled) return [];
      const goal = symbolGoalOf(s.def);
      // Fills at once when its beat is open (rules 35, 37): a Defeat already true, or a symbol goal already complete.
      const atOnce = this.done.has(s.key) || (goal !== null && goal.count - s.placed <= 0);
      // Takes symbols only while it has a symbol way still short; a Defeat step not yet true takes none and holds the beat open (rule 33).
      const takes = atOnce || goal === null ? null : { goal, left: goal.count - s.placed };
      return [{ key: s.key, at: this.offsets[bi]! + j, placed: s.placed, atOnce, takes }];
    });
    let best: Walk | null = null;
    const chosen: (Take | null)[] = [];
    const visit = (j: number, rest: Bag): void => {
      const o = open[j];
      if (o === undefined) {
        const walk = this.close(bi, open, chosen, rest);
        if (best === null || better({ optional: null, walk }, { optional: null, walk: best }, this.said)) best = walk;
        return;
      }
      if (o.takes === null) {
        chosen[j] = null;
        visit(j + 1, rest);
        return;
      }
      for (const t of upTo(rest, o.takes.goal, o.takes.left)) {
        chosen[j] = t;
        visit(j + 1, minus(rest, t));
      }
    };
    visit(0, bag);
    const walk = best ?? NO_WALK;
    this.memo.set(memoKey, walk);
    return walk;
  }

  /** One way to place on the open beat: when every step fills, the rest moves on to the next beat (rule 33); otherwise the beat stays open. */
  private close(bi: number, open: readonly { key: StepKey; at: number; placed: number; atOnce: boolean; takes: { left: number } | null }[], chosen: readonly (Take | null)[], rest: Bag): Walk {
    let filled = 0;
    let progress = 0;
    let complete = true;
    const steps: Placement[] = [];
    open.forEach((o, j) => {
      const t = chosen[j] ?? null;
      const n = t === null ? 0 : takeSize(t);
      if (t !== null && n > 0) steps.push({ key: o.key, at: o.at, take: t });
      if (o.atOnce || (o.takes !== null && n >= o.takes.left)) filled++;
      else {
        complete = false;
        progress += o.placed + n;
      }
    });
    if (this.beats[bi]!.any === true) {
      // Any one is enough: one that fills closes the beat, and otherwise what counts is how near the nearest of them is.
      complete = filled > 0;
      progress += 100 * Math.max(...open.map((o, j) => (o.takes === null ? 0 : 50 - o.takes.left + takeSize(chosen[j] ?? EMPTY_TAKE))));
    }
    if (!complete) {
      // Rule 28: what this beat leaves, the later beats hold, as progress on them, on a placement that holds (ruling 16).
      const held = this.hold ? holdFrom(this.beats, bi + 1, rest, this.done) : EMPTY_TAKE;
      return { filled, progress: progress + takeSize(held), steps, held };
    }
    const next = this.beats[bi + 1]?.nextTurn === true ? NO_WALK : this.from(bi + 1, rest);
    return { filled: filled + next.filled, progress: next.progress, steps: [...steps, ...next.steps], held: next.held };
  }
}

/**
 * The most of `bag` the unfilled symbol steps of beats `from` on can still
 * take, each up to what it needs (a max flow from the symbols to the steps):
 * real symbols first, in rule 1's order, then wilds.
 */
function holdFrom(beats: readonly BeatState[], from: number, bag: Bag, done: ReadonlySet<StepKey>): Take {
  const room: { accepts: readonly boolean[]; left: number }[] = [];
  for (const b of beats.slice(from)) {
    // Nothing waits for a beat that opens as a turn starts, nor past it.
    if (b.nextTurn === true) break;
    for (const s of b.steps) {
      if (s.filled || done.has(s.key)) continue;
      const goal = symbolGoalOf(s.def);
      if (goal === null || goal.count - s.placed <= 0) continue;
      room.push({ accepts: SYMBOLS.map((x) => goal.accepts.includes(x)), left: goal.count - s.placed });
    }
  }
  if (room.length === 0) return EMPTY_TAKE;
  // Units of the bag, real symbols in rule 1's order then wilds; each is matched to a step with room, moving earlier units along a path when needed.
  const units: number[] = [];
  bag.counts.forEach((n, i) => {
    for (let k = 0; k < n; k++) units.push(i);
  });
  for (let k = 0; k < bag.wilds; k++) units.push(-1);
  const fits = (u: number, r: number) => u === -1 || room[r]!.accepts[u]!;
  const at: number[][] = room.map(() => []);
  const place = (u: number, seen: Set<number>): boolean => {
    for (let r = 0; r < room.length; r++) {
      if (!fits(units[u]!, r) || seen.has(r)) continue;
      seen.add(r);
      if (at[r]!.length < room[r]!.left) {
        at[r]!.push(u);
        return true;
      }
      for (let j = 0; j < at[r]!.length; j++) {
        const other = at[r]![j]!;
        at[r]!.splice(j, 1);
        if (place(other, seen)) {
          at[r]!.push(u);
          return true;
        }
        at[r]!.splice(j, 0, other);
      }
    }
    return false;
  };
  const kept: number[] = [];
  units.forEach((_, u) => {
    if (place(u, new Set())) kept.push(u);
  });
  const counts = SYMBOLS.map((_, i) => kept.filter((u) => units[u] === i).length);
  return { symbols: expand(counts), wilds: kept.filter((u) => units[u] === -1).length };
}

/**
 * Every way to put symbols on a goal that still needs `left`, from the most
 * it can take down to none: the most first, and at each size the fewest wilds
 * first, then the earliest symbols of rule 1's order.
 */
function upTo(bag: Bag, goal: SymbolsGoal, left: number): Take[] {
  const accepted = SYMBOLS.map((s, i) => (goal.accepts.includes(s) ? (bag.counts[i] ?? 0) : 0));
  const real = accepted.reduce((a, n) => a + n, 0);
  const out: Take[] = [];
  for (let size = Math.min(left, real + bag.wilds); size >= 0; size--) {
    for (let w = Math.max(0, size - real); w <= Math.min(bag.wilds, size); w++) {
      for (const counts of compositions(accepted, 0, size - w)) out.push({ symbols: expand(counts), wilds: w });
    }
  }
  return out;
}

/**
 * The ways to put symbols on the optional step (rule 42), which takes as many
 * as it can: if the bag can cover it, every way to take exactly `left` (fewest
 * wilds first, then the earliest symbols of rule 1's order); otherwise the one
 * way that takes everything it accepts.
 */
function takesOf(bag: Bag, goal: SymbolsGoal, left: number): Take[] {
  const accepted = SYMBOLS.map((s, i) => (goal.accepts.includes(s) ? (bag.counts[i] ?? 0) : 0));
  const real = accepted.reduce((a, n) => a + n, 0);
  if (real + bag.wilds < left) {
    return [{ symbols: expand(accepted), wilds: bag.wilds }];
  }
  const out: Take[] = [];
  for (let w = Math.max(0, left - real); w <= Math.min(bag.wilds, left); w++) {
    for (const counts of compositions(accepted, 0, left - w)) out.push({ symbols: expand(counts), wilds: w });
  }
  return out;
}

/** Every vector `c` with 0 <= c[j] <= limit[j] for j >= from, summing to `sum`; earliest symbols taken greedily first. */
function compositions(limit: readonly number[], from: number, sum: number): number[][] {
  if (from === limit.length) return sum === 0 ? [limit.map(() => 0)] : [];
  const out: number[][] = [];
  const cap = Math.min(limit[from] ?? 0, sum);
  for (let k = cap; k >= 0; k--) {
    for (const rest of compositions(limit, from + 1, sum - k)) {
      rest[from] = k;
      out.push(rest);
    }
  }
  return out;
}

const expandBag = (bag: Bag): Take => ({ symbols: expand(bag.counts), wilds: bag.wilds });

function expand(counts: readonly number[]): Sym[] {
  const out: Sym[] = [];
  SYMBOLS.forEach((s, i) => {
    for (let k = 0; k < (counts[i] ?? 0); k++) out.push(s);
  });
  return out;
}
