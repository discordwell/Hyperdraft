// What the last field's page (ended.tsx), its scene (scene.tsx `fieldScene`) and the stage's own drawing of it (rail/field.ts)
// all know: where its painting lies, who comes down off her train into the grass and how, and whether the stage has it up.

import type { Rect } from "../../../packages/shell/src/game.ts";
import { MEN } from "./ends.ts";
import type { InGrass } from "./ends.ts";

/** What the scene says of it, in JSON (scene.tsx `Running.field`): where its painting lies, who comes down where, and how fast all of it goes against Normal, 0 for at once. */
export type FieldSeen = { readonly at: Rect; readonly herd: readonly InGrass[]; readonly speed: number };

/** Its painting, by its place in the art table. */
export const FIELD = "panel/last_field";
/** How long she rolls in, how long one is on the way down, and how long after the one before; ms at Normal. */
export const ROLLS = { ms: 1500, down: 430, apart: 85 } as const;
/** How high one goes up on the way, as a share of how tall she is there. */
const HOP = 0.3;
/** How much one gives as she lands, and for how long. */
const GIVES = { by: 0.07, ms: 170 } as const;

const smooth = (u: number): number => u * u * (3 - 2 * u);
const clamp = (u: number): number => Math.max(0, Math.min(1, u));

/** Where one is `ms` after her turn to come down, of `long` on the way: her feet, how tall, and how much she gives as she lands. */
function downAt(g: InGrass, ms: number, long: number): { readonly x: number; readonly y: number; readonly h: number; readonly gives: number } {
  const { from } = g;
  const u = long === 0 ? 1 : clamp(ms / long);
  const e = smooth(u);
  const h = from.h + (g.h - from.h) * e;
  const after = ms - long;
  return { x: from.x + (g.x - from.x) * (0.35 * u + 0.65 * e), y: from.feet + (g.feet - from.feet) * u ** 1.6 - 4 * HOP * h * u * (1 - u), h, gives: long === 0 || after <= 0 || after >= GIVES.ms ? 0 : GIVES.by * Math.sin((after / GIVES.ms) * Math.PI) };
}

/** How far the vehicle she rides on stands off its place in the last field, px: 0 for the engine and its tender, a carriage's number. */
export type VehicleOff = (vehicle: number) => { readonly dx: number; readonly dy: number };

/**
 * Where one of the herd stands `since` ms after the train stopped, or null while it rolls; `i`: her place in the row of
 * those who come down. Until her turn she goes with what she stands on. `speed`: 0 where she stood there all along.
 */
export function herdAt(g: InGrass, i: number, since: number | null, speed: number, off: VehicleOff): ReturnType<typeof downAt> & { readonly rides: boolean } {
  const ms = speed === 0 ? Number.POSITIVE_INFINITY : since === null ? -1 : since - i * ROLLS.apart * speed;
  const { dx, dy } = off(typeof g.from.on === "number" ? g.from.on : 0);
  return { ...downAt({ ...g, from: { ...g.from, x: g.from.x + dx, feet: g.from.feet + dy } }, ms, ROLLS.down * speed), rides: ms <= 0 };
}

/** Whether the stage has drawn a page of this game yet: from then on her train is seen to roll in, where nothing was seen before it stands there. */
let drawn = false;
export const stageDrew = (): void => void (drawn = true);
export const hasDrawn = (): boolean => drawn;

/** Who stands in it, by their pictures: those who are there after every run, a cow of the herd wherever nobody rode, and whoever did. */
export const fieldArts = (aboard: readonly { readonly key: string }[]): readonly string[] => ["daisy", "ox", "bright", "stoker", "herd", ...MEN.map((m) => m.art), ...aboard.map((a) => a.key)];

/** The stage's loading of it (rail/field.ts), and the page's asking for it while the story's last pictures still lie over the page: so she comes in as they go. */
let loads: ((arts: readonly string[]) => void) | null = null;
export const fieldLoads = (by: typeof loads): void => void (loads = by);
export const fieldSoon = (arts: readonly string[]): void => loads?.(arts);

/** Whether the stage has the field up, told to the page, whose own painting of it lies over the stage until then; and whether her train rolls into it, or stood there. */
type Up = "no" | "stood" | "rolls";
let up: Up = "no";
const heard = new Set<() => void>();
export const fieldUp = {
  get: (): Up => up,
  subscribe: (l: () => void): (() => void) => {
    heard.add(l);
    return () => void heard.delete(l);
  },
  tell(to: Up): void {
    if (up === to) return;
    up = to;
    for (const l of heard) l();
  },
};
