// Why a card of the hand would do nothing were it played now, as the page says it while the card is held (client/fight.tsx):
// it may be let go there all the same. An act that can find nothing to do has its reason here.

import type { CardUid, Game, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, encSim } from "../../../../packages/core/src/index.ts";
import type { Act, TrainCtx } from "../types.ts";
import { leftOften } from "./acts.ts";
import { ctxOf, trainIn } from "./port.ts";
import { dataOfCard } from "./side.ts";
import { loadedCars } from "./who.ts";

/** The acts that need a carriage to do anything. */
const ON_CARRIAGES: ReadonlySet<Act["do"]> = new Set(["activate", "swap", "destroy", "sitOut", "light", "putOut", "tune", "carry", "copy"]);

/** Why it does nothing at all, or what it won't do again of what it says; null for a card that does all it says. */
export function idleWhy(ctx: TrainCtx, card: number): string | null {
  const c = dataOfCard(ctx, card);
  const acts = c === null ? [] : c.data.played[c.tier];
  const bare = Object.keys(loadedCars(ctx)).length === 0;
  const spent = (a: Act): boolean => a.do === "while" && a.what === "noHits" && leftOften(ctx, a, card);
  const nothing = acts.length > 0 && acts.every((a) => spent(a) || (bare && ON_CARRIAGES.has(a.do)));
  const why = acts.some(spent) ? "It has stopped hits once this fight" : "No carriage is coupled yet";
  return nothing ? `${why}, so played now it does nothing.` : acts.some(spent) ? `${why}, and played now it won't again.` : null;
}

/** The same for a page, which reads the fight and changes nothing in it. */
export function idleNow(game: Game, state: GameState, card: CardUid): string | null {
  const es = encSim({ game, state, log: createLog(false) });
  const s = trainIn(es);
  return s === null ? null : idleWhy(ctxOf(es, s), card);
}
