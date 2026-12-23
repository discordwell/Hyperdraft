// How a hunter goes once it is beaten, by its kind of body: a few ways, each the same in the picture (board/end.ts), in
// the time it takes (beats.tsx) and in its sound (audio/cues.ts).

import type { EndSound } from "../audio/cues.ts";
import type { SoundAsk, Weight } from "../../../packages/shell/src/game.ts";
import type { Goes } from "../skin/goes.ts";
import { goes } from "../skin/goes.ts";

/** How the hunter with this key of the engine's goes (skin/goes.ts, by the key of its hunt). */
export const goesOf = (foe: string): Goes => goes(foe.replace("hunter_", "").replaceAll("_", "-"));

/** What else a body does in its end: `n`, what its drawing then wears of what its rule counted (the seal's eyes shut and its balloon goes down, a full belly is empty); `lean`, how it has to turn to lie flat. */
export const OWN_END: Readonly<Record<string, { readonly n?: number; readonly lean?: number }>> = {
  hunter_a1_long: { lean: -0.52 },
  hunter_a2_seal: { n: 0, lean: 1.1 },
  hunter_a2_swallower: { n: -4 },
  hunter_a3_goosebeak: { n: 0 },
};

/** How much longer than an ordinary hunter's its end is. */
export const LONGER: Readonly<Record<Weight, number>> = { small: 1, medium: 1, heavy: 1.2, boss: 1.7 };
/** Of its end: how long all stands still for the blow, and when it is on the bed. */
export const HOLDS = 0.08;
export const LANDS = 0.76;

/** What is heard of an end that lasts `ms`: the blow, the way it goes, and what it weighs. */
export function heardAs(goes: Goes, weight: Weight, ms: number): readonly (SoundAsk & { readonly sound: EndSound })[] {
  const great = weight === "boss" ? 2 : weight === "heavy" ? 1 : 0;
  return [
    { sound: "end.blow", rate: 1 - 0.07 * great, gain: 1.5 * great, dip: 12 },
    { sound: `end.${goes}`, rate: 1 - 0.14 * great, after: ms * HOLDS },
    ...(goes === "up" ? [] : [{ sound: goes === "over" || goes === "folds" ? "end.lands" : "end.settles", rate: 1 - 0.1 * great, gain: 2 * great, after: ms * LANDS } as const]),
  ];
}
