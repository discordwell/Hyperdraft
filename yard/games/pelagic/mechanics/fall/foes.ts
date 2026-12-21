// The hunt (T4 unit fall-hunt; the architect's headers, 2026-12-19; 3.3, 10, promises 8, 10, 24, 25). A hunter and its
// kin are chassis foes whose intents are core ops: a strike is `attack` with its hit words (`HitFlag` in `flags`), a
// Call is `summon` (six stand at most), and Eat, Grow and Wait are `{ op: "mech", id: "fall", ev, n }` (`FoeEv`). The
// hunt eats after her (promise 8): a kin grows +1/+1 a bite, the hunter's strikes grow 1 a bite (F4 `hunter-feed`'s
// other arm heals it); nothing else heals. Grown is also a chassis `hitBonus` status on the foe (the pack's
// statuses.ts), so the strike an intent shows is the strike that comes. An Eat over an empty fall is skipped as the
// intents are drawn; Blot stops the hunt eating on an inked turn (`inkedNow`).
//
// A kin's toughness is its health on the chassis, so a kin's bite raises its health and its most health together: its
// wounds stay what they were, and nothing is healed. The hunter's bite raises only its strikes (its Grown).

import type { ActionDef, ActionId, EncSim, EnemyId, EnemyState, EnemyUid, Game, MechFault, Mechanic, Op } from "../../../../packages/core/src/index.ts";
import { actionDef, caseSlots, changeStacks, emitMech, enemyByUid, enemyDef, healEnemy, opsIn, patternOf, showEnemyIntent } from "../../../../packages/core/src/index.ts";
import { STATUS } from "../../content/keys.ts";
import { fallOf, inkedNow } from "../state.ts";
import type { FallFoe, FallState, FoeEv, HitFlag } from "../types.ts";
import { FALL, FALL_EV, FOE_EVS, HIT_FLAGS } from "../types.ts";
import { fallKeepsakes, foeOf } from "./data.ts";
import { foePowerOf, sinkTheDead, takeOut, tapKin, theHunter } from "./floor.ts";
import { rivalIntents } from "./rival.ts";
import { fallTuning } from "./tuning.ts";

// ---- reading a foe ---------------------------------------------------------------------------------------------------

/** The action a foe shows now, or null (no intent yet). */
function shownAction(es: EncSim, e: EnemyState): ActionDef | null {
  if (e.intent === null) return null;
  return actionDef(patternOf(es.game, es, { actor: "enemy", uid: e.uid }), e.intent.action, es.run.difficulty);
}

/** Whether an action's effect holds an operation of this kind. */
const holds = (a: ActionDef, test: (op: Op) => boolean): boolean => opsIn(a.effect).some(test);
const isEat = (op: Op): boolean => op.op === "mech" && op.id === FALL && op.ev === "eat";
const isStrike = (op: Op): boolean => op.op === "attack";

/** The foe's own data, or null for a foe the fall does not know. */
const foeData = (es: EncSim, e: EnemyState): FallFoe | null => foeOf(es.game, e.enemy);

/** A foe's name as the narration says it. */
const nameOf = (es: EncSim, e: EnemyState): string => e.cast ?? enemyDef(es.game.content, e.enemy).name;

// ---- the hunt's ops: Eat, Grow, Wait -----------------------------------------------------------------------------------

/** How many times over the hunt's Eats take: Hollow Stone's cost under F14's built arm (8.3), else once. */
function eatTimes(es: EncSim): number {
  if (fallTuning(es.game).keepsPlace !== "cost") return 1;
  return fallKeepsakes(es.game, es.run).reduce((times, k) => (k.k === "hollowStone" ? times * k.huntTimes : times), 1);
}

/** Blot (8.3): on an inked turn the hunt does not eat. */
const blotted = (es: EncSim): boolean => inkedNow(es) && fallKeepsakes(es.game, es.run).some((k) => k.k === "blot");

/** A foe's bites in the hunt's turn: up to `n` from the fall; a kin grows +1/+1 a bite, the hunter's strikes 1 a bite. */
function huntEats(es: EncSim, s: FallState, n: number, by: EnemyUid): void {
  const e = enemyByUid(es, by);
  if (e === null || blotted(es)) return;
  const took = takeOut(s, n * eatTimes(es));
  if (took <= 0) return;
  const foe = foeData(es, e);
  const feed = fallTuning(es.game).hunterFeed;
  if (foe?.role === "hunter" && feed.form === "heals") {
    // F4's other arm (draft-2): the hunter's bite heals it and grows nothing.
    healEnemy(es, by, feed.heal * took);
    emitMech(es, FALL, FALL_EV.huntEats, took, () => `${nameOf(es, e)} eats ${took} and mends.`, { foe: by });
    return;
  }
  s.grown[String(by)] = (s.grown[String(by)] ?? 0) + took;
  changeStacks(es, { unit: "enemy", uid: by }, STATUS.grown, took);
  if (foe?.role === "kin") {
    // +1 toughness a bite is +1 health and +1 most health: the kin's wounds stay as they were. Core has no verb that
    // raises a foe's most health, which no event carries; its health rises by `healEnemy`, so the health event the
    // screen folds is the rise (Tier 0), as a kin's damage wearing off is (turn.ts).
    (e as { maxHp: number }).maxHp += took;
    healEnemy(es, by, took);
  }
  const grown = s.grown[String(by)] ?? 0;
  const said = foe?.role === "kin" ? ` and is ${foe.power + grown}/${e.maxHp}` : `: its strikes are ${took} bigger`;
  emitMech(es, FALL, FALL_EV.huntEats, took, () => `${nameOf(es, e)} eats ${took}${said}.`, { foe: by });
}

/** A Grow: the hunter's Grown rises by `n`, so every later strike of its is bigger. */
export function huntGrows(es: EncSim, s: FallState, n: number): void {
  const hunter = theHunter(es);
  if (hunter === null || n <= 0) return;
  s.grown[String(hunter)] = (s.grown[String(hunter)] ?? 0) + n;
  changeStacks(es, { unit: "enemy", uid: hunter }, STATUS.grown, n);
}

const isFoeEv = (ev: string): ev is FoeEv => (FOE_EVS as readonly string[]).includes(ev);

/** The module's `enemyOp`: Eat, Grow and Wait, and their words in an intent ("eats up to 2"). */
export const fallEnemyOp: NonNullable<Mechanic<FallState>["enemyOp"]> = {
  apply: (es, s, ev, n, by) => {
    if (!isFoeEv(ev)) throw new Error(`the fall takes no foe's ${ev}: ${FOE_EVS.join(", ")}`);
    sinkTheDead(es, s);
    if (es.enc.outcome !== null) return;
    if (ev === "eat") {
      if (by === null) return;
      // Going to eat is its act of the turn, whatever is left to eat: a kin is tapped for it, as an eater of hers is.
      tapKin(es, s, by);
      huntEats(es, s, n, by);
      return;
    }
    if (ev === "grow") {
      huntGrows(es, s, n);
      return;
    }
    // A Wait does nothing but say so: the kin stays untapped and may block in her next turn (round.ts `blocksNow`).
    const e = by === null ? null : enemyByUid(es, by);
    if (e !== null) emitMech(es, FALL, FALL_EV.stays, 0, () => `${nameOf(es, e)} stays back.`, { foe: e.uid });
  },
  text: (ev, n) => {
    if (ev === "eat") return `eats up to ${n} from the fall`;
    if (ev === "grow") return `its strikes grow by ${n}`;
    if (ev === "wait") return "stays back, so it can block in your next turn";
    throw new Error(`the fall words no foe's ${ev}`);
  },
};

// ---- what an intent shows ----------------------------------------------------------------------------------------------

const isHitFlag = (flag: string): flag is HitFlag => (HIT_FLAGS as readonly string[]).includes(flag);

/** Each hit word as the term names it (13): the popout explains it (LN495, LN2011). */
const HIT_WORD: Readonly<Record<HitFlag, string>> = { through: "Through", beckon: "Beckon", gape: "Gape", atGlow: "At glow" };

/** The module's `hitWords`: Through, Beckon, Gape and At Glow, each as the intent says it. */
export function fallHitWords(game: Game, flag: string, at?: { readonly es: EncSim; readonly enemy: EnemyUid }): string | null {
  if (!isHitFlag(flag)) return null;
  // On a fight's intent, an At glow strike says whether it lands as the floor stands now.
  if (flag === "atGlow" && at !== undefined) {
    const s = at.es.enc.mech?.[FALL] as unknown as FallState | undefined;
    if (s !== undefined && !s.glowing) return `${HIT_WORD.atGlow}: misses unless the floor glows`;
  }
  return HIT_WORD[flag];
}

/** The module's `foeBody`: a kin's power and toughness, printed or as they stand (its damage off its toughness), and its sting; null for the hunter, which has a life total. */
export function fallFoeBody(game: Game, enemy: EnemyId, now?: { readonly es: EncSim; readonly uid: EnemyUid }): string | null {
  const foe = foeOf(game, enemy);
  if (foe === null || foe.role !== "kin") return null;
  const e = now === undefined ? null : enemyByUid(now.es, now.uid);
  const s = now === undefined ? null : fallOf(now.es);
  const body = e === null || s === null ? `${foe.power}/${enemyDef(game.content, enemy).hp}` : `${foePowerOf(now!.es, s, e)}/${e.hp}`;
  return foe.stings === true ? `${body}, stings` : body;
}

/** The module's `intentHidden`: a dark foe's strike while the floor is not Glowing (promise 24); nothing else. */
export function fallIntentHidden(es: EncSim, s: FallState, enemy: EnemyUid): boolean {
  if (s.glowing) return false;
  const e = enemyByUid(es, enemy);
  if (e === null || foeData(es, e)?.dark !== true) return false;
  const a = shownAction(es, e);
  return a !== null && holds(a, isStrike);
}

/** The module's `coming`: a Call's kin named before they join. */
export function fallComing(es: EncSim, s: FallState): number {
  // Each Call shown brings what core's summon will bring as the board stands, counted in the order the foes act.
  const standing = new Map<EnemyId, number>();
  for (const e of es.enc.enemies) standing.set(e.enemy, (standing.get(e.enemy) ?? 0) + 1);
  let n = 0;
  for (const e of es.enc.enemies) {
    if (e.intent === null || e.intent.hesitate) continue;
    const a = shownAction(es, e);
    if (a === null) continue;
    for (const op of opsIn(a.effect)) {
      if (op.op !== "summon") continue;
      const on = standing.get(op.enemy) ?? 0;
      const comes = op.upTo === null ? op.count : Math.max(0, Math.min(op.count, op.upTo - on));
      standing.set(op.enemy, on + comes);
      n += comes;
    }
  }
  return n;
}

/** The module's `fellToWin`: the hunter (promise 12). */
export function fallFellToWin(es: EncSim, s: FallState): readonly EnemyUid[] {
  const hunter = theHunter(es);
  return hunter === null ? [] : [hunter];
}

// ---- drawing the hunt's intents as her turn starts ------------------------------------------------------------------

/**
 * The hunt's intents as her turn starts (3.2 step 3), called by `fallTurnStart` after `sinkTheDead`. Core showed each
 * foe's next act as the hunt's last turn ended; an Eat shown over an empty fall shows the foe's next act instead, as many
 * times as its pattern has acts. Under F1's `rival` arm the hunter shows the play its public hand makes (`rivalIntents`):
 * the hunter's pattern holds an action for each play, and the one whose effect is that play is shown.
 */
export function drawHunt(es: EncSim, s: FallState): void {
  if (fallTuning(es.game).foe === "rival") showRivalPlay(es, s);
  if (s.fall > 0) return;
  for (const e of es.enc.enemies) {
    if (e.justIn) continue;
    const pattern = patternOf(es.game, es, { actor: "enemy", uid: e.uid });
    const acts = pattern === null ? 0 : pattern.actions.length;
    for (let i = 0; i < acts; i++) {
      const a = shownAction(es, e);
      if (a === null || !holds(a, isEat)) break;
      showEnemyIntent(es, e.uid, es.enc.turn);
    }
  }
}

/** F1's deck foe: the hunter shows the action of its pattern whose effect is its hand's play now. */
function showRivalPlay(es: EncSim, s: FallState): void {
  const hunter = theHunter(es);
  const e = hunter === null ? null : enemyByUid(es, hunter);
  if (hunter === null || e === null || e.intent === null) return;
  const play = JSON.stringify(rivalIntents(es, s, hunter));
  const pattern = patternOf(es.game, es, { actor: "enemy", uid: hunter });
  const found: ActionId | undefined = pattern?.actions.find((a) => JSON.stringify(a.effect) === play)?.id;
  if (found === undefined) throw new Error(`the deck foe's play ${play} is no action of ${e.enemy}'s pattern`);
  if (e.intent.action === found) return;
  e.intent.action = found;
  es.log.emit({ e: "intent", actor: hunter, action: found, hesitate: e.intent.hesitate });
}

// ---- the check -------------------------------------------------------------------------------------------------------

const fault = (code: string, path: string, message: string): MechFault => ({ code, path, message });

/** What the foes need of the game: one hunter a hunt, each foe's `mech.fall` whole, each hit word known. */
export function foesCheck(game: Game): readonly MechFault[] {
  const out: MechFault[] = [];
  const foes = new Map<EnemyId, FallFoe>();
  for (const e of Object.values(game.content.enemies)) {
    const raw = (e.mech as { readonly [FALL]?: unknown } | undefined)?.[FALL];
    if (raw === undefined) {
      out.push(fault("fall.foe", `enemies.${e.id}.mech.fall`, `${e.name} carries no mech.fall: every foe is a hunter or a kin`));
      continue;
    }
    const foe = foeOf(game, e.id);
    if (foe === null) out.push(fault("fall.foe", `enemies.${e.id}.mech.fall`, `${e.name}'s mech.fall is no foe's: a role (hunter or kin), a family and a whole power`));
    else foes.set(e.id, foe);
  }
  const floor = fallTuning(game).floor;
  for (const e of Object.values(game.content.enemies)) {
    const foe = foes.get(e.id);
    if (foe === undefined) continue;
    for (const a of e.pattern.actions) {
      const path = `enemies.${e.id}.${a.id}`;
      // A kin's strike is its printed power, its Grown adding the rest as a status, so the intent shows what comes.
      for (const op of opsIn(a.effect))
        if (op.op === "attack" && foe.role === "kin" && op.amount !== foe.power)
          out.push(fault("fall.kin-strike", path, `${e.name} strikes ${JSON.stringify(op.amount)} but its power is ${foe.power}: a kin strikes for its power`));
      for (const op of opsIn([...a.effect, ...(a.hardEffect ?? [])])) {
        if (op.op === "attack") {
          for (const f of op.flags ?? []) if (!isHitFlag(f)) out.push(fault("fall.hit-word", path, `${e.name}'s ${a.name} carries the hit word ${f}, which the fall does not know: ${HIT_FLAGS.join(", ")}`));
        } else if (op.op === "mech" && op.id === FALL) {
          if (!isFoeEv(op.ev)) out.push(fault("fall.foe-op", path, `${e.name}'s ${a.name} asks the fall to ${op.ev}: a foe Eats, Grows or Waits`));
          else if (typeof op.n !== "number" || !Number.isInteger(op.n) || op.n < (op.ev === "wait" ? 0 : 1)) out.push(fault("fall.foe-op", path, `${e.name}'s ${a.name} ${op.ev}s ${JSON.stringify(op.n)}: a whole number${op.ev === "wait" ? "" : " from 1"}`));
          else if (op.ev === "grow" && foe.role !== "hunter") out.push(fault("fall.foe-op", path, `${e.name} is a kin and Grows: only a hunter Grows`));
          else if (op.ev === "wait" && foe.role !== "kin") out.push(fault("fall.foe-op", path, `${e.name} is a hunter and Waits: only a kin Waits`));
        } else if (op.op === "summon") {
          if (foes.get(op.enemy)?.role !== "kin") out.push(fault("fall.call", path, `${e.name}'s ${a.name} calls ${op.enemy}, which is no kin: a Call brings one kin`));
          if (op.upTo === null || op.upTo > floor) out.push(fault("fall.call", path, `${e.name}'s ${a.name} calls with no limit of ${floor} standing`));
        } else if (op.op === "mend") {
          // Promise 8: nothing heals in a fight (F4's other arm, the hunter's bite healing it, is the tuning's, not a foe's).
          out.push(fault("fall.heal", path, `${e.name}'s ${a.name} mends: nothing heals in a fight`));
        }
      }
    }
  }
  for (const c of Object.values(game.content.cases)) {
    const slots = caseSlots(c);
    if (slots.length === 0) continue;
    const hunters = slots.filter((slot) => foes.get(slot.enemy)?.role === "hunter").length;
    if (hunters !== 1) out.push(fault("fall.hunter", `cases.${c.id}.enemies`, `${c.name} brings ${hunters} hunters: a hunt has one hunter, whose fall wins it`));
  }
  return out;
}
