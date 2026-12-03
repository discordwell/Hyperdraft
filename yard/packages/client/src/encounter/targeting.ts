// Targeting (SPEC §6.1, §6.2, §6.4): what PLAY does for a selected card, the
// HP cut a play would make on each target, and the energy, Drunk and spend
// limit a play would leave, all read from a sampled step of the core.

import type { Session } from "../shared/session/session.ts";
import { eventsOf } from "../shared/preview/preview.ts";
import type { PlayOption } from "./model.ts";

export type PlayControl =
  | { readonly kind: "none" }
  | { readonly kind: "play"; readonly key: string }
  | { readonly kind: "playOn"; readonly key: string; readonly target: number }
  | { readonly kind: "aim"; readonly options: readonly PlayOption[] };

/** PLAY for a card with no target, PLAY ON one legal target, AIM for two or more (SPEC §1 #6). */
export function playControl(options: readonly PlayOption[]): PlayControl {
  if (options.length === 0) return { kind: "none" };
  if (options.length === 1) {
    const o = options[0]!;
    return o.target === null ? { kind: "play", key: o.key } : { kind: "playOn", key: o.key, target: o.target };
  }
  return { kind: "aim", options };
}

/** Each enemy's HP after the play, from the preview's kept events. */
export function hpCuts(session: Session | null, options: readonly PlayOption[]): Map<number, number> {
  const out = new Map<number, number>();
  if (session === null) return out;
  for (const o of options) {
    if (o.target === null) continue;
    const p = session.previewPlay(o.key);
    if (p === null) continue;
    for (const { e } of eventsOf(p.events)) if (e.e === "hp" && e.unit.unit === "enemy" && e.unit.uid === o.target) out.set(o.target, e.after);
  }
  return out;
}

/**
 * What a play leaves for the turn: energy, Drunk and the spend limit. Read
 * from the sampled step's events before its first reveal, so a Drink that
 * also draws still warns when its Drink comes before the draw; `then` names
 * what the preview stopped at.
 */
export type PlayAfter = { readonly energy: number; readonly drunk: number; readonly spendLimit: number; readonly then: string | null };

export function playAfter(session: Session | null, key: string | null): PlayAfter | null {
  if (session === null || key === null) return null;
  const obs = session.obs();
  if (obs.screen.view !== "encounter") return null;
  const p = session.previewPlay(key);
  if (p === null) return null;
  if (p.obs !== null && p.obs.screen.view === "encounter") {
    const e = p.obs.screen;
    return { energy: e.energy, drunk: e.drunk, spendLimit: e.spendLimit, then: null };
  }
  let { energy, drunk, spendLimit } = obs.screen;
  for (const { e } of eventsOf(p.events)) {
    if (e.e === "energy") energy = e.after;
    else if (e.e === "drunk") drunk = e.after;
    else if (e.e === "spendLimit") spendLimit += e.delta;
  }
  return { energy, drunk, spendLimit, then: p.cut === "draw" ? "then draws" : p.cut === "scry" ? "then scries" : p.cut === null ? null : "then more" };
}
