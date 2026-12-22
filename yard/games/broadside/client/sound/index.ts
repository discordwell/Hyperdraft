import type { AudioSound, GameAudio } from "../../../../packages/shell/src/game.ts";
import type { Driver, Size } from "./horns.ts";
import { DRIVERS, HONK_MS, JAM_MS, driver, honk, jam } from "./horns.ts";
import { seedOf } from "./kit.ts";
import type { Drawn } from "./road.ts";
import { ROAD, road } from "./road.ts";

const sounds: Record<string, AudioSound> = {};
for (const size of [1, 2, 3, 4, 5] as Size[])
  for (const both of [false, true]) {
    const id = `honk.${size}${both ? ".both" : ""}`;
    sounds[id] = { bus: "effects", variants: 3, ms: HONK_MS[size] + (both ? 200 : 0), level: [0, -11, -7, -4, -1.5, 0][size]!, draw: (ctx, take) => honk(ctx, seedOf(id) + take * 7919, take, size, both) };
  }
for (const who of Object.keys(DRIVERS) as Driver[]) {
  const id = `honk.${who}`;
  sounds[id] = { bus: "effects", variants: 3, ms: DRIVERS[who].ms, level: DRIVERS[who].level, draw: (ctx, take) => driver(ctx, seedOf(id) + take * 7919, who) };
}
sounds["honk.everybody"] = { bus: "effects", variants: 1, ms: JAM_MS, level: 0, draw: (ctx, take) => jam(ctx, 41 + take) };
for (const [id, d] of Object.entries(ROAD) as [keyof typeof ROAD, Drawn][]) sounds[id] = { bus: d.bus, variants: d.takes, ms: d.ms, level: d.level, draw: (ctx, take) => road(ctx, id, seedOf(id) + take * 7919, take) };
export const MIXED = { busPeak: { effects: -6, ui: -12 }, momentaryUnderPeak: 9 };
export const SOUND: GameAudio = { sounds, beds: {}, bed: () => null };
