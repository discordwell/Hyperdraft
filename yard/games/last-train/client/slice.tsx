// Last Train's slice of the shell's store (packages/shell/src/game.ts `Slice`; the contract: shape.tsx `Local`,
// contract.md section 3, "The slice"). What a view holds before an action: the card picked up and waiting for its foe or
// its flatcar; a water stop just taken, shown on its own page until the next step; how far the player has gone through
// the act seam the last step played; and the ways taken on the board, which the chart draws as the stops passed and a
// reload keeps. A step clears the pick and the seam gone through; a pick whose card left the hand goes; Escape lets go.

import type { Action } from "../../../packages/core/src/index.ts";
import type { Slice } from "../../../packages/shell/src/game.ts";
import type { Local, Shape, Taken } from "./shape.tsx";

const NONE: Local = { aim: null, rest: null, seamAt: 0, taken: [] };

/** Escape (`Slice.cancel`): the pick goes, or nothing is held. */
export const cancel = (l: Local): Local | null => (l.aim === null ? null : { ...l, aim: null });

/** The actions of the board a way taken can be: follow a lead, a day off, roll on, a hub act. */
const BOARD: ReadonlySet<Action["t"]> = new Set(["follow", "offDuty", "walkBeat", "travel", "mech"]);

/** The ways taken as a save keeps them: each an act, a day and a board action; anything else in it is dropped. */
function readTaken(raw: unknown): Local | null {
  if (typeof raw !== "object" || raw === null || !Array.isArray((raw as { taken?: unknown }).taken)) return null;
  const taken = ((raw as { taken: unknown[] }).taken).flatMap((x): Taken[] => {
    const t = x as Partial<Taken> | null;
    const a = t?.action as { t?: unknown } | undefined;
    return t !== null && typeof t.act === "number" && typeof t.day === "number" && typeof a?.t === "string" && BOARD.has(a.t as Action["t"]) ? [{ act: t.act, day: t.day, action: t.action as Action }] : [];
  });
  return { ...NONE, taken };
}

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, rest: i.local.rest, seamAt: i.local.seamAt, taken: i.local.taken, shell: i.shell }),
  update: (local, msg) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
      case "rested":
        return { ...local, rest: { heal: msg.heal } };
      case "seam":
        return { ...local, seamAt: local.seamAt + 1 };
    }
  },
  // A way taken on the board is kept for the chart; a water stop opens its page with what it healed; the seam the step
  // plays is its own, so none of its pictures has been gone on from yet.
  onStep: (step, local) => {
    const before = step.before.inner;
    const a = step.action.t === "inner" ? step.action.action : null;
    const took = a !== null && before.screen.view === "board" && BOARD.has(a.t) ? [{ act: before.run.act as number, day: before.run.day, action: a }] : [];
    const healed = a !== null && a.t === "offDuty" && a.what === "rest" ? step.after.inner.run.hp - before.run.hp : null;
    return { aim: null, rest: healed === null ? null : { heal: healed }, seamAt: 0, taken: [...local.taken, ...took] };
  },
  onSettle: (obs, local) => (local.aim !== null && obs.inner.screen.view === "encounter" && obs.inner.screen.hand.some((h) => (h.uid as number) === local.aim) ? local : { ...local, aim: null }),
  cancel,
  kept: { write: (local) => ({ taken: local.taken }), read: readTaken },
};
