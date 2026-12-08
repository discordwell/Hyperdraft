// The template's slice of the shell's store (packages/shell/src/game.ts `Slice`). What a view holds before an action:
// the card picked up and waiting for its target; the rows of the run layer's grid dug so far, which a reload keeps; and
// a rest just taken, shown on its own page until the player goes on. The model is what a player may see, the numbers
// as presented, and those. A step clears the pick; a pick whose card left the hand goes; Escape lets go of it.

import type { Slice } from "../../../packages/shell/src/game.ts";
import type { Dug, Local, Shape } from "./engine.tsx";
import { dugOf } from "./grid.tsx";

const NONE: Local = { aim: null, dug: [], rest: null };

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

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, dug: i.local.dug, rest: i.local.rest, shell: i.shell }),
  update: (local, msg) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
      case "rested":
        return { ...local, rest: { heal: msg.heal } };
      case "goOn":
        return { ...local, rest: null };
    }
  },
  // A cell of the run layer picked digs its row; a rest taken opens the rest page with what it healed.
  onStep: (step, local) => {
    const legal = step.before.legal.map((l) => ({ key: l.key as never, action: l.action }));
    const dug = dugOf(step.before, legal, step.key);
    const healed = step.action.t === "offDuty" && step.action.what === "rest" ? step.after.run.hp - step.before.run.hp : null;
    return { aim: null, dug: dug === null ? local.dug : [...local.dug, dug], rest: healed === null ? local.rest : { heal: healed } };
  },
  onSettle: (obs, local) => (local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local : { ...local, aim: null }),
  cancel,
  kept: { write: (local) => ({ dug: local.dug }), read: readDug },
};
