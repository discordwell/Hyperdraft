// What closes a won fight: the tune's way to the door (tune.ts `door`), a key to each half beat of what was playing, and then home, his hand as
// his end comes to the floor and hers as hers does. It is not the end in which the piano is put down for good (E, D and C): that one is
// heard once, by whoever has won the house. Every key is a sound of its own, so that they keep to the picture at every speed.

import type { AudioSound, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { HERS_LATER, setsDown } from "../../fight/times.ts";
import type { Ev } from "../../fight/beam.ts";
import { Piano, type Stroke } from "./piano.ts";
import { SCORES, timeOf } from "./states.ts";

type Struck = Omit<Stroke, "at">;
const all = (keys: string, held: number, hard: number): Struck[] => keys.split(" ").map((key) => ({ key, held, hard }));
/** What is struck on each half beat, his first; the last two are the ends of the piano. */
const HALVES: readonly (readonly Struck[])[] = [
  [...all("G2", 0.7, 0.42), ...all("C4 E4", 0.4, 0.26), ...all("G5", 0.42, 0.52)],
  all("E5", 0.3, 0.46),
  [...all("G2", 0.7, 0.42), ...all("F3 B3", 0.6, 0.28), ...all("A4", 0.42, 0.52)],
  all("B4", 0.34, 0.54),
];
const LANDS = { his: all("C2 C3 G3", 2.1, 0.5), hers: all("E4 G4 C5", 2, 0.6) } as const;

const sound = (keys: readonly Struck[], ms: number, level: number, seed: number): AudioSound => ({
  bus: "effects", variants: 1, ms, level,
  draw: (ctx) => new Piano(ctx, { seed, gain: 0, under: 5200, room: { seconds: 1.1, dark: 2600, wet: -8 } }).strike(keys.map((k) => ({ ...k, at: 0.002 }))),
});
export const CLOSING: Readonly<Record<string, AudioSound>> = {
  ...Object.fromEntries(HALVES.map((keys, i) => [`door.${i}`, sound(keys, 1300, -5, 1801 + i)])),
  "lands.his": sound(LANDS.his, 3000, -5, 1811), "lands.hers": sound(LANDS.hers, 3000, -2, 1812),
};

/** The phrase, for the moment in which the last of them goes: as quick as what was playing, and over as the piano stands. `lift`: in the lift, whose music is quicker. */
export function closes(ev: Ev, lift: boolean): SoundAsk[] {
  const sets = setsDown(ev), s = lift ? SCORES.hums : SCORES.his, beats = HALVES.length / 2;
  if (sets === null) return [];
  return [
    ...HALVES.map((_, i): SoundAsk => ({ sound: `door.${i}`, after: Math.round(sets.to - 1000 * (timeOf(s, beats) - timeOf(s, i / 2))) })),
    { sound: "lands.his", after: sets.to }, { sound: "lands.hers", after: sets.to + HERS_LATER },
  ];
}
/** With no motion all of a moment is heard at once: then only what it comes to. */
export const isOnTheWay = (sound: string): boolean => sound.startsWith("door.");
