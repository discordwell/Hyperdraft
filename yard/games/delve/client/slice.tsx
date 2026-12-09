// Delve's slice of the shell's store (packages/shell/src/game.ts `Slice`). What a view holds before an action: a hand
// card picked up by a click, waiting for a block's click (a drag needs none); and the rows of the run layer dug so far,
// which a reload keeps. The model is what a player may see, the numbers as presented, and those. A step clears the pick;
// a pick whose card left the hand, or was laid, goes; Escape lets go of it.

import type { Slice } from "../../../packages/shell/src/game.ts";
import { dugOf } from "./grid.tsx";
import { forgeOffers } from "./views.tsx";
import type { CellKind, Dug, Local, Shape } from "./shape.tsx";

const NONE: Local = { aim: null, dug: [], raised: null };

const KINDS: ReadonlySet<string> = new Set<CellKind>(["fight", "elite", "on"]);

/** Escape (`Slice.cancel`): the pick goes, or nothing is held. */
export const cancel = (l: Local): Local | null => (l.aim === null ? null : { ...l, aim: null });

/** The dug rows as a save keeps them: a list of a column and what its cell held. Anything else reads as none. */
function readDug(raw: unknown): Local | null {
  if (typeof raw !== "object" || raw === null || !Array.isArray((raw as { dug?: unknown }).dug)) return null;
  const dug = (raw as { dug: unknown[] }).dug.flatMap((d): Dug[] => {
    const x = (typeof d === "object" && d !== null ? d : {}) as Partial<Dug>;
    return typeof x.col === "number" && typeof x.what === "string" && KINDS.has(x.what) ? [{ col: x.col, what: x.what }] : [];
  });
  return { ...NONE, dug };
}

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, dug: i.local.dug, raised: i.local.raised, shell: i.shell }),
  update: (local, msg) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
    }
  },
  // A cell of the run layer taken digs its row. A forge's raise is kept for its page, so the page shows the card raised
  // and keeps the forge's place (T7 r1 p1 fixer, 2026-12-09, looker-first-timer F11: after a raise the forge's row went
  // and the reward's cards jumped down, and nothing showed the card raised).
  onStep: (step, local) => {
    const dug = dugOf(step.before, step.key);
    const forged = forgeOffers(step.before, step.before.legal).find((f) => f.key === step.key)?.card ?? null;
    return { aim: null, dug: dug === null ? local.dug : [...local.dug, dug], raised: forged === null ? null : { uid: forged.uid as unknown as number, tier: forged.tier + 1 } };
  },
  // A turn's `spots` hold every hand card not laid: a pick of any other card, or with no turn open, goes.
  onSettle: (obs, local) => (local.aim !== null && obs.turn?.spots[local.aim] !== undefined ? local : { ...local, aim: null }),
  cancel,
  kept: { write: (local) => ({ dug: local.dug }), read: readDug },
};
