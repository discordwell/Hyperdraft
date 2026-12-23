// How a hunter goes once it is beaten, by its kind of body: a few ways, each the same in the picture (board/end.ts), in
// the time it takes (beats.tsx) and in its sound (audio/cues.ts).

import type { EndSound } from "../audio/cues.ts";
import type { SoundAsk, Weight } from "../../../packages/shell/src/game.ts";

/**
 * `over`: a fish turns belly up and goes down like a weight. `slack`: a squid or a jelly blanches, lets go of its ink and
 * drifts down with its arms hanging. `apart`: what is many comes apart, one after another. `folds`: what has a shell
 * draws in its legs, drops, and rocks on its back. `sleeps`: what breathes lets its breath go, shuts its eyes and lies
 * down. `up`: birds do not sink.
 */
export type Goes = "over" | "slack" | "apart" | "folds" | "sleeps" | "up";

/** Each hunter by its key; one that is not named goes as a fish does. */
const GOES: Readonly<Record<string, Goes>> = {
  hunter_a1_first_stragglers: "slack", hunter_a1_first_threads: "slack", hunter_a1_biggest: "slack", hunter_a1_long: "apart", hunter_a1_barracudinas: "apart", hunter_a1_gannets: "up", hunter_a1_humpback: "sleeps",
  hunter_a2_first_cold: "slack", hunter_a2_giant: "slack", hunter_a2_seal: "sleeps", hunter_a2_phronima: "folds",
  hunter_a3_first_frozen: "slack", hunter_a3_phantom: "slack", hunter_a3_first_slime: "apart", hunter_a3_rattails: "apart", hunter_a3_brisinga: "apart", hunter_a3_first_shells: "folds", hunter_a3_spider: "folds", hunter_a3_wavers: "folds", hunter_a3_carrier: "folds", hunter_a3_goosebeak: "sleeps",
  hunter_boss_2b: "slack", hunter_boss_3: "slack",
};
export const goesOf = (foe: string): Goes => GOES[foe] ?? "over";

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
