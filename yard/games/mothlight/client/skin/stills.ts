// The pictures a run opens on and the game's cover, taken over the same sea its fights are fought on. `node
// export-panels.mjs` draws them to client/pictures/ and cover.webp, which is what is shown; draw them again when the
// night or its figures change.

import * as THREE from "three";
import { mover } from "../../../../packages/shell/src/cinema/scene.tsx";
import { drawAloft } from "./aloft.ts";
import { makeFray } from "./fray.ts";
import { beaconAt, eclipseOf } from "./light.ts";
import type { Lights, Stand } from "./show.ts";
import { makeShow } from "./show.ts";
import { POSED, makePip } from "./pip.ts";
import { DOING } from "./places.ts";
import { DARKS } from "./scenes/darks.ts";
import { drawSpoils } from "./spoils.ts";
import { choices } from "../../content/road.ts";

const stand = (id: string, art: string, x: number, y: number, size: number, more: Partial<Stand> = {}): Stand => ({ id, art, x, y, size, sx: 1, sy: 1, turn: 0, attack: 0, hit: 0, alpha: 1, act: null, away: 0, sunk: 0, ...more });
const LIGHTS: Lights = { time: 4, flame: 0, caught: 0, catching: -1, alive: 1, afloat: 0, newest: 1, given: -1, waiting: 0, cover: 0, near: 1, beacon: beaconAt(0), dark: 0 };

type Still = { readonly act: number; readonly beacons: number; readonly ground: number; readonly stands: readonly Stand[]; readonly lights: Partial<Lights>; readonly strikes?: boolean };

const STILLS: Readonly<Record<string, Still>> = {
  // The title's own water, before Pip has come to it: as high as the window, and wider than most (skin/harbour.ts). Its ground is what theatre.tsx makes of where Pip's feet are there (water.ts).
  sea: { act: 1, beacons: 0, ground: -1.59, lights: { flame: 5, cover: eclipseOf(1, 0) }, stands: [] },
  // The waters of the second act and the third, with the beacons lit that are lit there by then: behind the foes of each in the wiki, as the title's is behind the first act's.
  "sea-2": { act: 2, beacons: 1, ground: -1.59, lights: { flame: 5, cover: eclipseOf(2, 0) }, stands: [] },
  "sea-3": { act: 3, beacons: 2, ground: -1.59, lights: { flame: 5, cover: eclipseOf(3, 0) }, stands: [] },
  // The last fight of every run: the Eclipse before the last beacon, First Light on it, and the two beacons that are lit behind.
  eclipse: {
    act: 3, beacons: 2, ground: -1.12, lights: { flame: 6, cover: 1 }, strikes: true,
    stands: [stand("hero", "hero", -2.75, 0, 2.1, { attack: 0.45 }), stand("foe", "enemy/moth_3_boss", 1.95, 0.3, 3)],
  },
  // What the whole run is for: a beacon lit, and its beam over the water.
  cover: {
    act: 1, beacons: 0, ground: -1.35, lights: { flame: 7, afloat: 4, cover: eclipseOf(1, 0), beacon: { lamp: 1, beam: 1, fog: 0.35, turn: -1.12, windows: 1 } },
    stands: [stand("hero", "hero", 2, -0.05, 2.7)],
  },
};
/** Drawn each in a way of its own: Pip alone, the first picture of the opening (aloft.ts), and what a fight pays. */
const OTHERS: Readonly<Record<string, (canvas: HTMLCanvasElement) => string>> = { pip: drawPip, harbour: drawAloft, spoils: drawSpoils };
/** What stands in the dark water, each before an answer is given, for its page in the wiki (../../wiki/events.ts); a wreck as it lies in the first act. */
const PLACES = Object.keys(DARKS).map((id) => `dark-${id}`), ACTS: Readonly<Record<string, number>> = Object.fromEntries(choices.map((c) => [c.id, c.act]));
const placeStill = (id: string): Still => ({ act: ACTS[id] ?? 1, beacons: (ACTS[id] ?? 1) - 1, ground: -1.35, stands: [stand("hero", "hero", -2.75, 0, 2.1)], lights: { flame: 3, within: { place: `dark:${id}`, way: 2 }, doing: DOING } });
export const stills = [...Object.keys(STILLS), ...Object.keys(OTHERS), ...PLACES];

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
  moves.animate(POSED, 0, 0, null, 0);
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

/** The lanterns and the finds. */
export { drawPortrait, portraits } from "./portraits.ts";
/** The paintings of the road, and those who stand in them: figures.ts draws each. */
export { WHOLE, castIn, fileOf } from "../road/skin/pictures/cast.ts";
export { paintings, picture } from "../road/skin/pictures/index.ts";
export { drawFigure } from "./figures.ts";

export function drawStill(id: string, canvas: HTMLCanvasElement) {
  const other = OTHERS[id];
  if (other !== undefined) return other(canvas);
  const place = id.startsWith("dark-"), s = place ? placeStill(id.slice(5)) : STILLS[id]!, show = makeShow(canvas, s.act, s.beacons), fray = makeFray();
  show.size(1, "desk");
  const once = () => show.draw(s.stands, s.ground, { ...LIGHTS, ...s.lights }, (pen, spots, sky) => { fray.draw(235, pen, spots, sky); });
  if (s.strikes) {
    fray.cue([{ beat: "pose", who: "hero", pose: "moth_beam", as: "play" }, { beat: "attack", who: "hero", at: ["foe"], hits: 1, swing: "shot", weight: "medium" }], 0, 170, false);
    fray.cue([{ beat: "hit", who: "foe", amount: 24, blocked: false, by: null }], 170, 220, false);
  }
  once();
  // The story's first picture is what the run waits for on a slow line: at this it is two thirds of the weight and looks the same (2026-12-24).
  if (!place) return canvas.toDataURL("image/webp", id === "cover" ? 0.82 : 0.72);
  // The pieces it is made of come with the first picture, and stand in the second. The right of it is what the answers' boards lie on in the game, and is left out.
  once();
  const small = document.createElement("canvas");
  [small.width, small.height] = [960, 540];
  small.getContext("2d")!.drawImage(canvas, 0, 0.03 * canvas.height, 0.8 * canvas.width, 0.8 * canvas.height, 0, 0, 960, 540);
  return small.toDataURL("image/webp", 0.82);
}
