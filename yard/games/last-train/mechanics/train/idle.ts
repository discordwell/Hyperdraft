// Why a card of the hand would do nothing were it played now, as the page says it while the card is held (client/fight.tsx):
// it may be let go there all the same.
//
// Whether it does anything is not reckoned here: its Play side is done on a public copy of the fight by the functions that
// play it, and it does nothing where its own acts leave that copy as it was. So a card or a word that comes later is told of
// too. Only why is written here, act by act (`lacks`); where it is not, the page says the bare fact.
// Regression (a stranger's look, 2026-12-24): the page knew of two such cards by name of their acts, an empty train and a
// Holy Cow played twice, and Stampede with no cow aboard took 2 energy for nothing without a word.

import type { CardUid, EnemyUid, Game, GameState } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, cloneState, createLog, encSim, redrawPiles, startCardPlay } from "../../../../packages/core/src/index.ts";
import type { Act, ActOf, Tally, TrainCtx } from "../types.ts";
import type { Doing } from "./acts.ts";
import { leftOften, playCard, tally } from "./acts.ts";
import { aimsAtTarget, doneAsPlayed } from "./cards.ts";
import { behindBack } from "./couple.ts";
import { laysCounted } from "./lays.ts";
import { emptyPlaces } from "./places.ts";
import { ctxOf, trainIn } from "./port.ts";
import { dataOfCard } from "./side.ts";
import { carriages, loadedCars } from "./who.ts";

/** What there is none of, where an act counts it. */
const NONE: Partial<Record<Tally, string>> = {
  heat: "You have no Heat",
  block: "You have no Block",
  cinders: "You have no Cinder",
  cars: "No carriage is loaded yet",
  cows: "No cow is aboard your train",
  hand: "You hold no other card",
  drawnPast: "You've drawn no extra card this turn",
  heatTurn: "No Heat has been generated this turn",
  spentTurn: "You've spent no Heat this turn",
  foeHits: "No foe has hit yet this fight",
};
const none = (ctx: TrainCtx, d: Doing, of: Tally | undefined): string | null => (of !== undefined && tally(ctx, d, of) === 0 ? (NONE[of] ?? null) : null);

/** Why the cards a `couple` takes are not there, or have no room. */
function noneToCouple(ctx: TrainCtx, from: ActOf<"couple">["from"]): string | null {
  if (from === "self") return null;
  if (from === "cinder") return behindBack(ctx) === null ? "No carriage is coupled yet" : "No empty place is behind your back carriage";
  if (emptyPlaces(ctx.s).every((f) => ctx.s.laid.some((l) => l.flatcar === f))) return "No carriage is empty";
  if (from === "discard") return ctx.port.discarded().length === 0 ? "Your discard pile is empty" : "Your discard pile holds nothing but Cinders";
  if (from === "lost") return ctx.s.fight.gone.length === 0 ? "No carriage has been destroyed this fight" : null;
  return from === "hand" ? "You hold no other card" : "You have no card left to draw";
}

/** Whether a rule this card leaves only so often a fight is used up. */
const isSpent = (ctx: TrainCtx, a: Act, card: number): boolean => a.do === "while" && a.what === "noHits" && leftOften(ctx, a, card);
const SPENT = "It has stopped hits once this fight";

/** Why an act of a card being played finds nothing to do, as it is about to be done; null where nothing here knows. */
function lacks(ctx: TrainCtx, a: Act, d: Doing, card: number): string | null {
  switch (a.do) {
    case "swap":
    case "activate":
    case "destroy":
    case "sitOut":
    case "light":
    case "tune":
    case "copy":
    case "cows":
    case "gather": {
      if (Object.keys(loadedCars(ctx)).length === 0) return "No carriage is coupled yet";
      if (a.do === "swap" || a.who === "cab") return null;
      if (carriages(ctx, a.who, { flatcar: null, card: null, heard: null }).length === 0) return a.who === "cowed" ? "No carriage has a cow aboard" : a.who === "heaters" ? "No carriage has just generated Heat" : null;
      return a.do === "light" ? "What it would set alight is alight already" : null;
    }
    case "change":
      return Object.keys(loadedCars(ctx)).length === 0 ? "No carriage is coupled yet" : null;
    case "couple":
      return noneToCouple(ctx, a.from);
    case "burn":
      return none(ctx, d, "cinders");
    case "spend": {
      const what = a.what ?? "heat";
      return none(ctx, d, what) ?? (what === "heat" && typeof a.n === "number" && a.upTo !== true && ctx.s.heat < a.n ? `You have less than ${a.n} Heat` : null);
    }
    case "hit":
    case "block":
      return none(ctx, d, a.per ?? a.equal?.of);
    case "heat":
      return none(ctx, d, a.per);
    case "draw":
      return none(ctx, d, a.per) ?? (ctx.port.room() <= 0 ? "Your hand is full" : "You have no card left to draw");
    case "while":
      return isSpent(ctx, a, card) ? SPENT : null;
    default:
      return null;
  }
}

/** What playing a card at a foe, or at none, comes to on a copy: whether it does anything, and the first reason its acts give why not. */
function played(game: Game, state: GameState, card: CardUid, target: EnemyUid | null): { readonly does: boolean; readonly why: string | null } {
  const copy = cloneState(state);
  redrawPiles(copy, SCREEN_SEED);
  const es = encSim({ game, state: copy, log: createLog(false) });
  startCardPlay(es, card, target);
  const ctx = ctxOf(es, trainIn(es)!);
  // A card that counts those laid holds them where they are: that is no doing of its own.
  laysCounted(ctx);
  let [does, within] = [false, false];
  let why: string | null = null;
  ctx.sees = {
    act: (a, d, go) => {
      if (does || within || d.at.face !== "played" || d.at.card !== (card as number) || d.about !== null) return go();
      why ??= lacks(ctx, a, d, card);
      const was = JSON.stringify(copy);
      within = true;
      go();
      within = false;
      does = JSON.stringify(copy) !== was;
    },
  };
  playCard(ctx, card, target);
  return { does, why };
}

/** Why a card of the hand does nothing at all played now, or what it won't do again of what it says; null for a card that does all it says. */
export function idleNow(game: Game, state: GameState, card: CardUid): string | null {
  const es = encSim({ game, state, log: createLog(false) });
  const s = trainIn(es);
  const ctx = s === null ? null : ctxOf(es, s);
  const c = ctx === null ? null : dataOfCard(ctx, card);
  if (ctx === null || c === null) return null;
  const acts = c.data.played[c.tier];
  const targets = doneAsPlayed(acts).some(aimsAtTarget) ? es.enc.enemies.flatMap((e) => (e.hp > 0 ? [e.uid] : [])) : [null];
  let why: string | null = null;
  for (const target of targets) {
    const now = played(game, state, card, target);
    if (now.does) return acts.some((a) => isSpent(ctx, a, card)) ? `${SPENT}, and played now it won't again.` : null;
    why ??= now.why;
  }
  return why === null ? "Played now it does nothing." : `${why}, so played now it does nothing.`;
}
