// Targeting (SPEC §6.1, §6.2): what PLAY does for a selected card, and the HP
// cut a play would make on each target, read from a sampled step.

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
