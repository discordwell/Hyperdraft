// Who stands in the painting an act begins with (index.tsx `Opens`): he, as he is that day and as small as the city makes him,
// and on the first morning Bryce, who goes up and down his lawn. All places are dots of the painting.

import { person } from "./drawn/index.js";
import { G } from "./cities.ts";
import { sheet } from "./pen.ts";
import type { Today } from "./places.ts";

export const OPENS_SIZE = { w: 512, h: 288 } as const;
const LINE = "#241f2a";
type Stand = { /** Where his feet are. */ readonly x: number; readonly y: number; readonly zoom: number; /** Seen from behind: 180. */ readonly yaw: number; /** So small that his sign would hide him: he has put it down. */ readonly small?: true };
const HE: Readonly<Record<string, Stand>> = {
  1: { x: 111, y: 181, zoom: 0.64, yaw: 0 }, 2: { x: 128, y: 264, zoom: 0.52, yaw: 158 }, 3: { x: 184, y: 217, zoom: 0.34, yaw: 168, small: true },
  newyork: { x: 250, y: 262, zoom: 0.28, yaw: 174, small: true }, sanfrancisco: { x: 238, y: 274, zoom: 0.24, yaw: 174, small: true },
  openrange: { x: 192, y: 268, zoom: 0.28, yaw: 174, small: true }, careful: { x: 113, y: 269, zoom: 0.29, yaw: 174, small: true },
  grandtotal: { x: 113, y: 270, zoom: 0.18, yaw: 174, small: true },
};
/** Bryce's lawn: from where to where he mows, and how long he takes for it, there and back. */
const MOWS = { from: 292, to: 404, y: 198, zoom: 0.7, seconds: 12 } as const;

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
  // The list from his fridge is in his other hand.
  if (act === 1) (p.box(at.x - 14, at.y - 26, 7, 9, "#ead798", LINE), [2, 4, 6].forEach((y, i) => p.rect(at.x - 13, at.y - 26 + y, 5 - i, 1, "#8a7a4c")));
}
