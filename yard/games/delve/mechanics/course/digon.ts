// Dig on (2026-12-22). The fight is won and the face still stands open in front of her, so beside the reward she may put
// the pick into it once more: ore falls out, and what the noise wakes goes down to the act's boss and waits in his room
// (noise/waits.ts). Both are said before she presses. A strong deck may take more than it was given, and pays for it at
// the one fight that matters.
//
//   ore    the tuning's `digOnOre` of the place: about a third of a plain fight's, in its seam's metal
//   who    one of the kind this fight's noise sends; where one waits already, that one stays, and gains for it
//   price  his health: the tuning's `digOnHealth` of the place for each noise of this fight, the ore of her digs here counted
//          (each ore dug is a noise, as in the fight). The one it wakes has that much, or his own where that is more. So
//          after a quiet fight it is cheap and after a loud one dear, and each dig here costs more than the one before.
//          2026-12-23: it went by the act's digs so far, 16, 20, 30, 40 in Act 1, and the strongest players took the same ones in
//          every run: 38 of 38 of the first two of Act 1, and none of 179 after.
//   most   the tuning's `digOnMost` at each fight, each for the same ore
//
// It stands on the pages after a fight won, until she goes on. The boss's own fight has no room below it.

import type { CaseId, Game, HubAt, HubOffer, Json, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { caseDef, emitMech } from "../../../../packages/core/src/index.ts";
import type { OneMore } from "../noise/index.ts";
import { caseNoise, fightHeard, oneMore, oneMoreWords, sendAhead, weightOf } from "../noise/index.ts";
import { noiseTuning } from "../noise/tuning.ts";
import { waitsIn } from "../noise/waits.ts";
import type { CourseRun, Wait } from "../types.ts";
import { COURSE, placeIndex } from "../types.ts";
import { caseData, placeOf } from "./data.ts";
import { oreOf } from "./forge.ts";
import { courseTuning } from "./tuning.ts";
import { digOnWorth } from "./value.ts";
import { tierName } from "./words.ts";

/** The course's payload for it (key `mech:course:dig`). */
export const DIG_ON = "dig";

/** What digging on does now: the ore and its metal, the noise its price goes by (`loud`: this fight's, with her digs here and this one), who goes ahead for it and who then waits, how often she has dug on here and still may, and the health he who waits would have after each of those she may (`steps`). */
export type DigOn = { readonly ore: number; readonly metal: number; readonly loud: number; readonly wait: Wait; readonly more: OneMore; readonly made: number; readonly left: number; readonly steps: readonly number[]; /** The health of his kind with nothing added. */ readonly own: number };

/** The stop the run stands on. A fight played with no map round it (an example's) is its own. */
const standsAt = (run: RunState): string => run.map?.at ?? "";

/** The fight whose face stands open: the one won at the stop the run stands on, never a boss's. Null at any other stop. */
function faceOpen(game: Game, run: RunState): CaseId | null {
  const won = run.lastEncounter;
  if (won === null || won.result !== "victory") return null;
  const map = run.map;
  if (map !== undefined && (map.dealt?.[standsAt(run)] ?? map.stops.find((s) => s.id === map.at)?.case) !== won.case) return null;
  return caseDef(game.content, won.case).tier === "boss" ? null : won.case;
}

/** How many times she has dug on at the stop the run stands on. */
const madeHere = (run: RunState, r: Json | null): number => {
  const on = (r as CourseRun | null)?.on;
  return on !== undefined && on.act === run.act && on.stop === standsAt(run) ? on.n : 0;
};

/** Dig on as it stands on this page, or null where no face stands open. With none left (`left` 0) it is no longer offered. */
export function digOnHere(game: Game, run: RunState, r: Json | null, at?: HubAt): DigOn | null {
  if (at?.screen !== "reward" || at.opening || noiseTuning(game).wonFight !== "waits") return null;
  const won = faceOpen(game, run);
  if (won === null) return null;
  const t = courseTuning(game);
  const def = caseDef(game.content, won);
  const noise = caseNoise(def);
  const pi = placeIndex(placeOf(game, won, def.act));
  const ore = t.digOnOre[pi] ?? 0;
  const made = madeHere(run, r);
  if ("fault" in noise || ore <= 0) return null;
  const loudAt = (n: number): number => fightHeard(game, run) + ore * n;
  const priceAt = (n: number): number => (t.digOnHealth[pi] ?? 0) * loudAt(n);
  const price = priceAt(made + 1);
  const more = waitsIn(run) === null ? Math.max(0, price - weightOf(game, run, noise.sends, 1).hp) : price;
  const wait: Wait = { kind: noise.sends, level: 1, ...(more > 0 ? { more } : {}) };
  const next = oneMore(game, run, wait, 0);
  // What each press to come would make of him, so the first is weighed with those after it.
  const steps: number[] = [];
  for (let n = made + 1; n <= t.digOnMost; n++) steps.push(n === made + 1 ? next.who.hp : steps.at(-1)! + priceAt(n));
  return { ore, metal: caseData(game, won)?.seam?.metal ?? t.seamMetal[pi]!, loud: loudAt(made + 1), wait, more: next, made, left: steps.length, steps, own: weightOf(game, run, next.who.kind, 1).hp };
}

/** Its ore as a person says it: "2 bluesilver ore". */
export const digOnOreWords = (d: Pick<DigOn, "ore" | "metal">): string => `${d.ore} ${tierName(d.metal)} ore`;

/** Dig on as the course's act between fights: one that may be left, and worth what its ore is less what waits for it. */
export function digOnMenu(game: Game, run: RunState, r: Json | null, at?: HubAt): HubOffer[] {
  const d = digOnHere(game, run, r, at);
  return d === null || d.left <= 0 ? [] : [{ payload: DIG_ON, name: "Dig on", price: oneMoreWords(game, run, d.more), gives: digOnOreWords(d), leave: { worth: digOnWorth(game, run, d) } }];
}

/** Digs on once: the ore goes in the pack, and he who waits ahead has the health of it. */
export function digOnApply(sim: Sim, r: Json | null): CourseRun {
  const run = sim.state.run;
  const d = digOnHere(sim.game, run, r, { screen: "reward", opening: false });
  if (d === null || d.left <= 0) throw new Error("no face stands open to dig on in");
  const ore = oreOf(r);
  emitMech(sim, COURSE, "dugOn", d.ore, () => `You dig on for ${digOnOreWords(d)}. ${oneMoreWords(sim.game, run, d.more)}.`);
  sendAhead(run, d.wait, 0);
  return { ...((r ?? {}) as object), ore: { ...ore, [d.metal]: (ore[d.metal] ?? 0) + d.ore }, on: { act: run.act, stop: standsAt(run), n: d.made + 1 } };
}
