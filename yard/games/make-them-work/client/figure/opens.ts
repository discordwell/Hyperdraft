// Who stands in the painting an act begins with (index.tsx `Opens`): he, as he is that day and as small as the city makes him,
// and on the first morning Bryce, who goes up and down his lawn. All places are dots of the painting.

import { person } from "./drawn/index.js";
import { G } from "./cities.ts";
import { sheet } from "./pen.ts";
import type { Today } from "./places.ts";

export const OPENS_SIZE = { w: 640, h: 360 } as const;
type Stand = { /** Where his feet are. */ readonly x: number; readonly y: number; readonly zoom: number; /** Seen from behind: 180. */ readonly yaw: number; /** So small that his sign would hide him: he has put it down. */ readonly small?: true };
const HE: Readonly<Record<string, Stand>> = {
  1: { x: 152, y: 234, zoom: 1, yaw: 0 }, 2: { x: 214, y: 244, zoom: 0.72, yaw: 158 }, 3: { x: 236, y: 246, zoom: 0.42, yaw: 165, small: true },
  newyork: { x: 318, y: 258, zoom: 0.27, yaw: 172, small: true }, sanfrancisco: { x: 318, y: 258, zoom: 0.27, yaw: 172, small: true },
};
/** Bryce's lawn: from where to where he mows, and how long he takes for it, there and back. */
const MOWS = { from: 380, to: 560, y: 240, zoom: 0.96, seconds: 14 } as const;

/** `alone`: there is no painting under them, only a grey ground. */
export function paintOpens(canvas: HTMLCanvasElement, t: number, w: number, h: number, act: number, city: string, him: Today, alone: boolean): void {
  const p = sheet(canvas, w, h, OPENS_SIZE), at = HE[city] ?? HE[act] ?? HE[1]!;
  p.to.clearRect(0, 0, w, h);
  if (alone) (p.rect(-1000, -1000, 3000, 3000, act === 1 ? G.sky : G.dark), p.rect(-1000, at.y - 6, 3000, 2000, G.walk2));
  if (act === 1) {
    const along = ((t + 3) % MOWS.seconds) / MOWS.seconds, back = along > 0.5, x = MOWS.from + (MOWS.to - MOWS.from) * (back ? 2 - 2 * along : 2 * along);
    p.put(person("rival", { pose: "mow", seed: 0, t, zoom: MOWS.zoom, yaw: back ? -75 : 0 }), x, MOWS.y);
  }
  p.put(person("doug", { day: him.far, gear: him.gear, lanyards: him.lanyards, slippers: him.slippers, grey: 1, pose: "idle", t, zoom: at.zoom, yaw: at.yaw, ...(at.small === true ? { sign: false } : {}) }), at.x, at.y);
}
