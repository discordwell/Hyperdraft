// His picture for the time until his bodies are here (still.ts), taken of the bodies themselves as he stands at the first
// moment of a fight, in the fights' own light: art/day-one-stills.ts opens this in a browser and keeps what it gives as
// skin/figures/still-1.webp to still-3.webp. No page loads it.

import * as THREE from "three";
import { light } from "../../../../../packages/shell/src/cinema/scene.tsx";
import { makeCast } from "../cast.ts";
import { LAMPS } from "../theatre.tsx";
import { wantBodies } from "./files.ts";
import type { InAct } from "./line.ts";
import { FRAME } from "./still.ts";

/** How large he stands in a fight, in the stage's units, and the small lamp the shell has beside him there (cinema/scene.tsx `place`). */
const STANDS = 2.6, LAMP = { color: 0xff526c, power: 2.4, reach: 7, at: [0.36, -0.08, 1.25] } as const;

/** The picture of an act as a WebP's address, `high` pixels high. */
export async function stillShot(act: InAct, high: number, quality: number): Promise<string> {
  await wantBodies();
  const wide = Math.round((high * (FRAME.right - FRAME.left)) / (FRAME.high - FRAME.low)), canvas = Object.assign(document.createElement("canvas"), { width: wide, height: high });
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }), scene = new THREE.Scene();
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(1);
  renderer.setSize(wide, high, false);
  light(scene, LAMPS);
  const lamp = new THREE.PointLight(LAMP.color, LAMP.power, LAMP.reach);
  lamp.position.set(LAMP.at[0] * STANDS, LAMP.at[1] * STANDS, LAMP.at[2]);
  const him = makeCast("hero", true);
  him.runs?.({ act });
  him.animate(0, 0, 0);
  him.root.scale.setScalar(STANDS);
  scene.add(him.root, lamp);
  const eye = new THREE.OrthographicCamera(FRAME.left * STANDS, FRAME.right * STANDS, FRAME.high * STANDS, FRAME.low * STANDS, 0.01, 50);
  eye.position.z = 10;
  renderer.render(scene, eye);
  const url = canvas.toDataURL("image/webp", quality);
  renderer.dispose();
  return url;
}
