// The hunt (rules 2, 7 and 9): what each foe shows and does, how it grows, who comes, and how a hunter falls.
//
// A foe's turn is core's: an action of its pattern, a strike core's `attack` with its words (`HitFlag`), everything else
// the fall's own (`FoeEv`). A hunter's pattern is one action a turn, `opener` from turn 1 to the turn before its frenzy and
// then its cycle, so its stage is the turn and nothing moves it. A kin's is its cycle, which begins on the first round it
// may act in: on turn 1 nothing strikes and nothing eats, and each kin waits.
//
// A kin is a creature. Its toughness is its health, and what it grows raises its health and its most health together, so
// its wounds stay what they were. A hunter is a life total, and only its strikes grow. What a foe has grown also stands as
// a status that adds to core's hits, so the strike an intent shows is the strike that comes.

import type { ActionDef, EffectSource, EncSim, EnemyId, EnemyState, EnemyUid, Game, MechFault, Mechanic, Op } from "../../../../packages/core/src/index.ts";
import {
  actionDef, actionId, addEnemy, arrivalOrigin, cardId, caseDef, caseSlots, changeStacks, dealHit, loseHp, defeatEnemies, enemyByUid, enemyDef, enemyId, healEnemy, opsIn, patternOf, showEnemyIntent,
} from "../../../../packages/core/src/index.ts";
import { STATUS } from "../../content/keys.ts";
import { fallOf } from "../state.ts";
import type { Cause, FallEv, FallFoe, FallState, FoeEv, Follower, HitFlag, Was, Who } from "../types.ts";
import { FALL, FALL_EV, FOE_EVS, HIT_FLAGS } from "../types.ts";
import { hasStruck } from "./block.ts";
import { cardOf, caseOf, comesOn, foeOf, idOf } from "./data.ts";
import { allMine, anyStatic, biggest, foeMark, foeRead, hunterOf, isKin, kinPower, leftOf, staticOf, stingWears, theHunter } from "./floor.ts";
import { WOKE, ownForm, ownForms, ownHarder, ownHears, ownTakes } from "./own.ts";
import { bodyOf, isPart, partsOf, standsIn } from "./parts.ts";
import { countTurn } from "./ledger.ts";
import { happen, hurtFrom, oneThing, tell } from "./queue.ts";
import { AWAY } from "./run.ts";
import { fallTuning } from "./tuning.ts";
import { drop } from "./verbs/food.ts";
import { takenWhole } from "./verbs/join.ts";

// ---- reading a foe -----------------------------------------------------------------------------------------------------

// A declaration, not a const: round.ts calls it as the files load, which may be before this one has.
export function ruleCause(key: string): Cause {
  return { by: "rule", key };
}
export const foeCause = (es: EncSim, uid: EnemyUid): Cause => ({ by: "foe", key: enemyByUid(es, uid)?.enemy ?? "", id: uid as number });

export const foeData = (es: EncSim, e: EnemyState): FallFoe | null => foeOf(es.game, e.enemy);

/** A mark on a hunter's health as its row has it, as it is in this fight. */
export function onHealth(es: EncSim, e: EnemyState, mark: number): number {
  const { hp, hardBaseHp = hp } = enemyDef(es.game.content, e.enemy);
  const { written = hardBaseHp, before = hp } = foeData(es, e) ?? {};
  const own = soonerIn(fallOf(es)) > 0;
  const has = es.run.difficulty === "hard" ? (own ? hardBaseHp : written) : own ? hp : before;
  return Math.round((mark * has) / written);
}

// ---- a hunter with turns of its own at a difficulty --------------------------------------------------------------------------

/**
 * The flag of a fight begun since 28 December 2026 with a hunter that has turns of its own at this difficulty (content/foes.ts
 * `onHard`, `onRegular`): their ids begin as `OWN_TURNS` says, and there are as many fewer before its frenzy as the flag says.
 * A fight begun before that has no such flag, and the hunter goes on in it as it began.
 */
export const HARDER = "own.harder";
/** What the ids of a hunter's own turns begin with at a difficulty. */
export const OWN_TURNS = { hard: "hard_", regular: "regular_" } as const;
export const soonerIn = (s: FallState | null): number => s?.flags[HARDER] ?? 0;
/** What a fight that begins now has of it. */
export const harderFrom = (es: EncSim): Readonly<Record<string, number>> => {
  const has = es.run.difficulty === "hard" ? "written" : "before";
  return caseSlots(caseDef(es.game.content, es.enc.caseId)).some((slot) => foeOf(es.game, slot.enemy)?.[has] !== undefined) ? { [HARDER]: 1 } : {};
};

// ---- a hunt that its hunter's own rule turns ---------------------------------------------------------------------------------

/** The flag of a hunt that has turned, for good: the first turn that comes otherwise. Its hunter has other turns from then on (`FallFoe.turned`), and no more kin come. */
export const TURNED = "own.turned";
export const turnsHunt = (es: EncSim, s: FallState): void => void (s.flags[TURNED] ??= es.enc.turn + 1);
/** How many turns the hunter has had since, this one counted; 0 before. */
const turnsSince = (s: FallState, turn: number): number => Math.max(0, turn - (s.flags[TURNED] ?? Infinity) + 1);

/** What the hunter is to do in that turn as its turns are written and the hunt stands now, whatever its own rule makes of it; null for nothing. */
export function writtenFor(es: EncSim, s: FallState, e: EnemyState, turn: number): ActionDef | null {
  const pattern = patternOf(es.game, es, { actor: "enemy", uid: e.uid });
  if (pattern === null) return null;
  const since = turnsSince(s, turn);
  const turned = foeData(es, e)?.turned;
  const round = pattern.then.kind === "cycle" ? pattern.then.order : [];
  const sooner = soonerIn(s);
  if (sooner > 0) {
    const before = pattern.opener.length - sooner;
    const own = since > 0 && turned !== undefined ? `turned_${((since - 1) % turned.turns) + 1}` : turn <= before ? `turn_${turn}` : `frenzy_${((turn - 1 - before) % round.length) + 1}`;
    return actionDef(pattern, actionId(`${OWN_TURNS[es.run.difficulty]}${own}`), es.run.difficulty);
  }
  const id = since > 0 && turned !== undefined ? pattern.actions.find((a) => a.id === `turned_${((since - 1) % turned.turns) + 1}`)?.id : (pattern.opener[turn - 1] ?? round[(turn - 1 - pattern.opener.length) % Math.max(1, round.length)]);
  return id === undefined ? null : actionDef(pattern, id, es.run.difficulty);
}

/** The action a foe shows now, or null before it shows any. */
export function shownAction(es: EncSim, e: EnemyState): ActionDef | null {
  return e.intent === null ? null : actionDef(patternOf(es.game, es, { actor: "enemy", uid: e.uid }), e.intent.action, es.run.difficulty);
}

const isFall = (op: Op, ev: FoeEv): boolean => op.op === "mech" && op.id === FALL && op.ev === ev;
const holds = (a: ActionDef, test: (op: Op) => boolean): boolean => opsIn(a.effect).some(test);

/** The floor glows while a follower of hers with Glow among its colours stands: a dark hunter's numbers show then. */
export const glowing = (es: EncSim, s: FallState): boolean => allMine(s).some((f) => cardOf(es.game, cardId(idOf(f.key)))?.colours.includes("glow") === true);

/** What each strike of a foe is stronger by in this turn alone, or by what has fallen of the bodies it is one of: core adds it as it adds what a status says. */
export const fallFoeDeals = (es: EncSim, s: FallState, uid: EnemyUid, n: number): number => n + (foeRead(s, uid).roused ?? 0) + ownHarder(es, s);

// ---- the marks and the growth of a foe -------------------------------------------------------------------------------------

/** The chassis's statuses of a foe as the module's numbers say: what the screen shows, and what its strikes add. */
export function showMarks(es: EncSim, s: FallState, uid: EnemyUid): void {
  const e = enemyByUid(es, uid);
  if (e === null) return;
  const now = foeRead(s, uid);
  const stacks: Readonly<Record<string, number>> = e.statuses;
  for (const [id, n] of [[STATUS.grown, now.growth], [STATUS.stung, now.stung], [STATUS.dazzled, now.dazzled]] as const) changeStacks(es, { unit: "enemy", uid }, id, n - (stacks[id] ?? 0));
}

/** A foe grows by `n` for good: a kin its body, the hunter its strikes. */
export function foeGrows(es: EncSim, s: FallState, uid: EnemyUid, n: number): void {
  const e = enemyByUid(es, uid);
  if (e === null || n <= 0) return;
  foeMark(s, uid).growth += n;
  showMarks(es, s, uid);
  if (!isKin(es, e)) return;
  // Core has no verb for a foe's most health; its health rises by core's own, so the event the screen folds is the rise.
  (e as { maxHp: number }).maxHp += n;
  healEnemy(es, uid, n);
}

// ---- damage on a foe, and a hunter's fall ------------------------------------------------------------------------------------

/**
 * Damage on a foe by anything: a card's, a strike's, a Vent's, its Sting's (`stopped: false`: no shell is in its way).
 * Returns what it lost. A kin with nothing left sinks as the queue says; a hunter with nothing left falls here and now,
 * and what was left of the blow is gone. `told` tells the blow, before the fall it brings: on a hunter the whole of it, also
 * where it had less health left than that; and on whom it landed, for a hunter of several bodies whose own is gone has it
 * land on another of them.
 */
export function foeTakes(es: EncSim, s: FallState, uid: EnemyUid, n: number, by: EffectSource, o: { readonly cause: Cause; readonly stopped?: false; readonly told?: (n: number, on: EnemyUid) => void }): number {
  const e = enemyByUid(es, uid);
  if (e === null || e.hp <= 0 || es.enc.outcome !== null) return 0;
  const kin = isKin(es, e);
  const other = kin ? null : standsIn(es, s);
  if (other !== null) return foeTakes(es, s, other.uid, n, by, o);
  const sting = o.stopped === false;
  const whole = n - (sting ? 0 : (foeData(es, e)?.shell ?? 0));
  // A blow on the hunter's own body does not go on into the others.
  const most = kin || partsOf(es, s).length === 0 ? Infinity : bodyOf(es, s);
  const lands = kin || whole <= 0 ? whole : Math.min(most, ownTakes(es, s, whole, sting));
  if (lands <= 0) return 0;
  const lost = dealHit(es, by, null, { unit: "enemy", uid }, lands, false);
  if (lost > 0) o.told?.(kin ? lost : lands, uid);
  if (kin && isPart(s, e)) partLoses(es, s, lost, o.cause);
  if (!kin) hunterLost(es, s, e, lost, o.cause);
  return lost;
}
/** The hunter has lost so much health, and what comes of that. */
function hunterLost(es: EncSim, s: FallState, e: EnemyState, lost: number, cause: Cause): void {
  if (lost > 0) countTurn(s.ledger, "hunterbled", lost);
  if (e.hp <= 0) hunterFalls(es, s, e);
  else if (lost > 0) {
    ownHears(es, s, "hurt", lost);
    takesForm(es, s, e);
    happen(es, s, { what: "bleeds", who: null, n: lost, cause });
  }
}
/** What a part of the hunter loses is off all the health it has (parts.ts). */
export function partLoses(es: EncSim, s: FallState, lost: number, cause: Cause): void {
  const hunter = hunterOf(es);
  if (lost <= 0 || hunter === null) return;
  loseHp(es, { unit: "enemy", uid: hunter.uid }, lost, FALL_SOURCE);
  hunterLost(es, s, hunter, lost, cause);
}

/** The other foes that stand: a second body eats them. */
const kinStanding = (es: EncSim, hunter: EnemyUid) => es.enc.enemies.filter((k) => k.uid !== hunter && k.hp > 0).map((k) => k.uid);

/** The body a hunter has still to rise in, at this difficulty's health, or null. */
export function secondOf(es: EncSim, s: FallState, e: EnemyState): { readonly health: number; readonly each: number } | null {
  const second = s.risen ? undefined : foeData(es, e)?.second;
  return second === undefined ? null : { ...second, health: onHealth(es, e, second.health) };
}
/** The kin a hunter eats if it falls now: every one that stands, or none on a turn she inked with Blot. */
const packOf = (es: EncSim, s: FallState, hunter: EnemyUid): readonly EnemyUid[] => (blotted(es, s) ? [] : kinStanding(es, hunter));
/** The health a hunter's second body would rise with now. */
export const risesAt = (es: EncSim, s: FallState, hunter: EnemyUid, second: { readonly health: number; readonly each: number }): number => second.health + second.each * packOf(es, s, hunter).length;

/** The hunter has nothing left: it rises in its second body where it has one, else the kin flee and the fight is won. */
function hunterFalls(es: EncSim, s: FallState, e: EnemyState): void {
  const uid = e.uid;
  const cause = foeCause(es, uid);
  const second = secondOf(es, s, e);
  if (second !== null) {
    s.risen = true;
    turnsHunt(es, s);
    const health = risesAt(es, s, uid, second);
    const pack = packOf(es, s, uid);
    const ate = pack.map((k) => kinPower(es, s, enemyByUid(es, k)!));
    defeatEnemies(es, pack, "fled");
    (e as { maxHp: number }).maxHp = health;
    healEnemy(es, uid, health);
    Object.assign(foeMark(s, uid), { stung: 0, dazzled: 0 });
    showMarks(es, s, uid);
    ownHears(es, s, "rose", ate.length, ate.reduce((a, b) => a + b, 0));
    tell(es, s, FALL_EV.second, health, { who: { e: uid }, cause });
    return;
  }
  huntOver(es, s, uid, "killed");
}

/** The hunt is won, and what kin still stand flee. */
function huntOver(es: EncSim, s: FallState, hunter: EnemyUid, how: "killed" | "fled"): void {
  const kin = kinStanding(es, hunter);
  if (kin.length > 0) tell(es, s, FALL_EV.flee, kin.length, { cause: ruleCause("flee") });
  defeatEnemies(es, [hunter], how);
  defeatEnemies(es, es.enc.enemies.map((k) => k.uid), "fled");
}
/** The hunter goes, by its own rule, as `ev` tells it: that is a hunt won. */
export function huntLeaves(es: EncSim, s: FallState, e: EnemyState, ev: FallEv, n: number): void {
  s.flags[AWAY] = 1;
  huntOver(es, s, e.uid, "fled");
  // Told after it is gone: the log says so once, in these words (`retells`).
  tell(es, s, ev, n, { who: { e: e.uid }, cause: ruleCause("own") });
}

// ---- what a foe does in the hunt's turn: eat, Grow, Rake, stun, swallow, wait, rest, go up -----------------------------------------------------------------

/** Blot: on a turn she inks no foe eats. */
export const blotted = (es: EncSim, s: FallState): boolean => s.ledger.turn.inked > 0 && anyStatic(es, s, "blot") > 0;
/** Tells that a foe goes without its meal by it. */
export const goesWithout = (es: EncSim, s: FallState, e: EnemyState): void => tell(es, s, FALL_EV.noEats, 0, { who: { e: e.uid }, cause: { by: "keepsake", key: "blot" } });

/** The flag that keeps what the hunter ate this round: it is stronger by it from the next round on, so the strikes it shows are the strikes that come. */
const ATE = "turn.ate";

function eats(es: EncSim, s: FallState, e: EnemyState, n: number): void {
  // Going to eat is what it does this turn, whatever is left to eat: a kin is tapped by it.
  if (isKin(es, e)) foeMark(s, e.uid).tapped = true;
  const took = Math.min(n, s.fall);
  if (took <= 0) return;
  if (blotted(es, s)) return goesWithout(es, s, e);
  s.fall -= took;
  if (isKin(es, e)) foeGrows(es, s, e.uid, took);
  else s.flags[ATE] = (s.flags[ATE] ?? 0) + took;
  tell(es, s, FALL_EV.huntEats, took, { who: { e: e.uid }, cause: foeCause(es, e.uid) });
  if (!isKin(es, e)) ownHears(es, s, "ate", took);
}

/** It hits each of these for `n`, all of them at once. It is a hit and no strike (rules 5). */
export function rakes(es: EncSim, s: FallState, e: EnemyState, n: number, whom: readonly Follower[] = s.followers): void {
  const cause = foeCause(es, e.uid);
  oneThing(es, s, () => {
    for (const f of [...whom]) {
      const takes = Math.max(0, n - staticOf(es, s, f, "shell"));
      f.damage += takes;
      hurtFrom(f, cause);
      happen(es, s, { what: "struck", who: { f: f.id }, n: takes, foe: { e: e.uid }, cause, raked: true });
      tell(es, s, FALL_EV.hurt, takes, { who: { f: f.id }, foe: { e: e.uid }, cause });
    }
  });
}

/** Its tail stuns each follower that struck this turn: it is no strike, and what it stuns stays tired as her next turn starts (turn.ts `rests`). */
function tails(es: EncSim, s: FallState, e: EnemyState): void {
  for (const f of s.followers) {
    if (!hasStruck(s, f)) continue;
    f.stunned = true;
    tell(es, s, FALL_EV.stuns, 0, { who: { f: f.id }, foe: { e: e.uid }, cause: foeCause(es, e.uid) });
  }
}

/** The hunter swallows her biggest, before it strikes: it guards nothing, and comes back only once the fight is over. */
function swallows(es: EncSim, s: FallState, e: EnemyState): void {
  const f = biggest(es, s);
  if (f === null) return;
  oneThing(es, s, () => {
    const n = leftOf(es, s, f);
    takenWhole(es, s, f, { e: e.uid }, n, foeCause(es, e.uid));
  });
}

const isFoeEv = (ev: string): ev is FoeEv => (FOE_EVS as readonly string[]).includes(ev);

export const fallEnemyOp: NonNullable<Mechanic<FallState>["enemyOp"]> = {
  apply: (es, s, ev, n, by) => {
    if (!isFoeEv(ev)) throw new Error(`the fall takes no foe's ${ev}: ${FOE_EVS.join(", ")}`);
    const e = by === null ? null : enemyByUid(es, by);
    if (e === null || e.hp <= 0) return;
    acts(s, e.uid);
    const own = { who: { e: e.uid }, cause: foeCause(es, e.uid) } as const;
    if (ev === "eat") eats(es, s, e, n);
    else if (ev === "rake") rakes(es, s, e, n);
    else if (ev === "tail") tails(es, s, e);
    else if (ev === "swallow") swallows(es, s, e);
    else if (ev === "brood") ownHears(es, s, "broods", n);
    else if (ev === "stir") drop(es, s, n, foeCause(es, e.uid), false);
    else if (ev === "grow") {
      foeGrows(es, s, e.uid, n);
      tell(es, s, FALL_EV.huntGrows, n, own);
    } else if (ev === "air") {
      // One whose last strike was the end of Maren has won.
      if (es.run.hp > 0) huntLeaves(es, s, e, FALL_EV.air, es.enc.turn);
    } else tell(es, s, ev === "rest" ? FALL_EV.rests : FALL_EV.stays, 0, own);
  },
  text: (ev, n) => {
    if (ev === "eat") return `eats up to ${n} food`;
    // A kin's strike is its power, and its health grows with it.
    if (ev === "grow") return `its strikes grow by ${n}`;
    if (ev === "rake") return `rakes every follower for ${n}`;
    if (ev === "tail") return "its tail stuns each follower that struck this turn: it stays tired next turn";
    if (ev === "swallow") return "swallows your biggest follower whole, before it strikes";
    // One that is a part of the hunter never blocks (content/foes.ts `wait`).
    if (ev === "wait") return n > 0 ? "does nothing to you this turn" : "waits, so it can block in your next turn";
    if (ev === "rest") return "does nothing to you this turn";
    if (ev === "air") return "goes up for air, and you win";
    if (ev === "brood") return `makes every strike of the others ${n} harder, for good`;
    if (ev === "stir") return `noses ${n} food up out of the mud, on to the sand`;
    throw new Error(`the fall words no foe's ${ev}`);
  },
};

// ---- as her turn starts: who comes, how it grows, what is shown -------------------------------------------------------------------

/** Blot: no kin comes after a turn she inked. */
export const keptAway = (es: EncSim, s: FallState): boolean => s.ledger.last.inked > 0 && anyStatic(es, s, "blot") > 0;
/**
 * The kin the hunt said would come this turn, while there is room for one; none once the hunt has turned, and none after a
 * turn she inked with Blot. They act from this round on.
 */
export function arrive(es: EncSim, s: FallState): void {
  if (s.flags[TURNED] !== undefined || keptAway(es, s)) return;
  for (const key of comesOn(caseOf(es.game, es.enc.caseId), es.enc.turn)) {
    if (!joinsHunt(es, s, key)) return;
  }
}
/** Whether there is room for one kin more on the hunt's side: it has as many places as her floor is written with. */
export const kinRoom = (es: EncSim): boolean => es.enc.enemies.filter((e) => isKin(es, e)).length < fallTuning(es.game).floor;
/** A kin joins the hunt, while there is room for one: `of`, that one of hers was. Returns whether there was. */
export function joinsHunt(es: EncSim, s: FallState, key: string, of?: { readonly who: Who; readonly was: Was }, health?: number): boolean {
  if (!kinRoom(es)) return false;
  const kind = enemyId(idOf(key));
  const uid = addEnemy(es, kind, { origin: arrivalOrigin(es, kind), cast: null, ownStep: null, from: null });
  const e = enemyByUid(es, uid);
  if (e !== null) e.justIn = false;
  if (e !== null && health !== undefined) {
    (e as { maxHp: number }).maxHp = health;
    healEnemy(es, uid, health - e.hp);
  }
  const mark = foeMark(s, uid);
  if (e !== null && foeData(es, e)?.part === true) mark.part = true;
  if (of !== undefined) mark.was = of.was.key;
  tell(es, s, FALL_EV.arrives, 1, { who: { e: uid }, ...(of === undefined ? { cause: ruleCause("arrives") } : { cause: ruleCause("own"), foe: of.who, was: of.was }) });
  return true;
}

/** The hunter's stage this turn: 1 it circles, 2 it hunts, 3 it is in its frenzy. */
function stageOf(s: FallState, foe: FallFoe, turn: number): 1 | 2 | 3 {
  if (foe.stages === undefined) return 2;
  return turn >= foe.stages.frenzies - soonerIn(s) ? 3 : turn >= foe.stages.hunts ? 2 : 1;
}

/** The same, in a hunt that may have turned: from then on it is in its frenzy, or, where its own rule says so, hunts on without one. */
export function stageNow(s: FallState, foe: FallFoe, turn: number): 1 | 2 | 3 {
  if (foe.turned === undefined || turnsSince(s, turn) === 0) return Math.max(stageOf(s, foe, turn), turn >= huntsFrom(s, foe) ? 2 : 1) as 1 | 2 | 3;
  return foe.turned.frenzy ? 3 : 2;
}
/** The turn it begins to hunt as the hunt stands: one that slept hunts from the turn it was woken for. */
export const huntsFrom = (s: FallState, foe: FallFoe): number => Math.min(foe.stages?.hunts ?? 2, s.flags[WOKE] ?? Infinity);
/** The turn its frenzy begins as the hunt stands; Infinity for never. */
export function frenziesFrom(s: FallState, foe: FallFoe): number {
  const at = (foe.stages?.frenzies ?? Infinity) - soonerIn(s);
  const turned = foe.turned === undefined ? undefined : s.flags[TURNED];
  return turned === undefined ? at : foe.turned!.frenzy ? Math.min(at, turned) : Infinity;
}
/** How much stronger its strikes are this turn than in the one before. */
export const growsNow = (s: FallState, foe: FallFoe, turn: number): number =>
  turnsSince(s, turn) > 0 && foe.turned?.frenzy === false ? (turnsSince(s, turn) > 1 ? foe.turned.grow : 0) : turn > frenziesFrom(s, foe) ? (foe.stages?.grow ?? 0) : 0;

/** The hunter's stage begins, or it is stronger than the turn before: each turn of its frenzy after the first, and of a hunt that has turned. */
export function stageTurns(es: EncSim, s: FallState): void {
  const uid = theHunter(es);
  const e = uid === null ? null : enemyByUid(es, uid);
  const foe = e === null ? null : foeData(es, e);
  if (uid === null || foe?.stages === undefined) return;
  const { turn } = es.enc;
  const own = { who: { e: uid }, cause: ruleCause("stage") } as const;
  const stage = stageNow(s, foe, turn);
  if (turn === 1 || stageNow(s, foe, turn - 1) < stage) tell(es, s, FALL_EV.stage, stage, own);
  const more = growsNow(s, foe, turn);
  if (more <= 0) return;
  foeGrows(es, s, uid, more);
  tell(es, s, FALL_EV.huntGrows, more, own);
}

/** Shows this action in place of the one it shows. */
function shows(es: EncSim, e: EnemyState, a: ActionDef | undefined): void {
  if (a === undefined || e.intent === null || e.intent.action === a.id) return;
  e.intent.action = a.id;
  es.log.emit({ e: "intent", actor: e.uid, action: a.id, hesitate: e.intent.hesitate });
}

/** What an action's id ends in after its turn's own: the form of the turn it is ("turn_4_x3", "turn_4_dry"). */
const turnOf = (id: string): string => /^(?:hard_|regular_)?(?:turn|turned|frenzy)_\d+/.exec(id)?.[0] ?? id;
/** Shows the turn in the form the hunter's own rule picks, where it picks one. Once the hunt's turn has begun it stays as it is. */
export function takesForm(es: EncSim, s: FallState, e: EnemyState): void {
  const form = e.intent === null || s.flags[HUNTS] === 1 ? undefined : ownForm(es, s);
  if (form === undefined) return;
  const of = turnOf(e.intent!.action);
  shows(es, e, patternOf(es.game, es, { actor: "enemy", uid: e.uid })?.actions.find((a) => a.id === (form === null ? of : `${of}_${form}`)));
}

/**
 * What the hunt shows for this round. Core drew each foe's next act as the hunt's last turn ended; on turn 1 each kin waits
 * instead, and its order begins the round after. A foe shows an Eat only over food: a kin shows its next act in its place,
 * and a hunter the same turn without its Eat, since its turns are the plate's. Once the hunt
 * has turned the hunter has its other turns, one after another, round and round, and one with turns of its own at this difficulty
 * has those from the first on. Then its own rule picks the form.
 */
export function drawHunt(es: EncSim, s: FallState): void {
  for (const e of es.enc.enemies) {
    const pattern = patternOf(es.game, es, { actor: "enemy", uid: e.uid });
    if (pattern === null) continue;
    if (!isKin(es, e)) {
      if (turnsSince(s, es.enc.turn) > 0 || soonerIn(s) > 0) shows(es, e, writtenFor(es, s, e, es.enc.turn) ?? undefined);
      const a = shownAction(es, e);
      if (a !== null && s.fall <= 0) shows(es, e, pattern.actions.find((x) => x.id === `${a.id}_dry`));
      takesForm(es, s, e);
    } else if (es.enc.turn <= 1) {
      shows(es, e, pattern.actions.find((a) => holds(a, (op) => isFall(op, "wait"))));
      e.cursor.taken = 0;
    } else if (s.fall <= 0) {
      for (let i = 0; i < pattern.actions.length && holds(shownAction(es, e)!, (op) => isFall(op, "eat")); i++) showEnemyIntent(es, e.uid, es.enc.turn);
    }
  }
}

// ---- as the hunt's turn starts, and as the round ends ---------------------------------------------------------------------------

/**
 * The hunt's turn begins: the kin untap, then each Stung foe takes its Sting, which falls by 1. A hunter that falls to it
 * loses the fight here. Then a Dazzled kin is held: it does nothing this turn, and what it was about to do it does next.
 */
export function huntBegins(es: EncSim, s: FallState): void {
  const foes = es.enc.enemies.map((e) => e.uid);
  for (const uid of foes) foeMark(s, uid).tapped = false;
  const cause = ruleCause("sting");
  const wears = stingWears(es, s);
  oneThing(es, s, () => {
    for (const uid of foes) {
      const now = foeMark(s, uid);
      const n = now.stung;
      const e = enemyByUid(es, uid);
      if (n <= 0 || e === null) continue;
      now.stung -= wears;
      showMarks(es, s, uid);
      hurtFrom(e, cause);
      foeTakes(es, s, uid, n, FALL_SOURCE, { cause, stopped: false, told: (took, on) => tell(es, s, FALL_EV.stung, took, { who: { e: on }, cause }) });
    }
  });
  if (es.enc.outcome !== null) return;
  ownHears(es, s, "begins");
  for (const e of es.enc.enemies) if (!isKin(es, e)) takesForm(es, s, e);
  s.flags[HUNTS] = 1;
  for (const e of es.enc.enemies) holdsStill(es, s, e);
}

/** The flag of the hunt's turn, from the moment its Dazzled kin are held; and of each foe that has begun to act in it, by its uid. */
export const HUNTS = "turn.hunts";
const ACTED = "turn.acted ";
export const acts = (s: FallState, uid: EnemyUid): void => void (s.flags[`${ACTED}${uid}`] = 1);
export const hasActed = (s: FallState, uid: EnemyUid): boolean => s.flags[`${ACTED}${uid}`] === 1;
/**
 * A Dazzled kin does nothing in the hunt's turn, one Dazzled in the middle of it before it has acted as much as any
 * other; what it was about to do it does next.
 */
export function holdsStill(es: EncSim, s: FallState, e: EnemyState): void {
  if (s.flags[HUNTS] !== 1 || s.flags[`${ACTED}${e.uid}`] === 1 || !isKin(es, e) || foeRead(s, e.uid).dazzled <= 0 || e.intent === null || e.intent.hesitate) return;
  e.intent.hesitate = true;
  e.cursor.taken = Math.max(0, e.cursor.taken - 1);
}

/** The round is over: what the hunter ate makes it stronger, what was Dazzled no longer is, the kin's wounds close, and each may block again. Of a foe that is gone nothing is kept. */
export function huntRests(es: EncSim, s: FallState): void {
  const here = new Set(es.enc.enemies.map((e) => String(e.uid)));
  for (const uid of Object.keys(s.foes)) if (!here.has(uid)) delete s.foes[uid];
  ownHears(es, s, "over");
  const hunter = theHunter(es);
  if (hunter !== null) foeGrows(es, s, hunter, s.flags[ATE] ?? 0);
  for (const e of es.enc.enemies) {
    const now = foeMark(s, e.uid);
    now.dazzled = 0;
    now.blocked = false;
    showMarks(es, s, e.uid);
    if (isKin(es, e) && !isPart(s, e)) healEnemy(es, e.uid, e.maxHp - e.hp);
  }
}

/** The module's own doing, as core's damage and narration name it. */
export const FALL_SOURCE: EffectSource = { src: "module", id: FALL };

// ---- as the chassis asks ---------------------------------------------------------------------------------------------------------

const isHitFlag = (flag: string): flag is HitFlag => (HIT_FLAGS as readonly string[]).includes(flag);

/** Each word of a strike as the terms name it. */
const HIT_WORD: Readonly<Record<HitFlag, string>> = { light: "light", heavy: "heavy", through: "Through", beckon: "Beckon", gape: "Gape", sting: "Threads", sword: "sword", squeeze: "no guard stops it", lamp: "a lamp's", eaten: "one it ate" };
export const fallHitWords = (_game: Game, flag: string): string | null => (isHitFlag(flag) ? HIT_WORD[flag] : null);

/** A kin's power and toughness, as printed or as they stand, and its odd rule; null for the hunter, a life total. */
export function fallFoeBody(game: Game, enemy: EnemyId, now?: { readonly es: EncSim; readonly uid: EnemyUid }): string | null {
  const foe = foeOf(game, enemy);
  if (foe === null || foe.role !== "kin") return null;
  const e = now === undefined ? null : enemyByUid(now.es, now.uid);
  const s = now === undefined ? null : fallOf(now.es);
  const body = e === null || s === null ? `${foe.power}/${enemyDef(game.content, enemy).hp}` : `${kinPower(now!.es, s, e)}/${e.hp}`;
  return [body, ...(foe.threads === undefined ? [] : [`Threads ${foe.threads}`]), ...(foe.shell === undefined ? [] : [`each hit on it is ${foe.shell} smaller`]), ...(foe.blind === true ? ["cannot be Dazzled"] : [])].join(", ");
}

/** A dark hunter's strikes, while the floor does not glow. */
export function fallIntentHidden(es: EncSim, s: FallState, enemy: EnemyUid): boolean {
  const e = enemyByUid(es, enemy);
  if (e === null || foeData(es, e)?.dark !== true || glowing(es, s)) return false;
  const a = shownAction(es, e);
  return a !== null && holds(a, (op) => op.op === "attack");
}

/** The kin still to come: of those that come every turn, the next. */
export function fallComing(es: EncSim, s: FallState): number {
  if (s.flags[TURNED] !== undefined) return 0;
  const { arrivals = {}, every } = caseOf(es.game, es.enc.caseId);
  return Object.entries(arrivals).reduce((n, [turn, kin]) => n + (Number(turn) > es.enc.turn ? kin.length : 0), every === undefined ? 0 : 1);
}

export function fallFellToWin(es: EncSim): readonly EnemyUid[] {
  const hunter = theHunter(es);
  return hunter === null ? [] : [hunter];
}

// ---- the check -------------------------------------------------------------------------------------------------------------------

const fault = (code: string, path: string, message: string): MechFault => ({ code, path, message });

/** What the hunts need of the game: a hunter and its stages, each kin's strike its power, every word known, arrivals that are kin. */
export function foesCheck(game: Game): readonly MechFault[] {
  const out: MechFault[] = [];
  for (const e of Object.values(game.content.enemies)) {
    const at = `enemies.${e.id}`;
    const foe = foeOf(game, e.id);
    if (foe === null) {
      out.push(fault("fall.foe", `${at}.mech.fall`, `${e.name}'s mech.fall is no foe's: a role (hunter or kin), a family and a whole power`));
      continue;
    }
    const { opener, then, actions } = e.pattern;
    if (foe.own !== undefined && (foe.role !== "hunter" || foe.own.says.trim() === "")) out.push(fault("fall.own", `${at}.mech.fall.own`, `${e.name} has a rule of its own and ${foe.role === "hunter" ? "no sentence that says it" : "is no hunter"}`));
    if (foe.role === "hunter") {
      const { stages } = foe;
      if (stages === undefined) out.push(fault("fall.stages", `${at}.mech.fall.stages`, `${e.name} says no turn its hunt and its frenzy begin`));
      else if (then.kind !== "cycle" || opener.length !== stages.frenzies - 1) out.push(fault("fall.stages", `${at}.pattern`, `${e.name} frenzies from turn ${stages.frenzies} and has ${opener.length} turns before its cycle: one action a turn until then`));
      for (const [as, has] of [[OWN_TURNS.hard, foe.written], [OWN_TURNS.regular, foe.before]] as const)
        if (has !== undefined)
          for (const id of [...opener.slice(0, -1), ...(then.kind === "cycle" ? then.order : []), ...Array.from({ length: foe.turned?.turns ?? 0 }, (_, i) => `turned_${i + 1}`)])
            if (!actions.some((a) => a.id === `${as}${id}`)) out.push(fault("fall.own-turns", `${at}.pattern`, `${e.name} has turns of its own at a difficulty, and no ${as}${id}`));
      for (let i = 1; i <= (foe.turned?.turns ?? 0); i++) if (!actions.some((a) => a.id === `turned_${i}`)) out.push(fault("fall.turned", `${at}.pattern`, `${e.name} has ${foe.turned!.turns} turns once its hunt has turned, and no turned_${i}`));
      if (foe.turned !== undefined && (foe.turned.turns < 1 || foe.turned.grow < 1)) out.push(fault("fall.turned", `${at}.mech.fall.turned`, `${e.name}'s hunt turns, and then it has no turn or does not grow, so the fight could be waited out`));
      if (stages !== undefined && stages.grow < 1) out.push(fault("fall.stages", `${at}.mech.fall.stages`, `${e.name}'s frenzy does not grow, so the fight could be waited out`));
    } else if (!actions.some((a) => holds(a, (op) => isFall(op, "wait")))) out.push(fault("fall.wait", `${at}.pattern`, `${e.name} has no Wait among its actions, and it waits on turn 1`));
    for (const a of actions) {
      const path = `${at}.${a.id}`;
      const ops = opsIn([...a.effect, ...(a.hardEffect ?? [])]);
      // A form of a turn is its own rule's to show.
      if (foe.role === "hunter" && a.id === turnOf(a.id) && holds(a, (op) => isFall(op, "eat")) && holds(a, (op) => op.op === "attack") && !actions.some((x) => x.id === `${a.id}_dry`))
        out.push(fault("fall.dry", path, `${e.name}'s ${a.name} eats and strikes and has no ${a.id}_dry, the same without its Eat, to show over an empty fall`));
      const forms = foe.own === undefined || a.id !== turnOf(a.id) ? [] : ownForms(e, foe.own, { ...a, id: actionId(a.id.replace(/^(?:hard|regular)_/, "")) });
      for (const form of forms) if (!actions.some((x) => x.id === `${a.id}_${form}`)) out.push(fault("fall.form", path, `${e.name}'s own rule may ask for ${a.id}_${form}, and it has none`));
      for (const op of ops) {
        if (op.op === "attack") {
          if (foe.role === "kin" && op.amount !== foe.power) out.push(fault("fall.kin-strike", path, `${e.name} strikes ${JSON.stringify(op.amount)} but its power is ${foe.power}: a kin strikes for its power`));
          if (op.times !== 1) out.push(fault("fall.strikes", path, `${e.name}'s ${a.name} strikes ${JSON.stringify(op.times)} times in one operation: each strike is its own, with its own guards`));
          for (const f of op.flags ?? []) if (!isHitFlag(f)) out.push(fault("fall.hit-word", path, `${e.name}'s ${a.name} carries the hit word ${f}, which the fall does not know: ${HIT_FLAGS.join(", ")}`));
        } else if (op.op !== "mech" || op.id !== FALL || !isFoeEv(op.ev)) out.push(fault("fall.foe-op", path, `${e.name}'s ${a.name} does ${op.op}: a foe strikes, eats, Grows, Rakes, stirs, swallows, broods, rests, waits or goes up for air, or its tail stuns`));
        else if (op.ev !== "wait" && op.ev !== "rest" && op.ev !== "swallow" && op.ev !== "tail" && op.ev !== "air" && (typeof op.n !== "number" || !Number.isInteger(op.n) || op.n < 1)) out.push(fault("fall.foe-op", path, `${e.name}'s ${a.name} ${op.ev}s ${JSON.stringify(op.n)}: a whole number from 1`));
      }
    }
  }
  for (const c of Object.values(game.content.cases)) {
    const hunters = caseSlots(c).filter((slot) => foeOf(game, slot.enemy)?.role === "hunter").length;
    if (caseSlots(c).length > 0 && hunters !== 1) out.push(fault("fall.hunter", `cases.${c.id}.enemies`, `${c.name} brings ${hunters} hunters: a hunt has one, whose fall wins it`));
    const { arrivals = {}, every } = caseOf(game, c.id);
    for (const [turn, kin] of [...Object.entries(arrivals), ...(every === undefined ? [] : [[String(every.from), [every.kin]] as const])])
      for (const key of kin) if (game.content.enemies[enemyId(idOf(key))] === undefined || foeOf(game, enemyId(idOf(key)))?.role !== "kin") out.push(fault("fall.arrival", `cases.${c.id}.mech.fall.arrivals`, `${c.name} brings ${key} on turn ${turn}, which is no kin`));
  }
  return out;
}
