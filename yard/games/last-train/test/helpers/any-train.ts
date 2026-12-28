// Trains no card of the game is on: cards and fittings made at random of every word of the language (mechanics/language.ts),
// on a train with fires, cows, Drag and a foe aboard, half of them with riders' own carriages, in a fight of the game. Each move made on it is held to what the page
// says of it, and the fight must stay whole after each: plain JSON, every card in one place, every word it says sayable.
//
// - `anyTrain(seed)`: a train, plain data. The tables below give each word one way to say it, and are exhaustive over the
//   contract's types, so a new word does not compile until a random train can say it. Where it may not stand, the engine's
//   own check (shape.ts) says so, and another is taken.
// - `runTrain(train)`: plays the train's moves, or picks them as it goes and writes them down. Returns what went wrong, or null.
// - `smallest(train, wrong)`: the same trouble on the least train that still has it, for the eye.

import type { Game, GameState, Json, LogEntry } from "../../../../packages/core/src/index.ts";
import { cloneState, createCard, createLog, encSim, gainPlace, legalAction, legalActions, observe, relicId, step } from "../../../../packages/core/src/index.ts";
import { flat } from "../../../../packages/sim/src/index.ts";
import { game as pack } from "../../content/index.ts";
import type { CardKey, FightKey } from "../../content/keys.ts";
import { CINDER, FIGHT_KEYS, card, fight } from "../../content/keys.ts";
import { relicOf } from "../../content/relics.ts";
import type { RiderKey } from "../../content/riders.ts";
import { RIDER_KEYS } from "../../content/riders.ts";
import { dropCinders } from "../../mechanics/ash/cinders.ts";
import type { CardRow } from "../../mechanics/train/cards.ts";
import { cardOf } from "../../mechanics/train/cards.ts";
import { playAhead, turnAhead } from "../../mechanics/train/forecast.ts";
import { parsePayload } from "../../mechanics/train/payload.ts";
import type { Said } from "../../mechanics/train/shape.ts";
import { rulesProblem, sideProblem } from "../../mechanics/train/shape.ts";
import { trainValue } from "../../mechanics/train/value.ts";
import type { Act, ActKind, ByTier, Count, Hears, Rule, StandingName, Tally, Who, WhoName } from "../../mechanics/types.ts";
import { HOLDS_ACTS, PAINTS, TRAIN, at } from "../../mechanics/types.ts";
import { fightStart, trainOf } from "../../players/record.ts";
import { done, encOf, hold, holdFire, holdNow, keeps } from "./ahead.ts";

// ---- a roll ----------------------------------------------------------------------------------------------------------

export type Roll = (n: number) => number;
/** A small seeded roll: a whole number under n. */
export function roller(seed: number): Roll {
  let x = seed >>> 0 || 1;
  return (n) => {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x % n;
  };
}
const one = <T>(roll: Roll, xs: readonly T[]): T => xs[roll(xs.length)]!;
/** The field one time in `of`. */
const may = <T extends object>(roll: Roll, of: number, field: () => T): T | Record<never, never> => (roll(of) === 0 ? field() : {});
const some = (roll: Roll, most: number): number => 1 + roll(most);

// ---- every word, each with a way to say it ---------------------------------------------------------------------------

/** Who says it, and how deep inside another act. */
type By = { readonly roll: Roll; readonly face: Said; readonly deep: number };
type Fields = Readonly<Record<string, unknown>>;

const TALLIES = Object.keys({
  heatRun: 1, heatCars: 1, otherHeatCars: 1, aheadHeat: 1, hitCars: 1, blockCars: 1, repeatsTurn: 1, repeatsSince: 1, cardsPlayed: 1, laid: 1, drawn: 1, drawnPast: 1, heatTurn: 1, spentTurn: 1,
  lostFight: 1, lostSelf: 1, lostLately: 1, burnedFight: 1, foeHits: 1, cinders: 1, hand: 1, cars: 1, full: 1, atBack: 1, empty: 1, wallCars: 1, colours: 1, cows: 1, cowCars: 1, ownCows: 1, cowsThere: 1,
  named: 1, flagged: 1, goesForTrain: 1, heat: 1, block: 1, blockLeft: 1, blow: 1, energy: 1, health: 1, scrip: 1, worked: 1, firstStands: 1, ownRepeats: 1, frontRepeats: 1, itsFires: 1, took: 1, tookCost: 1, heard: 1,
} satisfies Record<Tally, 1>) as Tally[];
const NAMES = Object.keys({ ahead: 1, behind: 1, rear: 1, front: 1, self: 1, heard: 1, sides: 1, all: 1, others: 1, allAhead: 1, heaters: 1, cowed: 1 } satisfies Record<WhoName, 1>) as WhoName[];
const HEARS = Object.keys({
  fight: 1, won: 1, turnStart: 1, pass: 1, turnEnd: 1, repeat: 1, dealt: 1, hits: 1, spent: 1, drawn: 1, drawnPast: 1, cinderDrawn: 1, played: 1, stands: 1, coupled: 1, shuffled: 1,
  lost: 1, burned: 1, cowAboard: 1, foeHits: 1, struck: 1, stopped: 1, boarded: 1, felled: 1,
} satisfies Record<Hears, 1>) as Hears[];

const tally = ({ roll }: By): Tally => one(roll, TALLIES);
const who = ({ roll }: By): Who => (roll(5) === 0 ? (roll(2) === 0 ? { first: some(roll, 3) } : { last: some(roll, 3) }) : one(roll, NAMES));
const foes = ({ roll }: By): Fields => may(roll, 2, () => ({ to: one(roll, ["all", "aboard", "heard"]) }));
const lasts = ({ roll }: By): Fields => ({ ...may(roll, 2, () => ({ till: one(roll, ["pass", "turnEnd", "nextTurn", "fight"]) })), ...may(roll, 6, () => ({ uses: some(roll, 3) })) });
const signed = ({ roll }: By): number => one(roll, [-2, -1, 1, 2]);
const cond = (y: By): Fields => ({ count: tally(y), ...may(y.roll, 2, () => ({ least: some(y.roll, 4) })) });
const inside = (y: By): readonly Act[] => Array.from({ length: some(y.roll, 2) }, () => anyAct({ ...y, deep: y.deep + 1 }));
function count(y: By, most: number): Count {
  const { roll } = y;
  const grows = roll(3) === 0;
  const every = grows && roll(4) === 0;
  return { n: some(roll, most), ...(grows ? { per: tally(y) } : {}), ...(every ? { every: 2 + roll(3), ...may(roll, 2, () => ({ up: true as const })) } : {}), ...may(roll, grows ? 2 : 8, () => ({ plus: some(roll, 4) })), ...may(roll, 8, () => ({ least: some(roll, 3) })) };
}

const ACTS: Readonly<Record<ActKind, (y: By) => Fields>> = {
  hit: (y) => ({
    ...count(y, 8), ...foes(y), ...may(y.roll, 4, () => ({ times: some(y.roll, 3) })), ...may(y.roll, 8, () => ({ timesPer: tally(y) })), ...may(y.roll, 10, () => ({ doubles: tally(y) })),
    ...may(y.roll, 10, () => ({ equal: { of: tally(y), bps: 5000 * some(y.roll, 3) } })), ...may(y.roll, 8, () => ({ fells: inside(y) })),
  }),
  flag: (y) => ({ n: some(y.roll, 2), ...foes(y) }),
  rattle: (y) => ({ n: some(y.roll, 2), ...foes(y) }),
  strength: (y) => ({ n: signed(y), ...foes(y) }),
  throwOff: foes,
  block: (y) => ({ ...count(y, 6), ...may(y.roll, 10, () => ({ equal: { of: tally(y), bps: 5000 * some(y.roll, 3) } })) }),
  draw: (y) => count(y, 2),
  energy: (y) => count(y, 2),
  loseHealth: (y) => count(y, 2),
  heal: (y) => count(y, 3),
  scrip: (y) => count(y, 5),
  heat: (y) => ({ ...count(y, 4), ...may(y.roll, 6, () => ({ back: true })) }),
  multiply: ({ roll }) => ({ what: one(roll, ["heat", "block"]), by: 2 + roll(2) }),
  boiler: () => ({}),
  spend: (y) => ({ ...may(y.roll, 3, () => ({ what: one(y.roll, ["block", "energy", "scrip"]) })), n: one(y.roll, ["all", "half", 1, 2, 3, 5]), ...may(y.roll, 4, () => ({ upTo: true })), ...may(y.roll, 1, () => ({ then: inside(y) })), ...may(y.roll, 4, () => ({ else: inside(y) })) }),
  burn: (y) => ({ n: one(y.roll, [1, "all"]), each: inside(y), ...may(y.roll, 3, () => ({ else: inside(y) })) }),
  discard: (y) => ({ what: one(y.roll, ["hand", "cinder"]), ...may(y.roll, 2, () => ({ then: inside(y) })) }),
  activate: (y) => ({ who: who(y), ...may(y.roll, 4, () => ({ times: some(y.roll, 3) })) }),
  swap: ({ roll }) => ({ which: one(roll, ["ends", "sides"]), ...may(roll, 2, () => ({ activate: true })), ...may(roll, 4, () => ({ again: true })) }),
  destroy: (y) => ({ who: who(y), ...may(y.roll, 3, () => ({ to: "hand" })), ...may(y.roll, 2, () => ({ then: inside(y) })) }),
  playLine: ({ roll }) => ({ ...one(roll, [{ who: "heard" }, { who: "gone" }, { who: "played", n: some(roll, 2) }]), ...may(roll, 3, () => ({ times: some(roll, 3) })) }),
  again: ({ roll }) => ({ n: some(roll, 2) }),
  hire: () => ({}),
  sitOut: (y) => ({ who: who(y) }),
  highball: (y) => ({ ...may(y.roll, 3, () => ({ per: tally(y) })), ...may(y.roll, 2, () => ({ clean: true })) }),
  cows: (y) => ({ ...count(y, 3), who: y.roll(5) === 0 ? "cab" : who(y) }),
  gather: (y) => ({ who: y.roll(5) === 0 ? "cab" : who(y) }),
  light: (y) => ({ who: who(y) }),
  putOut: () => ({}),
  tune: (y) => ({ who: who(y) }),
  stand: () => ({}),
  away: () => ({}),
  change: (y) => may(y.roll, 2, () => ({ less: some(y.roll, 2) })),
  copy: (y) => ({ who: who(y), n: some(y.roll, 2) }),
  throw: (y) => ({ n: some(y.roll, 2), ...may(y.roll, 2, () => ({ to: "hand" })) }),
  drawTo: (y) => ({ n: some(y.roll, 7) }),
  shuffle: () => ({}),
  // `self` is only for what a card does by being in the deck (shape.ts `inDeckProblem`), so no side says it.
  couple: (y) => (y.roll(5) === 0 ? { from: "cinder", n: some(y.roll, 3) } : { from: one(y.roll, ["draw", "discard", "lost", "hand"]), n: one(y.roll, ["all", 1, 2]), ...may(y.roll, 4, () => ({ times: some(y.roll, 2) })) }),
  return: ({ roll }) => ({ who: one(roll, ["self", "heard"]), to: one(roll, ["hand", "train"]), ...may(roll, 4, () => ({ free: one(roll, ["couple", "both"]) })) }),
  next: (y) => (y.roll(5) === 0 ? { what: one(y.roll, ["noPass", "noHand"]) } : { ...count(y, 3), what: one(y.roll, ["draw", "energy", "block", "passes"]) }),
  drag: (y) => ({ n: y.roll(4) === 0 ? "none" : signed(y) }),
  if: (y) => ({ when: cond(y), then: inside(y), ...may(y.roll, 3, () => ({ else: inside(y) })) }),
  on: (y) => ({
    hears: y.roll(6) === 0 ? [one(y.roll, HEARS), one(y.roll, HEARS)] : one(y.roll, HEARS), then: inside(y), ...may(y.roll, 4, () => ({ who: one(y.roll, ["self", "others", "ahead"]) })), ...may(y.roll, 8, () => ({ by: "fire" })), ...may(y.roll, 10, () => ({ atLeast: some(y.roll, 3) })),
    ...may(y.roll, 6, () => ({ when: cond(y) })), ...may(y.roll, 5, () => ({ first: some(y.roll, 3) })), ...may(y.roll, 10, () => ({ nth: [some(y.roll, 3), 4] })), ...may(y.roll, 10, () => ({ every: 2 + y.roll(2) })), ...may(y.roll, 5, () => ({ inFight: true })), ...lasts(y),
  }),
  while: (y) => {
    const what = one(y.roll, HELD);
    return { what, ...HOLDS[what](y), ...may(y.roll, 6, () => ({ first: some(y.roll, 2), ...may(y.roll, 2, () => ({ inFight: true })) })), ...lasts(y) };
  },
};

const n = (most: number) => (y: By): Fields => ({ n: some(y.roll, most) });
const bare = (): Fields => ({});
const whom = (y: By): Fields => ({ who: who(y) });
const HOLDS: Readonly<Record<StandingName, (y: By) => Fields>> = {
  moreHeat: n(3), firstHeat: n(3), boilerEvery: n(8), moreBlock: n(3), blockToHeat: n(2), keepBlock: (y) => may(y.roll, 2, () => ({ n: some(y.roll, 9) })),
  noHits: bare, decoy: bare, worksBoarded: bare, softer: n(4), holds: n(12), carHolds: n(12), takesAll: (y) => may(y.roll, 2, () => ({ to: "hand" })), saves: (y) => ({ ...may(y.roll, 2, () => ({ rest: true })), ...may(y.roll, 2, () => ({ n: some(y.roll, 8) })) }),
  safe: whom, tuned: whom, twice: (y) => ({ who: who(y), ...may(y.roll, 3, () => ({ in: "highball" })) }), fireproof: whom, keepHand: bare, sharedHerd: bare, deadMirror: (y) => may(y.roll, 2, () => ({ better: true })), cowsGive: (y) => (y.face === "coupled" ? may(y.roll, 2, () => ({ who: "ahead" })) : {}), swingLay: (y) => may(y.roll, 2, () => ({ less: one(y.roll, [1, 2, "all"]) })), keepEnergy: bare, spills: bare, noWideOpen: bare, seeTwo: bare, noSmoke: bare, freeLays: bare, freeBack: bare, freeCinders: bare, noHand: bare, startPasses: ({ roll }) => ({ n: 2 + roll(3) }),
  handBack: n(2), oweHealth: n(3), playCinders: n(4), cheaper: n(1), comesBack: ({ roll }) => ({ n: roll(2) }), laidTimes: n(3), bothLines: n(2), moves: (y) => ({ ...may(y.roll, 3, () => ({ who: "self" })), ...may(y.roll, 2, () => ({ activate: some(y.roll, 2) })) }), alightTimes: n(4), burnLate: n(2), spareFires: n(2), morePasses: n(1), mirror: n(2), hitsMore: n(3), cowsCount: n(3), dragSlips: n(2),
  moreCars: (y) => ({ n: signed(y) }), boxcars: n(2), highballCost: ({ roll }) => ({ n: roll(3) }), fewerCinders: n(2), softCinders: ({ roll }) => ({ n: roll(3) }),
  moreDraw: (y) => ({ n: signed(y), ...may(y.roll, 3, () => ({ from: some(y.roll, 3) })) }), moreEnergy: (y) => ({ n: signed(y), ...may(y.roll, 3, () => ({ from: some(y.roll, 3) })) }),
  lastStand: n(9), restUpgrades: n(1), pickMore: n(1), noRest: bare, restAndWork: bare, knowsUnknown: bare,
};
const HELD = Object.keys(HOLDS) as StandingName[];

/** Every word a random train can say. */
export const WORDS: readonly string[] = [...new Set<string>([...Object.keys(ACTS), ...TALLIES, ...NAMES, ...HEARS, ...HELD])];

/** The kinds of act as often as they are said; past the second depth, only those that hold no other. */
const KINDS: readonly ActKind[] = (Object.keys(ACTS) as ActKind[]).flatMap((k) => Array<ActKind>(({ on: 6, while: 8, hit: 4, heat: 3, block: 2, heal: 3, scrip: 3 } as Partial<Record<ActKind, number>>)[k] ?? 1).fill(k));
const PLAIN = KINDS.filter((k) => !["on", "while", "if", "spend", "burn"].includes(k));

function anyAct(y: By): Act {
  const kind = one(y.roll, y.deep >= 2 ? PLAIN : KINDS);
  return { do: kind, ...ACTS[kind](y) } as Act;
}

/** Acts that may stand on a side of a card, or as a fitting's rules. */
function anySide(roll: Roll, face: Exclude<Said, "inDeck">, most: number): readonly Act[] {
  const problem = (acts: readonly Act[]): string | null => (face === "bolted" ? rulesProblem(acts) : sideProblem(acts, face));
  const out: Act[] = [];
  for (let k = some(roll, most); k > 0; k--)
    for (let tries = 0; tries < 80; tries++) {
      const a = anyAct({ roll, face, deep: 0 });
      if (problem([...out, a]) !== null) continue;
      out.push(a);
      break;
    }
  return out;
}

// ---- a train ---------------------------------------------------------------------------------------------------------

/** A card of the deck, of a kind of its own: its number in the fight is its place in the deck, from 1. */
type AnyCard = { readonly tier: 0 | 1 } & Pick<CardRow, "cost" | "paint" | "played" | "coupled">;
/** A coupled carriage: the turn ends its fire has left, its cows. */
type AnyCar = { readonly flatcar: number; readonly alight: number; readonly cows: number };

export type AnyTrain = {
  readonly seed: number;
  readonly fight: FightKey;
  readonly flatcars: number;
  readonly hp: number;
  readonly cards: readonly AnyCard[];
  readonly fittings: readonly (readonly Rule[])[];
  readonly cars: readonly AnyCar[];
  /** Whose carriage each place is, by the place; none on a plain train. */
  readonly riders: Readonly<Record<string, RiderKey>>;
  readonly boarder: number | null;
  readonly cinders: number;
  /** The Cinders in the discard pile. */
  readonly lying: number;
  readonly heat: number;
  readonly drag: number;
  readonly energy: number;
  readonly block: number;
  /** What is done on it, each as its act's key; null: not picked yet. */
  readonly moves: readonly string[] | null;
};

const DECK = 16;

export function anyTrain(seed: number): AnyTrain {
  const roll = roller(Math.imul(seed, 0x9e3779b1) ^ 0x5bd1e995);
  for (let k = 0; k < 4; k++) roll(2);
  const flatcars = 2 + roll(7);
  const tiers = (face: "played" | "coupled"): ByTier<readonly Act[]> => [anySide(roll, face, 2), anySide(roll, face, 2)];
  const cars = Array.from({ length: flatcars }, (_, i) => i + 1).filter(() => roll(3) > 0).map((flatcar): AnyCar => ({ flatcar, alight: roll(4) === 0 ? some(roll, 2) : 0, cows: roll(4) === 0 ? some(roll, 3) : 0 }));
  return {
    seed, fight: one(roll, FIGHT_KEYS), flatcars, hp: 20 + roll(61),
    cards: Array.from({ length: DECK }, (): AnyCard => ({ tier: roll(2) as 0 | 1, cost: [roll(3), roll(3)], paint: one(roll, PAINTS), played: tiers("played"), coupled: tiers("coupled") })),
    fittings: Array.from({ length: roll(3) }, () => anySide(roll, "bolted", 2) as readonly Rule[]),
    cars, boarder: cars.length > 0 && roll(5) === 0 ? one(roll, cars).flatcar : null,
    cinders: roll(3) === 0 ? some(roll, 3) : 0, heat: roll(3) === 0 ? 0 : roll(14), drag: roll(4) === 0 ? some(roll, 2) : 0, energy: 2 + roll(4), block: roll(3) === 0 ? roll(15) : 0,
    lying: roll(2) === 0 ? some(roll, 6) : 0,
    riders: roll(2) === 0 ? {} : Object.fromEntries(Array.from({ length: flatcars }, (_, i) => at(i + 1)).filter(() => roll(2) === 0).map((k) => [k, one(roll, RIDER_KEYS)])),
    moves: null,
  };
}

const keyOf = (i: number): string => `any_${i + 1}`;
const boltOf = (i: number) => relicId(`any_bolt_${i + 1}`);

/** The game with the train's own cards and fittings in it. */
function gameOf(t: AnyTrain): Game {
  const cards = t.cards.map((c, i) => cardOf(keyOf(i), { name: `Any ${i + 1}`, rarity: "common", cost: c.cost, paint: c.paint, played: c.played, coupled: c.coupled }));
  const relics = t.fittings.map((rules, i) => ({ ...relicOf("cab_lantern"), id: boltOf(i), name: `Bolt ${i + 1}`, mech: { rules } as unknown as Json }));
  const { content } = pack;
  return { ...pack, content: { ...content, cards: { ...content.cards, ...Object.fromEntries(cards.map((c) => [c.id, c])) }, relics: { ...content.relics, ...Object.fromEntries(relics.map((r) => [r.id, r])) } } };
}

/** The train as its fight stands. */
function stand(game: Game, t: AnyTrain): GameState {
  const deck = t.cards.map((c, i) => ({ card: card(keyOf(i) as CardKey), tier: c.tier }));
  const s = cloneState(fightStart(game, { caseId: fight(t.fight), deck, relics: t.fittings.map((_, i) => boltOf(i)), hp: t.hp, maxHp: 90, flatcars: t.flatcars, seed: t.seed }));
  const train = trainOf(s);
  // A fitting that hears the fight start can win it, or lose it, there and then.
  if (train === null) return s;
  if (Object.keys(t.riders).length > 0) train.whose = Object.fromEntries(Object.entries(t.riders).map(([k, rider]) => [k, { rider }]));
  const es = encSim({ game, state: s, log: createLog(false) });
  const { piles } = es.enc;
  for (const c of t.cars) {
    const pile = [piles.window, piles.unseen].find((p) => p.length > 0);
    if (pile === undefined || c.flatcar > train.flatcars || train.cars[at(c.flatcar)] !== undefined) continue;
    const uid = pile.pop()!;
    piles.exhausted.push(uid);
    train.cars[at(c.flatcar)] = uid;
    train.order.push(uid);
    if (c.alight > 0) train.alight[String(uid)] = c.alight;
    if (c.cows > 0) train.cows[String(uid)] = c.cows;
  }
  for (let k = 0; k < t.cinders && piles.hand.length < 10; k++) piles.hand.push({ uid: createCard(es.run, CINDER, 0, "encounter", gainPlace(es.state)), paired: false });
  dropCinders(es, t.lying);
  train.heat = t.heat;
  train.drag = t.drag;
  es.enc.player.energy = t.energy;
  es.enc.player.block = t.block;
  if (t.boarder !== null && train.cars[at(t.boarder)] !== undefined) train.boarders[at(t.boarder)] = es.enc.enemies[0]!.uid as number;
  return s;
}

// ---- what must hold ----------------------------------------------------------------------------------------------------

/** The path of the first thing that would not come back from JSON as it is, or null. */
function notPlain(x: unknown, path = ""): string | null {
  if (x === null || typeof x === "string" || typeof x === "boolean") return null;
  if (typeof x === "number") return Number.isFinite(x) ? null : `${path} is ${x}`;
  if (typeof x !== "object") return `${path} is ${typeof x}`;
  if (!Array.isArray(x) && Object.getPrototypeOf(x) !== Object.prototype) return `${path} is no plain object`;
  for (const [k, v] of Object.entries(x)) {
    const bad = notPlain(v, `${path}.${k}`);
    if (bad !== null) return bad;
  }
  return null;
}

/** What is wrong with a fight as a player sees it and a measuring player prices it, or null. */
function wrongOnTheScreen(game: Game, s: GameState): string | null {
  const view = JSON.stringify(observe(game, s));
  const word = /not built|undefined|NaN|\[object|Infinity/.exec(view);
  if (word !== null) return `the screen says "${view.slice(Math.max(0, word.index - 80), word.index + 40)}"`;
  if (encOf(s) === null) return null;
  const es = encSim({ game, state: cloneState(s), log: createLog(false) });
  const worth = trainValue(es, trainOf(es.state)!);
  return Number.isFinite(worth) ? null : `the measuring players' value is ${worth}`;
}

/** What is wrong with a fight after a move, or null. */
function wrongWith(s: GameState): string | null {
  const plain = notPlain(s);
  if (plain !== null) return `the state is no plain JSON:${plain}`;
  const enc = encOf(s);
  const t = trainOf(s);
  if (enc === null || t === null || enc.outcome !== null) return null;
  const cars = Object.values(t.cars);
  const { piles } = enc;
  const placed = [...piles.hand.map((h) => h.uid as number), ...piles.window, ...piles.unseen, ...piles.discard, ...piles.exhausted] as number[];
  if (new Set(placed).size !== placed.length) return "a card is in two places";
  if (cars.some((uid) => !(piles.exhausted as readonly number[]).includes(uid))) return "a coupled card is in a pile";
  const lost = Object.keys(s.run.deck).filter((uid) => !placed.includes(Number(uid)));
  if (lost.length > 0) return `card ${lost.join(", ")} is nowhere`;
  if ([...t.order].sort((a, b) => a - b).join() !== [...cars].sort((a, b) => a - b).join()) return "the order coupled is not the train's";
  for (const [what, of] of Object.entries({ alight: t.alight, cows: t.cows })) if (Object.entries(of).some(([uid, v]) => !cars.includes(Number(uid)) || !(v > 0))) return `${what} on no carriage`;
  if (Object.keys(t.boarders).some((f) => t.cars[f] === undefined)) return "a foe stands on an empty place";
  for (const [what, v] of Object.entries({ heat: t.heat, drag: t.drag, cab: t.cab, block: enc.player.block, energy: enc.player.energy, money: s.run.gold, health: s.run.hp, flatcars: t.flatcars })) if (!Number.isInteger(v) || v < 0) return `${what} is ${v}`;
  return null;
}

// ---- the moves ---------------------------------------------------------------------------------------------------------

/** The most a move may tell: past it, something goes round. */
const EVENTS = 60_000;
const TURNS = 3;

const told = (events: readonly LogEntry[]): number => {
  const k = flat(events).length;
  if (k > EVENTS) throw new Error(`a move that tells ${k} things`);
  return k;
};

/** Makes a move and holds the page to it: what it said of a card played, and of the end after it; what it said of an end. Null for a move the game refuses. */
function move(game: Game, s: GameState, key: string): { readonly s: GameState; readonly sure: boolean } | null {
  const l = legalAction(game, s, key);
  if (l === null) return null;
  if (l.action.t === "endTurn") {
    const payload = String(l.action.payload ?? "");
    const kept = JSON.stringify(s);
    const said = turnAhead(game, s, payload);
    if (JSON.stringify(s) !== kept) throw new Error("the page's reading changes the fight");
    const d = done(game, s, payload);
    told(d.events);
    if (said === null) throw new Error("the page says nothing of an end the train takes");
    const sure = hold("", said, d);
    holdFire(game, "", said, d);
    return { s: d.state, sure };
  }
  const said = l.action.t === "play" ? playAhead(game, s, key, "") : null;
  const r = step(game, s, l.action);
  if (!r.ok) return null;
  told(r.events);
  if (said !== null) {
    holdNow("", said.now, s, r.events);
    if (encOf(r.state) !== null) keeps(game, said, r.state, "");
  }
  return { s: r.state, sure: false };
}

/** A random end of the turn: a few more cards laid, and the lever at one of its notches. */
function anyEnd(game: Game, s: GameState, roll: Roll): string {
  const hand = encOf(s)!.piles.hand.map((h) => h.uid as number);
  const takes = (payload: string): boolean => legalAction(game, s, `endTurn:${payload}`) !== null;
  let payload = "";
  for (let k = roll(4); k > 0 && hand.length > 0; k--) {
    const uid = one(roll, hand);
    const f = some(roll, trainOf(s)!.flatcars);
    const { lays } = parsePayload(payload)!;
    if (lays.some((l) => l.card === uid || l.flatcar === f)) continue;
    const next = [...lays, { card: uid, flatcar: f }].sort((x, y) => x.flatcar - y.flatcar).map((l) => `${l.card}@${l.flatcar}`).join(",");
    if (takes(next)) payload = next;
  }
  const lever = one(roll, ["", "", ":hb", ":wo"]);
  return `endTurn:${takes(`${payload}${lever}`) ? `${payload}${lever}` : payload}`;
}

/** What went wrong on a train: at which move, what, and on what fight. `kind`: the same trouble elsewhere has the same. */
export type Wrong = { readonly kind: string; readonly move: string; readonly what: string; readonly stack: string };
export type Ran = { readonly train: AnyTrain; readonly turns: number; readonly sure: number; readonly wrong: Wrong | null };

export function runTrain(train: AnyTrain): Ran {
  Error.stackTraceLimit = 40;
  const roll = roller(train.seed * 31 + 7);
  const moves: string[] = [];
  let turns = 0;
  let sure = 0;
  let now = "start";
  const ran = (wrong: Wrong | null): Ran => ({ train: { ...train, moves }, turns, sure, wrong });
  try {
    const game = gameOf(train);
    let s = stand(game, train);
    const holds = (bad: string | null): void => {
      if (bad !== null) throw new Error(bad);
    };
    holds(wrongWith(s));
    const make = (key: string): void => {
      now = key;
      // Drawing the whole screen is a third of a train's time: once as a turn ends, and once as the train stands at last.
      if (key.startsWith("endTurn") && turns === 1) holds(wrongOnTheScreen(game, s));
      const next = move(game, s, key);
      if (next === null) return;
      moves.push(key);
      s = next.s;
      if (key.startsWith("endTurn")) {
        turns++;
        if (next.sure) sure++;
      }
      holds(wrongWith(s));
    };
    const on = (): boolean => encOf(s) !== null && encOf(s)!.outcome === null;
    if (train.moves !== null) for (const key of train.moves) if (on()) make(key);
    if (train.moves === null)
      for (let turn = 0; turn < TURNS && on(); turn++) {
        for (let k = roll(4); k > 0 && on(); k--) {
          const all = legalActions(game, s).filter((l) => l.action.t !== "endTurn").map((l): string => l.key);
          // Any card may be laid on any carriage, though the list names only the lays another card counts.
          const hand = encOf(s)!.piles.hand;
          if (hand.length > 0) all.push(`mech:${TRAIN}:lay:${one(roll, hand).uid}@${some(roll, trainOf(s)!.flatcars)}`);
          if (all.length > 0) make(one(roll, all));
        }
        if (on()) make(anyEnd(game, s, roll));
      }
    holds(wrongOnTheScreen(game, s));
  } catch (e) {
    if (!moves.includes(now)) moves.push(now);
    const what = String((e as Error).message).replace(/\s+/g, " ").slice(0, 400);
    const kind = `${now.replace(/\d+/g, "#").replace(/:.*/, "")}: ${what.replace(/-?\d+/g, "#").slice(0, 120)}`;
    return ran({ kind, move: now, what, stack: String((e as Error).stack).split("\n").filter((l) => l.includes("/last-train/") || l.includes("/packages/")).slice(0, 12).map((l) => l.trim().replace(/^at /, "").replace(/\(?\S*\/yard\//, "(")).join("\n    ") });
  }
  return ran(null);
}

// ---- the least train with the same trouble ------------------------------------------------------------------------------

/** Each list one act shorter somewhere, those inside another included, and each act with one of its other fields gone. */
function shorter(acts: readonly Act[]): (readonly Act[])[] {
  const put = (i: number, xs: readonly Act[]): readonly Act[] => [...acts.slice(0, i), ...xs, ...acts.slice(i + 1)];
  return acts.flatMap((a, i) => {
    const o = a as unknown as Readonly<Record<string, unknown>>;
    const nested = HOLDS_ACTS.filter((f) => o[f] !== undefined);
    return [
      put(i, []),
      ...nested.map((f) => put(i, o[f] as readonly Act[])),
      ...Object.keys(o).filter((f) => f !== "do").map((f) => put(i, [Object.fromEntries(Object.entries(o).filter(([k]) => k !== f)) as unknown as Act])),
      ...nested.flatMap((f) => shorter(o[f] as readonly Act[]).map((inner) => put(i, [{ ...o, [f]: inner } as unknown as Act]))),
    ];
  });
}

/** Every train a step smaller than this one. */
function* smaller(t: AnyTrain): Generator<AnyTrain> {
  const moves = t.moves ?? [];
  const without = <T>(xs: readonly T[], i: number): readonly T[] => xs.filter((_, k) => k !== i);
  for (let i = 0; i < moves.length; i++) yield { ...t, moves: without(moves, i) };
  for (let i = 0; i < t.fittings.length; i++) yield { ...t, fittings: without(t.fittings, i) };
  for (const k of Object.keys(t.riders)) yield { ...t, riders: Object.fromEntries(Object.entries(t.riders).filter(([f]) => f !== k)) };
  for (const f of ["cinders", "lying", "heat", "drag", "block"] as const) if (t[f] !== 0) yield { ...t, [f]: 0 };
  if (t.boarder !== null) yield { ...t, boarder: null };
  const card = (i: number, c: Partial<AnyCard>): AnyTrain => ({ ...t, cards: t.cards.map((x, k) => (k === i ? { ...x, ...c } : x)) });
  for (const [i, c] of t.cards.entries())
    for (const face of ["played", "coupled"] as const) {
      const acts = c[face][c.tier];
      if (acts.length > 0) yield card(i, { [face]: [[], []] });
      if (acts.length > 0) for (const less of shorter(acts)) if (sideProblem(less, face) === null) yield card(i, { [face]: [less, less] });
    }
  for (const [i, rules] of t.fittings.entries()) for (const less of shorter(rules)) if (rulesProblem(less) === null) yield { ...t, fittings: t.fittings.map((r, k) => (k === i ? (less as readonly Rule[]) : r)) };
  for (const [i, c] of t.cars.entries()) {
    if (c.alight > 0) yield { ...t, cars: t.cars.map((x, k) => (k === i ? { ...x, alight: 0 } : x)) };
    if (c.cows > 0) yield { ...t, cars: t.cars.map((x, k) => (k === i ? { ...x, cows: 0 } : x)) };
  }
  if (t.cars.length > 0) yield { ...t, cars: t.cars.slice(0, -1) };
}

/** The least train found with the same trouble. */
export function smallest(t: AnyTrain, wrong: Wrong): { readonly train: AnyTrain; readonly wrong: Wrong } {
  let best = { train: t, wrong };
  for (let left = 1500; left > 0; ) {
    let less: typeof best | null = null;
    for (const next of smaller(best.train)) {
      if (left-- <= 0) break;
      const r = runTrain(next);
      if (r.wrong?.kind !== wrong.kind) continue;
      less = { train: next, wrong: r.wrong };
      break;
    }
    if (less === null) break;
    best = less;
  }
  return best;
}

/** A train as a line to read: its cards that say anything, with their numbers. */
export function drawn({ train: t, wrong }: { readonly train: AnyTrain; readonly wrong: Wrong }): string {
  const cards = t.cards.flatMap((c, i) => (c.played[c.tier].length + c.coupled[c.tier].length === 0 ? [] : [`    ${i + 1}${c.tier === 1 ? "+" : ""} (${c.cost[c.tier]}) played ${JSON.stringify(c.played[c.tier])} coupled ${JSON.stringify(c.coupled[c.tier])}`]));
  const { cards: _, fittings, moves, ...rest } = t;
  return [`${wrong.kind}`, `    ${wrong.move}: ${wrong.what}`, `    ${wrong.stack}`, ...cards, ...fittings.map((f) => `    fitting ${JSON.stringify(f)}`), `    ${JSON.stringify(rest)}`, `    moves ${JSON.stringify(moves)}`].join("\n");
}
