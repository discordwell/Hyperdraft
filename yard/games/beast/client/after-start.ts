// A way to look at the scene after the Doorman (after.tsx; 2026-12-25): `?start=after-the-doorman` stands before it with the
// first of the Front Gate's decks, the Doorman shut in for good. One of the shell's starts, as gate.ts's are: it counts
// nowhere, and the run he has under way stays as he left it.

import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim, flagId, legalAction, startEncounter, step } from "../../../packages/core/src/index.ts";
import { GATE_DECKS } from "../content/gate-decks.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { BOSSES_LATER, gameOf } from "./acts.ts";
import { beforeGate } from "./gate.ts";

export const AFTER_START = "after-the-doorman";
/** The flag such a run is known by. */
export const AFTER_FLAG = flagId("beast_from_after_the_doorman");

/** Shuts in everybody who stands there as the turn ends, with bars enough and no scratch on him. */
function shutsIn(state: GameState): GameState {
  const game = gameOf(state), es = encSim({ game, state, log: createLog(false) }), cage = es.enc.mech![CAGE] as unknown as CageState;
  for (const e of es.enc.enemies) {
    e.hp = 0;
    if (!cage.inCage.includes(e.uid)) cage.inCage.push(e.uid);
  }
  cage.bars = 999;
  es.enc.player.block = 999;
  const r = step(game, state, legalAction(game, state, "endTurn:press")!.action, { events: false });
  if (!r.ok) throw new Error("the Doorman was not shut in");
  return r.state;
}

function afterTheDoorman(n: number): GameState {
  const state = beforeGate(n, GATE_DECKS[0]!);
  state.run.flags.push(AFTER_FLAG);
  startEncounter({ game: gameOf(state), state, log: createLog(false) }, { caseId: BOSSES_LATER.cases.gate as CaseId, soured: false, street: null });
  // His first form, then his second.
  const at = shutsIn(shutsIn(state));
  at.run.hp = 31;
  return at;
}

export const AFTER_STARTS: Readonly<Record<string, (n: number) => GameState>> = { [AFTER_START]: afterTheDoorman };
