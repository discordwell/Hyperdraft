// What the parties do to the line (unit line-foes; 4.1, 13.4; LN273): each `LineFoeEv` an intent's operation
// `{ op: "mech", id: "line", ev, n }` names, done on the line's state or through core's verbs (`gainGold` for coin,
// `dealHit` for penance, `changeStacks` for the strongbox, the piles for a seize), and worded as a clause of the
// intent; the hit words (`HitFlag`) as clauses after a hit;
// the Forewarned hidden while her line rides (B5.23-hidden); and a fallen foe's hold let go (a rope lifted, a grab
// freed, a seized trick back to her discard pile). Every foe's hit grows only as its intent's words say (promise 30).
//
// As built (unit line-foes, 2026-12-13):
// - Polish, a heave, the net and the fee act only on a line riding through their turn (`ride.ts` `riding`).
// - Polish and a heave take the last `n` tricks played, and the spin no trick left wound (T5 r3). A line left with none
//   is a new empty line (`freshLine`): its spin, Ridden and closing in go with its tricks. Neither is a bail.
// - The net (`mark`) falls at the Huntsman's act on a riding line whose count is `n` or more: the line bails
//   (`ride.ts` `bail`, so the debt hears a bail). It is no hit, so Hold does not save it. Its mark is his word's number,
//   which the screen reads off the foes standing (`netMark`), and no count of the line (the T4 verifier's finding 21).
// - A grab holds until she lands (she can land only on the grabber, so a landing is on him) or he falls.
// - A Wright's seize puts the trick nearest the top of her discard pile on the exhausted pile, held, until he falls.
// - Penance is its own hit, `n` for each trick of her turn just ended (`tricksThisTurn`, which her next turn's start
//   resets), dealt as the Sister's attack: Slowed and closing in meet it as any hit.
// - The Pay Wagon's load takes up to `n` of her coin and puts 1 stack of `strongbox` (`STRONGBOX_STATUS`, a
//   `hitBonus` that lasts the fight) on it for each `STRONGBOX_PER` taken: every hit of its is that much more, and the
//   intents show it.
// - Loot (`takeLoot`) is a hit word, so it acts in the line's step before Block: `lineBeforeBlock` calls it with what
//   it passes on.
// - A squeeze (the Cook's pot, 4.1: 22 if she is grabbed, 8 otherwise) is a hit of its own, `n`, dealt only while she
//   is Grabbed by that foe, so an all-cover turn under his grab costs her and a landing on him spares it (integrator).
// - Wages (the Pay Wagon, T5 r4): it pays `n` of its own health for each foe the same act called in at this moment
//   (core `loseHp`, which Block does not stop), so a Trooper it calls is its own health come out to fight and felling
//   him is felling the wagon. Before, every round's call brought 13 more health, and a deck that felled each Trooper
//   lost the fight with the Trooper's health coming back every round (fights.every-fight-ends, LN154).

import type { CardUid, EncSim, EnemyId, EnemyUid, Game, IncomingHit, MechFault, StatusDef } from "../../../../packages/core/src/index.ts";
import { changeStacks, dealHit, defOf, emitMech, enemyDef, gainGold, loseHp, momentOf, statusKit, statusTableOf, toDiscard, toExhausted } from "../../../../packages/core/src/index.ts";
import type { HitFlag, LineFoeEv, LineState } from "../types.ts";
import { HIT_FLAGS, LINE, LINE_FOE_EVS } from "../types.ts";
import { cardLineOf, foeLineOf } from "./data.ts";
import { lineCount } from "./landing.ts";
import { bail, riding } from "./ride.ts";
import { freshLine } from "./state.ts";
import { lineTuning } from "./tuning.ts";

/**
 * The Pay Wagon's strongbox (4.1): a foe's status that adds 1 to each of its hits for each stack, for the fight. A game
 * whose foes load one states it in its status table; the line's check (`foesCheck`) names one that does not.
 */
export const STRONGBOX = "strongbox";
export const STRONGBOX_STATUS: StatusDef = {
  id: STRONGBOX,
  behaviour: "hitBonus",
  ticks: "never",
  name: "Strongbox",
  note: "Strongbox: each of its hits deals 1 more for each Strongbox, the coin it has taken from you.",
};
/** Coin the strongbox takes for each stack it gives (4.1: "1 more for each 5 coin in its strongbox"; the T3 simulation's `box // 5`). */
export const STRONGBOX_PER = 5;

/** The party whose intents a riding line cannot read (B5.23-hidden; 4.1, the Forewarned). */
const HIDDEN_PARTY = "seers";

/** The line's events for what a foe did to it, each worded where it is emitted (the narration's line). */
export const FOE_EV = {
  /** Polish or a heave took tricks off a riding line; n: tricks taken. */
  lost: "lost",
  /** A rope: Roped, and the spot closed; n: 1. */
  roped: "roped",
  /** A grab; n: the grabber's uid. */
  grabbed: "grabbed",
  /** A whistle; n: 1. */
  whistled: "whistled",
  /** The spot eaten; n: 1. */
  eaten: "eaten",
  /** Sand on her next landing; n: what it takes now. */
  sanded: "sanded",
  /** A fee, a load or loot took coin; n: coin taken. */
  paid: "paid",
  /** A trick seized; n: its card's uid. */
  seized: "seized",
  /** A fallen foe let go of what it held; n: tricks back to the discard pile. */
  freed: "freed",
  /** The Pay Wagon paid for those it called; n: the health it paid. */
  wages: "wages",
} as const;

const isFoeEv = (ev: string): ev is LineFoeEv => (LINE_FOE_EVS as readonly string[]).includes(ev);
const isHitFlag = (flag: string): flag is HitFlag => (HIT_FLAGS as readonly string[]).includes(flag);

const tricksWord = (n: number): string => (n === 1 ? "trick" : `${n} tricks`);

export const lineEnemyOp = {
  apply(es: EncSim, s: LineState, ev: string, n: number, by: EnemyUid | null): void {
    if (!isFoeEv(ev)) throw new Error(`the line takes no foe's word "${ev}"`);
    const k = Math.max(0, n);
    switch (ev) {
      case "polish":
      case "heave":
        loseLast(es, s, k);
        break;
      case "rope":
        rope(es, s, by);
        break;
      case "grab":
        if (by !== null) {
          s.grabbedBy = by;
          emitMech(es, LINE, FOE_EV.grabbed, by, () => "You are grabbed: you cannot ride, and you land only on the one who grabbed you.");
        }
        break;
      case "whistle":
        s.whistled = true;
        emitMech(es, LINE, FOE_EV.whistled, 1, () => "The whistle: you cannot ride next turn.");
        break;
      case "mark":
        net(es, s, k, by);
        break;
      case "fee":
        if (riding(es, s)) takeCoin(es, k, (took) => `The fee for riding: ${took} coin.`);
        break;
      case "sand":
        if (k > 0) {
          s.sand += k;
          emitMech(es, LINE, FOE_EV.sanded, s.sand, () => `Sand: your next landing deals ${s.sand} less.`);
        }
        break;
      case "eat":
        s.spot.open = false;
        s.spot.ropedBy = null;
        emitMech(es, LINE, FOE_EV.eaten, 1, () => "The spot is eaten: it is closed for the fight.");
        break;
      case "seize":
        if (by !== null) seize(es, s, k, by);
        break;
      case "penance":
        penance(es, s, k, by);
        break;
      case "load":
        if (by !== null) load(es, k, by);
        break;
      case "squeeze":
        if (by !== null && s.grabbedBy === by && k > 0) dealHit(es, { src: "enemy", enemy: by }, { unit: "enemy", uid: by }, { unit: "player" }, k, true);
        break;
      case "wages":
        if (by !== null) wages(es, k, by);
        break;
    }
    settleFoes(es, s);
  },
  text(ev: string, n: number): string {
    if (!isFoeEv(ev)) throw new Error(`the line has no words for the foe's word "${ev}"`);
    switch (ev) {
      case "polish":
        return `polishes the last ${tricksWord(n)} off a riding line`;
      case "heave":
        return `heaves the floor: a riding line loses its last ${tricksWord(n)}`;
      case "rope":
        return "ropes off the spot: no grinds next turn, and the spot stays closed until it falls";
      case "grab":
        return "grabs you: you cannot ride, and you land only on the one who grabbed you";
      case "whistle":
        return "whistles: you cannot ride next turn";
      case "mark":
        return `throws its net: a riding line of ${n} or more is lost`;
      case "fee":
        return `charges ${n} coin if your line is riding`;
      case "sand":
        return `throws sand: your next landing deals ${n} less`;
      case "eat":
        return "eats the spot: it stays closed for the fight";
      case "seize":
        return `seizes the top ${tricksWord(n)} of your discard pile until it falls`;
      case "penance":
        // T5 r2 (looker-screen S7): it is a hit of its own before the next, and a bail is met hit by hit.
        return `hits you ${n} for each trick you played this turn, a hit of its own,`;
      case "load":
        return `loads up to ${n} of your coin into its strongbox: its hits are 1 more for each ${STRONGBOX_PER} it takes`;
      case "squeeze":
        return `hits ${n} more if it has you grabbed`;
      case "wages":
        return `pays ${n} of its own health for each`;
    }
  },
};

/** The line's words for a hit word on a foe's attack, a clause, or null for a word it does not read. */
export function lineHitWords(game: Game, flag: string): string | null {
  if (!isHitFlag(flag)) return null;
  switch (flag) {
    case "cue":
      return "bails a riding line through Block; Hold saves it";
    case "loot":
      return "takes as much of your coin as gets past your Block";
    case "example":
      return `a bail in front of it costs ${lineTuning(game).exampleCost} more`;
  }
}

/**
 * A hit flagged `loot`: takes as much of her coin as passed her Block (`through`, read by the line's step before Block),
 * said after the hit (ride.ts `lineAfterHit`).
 */
export function takeLoot(es: EncSim, through: number): void {
  if (through > 0) takeCoin(es, through, (took) => `Loot: ${took} coin taken.`);
}

/** Whether a foe's intent is hidden now: the Forewarned's, on a turn the line rode into. */
export function lineIntentHidden(es: EncSim, s: LineState, enemy: EnemyUid): boolean {
  if (s.ridden <= 0 || s.tricks.length === 0) return false;
  const e = es.enc.enemies.find((x) => x.uid === enemy);
  return e !== undefined && foeLineOf(es.game, e.enemy)?.party === HIDDEN_PARTY;
}

/** Lets go what a fallen foe held of the line: its rope (the spot opens), its grab, the trick it seized. Called at the line's turn start and turn end. */
export function settleFoes(es: EncSim, s: LineState): void {
  const standing = new Set<number>(es.enc.enemies.map((e) => e.uid as number));
  if (s.spot.ropedBy !== null && !standing.has(s.spot.ropedBy)) {
    s.spot.ropedBy = null;
    s.spot.open = true;
  }
  if (s.grabbedBy !== null && !standing.has(s.grabbedBy)) s.grabbedBy = null;
  const freed = s.seized.filter((x) => !standing.has(x.by));
  if (freed.length > 0) {
    s.seized = s.seized.filter((x) => standing.has(x.by));
    for (const x of freed) toDiscard(es, x.uid as CardUid);
    emitMech(es, LINE, FOE_EV.freed, freed.length, () => `${freed.length === 1 ? "A seized trick goes" : `${freed.length} seized tricks go`} back to your discard pile.`);
  }
}

/** The net's mark, the largest `mark` a foe standing says in its pattern (0: no foe throws one), for the screen. */
export function netMark(es: EncSim): number {
  let most = 0;
  for (const e of es.enc.enemies)
    for (const a of enemyDef(es.game.content, e.enemy).pattern.actions)
      for (const o of flatOps(a.effect)) if (o.op === "mech" && o.id === LINE && o.ev === "mark" && typeof o.n === "number") most = Math.max(most, o.n);
  return most;
}

/**
 * What the foes' words need of the game, for the line's `check`: a foe that loads a strongbox in a game whose status
 * table lacks it; and a load said before a hit of the same act, which would deal more than its intent shows (an
 * intent's hit is read as its actor comes to act, before the load's stacks: promises 3 and 30); and wages said in an
 * act that calls no one, or before its call, which pay for nothing.
 */
export function foesCheck(game: Game): readonly MechFault[] {
  const out: MechFault[] = [];
  const stated = statusKit(statusTableOf(game)).byId.has(STRONGBOX);
  for (const e of Object.values(game.content.enemies)) {
    if (e === undefined) continue;
    for (const a of e.pattern.actions) {
      const ops = flatOps(a.effect);
      const pay = ops.findIndex((o) => o.op === "mech" && o.id === LINE && o.ev === "wages");
      if (pay >= 0 && !ops.slice(0, pay).some((o) => o.op === "summon")) {
        out.push({ code: "line.wages-no-call", path: `enemies.${e.id}.${a.id}`, message: `${e.name}'s ${a.name} pays wages with no call before them in the act, so it pays for no one: say the wages after the summon` });
      }
    }
    if (!saysToLine(game, e.id, "load")) continue;
    const path = `enemies.${e.id}`;
    if (!stated) out.push({ code: "line.strongbox", path, message: `${e.name} loads a strongbox, but the game's statuses do not state ${STRONGBOX} (line/foes.ts STRONGBOX_STATUS)` });
    for (const a of e.pattern.actions) {
      const ops = flatOps(a.effect);
      const load = ops.findIndex((o) => o.op === "mech" && o.id === LINE && o.ev === "load");
      if (load >= 0 && ops.slice(load + 1).some((o) => o.op === "attack")) {
        out.push({ code: "line.load-before-hit", path: `${path}.${a.id}`, message: `${e.name}'s ${a.name} loads its strongbox before a hit of the same act, so the hit deals more than its intent shows: say the load after the hits` });
      }
    }
  }
  return out;
}

/** An effect's operations in order, each `if`'s branches in place. */
function flatOps(ops: readonly unknown[]): { readonly op: string; readonly id?: string; readonly ev?: string; readonly n?: unknown }[] {
  return ops.flatMap((op) => {
    const o = op as { op: string; id?: string; ev?: string; then?: readonly unknown[]; else?: readonly unknown[] };
    return o.op === "if" ? [...flatOps(o.then ?? []), ...flatOps(o.else ?? [])] : [o];
  });
}

/** Whether an enemy's pattern holds the line's word `ev` anywhere (an `if` included). */
export function saysToLine(game: Game, enemy: EnemyId, ev: LineFoeEv): boolean {
  return enemyDef(game.content, enemy).pattern.actions.some((a) => flatOps(a.effect).some((o) => o.op === "mech" && o.id === LINE && o.ev === ev));
}

// ---- the words, one at a time ----------------------------------------------------------------------------------------

/**
 * Polish and a heave: a riding line loses its last `k` tricks, and the spin no trick left in it wound; one left with
 * none is a new empty line. T5 r3 (looker-first-timer 5): a heave took the 540 and the Frontside 180, and the line
 * still landed "×1.75, spin 540" with no spin trick in it; the spin goes with the tricks that wound it.
 */
function loseLast(es: EncSim, s: LineState, k: number): void {
  if (!riding(es, s) || k <= 0) return;
  const took = Math.min(k, s.tricks.length);
  s.tricks.splice(s.tricks.length - took, took);
  const wound = s.tricks.reduce((n, t) => n + (es.run.deck[t.uid as CardUid] === undefined ? 0 : (cardLineOf(es.game, defOf(es.game, es.run, t.uid as CardUid))?.half ?? 0)), 0);
  s.half = Math.min(s.half, wound);
  emitMech(es, LINE, FOE_EV.lost, took, () => `The line loses its last ${tricksWord(took)}.`);
  if (s.tricks.length === 0) freshLine(es, s);
}

/** A rope: Roped (no grinds on her next turn), and the spot closed until this foe falls; an eaten spot stays eaten. */
function rope(es: EncSim, s: LineState, by: EnemyUid | null): void {
  s.roped = true;
  const eaten = !s.spot.open && s.spot.ropedBy === null;
  if (by !== null && !eaten) {
    s.spot.open = false;
    s.spot.ropedBy = by;
  }
  emitMech(es, LINE, FOE_EV.roped, 1, () => (eaten ? "Roped: no grinds next turn." : "Roped: no grinds next turn, and the spot is closed until the roper falls."));
}

/** The Huntsman's net: a riding line of `k` or more bails. */
function net(es: EncSim, s: LineState, k: number, by: EnemyUid | null): void {
  if (k > 0 && riding(es, s) && lineCount(es, s) >= k) bail(es, s, by);
}

/** A Wright's seize: the `k` tricks nearest the top of her discard pile, held on the exhausted pile until he falls. */
function seize(es: EncSim, s: LineState, k: number, by: EnemyUid): void {
  for (let i = 0; i < k; i++) {
    const pile = es.enc.piles.discard;
    const uid = [...pile].reverse().find((u) => {
      const c = es.run.deck[u];
      const def = c === undefined ? undefined : es.game.content.cards[c.card];
      return def !== undefined && cardLineOf(es.game, def)?.trick === true;
    });
    if (uid === undefined) return;
    toExhausted(es, uid);
    s.seized.push({ by, uid });
    // T5 r2 (looker-screen S10): the line named a Wright whoever seized; it names the seizer. T5 r3 (looker-screen
    // S10): it names him as the screen does ("Wright 1" beside a twin) and the trick he takes, and says "he".
    const who = es.enc.enemies.find((e) => e.uid === by);
    const nameOf = (e: (typeof es.enc.enemies)[number]): string => e.cast ?? enemyDef(es.game.content, e.enemy).name;
    const twin = who !== undefined && es.enc.enemies.some((e) => e.uid !== who.uid && nameOf(e) === nameOf(who));
    const name = who === undefined ? "A foe" : twin ? `${nameOf(who)} ${who.uid}` : nameOf(who);
    const card = defOf(es.game, es.run, uid).name;
    emitMech(es, LINE, FOE_EV.seized, uid, () => `${name} seizes ${card} from your discard pile until he falls.`);
  }
}

/** Penance: a hit of `k` for each trick of her turn just ended, dealt as the foe's attack. */
function penance(es: EncSim, s: LineState, k: number, by: EnemyUid | null): void {
  const amount = k * s.tricksThisTurn;
  if (amount <= 0) return;
  const attacker = by === null ? null : ({ unit: "enemy", uid: by } as const);
  dealHit(es, by === null ? { src: "scene" } : { src: "enemy", enemy: by }, attacker, { unit: "player" }, amount, true);
}

/** The Pay Wagon's load: up to `k` of her coin into its strongbox, a stack of `strongbox` for each `STRONGBOX_PER`. */
function load(es: EncSim, k: number, by: EnemyUid): void {
  if (!statusKit(statusTableOf(es.game)).byId.has(STRONGBOX)) throw new Error(`the game states no status ${STRONGBOX}, which a load raises: add STRONGBOX_STATUS (line/foes.ts) to its table`);
  const took = takeCoin(es, k, (t) => `${t} of your coin into the strongbox.`);
  const stacks = Math.floor(took / STRONGBOX_PER);
  if (stacks > 0) changeStacks(es, { unit: "enemy", uid: by }, STRONGBOX, stacks);
}

/**
 * The Pay Wagon's wages: `k` of its own health for each foe the act it is doing called in at this moment (the enemies
 * its intent's `summon`s name, arrived now: core `arrivalOrigin`'s stem), lost as no hit (core `loseHp`). A call that
 * brought no one (its cap stood full) costs nothing.
 */
function wages(es: EncSim, k: number, by: EnemyUid): void {
  const payer = es.enc.enemies.find((e) => e.uid === by);
  if (payer === undefined || k <= 0 || payer.intent === null) return;
  const act = payer.intent.action;
  const action = enemyDef(es.game.content, payer.enemy).pattern.actions.find((a) => a.id === act);
  const kinds = new Set(flatOps(action?.effect ?? []).flatMap((o) => (o.op === "summon" ? [String((o as { readonly enemy?: unknown }).enemy)] : [])));
  const now = momentOf(es.enc);
  const called = es.enc.enemies.filter((e) => e.uid !== by && kinds.has(String(e.enemy)) && String(e.origin).startsWith(`${now}/${String(e.enemy)}#`)).length;
  if (called === 0) return;
  const paid = Math.min(payer.hp, k * called);
  const name = payer.cast ?? enemyDef(es.game.content, payer.enemy).name;
  loseHp(es, { unit: "enemy", uid: by }, k * called);
  emitMech(es, LINE, FOE_EV.wages, paid, () => `${name} pays ${paid} of its own health for ${called === 1 ? "the one it called" : `the ${called} it called`}.`);
}

/** Takes up to `k` of her coin, never below 0; returns what it took. */
function takeCoin(es: EncSim, k: number, say: (took: number) => string): number {
  const took = Math.min(k, Math.max(0, es.run.gold));
  if (took <= 0) return 0;
  gainGold(es, -took);
  emitMech(es, LINE, FOE_EV.paid, took, () => say(took));
  return took;
}
