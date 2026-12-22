
import type { Committed, Slice } from "../../../packages/shell/src/game.ts";
import type { Dug, Local, Shape } from "./engine.tsx";
import { dugOf } from "./grid.tsx";

const NONE: Local = { fired: null, paid: null, aim: null, dug: [], rest: null, scene: 0 };

export const cancel = (l: Local): Local | null => (l.aim === null ? null : { ...l, aim: null });

function readDug(raw: unknown): Local | null {
  if (typeof raw !== "object" || raw === null || !Array.isArray((raw as { dug?: unknown }).dug)) return null;
  const kinds = new Set(["fight", "find", "rest", "on"]);
  const dug = ((raw as { dug: unknown[] }).dug).flatMap((d): Dug[] => {
    const x = d as Partial<Dug>;
    return typeof x.col === "number" && typeof x.what === "string" && kinds.has(x.what) ? [{ col: x.col, what: x.what }] : [];
  });
  return { ...NONE, dug };
}

/** Gold won and health given back by the step that ended a fight; kept through the choices that follow it. */
function paidBy(step: Committed<Shape>, local: Local): Local["paid"] {
  if (step.after.screen.view !== "reward") return null;
  if (step.before.screen.view === "reward") return local.paid;
  let gold = 0, health = 0;
  const read = (entries: Committed<Shape>["shown"]): void => {
    for (const x of entries) {
      if ("block" in x) read(x.children);
      else if (x.e === "gold") gold += x.delta;
      else if (x.e === "encounterEnded") health = 0;
      else if (x.e === "hp" && x.unit.unit === "player" && x.cause === "heal") health += x.delta;
    }
  };
  read(step.shown);
  return gold === 0 && health === 0 ? null : { gold, health };
}

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, dug: i.local.dug, rest: i.local.rest, paid: i.local.paid, fired: i.local.fired, scene: i.local.scene, shell: i.shell }),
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
  onStep: (step, local) => {
    const legal = step.before.legal.map((l) => ({ key: l.key as never, action: l.action }));
    const dug = dugOf(step.before, legal, step.key);
    const healed = step.action.t === "offDuty" && step.action.what === "rest" ? step.after.run.hp - step.before.run.hp : null;
    return { fired: null, paid: paidBy(step, local), aim: null, dug: dug === null ? local.dug : [...local.dug, dug], rest: healed === null ? null : { heal: healed }, scene: 0 };
  },
  onCue: ({ cue }, local) => {
    if (cue.t !== "event" || cue.event.e !== "triggered" || cue.event.by.src !== "habit") return local;
    return { ...local, fired: { uid: cue.event.by.card as number, n: (local.fired?.n ?? 0) + 1 } };
  },
  onSettle: (obs, local) => (local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local : { ...local, aim: null }),
  cancel,
  kept: { write: (local) => ({ dug: local.dug }), read: readDug },
};
