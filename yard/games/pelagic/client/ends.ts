// How a hunter goes once it is beaten, by its kind of body: a few ways, each the same in the picture (board/end.ts), in
// the time it takes (beats.tsx) and in its sound (audio/cues.ts).

import type { EndSound } from "../audio/cues.ts";
import type { SoundAsk, Weight } from "../../../packages/shell/src/game.ts";
import type { Goes } from "../skin/goes.ts";
import { goes } from "../skin/goes.ts";

/** The key of the hunt that the hunter with this key of the engine's is of. */
export const huntOf = (foe: string): string => foe.replace("hunter_", "").replaceAll("_", "-");
/** How it goes (skin/goes.ts). */
export const goesOf = (foe: string): Goes => goes(huntOf(foe));

/** What else a body does in its end: `high`, how many times its own height over the bed its middle lies; `n`, what its drawing then wears of what its rule counted (the seal's eyes shut and its balloon goes down, a full belly is empty); `lean`, how it has to turn to lie flat, or where it is many (`each`) every one of them. */
export const OWN_END: Readonly<Record<string, { readonly high?: number; readonly n?: number; readonly lean?: number; readonly each?: number }>> = {
  hunter_a1_long: { lean: -0.52 },
  hunter_a1_barracudinas: { each: Math.PI / 2 },
  hunter_boss_1: { lean: -0.08 },
  hunter_a2_giant: { lean: -0.7 },
  hunter_a2_seal: { n: 0, lean: 1.1 },
  hunter_a2_swallower: { n: -4 },
  hunter_a3_goosebeak: { n: 0 },
  hunter_a3_first_frozen: { lean: 0.95 },
  hunter_boss_2c: { lean: 0.5 },
  // It bends as it lies: with its middle in the bed it looked like two halves (the owner's Mac, 2026-12-28).
  hunter_boss_2d: { high: 0.36 },
  hunter_boss_3: { lean: 0.8 },
  hunter_boss_3b: { lean: 0.8 },
  hunter_boss_3c: { lean: 0.8 },
};

/** How much longer than an ordinary hunter's its end is. */
export const LONGER: Readonly<Record<Weight, number>> = { small: 1, medium: 1, heavy: 1.2, boss: 2 };
/** From its last blow till it lies still on the bed, ms at Normal. */
export const endMs = (weight: Weight): number => 1650 * LONGER[weight];
/**
 * How much of that is told as its fall. The shell turns the page 300 ms after what is told last, and it comes to rest in
 * those: a quarter of a second, with nothing moving, stood between its end and the page after it (filmed 2026-12-23).
 */
export const toldOf = (weight: Weight): number => 1 - 300 / endMs(weight);
/** Of its end: how long all stands still for the blow, and when it is on the bed. A boss lies there a while. */
const [ORDINARY, GREAT] = [{ holds: 0.1, lands: 0.76 }, { holds: 0.085, lands: 0.62 }];
export const partsOf = (weight: Weight): typeof ORDINARY => (weight === "boss" ? GREAT : ORDINARY);
/** Of the way down of one that ploughs the bed: when its head is in it. */
export const TOUCHES = 0.52;
/** Of the way down of one whose lamp goes out: when it catches once more, and how much light it gives then. After that it is out. */
export const CATCHES: readonly (readonly [at: number, lamp: number])[] = [[0, 1.3], [0.15, 0.8], [0.25, 0.45], [0.33, 0.6]];
export const OUT = 0.42;

/** Of Maren's own end: the same two, and all is still once she lies there, for as long as is left of it (the owner's list, 2026-12-23: "800 ms of stillness"). */
export const HERS = { holds: 0.07, lands: 0.6, still: 0.68 } as const;
/** The dark all goes into then: the water (board/skin-paint.ts `dim`), the hand's floor, and what the ending comes out of (turns.ts). */
export const DARK_WATER = "rgb(14 48 46)";
/** Whether she falls in the first lesson, where the water is drawn back at once (lesson/look.tsx): it takes half the time there. */
export const lesson = { on: false };
/** What is heard of it: the blow, and one long fall. The music ends with the blow (audio/play.ts `MUSIC_ENDS`). */
export const heardOfHers = (ms: number): readonly (SoundAsk & { readonly sound: EndSound })[] => [
  { sound: "end.blow", rate: 0.84, gain: 2, dip: 30 },
  { sound: "end.hers", after: ms * HERS.holds },
  { sound: "end.settles", rate: 0.8, after: ms * HERS.lands },
];

/** How Maren loses her arm as the one at the foot of Act 2 goes down, in seconds after the last blow at Normal: it has hold of it, and it is off. Mother Holdfast had hold of it before. */
export const TEARS = { shuts: 0.78, till: 1.36, held: { from: 0.34, till: 0.98 } } as const;
/** How a hunt is named at whose end she loses it: any of the four who may sit there. */
export const costsArm = (hunt: string): boolean => /^(?:hunter_)?boss[-_]2/.test(hunt);
/** What is heard of that, at Normal: what shuts on it, and the arm coming off (its own sound is 0.27 s in, `boss.jaws` in audio/patches.ts). */
export function heardOfArm(foe: string): readonly SoundAsk[] {
  if (!costsArm(foe)) return [];
  const held = foe === "hunter_boss_2b", off = 1000 * (held ? TEARS.held.till : TEARS.till);
  return [
    ...(held ? [] : [{ sound: "boss.jaws", after: 1000 * (TEARS.shuts - 0.27) }]),
    { sound: "works.snap", rate: 0.6, gain: 4, after: off },
    { sound: "maren.heavy", after: off + 40 },
  ];
}

/** Whether it comes down on the bed with all it weighs. */
export const hard = (goes: Goes): boolean => goes === "over" || goes === "folds" || goes === "ploughs" || goes === "dims";

/** What is heard of an end that lasts `ms`: the blow, the way it goes, and what it weighs. */
export function heardAs(goes: Goes, weight: Weight, ms: number): readonly (SoundAsk & { readonly sound: EndSound })[] {
  const great = weight === "boss" ? 2 : weight === "heavy" ? 1 : 0;
  const { holds, lands } = partsOf(weight);
  /** So much of the way down. */
  const down = (p: number): number => ms * (holds + (lands - holds) * p);
  return [
    { sound: "end.blow", rate: 1 - 0.07 * great, gain: 1.5 * great, dip: 12 },
    { sound: goes === "ploughs" ? "end.over" : `end.${goes}`, rate: 1 - 0.14 * great, after: down(0) },
    ...(goes === "dims" ? CATCHES.slice(1).map(([at, lamp]) => ({ sound: "end.catches", gain: 10 * (lamp - 0.8), after: down(at) }) as const) : []),
    ...(goes === "ploughs" ? [{ sound: "end.ploughs", rate: 1 - 0.1 * great, after: down(TOUCHES) } as const] : []),
    ...(goes === "up" ? [] : [{ sound: hard(goes) ? "end.lands" : "end.settles", rate: 1 - 0.1 * great, gain: 2 * great, after: down(goes === "ploughs" ? TOUCHES : 1) } as const]),
  ];
}
