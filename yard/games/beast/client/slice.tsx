// Beast's slice of the shell's store (packages/shell/src/game.ts `Slice`), the client template's without the dug rows:
// the run is travelled on the Site's plan, which is the observation's, so a reload keeps nothing of the view's own. What
// a view holds before an action: the card picked up and waiting for its target; a rest just taken, shown on its own page
// until the next step; and how far the player has gone through the scenes the run plays now. A step clears the pick and
// the scenes gone through; a pick whose card left the hand goes; Escape lets go of it. A reload shows a scene again.

import type { Committed, Slice } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import type { Local, Shape } from "./shape.tsx";

const NONE: Local = { aim: null, rest: null, scene: 0 };

/** Escape (`Slice.cancel`): the pick goes, or nothing is held. */
export const cancel = (l: Local): Local | null => (l.aim === null ? null : { ...l, aim: null });

/**
 * What a step healed at a Rest stop of the Site's plan, or null for a step that passed none. A Rest stop heals as it is
 * taken (core run/map.ts `travel`), by the player's travel or by the core's own where a stop has one way on: every stop
 * the step took is read from the plan after it, where none is hidden. Regression (the looker-screen, T7 r1 p1,
 * 2026-12-11): a card taken at a reward went on through a one-way Rest to the Stores, the Rest healed 21, and no page
 * said so, since only a travel the player chose was read.
 */
export function restOf(step: Pick<Committed<Shape>, "action" | "before" | "after">): { readonly heal: number } | null {
  const was = new Set((step.before.run.map?.stops ?? []).filter((s) => s.been === "taken").map((s) => s.id));
  const took = (step.after.run.map?.stops ?? []).filter((s) => s.been === "taken" && !was.has(s.id));
  if (!took.some((s) => game.content.map?.kinds[s.kind]?.does.does === "rest")) return null;
  return { heal: Math.max(0, step.after.run.hp - step.before.run.hp) };
}

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, rest: i.local.rest, scene: i.local.scene, shell: i.shell }),
  update: (local, msg) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
      case "rested":
        return { ...local, rest: { heal: msg.heal } };
      case "scene":
        return { ...local, scene: local.scene + 1 };
    }
  },
  // A Rest stop taken opens the rest page with what it healed. The scenes a step comes to are the step's own: none of
  // their pictures has been gone on from yet.
  onStep: (step) => ({ aim: null, rest: restOf(step), scene: 0 }),
  onSettle: (obs, local) => (local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local : { ...local, aim: null }),
  cancel,
};
