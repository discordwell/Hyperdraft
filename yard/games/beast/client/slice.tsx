// Beast's slice of the shell's store (packages/shell/src/game.ts `Slice`), the client template's without the dug rows:
// the run is travelled on the Site's plan, which is the observation's, so a reload keeps nothing of the view's own and
// `kept` is absent. What a view holds before an action: the card picked up and waiting for its target; a rest just
// taken, shown on its own page until the next step (or over the page the run went straight on to, until it is
// pressed); and how far the player has gone through the scenes the run plays now. A step clears the pick and the
// scenes gone through; a pick whose card left the hand goes; Escape lets go of it. A reload shows a scene again.
//
// G2 (the architect, 2026-12-17): a step that ends an act keeps its seam (seam.ts `seamOf`), drawn before the row's
// scenes and gone through by the same count; the deck drawer's raised toggle and the past video open are the page's
// own; the plans of the acts a run has left ride its save (`kept`, history.tsx `plansAfter`), and the device keeps its
// past videos and the Site's book (`device`, history.tsx `historyAfter`), written once a run ends.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Block, Delivered, Log, Slice } from "../../../packages/shell/src/game.ts";
import { CAGE, DARE } from "../mechanics/types.ts";
import { NO_HISTORY, historyAfter, plansAfter, readHistory, readPlans, writeHistory } from "./history.tsx";
import { seamAt, seamOf } from "./seam.ts";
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
  // A door shuts on everything in the cage (rules.ts `door`: `shut`, then the bars its cell `taken`).
  if (e.ev === "shut") return { ...was, shut: was.shut ?? 0 };
  if (e.ev === "taken" && was.shut !== undefined) return { ...was, shut: was.shut + e.n };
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
  model: (i) => ({
    obs: i.obs,
    shown: i.shown,
    view: i.view,
    legal: i.legal,
    aim: i.local.aim,
    rest: i.local.rest,
    scene: i.local.scene,
    told: i.local.told,
    shell: i.shell,
    seam: i.local.seam ?? null,
    raised: i.local.raised ?? false,
    history: i.local.history ?? NO_HISTORY,
    video: i.local.video ?? null,
  }),
  update: (local, msg, obs) => {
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
      case "raised":
        return { ...local, raised: !(local.raised ?? false) };
      case "video":
        return { ...local, video: msg.n };
      case "seamAt":
        return { ...local, seam: seamAt(obs), scene: 0 };
      case "history":
        return { ...local, history: msg.history, video: null };
    }
  },
  // A rest taken opens the rest page with what it healed: the Rest room's sleep (core `offDuty` rest, the map's either
  // stop, LN125), or a step that went straight on through a rest into what came next. The scenes a step comes to are the
  // step's own: none of their pictures has been gone on from yet.
  // G2: a step that ends an act keeps its seam, over the scenes of the row it comes to; the plans of the acts left and,
  // once the run ends, the device's history move on with the step (history.tsx). The deck's toggle stays as it was.
  onStep: (step, local) => {
    const healed = step.action.t === "offDuty" && step.action.what === "rest" ? step.after.run.hp - step.before.run.hp : step.before.screen.view === "encounter" ? null : healedBefore(step.shown);
    const seam = seamOf(step.shown);
    const plans = plansAfter(local.plans ?? [], step);
    const history = historyAfter(local.history ?? NO_HISTORY, step, plans);
    // Each G2 field is set only where it holds something, so a step with none leaves the slice's four fields alone.
    const { seam: _seam, plans: _plans, history: _history, ...kept } = local;
    return {
      ...kept,
      aim: null,
      rest: healed === null ? null : { heal: healed },
      scene: 0,
      told: null,
      ...(seam === null ? {} : { seam }),
      ...(plans.length === 0 ? {} : { plans }),
      ...(local.history === undefined && history === NO_HISTORY ? {} : { history }),
    };
  },
  onCue: (d, local) => {
    const told = toldAfter(local.told, d);
    return told === local.told ? local : { ...local, told };
  },
  // The page draws the newest observation from here, which holds who is in the cage.
  onSettle: (obs, local) => ({ ...local, told: null, aim: local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local.aim : null }),
  cancel,
  // G2: the plans of the acts this run has left, over a reload (`Local.plans`); a save with none reads as none, and a
  // plan that does not read whole is dropped (history.tsx `readPlans`).
  kept: {
    write: (local) => ({ plans: local.plans ?? [] }),
    read: (raw) => ({ ...NONE, plans: readPlans(typeof raw === "object" && raw !== null ? (raw as { readonly plans?: unknown }).plans : undefined) }),
  },
  // G2: this device's past videos and the Site's book (`Local.history`).
  device: {
    write: (local) => writeHistory(local.history ?? NO_HISTORY),
    read: (raw, local) => ({ ...local, history: readHistory(raw) }),
  },
};
