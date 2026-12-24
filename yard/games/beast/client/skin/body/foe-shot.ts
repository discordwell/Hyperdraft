// The picture of somebody who comes for him that stands in a fight until his body is here (foe-still.ts), taken of the body
// itself at the first moment of his idle, in the fights' own light: art/foe-stills.ts opens this in a browser and keeps what
// it gives beside his file. No page loads it.

import * as THREE from "three";
import { light } from "../../../../../packages/shell/src/cinema/scene.tsx";
import { makeCast } from "../cast.ts";
import { dressedAs } from "../prisoners.ts";
import { LAMPS } from "../theatre.tsx";
import { foeHere } from "./foe-files.ts";
import { FOES, type Fits, type FoeId } from "./foes.ts";
import { FRAME, stillName } from "./foe-still.ts";

/** How large one stands in a fight, in the stage's units. */
const STANDS = 2.2;
/** Every picture there has to be: whose it is, which of several people, and its file's name. */
export const foeShots = (): readonly { readonly id: FoeId; readonly who: number; readonly name: string }[] =>
  (Object.entries(FOES) as [FoeId, Fits][]).flatMap(([id, { men }]) => Array.from({ length: men ?? 1 }, (_, who) => ({ id, who, name: stillName(id, who, men) })));

/** One of them as a WebP's address, `high` pixels high. */
export async function foeShot(id: FoeId, who: number, high: number, quality: number): Promise<string> {
  await foeHere(id);
  const wide = Math.round((high * (FRAME.right - FRAME.left)) / (FRAME.high - FRAME.low)), canvas = Object.assign(document.createElement("canvas"), { width: wide, height: high });
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }), scene = new THREE.Scene();
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(1);
  renderer.setSize(wide, high, false);
  light(scene, LAMPS);
  const { root, animate } = makeCast(dressedAs(`enemy/beast_${id}`, who));
  animate(0, 0, 0);
  root.scale.setScalar(STANDS);
  root.position.set(0, 0, 0);
  scene.add(root);
  const eye = new THREE.OrthographicCamera(FRAME.left * STANDS, FRAME.right * STANDS, FRAME.high * STANDS, FRAME.low * STANDS, 0.01, 50);
  eye.position.z = 10;
  renderer.render(scene, eye);
  const url = canvas.toDataURL("image/webp", quality);
  renderer.dispose();
  return url;
}
