// Delve's slice of the shell's store (packages/shell/src/game.ts `Slice`). What a view holds before an action: a hand
// card picked up by a click, waiting for a block's click (a drag needs none); the card the forge raised on its page; a
// fight's opening; the health a fight's end or a rest gave back; and how far the player has gone through what the run
// plays over the page (an act's seam, the scenes of the row the map came to, a won run's ending: the state keeps
// them, so a reload shows them again). The model is what a player may see, the numbers as presented, and those. A step
// clears the pick and the pictures gone through; a pick whose card left the hand, or was laid, goes; Escape lets go of
// it.

import type { EndingPanel } from "../../../packages/core/src/index.ts";
import type { Committed, Slice } from "../../../packages/shell/src/game.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { game } from "../content/index.ts";
import { forgeOffers } from "./views.tsx";
import { hintsAfter } from "./hints.tsx";
import type { DelveEvent, HintId, Local, Opening, Shape } from "./shape.tsx";
import { HINT_IDS, actWord } from "./shape.tsx";

// G2 (the architect, 2026-12-12): a card's peek held open, the first-time hints done and the credits are local too
// (shape.tsx `Local`). A step closes the peek and the credits; the hints done grow with each step (hints.tsx
// `hintsAfter`) and a reload keeps them (`kept`); Escape closes the peek, then lets go of the pick.
const NONE: Local = { aim: null, raised: null, opening: null, scene: 0, rested: 0, peek: null, hintsDone: [], credits: false };

/** The hints done as a save keeps them: ids of the game's hints, in order, each once. */
const hintsRead = (raw: unknown): readonly HintId[] | null => {
  if (typeof raw !== "object" || raw === null || !Array.isArray((raw as { hintsDone?: unknown }).hintsDone)) return null;
  const ids = (raw as { hintsDone: readonly unknown[] }).hintsDone;
  return HINT_IDS.filter((h) => ids.includes(h));
};

/** Every event of a step's log, depth first. */
const events = (log: Committed<Shape>["shown"]): DelveEvent[] => log.flatMap((x) => ("children" in x ? events(x.children) : [x as DelveEvent]));

/**
 * The opening a step brings to a fight's stage: an act it began, by its number and its place ("Act two", "The King's
 * Stair"), or a boss's fight it opened, by the boss's name; null for any other step (T7 r3 fixer, 2026-12-09,
 * looker-rules 4, looker-first-timer F10: after the Great Tor the next act's first fight opened with nothing on the
 * screen to say Act 1 was over or where Wren was, and the Tor's own fight opened straight after a reward with no name).
 */
export function openingOf(step: Pick<Committed<Shape>, "before" | "after" | "shown">): Omit<Opening, "n"> | null {
  const after = step.after.inner.screen;
  if (after.view !== "encounter") return null;
  const act = events(step.shown).find((e): e is Extract<DelveEvent, { readonly e: "actStarted" }> => e.e === "actStarted");
  if (act !== undefined) return { over: `Act ${actWord(act.act)}`, title: act.name };
  const was = step.before.inner.screen;
  const boss = after.enemies.find((e) => game.content.enemies[e.enemy]?.role === "boss");
  const fresh = was.view !== "encounter" || was.case.id !== after.case.id;
  // Over a boss's name, that this is the act's last fight (T7 r7 fixer, 2026-12-10, looker-first-timer F7: the Great Tor
  // opened like any fight, and nothing said it was the last of Act 1).
  if (fresh && boss !== undefined) return { over: `Act ${actWord(step.after.inner.run.act)}'s last fight`, title: boss.name };
  // LN117 (2) (2026-12-11, the maintainer): a fight the run went straight on to, with no run page before it (a row of
  // the map with one way on, core run/days.ts `startDay`), opens with its name over its first frame, and a harder one
  // says that it is.
  if (wentStraightOn(step)) return { over: game.content.cases[after.case.id]?.tier === "elite" ? "A harder fight" : null, title: after.case.name };
  // G2 (the architect's unit `fight`, 2026-12-12; screens.json, Event: "the pool pieces of section 7, each with a way in,
  // a way out"): any fight whose stage opens on a line (core `CaseDef.opening`, a pool piece's as a boss's) opens with
  // its name over the stage, the line under it, read off the observation so a fixture's piece opens as the pack's will.
  if (fresh && after.stage.line !== null) return { over: null, title: after.case.name };
  return null;
}

/**
 * Whether a step went straight on to a fight of this act that the player did not choose: from a page that was not the
 * run page, or from the run page through a rest (a row of the map with one way on, taken as the step came to it: core
 * run/days.ts `startDay`; LN117 (2)). An act's first fight and its boss open by their own lines, and are not these.
 */
export function wentStraightOn(step: Pick<Committed<Shape>, "before" | "after" | "shown">): boolean {
  const was = step.before.inner.screen;
  const after = step.after.inner.screen;
  if (after.view !== "encounter" || (was.view === "board" && !throughRest(step)) || (was.view === "encounter" && was.case.id === after.case.id)) return false;
  if (step.before.inner.run.act !== step.after.inner.run.act) return false;
  return !after.enemies.some((e) => game.content.enemies[e.enemy]?.role === "boss");
}

/**
 * The health Wren got back as a fight ended (the heal after a fight won), kept while its reward stands, so the reward
 * can say it (T7 r6 fixer, 2026-12-09, looker-first-timer F10: the heal was said only in the screen reader's line, and the
 * top bar's health changed with no word).
 */
export function healedOf(step: Pick<Committed<Shape>, "before" | "after" | "shown">, local: Pick<Local, "healed">): number {
  if (step.after.inner.screen.view !== "reward") return 0;
  if (step.before.inner.screen.view !== "encounter") return local.healed ?? 0;
  return events(step.shown).reduce((n, e) => (e.e === "hp" && e.cause === "heal" && e.unit.unit === "player" && e.delta > 0 ? n + e.delta : n), 0);
}

/**
 * Whether a step went through a rest stop of the act's map: a stop it took that is a rest by the map's own rules
 * (content/map.ts). A rest heals and goes on at once (core run/off-duty.ts `rest`), and the run goes straight on from it
 * to the next row's one stop, so the step may come to a fight, the run page or the boss's fight.
 */
function throughRest(step: Pick<Committed<Shape>, "before" | "after">): boolean {
  const was = step.before.inner.run.map;
  const is = step.after.inner.run.map;
  if (was === undefined || is === undefined || step.before.inner.run.act !== step.after.inner.run.act) return false;
  const taken = new Set(was.stops.filter((s) => s.been === "taken").map((s) => s.id));
  return is.stops.some((s) => s.been === "taken" && !taken.has(s.id) && game.content.map?.kinds[s.kind]?.does.does === "rest");
}

/**
 * The health a step mended by a rest it went through, on whatever page it came to: the run page, a fight the run went
 * straight on to, the act's boss (A1 r2, 2026-12-12, LN162; A1 r2 verifier finding 5: every rest the sim took went
 * straight on into a fight, and its heal was said nowhere).
 */
export function restedOf(step: Pick<Committed<Shape>, "before" | "after">): number {
  return throughRest(step) ? Math.max(0, step.after.inner.run.hp - step.before.inner.run.hp) : 0;
}

/** The client's own staging, a lay or a lift: no step of the pack's, so what the run plays over the page stays as it was. */
const staging = (a: Committed<Shape>["action"]): boolean => a.t === "lay" || a.t === "lift";

/** A core panel as the shell's scene draws it: its picture and its lines, a narrated line said by no one. */
export const pictureOf = (p: EndingPanel): ScenePicture => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) });

/** Escape (`Slice.cancel`): a peek held open closes, else the pick goes, or nothing is held. */
export const cancel = (l: Local): Local | null => {
  if ((l.peek ?? null) !== null) return { ...l, peek: null };
  return l.aim === null ? null : { ...l, aim: null };
};

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({
    obs: i.obs,
    shown: i.shown,
    view: i.view,
    legal: i.legal,
    aim: i.local.aim,
    raised: i.local.raised,
    opening: i.local.opening,
    healed: i.local.healed ?? 0,
    scene: i.local.scene,
    rested: i.local.rested,
    peek: i.local.peek ?? null,
    hintsDone: i.local.hintsDone ?? [],
    credits: i.local.credits ?? false,
    shell: i.shell,
  }),
  update: (local, msg) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
      case "scene":
        return { ...local, scene: local.scene + 1 };
      case "rested":
        return { ...local, rested: msg.heal };
      case "peek":
        return { ...local, peek: msg.card };
      case "credits":
        return { ...local, credits: true };
    }
  },
  kept: {
    write: (local) => ({ hintsDone: local.hintsDone ?? [] }),
    read: (raw) => {
      const hintsDone = hintsRead(raw);
      return hintsDone === null ? null : { ...NONE, hintsDone };
    },
  },
  // A forge's raise is kept for its page, so the page shows the card raised and keeps the forge's place (T7 r1 p1 fixer,
  // 2026-12-09, looker-first-timer F11: after a raise the forge's row went and the reward's cards jumped down, and
  // nothing showed the card raised). The pictures a step of the pack's plays are the step's own: none has been gone on
  // from yet. A lay or a lift keeps the pictures (`DelveState.seam`, the core's row scenes), and the count gone through
  // with them. Regression (A1 r2 verifier finding 1): each card laid or lifted played every picture over the fight again.
  onStep: (step, local) => {
    const offers = forgeOffers(step.before, step.before.legal);
    const forged = offers.find((f) => f.key === step.key)?.card ?? null;
    const opened = openingOf(step);
    return {
      aim: null,
      raised: forged === null ? null : { uid: forged.uid as unknown as number, tier: forged.tier + 1, offers: Math.max(offers.length, local.raised?.offers ?? 0) },
      opening: opened === null ? null : { ...opened, n: (local.opening?.n ?? 0) + 1 },
      healed: healedOf(step, local),
      scene: staging(step.action) ? local.scene : 0,
      rested: restedOf(step),
      peek: null,
      hintsDone: hintsAfter(step, local.hintsDone ?? []),
      credits: false,
    };
  },
  // A turn's `spots` hold every hand card not laid: a pick of any other card, or with no turn open, goes.
  onSettle: (obs, local) => (local.aim !== null && obs.turn?.spots[local.aim] !== undefined ? local : { ...local, aim: null }),
  cancel,
};
