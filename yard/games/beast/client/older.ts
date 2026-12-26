// A run saved while its last three fights were one (before 2026-12-25; mechanics/cage/gate.ts): SCP-3125 and its script were
// played in the Doorman's own fight, with an open door between. Each is a fight of its own now, so one saved in the middle of
// it goes on in the one it belongs to, as it stood; and one saved at the open door has the Doorman shut in for good, and is
// asked whether he goes on.

import type { CaseId, EncounterState, EnemyState, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encounterKey, finishEndedEncounters, knownVariant } from "../../../packages/core/src/index.ts";
import { SCP_3125_FIGHTS } from "../content/act3/index.ts";
import { game } from "../content/index.ts";
import { caseDataOf } from "../mechanics/cage/data.ts";
import type { CageState, GateData } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { BOSSES_LATER, gameOf } from "./acts.ts";

/** The fight each stage of the old one is now. */
const NOW: Readonly<Record<string, GateData["fight"]>> = { part: "part", script: "whole" };

/** Ruth's terminal had two moves more before its first of the five turns: its place among them, two back. */
function twoBack(e: EnemyState): EnemyState {
  if (e.enemy !== BOSSES_LATER.enemies.terminal || e.intent === null) return e;
  const at = e.intent.action.lastIndexOf("_") + 1, n = Math.max(1, Number(e.intent.action.slice(at)) - 2);
  return { ...e, cursor: { ...e.cursor, taken: Math.max(0, e.cursor.taken - 2) }, intent: { ...e.intent, action: `${e.intent.action.slice(0, at)}${n}` as typeof e.intent.action } };
}

export function outOfTheOneFight(saved: GameState): GameState {
  if (saved.screen.screen !== "encounter") return saved;
  const stage = (saved.screen.enc.mech?.[CAGE] as unknown as CageState | undefined)?.gate?.stage as string | undefined;
  // A deal this build has not is refused by core.
  if (stage === undefined || (saved.run.tuning !== undefined && knownVariant(game, saved.run.tuning) === null)) return saved;
  const g = gameOf(saved);
  if (caseDataOf(g, saved.screen.enc.caseId).gate?.fight !== "doorman") return saved;
  const state = cloneState(saved), { screen } = state;
  if (screen.screen !== "encounter") return saved;
  const { enc } = screen, fight = NOW[stage];
  if (fight !== undefined) {
    const caseId: CaseId = SCP_3125_FIGHTS.find((c) => caseDataOf(g, c.id).gate?.fight === fight)!.id;
    return { ...state, screen: { ...screen, enc: { ...enc, caseId, key: encounterKey(caseId, null), enemies: enc.enemies.map(twoBack) } } };
  }
  return stage === "door" ? asked(state) : saved;
}

/** The Front Gate's fight won, as it stands: he is asked whether he goes on. */
export function asked(state: GameState): GameState {
  if (state.screen.screen !== "encounter") throw new Error("older.ts: he is in no fight");
  Object.assign(state.screen.enc, { enemies: [], outcome: "victory", onward: "asked" } satisfies Partial<EncounterState>);
  finishEndedEncounters({ game: gameOf(state), state, log: createLog(false) });
  return state;
}
