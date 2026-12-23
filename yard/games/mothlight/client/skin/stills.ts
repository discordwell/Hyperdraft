// The pictures a run opens on and the game's cover, taken over the same sea its fights are fought on. `node
// export-panels.mjs` draws them to client/pictures/ and cover.webp, which is what is shown; draw them again when the
// night or its figures change.

import * as THREE from "three";
import { mover } from "../../../../packages/shell/src/cinema/scene.tsx";
import { makeFray } from "./fray.ts";
import { beaconAt } from "./light.ts";
import type { Lights, Stand } from "./show.ts";
import { WARM, makeShow } from "./show.ts";
import type { Pen } from "./pen.ts";
import { makePip } from "./pip.ts";
import { tint } from "./pen.ts";

const stand = (id: string, art: string, x: number, y: number, size: number, more: Partial<Stand> = {}): Stand => ({ id, art, x, y, size, sx: 1, sy: 1, turn: 0, attack: 0, hit: 0, alpha: 1, act: null, away: 0, sunk: 0, ...more });
const LIGHTS: Lights = { time: 4, flame: 0, caught: 0, catching: -1, alive: 1, afloat: 0, newest: 1, given: -1, waiting: 0, cover: 0, near: 1, beacon: beaconAt(0), dark: 0 };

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

type Still = { readonly act: number; readonly beacons: number; readonly ground: number; readonly stands: readonly Stand[]; readonly lights: Partial<Lights>; readonly over?: (pen: Pen) => void; readonly strikes?: boolean };

const STILLS: Readonly<Record<string, Still>> = {
  // Every beacon dark, and a ferry out there.
  harbour: {
    act: 1, beacons: 0, ground: -1.12, lights: { flame: 3 },
    stands: [stand("hero", "hero", -2.55, 0.22, 2.5)], over: (pen) => ferry(pen, -0.66, 0.31, 0.26),
  },
  // The title's own water, before Pip has come to it: as high as the window, and wider than most (skin/harbour.ts). Its ground is what theatre.tsx makes of where Pip's feet are there (water.ts).
  sea: { act: 1, beacons: 0, ground: -1.59, lights: { flame: 5 }, stands: [] },
  // A keeper before its dark beacon, First Light on it, and the last one lit behind.
  choir: {
    act: 2, beacons: 1, ground: -1.12, lights: { flame: 6 }, strikes: true,
    stands: [stand("hero", "hero", -2.75, 0, 2.1, { attack: 0.45 }), stand("foe", "enemy/moth_2_boss", 1.95, 0.36, 2.8)],
  },
  // The wick caught, and the lights of the fights it was carried through.
  sound: {
    act: 3, beacons: 2, ground: -1.12, lights: { flame: 9, caught: 1, afloat: 6, cover: 1 },
    stands: [stand("hero", "hero", -1.75, 0.22, 2.5)],
  },
  // What the whole run is for: a beacon lit, and its beam over the water.
  cover: {
    act: 1, beacons: 0, ground: -1.35, lights: { flame: 7, afloat: 4, beacon: { lamp: 1, beam: 1, fog: 0.35, turn: -1.12, windows: 1 } },
    stands: [stand("hero", "hero", 2, -0.05, 2.7)],
  },
};
export const stills = [...Object.keys(STILLS), "pip"];

/** Pip alone, on nothing, for the pages that are not the sea: lit by the moon behind and the lantern. */
function drawPip(canvas: HTMLCanvasElement) {
  const { clientWidth: w, clientHeight: h } = canvas, scene = new THREE.Scene(), high = 0.62, wide = (high * w) / h;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h, false);
  const camera = new THREE.OrthographicCamera(-wide, wide, high, -high, 0.01, 50);
  camera.position.z = 10;
  const pip = makePip(), moves = mover(pip), lamp = new THREE.Vector3();
  scene.add(moves.bob);
  pip.light(1);
  moves.animate(4, 0, 0, null, 0);
  scene.updateMatrixWorld(true);
  pip.lamp.getWorldPosition(lamp);
  const moon = new THREE.DirectionalLight("#bcd6ff", 3.4), lantern = new THREE.PointLight("#ffb75a", 5, 3, 0.5);
  moon.position.set(-1.6, 5, -5);
  lantern.position.set(lamp.x, lamp.y + 0.05, 0.6);
  scene.add(moon, new THREE.HemisphereLight("#9fc4ff", "#1c2a4c", 0.8), lantern);
  renderer.render(scene, camera);
  const flat = document.createElement("canvas"), pen = flat.getContext("2d")!;
  [flat.width, flat.height] = [w, h];
  const x = (w * (1 + lamp.x / wide)) / 2, y = (h * (1 - lamp.y / high)) / 2, halo = pen.createRadialGradient(x, y, 0, x, y, h * 0.24);
  halo.addColorStop(0, "rgb(255 190 96 / 0.55)");
  halo.addColorStop(0.4, "rgb(255 150 50 / 0.15)");
  halo.addColorStop(1, "rgb(255 130 40 / 0)");
  pen.fillStyle = halo;
  pen.fillRect(0, 0, w, h);
  pen.drawImage(canvas, 0, 0);
  pen.globalCompositeOperation = "lighter";
  pen.globalAlpha = 0.5;
  pen.fillRect(0, 0, w, h);
  return flat.toDataURL("image/webp", 0.86);
}

/** The paintings of the road, and those who stand in them: figures.ts draws each. */
export { castIn, fileOf } from "../road/skin/pictures/cast.ts";
export { paintings, picture } from "../road/skin/pictures/index.ts";
export { drawFigure } from "./figures.ts";

export function drawStill(id: string, canvas: HTMLCanvasElement) {
  if (id === "pip") return drawPip(canvas);
  const s = STILLS[id]!, show = makeShow(canvas, s.act, s.beacons), fray = makeFray();
  show.size(1, "desk");
  const once = () => show.draw(s.stands, s.ground, { ...LIGHTS, ...s.lights }, (pen, spots, sky) => { s.over?.(pen); fray.draw(235, pen, spots, sky); });
  if (s.strikes) {
    fray.cue([{ beat: "pose", who: "hero", pose: "moth_beam", as: "play" }, { beat: "attack", who: "hero", at: ["foe"], hits: 1, swing: "shot", weight: "medium" }], 0, 170, false);
    fray.cue([{ beat: "hit", who: "foe", amount: 24, blocked: false, by: null }], 170, 220, false);
  }
  once();
  return canvas.toDataURL("image/webp", 0.82);
}
