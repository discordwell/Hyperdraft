// The train's worth where a search stops (unit `value`; synthesis 6.1 `value`; X4-contract "A module's value at the
// search's leaf"), in the leaf's unit, one point of Daisy's health, priced from the game's own rules and never fitted to
// a win rate. The leaf is after the foes' turn and before the next draw, so the next run is past it: the player sees
// the train only here.
//
// The leaf (packages/sim/src/eval.ts `evaluate`) already charges each foe standing `FOE_HP` a point of health and
// `FOE_ALIVE` for standing at all: the price of the fight still to fight. What the train does past the leaf lowers that
// price, and this prices each part of it by playing the train's own runs on a copy, through the run's own rules
// (`run.ts` `runTrain`, `acts.ts`, `foes.ts` `settleFoes`) over a port that writes nothing (`dryPort`):
//
// - The runs left: the next run, then one a turn, the hand's damage a turn (`HandRates`) dealt between them, until no
//   foe stands or `HORIZON` runs. Each run is the train as it stands at the leaf: its Heat, its Drag, its boarders and
//   its hooked cards (a car Drag or a boarder stops does not fire; a hooked card's car is not on the train), and a foe
//   that falls takes its Drag and its boarder with it. Past the next run, a free flatcar takes a car of Drag: what is
//   laid at the back is what sits out (3.7, the answer the player always holds), and the car laid there is not priced
//   (it is not on the train yet). So the next run pays the whole Drag, and a later one only what free flatcars cannot
//   take: a train with nowhere to put a car keeps its Drag until a highball. The health the runs take is priced at
//   `FOE_HP` a point: never more than the foes have, so a hit never lowers the leaf (a point dealt now is a point the
//   train no longer has to deal, at most). A foe the next run fells sheds its `FOE_ALIVE`. The copy plays the foes'
//   own rules where they decide where the train's hits land: what the engine sends off leaves the copy (`settleFoes`:
//   the Town's models as it falls, the hook car under fork F6's arms `run` and `flatcar`), so the runs end where the
//   fight does; and between runs the Company Town makes its one move (foes.ts `town`: its next model, bigger than the
//   last, while fewer than `townModels` stand). While the Town stands, a run's hits on a model take nothing the fight
//   needs (`replaced`: the Town builds another), a model the next run fells sheds its `FOE_ALIVE`, and a felled model
//   stays down for the rest of its run, so the car's next hit lands where the train aims next, on the Town once no
//   model stands.
// - Heat at what the spenders make of it: the train's in the runs (a Steam Hammer turns 2 Heat into 12), and the
//   hand's each turn after its run, at the share of turns the hand plays one (`HandRates.spend`, `perHeat`, `blast`): a
//   played Steam Hammer's 12 for 2 Heat over its 4 without. None where no card of the fight spends it.
// - The energy and the cards the runs bring at the plays they add to the hand (`extraPlays`), whose damage is the
//   train's and whose Block counts with the train's.
// - Block at the share of the foes' hits the train's Block meets (`blockShare`: the next turn's against the shown hits
//   and a later turn's against their hits on average, alike), of the price the leaf charges for what the runs leave of
//   the foes' health: a train that meets every hit makes the rest of the fight cost nothing.
// - The health the runs cost: a run's loss of health, and Runaway Boiler's clause at each turn's end on the Heat left,
//   never more than Daisy has.
// - What the fight carries into the run is nothing under the built arms (promise 17: lingering earns nothing), so
//   `runWorth` multiplies only the hooked cards' worth to the deck under fork F6's arms `run` and `flatcar` (`hooked`),
//   and nothing else.
//
// Its size is checked by behaviour (test/value.test.ts): with it the reference player lays Coal Shovel ahead of Steam
// Hammer on turn 1 of section 9's fight, lays a car behind the Hammer to take the Drag on turn 2 where a player without
// it leaves the Hammer to sit out, and highballs through Drag 2 where one without it never does; and the share of turns
// it lays a card sits between none and all. (The plain search lays the Shovel ahead of the Hammer on turn 1 too: there
// both lines tie at its leaf.) It costs about 40 microseconds a leaf on the probe pack.

import type { CardUid, EncSim, Op, StatusStacks } from "../../../../packages/core/src/index.ts";
import { computeHit, defOf, faceOf, hitFactors, mechDraw, statusTableOf } from "../../../../packages/core/src/index.ts";
import type { Act, AshState, CardData, FoeView, HandCard, TrainCtx, TrainPort, TrainState, TrainTuning } from "../types.ts";
import { ASH } from "../types.ts";
import { hearOpeningDraw } from "./acts.ts";
import { enemyOpApply, settleFoes } from "./foes.ts";
import { aimOf } from "./aim.ts";
import { ctxOf } from "./port.ts";
import { freshTurn, runTrain } from "./run.ts";

/** The leaf's price of a point of a foe's health, and of a foe standing (packages/sim/src/eval.ts `EVAL_WEIGHTS.enemyHp`, `enemyAlive`); its Block at half. */
export const FOE_HP = 0.6;
export const FOE_ALIVE = 4;
const FOE_BLOCK = 0.5;
/**
 * The most runs priced: the mechanic's simulation's searching player looks this many turns ahead (the T3 synthesis's
 * `sim.mjs` `SP.horizon`). A fight the train and the hand cannot end is priced no further: its runs' Heat, energy and
 * cost past this many are not counted.
 */
export const HORIZON = 12;
/** The chassis's money at the leaf's price (eval.ts `EVAL_WEIGHTS.optionalGold`) and its common card's price, which a game's own prices are read against. */
const CHASSIS_DOLLAR = 0.1;
const CHASSIS_COMMON = 50;
/** A Runaway Boiler's clause, a turn after the run, is read on the Heat left: the fitting that lowers it. */
const BRASS_BOILER = "brass_boiler";
/** The Cinder's kind in a `HandCard` and in the port's `card` (port.ts). */
const CINDER_KEY = "cinder";

/**
 * The hand's play a turn, read from the fight's cards that are not on the train (and not junk): a play's damage and Block
 * on average, its cost, and how many the turn's energy plays of the cards drawn.
 */
export type HandRates = {
  /** A play's damage and Block on average (its Played face at its tier: a spend at its else, a count it reads at none). */
  readonly dmg: number;
  readonly block: number;
  /** A play's cost on average. */
  readonly cost: number;
  /** The cards a turn draws, and the plays its energy makes of them. */
  readonly draw: number;
  readonly plays: number;
  /**
   * The train's Heat the hand spends a turn: the Heat its fixed spenders take on average (each at the share of turns it
   * is played) and the damage each such Heat adds over the spender's else; the share of the Heat left a share-of-Heat
   * spender takes (Firebox Blast: all of it, or half) and the damage each such Heat deals.
   */
  readonly spend: number;
  readonly perHeat: number;
  readonly blast: number;
  readonly blastPer: number;
};

/** What a leaf is, past the train's state: the hand's rates, the next turn's energy and draw, the foes' Block and shown hits, and the Cinders the next hand holds. */
export type Leaf = {
  readonly hand: HandRates;
  readonly energy: number;
  /** Cards the draw pile and the discard pile hold past the next hand: what a car's draw can still take. */
  readonly drawable: number;
  /** Each foe's Block now, by uid. */
  readonly foeBlock: Readonly<Record<number, number>>;
  /** The foes' shown hits on Daisy and her cars, and their hits on average over their moves (when nothing is shown). */
  readonly hits: number;
  readonly typicalHits: number;
  /** The Cinders the next hand holds: those the ash puts on top of the draw, and those already near the top. */
  readonly cinders: number;
  /** Daisy's health: the most the runs can cost. */
  readonly hp: number;
};

/** One run on the copy: the health it took, the Block, energy and cards it gave, and the health it and its turn's end cost. */
export type Ran = { dmg: number; felled: number; energy: number; draws: number; hpLost: number; block: number };
const freshRan = (): Ran => ({ dmg: 0, felled: 0, energy: 0, draws: 0, hpLost: 0, block: 0 });

/** The plays a run's energy and cards add to the hand: energy at a play's cost, a card at the share of a hand the energy plays; never more than the cards held. */
export function extraPlays(h: HandRates, energy: number, cards: number): number {
  const fromEnergy = h.cost > 0 ? Math.max(0, energy) / h.cost : 0;
  const fromCards = h.draw > 0 ? (cards * h.plays) / h.draw : 0;
  return Math.max(0, Math.min(fromEnergy + fromCards, h.draw + cards - h.plays));
}

/** The share of the foes' hits a Block meets: of the shown hits, or of their hits on average when none is shown. */
export function blockShare(block: number, hits: number, typicalHits: number): number {
  const of = hits > 0 ? hits : typicalHits;
  return of > 0 ? Math.min(1, Math.max(0, block) / of) : 0;
}

/**
 * Whether a standing foe's health is not the fight's: a Company Town's model while the Town stands (promise 20: they
 * leave with it; `townModels`). The Town builds another as they fall, so a hit on one takes nothing the fight needs.
 * `standing`: the foes standing now.
 */
export function replaced(standing: readonly FoeView[], uid: number): boolean {
  return standing.some((f) => f.uid === uid && f.role === "model") && standing.some((f) => f.role === "town");
}

/**
 * A port that reads the fight through `real` and writes nothing: every write lands in the copy's own foes, hand and
 * tally. Its foes are those standing, with the health the copy has left them; a hit meets a foe's Block, then its health,
 * and a foe at 0 is down. A hit on a `replaced` foe takes nothing tallied, though a fell is tallied. A foe sent off
 * leaves, tallied as felled; one brought in (the Town's next model) stands where its train data says (`foe`).
 */
function dryPort(real: TrainPort, leaf: Leaf, foes: FoeView[], hp: Map<number, { hp: number; block: number }>, at: { ran: Ran; hand: HandCard[]; drawn: number }, foe: TrainCtx["foe"]): TrainPort {
  const standing = () => foes.filter((f) => (hp.get(f.uid)?.hp ?? 0) > 0);
  const views = () => standing().map((f) => ({ ...f, hp: hp.get(f.uid)!.hp }));
  const none = (): void => {};
  return {
    foes: views,
    hand: () => at.hand,
    energy: () => leaf.energy + at.ran.energy,
    block: () => at.ran.block,
    card: (uid) => real.card(uid),
    fittings: () => real.fittings(),
    over: () => standing().length === 0,
    hit: (uid, n) => {
      const x = hp.get(uid);
      if (x === undefined || x.hp <= 0 || n <= 0) return 0;
      const met = Math.min(x.block, n);
      x.block -= met;
      const took = Math.min(x.hp, n - met);
      if (!replaced(views(), uid)) at.ran.dmg += took;
      x.hp -= took;
      if (x.hp === 0) at.ran.felled += 1;
      return took;
    },
    gainBlock: (n) => {
      at.ran.block += n;
    },
    loseBlock: (n) => {
      at.ran.block = Math.max(0, at.ran.block - n);
    },
    draw: (n) => {
      const drew = Math.max(0, Math.min(n, leaf.drawable - at.drawn));
      at.drawn += drew;
      at.ran.draws += drew;
      return drew;
    },
    gainEnergy: (n) => {
      at.ran.energy += n;
    },
    spendEnergy: (n) => {
      at.ran.energy -= n;
    },
    loseHp: (n) => {
      at.ran.hpLost += n;
    },
    couple: none,
    toHand: none,
    toDiscard: none,
    burn: (uid) => {
      at.hand = at.hand.filter((c) => c.uid !== uid);
    },
    strength: none,
    addFoe: (key, health) => {
      const uid = Math.max(0, ...foes.map((f) => f.uid)) + 1;
      const d = foe(key);
      foes.push({ uid, key, hp: health, maxHp: health, at: d?.at ?? "ahead", role: d?.role ?? null, names: [] });
      hp.set(uid, { hp: health, block: 0 });
      return uid;
    },
    sendOff: (uids) => {
      for (const uid of uids) {
        const x = hp.get(uid);
        if (x === undefined || x.hp <= 0) continue;
        x.hp = 0;
        at.ran.felled += 1;
      }
    },
    emit: none,
    foeHit: () => 0,
  };
}

/** The train's free flatcars. */
const freeOf = (s: TrainState): number => Math.max(0, s.flatcars - Object.values(s.cars).filter((uid) => uid !== undefined).length);

/** The flatcars the foes' shown intents name, as `turn.named` keeps them. */
const namedBy = (foes: readonly FoeView[]): string[] => [...new Set(foes.flatMap((f) => f.names))].sort((a, b) => a - b).map(String);

/** A copy of the train on the leaf's fight, whose runs write nothing: its state, its foes' health and Block, its port and its tally. */
type Copy = { readonly s: TrainState; readonly hp: Map<number, { hp: number; block: number }>; readonly ctx: TrainCtx; readonly at: { ran: Ran; hand: HandCard[]; drawn: number } };

function copyOf(base: TrainCtx, leaf: Leaf, foes: readonly FoeView[], health: (f: FoeView) => number): Copy {
  const s = JSON.parse(JSON.stringify(base.s)) as TrainState;
  const hp = new Map(foes.map((f) => [f.uid, { hp: health(f), block: leaf.foeBlock[f.uid] ?? 0 }]));
  const cinders: HandCard[] = Array.from({ length: Math.max(0, Math.floor(leaf.cinders)) }, (_, i) => ({ uid: -1 - i, key: CINDER_KEY, cinder: true, cost: 1 }));
  const at = { ran: freshRan(), hand: cinders, drawn: 0 };
  return { s, hp, at, ctx: { ...base, s, port: dryPort(base.port, leaf, [...foes], hp, at, base.foe) } };
}

/**
 * Run `k` of a copy (0 the next), from the next turn's start as the module plays it (index.ts `hooks.turnStart`,
 * `hooks.afterDraw`): the turn's tally fresh, the hand drawn, the cars that hear the third card drawn, the run, then what
 * follows a foe's fall; then the turn's end's Runaway Boiler clause on the Heat left. Past the next run, a free flatcar
 * takes a car of Drag (the header). Returns the run's tally.
 */
function runOf(c: Copy, leaf: Leaf, k: number, named: readonly string[]): Ran {
  const { s, ctx, at } = c;
  at.ran = freshRan();
  if (k > 0) at.hand = [];
  if (k === 1) s.drag = Math.max(0, s.drag - freeOf(s));
  s.turn = freshTurn();
  s.turn.drawn = leaf.hand.draw;
  s.turn.named = [...named];
  hearOpeningDraw(ctx);
  runTrain(ctx, "run");
  settleFoes(ctx);
  const every = ctx.port.fittings().has(BRASS_BOILER) ? ctx.t.brassBoiler : ctx.t.boilerEvery;
  if (every > 0) at.ran.hpLost += s.turn.boilers * Math.floor(s.heat / every);
  return at.ran;
}

/** A turn's Block from a run: its own, and the added plays' (`extraPlays`) at the hand's Block a play. */
const blockOf = (r: Ran, h: HandRates): number => r.block + extraPlays(h, r.energy, r.draws) * h.block;

/**
 * The runs past the leaf, played on a copy: each run's tally (`Ran`, its turn's end's Runaway Boiler clause in its
 * `hpLost`), the health the runs, the plays they added and the hand's spending of their Heat took (`dealt`), the foes
 * the next run fells, and the foes' health at the leaf (Block at half, as the leaf prices it). Beside them, the share of
 * the foes' hits the train's Block meets (`share`), read on a second copy whose foes never fall, so it is the train's
 * and not the foes' health's: the mean of the next turn's (its run against the shown hits) and a later turn's (the
 * next run after, against the foes' hits on average), each with the Block of the plays the run added. Pure over
 * `base.port`'s reads (its state is copied, never written), so a test gives it a fake fight.
 */
export function playRuns(base: TrainCtx, leaf: Leaf): { readonly runs: readonly Ran[]; readonly dealt: number; readonly felled: number; readonly share: number; readonly health: number } {
  const foes = base.port.foes();
  const health = foes.reduce((n, f) => (replaced(foes, f.uid) ? n : n + f.hp + FOE_BLOCK * (leaf.foeBlock[f.uid] ?? 0)), 0);
  const named = namedBy(foes);
  const c = copyOf(base, leaf, foes, (f) => f.hp);
  const perTurn = leaf.hand.plays * leaf.hand.dmg;
  /** Where the hand's hits land: where the train's do, but past a model to its Town, where a played attack is aimed (promise 18). */
  const handAim = (): number | null => {
    const foe = aimOf(c.ctx);
    const now = c.ctx.port.foes();
    return foe === null || !replaced(now, foe) ? foe : (now.find((f) => f.role === "town")?.uid ?? null);
  };

  /** The hand's damage on the foes it aims at, in turn; returns what it took. */
  const handHit = (n: number): number => {
    let left = n;
    let took = 0;
    for (let guard = 0; left > 0 && guard < foes.length; guard++) {
      const foe = handAim();
      if (foe === null) break;
      const x = c.hp.get(foe)!;
      const t = Math.min(x.hp, left);
      x.hp -= t;
      left -= t;
      took += t;
    }
    return took;
  };

  const runs: Ran[] = [];
  let dealt = 0;
  for (let k = 0; k < HORIZON && !c.ctx.port.over(); k++) {
    // The run's tally as the run leaves it: the hand's fells after it are not the run's.
    const ran = { ...runOf(c, leaf, k, named) };
    runs.push(ran);
    // The hand: the plays the run added are the train's, and the train's Heat its spenders spend; then its own plays.
    const fixed = Math.min(c.s.heat, leaf.hand.spend);
    const blasted = (c.s.heat - fixed) * Math.min(1, leaf.hand.blast);
    c.s.heat -= fixed + blasted;
    dealt += ran.dmg + handHit(extraPlays(leaf.hand, ran.energy, ran.draws) * leaf.hand.dmg + fixed * leaf.hand.perHeat + blasted * leaf.hand.blastPer);
    handHit(perTurn);
    settleFoes(c.ctx);
    // The foes' turn: the Company Town's one move builds its next model while fewer than `townModels` stand. Its shelling
    // lands nothing on the copy (`foeHit`): the Block share prices the foes' hits.
    for (const f of c.ctx.port.foes()) if (f.role === "town") enemyOpApply(c.ctx, "town", 0, f.uid);
    // A foe's Block lasts to its own turn.
    for (const x of c.hp.values()) x.block = 0;
  }

  // The train's Block, on a copy whose foes stand through both runs.
  const steady = copyOf(base, leaf, foes, () => Number.MAX_SAFE_INTEGER);
  const next = foes.length === 0 ? 0 : blockShare(blockOf(runOf(steady, leaf, 0, named), leaf.hand), leaf.hits, leaf.typicalHits);
  const later = foes.length === 0 ? 0 : blockShare(blockOf(runOf(steady, leaf, 1, named), leaf.hand), 0, leaf.typicalHits);
  return { runs, dealt, felled: runs[0]?.felled ?? 0, share: (next + later) / 2, health };
}

/**
 * The worth of the runs past the leaf (the header's first five parts): the health they take at `FOE_HP`, a foe the next
 * run fells at `FOE_ALIVE`, the train's Block at its share of the foes' hits of the price of what the runs leave of the
 * foes' health, less the health they cost, which is never more than Daisy has (`leaf.hp`): a train that would burn her
 * out costs her the run, which the leaf's loss already prices.
 */
export function runsWorth(base: TrainCtx, leaf: Leaf): number {
  if (base.port.foes().length === 0) return 0;
  const p = playRuns(base, leaf);
  const costs = Math.min(Math.max(0, leaf.hp), p.runs.reduce((n, r) => n + r.hpLost, 0));
  return FOE_HP * p.dealt + FOE_ALIVE * p.felled + p.share * FOE_HP * Math.max(0, p.health - p.dealt) - costs;
}

// ---- the leaf read from the engine ------------------------------------------------------------------------------------

/** A Played face's damage and Block as the hand's rate reads it: a spend at its else, a count, a share of Heat or a burn at none (Heat and Cinders are the train's). */
function playedRate(acts: readonly Act[], foes: number): { readonly dmg: number; readonly block: number } {
  let dmg = 0;
  let block = 0;
  for (const a of acts) {
    if (a.do === "hit") dmg += a.n * (a.times ?? 1);
    else if (a.do === "hitAll") dmg += a.n * foes;
    else if (a.do === "block") block += a.n;
    else if (a.do === "spend" && a.else !== undefined) {
      const r = playedRate(a.else, foes);
      dmg += r.dmg;
      block += r.block;
    }
  }
  return { dmg, block };
}

/** The fight's cards a turn can draw: the hand, the draw pile and the discard pile (a coupled card stands in the exhausted pile). */
function drawnFrom(es: EncSim): CardUid[] {
  const p = es.enc.piles;
  return [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
}

/** What a Played face does with the train's Heat: a fixed spend (its Heat and the damage it adds over its else), and a share-of-Heat spend (the share and the damage a Heat). */
function heatUse(acts: readonly Act[], foes: number): { readonly heat: number; readonly adds: number; readonly share: number; readonly per: number } {
  let heat = 0;
  let adds = 0;
  let share = 0;
  let per = 0;
  for (const a of acts) {
    if (a.do === "spend") {
      heat += a.heat;
      adds += Math.max(0, playedRate(a.then, foes).dmg - playedRate(a.else ?? [], foes).dmg);
    } else if (a.do === "blast") {
      share += a.part === "all" ? 1 : 0.5;
      per = Math.max(per, a.per);
    }
  }
  return { heat, adds, share, per };
}

/** The hand's rates on a fight (`HandRates`), from its cards that are not junk, each read by its kind through the port. */
export function handRates(es: EncSim, port: TrainPort, data: (key: string) => CardData | null): HandRates {
  const { economy, tuning } = es.game.content;
  const foes = Math.max(1, es.enc.enemies.filter((e) => e.hp > 0).length);
  // The draw as the modules size it (the train's Long Siding takes one).
  const draw = mechDraw(es, tuning.draw);
  let n = 0;
  let dmg = 0;
  let block = 0;
  let cost = 0;
  const uses: ReturnType<typeof heatUse>[] = [];
  for (const uid of drawnFrom(es)) {
    const face = faceOf(es.game, es.run, uid);
    if (face === null) continue;
    const c = port.card(uid);
    const d = c.cinder ? null : data(c.key);
    const r = d === null ? { dmg: 0, block: 0 } : playedRate(d.played[c.tier > 0 ? 1 : 0], foes);
    if (d !== null) uses.push(heatUse(d.played[c.tier > 0 ? 1 : 0], foes));
    n += 1;
    dmg += r.dmg;
    block += r.block;
    cost += face.cost;
  }
  if (n === 0) return { dmg: 0, block: 0, cost: 0, draw, plays: 0, spend: 0, perHeat: 0, blast: 0, blastPer: 0 };
  const mean = cost / n;
  const plays = mean > 0 ? Math.min(draw, economy.energy / mean) : draw;
  // Each card is played on a share of turns: the plays a turn over the cards the fight draws from.
  const rate = plays / n;
  const spend = rate * uses.reduce((x, u) => x + u.heat, 0);
  const adds = rate * uses.reduce((x, u) => x + u.adds, 0);
  const blast = rate * uses.reduce((x, u) => x + u.share, 0);
  const blastWeight = uses.reduce((x, u) => x + u.share, 0);
  return {
    dmg: dmg / n,
    block: block / n,
    cost: mean,
    draw,
    plays,
    spend,
    perHeat: spend > 0 ? adds / spend : 0,
    blast,
    blastPer: blastWeight > 0 ? uses.reduce((x, u) => x + u.share * u.per, 0) / blastWeight : 0,
  };
}

/** A foe's shown move's hits as they will land (its Strength and Daisy's statuses read as a hit reads them), and its moves' hits on average. */
function hitsOf(es: EncSim, e: EncSim["enc"]["enemies"][number]): { readonly shown: number; readonly typical: number } {
  const def = es.game.content.enemies[e.enemy];
  if (def === undefined) return { shown: 0, typical: 0 };
  const factors = hitFactors(es.game.content.tuning);
  const table = statusTableOf(es.game);
  const landed = (n: number): number => computeHit(n, e.statuses as unknown as StatusStacks, es.enc.player.statuses as unknown as StatusStacks, true, factors, table);
  const of = (effect: readonly Op[]): number => effect.reduce((n, op) => (op.op === "attack" && typeof op.amount === "number" ? n + landed(op.amount) * (typeof op.times === "number" ? op.times : 1) : n), 0);
  const actions = def.pattern.actions;
  const typical = actions.reduce((n, a) => n + of(a.effect), 0) / actions.length;
  const intent = e.intent;
  const shown = intent === null || intent.hesitate ? 0 : of(actions.find((a) => a.id === intent.action)?.effect ?? []);
  return { shown, typical };
}

/** What the leaf knows past the train, read from the fight. */
export function leafOf(es: EncSim, port: TrainPort, data: (key: string) => CardData | null): Leaf {
  const hand = handRates(es, port, data);
  const standing = es.enc.enemies.filter((e) => e.hp > 0);
  let hits = 0;
  let typicalHits = 0;
  for (const e of standing) {
    const h = hitsOf(es, e);
    hits += h.shown;
    typicalHits += h.typical;
  }
  // The ash puts what it owes on top of the draw at the next start (3.6); the rest of the next hand is the draw pile's top.
  const ash = es.enc.mech?.[ASH] as AshState | undefined;
  const owed = Math.max(0, Math.min(hand.draw, typeof ash?.owed === "number" ? ash.owed : 0));
  const top = [...es.enc.piles.window, ...es.enc.piles.unseen].slice(0, Math.max(0, hand.draw - owed));
  const near = top.filter((uid) => port.card(uid).cinder).length;
  const p = es.enc.piles;
  return {
    hand,
    energy: es.game.content.economy.energy,
    drawable: Math.max(0, p.window.length + p.unseen.length + p.discard.length + p.hand.length - hand.draw),
    foeBlock: Object.fromEntries(standing.map((e) => [e.uid, e.block])),
    hits,
    typicalHits,
    cinders: owed + near,
    hp: es.run.hp,
  };
}

/**
 * What the hooked cards are worth to the deck under fork F6's arms `run` and `flatcar`, where a card the hook still holds
 * as the fight is won is lost for the run (`runstate.ts` `trainRunClose`; its car's fall first drops it, and then the
 * hook holds nothing): a card at the shop's price for its rarity, a starter at what the removal service charges to take
 * one (lost, it is a removal given), and under `flatcar` the run's flatcar at what a Pick-up pays at the cap. In scrip at
 * the leaf's price of the chassis's money, read against the game's own card prices. Nothing under the built arm (`fight`).
 */
export function hooked(es: EncSim, s: TrainState, t: TrainTuning): number {
  if (t.hook === "fight" || s.hook.length === 0) return 0;
  const { economy } = es.game.content;
  const scrip = economy.cardPrice.common > 0 ? (CHASSIS_DOLLAR * CHASSIS_COMMON) / economy.cardPrice.common : 0;
  let v = 0;
  for (const uid of s.hook) {
    const inst = es.run.deck[uid as CardUid];
    if (inst === undefined) continue;
    const def = defOf(es.game, es.run, uid as CardUid);
    if (def.type === "junk") continue;
    v += def.rarity === "starter" ? -economy.removal.base : def.rarity === "common" || def.rarity === "uncommon" || def.rarity === "rare" ? economy.cardPrice[def.rarity] : 0;
    if (t.hook === "flatcar") v += t.pickUpAtCap;
  }
  return -v * scrip;
}

/**
 * The Company Town's models while their Town stands (promise 20: felling the Town ends the fight, and its models leave
 * with it; promise 18: their answer is an attack played at the Town). The leaf charges every foe standing its health
 * (eval.ts `enemyHp`), so a model read as fight still to fight, and the search spent each turn's attacks on models the
 * Town replaces at once, each bigger than the last: at the Town's 132 health on Hard the measuring player felled it in
 * none of 50 fights, and at 88 in none (T5 r2). A model's health is the Town's to replace, not the fight's: this gives
 * back what the leaf charged for it, and keeps the charge for its standing (`enemyAlive`), so felling one is still worth
 * the hits it would land and the shelling it holds off, which the search sees in its turn.
 */
export function townModels(foes: readonly FoeView[], foeBlock: (uid: number) => number): number {
  if (!foes.some((f) => f.role === "town" && f.hp > 0)) return 0;
  return foes.reduce((v, f) => (f.role === "model" && f.hp > 0 ? v + FOE_HP * (f.hp + FOE_BLOCK * foeBlock(f.uid)) : v), 0);
}

/** The train's fight state's worth to the player at a leaf, in health. Reads the fight and writes nothing. */
export function trainValue(es: EncSim, s: TrainState, runWorth = 1): number {
  const ctx = ctxOf(es, s);
  const carried = runWorth * hooked(es, s, ctx.t);
  if (es.enc.outcome !== null) return carried;
  const block = (uid: number): number => es.enc.enemies.find((e) => e.uid === uid)?.block ?? 0;
  return carried + runsWorth(ctx, leafOf(es, ctx.port, ctx.data)) + townModels(ctx.port.foes(), block);
}
