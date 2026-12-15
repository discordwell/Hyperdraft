// The slice of the shell's store (packages/shell/src/game.ts `Slice`; the client template's, T7 r1 unit engine,
// 2026-12-14). What a view holds before an action: the card picked up and waiting for its foe; a rest just taken, shown
// on its own page until the next step (or over the page the run went straight on to, until it is pressed); and how far
// the player has gone through the scenes the run plays now. The model is what a player may see, the numbers as
// presented, and those. A step clears the pick and the scenes gone through; a pick whose card left the hand goes; Escape
// lets go of it. The run is travelled on the map, which the observation holds, so a reload keeps nothing of its own and
// shows a scene again.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Block, Log, Slice } from "../../../packages/shell/src/game.ts";
import type { Local, Shape } from "./shape.tsx";

const NONE: Local = { aim: null, rest: null, scene: 0 };

/** Escape (`Slice.cancel`): the pick goes, or nothing is held. */
export const cancel = (l: Local): Local | null => (l.aim === null ? null : { ...l, aim: null });

/**
 * What a step healed the hero before a fight began in it, or null: a rest taken (a day off, a map's rest stop), and on
 * a run that goes straight on from a stop with one way on, the fight it came to in the same step (ask beast
 * T7-rest-seen: the rest happened off screen, the page opening on the next fight).
 */
export function healedBefore(shown: Log<GameEvent>): number | null {
  let heal = 0;
  const walk = (xs: readonly (GameEvent | Block<GameEvent>)[]): boolean => {
    for (const x of xs) {
      if ("children" in x) {
        if (walk(x.children)) return true;
        continue;
      }
      if (x.e === "encounterStarted") return true;
      if (x.e === "hp" && x.cause === "heal" && x.unit.unit === "player" && x.delta > 0) heal += x.delta;
    }
    return false;
  };
  walk(shown);
  return heal > 0 ? heal : null;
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
      case "restSeen":
        return { ...local, rest: null };
      case "scene":
        return { ...local, scene: local.scene + 1 };
    }
  },
  // A rest taken opens the rest page with what it healed.
  onStep: (step) => {
    // A rest taken: a day off's, or a stop's whose step went straight on into what came next.
    const healed = step.action.t === "offDuty" && step.action.what === "rest" ? step.after.run.hp - step.before.run.hp : step.before.screen.view === "encounter" ? null : healedBefore(step.shown);
    // The scenes a step comes to are the step's own: none of their pictures has been gone on from yet.
    return { aim: null, rest: healed === null ? null : { heal: healed }, scene: 0 };
  },
  onSettle: (obs, local) => (local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local : { ...local, aim: null }),
  cancel,
};
