// A room's optional step, judged by the cage (A4 r1, the fixer, 2026-12-19; ask A1-optional-steps; bible/story.ts
// `optional`; synthesis 12, "A tip"; B5.14-optional-pays, B5.14-optional-list). The acts write each room's step on its
// case (`CaseData.step`, from content/act{1,2,3}/steps.ts). The fight's page names it while the fight goes on (the
// cage's view, `CageView.step`); as the fight is won, the cage judges it from the cells it shut and pays it at once, or,
// for a step taken in place of the prize money, offers it on the reward page beside the prize money it would give back
// (`stepHub`). The players weigh it as the cage's value does (`stepValue`).
//
// What a step pays (B5.14-optional-list, the owner's list: "a little gold, an extra card pick, a tip to a harder fight
// taken next or lost, a little healing"): a little healing, a little prize money, a second card of those the fight gives, or a tip. A tip
// names one Fight of the plan ahead before he enters it (synthesis 12: "it marks on the plan who waits in one room ahead
// whose kind is already shown"); where no such Fight is left ahead, it pays the second card, and the step's words say so
// before it is taken. Each number here is a draft's; A6 tunes it.
//
// The second card is out of the same cards, two taken where he took one (the coordinator, 2026-12-22: choices that come one
// after another, the earlier ones gone, feel bad even where they are balanced, so show them together). It was a page of
// other cards, dealt once he had chosen from the first.

import type { EncSim, Game, MapStop, RunState, Sim, StopId } from "../../../../packages/core/src/index.ts";
import { caseDef, caseHere, dealOnEntry, emitMech, gainGold, healRun, mapRulesOf, nextStops } from "../../../../packages/core/src/index.ts";
import type { CageRun, CageState, CageStep, StepOwed, StepPay } from "../types.ts";
import { CAGE } from "../types.ts";
import { caseDataOf } from "./data.ts";
import { notOwn, ownCells } from "./house.ts";
import { moneyWorth } from "./value.ts";

/**
 * The step's pay, drafts in the band of the owner's "a little" (B5.14-optional-list): a tenth of his health healed, and
 * half a common card's price in prize money. A6 tunes them.
 */
export const STEP_HEAL_SHARE = 0.1;
export const STEP_GOLD_OF_COMMON = 0.5;
/** A tip's worth to the players, in health: the fight it names is one he can choose for or against before he goes in. */
const TIP_WORTH = 2;

/** The step of a fight's room, or null where it has none. */
export const stepOf = (game: Game, caseId: string): CageStep | null => caseDataOf(game, caseId).step ?? null;

/** What a little healing heals and a little prize money pays, in this game. */
export function stepAmount(game: Game, maxHp: number, pays: "heal" | "gold"): number {
  return pays === "heal" ? Math.max(1, Math.round(maxHp * STEP_HEAL_SHARE)) : Math.max(1, Math.round(game.content.economy.cardPrice.common * STEP_GOLD_OF_COMMON));
}

/**
 * Where a step stands: `open`, it can still be met; `kept`, it is met so far and pays as the fight is won; `lost`, the
 * fight can no longer meet it; `met`, the fight is won and met it. A step taken in place of the prize money is `open`
 * until the fight is won, then `met`: its choice is the reward page's.
 */
export type StepNow = "open" | "kept" | "lost" | "met";

/** Whether nobody of the room's own is left to shut in, and somebody else is. */
const onlyOthers = (es: EncSim, s: CageState): boolean => es.enc.enemies.length > 0 && es.enc.enemies.every((e) => notOwn(s, e.uid)) && !es.enc.waves.some((w) => w.came === 0);

/** Whether a thing of this kind, of the room's own, is still on the board or still to come in this fight: a later wave, a call, the gate's line. */
function stillToShut(es: EncSim, s: CageState, thing: string): boolean {
  if (es.enc.enemies.some((e) => (e.enemy as string) === thing && !notOwn(s, e.uid))) return true;
  const c = caseHere(es);
  if (es.enc.waves.some((w, i) => w.came === 0 && (c.waves[i]?.enemies ?? []).some((slot) => (slot.enemy as string) === thing))) return true;
  const calls = caseDataOf(es.game, es.enc.caseId).calls ?? [];
  if (calls.some((e, i) => e === thing && !s.called.includes(i))) return true;
  return (s.waiting ?? []).includes(thing);
}

/**
 * The step as the fight stands (`StepNow`), judged from the cells it shut and the things that got out: the room's own, for
 * nobody asks for whoever came along from an earlier fight or for a pizza (house.ts `notOwn`; 2026-12-24). One of its own who
 * has moved out is not shut in, so a step that asks for all of them is lost.
 */
export function stepNow(es: EncSim, s: CageState, step: CageStep): StepNow {
  const won = es.enc.outcome === "victory";
  const j = step.judge;
  const cells = ownCells(s, es.enc.enemies.map((e) => e.uid));
  switch (j.judge) {
    case "or-prize":
      return won ? "met" : "open";
    case "clean":
      if ((s.escaped ?? 0) > 0 || s.ownMoved === true) return "lost";
      return won ? "met" : "open";
    case "one-cell":
      if (s.ownMoved === true) return "lost";
      if (won) return cells.length === 1 ? "met" : "lost";
      // A fight not yet won has something still to shut, which takes a second door: whoever is none of its own may have it.
      return cells.length === 0 ? "open" : cells.length === 1 && onlyOthers(es, s) ? "kept" : "lost";
    case "first": {
      const first = s.firstShut ?? cells[0];
      if (first === undefined) return won || !stillToShut(es, s, j.thing) ? "lost" : "open";
      const only = first.length > 0 && first.every((k) => k === j.thing);
      return !only ? "lost" : won ? "met" : "kept";
    }
    case "last": {
      if (won) return cells[cells.length - 1]?.includes(j.thing) === true ? "met" : "lost";
      // None of its kind left to shut: something is still to be shut, after it or with it gone, unless all that is left is none of the room's own.
      return stillToShut(es, s, j.thing) || (cells[cells.length - 1]?.includes(j.thing) === true && onlyOthers(es, s)) ? "open" : "lost";
    }
  }
}

// ---- the tip -------------------------------------------------------------------------------------------------------------

/**
 * The Fight a tip would name now: of the stops he can still reach from where he stands, the nearest (then the leftmost)
 * of a kind the plan shows and deals as it is entered, whose fight is not dealt yet. Null with none, or off a map.
 */
export function stopToTell(game: Game, run: RunState): MapStop | null {
  const map = run.map;
  const rules = mapRulesOf(game);
  if (map === undefined || rules === null) return null;
  const byId = new Map(map.stops.map((x) => [x.id, x]));
  const seen = new Set<StopId>();
  const todo = [...nextStops(map)];
  const fit: MapStop[] = [];
  for (let s = todo.pop(); s !== undefined; s = todo.pop()) {
    if (seen.has(s.id)) continue;
    seen.add(s.id);
    const d = rules.kinds[s.kind];
    if (d !== undefined && d.does.does === "fight" && d.dealt === "entered" && d.hidden !== true && s.case === null && map.dealt?.[s.id] === undefined) fit.push(s);
    for (const t of s.to) {
      const next = byId.get(t);
      if (next !== undefined) todo.push(next);
    }
  }
  fit.sort((a, b) => a.row - b.row || a.col - b.col);
  return fit[0] ?? null;
}

/** Deals the Fight a tip names onto its stop, so the plan names it (core run/map.ts `mapView`); its name, or null with none. */
function tell(sim: Sim): string | null {
  const run = sim.state.run;
  const map = run.map;
  const s = stopToTell(sim.game, run);
  if (map === undefined || s === null) return null;
  const dealt = dealOnEntry(sim.game, run, map, s);
  if (dealt === null) return null;
  map.dealt = { ...map.dealt, [s.id]: dealt };
  return caseDef(sim.game.content, dealt).name;
}

/** The word the plan says a plain Fight by. */
const fightWord = (game: Game): string => mapRulesOf(game)?.kinds["fight"]?.word ?? "Fight";

/** What a step pays, in the words its line on the fight's page and its offer say (before it is taken). */
export function paysWords(game: Game, run: RunState, pays: StepPay): string {
  switch (pays) {
    case "heal":
      return `${stepAmount(game, run.maxHp, "heal")} health`;
    case "gold":
      return `${stepAmount(game, run.maxHp, "gold")} prize money`;
    case "card":
      return "a second card from the same choice";
    case "tip":
      return stopToTell(game, run) === null ? `a second card from the same choice, since no ${fightWord(game)} is left ahead to name` : `a tip: the plan names the ${fightWord(game)} nearest ahead`;
  }
}

/** What a step pays as its sign shows it: a kind and its number, the card where a tip has no Fight left to name. */
function givesOf(game: Game, run: RunState, pays: StepPay): StepView["gives"] {
  if (pays === "heal" || pays === "gold") return { kind: pays, n: stepAmount(game, run.maxHp, pays) };
  return pays === "card" || stopToTell(game, run) === null ? { kind: "card", n: 1 } : { kind: "tip", n: 0 };
}

// ---- the pay -------------------------------------------------------------------------------------------------------------

/**
 * Pays a step: the heal or the prize money at once; a second card through `card` (one more pick of the fight's
 * cards, asked for as it closes, or of those on the reward page); a tip names a Fight ahead, or pays the card where none is left. The
 * cage's event says which step paid, with the Fight a tip named.
 */
function pay(sim: Sim, step: CageStep, card: () => void): void {
  const run = sim.state.run;
  let named: string | null = null;
  if (step.pays === "heal") healRun(sim, stepAmount(sim.game, run.maxHp, "heal"));
  else if (step.pays === "gold") gainGold(sim, stepMoney(sim, step));
  else if (step.pays === "card") card();
  else if ((named = tell(sim)) === null) card();
  const line = named === null ? `Bonus done: ${step.name}.` : `Bonus done: ${step.name}. The plan now names the ${fightWord(sim.game)} ahead: ${named}.`;
  emitMech(sim, CAGE, "step", 1, () => line);
}

/**
 * The step as the fight closes (the cage's `run.close`), won: a step met pays at once, its card as one more
 * pick of the fight's own (core rewards.ts `closeCase`); a step taken in place of the prize money is owed to
 * the reward page with the prize money the fight paid (`prize`). Returns what the block owes, if anything, and the prize
 * money the step paid.
 */
export function closeStep(es: EncSim, s: CageState, prize: number): { readonly owed?: StepOwed; readonly money: number } {
  const step = stepOf(es.game, es.enc.caseId);
  if (step === null || es.enc.outcome !== "victory") return { money: 0 };
  if (step.judge.judge === "or-prize") return prize > 0 ? { owed: { case: es.enc.caseId as string, stop: es.run.map?.at ?? null, prize }, money: 0 } : { money: 0 };
  if (stepNow(es, s, step) !== "met") return { money: 0 };
  pay(es, step, () => void es.enc.bonusRewards.push({ grant: "more", of: "picks", n: 1 }));
  return { money: stepMoney(es, step) };
}

// ---- the reward page's offer (core `HubActs`, on the reward screen) -----------------------------------------------------

/** The step owed to the reward page standing now: the fight that owes it is the run's last, and the plan still stands there. */
function owedNow(run: RunState, r: CageRun | null): StepOwed | null {
  const owed = r?.owed;
  if (owed === undefined) return null;
  if (run.lastEncounter?.case !== owed.case || (run.map?.at ?? null) !== owed.stop) return null;
  return owed;
}

/** An offer's payload: the step's pay and the prize money it gives back, so the players can price it (`leave.worth`). */
const payloadOf = (step: CageStep, owed: StepOwed): string => `step:${step.pays}:${owed.prize}`;

/** The prize money a step pays, none for one that pays another way. */
const stepMoney = (sim: Sim, step: CageStep): number => (step.pays === "gold" ? stepAmount(sim.game, sim.state.run.maxHp, "gold") : 0);

/** What a step's pay is worth to a run, in health (the leaf's unit; value.ts prices prize money and a card so). */
export function payWorth(game: Game, run: { readonly hp: number; readonly maxHp: number } | null, pays: StepPay, told: boolean): number {
  const money = moneyWorth(game);
  const card = money * game.content.economy.cardPrice.common;
  switch (pays) {
    case "heal": {
      const n = stepAmount(game, run?.maxHp ?? game.content.economy.maxHp, "heal");
      return run === null ? n : Math.min(n, Math.max(0, run.maxHp - run.hp));
    }
    case "gold":
      return money * stepAmount(game, run?.maxHp ?? game.content.economy.maxHp, "gold");
    case "card":
      return card;
    case "tip":
      return told ? TIP_WORTH : card;
  }
}

export const stepHub = {
  menu: (game: Game, run: RunState, r: CageRun | null, at?: { readonly screen: string }) => {
    if (at?.screen !== "reward") return [];
    const owed = owedNow(run, r);
    const step = owed === null ? null : stepOf(game, owed.case);
    if (owed === null || step === null) return [];
    return [{ payload: payloadOf(step, owed), name: step.name, price: `this room's ${owed.prize} prize money`, gives: paysWords(game, run, step.pays) }];
  },
  apply: (sim: Sim, r: CageRun | null, payload: string): CageRun => {
    const run = sim.state.run;
    const owed = owedNow(run, r);
    const step = owed === null ? null : stepOf(sim.game, owed.case);
    if (owed === null || step === null || payload !== payloadOf(step, owed)) throw new Error(`the cage offers no ${payload} now`);
    const back = Math.min(owed.prize, run.gold);
    gainGold(sim, -back);
    pay(sim, step, () => {
      const screen = sim.state.screen;
      if (screen.screen !== "reward") return;
      // On the page now, or behind the trophy he is choosing.
      const more = <C extends { readonly choice: string; readonly picks?: number }>(c: C): C => (c.choice === "card" ? { ...c, picks: (c.picks ?? 1) + 1 } : c);
      screen.queue = screen.queue.map(more);
      screen.later = screen.later.map(more);
    });
    // Only the offer goes: what the fight left for the next one (`away`, `better`) stays.
    const { owed: _owed, ...rest } = r ?? { cells: [] };
    return { ...rest, extra: [...(rest.extra ?? []), { from: "step", n: stepMoney(sim, step) - back }] };
  },
  // The players weigh it against the prize money it gives back, never take it as the first listed (core `HubActs.leave`).
  leave: {
    worth: (game: Game, payload: string): number => {
      const [, pays, prize] = payload.split(":");
      return payWorth(game, null, pays as StepPay, true) - moneyWorth(game) * Number(prize ?? 0);
    },
  },
};

// ---- the fight's page ----------------------------------------------------------------------------------------------------

/**
 * The step as the fight's page shows it (`CageView.step`): its name, what to do, what it pays (before it is taken, so a
 * tip with no Fight left ahead says its card), the same as a kind and a number for its sign (0: it has none), where it
 * stands, and whether it is taken in place of the prize money.
 */
export type StepView = { readonly name: string; readonly does: string; readonly pays: string; readonly gives: { readonly kind: StepPay; readonly n: number }; readonly now: StepNow; readonly instead: boolean };

/** The room's step in the cage's view, or nothing in a room with none. */
export function stepView(es: EncSim, s: CageState): { readonly step?: StepView } {
  const step = stepOf(es.game, es.enc.caseId);
  if (step === null) return {};
  return { step: { name: step.name, does: step.does, pays: paysWords(es.game, es.run, step.pays), gives: givesOf(es.game, es.run, step.pays), now: stepNow(es, s, step), instead: step.judge.judge === "or-prize" } };
}

/**
 * What the step is worth at a search's leaf (the cage's `value`), in health, at the run's price (`runWorth`): its pay
 * where it is met or kept, half of it while it is still open (the fight can still meet it, or not), none where it is lost
 * and none for a step taken in place of the prize money, whose choice comes after the fight.
 */
export function stepValue(es: EncSim, s: CageState, runWorth: number): number {
  const step = stepOf(es.game, es.enc.caseId);
  if (step === null || step.judge.judge === "or-prize") return 0;
  const now = stepNow(es, s, step);
  if (now === "lost") return 0;
  // The plan is walked only for a tip: this runs at every leaf of the search.
  const worth = payWorth(es.game, es.run, step.pays, step.pays === "tip" && stopToTell(es.game, es.run) !== null) * runWorth;
  return now === "open" ? worth / 2 : worth;
}
