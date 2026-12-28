// The player's turn. Unit: engine (U1).

import type { Action } from "../actions.ts";
import type { CardUid, StepKey } from "../ids.ts";
import { cardUid, isContentId, stepKey } from "../ids.ts";
import { dealRule } from "../content.ts";
import type { EncSim } from "../rules.ts";
import { freshTurnState } from "../state.ts";
import { bleed, decayStatuses } from "./statuses.ts";
import { hasStatic, staticsOf } from "./in-force.ts";
import { fireHook, staticTotal } from "./triggers.ts";
import { drive } from "./interpreter.ts";
import { closeLines, runLines, takeDue } from "./later.ts";
import { discardHandAtEndOfTurn, drawCards, layHand, turnUp } from "./zones.ts";
import { runDeals } from "./deals.ts";
import { runHeld } from "./held.ts";
import { feelLate } from "./damage.ts";
import { lateIsDue } from "./late.ts";
import { openWithTheTurn } from "./staging.ts";
import { closesAfterBlows, runEnemyTurn } from "./enemy-turn.ts";
import type { ActWatch } from "./enemy-turn.ts";
import { drunkChances, endDrunkMarks } from "./drunk.ts";
import { hearsTurnBegun, mechDraw, mechKeepsEnergy, mechKeptBlock, mechSpendLimit, runAfterDraw, runBlockFell, runDefiningTurnEnd, runGoesOn, runRiskTurnEnd, runTurnBegun, runTurnStart } from "../mechanic.ts";
import { waveAfterTurnEnd } from "./waves.ts";

/**
 * Turn end (ask 8): the relics' and Powers' "At the end of your turn" first, with the energy and the hand still there
 * (a module may fire them itself, mechanic.ts `firesTurnEnd`); then the defining module takes the payload, then the risk module hears what it emitted. The risk module
 * hears a turn end that wins the fight too (delve's act's count takes every ore dug, the winning Work's included); what
 * it tells then never comes, as the fight is over before the next turn's start. Between the two, a wave that waited for
 * the defining module's turn end comes into the room it cleared, so the risk module hears a fight that goes on.
 *
 * It stands here and not beside the modules' other hooks: mechanic.ts imports none of the engine's steps, and with the
 * waves imported there a test's stand-in for the encounter was passed over by whatever the waves had loaded first
 * (2026-12-22, thirteen of the run's tests).
 */
export function runTurnEnd(es: EncSim, payload: string): void {
  const heard = runDefiningTurnEnd(es, payload, () => {
    fireHook(es, { on: "turnEnd" });
    drive(es);
  });
  waveAfterTurnEnd(es);
  runRiskTurnEnd(es, payload, heard);
}

/** How many cards this turn's draw is before the modules size it: the game's number, or its deal's (content `DealRules` draws), and what anything you hold adds. */
export function drawBeforeRoom(es: EncSim): number {
  const deal = dealRule(es.game, "draws");
  const chassis = deal === undefined ? es.game.content.tuning.draw : es.enc.turn === 1 ? deal.first : deal.later;
  return Math.max(0, chassis + staticTotal(es, "drawPerTurn"));
}

/**
 * Rule 13, in order: Block removed (not on turn 1); Bleeding; Drunk read for
 * this turn's chances (rule 165, engine/drunk.ts); the modules' turn start,
 * the risk module's and then the defining module's (mechanic.ts
 * runTurnStart: the first game's Drunk drops there); energy set to
 * economy.energy plus energyPerTurn statics (added to the carried energy
 * under energyCarry, V34e; under a module's `keepsEnergy`, what was left and those statics); draw tuning.draw plus drawPerTurn statics, as the
 * modules size it (mechanic.ts mechDraw; zones.drawCards), each card that is
 * not Junk rolled for a miss and for dead symbols as it joins the hand (rule
 * 166); then turnStart triggers, relics in the order got and then Habits in
 * the order played; then the effects stored for this turn, in the order
 * stored (V11). Cards those last two draw are never rolled (rule 169). Resets
 * `turnState`.
 */
export function startPlayerTurn(es: EncSim): void {
  es.log.open("turnStart", `Turn ${es.enc.turn + 1}`);
  openPlayerTurn(es);
  beginPlayerTurn(es);
  es.log.close();
}

/** The start of the turn from its draw on (`openPlayerTurn` is what comes before it), until you can play. */
export function beginPlayerTurn(es: EncSim): void {
  const { enc, log } = es;
  const { economy, tuning } = es.game.content;
  const player = enc.player;
  openWithTheTurn(es);
  if (enc.outcome === null) {
    // V34e: with energy carried over, rule 13's "set to 3" is "gain 3".
    const carried = hasStatic(es, "energyCarry") ? player.energy : 0;
    const more = staticTotal(es, "energyPerTurn");
    const energy = mechKeepsEnergy(es) ? Math.max(0, player.energy + more) : carried + Math.max(0, economy.energy + more);
    if (energy !== player.energy) {
      log.emit({ e: "energy", delta: energy - player.energy, after: energy });
      player.energy = energy;
    }
    drawCards(es, mechDraw(es, drawBeforeRoom(es)), drunkChances(enc.turnState.drunkRead, tuning));
    // A full hand draws nothing, and the cards a case lays out lie there all the same.
    turnUp(es);
    // Draw triggers (Matchbook, Master Plan) run before start-of-turn effects.
    drive(es);
    // The modules after the draw (ask last-train T3-run-after-draw): last-train's train runs here.
    runAfterDraw(es);
    drive(es);
  }
  if (enc.outcome === null) {
    fireHook(es, { on: "turnStart" });
    drive(es);
  }
  if (enc.outcome === null) runDeals(es);
  // V11: effects stored for this turn, after relics and Habits, in the order
  // stored. They go on the stack together, the first on top, so one that
  // pauses for a choice carries the rest into `pending` with it.
  const due = takeDue(es);
  if (enc.outcome === null) {
    runLines(es, due);
    drive(es);
  }
  if (enc.outcome === null && hearsTurnBegun(es.game)) {
    // A choice holds the rest of the turn's start: the hook goes under everything that waits for its answer.
    if (enc.pending === null) runTurnBegun(es);
    else enc.pending.stack.unshift({ effect: [], next: 0, ctx: { source: { src: "case" }, target: null, subject: null, paired: false }, done: { done: "turnBegun" } });
  }
}

/**
 * The start of the turn as far as the draw, which is as far as a player can know it: the Block that goes, Bleeding, and
 * what the modules do as a turn starts (beast: a lost dare's forfeit). The forecast plays it on its copy, so the health
 * it says you will have is the one the turn begins with.
 */
export function openPlayerTurn(es: EncSim): void {
  const { enc, log } = es;
  const player = enc.player;
  enc.turn += 1;
  enc.phase = "player";
  const stays = enc.turnState.blockStays === true || hasStatic(es, "blockStays");
  // What was spent last turn (the `takeBack` operation).
  if (enc.turnState.spentNow === undefined) delete enc.spentLast;
  else enc.spentLast = enc.turnState.spentNow;
  // Rule 24: this turn's spend limit changes start from nothing.
  enc.turnState = freshTurnState();
  // Before anything of yours does something as the turn starts, so that a Fill of a Habit counts too.
  if (enc.sleptOn !== undefined) {
    enc.turnState.twice = enc.sleptOn;
    delete enc.sleptOn;
  }
  lateIsDue(es);
  log.emit({ e: "turnStarted", turn: enc.turn });
  if (enc.turnState.twice !== undefined) log.emit({ e: "countsTwice", all: enc.turnState.twice === "all" });
  if (enc.roomLeft !== undefined) {
    enc.turnState.spendDelta += enc.roomLeft;
    log.emit({ e: "spendLimit", delta: enc.roomLeft, lasts: "turn" });
    delete enc.roomLeft;
  }

  // Rule 13: Block gained before your first turn (a start-of-encounter effect) is kept on turn 1; a module may keep some
  // through every turn's start (`keepsBlock`).
  if (player.block > 0 && enc.turn > 1) {
    const kept = stays ? player.block : Math.min(player.block, mechKeptBlock(es));
    const removed = player.block - kept;
    if (removed > 0) {
      player.block = kept;
      log.emit({ e: "block", unit: { unit: "player" }, delta: -removed, after: kept });
      runBlockFell(es, removed);
    }
  }
  bleed(es, { unit: "player" });
  if (enc.outcome === null) {
    // 2026-12-04, the owner (BRIEF 5.3): "alcohol takes a turn to start affecting you": Drunk is read as the turn
    // starts, before it drops (rules 13, 165), so a drink costs nothing on the turn it is taken.
    enc.turnState.drunkRead = player.drunk;
    runTurnStart(es);
  }
}

/**
 * Rule 21, in order: the turnEnd triggers, and the payload (already legal,
 * step 1) goes to the modules' turn end, the defining module's and then the
 * risk module's (runTurnEnd; the first game's spend does steps 2 to 6 there,
 * the turnEnd triggers its own way: Hunch, placement, the Floor, Spent:
 * texts); then what a card still held does (engine/held.ts); then (step 7) the rest of the hand is
 * discarded except Pocket cards and the cards endOfTurnKeep statics keep
 * (zones.discardHandAtEndOfTurn); then (step 8) the player's Exposed and
 * Shaken drop by 1 (rule 76); then the hand's misses and dead symbols end (rule 171);
 * then rule 17, with energyCarry's cap (V34e). Under roomCarry, what the payload left of the spend limit waits for the next turn.
 * Unless the encounter ended, the enemy turn runs (enemy-turn.ts) and the
 * next turn starts. `hand`: how it lies until it is put away (actions.ts).
 */
export function endTurn(es: EncSim, payload: string, between?: (es: EncSim) => void, hand?: readonly CardUid[]): void {
  const back = hand === undefined ? undefined : layHand(es, hand);
  const ended = endTurnThroughEnemyTurn(es, payload, undefined, back === undefined ? between : (at) => (back(), between?.(at)));
  back?.();
  if (!ended || es.enc.outcome !== null) return;
  startPlayerTurn(es);
}

/**
 * endTurn short of the next turn: rule 21 and the enemy turn, stopping before
 * the next draw, so a search can value the end of a turn and the screen can
 * forecast it (`watch`, forecast.ts, told too of whoever acts before the enemy turn: enemy-turn.ts `oneGoesFirst`). `between` runs after rule 21 and before
 * the enemy turn, where the fight goes on (sim counts.ts reads there a count
 * the turn's end raised; StepOptions.betweenTurns). `goesOff` is told each card still held that does something now
 * (held.ts). False where the payload left the turn going on
 * (mechanic.ts `goesOn`): what it did is done, and it is still her turn.
 */
export function endTurnThroughEnemyTurn(es: EncSim, payload: string, watch?: ActWatch, between?: (es: EncSim) => void, goesOff?: (card: CardUid) => void): boolean {
  if (watch !== undefined) es.watch = watch;
  const { enc, log } = es;
  log.open("endTurn", `End of turn ${enc.turn}`);
  if (runGoesOn(es, payload)) {
    drive(es);
    log.close();
    return false;
  }
  // What the payload itself spends counts toward the limit (rule 7: a card with Both does not). Read only where something
  // asks for it: another game's payload is no list of cards spent.
  const spent = (): number => parseSpendPayload(payload)?.spend.length ?? 0;
  const left = hasStatic(es, "roomCarry") ? spendLimit(es) - spent() : 0;
  const { sleepsOn } = enc.turnState;
  const slept = sleepsOn !== undefined && spentNone(es) && spent() === 0 ? sleepsOn : undefined;
  runTurnEnd(es, payload);
  if (left > 0) enc.roomLeft = left;
  if (slept !== undefined) enc.sleptOn = slept;
  closeLines(es);
  // A case that only waits for a last blow is done with the hand: nothing in it goes off or is thrown away.
  if (closesAfterBlows(es)) enc.closing = true;
  if (enc.outcome === null && enc.closing !== true) feelLate(es);
  if (enc.outcome === null && enc.closing !== true) runHeld(es, goesOff);
  if (enc.outcome === null) {
    if (enc.closing !== true) discardHandAtEndOfTurn(es);
    decayStatuses(es, "player");
    endDrunkMarks(es);
    // Rule 17: unused energy is lost, but for what energyCarry keeps.
    const kept = mechKeepsEnergy(es) ? enc.player.energy : Math.min(enc.player.energy, energyCarryCap(es));
    if (enc.player.energy !== kept) {
      log.emit({ e: "energy", delta: kept - enc.player.energy, after: kept });
      enc.player.energy = kept;
    }
  }
  log.close();
  if (enc.outcome !== null) return true;
  between?.(es);
  runEnemyTurn(es);
  return true;
}

/** V34e: how much energy rule 17 keeps; the largest cap in force, 0 without energyCarry. */
export function energyCarryCap(es: EncSim): number {
  let cap = 0;
  for (const s of staticsOf(es, "energyCarry")) cap = Math.max(cap, s.cap);
  return cap;
}

/**
 * Rule 23, a chassis limit the first game's spend reads (mechanics/case):
 * tuning.spendLimit + turn and encounter deltas + spendLimitAlways
 * statics (V33's read live), never below 1, so every turn can spend (ruling
 * 11, 2026-12-04: "Every fight can end, with no clock"). Drunk no longer
 * lowers it: the owner's bill replaced the penalty (rule 84 retired,
 * 2026-12-03).
 */
export function spendLimit(es: EncSim): number {
  // A card pitched at an enemy is one of the turn's spends (answer.ts), the last one included.
  return Math.max(0, limitHere(es) - (es.enc.turnState.answered ?? 0));
}

/** Whether you may spend past the limit here, for the move of one of them each (content `DealRules` oneGoesFirst). Where a room takes no spend at all it takes none so either. */
export const pastLimit = (es: EncSim): boolean => dealRule(es.game, "oneGoesFirst") === true && limitHere(es) > 0;

/** The most cards you may spend as your turn ends: the limit, or as many as you hold where you may go past it. */
export const spendMost = (es: EncSim): number => (pastLimit(es) ? Number.POSITIVE_INFINITY : spendLimit(es));

/** The limit as the numbers and the room have it, before the cards pitched already. */
const limitHere = (es: EncSim): number => mechSpendLimit(es, Math.max(1, limitSet(es)));

/** Whether none of this turn's spend limit is used yet, by a card given to an enemy; under a limit of 0 there is nothing to leave unused (the `sleepOn` operation). */
export const spentNone = (es: EncSim): boolean => (es.enc.turnState.answered ?? 0) === 0 && spendLimit(es) > 0;

/** The limit as the numbers set it, before a room has its word. */
const limitSet = (es: EncSim): number =>
  es.game.content.tuning.spendLimit + es.enc.turnState.spendDelta + es.enc.encounterSpendDelta + staticTotal(es, "spendLimitAlways");

/**
 * Sets this turn's limit to `to`, as near as the rules let it come: never below 1 before the cards pitched already, and
 * where a room holds it, it stays, with nothing kept back for when the room lets go. Returns what it moved by.
 */
export function moveSpendLimit(es: EncSim, to: number): number {
  const turn = es.enc.turnState;
  const [was, before] = [turn.spendDelta, spendLimit(es)];
  turn.spendDelta += Math.max(1, Math.max(1, limitSet(es)) + to - before) - limitSet(es);
  const moved = spendLimit(es) - before;
  if (moved === 0) turn.spendDelta = was;
  return moved;
}

/** Which of the open steps a spent card was put on, by its uid, where he said so; the rule places the others (27). */
export type SentTo = { readonly [uid: number]: StepKey };
const NOWHERE: SentTo = {};

/**
 * The spend as an end-turn payload (mechanic.ts): the cards spent as a set, ascending uids joined by commas, each with
 * "@" and the step it was put on, if any, and ":opt" when an open optional step takes symbols first (rule 42): "4,9",
 * "4,9:opt", "4@the_night_gate,9", "". The first game's defining module reads it; the examples' spend form and its tests
 * write it.
 */
export function spendPayload(spend: readonly CardUid[], optionalFirst: boolean, sent: SentTo = NOWHERE): string {
  const cards = [...spend].sort((a, b) => a - b);
  return `${(sent === NOWHERE ? cards : cards.map((c) => (sent[c] === undefined ? c : `${c}@${sent[c]}`))).join(",")}${optionalFirst ? ":opt" : ""}`;
}

/** The end of the turn with this spend. */
export function spendAction(spend: readonly CardUid[], optionalFirst = false, sent: SentTo = NOWHERE): Action {
  return { t: "endTurn", payload: spendPayload(spend, optionalFirst, sent) };
}

const UID_TEXT = new RegExp("^[1-9][0-9]{0,8}$");

/** A spend payload read back, in any order of its uids, or null when the text is not one. */
export function parseSpendPayload(payload: string): { readonly spend: readonly CardUid[]; readonly optionalFirst: boolean; readonly sent: SentTo } | null {
  const optionalFirst = payload.endsWith(":opt");
  const body = optionalFirst ? payload.slice(0, -":opt".length) : payload;
  if (body === "") return { spend: [], optionalFirst, sent: NOWHERE };
  let parts = body.split(",");
  let sent = NOWHERE;
  if (body.includes("@")) {
    const to = parts.map((p) => p.split("@"));
    // What stands after the "@" is a step's key; another game's payload may have a number there (Delve!'s row).
    if (to.some(([, step, more]) => more !== undefined || (step !== undefined && !isContentId(step)))) return null;
    parts = to.map((p) => p[0]!);
    sent = Object.fromEntries(to.flatMap(([uid, step]) => (step === undefined ? [] : [[uid!, stepKey(step)]])));
  }
  // One to nine digits, the first not 0 (read at every leaf of a search, so a pattern, not a spread of each text).
  if (!parts.every((p) => UID_TEXT.test(p))) return null;
  const spend = parts.map((p) => cardUid(Number(p)));
  return new Set(spend).size === spend.length ? { spend, optionalFirst, sent } : null;
}
