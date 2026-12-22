import type { AudioSound, GameAudio } from "../../../../packages/shell/src/game.ts";
import type { Stage } from "./band.ts";
import { BED_RATE, stops } from "./band.ts";
import * as B from "./beds.ts";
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
const BEDS = {
  title: { secs: B.TITLE_SECS, play: B.title },
  map: { secs: B.MAP_SECS, play: B.map },
  streets: { secs: B.STREETS_SECS, play: (on: Stage) => B.streets(on, false) },
  "streets.boss": { secs: B.STREETS_SECS, play: (on: Stage) => B.streets(on, true) },
  freeway: { secs: B.FREEWAY_SECS, play: (on: Stage) => B.freeway(on, false) },
  "freeway.boss": { secs: B.FREEWAY_SECS, play: (on: Stage) => B.freeway(on, true) },
  coast: { secs: B.COAST_SECS, play: (on: Stage) => B.coast(on, false) },
  "coast.boss": { secs: B.COAST_SECS, play: (on: Stage) => B.coast(on, true) },
  "gas.1": { secs: B.gasSecs(1), play: (on: Stage) => B.gas(on, 1) },
  "gas.2": { secs: B.gasSecs(2), play: (on: Stage) => B.gas(on, 2) },
  "gas.3": { secs: B.gasSecs(3), play: (on: Stage) => B.gas(on, 3) },
} as const satisfies Record<string, { readonly secs: number; play(on: Stage): void }>;
export type Bed = keyof typeof BEDS;

/** What each bed's end is played for before its beginning, in seconds: as long as the longest note and its room. */
const LEAD = 5;
/** Beds worked out and kept, the newest last: going back to the map is not a wait. */
const kept = new Map<Bed, Promise<AudioBuffer>>();
const KEEP = 4;

/** A bed worked out once, at half the shell's rate, with its end already in its beginning. */
function made(id: Bed): Promise<AudioBuffer> {
  const had = kept.get(id);
  const now = had ?? (async () => {
    const { secs, play } = BEDS[id];
    const ctx = new OfflineAudioContext(2, Math.round((secs + LEAD) * BED_RATE), BED_RATE);
    play({ ctx, lead: LEAD });
    return ctx.startRendering();
  })();
  kept.delete(id);
  kept.set(id, now);
  for (const old of kept.keys()) if (kept.size > KEEP) kept.delete(old);
  return now;
}

function drawBed(id: Bed, ctx: BaseAudioContext): void {
  if (!stops(ctx)) return BEDS[id].play({ ctx, lead: 0 });
  void ctx.suspend(0).then(async () => {
    const s = ctx.createBufferSource();
    s.buffer = await made(id);
    s.connect(ctx.destination);
    s.start(0, LEAD);
    void ctx.resume();
  });
}
const beds = Object.fromEntries((Object.keys(BEDS) as Bed[]).map((id) => [id, { seconds: BEDS[id].secs, draw: (ctx: BaseAudioContext) => drawBed(id, ctx) }])) as Record<Bed, { readonly seconds: number; draw(ctx: BaseAudioContext): void }>;

export const SOUND: GameAudio = { sounds, beds, bed: () => null };
