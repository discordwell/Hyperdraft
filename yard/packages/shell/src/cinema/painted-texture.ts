import * as THREE from "three";
import { keepPainted } from "../stage/graphics.ts";

/** A picture `w` by `h` painted in code, as a texture that is there again when the browser gives back the graphics it took (`keepPainted`). */
export function paintedTexture(w: number, h: number, paint: (pen: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const texture = new THREE.CanvasTexture(canvas);
  keepPainted(canvas, (pen) => {
    paint(pen);
    texture.needsUpdate = true;
  });
  return texture;
}
