import type { Slice } from "../../../packages/shell/src/game.ts";
import type { Local, Shape } from "./engine.tsx";

const NONE: Local = { aim: null, rest: null, lit: null, chart: false, scene: 0 };

export const cancel = (l: Local): Local | null => (l.chart ? { ...l, chart: false } : l.aim === null ? null : { ...l, aim: null });

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, rest: i.local.rest, lit: i.local.lit, chart: i.local.chart, scene: i.local.scene, shell: i.shell }),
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
  onStep: (step) => {
    const healed = step.action.t === "offDuty" && step.action.what === "rest" ? step.after.run.hp - step.before.run.hp : null;
    return { ...NONE, rest: healed === null ? null : { heal: healed }, lit: step.after.run.act > step.before.run.act ? step.before : null };
  },
  onSettle: (obs, local) => (local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local : { ...local, aim: null }),
  cancel,
};
