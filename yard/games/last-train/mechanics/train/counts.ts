// Every count the train keeps on a fight's screen (unit `value`; synthesis 12.4, LN172, LN174, LN177, LN286), each a
// core `CountDef` with its sentence and its claims, which the probes stage reads in play (`content.counts-explained`,
// `content.count-twice`). The claims are this stage's reading of the rules; T4 reads each by play (`pnpm sim:counts`)
// and corrects a claim play does not show.
//
// | id | name | on | mechanic | says | raisedBy | loweredBy | does |
// |---|---|---|---|---|---|---|---|
// | heat | Heat | fight | the boiler | "Coal in the boiler: my shovels put it in, my hammers burn it." | card, turn | card, turn | hurts at turn-start and card; costs at turn-end |
// | drag | Drag | fight | the train | "How many cars at the back won't fire until I open her up." | turn | turn | keeps at turn-start; count |
// | free | free flatcars | fight | the train | "Room on the train. Every Pick-up brings a flatcar." | turn, card | turn | hurts and count at turn-end |
// | repeats | repeats this turn | fight | the train | "How many times my cars went round again." | turn, card | turn | hurts at turn-end and card |
// | drawn | cards drawn past the hand | fight | (none) | "The extra cards my train got me this turn." | turn, card | turn | hurts and hand at turn-start |
// | hook | cards on the hook | foe | the train | "The cars the Hangman's hook took: each one makes his engine hit harder." | foes | turn, card | costs at foes |
// | built | models built | foe | the train | "How many models the Town has built: each one is bigger than the last." | foes | (none) | costs at foes |
// | hardest | the hardest car's damage last run | fight | the train | "What my hardest-hitting car did last run: the Devil reaches for that one." | turn | turn | spurs at foes |
//
// Each `read` and `set` reads and writes the train's state only (`hook` and `built` on the foe that holds them: the hook
// car and the Town); `set` to 0 is "taken away" for the reading of what a count does.
//
// As built (unit `value`): core's `CountSource` is a card or the turn, so "foes" above is the turn (the foes' turn is
// the turn's). Each `set` leaves a state the rules reach, as a card or a rule would make it: free flatcars taken away
// are the free ones at the back, the cars behind them moving up in order (every record keyed by a flatcar with them);
// cards drawn past the hand move this turn's drawn cards with them (a draw raises both);
// the hook's cards are hooked from the rear car by the enemy word `hook:rear` and dropped to the discard pile with the
// engine's Strength, as its car's fall drops them; the hardest car's damage moves the car that dealt the most. The
// hardest car's damage is read only while the Devil stands, the one foe that reads it (as beast's big noise is read only
// in a deck that reads it): elsewhere the screen keeps no count that does nothing (LN174).
//
// The claims are the ones play shows: each is read in a fight of the probe pack (test/counts.test.ts), and in whole runs
// by the reading `content.counts-explained` uses (sim counts.ts `readCounts`, greedy and the first-time player on 8 dev
// seeds, again with the heat, works and dining cards in the deck; T4 r1, unit `value`). Where the table above is not
// what play shows, the claim below is corrected, each with its reason. A move is read at the gate where the two copies
// of the fight first part (sim counts.ts `gateOf`): a hook taken away drops its cards into the discard pile, so its
// copies part at the turn's end; a model built smaller arrives otherwise, so its copies part in the foes' turn.
//
// This file does not import index.ts: index.ts reads `TRAIN_COUNTS` as it loads, so a cycle through it would read the
// list before this file has run. The context the hook's `set` needs is port.ts `ctxOf`, as every member's is.

import type { CountDef, EncSim, EnemyUid } from "../../../../packages/core/src/index.ts";
import type { FoeRole, TrainState } from "../types.ts";
import { at, countOf } from "../types.ts";
import { enemyOpApply } from "./foes.ts";
import { ctxOf, portOf } from "./port.ts";

/** The core mechanics the train's counts belong to, by the names its counts give them (12.4). */
export const CORE_MECHANICS = ["the boiler", "the train"] as const;

/** The ids of the counts the train declares, in the order 12.4 and LN286 list them. */
export const TRAIN_COUNT_IDS = ["heat", "drag", "free", "repeats", "drawn", "hook", "built", "hardest"] as const;
export type TrainCountId = (typeof TRAIN_COUNT_IDS)[number];

const whole = (n: number): number => Math.max(0, Math.round(n));

/** The coupled flatcars, front first. */
const coupled = (s: TrainState): number[] =>
  Object.keys(s.cars)
    .map(Number)
    .filter((f) => s.cars[at(f)] !== undefined)
    .sort((a, b) => a - b);

/** The train's free flatcars: none coupled on it, and none laid on it this turn. */
export const freeFlatcars = (s: TrainState): number => Math.max(0, s.flatcars - coupled(s).length - s.laid.length);

/** A record keyed by flatcar, renumbered (a flatcar mapped to null leaves it). */
function renumbered<T>(r: Record<string, T>, to: (f: number) => number | null): Record<string, T> {
  const out: Record<string, T> = {};
  for (const [k, v] of Object.entries(r)) {
    const n = to(Number(k));
    if (n !== null) out[at(n)] = v;
  }
  return out;
}

/**
 * Free flatcars set to n: more are added behind the last, as a Pick-up adds them; fewer takes the free ones from the back
 * first, each car behind a flatcar taken moving up one, in order, with everything keyed by its flatcar (what is kept by a
 * car's card stays with it).
 */
export function setFree(s: TrainState, n: number): void {
  const want = whole(n);
  const free = freeFlatcars(s);
  if (want >= free) {
    s.flatcars += want - free;
    return;
  }
  const laid = new Set(s.laid.map((l) => l.flatcar));
  const taken = new Set<number>();
  for (let f = s.flatcars; f >= 1 && taken.size < free - want; f--) if (s.cars[at(f)] === undefined && !laid.has(f)) taken.add(f);
  const to = (f: number): number | null => (taken.has(f) ? null : f - [...taken].filter((x) => x < f).length);
  s.cars = renumbered(s.cars, to);
  s.holds = renumbered(s.holds, to);
  s.boarders = renumbered(s.boarders, to);
  s.laid = s.laid.map((l) => ({ ...l, flatcar: to(l.flatcar)! }));
  s.flatcars -= taken.size;
}

/** The foe on the board with this part (the hook car, the Town), standing. */
const foeWith = (es: EncSim, role: FoeRole): EnemyUid | null => {
  const f = portOf(es)
    .foes()
    .find((x) => x.role === role && x.hp > 0);
  return f === undefined ? null : (f.uid as EnemyUid);
};

/** A count on one foe, read on the foe that holds it while it stands. */
const onFoe = (es: EncSim, role: FoeRole, n: number): Readonly<Record<number, number>> => {
  const uid = foeWith(es, role);
  return uid === null ? {} : { [uid]: n };
};

/**
 * The hook's cards set to n: under n, the last taken drop to the discard pile and the engine loses the Strength each gave
 * (as the hook car's fall drops them, `foes.ts` `settleFoes`); over it, the rear car is hooked by the hook's own word
 * (`foes.ts` `enemyOpApply` "hook:rear"), while that word still takes one: a carriage that can't be destroyed, or that burns up
 * as this turn ends, stays coupled under it.
 */
function setHook(es: EncSim, s: TrainState, n: number, foe: EnemyUid | undefined): void {
  const want = whole(n);
  const ctx = ctxOf(es, s);
  const hookCar = foe ?? foeWith(es, "hook");
  while (s.hook.length > want) {
    const uid = s.hook.pop()!;
    ctx.port.toDiscard(uid);
    const engine = ctx.port.foes().find((f) => f.role === "hangman");
    if (engine !== undefined) ctx.port.strength(engine.uid, -ctx.t.hangmanStep);
  }
  for (let left = Infinity; s.hook.length < want && coupled(s).length < left; ) {
    left = coupled(s).length;
    enemyOpApply(ctx, "hook:rear", 0, hookCar ?? null);
  }
}

/** The hardest car's damage last run set to n: the car that dealt the most (the front car on a tie or none) dealt n, and no car more. */
function setHardest(s: TrainState, n: number): void {
  const want = whole(n);
  if (want === 0) {
    s.lastRun = {};
    return;
  }
  const cards = coupled(s).map((f) => String(s.cars[at(f)]));
  let best: string | null = null;
  for (const c of cards) if (best === null || (s.lastRun[c] ?? 0) > (s.lastRun[best] ?? 0)) best = c;
  if (best === null) return;
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(s.lastRun)) out[k] = Math.min(v, want);
  out[best] = want;
  s.lastRun = out;
}

/** The most a car dealt in the last whole run. */
export const hardest = (s: TrainState): number => Math.max(0, ...Object.values(s.lastRun));

/** Whether the Devil stands: the one foe that reads the hardest car (10.3, Reach), and so the one fight the screen keeps that count in. */
const devilStands = (es: EncSim): boolean => foeWith(es, "devil") !== null;

export const TRAIN_COUNTS: readonly CountDef<TrainState>[] = [
  {
    id: "heat",
    name: "Heat",
    on: "fight",
    read: (_es, s) => s.heat,
    set: (_es, s, n) => void (s.heat = whole(n)),
    says: "Coal in the boiler: my shovels put it in, my hammers burn it.",
    claims: {
      raisedBy: ["card", "turn"],
      loweredBy: ["card", "turn"],
      // Play's commonest move is at the whistle (a laid Steam Hammer's first fire, a highball's): added.
      does: [
        { move: "hurts", when: "turn-end" },
        { move: "hurts", when: "turn-start" },
        { move: "hurts", when: "card" },
        { move: "costs", when: "turn-end" },
      ],
    },
    mechanic: "the boiler",
  },
  {
    id: "drag",
    name: "Drag",
    on: "fight",
    read: (_es, s) => s.drag,
    set: (_es, s, n) => void (s.drag = whole(n)),
    says: "How many carriages at the back won't activate until I open her up.",
    claims: {
      // Open Her Up's highball from the hand clears it too. The cars it stops are, in play, Block the next turn lacks
      // (costs); a stopped car that would fell a foe (keeps) and the counts its cars move (count) showed in one fight of
      // 48 and none of the plain runs' 44: not claimed.
      raisedBy: ["turn"],
      loweredBy: ["turn", "card"],
      does: [{ move: "costs", when: "turn-start" }],
    },
    mechanic: "the train",
  },
  {
    id: "free",
    name: "empty carriages",
    on: "fight",
    read: (_es, s) => freeFlatcars(s),
    set: (_es, s, n) => setFree(s, n),
    says: "Room on the train. Every Pick-up brings a carriage.",
    claims: {
      // Taken away, a laid card does not couple: its first fire's hit (hurts) and its first fire's Block (guards, in 31 of
      // 44 plain fights). Another count moved (count) in none of the plain runs: not claimed.
      raisedBy: ["turn", "card"],
      loweredBy: ["turn"],
      does: [
        { move: "hurts", when: "turn-end" },
        { move: "guards", when: "turn-end" },
      ],
    },
    mechanic: "the train",
  },
  {
    id: "repeats",
    name: "repeats this turn",
    on: "fight",
    read: (_es, s) => countOf(s.turn, "repeat"),
    set: (_es, s, n) => void (s.turn.count.repeat = whole(n)),
    says: "How many times my carriages went round again.",
    claims: {
      // Each turn starts its tally afresh, so taken away it moves nothing at the next turn's start: Flywheel reads it,
      // played (hurts as a card is played) and on the train as the turn ends (its first activation, or a highball's).
      raisedBy: ["turn", "card"],
      loweredBy: ["turn"],
      does: [
        { move: "hurts", when: "turn-end" },
        { move: "hurts", when: "card" },
      ],
    },
    mechanic: "the train",
  },
  {
    id: "drawn",
    name: "cards drawn past the hand",
    on: "fight",
    read: (_es, s) => countOf(s.turn, "drawnPast"),
    set: (_es, s, n) => {
      const to = whole(n);
      s.turn.count.drawn = Math.max(0, countOf(s.turn, "drawn") + to - countOf(s.turn, "drawnPast"));
      s.turn.count.drawnPast = to;
    },
    says: "The extra cards my train got me this turn.",
    claims: {
      // Each turn starts its tally afresh, so taken away it moves nothing at the next turn's start: Whistle Stop reads it,
      // played (hurts as a card is played) and laid (its first fire at the whistle). Dining Car, as the owner worded it,
      // reads the cards drawn with the opening draw's, not these (fork dining-car's other arm reads these).
      raisedBy: ["turn", "card"],
      loweredBy: ["turn"],
      does: [
        { move: "hurts", when: "turn-end" },
        { move: "hurts", when: "card" },
      ],
    },
  },
  {
    id: "hook",
    name: "cards on the hook",
    on: "foe",
    read: (es, s) => onFoe(es, "hook", s.hook.length),
    set: (es, s, n, foe) => setHook(es, s, n, foe),
    says: "The carriages the Hangman's hook took: each one makes his engine hit harder.",
    // The run's hits land on the engine first (10.1, its place in the room), so a played attack fells the hook car and
    // drops what it holds. Taken away, its cards are in the discard pile, so the copies part at the turn's end: the
    // engine hits for less (costs) and the cards come round in the hand (hand).
    claims: {
      raisedBy: ["turn"],
      loweredBy: ["card"],
      does: [
        { move: "costs", when: "turn-end" },
        { move: "hand", when: "turn-end" },
      ],
    },
    mechanic: "the train",
  },
  {
    id: "built",
    name: "models built",
    on: "foe",
    read: (es, s) => onFoe(es, "town", s.built),
    set: (_es, s, n) => void (s.built = whole(n)),
    says: "How many models the Town has built: each one is bigger than the last.",
    // The Town's shell is its own number, not the models built: what the count sizes is the next model's health. Taken
    // away, the model arrives smaller (the copies part in the foes' turn) and the next run fells it or takes less of it.
    claims: {
      raisedBy: ["turn"],
      loweredBy: [],
      does: [
        { move: "keeps", when: "foes" },
        { move: "hurts", when: "foes" },
      ],
    },
    mechanic: "the train",
    // The Company Town's own count, read only in its fight (ask T4-counts-reading answered: core CountDef.standsIn).
    standsIn: ["a2_town"],
  },
  {
    id: "hardest",
    name: "the hardest carriage's damage last pass",
    on: "fight",
    read: (es, s) => (devilStands(es) ? hardest(s) : 0),
    set: (_es, s, n) => setHardest(s, n),
    says: "What my hardest-hitting carriage did last pass: the Devil reaches for that one.",
    // The Devil's Reach is made with it or without it (taken away, he pulls the front car): what changes is which car
    // goes, and so what the next run makes (count, in the foes' turn, where the copies part).
    claims: {
      raisedBy: ["turn"],
      loweredBy: ["turn"],
      does: [{ move: "count", when: "foes" }],
    },
    mechanic: "the train",
    // The Devil's own count, read only while he stands (ask T4-counts-reading answered: core CountDef.standsIn).
    standsIn: ["a3_devil"],
  },
];
