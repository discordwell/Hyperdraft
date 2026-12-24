// END TURN's two guards (SPEC §6.8), in one place for the button and the E key,
// so a keyboard player meets the same prompts as a mouse player:
// - an end of turn that kills arms in two presses ("THIS KILLS YOU. PRESS AGAIN");
// - in the first encounter of the first run, ending with nothing staged while
//   one card alone would place a symbol asks "End without spending?" first.
// Regression (2026-12-03, VERIFY-client defect 4): E sent the end of turn at
// once past the first-encounter prompt, and did nothing at all when it killed.

import type { CardUid, EncounterView } from "@yard/core";
import type { EndGuard, Snapshot, Store } from "../shared/app/store.ts";
import { openSteps } from "./beats.ts";
import { kills } from "./plan.ts";

/** SPEC §6.8's teaching prompt runs only in the player's first encounter of their first run. */
export function firstEncounter(snap: Snapshot): boolean {
  return snap.mode === "run" && snap.profile.runsPlayed === 0 && snap.obs?.run.day === 1;
}

/** Whether some card spent alone would place a symbol on an open step (rule 183; one spend preview per spendable card). */
function oneCardWouldPlace(store: Store, enc: EncounterView): boolean {
  const open = openSteps(enc.beats);
  const session = store.currentSession();
  if (open.length === 0 || session === null) return false;
  return [...store.spendable()].some((u) => {
    const steps = session.plan([u as CardUid], false)?.landing.steps ?? [];
    return open.some((s) => (steps.find((x) => x.step === s.key && !x.optional)?.after ?? s.placed) > s.placed);
  });
}

/** Which guard the staged end of turn needs before it is sent, or null when one press sends it. */
export function endTurnGuard(store: Store, snap: Snapshot): EndGuard | null {
  const obs = snap.obs;
  if (obs === null || obs.screen.view !== "encounter" || obs.screen.pending !== null) return null;
  const session = store.currentSession();
  const key = store.endTurnKey();
  if (session === null || key === null) return null;
  const p = session.plan(snap.staging.spend, snap.staging.optionalFirst, snap.staging.sent);
  if (p !== null && kills(p)) return "kills";
  if (p !== null && snap.staging.spend.length === 0 && firstEncounter(snap) && oneCardWouldPlace(store, obs.screen)) return "ask";
  return null;
}

/**
 * The one path END TURN and E take: arm the guard on the first press, send on
 * the second (for "ask", the second press is END ANYWAY), send at once with no
 * guard. Returns what happened.
 */
export function pressEndTurn(store: Store, snap: Snapshot): "sent" | "armed" | "none" {
  const key = store.endTurnKey();
  if (key === null) return "none";
  const guard = endTurnGuard(store, snap);
  if (guard !== null && snap.endArmed !== guard) {
    store.armEndTurn(guard);
    return "armed";
  }
  return store.press(key) === null ? "sent" : "none";
}
