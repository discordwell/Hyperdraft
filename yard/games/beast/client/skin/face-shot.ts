// His face for the bar, the plan and his channel's mark, photographed from the figure his fights show, in the fights' own
// light: art/face.ts opens this in a browser and keeps what it gives as face.jpg. No page loads it.

import * as THREE from "three";
import { light } from "../../../../packages/shell/src/cinema/scene.tsx";
import { PALETTE } from "../skin.tsx";
import { wantBody } from "./body/files.ts";
import { makeCast } from "./cast.ts";
import { LAMPS } from "./theatre.tsx";

/** When in his idle: his eyes wide open. At 1 second he is in the middle of a blink. */
const AT = 2.6;
/** The face's middle and how much is seen round it, in his heights: his whole head with its points, and his chalk, in a round. */
const VIEW = { x: -0.268, y: 0.245, h: 0.585 } as const;
/** The same of his body out of the file, from the middle of his face: his hair, his beard, and his horns as far as the round lets them. */
const HIS = { x: 0, y: 0.025, h: 0.46 } as const;
/** How far from his middle his arms hang on him (hero.ts), in the rig's own measure. */
const SHOULDER = 23;

/** His face `side` pixels wide and high, as a JPEG's address; the picture is drawn four times as large and laid down smooth. */
export async function faceShot(side: number, quality: number): Promise<string> {
  await wantBody();
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setClearColor(PALETTE.tileLight);
  renderer.setSize(side * 4, side * 4, false);
  const scene = new THREE.Scene();
  light(scene, LAMPS);
  const { root, animate, face } = makeCast("hero", true, true);
  animate(0, 0, 0);
  // As a page that is held has him, his body looks into the camera.
  if (face === undefined) animate(AT, 0, 0);
  // Straight toward us, and without the hand he keeps up beside his head.
  const head = root.getObjectByName("head")!, suit = head.parent!;
  head.rotation.set(0, 0, 0);
  suit.parent!.rotation.y = 0;
  for (const part of suit.children) if (Math.abs(Math.abs(part.position.x) - SHOULDER) < 1) part.visible = false;
  scene.add(root);
  root.updateMatrixWorld(true);
  const at = face === undefined ? VIEW : face.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(HIS.x, HIS.y, 0)), half = (face === undefined ? VIEW : HIS).h / 2;
  const camera = new THREE.OrthographicCamera(-half, half, half, -half, 0.01, 50);
  camera.position.set(at.x, at.y, 20);
  renderer.render(scene, camera);
  const small = Object.assign(document.createElement("canvas"), { width: side, height: side });
  const pen = small.getContext("2d")!;
  pen.imageSmoothingQuality = "high";
  pen.drawImage(canvas, 0, 0, side, side);
  renderer.dispose();
  return small.toDataURL("image/jpeg", quality);
}
