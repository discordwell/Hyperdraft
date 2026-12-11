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
 * What a step healed at a Rest stop of the Site's plan, or null for any other step. A Rest stop heals as it is taken
 * (core run/map.ts `travel`): the stop's kind is read from the plan after the step, where it is no longer hidden.
 */
export function restOf(step: Pick<Committed<Shape>, "action" | "before" | "after">): { readonly heal: number } | null {
  const a = step.action;
  if (a.t !== "travel") return null;
  const kind = step.after.run.map?.stops.find((s) => s.id === a.stop)?.kind;
  if (kind === undefined || game.content.map?.kinds[kind]?.does.does !== "rest") return null;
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
