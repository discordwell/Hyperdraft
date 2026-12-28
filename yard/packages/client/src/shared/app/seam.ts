// The seam between two acts as the client plays it (rule 186; story v3 7; story-v3 BUILD 5, K1 and K2). The engine does
// the whole seam in the step that answers an Act 1 or 2 boss's last reward choice: the leads going cold, `actEnded`
// with the act's closing, the heal between acts, `actStarted` with the next act's name and opening, then day 1 as it
// opens (rule 107). The client plays it in that order and holds day 1 behind it: the boss's close typed in full, the
// closing cutscene, the heal (the HP bar filling), the act card, the opening cutscene, then the office with day 1's leads.

import type { EndingPanel, Game, GameEvent, LogEntry, Observation, RunState } from "@yard/core";
import { panelsOf } from "@yard/core";

/**
 * A cutscene by the act it closes or opens: `1-closing`, `2-opening`, `2-closing`, `3-opening`; and the won run's
 * `ending` (R9; story v2 K7), played by the same player before the account.
 */
export type CutsceneId = `${number}-${"closing" | "opening"}` | "ending";

/** A cutscene as it plays: its pictures in order and the one on screen (`at`); `act` grades its art. */
export type Cutscene = { readonly id: CutsceneId; readonly act: number; readonly panels: readonly EndingPanel[]; readonly at: number };

/** The pictures of a scene as a profile keeps them: the same painting closes one act and ends the run with other words on it. */
export const scenePictures = (c: Cutscene): readonly string[] => c.panels.map((p) => `${c.id}/${p.panel}`);

/** A scene with a picture this profile has not seen, or null: seen once, it is the notebook's to play again (or Settings' PROLOGUE's). */
const fresh = (c: Cutscene | null, seen: ReadonlySet<string>): Cutscene | null => (c !== null && scenePictures(c).some((p) => !seen.has(p)) ? c : null);

/** A seam without the scenes this profile has seen: the close, the heal and the act's card are this run's own, and stay. */
export const withoutSeen = (plan: SeamPlan, seen: ReadonlySet<string>): SeamPlan => ({ ...plan, closing: fresh(plan.closing, seen), opening: fresh(plan.opening, seen) });

/** The seam's beats, in rule 186's order; the act's day 1 follows the last. */
export type SeamPhase = "close" | "closing" | "heal" | "act" | "opening";

/** What a seam plays, read from the step's events: each part null when it has nothing to show. */
export type SeamPlan = {
  /** The boss case's close scene, typed in full before the closing (the step's telling has one). */
  readonly close: boolean;
  readonly closing: Cutscene | null;
  /** The heal between acts as the HP bar shows it; null when nothing was missing. */
  readonly heal: { readonly from: number; readonly to: number; readonly max: number } | null;
  /** The next act's card: its number; null after the last act, whose closing is the ending. */
  readonly act: number | null;
  readonly opening: Cutscene | null;
  /** The run as the act ended, for his things over the heal (the next act's card comes after it): its day and his health, with what he took last. */
  readonly before: Observation | null;
};

export type Seam = { readonly plan: SeamPlan; readonly phase: SeamPhase };

/** What of a seam, or of a cutscene played by itself, stands over the page now (run/Seam.tsx `Beats`). `again`: the notebook plays it, over the page he is on. */
export type Beat =
  | { readonly at: "cutscene"; readonly scene: Cutscene; readonly again: boolean }
  | { readonly at: "heal"; readonly from: number; readonly to: number; readonly max: number; readonly over: Cutscene | null }
  | { readonly at: "act"; readonly act: number; /** What the act before gave back as it ended (`SeamPlan.heal`). */ readonly heal: SeamPlan["heal"] };

export function beatOf(seam: Seam | null, cutscene: Cutscene | null): Beat | null {
  if (cutscene !== null) return { at: "cutscene", scene: cutscene, again: seam === null && cutscene.id !== "ending" };
  if (seam?.phase === "heal" && seam.plan.heal !== null) return { at: "heal", ...seam.plan.heal, over: seam.plan.closing };
  return seam?.phase === "act" && seam.plan.act !== null ? { at: "act", act: seam.plan.act, heal: seam.plan.heal } : null;
}

const ORDER: readonly SeamPhase[] = ["close", "closing", "heal", "act", "opening"];

/** Whether a plan has a beat to show at `phase`. */
function shows(plan: SeamPlan, phase: SeamPhase): boolean {
  switch (phase) {
    case "close":
      return plan.close;
    case "closing":
      return plan.closing !== null && plan.closing.panels.length > 0;
    case "heal":
      return plan.heal !== null;
    case "opening":
      return plan.opening !== null && plan.opening.panels.length > 0;
    case "act":
      return plan.act !== null;
  }
}

/** The first beat of a seam that has one to show. */
export const firstPhase = (plan: SeamPlan): SeamPhase => ORDER.find((p) => shows(plan, p))!;

/** The beat after `phase` that has one to show, or null after the last: the act's day 1. */
export function nextPhase(plan: SeamPlan, phase: SeamPhase): SeamPhase | null {
  return ORDER.slice(ORDER.indexOf(phase) + 1).find((p) => shows(plan, p)) ?? null;
}

/** A step's events in log order, blocks opened. */
export function flatEvents(entries: readonly LogEntry[]): GameEvent[] {
  return entries.flatMap((x) => ("block" in x ? flatEvents(x.children) : [x]));
}

/**
 * The seam a step's events hold, or null for a step that ends no act. `before` is the run as the step found it (the
 * boss's reward), `after` the run it left.
 */
export function seamPlanOf(entries: readonly LogEntry[], close: boolean, before: Observation, after: Observation): SeamPlan | null {
  const es = flatEvents(entries);
  const ended = es.findIndex((e) => e.e === "actEnded");
  const started = es.findIndex((e) => e.e === "actStarted");
  if (ended < 0 || started < ended) return null;
  const end = es[ended] as Extract<GameEvent, { e: "actEnded" }>;
  const start = es[started] as Extract<GameEvent, { e: "actStarted" }>;
  const healed = es.slice(ended, started).find((e): e is Extract<GameEvent, { e: "hp" }> => e.e === "hp" && e.unit.unit === "player" && e.delta > 0);
  return {
    close,
    closing: { id: `${end.act}-closing`, act: end.act, panels: end.panels, at: 0 },
    heal: healed === undefined ? null : { from: healed.after - healed.delta, to: healed.after, max: after.run.maxHp },
    act: start.act,
    opening: { id: `${start.act}-opening`, act: start.act, panels: start.panels, at: 0 },
    // Regression (two new players, 2026-12-28): the stack on the act's last pages did not count the card just taken.
    before: { ...before, run: { ...before.run, deck: after.run.deck, relics: after.run.relics, gold: after.run.gold } },
  };
}

/**
 * The cutscenes a run has seen, in the order they played (rule 186): each act's closing once the next act has begun,
 * and each later act's opening. Their pictures are chosen by the run's flags now, as the notebook plays them again.
 */
export function scenesOf(game: Game, run: RunState): Cutscene[] {
  const acts = game.content.acts;
  const now = acts.findIndex((a) => a.act === run.act);
  const out: Cutscene[] = [];
  // Each seam crossed: the act's closing, then the next act's opening.
  acts.forEach((a, i) => {
    const next = acts[i + 1];
    if (i >= now || next === undefined) return;
    if (a.closing !== undefined) out.push({ id: `${a.act}-closing`, act: a.act, panels: panelsOf(game, run, a.closing), at: 0 });
    if (next.opening !== undefined) out.push({ id: `${next.act}-opening`, act: next.act, panels: panelsOf(game, run, next.opening), at: 0 });
  });
  return out.filter((c) => c.panels.length > 0);
}

/**
 * The won run's ending as a cutscene (R9; story v2 K7): the pictures the over screen names (`OverView.ending`), from
 * picture `at`; null for an observation that is no won ending, or `at` past its last picture (the account shows).
 */
export function endingScene(obs: Observation, at = 0): Cutscene | null {
  if (obs.screen.view !== "over" || obs.screen.result !== "won" || at >= obs.screen.ending.length) return null;
  return { id: "ending", act: obs.run.act, panels: obs.screen.ending, at };
}

/**
 * The seam after the last case, where whoever it was about has a last word: his close, then the ending. `before`: the run as it stood, for
 * his things beside it. Regression (a stranger, 28 December 2026): the ending began at once, and no page showed what Ashworth said or became.
 */
export const lastSeam = (before: Observation | null, after: Observation): SeamPlan => ({ close: true, closing: endingScene(after), heal: null, act: null, opening: null, before });

/** One of the cutscenes a run has seen, by id, from its first picture; null when the run has not seen it. */
export function sceneOf(game: Game, run: RunState, id: CutsceneId): Cutscene | null {
  return scenesOf(game, run).find((c) => c.id === id) ?? null;
}
