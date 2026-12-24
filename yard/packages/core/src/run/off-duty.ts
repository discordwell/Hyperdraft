// Rest and Study (rule 110). Unit: run layer (U5).

import type { Action } from "../actions.ts";
import type { CardDef } from "../content.ts";
import type { EncSim, Game, Sim } from "../rules.ts";
import type { CardInstance, GameState, RunState } from "../state.ts";
import type { CardUid } from "../ids.ts";
import type { DeckWork } from "../ops.ts";
import { cardDef, cardOf, createCard, deckCards, gainPlace } from "../engine/lookup.ts";
import { dropFavor, favorsOf } from "../engine/favors.ts";
import { mulBps } from "../math.ts";
import { doubledCard, settleRun } from "../mechanic.ts";
import { endDay } from "./days.ts";
import { leavePiece, piecesToLeave } from "./kit.ts";
import { gainGold, healRun, nextChoice } from "./rewards.ts";
import { removable } from "./fence.ts";
import { economyValue } from "./economy.ts";
import { jobDef } from "./jobs.ts";

/** Rule 109: an off-duty action is used, on this day (ruling 22's afterLead reads it). */
export function spendOffDuty(run: RunState): void {
  // A stop of a map is a place on the way, not a day off: its Rest, Study and Fence spend none (run/map.ts).
  if (run.map !== undefined) return;
  if (run.offDutyLeft <= 0) throw new Error("no off-duty action left");
  run.offDutyLeft -= 1;
  run.actLog.lastOffDuty = run.day;
}

/** Rule 110: the HP Rest heals on this run now, 30% of max HP rounded down and no more than is missing (0 at full HP). The board shows it (BoardView.restHeals). */
export function restHealOf(game: Game, run: RunState): number {
  return Math.max(0, Math.min(run.maxHp - run.hp, mulBps(run.maxHp, game.content.economy.restHeal)));
}

/**
 * Rest: heal 30% of max HP rounded down, spend an off-duty action, end the day. `studies`: at a stop that offers a Study
 * beside it, for a run whose Rest goes on to one (`Economy` "restAndStudy").
 */
export function rest(sim: Sim, studies = false): void {
  const run = sim.state.run;
  spendOffDuty(run);
  healRun(sim, restHealOf(sim.game, run));
  settleRun(sim, "rest");
  if (studies && economyValue(sim.game, run, "restAndStudy") > 0) openStudy(sim);
  else endDay(sim);
}

/**
 * Study: spend an off-duty action and show the study screen with economy.studyUpgrades upgrades to make, after relics
 * (V32). With none to make the day ends at once, as it ends when the last is made (X4c: a Study of 0 raised without end).
 */
export function openStudy(sim: Sim, back = false): void {
  spendOffDuty(sim.state.run);
  const left = economyValue(sim.game, sim.state.run, "studyUpgrades");
  if (left <= 0) return endDay(sim);
  // At a stop of one thing or another, a way back to its choices while a card can still be made better (StudyScreen.back).
  sim.state.screen = back && upgradable(sim.game, sim.state.run).length > 0 ? { screen: "study", left, back: true } : { screen: "study", left };
}

/**
 * Rule 11: a playable card not yet upgraded. Junk has no upgrade, and a basic card is the setting's (content `basic`;
 * ask T3-settings: pelagic's basic sources are never practised).
 */
export function upgradable(game: Game, run: RunState): CardInstance[] {
  return deckCards(run).filter((c) => c.tier < topTier(game) && practisable(cardDef(game.content, c.card)));
}

/**
 * Whether the Study may make a card of this def better: not Junk, not a basic card, and not a card of one form. The
 * sim's price of a Study stop reads it too (packages/sim/src/policy.ts), so the two never count different cards.
 */
export const practisable = (def: CardDef): boolean => def.type !== "junk" && def.basic !== true && def.oneForm !== true;

/** The cards of the deck this work can be done to, or of those named (`of`); none where she has not the money it costs. */
export function workable(game: Game, run: RunState, does: DeckWork, { of, costs = 0 }: { readonly of?: readonly CardUid[]; readonly costs?: number } = {}): CardInstance[] {
  if (costs > run.gold) return [];
  if (of !== undefined) return workable(game, run, does).filter((c) => of.includes(c.uid));
  if (does === "remove") return removable(game, run);
  if (does === "upgrade") return upgradable(game, run);
  return game.content.economy.deck === "stays" ? [] : deckCards(run).filter((c) => cardDef(game.content, c.card).type !== "junk");
}

const WORK_ACTION = { upgrade: "upgrade", remove: "removeCard", copy: "copyCard" } as const satisfies Record<DeckWork, Action["t"]>;

/** One action per card the screen's work can be done to while some is left to do, and finishStudy; or which favor to let go, or which piece to leave behind. */
export function studyActions(game: Game, state: GameState): Action[] {
  const screen = state.screen;
  if (screen.screen !== "study") return [];
  if (screen.does === "letGo") return favorsOf(state.run).map((favor) => ({ t: "letGo", favor }));
  if (screen.does === "leavePiece") return piecesToLeave(state.run, screen.piece!).map((p) => ({ t: "leavePiece", kind: p.kind }));
  const does = screen.does ?? "upgrade";
  const out: Action[] = screen.left > 0 ? workable(game, state.run, does, screen).map((c) => ({ t: WORK_ACTION[does], card: c.uid })) : [];
  out.push({ t: "finishStudy" });
  return out;
}

/** The study screen's work is done: the day ends, or the choices of the case that paid it go on. */
function studyDone(sim: Sim): void {
  const screen = sim.state.screen;
  if (screen.screen !== "study" || screen.then === undefined) return endDay(sim);
  sim.state.screen = screen.then;
  nextChoice(sim, screen.then);
}

/** Work a case paid, or that is paid for (`on.costs`). */
function doWork(sim: Sim, does: DeckWork, uid: CardUid, on: { readonly of?: readonly CardUid[]; readonly costs?: number }): void {
  const run = sim.state.run;
  if (!workable(sim.game, run, does, on).some((c) => c.uid === uid)) throw new Error(`${does} cannot be done to card ${uid}`);
  if (on.costs !== undefined) gainGold(sim, -on.costs);
  if (does === "upgrade") return raiseTier(sim, uid);
  if (does === "remove") {
    delete run.deck[uid];
    sim.log.emit({ e: "cardRemoved", card: uid });
    return;
  }
  const { card, tier } = cardOf(run, uid);
  const made = createCard(run, card, tier, "run", gainPlace(sim.state));
  sim.log.emit({ e: "cardGained", card: made, def: card, tier, lifetime: "run" });
  doubledCard(sim, uid, made);
}

/** Upgrades one card (rule 11); the day ends when none are left or on finishStudy. */
export function studyAction(sim: Sim, action: Action): void {
  const { game, state } = sim;
  const screen = state.screen;
  if (screen.screen !== "study") throw new Error(`not on the study screen (${screen.screen})`);
  if (action.t === "letGo") {
    dropFavor(sim, action.favor, "letGo");
    return studyDone(sim);
  }
  if (action.t === "leavePiece") {
    if (screen.piece === undefined) throw new Error("no piece has come to a full kit");
    leavePiece(sim, screen.piece, action.kind, gainGold);
    return studyDone(sim);
  }
  if (screen.then !== undefined || screen.does !== undefined) {
    const does = screen.does === undefined || screen.does === "letGo" || screen.does === "leavePiece" ? "upgrade" : screen.does;
    if (action.t === "finishStudy") {
      if (screen.back !== true) return studyDone(sim);
      // None worked on yet: back to the things it was one of, all of them still there.
      state.screen = screen.then!;
      return;
    }
    if (action.t !== WORK_ACTION[does]) throw new Error(`not this page's action: ${action.t}`);
    doWork(sim, does, (action as Extract<Action, { t: "upgrade" | "removeCard" | "copyCard" }>).card, screen);
    settleRun(sim, "card");
    screen.left -= 1;
    // A card worked on is the thing taken: the others are left.
    if (screen.back === true) {
      delete screen.back;
      screen.then!.queue.shift();
    }
    if (screen.left === 0 || workable(game, state.run, does, screen).length === 0) studyDone(sim);
    return;
  }
  if (action.t === "finishStudy") {
    // No card made better yet at a stop of one thing or another: back to its choices, the day not ended.
    if (screen.back === true) {
      state.screen = { screen: "board" };
      return;
    }
    return endDay(sim);
  }
  if (action.t !== "upgrade") throw new Error(`not a study action: ${action.t}`);
  const card = cardOf(state.run, action.card);
  if (card.tier >= topTier(game) || !practisable(cardDef(game.content, card.card))) throw new Error(`card ${action.card} cannot be upgraded`);
  raiseTier(sim, card.uid);
  settleRun(sim, "card");
  // A card made better: the stop's choice is made, and finishing ends the day.
  state.screen = { screen: "study", left: screen.left - 1 };
  if (state.screen.left === 0 || upgradable(game, state.run).length === 0) endDay(sim);
}

/** Raises a card in the deck one tier, as Study does and a module's act between fights may (X4b): a new instance, and its event. */
export function raiseTier(sim: Sim, uid: CardUid): void {
  const run = sim.state.run;
  const card = cardOf(run, uid);
  const tier = card.tier + 1;
  // A relic that takes every copy along (`Economy` "fixCopies"): each below the tier comes up to it.
  const copies = economyValue(sim.game, run, "fixCopies") > 0 ? deckCards(run).filter((c) => c.uid !== uid && c.card === card.card && c.tier < tier) : [];
  for (const c of [card, ...copies]) {
    run.deck[c.uid] = { ...c, tier };
    sim.log.emit({ e: "cardUpgraded", card: c.uid });
  }
}

/** Whether this card can still be made better for good: one of the deck's own, not at its top, and not of one form. */
export function canPractise(game: Game, run: RunState, uid: CardUid): boolean {
  const card = run.deck[uid];
  return card !== undefined && card.lifetime === "run" && card.tier < topTier(game) && practisable(cardDef(game.content, card.card));
}

/** Whether the case makes the card that closes it better (content `JobDef.closer`). */
export const closerCounts = (es: EncSim): boolean => es.enc.job !== undefined && jobDef(es.game, es.enc.job.id).closer === true;

/** The card a case that closes as it stands makes better for good: the last one played or spent, where its kind of lead does so and it still can be. */
export function betteredByClose(es: EncSim): CardUid | null {
  const { closer } = es.enc;
  return closer !== undefined && closerCounts(es) && canPractise(es.game, es.run, closer) ? closer : null;
}

/** The highest tier an upgrade reaches (Tuning.topTier): 1 unless the game says otherwise. */
export function topTier(game: Game): number {
  return game.content.tuning.topTier ?? 1;
}

/** The starter deck's tier (Tuning.starterTier): 0 unless the game says otherwise. A card's "+" marks count from it. */
export function starterTier(game: Game): number {
  return game.content.tuning.starterTier ?? 0;
}
