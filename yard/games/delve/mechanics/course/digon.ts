// Dig on (2026-12-22). The fight is won and the face still stands open in front of her, so beside the reward she may put
// the pick into it once more: ore falls out, and what the noise wakes goes down to the act's boss and waits in his room
// (noise/waits.ts). Both are said before she presses. A strong deck may take more than it was given, and pays for it at
// the one fight that matters.
//
//   ore    the tuning's `digOnOre` of the place: about a third of a plain fight's, in its seam's metal
//   who    one of the kind this fight's noise sends; where one waits already, that one stays, and gains for it
//   price  a dig that wakes him costs what he is, his own health. One while he waits gives him the tuning's `digOnHealth` of
//          the place, times how many digs the act has then seen, at whichever fight: 16, 20, 30, 40 in Act 1. So an act's
//          first few are cheap, and what the next one costs is told by how often she has dug on before.
//   most   the tuning's `digOnMost` at each fight, each for the same ore
//
// It stands on the pages after a fight won, until she goes on. The boss's own fight has no room below it.

import type { CaseId, Game, HubAt, HubOffer, Json, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { caseDef, emitMech } from "../../../../packages/core/src/index.ts";
import type { OneMore } from "../noise/index.ts";
import { caseNoise, oneMore, oneMoreWords, sendAhead } from "../noise/index.ts";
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

/** What digging on does now: the ore and its metal, who goes ahead for it and who then waits, and how often she has dug on here and still may. */
export type DigOn = { readonly ore: number; readonly metal: number; readonly wait: Wait; readonly more: OneMore; readonly made: number; readonly left: number };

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

/** How many times she has dug on at the stop the run stands on, and in the act it is in. A run saved before the act's count was kept has the last fight's. */
const madeSoFar = (run: RunState, r: Json | null): { readonly here: number; readonly act: number } => {
  const on = (r as CourseRun | null)?.on;
  if (on === undefined || on.act !== run.act) return { here: 0, act: 0 };
  return { here: on.stop === standsAt(run) ? on.n : 0, act: on.all ?? on.n };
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
  const made = madeSoFar(run, r);
  if ("fault" in noise || ore <= 0) return null;
  const more = waitsIn(run) === null ? 0 : (t.digOnHealth[pi] ?? 0) * (made.act + 1);
  const wait: Wait = { kind: noise.sends, level: 1, ...(more > 0 ? { more } : {}) };
  return { ore, metal: caseData(game, won)?.seam?.metal ?? t.seamMetal[pi]!, wait, more: oneMore(game, run, wait, 0), made: made.here, left: Math.max(0, t.digOnMost - made.here) };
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
  return { ...((r ?? {}) as object), ore: { ...ore, [d.metal]: (ore[d.metal] ?? 0) + d.ore }, on: { act: run.act, stop: standsAt(run), n: d.made + 1, all: madeSoFar(run, r).act + 1 } };
}
