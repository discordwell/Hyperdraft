// The picture of somebody who comes for him that stands in a fight until his body is here (foe-still.ts), taken of the body
// itself at the first moment of his idle, in the fights' own light: art/foe-stills.ts opens this in a browser and keeps what
// it gives beside his file. No page loads it.

import * as THREE from "three";
import { light } from "../../../../../packages/shell/src/cinema/scene.tsx";
import { makeCast } from "../cast.ts";
import { stanced } from "../foe-acts.ts";
import { PORTER } from "../names.ts";
import { dressedAs } from "../prisoners.ts";
import { LAMPS } from "../theatre.tsx";
import { foeHere } from "./foe-files.ts";
import { FOES, foeNow, type Fits, type FoeId } from "./foes.ts";
import { ALSO, frameOf, stillName } from "./foe-still.ts";

/** How large one stands in a fight, in the stage's units. */
const STANDS = 2.2;
/** Every picture there has to be: whose it is, which of several people, and its file's name. */
export const foeShots = (): readonly { readonly id: FoeId; readonly who: number; readonly name: string }[] =>
  (Object.entries(FOES) as [FoeId, Fits][]).flatMap(([id, { men }]) => Array.from({ length: men ?? 1 }, (_, who) => ({ id, who, name: stillName(id, who, men) }))).concat(Object.entries(ALSO).map(([name, id]) => ({ id, who: 0, name })));

/** A renderer and a scene in the fights' light, on nothing. */
function studio(wide: number, high: number) {
  const canvas = Object.assign(document.createElement("canvas"), { width: wide, height: high }), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }), scene = new THREE.Scene();
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(1);
  renderer.setSize(wide, high, false);
  light(scene, LAMPS);
  return { canvas, renderer, scene };
}

/** One of them as a WebP's address, `high` pixels high; `asBuilt`: as it is built, for a book, and not as a fight begins with it (foes.ts `shown`); `name`: its picture's, for one who stands in another's file. */
export async function foeShot(id: FoeId, who: number, high: number, quality: number, asBuilt = false, name: string = id): Promise<string> {
  await foeHere(id);
  const frame = frameOf(id), { canvas, renderer, scene } = studio(Math.round((high * (frame.right - frame.left)) / (frame.high - frame.low)), high);
  const { shown }: Fits = FOES[id], { root, animate } = makeCast(stanced(dressedAs(id === "a3_gate_one" ? PORTER : id === "ruth" ? "enemy/beast_a3_ruth" : `enemy/beast_${Object.hasOwn(ALSO, name) ? name : id}`, who), asBuilt ? null : shown ?? null));
  animate(0, 0, 0);
  root.scale.setScalar(STANDS);
  root.position.set(0, 0, 0);
  scene.add(root);
  const eye = new THREE.OrthographicCamera(frame.left * STANDS, frame.right * STANDS, frame.high * STANDS, frame.low * STANDS, 0.01, 50);
  eye.position.z = 10;
  renderer.render(scene, eye);
  const url = canvas.toDataURL("image/webp", quality);
  renderer.dispose();
  return url;
}
