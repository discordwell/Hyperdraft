// The pictures a run opens on and the game's cover, taken over the same sea its fights are fought on. `node
// export-panels.mjs` draws them to client/pictures/ and cover.webp, which is what is shown; draw them again when the
// night or its figures change.

import { makeFray } from "./fray.ts";
import type { Lights, Stand } from "./show.ts";
import { WARM, makeShow } from "./show.ts";
import type { Pen } from "./pen.ts";
import { tint } from "./pen.ts";

const stand = (id: string, art: string, x: number, y: number, size: number, more: Partial<Stand> = {}): Stand => ({ id, art, x, y, size, sx: 1, sy: 1, turn: 0, attack: 0, hit: 0, alpha: 1, act: null, away: 0, sunk: 0, ...more });
const LIGHTS: Lights = { time: 4, flame: 0, caught: 0, catching: -1, alive: 1, afloat: 0, newest: 1, waiting: 0, cover: 0, beacon: { lamp: 0, beam: 0, fog: 1, turn: 0 }, dark: 0 };

const HULL = tint("#0a1a2a");
/** The night ferry, a long way out with only its own few windows to see by. */
function ferry(pen: Pen, x: number, y: number, k: number) {
  const slab = (x0: number, x1: number, h: number, wide: number) => pen.band([0, 0.34, 0.67, 1].map((u) => [x + (x0 + (x1 - x0) * u) * k, y + h * k] as const), () => wide * k, HULL, () => 1, "solid", 0, -2.2);
  slab(-1.2, 1.3, 0.1, 0.2);
  slab(-0.8, 0.6, 0.38, 0.17);
  slab(-0.05, 0.1, 0.72, 0.24);
  for (let i = 0; i < 4; i++) {
    const wx = x + (-0.55 + i * 0.3) * k;
    pen.put("dot", wx, y + 0.38 * k, 0.34 * k, 0.34 * k, 0, WARM, 1, 1, 0, -2.1);
    pen.put("dot", wx, y - 0.45 * k, 0.12 * k, 1 * k, 0, WARM, 0.35, 1, 0, -2.1);
  }
}

type Still = { readonly act: number; readonly beacons: number; readonly unlit?: number; readonly ground: number; readonly stands: readonly Stand[]; readonly lights: Partial<Lights>; readonly over?: (pen: Pen) => void; readonly strikes?: boolean };

const STILLS: Readonly<Record<string, Still>> = {
  // Every beacon dark, and a ferry out there.
  harbour: {
    act: 1, beacons: 0, unlit: 2, ground: -1.55, lights: { flame: 3 },
    stands: [stand("hero", "hero", -2.75, -0.12, 2.7)], over: (pen) => ferry(pen, -0.66, 0.31, 0.26),
  },
  // A keeper before its dark beacon, First Light on it, and the last one lit behind.
  choir: {
    act: 2, beacons: 1, ground: -1.5, lights: { flame: 6 }, strikes: true,
    stands: [stand("hero", "hero", -2.75, -0.35, 2.1, { attack: 0.45 }), stand("foe", "enemy/moth_2_boss", 1.95, 0.1, 3, { hit: 0 })],
  },
  // The wick caught, and the lights of the fights it was carried through.
  sound: {
    act: 3, beacons: 2, ground: -1.55, lights: { flame: 9, caught: 1, afloat: 6, cover: 1 },
    stands: [stand("hero", "hero", -0.95, -0.1, 2.7)],
  },
  // What the whole run is for: a beacon lit, and its beam over the water.
  cover: {
    act: 1, beacons: 0, ground: -1.35, lights: { flame: 7, afloat: 4, beacon: { lamp: 1, beam: 1, fog: 0.35, turn: -1.12 } },
    stands: [stand("hero", "hero", 2, -0.05, 2.7)],
  },
};
export const stills = Object.keys(STILLS);

export function drawStill(id: string, canvas: HTMLCanvasElement) {
  const s = STILLS[id]!, show = makeShow(canvas, s.act, s.beacons, s.unlit), fray = makeFray();
  show.size(1, "desk");
  const once = () => show.draw(s.stands, s.ground, { ...LIGHTS, ...s.lights }, (pen, spots, sky) => { s.over?.(pen); fray.draw(235, pen, spots, sky); });
  if (s.strikes) {
    fray.cue([{ beat: "pose", who: "hero", pose: "moth_beam", as: "play" }, { beat: "attack", who: "hero", at: ["foe"], hits: 1, swing: "shot", weight: "medium" }], 0, 170, false);
    fray.cue([{ beat: "hit", who: "foe", amount: 24, blocked: false, by: null }], 170, 220, false);
  }
  once();
  return canvas.toDataURL("image/webp", 0.82);
}
