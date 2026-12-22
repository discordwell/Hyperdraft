// The fall's worth (T4 unit fall-value; the architect's headers, 2026-12-19; 6.1 `value`, `progress`). In health, sized
// from the game's own rules and never fitted to a win rate: the hunter's health left; kin power; each follower's power
// and toughness over the turns the hunt has left, less what the kin left untapped would stop of its next strike (a kin
// that struck or ate is tapped and lets her through: the race Magic's tapping makes); the fall by who eats next. A won leaf (`wonValue`) carries only
// what the run keeps: the fall's state is gone when the fight ends (promise 18), so it is 0 but the catch's deeds.
// `runWorth` prices the run's resource, a card's worth to a deck by its colours against the deck's sources, at the
// game's `tuning.runWorth`, as a multiple of the module's own price. Reads and writes nothing else.
//
// The leaf is the chassis's (sim eval.ts `evaluate`), read after the hunt's turn and before her next turn's start: it
// already counts her health at 1, each foe's health at FOE_HP and 4 for each foe standing. The fall adds only what the
// chassis cannot see, in its unit, after the leaf the T3 simulation played (synthesis 15; its searching player won 90%
// of J4 with it): the hunter's health at HUNTER_PRICE in all; the hunt's growth (Grown on the hunter, a kin's
// power) as the hits to come; each follower's lasting power over the turns the hunt has left (power times the turns it
// would take her floor to fell the hunter, at most HORIZON, at DISC), its toughness, and its body; Tend, Gulp and the
// Vent Keeper's engines; the fall for her when she can eat it or vent it, and against her when a foe eats; her hand and
// her laid sources. Its constants are the simulation's, each named below with what it reads. Run-carried, it has only
// the deeds (12): `wonValue`'s, `runWorth` times their catch at the chassis's price of catch.
//
// `cardWorth` and `relicWorth` price one play and one fight in the same unit for the run policy (core mechanic.ts):
// each clause, keyword and rule at what it does over a fight of the simulation's length, the fall at its typical size.
// Hot Plume is the strongest card on the whale (LN2075): its number is the fall, and the whale opens on 20 (test/value).

import type { CardId, EncSim, EnemyUid, Game, RelicId } from "../../../../packages/core/src/index.ts";
import { opsIn, patternOf } from "../../../../packages/core/src/index.ts";
import type { Clause, FallAmount, FallFace, FallState, Follower, KeepsakeRule, Keyword, Static, Trigger } from "../types.ts";
import { FALL } from "../types.ts";
import { cardOf, caseOf, faceAt, foeOf, keepsakeOf } from "./data.ts";
import { FRY_FACE, faceOfFollower, foePowerOf, gulpOf, pumpOf, staticsOfFollower, theHunter, toughnessOf } from "./floor.ts";
import { ventEach } from "./observe.ts";
import { blocksNow, isKin, keywordN, strikePower, strikerThrough } from "./round.ts";
import { deedDone } from "./run.ts";
import { fallTuning } from "./tuning.ts";

// ---- the leaf's prices (the T3 simulation's leaf, synthesis 15; sim.mjs `leaf`'s W) -----------------------------------

/** The chassis leaf's price of a point of a foe's health (sim EVAL_WEIGHTS.enemyHp): what the fall adds to, never repeats. */
export const FOE_HP = 0.6;
/** The fall's price of a point of the hunter's health (the simulation's 0.9): its fall ends the fight and every kin flees. */
export const HUNTER_PRICE = 0.9;
/** A point of the hunter's strike Grown, over the hits it has left (the simulation's 3). */
export const HUNTER_GROWN = 3;
/** A point of a kin's power: what it deals her side each turn it stands (the simulation's 1.4). */
export const KIN_POWER = 1.4;
/** The most turns a follower's strikes are counted ahead, and what a later strike counts for beside one now. */
export const HORIZON = 4;
export const DISC = 0.6;
/** A point of a follower's toughness (a guard's worth), and a body on her side. */
export const TOUGH = 0.4;
export const BODY = 1;
/** A point of Gulp: food taken as it strikes. */
export const GULP = 0.5;
/** A food in the fall to her when she can eat it, and against her when a foe eats it. */
export const FALL_MINE = 0.35;
export const FALL_FOE = 0.3;
/** The share of a vented food's damage a Keeper on the floor counts for the fall (the simulation's 1.6 x 0.9 at Vent 4). */
export const KEEPER_SHARE = 0.4;
/** Food the tenders put down a turn that the Keeper counts on, at most (the simulation's 3). */
export const KEEPER_FEED = 3;
/** A card in her hand, a source in her hand, a source laid. */
export const HAND_CARD = 1;
export const HAND_SOURCE = 0.3;
export const SOURCE_LAID = 2;
/** The chassis's price of catch, in health (sim EVAL_WEIGHTS.optionalGold: ten catch about one health). */
export const CATCH = 0.1;

/** The fall's parts at a leaf, each in health, as `fallValue` sums them (the tests read them one by one). */
export type FallParts = {
  readonly hunter: number;
  readonly kin: number;
  readonly followers: number;
  readonly fall: number;
  readonly hand: number;
  readonly sources: number;
};

/** A foe's moves (its pattern's actions), or none. */
const movesOf = (es: EncSim, uid: EnemyUid) => patternOf(es.game, es, { actor: "enemy", uid })?.actions ?? [];

/** Whether a foe's moves hold an Eat: what is left in the fall is food for it. */
const eats = (es: EncSim, uid: EnemyUid): boolean => movesOf(es, uid).some((a) => opsIn(a.effect).some((op) => op.op === "mech" && op.id === FALL && op.ev === "eat"));

/** The share of a foe's moves that strike. */
function strikeShare(es: EncSim, uid: EnemyUid): number {
  const moves = movesOf(es, uid);
  return moves.length === 0 ? 0 : moves.filter((a) => opsIn(a.effect).some((op) => op.op === "attack")).length / moves.length;
}

/** Whether a follower vents what her side put down at the turn's end (the Vent Keeper). */
const isKeeper = (game: Game, f: Follower): boolean =>
  (faceOfFollower(game, f).triggers ?? []).some((t) => t.when === "turnEnd" && t.does.some((c) => c.do === "vent" && c.n === "putDown"));

/** The fall's parts at a leaf (see the header); 0 each where the fight has no hunter. */
export function fallParts(es: EncSim, s: FallState): FallParts {
  const { game } = es;
  const hunterUid = theHunter(es);
  const hunter = hunterUid === null ? null : es.enc.enemies.find((e) => e.uid === hunterUid) ?? null;
  const H = hunter === null ? 0 : Math.max(0, hunter.hp);
  const hunterGrown = hunterUid === null ? 0 : (s.grown[String(hunterUid)] ?? 0);
  let hunterPart = -(HUNTER_PRICE - FOE_HP) * H - HUNTER_GROWN * hunterGrown;

  let kinPart = 0;
  for (const e of es.enc.enemies) if (e.hp > 0 && isKin(es, e)) kinPart -= KIN_POWER * foePowerOf(es, s, e);

  // A follower's lasting power: its strike with the whole floor striking (Shoal, Lantern Shark), this round's pump off.
  const all = s.followers;
  const lasting = (f: Follower) => Math.max(0, strikePower(es, s, f, all) - pumpOf(s, f).power);
  const P = all.reduce((n, f) => n + lasting(f), 0);
  const turns = Math.max(1, Math.min(HORIZON, H / Math.max(1, P)));
  const perPower = HUNTER_PRICE * turns * DISC;
  // The hunt's printed strikes over the turns it has left: a floor that fells it sooner takes fewer (the simulation's
  // leaf saw no worth in a sooner kill once the floor could fell it inside HORIZON, so a bite was worth no more than a
  // strike; this unit's change, test/value.test.ts).
  if (hunter !== null) hunterPart -= DISC * turns * strikeShare(es, hunter.uid) * (foeOf(game, hunter.enemy)?.power ?? 0);
  const keepers = all.filter((f) => isKeeper(game, f));
  const tendAll = all.reduce((n, f) => n + keywordN(game, f, "tend"), 0);
  const fallWorth = keepers.length > 0 ? Math.max(FALL_MINE, ventEach(es) * HUNTER_PRICE * KEEPER_SHARE) : FALL_MINE;
  let followers = 0;
  for (const f of all) {
    const tough = Math.max(0, toughnessOf(es, s, f) - pumpOf(s, f).toughness);
    followers += lasting(f) * perPower + tough * TOUGH + BODY;
    followers += gulpOf(es, f) * GULP + keywordN(game, f, "tend") * fallWorth;
    if (keepers.includes(f)) followers += Math.min(KEEPER_FEED, tendAll) * ventEach(es) * perPower * DISC;
    // The Pelican Eel: its next bites are bigger than +1/+1 (the simulation's 2 toughness and a power ahead).
    if (staticsOfFollower(game, f).some((st) => st.st === "gulpBites")) followers += 2 * TOUGH + perPower;
  }

  // Her next strike meets the kin that are untapped then: those that neither struck nor ate in the hunt's turn just past.
  const strikers = all.filter((f) => lasting(f) > 0);
  for (const b of blocksNow(es, s, strikers)) {
    const f = strikers.find((x) => x.id === b.striker)!;
    const kin = es.enc.enemies.find((e) => (e.uid as number) === b.kin)!;
    followers -= Math.min(lasting(f), strikerThrough(es, s, f, strikers) ? kin.hp : Infinity) * HUNTER_PRICE * DISC;
  }

  let fallPart = 0;
  if (all.length > 0 || keepers.length > 0) fallPart += s.fall * fallWorth;
  if (es.enc.enemies.some((e) => e.hp > 0 && foeOf(game, e.enemy) !== null && eats(es, e.uid))) fallPart -= s.fall * FALL_FOE;

  // A source held is a land drop to come: the first the next turn's, the second the turn after (each a laid source a
  // turn further off, at DISC a turn), never less than HAND_SOURCE. So a turn's pick of a card (F15 `pick`) takes a
  // source when she holds none, as a strong player does; laying one always beats holding it (2026-12-21, the draw).
  let hand = 0;
  let held = 0;
  for (const h of es.enc.piles.hand) {
    const inst = es.run.deck[h.uid];
    const fc = inst === undefined ? null : cardOf(game, inst.card);
    if (fc === null) continue;
    if (fc.kind !== "source") hand += HAND_CARD;
    else hand += Math.max(HAND_SOURCE, SOURCE_LAID * DISC ** ++held);
  }
  return { hunter: hunterPart, kin: kinPart, followers, fall: fallPart, hand, sources: s.sources.length * SOURCE_LAID };
}

const sumParts = (p: FallParts): number => p.hunter + p.kin + p.followers + p.fall + p.hand + p.sources;

export function fallValue(es: EncSim, s: FallState, runWorth?: number): number {
  if (es.enc.outcome === "victory") return fallWonValue(es, s, runWorth);
  return sumParts(fallParts(es, s)) + fallWonValue(es, s, runWorth);
}

/** The deeds a win now would have done (run.ts `deedDone`), at their catch, times `runWorth`. */
export function fallWonValue(es: EncSim, s: FallState, runWorth?: number): number {
  const deeds = caseOf(es.game, es.enc.caseId).deeds ?? [];
  const done = deeds.filter((d) => deedDone(s, d)).length;
  return done * fallTuning(es.game).deedPays * CATCH * (runWorth ?? 1);
}

/** The hunter's health lost, as a share; it never falls, since nothing heals the hunter (promise 8). */
export function fallProgress(es: EncSim, s: FallState): number {
  void s;
  const hunter = es.enc.enemies.find((e) => foeOf(es.game, e.enemy)?.role === "hunter");
  if (hunter !== undefined) return hunter.maxHp <= 0 ? 1 : Math.min(1, Math.max(0, 1 - Math.max(0, hunter.hp) / hunter.maxHp));
  return es.enc.defeated.some((d) => foeOf(es.game, d.enemy)?.role === "hunter") ? 1 : 0;
}

// ---- a card's and a keepsake's worth to the run policy ------------------------------------------------------------------

/** The fall a card meets, typically: a death puts its toughness in, at most 3 (rule 6). */
export const FALL_TYPICAL = 3;
/** What her side puts down in a turn, the inks of a fight, and the Shoal followers standing, typically. */
export const PUT_DOWN_TYPICAL = 1;
export const INKS_TYPICAL = 1;
export const SHOAL_TYPICAL = 2;
/** The strikes a follower makes in a fight it joins, and the turns of a fight (the simulation's fights ran about 10). */
export const STRIKES = 3;
export const TURNS = 10;
/** A point of toughness as a guard (block's prior weight beside damage's), a bite (+1/+1 till the fight ends), a food. */
export const GUARD = 0.9;
export const BITE = 2;
export const FOOD = 1;
/** A card drawn; each card a look shows past the one it takes, which is a draw; a mana, a strike stopped, a kin dazed, a glow. */
export const DRAW = 3;
export const LOOK = 0.5;
export const MANA = 2;
export const AWAY = 4;
export const DAZE = 2;
export const GLOW = 1;
/** A source: a mana every turn it stands. */
export const SOURCE_PLAY = 4;

const amountTypical = (a: FallAmount): number => {
  if (typeof a === "number") return a;
  const per = a.per === "inks" ? INKS_TYPICAL : a.per === "shoal" ? SHOAL_TYPICAL : a.per === "fall" ? FALL_TYPICAL : PUT_DOWN_TYPICAL;
  return (a.base ?? 0) + a.each * per;
};

/** One clause done once, in health. */
function clauseWorth(game: Game, c: Clause): number {
  const vent = fallTuning(game).vent;
  switch (c.do) {
    case "damage":
      return amountTypical(c.n) + (c.rich ?? 0) * FOOD;
    case "pump":
      return amountTypical(c.power) + 0.5 * amountTypical(c.toughness) + (c.eatsIfLives ?? 0) * BITE;
    case "fry":
      return c.n * faceWorth(game, FRY_FACE);
    case "daze":
      return c.n * DAZE;
    case "feed":
      return c.n * FOOD;
    case "sink":
      return 0;
    case "eat":
      return Math.min(c.n, FALL_TYPICAL) * BITE;
    case "double":
      return FALL_TYPICAL * FOOD;
    case "vent":
      return (c.n === "all" ? FALL_TYPICAL : c.n === "putDown" ? PUT_DOWN_TYPICAL : Math.min(amountTypical(c.n), FALL_TYPICAL)) * vent;
    case "glow":
      return GLOW;
    case "draw":
      return c.n * DRAW;
    case "look":
      return DRAW + (c.n - 1) * LOOK;
    case "mana":
      return c.any * MANA;
    case "away":
      return AWAY + (c.draws ?? 0) * DRAW;
    case "returnEaten":
      return FOOD;
    case "inkLine":
      // Each inked turn with a strike for the rest of the fight: the typical inks, a turn in two of them inked.
      return c.each * INKS_TYPICAL * STRIKES * 0.5;
  }
}

function keywordWorth(k: Keyword, power: number): number {
  switch (k.kw) {
    case "shoal":
      return SHOAL_TYPICAL * 0.5 * STRIKES;
    case "through":
      return 0.25 * power * STRIKES;
    case "gulp":
      return k.n * STRIKES * 0.5 * BITE;
    case "rich":
      return k.n * FOOD;
    case "tend":
      return k.n * STRIKES * FOOD;
    case "shell":
      return k.n * STRIKES * 0.5;
  }
}

function staticWorth(st: Static, power: number): number {
  switch (st.st) {
    case "shoalStrikers":
      return st.power * SHOAL_TYPICAL * 0.5 * STRIKES;
    case "gulpBites":
      return st.each * BITE;
    case "ready":
      return power;
    case "ventFirst":
      return 1;
  }
}

/** How often a trigger fires in a fight its follower joins. */
function firesOf(tr: Trigger): number {
  switch (tr.when) {
    case "joins":
    case "dies":
    case "eats":
    case "shoalStrike":
      return 1;
    case "strikes":
      return tr.strikesWith === undefined ? STRIKES : 1;
    case "turnEnd":
    case "survives":
      return STRIKES;
  }
}

/** A face's worth: a follower's body over its strikes and guards, its rules, and what a trick does. */
function faceWorth(game: Game, face: FallFace): number {
  const power = face.body?.power ?? 0;
  const body = face.body === undefined ? 0 : power * STRIKES + face.body.toughness * GUARD + BODY;
  const keywords = (face.keywords ?? []).reduce((n, k) => n + keywordWorth(k, power), 0);
  const statics = (face.statics ?? []).reduce((n, st) => n + staticWorth(st, power), 0);
  const triggers = (face.triggers ?? []).reduce((n, tr) => n + firesOf(tr) * tr.does.reduce((m, c) => m + clauseWorth(game, c), 0), 0);
  const does = (face.does ?? []).reduce((n, c) => n + clauseWorth(game, c), 0);
  return body + keywords + statics + triggers + does;
}

/** A card's worth to the run policy: one play through the fall, in health. */
export function fallCardWorth(game: Game, card: CardId, upgraded: boolean): number {
  const fc = cardOf(game, card);
  if (fc === null) return 0;
  const face = faceAt(game, fc, upgraded ? 1 : 0);
  if (fc.kind === "source") return SOURCE_PLAY + (fc.source?.onLay ?? []).reduce((n, c) => n + clauseWorth(game, c), 0);
  return faceWorth(game, face);
}

/** A keepsake's rule over a fight, in health; 0 for the ink's two (the ink prices them) and for Mussel Shell, core's most health. */
function ruleWorth(game: Game, k: KeepsakeRule): number {
  const t = fallTuning(game);
  switch (k.k) {
    case "firstDeathFeeds":
      return k.n * FOOD;
    case "combOfLight":
      return k.n * 2 * FOOD;
    case "firstStrikerThrough":
      return TURNS * 0.25 * STRIKES * 0.5;
    case "hollowStone":
      return k.gulp * STRIKES * FOOD;
    case "ventMore":
      return k.n * FALL_TYPICAL;
    case "shoalMore":
      return t.keepsPlace === "cost" ? (k.n - 1) * SHOAL_TYPICAL * 0.5 * STRIKES : 0;
    case "blot":
      return INKS_TYPICAL * 2 * FOOD;
    case "firstStrikerFight":
      return k.power + 1;
    case "alwaysGlow":
      return TURNS * GLOW * 0.2;
    // The slice's ten more (content/keepsakes.ts), each as its kin above is priced.
    case "tendMore":
      return k.n * PUT_DOWN_TYPICAL * FOOD;
    case "deathsFeed":
      return k.n * STRIKES * FOOD * 0.5;
    case "fryAtStart":
      return k.n * 2 * BODY;
    case "twoColours":
      return k.n * TURNS * FOOD * FALL_MINE;
    case "gulpMore":
      return k.n * STRIKES * GULP;
    case "gulpAny":
      return STRIKES * FOOD;
    case "shoalVent":
      return k.n * t.vent * TURNS * 0.1;
    case "theirDeadMine":
      return PUT_DOWN_TYPICAL * FOOD;
    case "inkedVent":
      return k.n * t.vent * INKS_TYPICAL;
    case "eatMore":
      return k.n * STRIKES * BITE * 0.5;
    case "ventKin":
      return k.n * FALL_TYPICAL * KIN_POWER;
    case "mostHealth":
    case "oldShell":
    case "squirt":
      return 0;
  }
}

/** A keepsake's worth a fight, in health; 0 for a relic the fall does not read. */
export function fallRelicWorth(game: Game, relic: RelicId): number {
  const data = keepsakeOf(game, relic);
  const rule = data === null ? undefined : (data as { readonly [FALL]?: KeepsakeRule })[FALL];
  return rule === undefined ? 0 : ruleWorth(game, rule);
}
