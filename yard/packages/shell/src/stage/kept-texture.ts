import { Texture } from "pixi.js";

/** A canvas that is kept painted (graphics.ts `keepPainted`) as a texture, which takes its picture over again each time it is painted anew. */
export function textureOf(canvas: HTMLCanvasElement): Texture {
  const texture = Texture.from(canvas);
  const { source } = texture;
  canvas.addEventListener("contextrestored", () => source.update());
  return texture;
}
