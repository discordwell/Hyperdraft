// Every relic as a body, by its picture's name ("relic/moth_flint"): the lanterns a run begins with (../lanterns.ts), what a
// beacon gives (beacon.ts) and what lies on the shore (shore.ts, kept.ts). A new relic goes into one of those.

import type { Model } from "../foes/kit.ts";
import { assemble } from "../foes/kit.ts";
import { LANTERNS, lanternOf } from "../lanterns.ts";
import { beacon } from "./beacon.ts";
import { kept } from "./kept.ts";
import { shore } from "./shore.ts";
import type { Body } from "./stuff.ts";
import { FIRE } from "./stuff.ts";

const { sin, max } = Math;
const finds: Readonly<Record<string, Body>> = { ...beacon, ...shore, ...kept };
/** Those of them with a fire of their own. The rest only gleam. */
const BURNS = new Set(["dark", "candle", "grate", "glass", "wreck", "rope", "porch", "flame", "lens", "warmnest", "lamp", "doublewick", "reading", "fireflyjar"]);

export const bodyOf = (art: string): Body | null => lanternOf(art) ?? (art.startsWith("relic/moth_") ? finds[art.slice(11)] ?? null : null);
/** How much of a lantern's light it throws. */
export const shineOf = (art: string): number => (lanternOf(art) !== null ? 1 : BURNS.has(art.slice(11)) ? 0.75 : 0.32);
export const bodied: readonly string[] = [...Object.keys(LANTERNS), ...Object.keys(finds).map((id) => `moth_${id}`)];

export function makeBody(art: string): Model {
  const of = bodyOf(art)!;
  return assemble(art, 1, (kit) => {
    of.build(kit);
    kit.rest = { light: 1 };
    // Afloat: it rocks as the water does, a little turned so that its side is seen.
    kit.stance = ({ time, tell }) => {
      kit.body.rotation.set(0.1 + 0.02 * sin(time * 1.3), -0.34 + 0.05 * sin(time * 0.6), 0.03 * sin(time * 1.1));
      kit.lamps[FIRE] = max(0, tell("light")) * (1 + 0.035 * sin(time * 8.3) + 0.03 * sin(time * 13.1));
    };
  }, { inside: true });
}
