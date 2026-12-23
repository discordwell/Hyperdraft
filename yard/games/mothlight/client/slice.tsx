import type { Committed, Slice } from "../../../packages/shell/src/game.ts";
import type { Local, Shape } from "./engine.tsx";
import { burntBy } from "./burnt.tsx";
import { playedBy } from "./flight.tsx";
import { NO_LOCKS, before, settled, told } from "./locks.tsx";

const NONE: Local = { burnt: [], fired: null, paid: null, aim: null, rest: null, lit: null, chart: false, scene: 0, locks: NO_LOCKS, won: false, played: null, waits: false };

export const cancel = (l: Local): Local | null => (l.chart ? { ...l, chart: false } : l.aim === null ? null : { ...l, aim: null });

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
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, rest: i.local.rest, paid: i.local.paid, fired: i.local.fired, burnt: i.local.burnt, lit: i.local.lit, chart: i.local.chart, scene: i.local.scene, locks: i.local.locks, won: i.local.won, played: i.local.played, waits: i.local.waits, shell: i.shell }),
  update: (local, msg) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
      case "rested":
        return { ...local, rest: { heal: msg.heal } };
      case "swept":
        return { ...local, lit: null };
      case "chart":
        return { ...local, chart: msg.open };
      case "scene":
        return { ...local, scene: local.scene + 1 };
    }
  },
  onStep: (step, local) => {
    const healed = (step.action.t === "offDuty" && step.action.what === "rest") || (step.action.t === "mech" && step.action.payload === "bed") ? step.after.run.hp - step.before.run.hp : null;
    return { ...NONE, paid: paidBy(step, local), rest: healed === null ? null : { heal: healed }, lit: step.after.run.act > step.before.run.act ? step.before : null, locks: before(step), waits: step.after.screen.view === "encounter" && (step.action.t === "endTurn" || step.before.screen.view !== "encounter") };
  },
  onCue: ({ cue }, local) => {
    if (cue.t === "block" && cue.edge === "start" && cue.block.block === "encounterEnd") return { ...local, won: true };
    const played = playedBy(cue, local.played);
    if (played !== local.played) return { ...local, played };
    if (cue.t !== "event") return local;
    const locks = told(cue.event, local.locks);
    if (locks !== local.locks) return { ...local, locks };
    const burnt = burntBy(cue.event, local.burnt);
    if (burnt !== local.burnt) return { ...local, burnt };
    if (cue.event.e !== "triggered" || cue.event.by.src !== "habit") return local;
    return { ...local, fired: { uid: cue.event.by.card as number, n: (local.fired?.n ?? 0) + 1 } };
  },
  onSettle: (obs, local) => ({ ...local, won: false, waits: false, locks: settled(local.locks), aim: local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local.aim : null }),
  cancel,
};
