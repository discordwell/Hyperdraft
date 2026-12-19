// How each module reads the other's state, read-only (the T4 architect, round 1, 2026-12-19). The ink may read the
// fall's public state and never writes it (L62, promise 17); the fall reads the ink's count for the cards that count
// inks (Black Water, Out of the Cloud, Long Jet) and to refuse an ink she could not pay (5; 6.4 item 1: a module may
// read another's state directly, so the Inked status on Maren is the screen's mark, not the channel). Shared: nobody
// edits it but the integrator.

import type { EncSim, RunState } from "../../../packages/core/src/index.ts";
import type { FallRun, FallState, InkState } from "./types.ts";
import { FALL, INK } from "./types.ts";

/** The fall's state in this fight, or null before its `init` (a fight of a game without it). */
export const fallOf = (es: EncSim): FallState | null => (es.enc.mech?.[FALL] as unknown as FallState | undefined) ?? null;

/** The ink's state in this fight, or null. */
export const inkOf = (es: EncSim): InkState | null => (es.enc.mech?.[INK] as unknown as InkState | undefined) ?? null;

/** The fall's run state, or the empty kit before the run made one. */
export const fallRunOf = (run: RunState): FallRun => (run.mech?.[FALL] as unknown as FallRun | undefined) ?? { kit: [] };

/** Inks this fight, 0 without the ink: what the fall's cards count (`FallAmount.per` "inks"). */
export const inksOf = (es: EncSim): number => inkOf(es)?.inks ?? 0;

/** Whether this round is inked: the fall's Blot reads it (the hunt does not eat on an inked turn). */
export const inkedNow = (es: EncSim): boolean => inkOf(es)?.inked ?? false;
