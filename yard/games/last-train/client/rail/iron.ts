// A painting in the inks of iron, dull or white-hot: what the Copy Works casts (copies.ts, falls.ts).

import { Texture } from "pixi.js";
import type { PoseArt } from "../../../../packages/shell/src/stage/actors.ts";
import { DRAW } from "../skin.tsx";

export type Ramp = readonly (readonly [number, number, number])[];
const rgb = (hex: string): readonly [number, number, number] => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as unknown as readonly [number, number, number];
/** The inks a painting is turned into, from its darkest to its lightest. */
export const IRON: Ramp = [DRAW.line, DRAW.ironDeep, DRAW.iron, DRAW.steel, DRAW.steel].map(rgb);
export const HOT: Ramp = [DRAW.devil, DRAW.lamp, DRAW.lamp, DRAW.white, DRAW.white].map(rgb);

/** The painted part of a picture in the inks of `ramp`, by how light each place of it is. */
export function inked(art: Pick<PoseArt, "texture" | "left" | "top" | "right" | "bottom">, ramp: Ramp): Texture {
  const [w, h] = [Math.max(1, Math.round(art.right - art.left)), Math.max(1, Math.round(art.bottom - art.top))];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (g === null) return Texture.EMPTY;
  g.drawImage(art.texture.source.resource as HTMLCanvasElement, art.left, art.top, w, h, 0, 0, w, h);
  const all = g.getImageData(0, 0, w, h);
  const d = all.data;
  const last = ramp.length - 1;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const at = Math.min(last - 0.001, ((0.3 * d[i]! + 0.59 * d[i + 1]! + 0.11 * d[i + 2]!) / 255) * last);
    const [a, b, u] = [ramp[Math.floor(at)]!, ramp[Math.floor(at) + 1]!, at % 1];
    for (let j = 0; j < 3; j++) d[i + j] = a[j]! + (b[j]! - a[j]!) * u;
  }
  g.putImageData(all, 0, 0);
  const t = Texture.from(c);
  t.source.autoGenerateMipmaps = true;
  return t;
}
