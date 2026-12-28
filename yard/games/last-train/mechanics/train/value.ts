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
// - The turns left: the next, then one after another until no foe stands or `HORIZON` of them. Each is the pass, the
//   hand's damage a turn (`HandRates`), each card it plays heard by the train, and the plain end of the turn
//   (`whistle.ts` `whistle`), or a Highball after a turn that drew no hand (`endOf`). So an alight car fires twice in each pass it has left and then burns up: its burn is dealt,
//   its cows climb on, and its card is back in the hand as the next turn starts. Laying it again takes a play from the
//   hand, whose damage is counted nowhere here, so it is taken to be worth the play it stands in for: nothing. Only a
//   card that costs nothing to lay is laid again (`laysForNothing`: Knuckle Coupler, Flying Switch), and the rest are gone
//   from every turn after. That is what a fire costs; what the lever's third notch bought was dealt before the leaf.
//   Each pass is the train as it stands: its Heat, its Drag, its boarders, its cows, its sight and its hooked cards (a
//   car Drag or a boarder stops does not fire; a hooked card's car is not on the train), and a foe that falls takes its Drag and its boarder with it. Past the next run, a free flatcar takes a car of Drag: what is
//   laid at the back is what sits out (3.7, the answer the player always holds), and the car laid there is not priced
//   (it is not on the train yet). So the next run pays the whole Drag, and a later one only what free flatcars cannot
//   take: a train with nowhere to put a car keeps its Drag until a highball. The health the runs take is priced at
//   `FOE_HP` a point: never more than the foes have, so a hit never lowers the leaf (a point dealt now is a point the
//   train no longer has to deal, at most). A foe the next turn's train fells sheds its `FOE_ALIVE`. The copy plays the foes'
//   own rules where they decide where the train's hits land: what the engine sends off leaves the copy (`settleFoes`:
//   the Town's models as it falls, the hook car under fork F6's arms `run` and `flatcar`), so the runs end where the
//   fight does; and between runs the Company Town makes its one move (foes.ts `town`: its next model, bigger than the
//   last, while fewer than `townModels` stand, paid for out of its own health, which counts as taken). While the Town
//   stands, a run's hits on a model take nothing the fight needs (`needless`: the Town builds another), a model the next
//   run fells sheds its `FOE_ALIVE`, and a felled model stays down for the rest of its run, so the car's next hit lands
//   where the train aims next: a model stands in the way (`FoeView.inWay`), so on the Town once no model does.
// - Heat at what the spenders make of it: the train's in the runs, and the hand's each turn after its run, at the share
//   of turns the hand plays one (`HandRates.spend`, `perHeat`, `blast`): a Steam Hammer's 4 a Heat, up to its 5. None
//   where no card of the fight spends it.
// - The energy and the cards the runs bring at the plays they add to the hand (`extraPlays`), whose damage is the
//   train's and whose Block counts with the train's: those a pass gives, and those kept as a turn ended (`next`), which
//   are there as the next one starts.
// - The Play lines a train has the cards laid do (Milk It), at one more of the hand's plays a turn while a flatcar is free:
//   the runs lay one card a turn; and the card a lay over a loaded carriage gives back to play for less (All Change!), at one
//   more too.
// - The carriages a train has activate as they are moved (Moove Over), the best of them each turn, where they stand.
// - A Flagged foe takes the game's more of every hit while the Flag lasts.
// - Block at the share of the foes' hits the train's Block meets (`blockShare`: the next turn's against the shown hits
//   and a later turn's against their hits on average, alike), of the price the leaf charges for what the runs leave of
//   the foes' health: a train that meets every hit makes the rest of the fight cost next to nothing (`MOST_MET`).
// - The Block still standing as a turn starts, at what the foes' hits leave of the turn before's (`Tallies.left`): only for
//   what asks after it then (`blockLeft`, `blockToHeat`).
// - A foe with the moon behind it (foe-words/moon.ts): each turn past the leaf on the light its order brings then, for the
//   train's hits and the hand's, and dark from the hit that takes it to half its health until its order has begun again; and
//   what she kept of the turn, its energy (`next`) and its cards (`Leaf.kept`), as the plays it adds to the next. What the
//   hand of a later turn would keep is not read: there it spends all it has.
// - What asks as a turn ends how much energy is left (the night shift's carriage, Coal Scuttle, Chew the Cud), at what the
//   hand's plays leave of a turn's.
// - The health the turns cost: Runaway Boiler's clause on the Heat left as a turn ends, and the Cinders the next hand
//   holds, burned as it ends unless a car burns them first; never more than Daisy has.
// - What the fight carries into the run (promise 17: lingering earns nothing): under fork F6's arms `run` and `flatcar` the
//   hooked cards' worth to the deck (`hooked`), and what the win heals for the first turn's cards on the Old Milkers'
//   carriage (`firstHeals`). `runWorth` multiplies those, and nothing else.
//
// Its size is checked by behaviour (test/value.test.ts): with it the reference player lays Coal Shovel ahead of Steam
// Hammer on turn 1 of section 9's fight and a car behind the Hammer to take the Drag on turn 2 (a player without it finds
// both by the turn it searches), and highballs through Drag 2 where one without it never does; and the share of turns it
// lays a card sits between none and all. It costs a leaf about 0.1 milliseconds with no train, 0.3 with three cars and
// 1 to 1.5 with eight.

import type { CardUid, EncSim, Op, StatusStacks } from "../../../../packages/core/src/index.ts";
import { computeHit, defOf, faceOf, hitFactors, mechEnemyOpHit, mechFoeAttack, mulBps, statusTableOf } from "../../../../packages/core/src/index.ts";
import type { Act, ActOf, CardData, Count, FoeView, HandCard, Lay, TrainCtx, TrainPort, TrainState, TrainTuning } from "../types.ts";
import { HIRED } from "../../content/keys.ts";
import { at } from "../types.ts";
import { DRAWN_SHARE, nextDraw } from "../ash/cinders.ts";
import { cinderCost, cinderHit } from "./family/play.ts";
import { boltedHolds } from "./bolted.ts";
import { besideStays } from "./foe-words/beside.ts";
import { energyStays, keepsAll, lightOn, putsOut, toHalf } from "./foe-words/moon.ts";
import { nextComes, waiting } from "./foe-words/behind.ts";
import { allBut1, songEnds } from "./foe-words/sings.ts";
import { enemyOpApply, foeOwn, settleFoes } from "./foes.ts";
import { aimOf, foesThere } from "./aim.ts";
import { happens, listens } from "./hear.ts";
import { noteBlockLeft } from "./hits.ts";
import { held, holding } from "./holds.ts";
import { laysCost, linesAnywhere, moveCarriage, openFlatcars, wouldActivate } from "./lays.ts";
import { emptyPlaces } from "./places.ts";
import { highballCost } from "./payload.ts";
import { ctxOf } from "./port.ts";
import { newChain } from "./run.ts";
import { copyTrain, handDrawn, handSize, noHandNext, turnStarts } from "./turn.ts";
import { whistle } from "./whistle.ts";
import { actsWorth } from "./worth.ts";

/** The leaf's price of a point of a foe's health, and of a foe standing (packages/sim/src/eval.ts `EVAL_WEIGHTS.enemyHp`, `enemyAlive`); its Block at half. */
export const FOE_HP = 0.6;
const FOE_ALIVE = 4;
const FOE_BLOCK = 0.5;
/**
 * The most runs priced: the mechanic's simulation's searching player looks this many turns ahead (the T3 synthesis's
 * `sim.mjs` `SP.horizon`). A fight the train and the hand cannot end is priced no further: its runs' Heat, energy and
 * cost past this many are not counted.
 */
const HORIZON = 12;
/** The chassis's money at the leaf's price (eval.ts `EVAL_WEIGHTS.optionalGold`) and its common card's price, which a game's own prices are read against. */
const CHASSIS_DOLLAR = 0.1;
const CHASSIS_COMMON = 50;
/** The Cinder's kind in a `HandCard` and in the port's `card` (port.ts), and the first card a Cinder made on the copy is, below every one of the copy's hand; the others come below it. */
const CINDER_KEY = "cinder";
const MADE_CINDER = -1_000_000;
/** The cards the copy's own hired foes become (language.ts `hire`): this one and down. */
const FIRST_HIRED = -2_000_000;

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
  /** Each foe's Block now, by uid, and the turns it is Flagged for; the share of a hit a Flagged foe takes, in ten-thousandths. */
  readonly foeBlock: Readonly<Record<number, number>>;
  readonly flagged: Readonly<Record<number, number>>;
  readonly takesMore: number;
  /** The foes' shown hits on Daisy and her cars, and their hits on average over their moves (when nothing is shown). */
  readonly hits: number;
  readonly typicalHits: number;
  /** Of those on average, each foe's own, by uid: what one that joins the train deals there (language.ts `hire`). */
  readonly blows: Readonly<Record<number, number>>;
  /** The Cinders the next hand holds, those further off, and whether its draw takes those of the discard pile with it (ash/cinders.ts `nextDraw`). */
  readonly cinders: number;
  readonly far: number;
  readonly shuffles: boolean;
  /** Daisy's health: the most the runs can cost. */
  readonly hp: number;
  /** The cards she kept, there beside the next hand. */
  readonly kept: number;
};

/** One turn of the train on the copy: the health it took, the Block, energy and cards it gave, and the health it cost. */
export type Ran = { dmg: number; felled: number; energy: number; draws: number; hpLost: number; block: number };
const freshRan = (): Ran => ({ dmg: 0, felled: 0, energy: 0, draws: 0, hpLost: 0, block: 0 });

/** The plays a run's energy and cards add to the hand: energy at a play's cost, a card at the share of a hand the energy plays; never more than the cards held. */
function extraPlays(h: HandRates, energy: number, cards: number): number {
  const fromEnergy = h.cost > 0 ? Math.max(0, energy) / h.cost : 0;
  const fromCards = h.draw > 0 ? (cards * h.plays) / h.draw : 0;
  return Math.max(0, Math.min(fromEnergy + fromCards, h.draw + cards - h.plays));
}

/** A turn with no hand drawn (language.ts `noHand`): nothing of the hand's own, and the turn's whole energy for the cards the train draws. */
const noHand = (h: HandRates): HandRates => ({ ...h, plays: 0, spend: 0, blast: 0 });
/** The plays a turn's run adds to the hand, `hand` that turn's own rates: with no hand, each card the train drew, as far as the turn's energy goes. */
const added = (leaf: Leaf, hand: HandRates, r: Ran): number => (hand === leaf.hand ? extraPlays(hand, r.energy, r.draws) : Math.min(r.draws, hand.cost > 0 ? (leaf.energy + r.energy) / hand.cost : r.draws));

/**
 * The most of the foes' hits a Block counts as meeting. Regression: a train that met every hit made a foe's health cost
 * nothing at all, so the measuring player ended turn after turn and felled nobody (turn 745 in one fight).
 */
const MOST_MET = 0.9;

/** The share of the foes' hits a Block meets: of the shown hits, or of their hits on average when none is shown. */
function blockShare(block: number, hits: number, typicalHits: number): number {
  const of = hits > 0 ? hits : typicalHits;
  return of > 0 ? Math.min(MOST_MET, Math.max(0, block) / of) : 0;
}

/**
 * Whether a standing foe's health is not the fight's, so a hit on it takes nothing the fight needs: a Company Town's model
 * while the Town stands (promise 20: they leave with it; `townModels`), and a herd, which is spared once the others have
 * fallen (`herds`). Felling a model does take something, for the Town pays for the next out of its own health on its move
 * (`playRuns`). `standing`: the foes standing now.
 */
export function needless(standing: readonly FoeView[], uid: number): boolean {
  const foe = standing.find((f) => f.uid === uid);
  const role = foe?.role;
  return role === "herd" || foe?.flees === true || (role === "model" && standing.some((f) => f.role === "town"));
}

/** A foe on the copy: its health and Block, and the turns it is Flagged for. */
type Foe = { hp: number; block: number; flagged: number };
/**
 * What a copy's port writes to: the tally under way, the hand's Cinders, the discard pile, the cards drawn, the
 * foes hired and the Cinders made so far, how many turns past the leaf it is, the Block left as its next turn
 * starts, the foes as the train sees them, null once one has changed since they were read, and the foe whose order was set to
 * go on from another place, and when.
 */
type Tallies = { ran: Ran; hand: HandCard[]; discard: number[]; drawn: number; hired: number; made: number; turns: number; left: number; seen: readonly FoeView[] | null; order: { readonly foe: number; readonly place: number; readonly turns: number } | null };

/**
 * A port that reads the fight through `real` and writes nothing: every write lands in the copy's own foes, hand and
 * tally. Its foes are those standing, with the health the copy has left them; a hit meets a foe's Block, then its health,
 * and a foe at 0 is down. A hit on a `needless` foe takes nothing tallied, though a model's fall is tallied. A foe sent off
 * leaves, tallied as felled but for a herd, which the leaf charges nothing for (`herds`); one brought in (the Town's next model) stands where its train data says (`foe`).
 * `fell` is told of each that a hit has put down. The
 * Cinders a turn's end burns in the hand cost `burn` health each, as the ash bills them. Nobody has seen the draw pile, so
 * it has no top card here; the money the runs bring, and what they do to a foe's hits, are not priced. The Cinders
 * made lie in the discard pile: when these turns shuffle, nobody knows.
 */
function dryPort(real: TrainPort, leaf: Leaf, foes: FoeView[], hp: Map<number, Foe>, at: Tallies, base: TrainCtx, burn: number, fell: (foe: number) => void): TrainPort {
  const views = (): readonly FoeView[] =>
    (at.seen ??= foes.flatMap((f) => {
      const x = hp.get(f.uid)!;
      return x.hp > 0 ? [{ ...f, hp: x.hp, flagged: x.flagged > 0 }] : [];
    }));
  const none = (): void => {};
  /** A card leaves the hand and the discard pile, for wherever it goes. */
  const off = (uid: number): void => {
    at.hand = at.hand.filter((c) => c.uid !== uid);
    at.discard = at.discard.filter((c) => c !== uid);
  };
  const herdOf = (uid: number): boolean => foes.some((f) => f.uid === uid && f.role === "herd");
  /** The cards upgraded on the copy. */
  const better = new Set<number>();
  /** The Cinders of the copy's own (`copyOf`, `drop`) are no cards of the run. */
  const cardOf: TrainPort["card"] = (uid) => (uid <= FIRST_HIRED ? { key: HIRED, tier: 0, cinder: false } : uid < 0 ? { key: CINDER_KEY, tier: 0, cinder: true } : better.has(uid) ? { ...real.card(uid), tier: 1 } : real.card(uid));
  return {
    foes: views,
    names: real.names,
    next: real.next,
    shown: (uid) => {
      if (at.order?.foe === uid && at.turns > at.order.turns) return at.order.place + at.turns - at.order.turns - 1;
      const now = real.shown(uid);
      return now === null ? null : now + Math.max(0, at.turns - 1);
    },
    hits: () => ({}),
    hand: () => at.hand,
    room: () => Infinity,
    energy: () => leaf.energy + at.ran.energy,
    block: () => at.ran.block,
    health: () => leaf.hp - at.ran.hpLost,
    maxHealth: real.maxHealth,
    money: real.money,
    turn: () => real.turn() + at.turns,
    card: cardOf,
    cost: (uid) => (uid <= FIRST_HIRED ? 1 : real.cost(uid)),
    better: (uid) => void better.add(uid),
    hers: (uid) => uid >= 0 && real.hers(uid),
    drawPile: () => [],
    discarded: () => at.discard,
    inDrawPile: () => false,
    bolted: real.bolted,
    uses: real.uses,
    over: () => views().length === 0,
    hit: (uid, n, _by, _attack, most = Infinity) => {
      const x = hp.get(uid);
      if (x === undefined || x.hp <= 0 || n <= 0) return 0;
      const lands = Math.min(most, x.flagged > 0 ? mulBps(n, leaf.takesMore) : n);
      const met = Math.min(x.block, lands);
      x.block -= met;
      const took = Math.min(x.hp, lands - met);
      if (!needless(views(), uid)) at.ran.dmg += took;
      x.hp -= took;
      at.seen = null;
      if (x.hp === 0 && !herdOf(uid)) at.ran.felled += 1;
      if (x.hp === 0) fell(uid);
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
      return { n: drew, cinders: 0 };
    },
    shuffle: none,
    shuffles: real.shuffles,
    cinders: none,
    copies: none,
    newCard: () => null,
    newCinder: () => MADE_CINDER - at.made++,
    gainEnergy: (n) => {
      at.ran.energy += n;
    },
    spendEnergy: (n) => {
      at.ran.energy -= n;
    },
    heal: (n) => {
      at.ran.hpLost -= Math.min(n, Math.max(0, real.maxHealth() - (leaf.hp - at.ran.hpLost)));
    },
    loseHp: (n) => {
      at.ran.hpLost += n;
    },
    gainMoney: none,
    couple: off,
    playing: real.playing,
    toHand: (uid) => {
      off(uid);
      if (uid < 0 && uid > FIRST_HIRED) at.hand = [...at.hand, { uid, key: CINDER_KEY, cinder: true }];
    },
    toDiscard: (uid) => {
      off(uid);
      at.discard = [...at.discard, uid];
    },
    burn: off,
    away: off,
    drop: (n) => {
      at.discard = [...at.discard, ...Array.from({ length: n }, () => MADE_CINDER - at.made++)];
    },
    clearCinders: () => void (at.discard = at.discard.filter((uid) => !cardOf(uid).cinder)),
    strength: none,
    strengthOf: real.strengthOf,
    guard: none,
    rattle: none,
    flag: (uid, n) => {
      const x = hp.get(uid);
      if (x !== undefined) x.flagged += n;
      at.seen = null;
    },
    pay: (uid, n) => {
      const x = hp.get(uid);
      if (x !== undefined) x.hp = Math.max(0, x.hp - n);
    },
    addFoe: (key, health) => {
      const uid = Math.max(0, ...foes.map((f) => f.uid)) + 1;
      const d = base.foe(key);
      foes.push({ uid, key, hp: health, maxHp: health, at: d?.at ?? "ahead", role: d?.role ?? null, inWay: d?.inWay === true, flagged: false });
      hp.set(uid, { hp: health, block: 0, flagged: 0 });
      at.seen = null;
      return uid;
    },
    mend: (uid, to) => {
      const x = hp.get(uid);
      const whole = Math.min(to ?? Infinity, foes.find((f) => f.uid === uid)?.maxHp ?? 0);
      if (x === undefined || x.hp <= 0 || x.hp >= whole) return 0;
      const n = whole - x.hp;
      x.hp = whole;
      at.seen = null;
      return n;
    },
    sendOff: (uids) => {
      for (const uid of uids) {
        const x = hp.get(uid);
        if (x === undefined || x.hp <= 0) continue;
        x.hp = 0;
        at.seen = null;
        if (!herdOf(uid)) at.ran.felled += 1;
      }
    },
    emit: (ev, n) => {
      if (ev === "held") at.ran.hpLost += n * burn;
    },
    foeHit: () => 0,
    goesOnFrom: (foe, place) => void (at.order = { foe, place, turns: at.turns }),
    // A foe that joins has its hits on average for its blow: what its move is as it falls, nobody knows here.
    hire: () => FIRST_HIRED - at.hired++,
    blow: (uid) => Math.round(leaf.blows[uid] ?? 0),
    // One held to its move is priced by the move it shows.
    move: () => null,
    showsNext: none,
    movesNow: none,
    fells: () => false,
    bares: none,
  };
}

/** The train's free flatcars. */
const freeOf = (s: TrainState): number => emptyPlaces(s).length;

/** A copy of the train on the leaf's fight, whose runs write nothing: its state, its foes' health and Block, its port and its tally; and what is told of a foe put down past the port. */
type Copy = { readonly s: TrainState; readonly hp: Map<number, Foe>; readonly ctx: TrainCtx; readonly at: Tallies; readonly fell: (foe: number) => void };

/** One of a copy's foes has been put down: where more of its kind wait behind it, the next takes its place (foe-words/behind.ts). */
function followed(ctx: TrainCtx, foes: readonly FoeView[], uid: number): void {
  const { key, maxHp } = foes.find((f) => f.uid === uid)!;
  nextComes(ctx, uid, ctx.foe(key), () => ctx.port.addFoe(key, maxHp));
}

function copyOf(base: TrainCtx, leaf: Leaf, foes: readonly FoeView[], health: (f: FoeView) => number): Copy {
  const s = copyTrain(base.s);
  const hp = new Map(foes.map((f) => [f.uid, { hp: health(f), block: leaf.foeBlock[f.uid] ?? 0, flagged: leaf.flagged[f.uid] ?? 0 }]));
  const cinders: HandCard[] = Array.from({ length: Math.max(0, Math.floor(leaf.cinders)) }, (_, i) => ({ uid: -1 - i, key: CINDER_KEY, cinder: true }));
  const at: Tallies = { ran: freshRan(), hand: cinders, discard: base.port.discarded().filter((uid) => !leaf.shuffles || !base.port.card(uid).cinder), drawn: 0, hired: 0, made: 0, turns: 0, left: base.port.block(), seen: null, order: null };
  const burn = Math.min(base.ash.burn, boltedHolds(base.port.bolted(), "softCinders", base.ash.burn));
  const all = [...foes];
  const ctx: TrainCtx = { ...base, s, port: dryPort(base.port, leaf, all, hp, at, base, burn, (foe) => followed(ctx, all, foe)) };
  return { s, hp, at, ctx, fell: (foe) => followed(ctx, all, foe) };
}

/**
 * Pass `k` of a copy (0 the next), from the turn's start as the module plays it (turn.ts): what the turn starts with, the
 * hand drawn with the cards kept for it, the cars that hear it, the run, then what follows a foe's fall. Past the next run,
 * a free flatcar takes a car of Drag (the header). Returns the turn's tally so far, the hand's rates that turn, and the
 * cards that were promised to the hand and are there: those of the carriages that burned up.
 */
function passOf(c: Copy, leaf: Leaf, k: number): { readonly turn: Ran; readonly hand: HandRates; readonly back: readonly number[] } {
  const { s, ctx, at } = c;
  at.ran = { ...freshRan(), block: at.left };
  at.turns = k + 1;
  if (k > 0) at.hand = [];
  if (k === 1) s.drag = Math.max(0, s.drag - freeOf(s));
  const promised = s.next.hand;
  const hand = noHandNext(ctx) ? noHand(leaf.hand) : leaf.hand;
  noteBlockLeft(ctx, at.left);
  turnStarts(ctx);
  // What it became is the train's; the rest of it goes, for all these turns know.
  at.ran.block = 0;
  const back = promised.filter((uid) => s.turn.returned?.includes(uid) === true);
  handDrawn(ctx, [], { n: (hand === leaf.hand ? leaf.hand.draw : 0) + ctx.port.draw(s.next.draw).n, cinders: at.hand.length });
  movesFirst(ctx);
  return { turn: { ...at.ran }, hand, back };
}

const coupledActs = (ctx: TrainCtx, uid: number): readonly Act[] => {
  const { key, tier } = ctx.port.card(uid);
  return ctx.data(key)?.coupled[tier > 0 ? 1 : 0] ?? [];
};

/** The carriages a turn moves for what they do by it (language.ts `moves`), the best first; each is left where it stands. */
function movesFirst(ctx: TrainCtx): void {
  if (!held(ctx, "moves").some((h) => h.rule.activate !== undefined)) return;
  // What it does as it activates: a rule it holds, or what it answers to, does nothing then.
  const does = (uid: number): number => actsWorth(coupledActs(ctx, uid).filter((a) => a.do !== "while" && a.do !== "on"));
  for (;;) {
    const [best] = Object.entries(ctx.s.cars).filter(([, card]) => wouldActivate(ctx, card)).sort(([, a], [, b]) => does(b) - does(a));
    if (best === undefined) return;
    const did = ctx.s.turn.acted[String(best[1])];
    moveCarriage(ctx, { card: best[1], flatcar: Number(best[0]) });
    if (ctx.s.turn.acted[String(best[1])] === did) return;
  }
}

/** The cards that came back and cost nothing to lay, laid again: every one with a Knuckle Coupler, the best carriage of them with a Flying Switch; each in the order they stood in. */
function laysForNothing(c: Copy, back: readonly number[]): readonly Lay[] {
  const { ctx } = c;
  if (back.length === 0) return [];
  const open = openFlatcars(ctx).filter((f) => ctx.s.cars[at(f)] === undefined);
  const laid = (uids: readonly number[]): Lay[] => back.filter((uid) => uids.includes(uid)).map((card, i) => ({ card, flatcar: open[i]! }));
  let lays: readonly Lay[] = [];
  for (const uid of [...back].sort((a, b) => actsWorth(coupledActs(ctx, b)) - actsWorth(coupledActs(ctx, a)))) {
    const more = laid([...lays.map((l) => l.card), uid]);
    if (more.length <= open.length && laysCost(ctx, more) === 0) lays = more;
  }
  return lays;
}

/**
 * The end of a copy's turn, on the turn's tally: the cards laid again couple, the Boiler's burn, the fires, and the Cinders still in the hand. `hits`: what the foes then throw at the Block of the turn, its plays' among it.
 * A turn that drew no hand has its energy over, and Highballs with it: another pass, and the next hand where a carriage keeps it away.
 */
function endOf(c: Copy, leaf: Leaf, { turn, hand, back }: ReturnType<typeof passOf>, hits: number): void {
  const lays = laysForNothing(c, back);
  c.at.ran = freshRan();
  // The hand's plays are paid for by now. Regression (2026-12-28): every turn thought of ended with all of its energy left, so
  // the players took the night shift's carriage to work each turn for nothing, and lost 6 fights of 17 in Act 3 with it where
  // they lose 2 without.
  const { port } = c.ctx;
  port.spendEnergy(energyStays(c.ctx) ? port.energy() : Math.min(port.energy(), hand.plays * hand.cost));
  const lever = hand !== leaf.hand && leaf.energy + turn.energy - added(leaf, hand, turn) * hand.cost >= highballCost(c.ctx) ? "highball" : "end";
  besideStays(c.s, () => whistle(c.ctx, { lays, lever }));
  for (const k of ["dmg", "felled", "hpLost", "block"] as const) turn[k] += c.at.ran[k];
  c.at.left = Math.max(0, Math.floor(blockOf(leaf, hand, turn) + hand.plays * hand.block - hits));
}

/**
 * The plays a train adds by what it makes of the cards laid each turn. By doing the Play lines of them
 * (language.ts `bothLines`): one of the hand's on average for each time over, while a flatcar is free for the one that turn lays. And
 * by giving back the card one is laid over, to play for less (`swingLay`): one a turn, while another carriage is loaded.
 */
const linesAdd = (c: Copy, hand: HandRates, k: number): number =>
  (freeOf(c.s) > k ? Math.min(hand.plays, linesAnywhere(c.ctx)) : 0) + (hand.plays > 0 && Object.keys(c.s.cars).length > 1 && held(c.ctx, "swingLay").some((h) => h.rule.less !== undefined) ? 1 : 0);

/** A turn's Block from a run: its own, and the plays it adds to that turn's hand at the hand's Block a play. */
const blockOf = (leaf: Leaf, hand: HandRates, r: Ran): number => r.block + added(leaf, hand, r) * hand.block;

/**
 * The turns past the leaf, played on a copy: each turn's tally (`Ran`: its pass, what heard the hand's plays, and its
 * end), the health the train, the plays it added and the hand's spending of its Heat took (`dealt`), the foes the next
 * turn's train fells, and the foes' health at the leaf (Block at half, as the leaf prices it). Beside them, the share of
 * the foes' hits the train's Block meets (`share`), read on a second copy whose foes never fall, so it is the train's
 * and not the foes' health's: the mean of the next turn's (against the shown hits) and a later turn's (the one after,
 * against the foes' hits on average), each with the Block of the plays the pass added. Pure over
 * `base.port`'s reads (its state is copied, never written), so a test gives it a fake fight.
 */
function playRuns(base: TrainCtx, leaf: Leaf): { readonly runs: readonly Ran[]; readonly dealt: number; readonly felled: number; readonly share: number; readonly health: number; readonly missed: { readonly dmg: number; readonly block: number } } {
  const foes = base.port.foes();
  const behind = behindOf(base);
  const health = foes.reduce((n, f) => (needless(foes, f.uid) ? n : n + f.hp + FOE_BLOCK * (leaf.foeBlock[f.uid] ?? 0)), 0) + behind.n * behind.hp;
  const c = copyOf(base, leaf, foes, (f) => f.hp);
  /** Whether the train hears a play. */
  const hears = listens(base, "played");
  /** The foes' hits on the turn `k` past the leaf. */
  const hitsOn = (k: number): number => (k === 0 && leaf.hits > 0 ? leaf.hits : leaf.typicalHits);
  /** Where the hand's hits land: where the train's do, but past a model to its Town, where a played attack is aimed (promise 18), and past a herd to a foe that must fall. */
  const handAim = (): number | null => {
    const foe = aimOf(c.ctx);
    const now = foesThere(c.ctx);
    return foe === null || !needless(now, foe) ? foe : (now.find((f) => !needless(now, f.uid))?.uid ?? null);
  };

  /** The hand's damage on the foes it aims at, in turn; returns what it took. */
  const handHit = (n: number): number => {
    let left = n;
    let took = 0;
    for (let guard = 0; left > 0 && guard < foes.length + behind.n; guard++) {
      const foe = handAim();
      if (foe === null) break;
      const x = c.hp.get(foe)!;
      const own = foeOwn(c.ctx, foe);
      const more = (x.flagged > 0 ? leaf.takesMore / 10000 : 1) * lightOn(c.ctx, foe, own);
      if (more === 0) break;
      const half = toHalf(c.ctx, foe, own);
      const t = Math.min(x.hp, half ?? allBut1(c.ctx, foe, own) ?? Infinity, left * more);
      if (t === 0) break;
      x.hp -= t;
      c.at.seen = null;
      if (t === half) putsOut(c.ctx, foe);
      if (x.hp === 0) c.fell(foe);
      left -= t / more;
      took += t;
    }
    return took;
  };

  const runs: Ran[] = [];
  const missed = { dmg: 0, block: 0 };
  let dealt = 0;
  for (let k = 0; k < HORIZON && !c.ctx.port.over(); k++) {
    const now = passOf(c, leaf, k);
    const { turn, hand } = now;
    if (k === 0) turn.draws += leaf.kept;
    runs.push(turn);
    // The hand: the plays the pass added are the train's, and the train's Heat its spenders spend; then its own plays.
    const fixed = Math.min(c.s.heat, hand.spend);
    const blasted = (c.s.heat - fixed) * Math.min(1, hand.blast);
    c.s.heat -= fixed + blasted;
    dealt += handHit((added(leaf, hand, turn) + linesAdd(c, hand, k)) * hand.dmg + fixed * hand.perHeat + blasted * hand.blastPer);
    handHit(hand.plays * hand.dmg);
    settleFoes(c.ctx);
    // The foes the hand felled are its own: what the train does past them is told apart.
    c.at.ran = freshRan();
    for (let n = hears ? Math.round(hand.plays) : 0; n > 0; n--) happens(c.ctx, "played", {}, newChain("hand"));
    turn.dmg += c.at.ran.dmg;
    turn.felled += c.at.ran.felled;
    endOf(c, leaf, now, hitsOn(k));
    dealt += turn.dmg;
    if (hand !== leaf.hand && !c.ctx.port.over()) {
      missed.dmg += leaf.hand.plays * leaf.hand.dmg;
      missed.block += Math.min(leaf.hand.plays * leaf.hand.block, Math.max(0, hitsOn(k) - turn.block));
    }
    // The foes' turn: the Company Town's one move builds its next model while fewer than `townModels` stand, out of its own
    // health, which the fight no longer needs taken, or throws its house, which the train runs into as the next turn ends.
    // Its shelling and the house land nothing on the copy (`foeHit`): the Block share prices the foes' hits. One that sings
    // is back on its feet, and what the train took of it for that was for nothing.
    for (const f of c.ctx.port.foes()) {
      songEnds(c.ctx, f.uid);
      if (f.role === "house" && c.s.thrown?.down === true) enemyOpApply(c.ctx, "crash", 0, f.uid);
      if (f.role !== "town") continue;
      enemyOpApply(c.ctx, "town", 0, f.uid);
      dealt += f.hp - c.hp.get(f.uid)!.hp;
    }
    // A foe's Block lasts to its own turn, and its Flag falls by one as that ends.
    for (const x of c.hp.values()) {
      x.block = 0;
      x.flagged = Math.max(0, x.flagged - 1);
    }
    c.at.seen = null;
  }

  // The train's Block, on a copy whose foes stand through both turns.
  const steady = copyOf(base, leaf, foes, () => Number.MAX_SAFE_INTEGER);
  const guard = (k: number): number => {
    const now = passOf(steady, leaf, k);
    if (k === 0) now.turn.draws += leaf.kept;
    endOf(steady, leaf, now, hitsOn(k));
    return blockOf(leaf, now.hand, now.turn) + linesAdd(steady, now.hand, k) * now.hand.block;
  };
  const next = foes.length === 0 ? 0 : blockShare(guard(0), leaf.hits, leaf.typicalHits);
  const later = foes.length === 0 ? 0 : blockShare(guard(1), 0, leaf.typicalHits);
  return { runs, dealt, felled: runs[0]?.felled ?? 0, share: (next + later) / 2, health, missed: { ...missed, dmg: Math.min(missed.dmg, health) } };
}

/**
 * What the Cinders to come are worth to a train that makes them hit: each one's damage, less what its energy would have
 * done in the hand, for those of the next hand and for the share of the others that is ever drawn. What one costs by taking
 * a card's place in the hand is the ash's to say (ash/index.ts). `left`: the foes' health the turns ahead leave standing, past
 * which no hit takes anything.
 */
function cindersWorth(ctx: TrainCtx, { hand, cinders, far }: Leaf, left: number): number {
  const hits = cinderHit(ctx);
  if (hits === 0) return 0;
  const energy = hand.cost > 0 ? (FOE_HP * hand.dmg + hand.block) / hand.cost : 0;
  return Math.max(0, Math.min(FOE_HP * left, (FOE_HP * hits - cinderCost(ctx) * energy) * (cinders + DRAWN_SHARE * far)));
}

/**
 * The worth of the turns past the leaf (the header's parts but the last): the health they take at `FOE_HP`, a foe the next
 * turn's train fells at `FOE_ALIVE`, the train's Block at its share of the foes' hits of the price of what the runs leave of the
 * foes' health, less the health they cost, which is never more than Daisy has (`leaf.hp`): a train that would burn her
 * out costs her the run, which the leaf's loss already prices. The hand's own plays are in no leaf, being the same in each,
 * so a turn that draws no hand (`noHand`) is charged with them while a foe stands (`missed`): what they would have met of
 * the hits the train's Block does not, and what they would have taken of the foes' health. Regression (the players' count, 24
 * December 2026): they were charged for what the runs left standing alone, so a short train that wore its foe down in ten
 * turns without a hand was worth more than the same one with a hand beside it in four.
 */
function runsWorth(base: TrainCtx, leaf: Leaf): number {
  if (base.port.foes().length === 0) return 0;
  const p = playRuns(base, leaf);
  const costs = Math.min(Math.max(0, leaf.hp), p.runs.reduce((n, r) => n + r.hpLost, 0) + p.missed.block);
  return FOE_HP * (p.dealt - p.missed.dmg) + FOE_ALIVE * p.felled + p.share * FOE_HP * Math.max(0, p.health - p.dealt) + cindersWorth(base, leaf, Math.max(0, p.health - p.dealt)) - costs;
}

// ---- the leaf read from the engine ------------------------------------------------------------------------------------

/** A count with nothing to count: what it says without its tally. */
const atNone = (c: Count): number => Math.max((c.per === undefined ? c.n : 0) + (c.plus ?? 0), c.least ?? 0);
/** How many foes a hit lands on. */
const lands = (a: ActOf<"hit">, foes: number): number => (a.to === "all" ? foes : 1);

/** A Play side's damage and Block as the hand's rate reads it: a spend, a burn or an `if` at its else, a count or a share of Heat at none (Heat and Cinders are the train's). */
function playedRate(acts: readonly Act[], foes: number): { readonly dmg: number; readonly block: number } {
  let dmg = 0;
  let block = 0;
  for (const a of acts) {
    if (a.do === "hit") dmg += atNone(a) * (a.times ?? 1) * lands(a, foes);
    else if (a.do === "block") block += atNone(a);
    else if ((a.do === "spend" || a.do === "burn" || a.do === "if") && a.else !== undefined) {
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

/** The damage the acts after a spend deal for each Heat it took. */
const perTook = (after: readonly Act[], foes: number): number => after.reduce((n, a) => (a.do === "hit" && a.per === "took" ? n + a.n * (a.times ?? 1) * lands(a, foes) : n), 0);

/** What a Play side does with the train's Heat: a fixed spend, or one of up to a number (its Heat and the damage it adds over its else), and a share-of-Heat spend (the share and the damage a Heat). */
function heatUse(acts: readonly Act[], foes: number): { readonly heat: number; readonly adds: number; readonly share: number; readonly per: number } {
  let heat = 0;
  let adds = 0;
  let share = 0;
  let per = 0;
  acts.forEach((a, i) => {
    if (a.do !== "spend" || a.what !== undefined) return;
    const each = perTook(acts.slice(i + 1), foes);
    if (typeof a.n === "number") {
      heat += a.n;
      adds += Math.max(0, playedRate(a.then ?? [], foes).dmg - playedRate(a.else ?? [], foes).dmg) + a.n * each;
    } else {
      share += a.n === "all" ? 1 : 0.5;
      per = Math.max(per, each);
    }
  });
  return { heat, adds, share, per };
}

/** The hand's rates on a fight (`HandRates`), from its cards that are not junk, each read by its kind through the port. */
export function handRates(es: EncSim, ctx: TrainCtx): HandRates {
  const { port, data } = ctx;
  const { economy, tuning } = es.game.content;
  const foes = Math.max(1, es.enc.enemies.filter((e) => e.hp > 0).length);
  // Every turn that has a hand draws this many (the train's Long Siding takes one), without the cards kept for the next alone.
  const draw = handSize(ctx, tuning.draw);
  let n = 0;
  let dmg = 0;
  let block = 0;
  let cost = 0;
  const uses: ReturnType<typeof heatUse>[] = [];
  for (const uid of drawnFrom(es)) {
    const face = faceOf(es.game, es.run, uid);
    if (face === null) continue;
    const c = port.card(uid);
    // What a Cinder costs by taking a card's place is the ash's to say (ash/index.ts `ashValue`), and what it hits for `cindersWorth`'s.
    if (c.cinder) continue;
    const d = data(c.key);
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
  const hit = (op: Op): number => {
    if (op.op === "attack" && typeof op.amount === "number") {
      const said = { amount: op.amount, times: typeof op.times === "number" ? op.times : 1, flags: op.flags ?? [] };
      const { amount, times } = mechFoeAttack(es, e.uid, said) ?? said;
      return landed(amount) * times;
    }
    // A word to the train that is a hit on her as things stand.
    const word = op.op === "mech" && typeof op.n === "number" ? mechEnemyOpHit(es, op, op.n, e.uid) : null;
    return word !== null && word.now && word.n > 0 ? landed(word.n) : 0;
  };
  const of = (effect: readonly Op[]): number => effect.reduce((n, op) => n + hit(op), 0);
  const actions = def.pattern.actions;
  const does = (a: (typeof actions)[number]): readonly Op[] => (es.run.difficulty === "hard" ? (a.hardEffect ?? a.effect) : a.effect);
  const typical = actions.reduce((n, a) => n + of(does(a)), 0) / actions.length;
  const intent = e.intent;
  const next = intent === null || intent.hesitate ? undefined : actions.find((a) => a.id === intent.action);
  const shown = next === undefined ? 0 : of(does(next));
  return { shown, typical };
}

/** What the leaf knows past the train, read from the fight. */
function leafOf(es: EncSim, ctx: TrainCtx): Leaf {
  const hand = handRates(es, ctx);
  const standing = es.enc.enemies.filter((e) => e.hp > 0);
  let hits = 0;
  let typicalHits = 0;
  const blows: Record<number, number> = {};
  for (const e of standing) {
    const h = hitsOf(es, e);
    hits += h.shown;
    typicalHits += h.typical;
    blows[e.uid] = h.typical;
  }
  const p = es.enc.piles;
  const flags = statusTableOf(es.game).find((d) => d.behaviour === "takesMore")?.id;
  return {
    hand,
    energy: es.game.content.economy.energy,
    drawable: Math.max(0, p.window.length + p.unseen.length + p.discard.length + p.hand.length - hand.draw),
    foeBlock: Object.fromEntries(standing.map((e) => [e.uid, e.block])),
    flagged: flags === undefined ? {} : Object.fromEntries(standing.map((e) => [e.uid, (e.statuses as unknown as StatusStacks)[flags] ?? 0])),
    takesMore: hitFactors(es.game.content.tuning).exposed,
    hits,
    typicalHits,
    blows,
    ...nextDraw(es),
    hp: es.run.hp,
    kept: keepsAll(ctx) ? p.hand.filter((h) => !ctx.port.card(h.uid).cinder).length : 0,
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

/**
 * A herd nobody needs to fell, at nothing while another foe stands: this gives back all the leaf charged for it, its
 * health and its standing, so a hit on it takes nothing off the price of the fight and its fall is only the health it
 * costs, which the search sees as it stampedes.
 */
export function herds(foes: readonly FoeView[], foeBlock: (uid: number) => number): number {
  return foes.reduce((v, f) => (f.role === "herd" && f.hp > 0 ? v + FOE_ALIVE + FOE_HP * (f.hp + FOE_BLOCK * foeBlock(f.uid)) : v), 0);
}

/** How many foes wait behind those that stand (foe-words/behind.ts), and the health each comes in with. */
function behindOf(ctx: TrainCtx): { readonly n: number; readonly hp: number } {
  const f = ctx.port.foes().find((x) => waiting(ctx, ctx.foe(x.key)) > 0);
  return f === undefined ? { n: 0, hp: 0 } : { n: waiting(ctx, ctx.foe(f.key)), hp: f.maxHp };
}

/**
 * Those that wait behind the ones on the board, at what the leaf charges for one that stands: they are fight still to fight.
 * With nothing charged for them, felling one brought a whole one on whose price was more than the hit had taken, and the
 * player let a foe with 5 health stand.
 */
function stillBehind(ctx: TrainCtx): number {
  const { n, hp } = behindOf(ctx);
  return n * (FOE_ALIVE + FOE_HP * hp);
}

/** The health the win gives for the cards of the first turn that stand on the Old Milkers' carriage (types.ts `FightTally.firstOn`). */
function firstHeals(ctx: TrainCtx): number {
  const stand = ctx.s.fight.firstOn?.length ?? 0;
  if (stand === 0) return 0;
  const won = ctx.port.bolted().flatMap((b) => b.rules.flatMap((r) => (r.do === "on" && r.hears === "won" ? r.then : [])));
  return won.reduce((n, a) => n + (a.do === "heal" && a.per === "firstStands" ? a.n * stand : 0), 0);
}

/** The train's fight state's worth to the player at a leaf, in health. Reads the fight and writes nothing. */
export function trainValue(es: EncSim, s: TrainState, runWorth = 1): number {
  const ctx = ctxOf(es, s);
  const carried = runWorth * hooked(es, s, ctx.t);
  if (es.enc.outcome !== null) return carried;
  const first = runWorth * firstHeals(ctx);
  const block = (uid: number): number => es.enc.enemies.find((e) => e.uid === uid)?.block ?? 0;
  return carried + first + runsWorth(ctx, leafOf(es, ctx)) + townModels(ctx.port.foes(), block) + herds(ctx.port.foes(), block) - stillBehind(ctx);
}
