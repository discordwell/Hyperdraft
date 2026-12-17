// Beast's slice of the shell's store (packages/shell/src/game.ts `Slice`), the client template's without the dug rows:
// the run is travelled on the Site's plan, which is the observation's, so a reload keeps nothing of the view's own and
// `kept` is absent. What a view holds before an action: the card picked up and waiting for its target; a rest just
// taken, shown on its own page until the next step (or over the page the run went straight on to, until it is
// pressed); and how far the player has gone through the scenes the run plays now. A step clears the pick and the
// scenes gone through; a pick whose card left the hand goes; Escape lets go of it. A reload shows a scene again.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Block, Delivered, Log, Slice } from "../../../packages/shell/src/game.ts";
import { CAGE, DARE } from "../mechanics/types.ts";
import type { BeastEvent, CageTold, Local, Shape } from "./shape.tsx";

const NONE: Local = { aim: null, rest: null, scene: 0, told: null };

/**
 * Who the cage holds as a replay's cues are delivered (shape.tsx `CageTold`): a thing that runs in is added; a burst
 * lets out everything in the cage; a dare judged is told in order. A door shut is the view's (`cagedOf`), and the newest
 * observation takes over on settle.
 */
export function toldAfter(told: CageTold | null, d: Pick<Delivered<BeastEvent>, "cue">): CageTold | null {
  if (d.cue.t !== "event") return told;
  const e = d.cue.event;
  if (e.e === "mech" && e.by === DARE && (e.ev === "won" || e.ev === "lost")) {
    const was = told ?? { ran: [], burst: false };
    return { ...was, dares: [...(was.dares ?? []), e.ev] };
  }
  if (e.e !== "mech" || e.by !== CAGE) return told;
  const was = told ?? { ran: [], burst: false };
  if (e.ev === "ran" && e.about?.foe !== undefined) return { ...was, ran: [...was.ran, e.about.foe as unknown as number] };
  if (e.ev === "burst") return { ...was, ran: [], burst: true };
  return told;
}

/** Escape (`Slice.cancel`): the pick goes, or nothing is held. */
export const cancel = (l: Local): Local | null => (l.aim === null ? null : { ...l, aim: null });

/**
 * What a step healed the hero before a fight began in it, or null: a rest taken (the Rest room's sleep), and on a run
 * that goes straight on from a stop with one way on, the fight it came to in the same step (ask beast T7-rest-seen: the
 * rest happened off screen, the page opening on the next fight).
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
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, rest: i.local.rest, scene: i.local.scene, told: i.local.told, shell: i.shell }),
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
  // A rest taken opens the rest page with what it healed: the Rest room's sleep (core `offDuty` rest, the map's either
  // stop, LN125), or a step that went straight on through a rest into what came next. The scenes a step comes to are the
  // step's own: none of their pictures has been gone on from yet.
  onStep: (step) => {
    const healed = step.action.t === "offDuty" && step.action.what === "rest" ? step.after.run.hp - step.before.run.hp : step.before.screen.view === "encounter" ? null : healedBefore(step.shown);
    return { aim: null, rest: healed === null ? null : { heal: healed }, scene: 0, told: null };
  },
  onCue: (d, local) => {
    const told = toldAfter(local.told, d);
    return told === local.told ? local : { ...local, told };
  },
  // The page draws the newest observation from here, which holds who is in the cage.
  onSettle: (obs, local) => ({ ...local, told: null, aim: local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local.aim : null }),
  cancel,
};
