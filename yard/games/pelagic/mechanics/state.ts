// Where the module's state stands in the save: `enc.mech.fall` for a fight, `run.mech.fall` for the run.

import type { EncSim, RunState } from "../../../packages/core/src/index.ts";
import type { FallRun, FallState } from "./types.ts";
import { FALL } from "./types.ts";

/** The fall's state in this fight, or null before its `init` (a fight of a game without it). */
export const fallOf = (es: EncSim): FallState | null => (es.enc.mech?.[FALL] as unknown as FallState | undefined) ?? null;

/** The run's state before the run made one. */
export const NEW_RUN: FallRun = { kit: [], home: [], cast: {}, fed: [], practised: 0, passed: 0 };
export const fallRunOf = (run: RunState): FallRun => (run.mech?.[FALL] as unknown as FallRun | undefined) ?? NEW_RUN;
