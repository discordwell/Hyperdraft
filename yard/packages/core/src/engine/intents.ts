// Patterns and intents (rules 46-48, 53, 56-57, 139). Unit: engine (U1).

import type { ActionId, EnemyOrigin, EnemyUid } from "../ids.ts";
import { actionId } from "../ids.ts";
import type { ActionDef, Difficulty, PatternDef, PatternSwap } from "../content.ts";
import type { ActorRef, Effect } from "../ops.ts";
import { fact } from "../fact.ts";
import type { EncSim, Game } from "../rules.ts";
import type { IntentActor } from "../rng-keys.ts";
import { rngKeys } from "../rng-keys.ts";
import type { ActiveSwap, EnemyState, PatternCursor, ShownIntent } from "../state.ts";
import { rollPick } from "../rng.ts";
import { caseDef, enemyByUid, enemyDef } from "./lookup.ts";
import { caseHere } from "../run/jobs.ts";
import { fixTold, sitOut, tossCoins } from "./waves.ts";
import { opsIn, progressSteps } from "../query.ts";
import { hasStatic } from "./in-force.ts";
import { mechFoeMove, mechHidesIntent } from "../mechanic.ts";
import { hesitate } from "../ops/changeIntent.ts";
import { hisHits } from "../ops/playsYours.ts";

/** The built-in Hesitate action (rule 57): does nothing. */
export const HESITATE: ActionDef = { id: actionId("hesitate"), name: "Hesitate", effect: [] };

/**
 * The pattern's next action for `turn`, advancing the cursor: what its slot opens
 * with (`PatternCursor.first`), the opener in order, then the cycle, or a weighted pick rolled now (rule 48) with key
 * rngKeys.intent(enc, the Scene or the enemy's origin, turn), a stated pick
 * found by rngKeys.statedIntent, and "never twice in a row" honoured.
 */
export function nextAction(es: EncSim, actor: IntentActor, pattern: PatternDef, cursor: PatternCursor, turn: number): ActionId {
  if (cursor.first !== undefined) {
    const [now, ...rest] = cursor.first;
    if (rest.length === 0) delete cursor.first;
    else cursor.first = rest;
    if (now !== undefined) return now;
  }
  const index = cursor.taken;
  cursor.taken += 1;
  const opened = pattern.opener[index];
  if (opened !== undefined) return opened;
  const then = pattern.then;
  if (then.kind === "cycle") {
    const id = then.order[(index - pattern.opener.length) % then.order.length];
    if (id === undefined) throw new Error("unreachable: empty cycle");
    return id;
  }
  const enc = es.enc.key;
  const who = actor.actor === "scene" ? "scene" : originOf(es, actor.uid);
  const picked = rollPick(es.run, rngKeys.intent(enc, who, turn), then.options, cursor.lastPick, rngKeys.statedIntent(enc, actor, turn));
  cursor.prevPick = cursor.lastPick;
  cursor.lastPick = picked;
  return picked;
}

function originOf(es: EncSim, uid: EnemyUid): EnemyOrigin {
  const e = enemyByUid(es, uid);
  if (e === null) throw new Error(`enemy ${uid} is not on the board`);
  return e.origin;
}

/** Whether an active swap names this actor. */
function swapActorIs(es: EncSim, swap: ActiveSwap, actor: IntentActor): boolean {
  if (swap.actor.actor === "scene" || actor.actor === "scene") return swap.actor.actor === actor.actor;
  const e = enemyByUid(es, actor.uid);
  return e !== null && e.enemy === swap.actor.enemy;
}

/** Whether a step (or the optional step) with this key has filled. */
function stepFilled(es: EncSim, key: string): boolean {
  const p = es.enc.progress;
  if (progressSteps(p).some((s) => s.key === key && s.filled)) return true;
  return p.optional !== null && p.optional.def.key === key && p.optional.filled;
}

/**
 * Rule 139: the action after pattern swaps (by filled step or set flag) and `enc.swaps`.
 * Flag swaps are in force "from the start of the encounter", so startEncounter
 * copies the ones whose flag was set then into `enc.swaps`; step swaps are read
 * from the case now, after them: a move changed as the case opened is not the one the step takes away (the warned Ragman
 * swings where he would have called, and the debts read change nothing of it). Chained swaps apply in turn; a cycle of
 * swaps stops after one pass over every swap.
 */
export function effectiveAction(es: EncSim, actor: IntentActor, picked: ActionId): ActionId {
  const pattern = patternOf(es.game, es, actor);
  // Most patterns swap nothing: the action as picked, without building the empty list (every intent of a searched turn asks).
  if ((pattern === null || pattern.swaps.length === 0) && es.enc.swaps.length === 0) return picked;
  const swaps: { readonly from: ActionId; readonly to: ActionId }[] = [
    ...es.enc.swaps.filter((s) => swapActorIs(es, s, actor)),
    ...(pattern === null ? [] : pattern.swaps.filter((s) => s.when.swap === "stepFilled" && stepFilled(es, s.when.step))),
  ];
  let action = picked;
  for (let pass = 0; pass <= swaps.length; pass++) {
    const swap = swaps.find((s) => s.from === action);
    if (swap === undefined) break;
    action = swap.to;
  }
  return action;
}

/**
 * Rule 139: whether a pattern's step swap changes what its actor does once the step fills, given the swaps in force
 * now. A flag swap can already make the same change: the warned Ragman on the Roofs swings Count It Twice from turn 1,
 * so reading the debts changes nothing of his (tune-midcheck T1, 2026-12-06).
 */
export function stepSwapChanges(es: EncSim, actor: ActorRef, pattern: PatternDef, swap: PatternSwap): boolean {
  const mine = (s: ActiveSwap) => (actor.actor === "scene" ? s.actor.actor === "scene" : s.actor.actor === "enemy" && s.actor.enemy === actor.enemy);
  const flagged = es.enc.swaps.filter(mine);
  // The step's own swaps count as not yet made, so a filled step still says what filling it did.
  const own = swap.when.swap === "stepFilled" ? swap.when.step : null;
  const steps = (withIt: boolean) =>
    pattern.swaps.filter((s) => s.when.swap === "stepFilled" && (withIt ? s === swap || (s.when.step !== own && stepFilled(es, s.when.step)) : s.when.step !== own && stepFilled(es, s.when.step)));
  // effectiveAction's order: the swaps in force, then the pattern's filled step swaps.
  const chain = (list: readonly { readonly from: ActionId; readonly to: ActionId }[]): ActionId => {
    let action = swap.from;
    for (let pass = 0; pass <= list.length; pass++) {
      const s = list.find((x) => x.from === action);
      if (s === undefined) break;
      action = s.to;
    }
    return action;
  };
  return chain([...flagged, ...steps(true)]) !== chain([...flagged, ...steps(false)]);
}

/**
 * Whether `from` can still be one of the actor's actions: the intent it shows now or one its pattern has still to choose
 * (the rest of its opener, or its cycle or pick), for the Scene or any enemy of the type on the board; an enemy of the
 * type still to come starts its pattern anew. A step's swap of an action that can never come again changes nothing, so
 * the step does not say it does (teeth, 2026-12-07: the Ragman's Call in a Debt and Foreclose are in his first round
 * only).
 */
export function stillToCome(es: EncSim, actor: ActorRef, pattern: PatternDef, from: ActionId): boolean {
  const then = pattern.then.kind === "cycle" ? pattern.then.order : pattern.then.options.map((o) => o.action);
  // The rest of the opener from the action shown now (chosen at taken - 1), then the cycle or pick, which repeats.
  const ahead = (cursor: PatternCursor): boolean => then.includes(from) || pattern.opener.slice(Math.max(0, cursor.taken - 1)).includes(from);
  if (actor.actor === "scene") return ahead(es.enc.scene.cursor);
  const coming = caseHere(es).waves.some((w, i) => es.enc.waves[i]?.came === 0 && w.enemies.some((slot) => slot.enemy === actor.enemy));
  const onBoard = es.enc.enemies.filter((e) => e.enemy === actor.enemy);
  // A case may open a foe with a move its pattern has nowhere (`PatternCursor.first`).
  return coming || onBoard.length === 0 || onBoard.some((e) => e.intent?.action === from || e.cursor.first?.includes(from) === true || ahead(e.cursor));
}

/** The move the actor takes up for `turn`: what its pattern picks, its cursor moved on, as the steps filled and the room (`FoeRules.move`) make it. */
export function moveFor(es: EncSim, actor: IntentActor, pattern: PatternDef, cursor: PatternCursor, turn: number): ActionId {
  const own = effectiveAction(es, actor, nextAction(es, actor, pattern, cursor, turn));
  return actor.actor === "enemy" ? mechFoeMove(es, actor.uid, own) : own;
}

function show(es: EncSim, actor: IntentActor, pattern: PatternDef, cursor: PatternCursor, turn: number): ShownIntent {
  const intent: ShownIntent = { action: moveFor(es, actor, pattern, cursor, turn), hesitate: false };
  es.log.emit({ e: "intent", actor: actor.actor === "scene" ? null : actor.uid, action: intent.action, hesitate: false });
  return intent;
}

/**
 * The move this enemy shows as your next turn opens, as things stand now: null where it is a pick still to be rolled
 * (rule 48). Changes nothing.
 */
export function nextOf(es: EncSim, e: EnemyState): ActionId | null {
  const actor: IntentActor = { actor: "enemy", uid: e.uid };
  const { pattern } = enemyDef(es.game.content, e.enemy);
  if (e.cursor.first === undefined && e.cursor.taken >= pattern.opener.length && pattern.then.kind !== "cycle") return null;
  return moveFor(es, actor, pattern, { ...e.cursor }, es.enc.turn + 1);
}

/**
 * Rule 53 (and rule 95's first intents): every enemy and the Scene show their
 * intents for `turn`. As the Scene shows its, the coin of each wave due on
 * "turn+1 or turn+2" is tossed (rule 178), so the tell of a wave due next turn
 * shows with it (rule 179).
 */
export function showIntents(es: EncSim, turn: number, atIt: ReadonlySet<string> = new Set()): void {
  // Nobody swings on turn 1 (content Tuning.firstInWait): those a fight opens with are just in, and show turn 2's move,
  // but for one who is at something already (PatternDef.atIt, or `atIt` here: EnemySlot.hardAtIt, by its origin).
  const wait = turn === 1 && es.game.content.tuning.firstInWait === true;
  for (const e of es.enc.enemies) {
    if (e.moved === true) delete e.moved;
    if ((wait && enemyDef(es.game.content, e.enemy).pattern.atIt !== true && !atIt.has(e.origin)) || (!e.justIn && sitOut(es, e, turn))) {
      e.justIn = true;
      showEnemyIntent(es, e.uid, turn + 1);
      continue;
    }
    // Rule 53: one just in (rule 54) keeps the intent it showed as it came in, for this turn, and is just in no more.
    if (e.justIn) e.justIn = false;
    else showEnemyIntent(es, e.uid, turn);
    // Stopped a turn ago, as he told of it (engine/answer.ts).
    if (e.nextStopped === true) {
      delete e.nextStopped;
      hesitate(es, e.uid);
    }
  }
  const scene: IntentActor = { actor: "scene" };
  const pattern = patternOf(es.game, es, scene);
  // A room that hurts you (a fire, cold water: its actions say how they hit) waits as its people do; one that only sends
  // rats up a chute or pours you a drink starts at once.
  const still = pattern === null || (wait && pattern.actions.some((a) => a.how !== undefined));
  es.enc.scene.intent = still ? null : show(es, scene, pattern, es.enc.scene.cursor, turn);
  tossCoins(es, turn);
  fixTold(es, turn);
}

/** Shows one enemy's intent for `turn` (an arrival during the player's turn shows the next turn's, rule 54). */
export function showEnemyIntent(es: EncSim, uid: EnemyUid, turn: number): void {
  const e = enemyByUid(es, uid);
  if (e === null) throw new Error(`enemy ${uid} is not on the board`);
  e.intent = show(es, { actor: "enemy", uid }, enemyDef(es.game.content, e.enemy).pattern, e.cursor, turn);
}

/**
 * In a fight an earlier build saved: a foe, or the Scene, about to make a move its pattern no longer has shows the one the
 * pattern has at that place now (Pelagic's lead, 2026-12-22: 13 of 82 old fights were refused for a move renamed since).
 */
export function showMovesGone(es: EncSim): void {
  const again = (actor: IntentActor, at: { readonly cursor: PatternCursor; intent: ShownIntent | null }, turn: number): void => {
    const pattern = patternOf(es.game, es, actor);
    const has = (id: ActionId): boolean => id === HESITATE.id || pattern!.actions.some((a) => a.id === id);
    if (pattern === null || at.intent === null || has(at.intent.action)) return;
    const { cursor } = at, { hesitate } = at.intent;
    // Back to where it stood before it chose; a move it opened with (`first`) was not counted.
    cursor.taken = Math.max(cursor.from ?? 0, cursor.taken - 1);
    cursor.lastPick = cursor.prevPick;
    if (cursor.first !== undefined) cursor.first = cursor.first.filter(has);
    const now = show(es, actor, pattern, cursor, turn);
    // One that had lost its move has lost this one.
    at.intent = hesitate && now !== null ? { ...now, hesitate } : now;
  };
  const { turn, enemies, scene } = es.enc;
  for (const e of enemies) again({ actor: "enemy", uid: e.uid }, e, e.justIn ? turn + 1 : turn);
  again({ actor: "scene" }, scene, turn);
}

/** Somebody a rule wakes in the middle of a turn: he makes this move as the turn ends, just in or not, whatever he showed (showMove, ops/changeIntent.ts, only changes what an acting foe shows). */
export function rouse(es: EncSim, uid: EnemyUid, action: ActionId): void {
  const e = enemyByUid(es, uid);
  if (e === null || (e.intent?.action === action && !e.justIn)) return;
  e.intent = { action, hesitate: false };
  e.justIn = false;
  es.log.emit({ e: "intent", actor: uid, action, hesitate: false });
}

/** Rule 139 "at once": re-derive shown intents after a swap became active. */
export function refreshSwappedIntents(es: EncSim): void {
  const refresh = (actor: IntentActor, intent: ShownIntent | null): void => {
    if (intent === null) return;
    const to = effectiveAction(es, actor, intent.action);
    if (to === intent.action) return;
    intent.action = to;
    es.log.emit({ e: "intent", actor: actor.actor === "scene" ? null : actor.uid, action: to, hesitate: intent.hesitate });
  };
  for (const e of es.enc.enemies) {
    const swung = aboutToSwing(es, e);
    refresh({ actor: "enemy", uid: e.uid }, e.intent);
    if (!swung && aboutToSwing(es, e)) e.intent!.turned = true;
  }
  refresh({ actor: "scene" }, es.enc.scene.intent);
}

/** A move as Hard makes it. */
const asHard = fact((a: ActionDef): ActionDef => (a.hardEffect ? { ...a, effect: a.hardEffect } : a));

/** The ActionDef for an id in a pattern, or HESITATE. */
export function actionDef(pattern: PatternDef | null, id: ActionId, difficulty: Difficulty = "regular"): ActionDef {
  if (id === HESITATE.id) return HESITATE;
  const found = pattern?.actions.find((a) => a.id === id);
  if (found === undefined) throw new Error(`action ${id} is not in the pattern`);
  return difficulty === "hard" ? asHard(found) : found;
}

/** The pattern of an enemy or the Scene. */
export function patternOf(game: Game, es: EncSim, actor: IntentActor): PatternDef | null {
  if (actor.actor === "scene") return caseDef(game.content, es.enc.caseId).scene.pattern;
  const e = enemyByUid(es, actor.uid);
  return e === null ? null : enemyDef(game.content, e.enemy).pattern;
}

/**
 * Whether this enemy's intent is hidden now: every enemy's under hideIntents (V34f), or one a module hides (mechanic.ts
 * intentHidden, ask T3-contract 6). What reads a shown intent reads it through here.
 */
export function intentHidden(es: EncSim, uid: EnemyUid): boolean {
  return hasStatic(es, "hideIntents") || mechHidesIntent(es, uid);
}

const strikes = fact((effect: Effect): boolean => opsIn(effect).some((op) => op.op === "attack"));
/** The words of a move that have him play cards of yours at you. */
const borrows = fact((effect: Effect) => opsIn(effect).flatMap((op) => (op.op === "playsYours" ? [op] : [])));

const NOTHING: Effect = [];
/** What this enemy does at the end of this turn, as things stand: nothing where he was just let in (rule 54) or Hesitates (rule 57). */
function doesNow(es: EncSim, e: EnemyState): Effect {
  if (e.intent === null || e.intent.hesitate || e.justIn) return NOTHING;
  return actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action, es.run.difficulty).effect;
}

const hitsYou = (es: EncSim, does: Effect): boolean => strikes(does) || borrows(does).some((op) => hisHits(es, op).length > 0);

/** Whether this enemy attacks you at the end of this turn: what he does holds an attack, or cards of yours that hit in his hands. */
export const aboutToAttack = (es: EncSim, e: EnemyState): boolean => hitsYou(es, doesNow(es, e));

/**
 * The next blow at you in this enemy's own order, as the swaps in force and the room have it: what he swings with when he
 * drops whatever he was about (`goad`). A move that has a second one beside it (content ActionDef.second: what he does if you
 * hit him) counts with both, so one who only digs swings the shovel he shows. Null where he has none. No pick is rolled for
 * it: of moves he picks among it is the likeliest. Changes nothing.
 */
export function nextBlow(es: EncSim, e: EnemyState): ActionId | null {
  const { pattern } = enemyDef(es.game.content, e.enemy);
  const { then } = pattern;
  const at = Math.max(0, e.cursor.taken - pattern.opener.length);
  const round = then.kind === "cycle" ? then.order.map((_, i) => then.order[(at + i) % then.order.length]!) : [...then.options].sort((a, b) => b.weight - a.weight).map((o) => o.action);
  const def = (id: ActionId): ActionDef => actionDef(pattern, id, es.run.difficulty);
  const blowOf = (move: ActionId): ActionId | null => [move, def(move).second?.to].find((id) => id !== undefined && hitsYou(es, def(id).effect)) ?? null;
  const shown = e.intent === null ? null : blowOf(e.intent.action);
  if (shown !== null) return shown;
  for (const id of [...(e.cursor.first ?? []), ...pattern.opener.slice(e.cursor.taken), ...round]) {
    const blow = blowOf(mechFoeMove(es, e.uid, effectiveAction(es, { actor: "enemy", uid: e.uid }, id)));
    if (blow !== null) return blow;
  }
  return null;
}

/** How many of your coming cards he plays at you at the end of this turn. */
export const aboutToPlay = (es: EncSim, e: EnemyState): number => borrows(doesNow(es, e)).reduce((n, op) => n + op.n, 0);

/**
 * Whether he swings at the end of this turn at all: at you, or at somebody here who is theirs to hit and not yours
 * (content `healthShows`: Old Tuesday at your side, the men on the picket). It is what a case waits for as it closes
 * (enemy-turn.ts `blowsToCome`), so only a blow that he showed as your turn began counts: one that a filled step gave him
 * since may have come with the very pitch that closes the case, and a pitch leaves you nothing to answer it with.
 */
export function aboutToSwing(es: EncSim, e: EnemyState): boolean {
  if (e.intent?.turned === true) return false;
  if (aboutToAttack(es, e)) return true;
  if (e.intent === null || e.intent.hesitate || e.justIn) return false;
  const action = actionDef(patternOf(es.game, es, { actor: "enemy", uid: e.uid }), e.intent.action, es.run.difficulty);
  return opsIn(action.effect).some((op) => {
    if (op.op !== "damage" || op.target.sel !== "named") return false;
    const { enemy, cast } = op.target;
    return enemyDef(es.game.content, enemy).healthShows === true && es.enc.enemies.some((x) => x.enemy === enemy && (cast === undefined || x.cast === cast));
  });
}

const ownGo = fact((effect: Effect): boolean => opsIn(effect).some((op) => op.op === "flee" || (op.op === "damage" && op.target.sel !== "player")));

/** Whether he has a move that strikes one of his own or takes somebody off the board (the strikers and the Specials, Both Sides of the Street): a blow another of them has ready may never land. */
export const clearsHisOwn = (es: EncSim, e: EnemyState): boolean => enemyDef(es.game.content, e.enemy).pattern.actions.some((a) => ownGo(actionDef(enemyDef(es.game.content, e.enemy).pattern, a.id, es.run.difficulty).effect));
