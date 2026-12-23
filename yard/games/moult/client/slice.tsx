// The template's slice of the shell's store (packages/shell/src/game.ts `Slice`). What a view holds before an action:
// the card picked up and waiting for its target; the rows of the run layer's grid dug so far, which a reload keeps; a
// rest just taken, shown on its own page until the next step (or over the page the run went straight on to, until it
// is pressed); what a choice at an event did, until its page is closed; and how far the player has gone through the scenes
// the run plays now. The model is what a player may see, the numbers as presented, and those. A step clears the pick and
// the scenes gone through; a pick whose card left the hand goes; Escape lets go of it. A reload shows a scene again.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Block, Log, Slice } from "../../../packages/shell/src/game.ts";
import type { Dug, Local, Purse, Shape, Tried } from "./engine.tsx";
import { dugOf } from "./grid.tsx";

const NONE: Local = { aim: null, dug: [], rest: null, scene: 0, fired: null, came: null, taking: false };

/** Escape (`Slice.cancel`): the pick goes, or nothing is held. */
export const cancel = (l: Local): Local | null => (l.aim === null ? null : { ...l, aim: null });

/** The dug rows as a save keeps them: a list of a column and what its cell held. */
function readDug(raw: unknown): Local | null {
  if (typeof raw !== "object" || raw === null || !Array.isArray((raw as { dug?: unknown }).dug)) return null;
  const kinds = new Set(["fight", "find", "rest", "on"]);
  const dug = ((raw as { dug: unknown[] }).dug).flatMap((d): Dug[] => {
    const x = d as Partial<Dug>;
    return typeof x.col === "number" && typeof x.what === "string" && kinds.has(x.what) ? [{ col: x.col, what: x.what }] : [];
  });
  return { ...NONE, dug };
}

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

const purse = ({ run }: { readonly run: Purse }): Purse => ({ hp: run.hp, maxHp: run.maxHp, gold: run.gold });

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, dug: i.local.dug, rest: i.local.rest, scene: i.local.scene, fired: i.local.fired, came: i.local.came, taking: i.local.taking, shell: i.shell }),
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
      case "walkedOn":
        return { ...local, came: null };
      case "taking":
        return { ...local, taking: msg.on };
    }
  },
  // A cell of the run layer picked digs its row; a rest taken opens the rest page with what it healed.
  onStep: (step, local) => {
    const legal = step.before.legal.map((l) => ({ key: l.key as never, action: l.action }));
    const dug = dugOf(step.before, legal, step.key);
    // A rest taken: a day off's, or a stop's whose step went straight on into what came next. What an event heals is no rest.
    const healed = step.action.t === "offDuty" && step.action.what === "rest" ? step.after.run.hp - step.before.run.hp : step.before.screen.view === "encounter" || step.action.t === "mech" ? null : healedBefore(step.shown);
    // The scenes a step comes to are the step's own: none of their pictures has been gone on from yet.
    return { aim: null, dug: dug === null ? local.dug : [...local.dug, dug], rest: healed === null ? null : { heal: healed }, scene: 0, fired: null, came: step.action.t === "mech" && (step.after as Tried).came != null ? { was: purse(step.before), is: purse(step.after) } : null,
      // The deck stays open while the page is held for the card that goes.
      taking: local.taking && step.action.t === "removeCard" };
  },
  // A card in play lights as it does something: counted, so the same one twice lights twice.
  onCue: ({ cue }, local) =>
    cue.t === "event" && cue.event.e === "triggered" && cue.event.by.src === "habit" ? { ...local, fired: { uid: cue.event.by.card as unknown as number, n: (local.fired?.n ?? 0) + 1 } } : local,
  onSettle: (obs, local) => (local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local : { ...local, aim: null }),
  cancel,
  kept: { write: (local) => ({ dug: local.dug }), read: readDug },
};
