// The relief of a painting (tools/relief/relief.py): a small picture of three grey tiles side by side, the normal's x, its y
// and the depth, by which the 3D stage lights and rounds a painting (standing.ts) and folds a body's cloth.

import * as THREE from "three";
import { carries, fileAt } from "../shared/assets/carried.ts";
import { raster } from "./raster.ts";

export type Relief = { readonly map: THREE.DataTexture; readonly w: number; readonly h: number; readonly data: Uint8Array };

const reliefs = new Map<string, Promise<Relief | null>>();
const read = new Map<string, Relief | null>();

/** The relief of a painting by its file's name (actors.ts `paintingFile`), asked for once; null where it has none. */
export function loadRelief(key: string): Promise<Relief | null> {
  let p = reliefs.get(key);
  if (p === undefined) {
    p = (carries(`relief/${key}.webp`) ? raster(fileAt(`relief/${key}.webp`)) : Promise.reject(new Error(`no relief of ${key}`)))
      .then((c) => {
        const w = Math.floor(c.width / 3);
        const h = c.height;
        const from = c.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, w * 3, h).data;
        const data = new Uint8Array(w * h * 4);
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const nx = from[(y * w * 3 + x) * 4]! / 127.5 - 1;
            const ny = from[(y * w * 3 + x + w) * 4]! / 127.5 - 1;
            const i = (y * w + x) * 4;
            data[i] = (nx + 1) * 127.5;
            data[i + 1] = (ny + 1) * 127.5;
            data[i + 2] = (Math.sqrt(Math.max(0.01, 1 - nx * nx - ny * ny)) + 1) * 127.5;
            data[i + 3] = from[(y * w * 3 + x + 2 * w) * 4]!;
          }
        const map = new THREE.DataTexture(data, w, h);
        map.minFilter = THREE.LinearMipmapLinearFilter;
        map.magFilter = THREE.LinearFilter;
        map.generateMipmaps = true;
        map.needsUpdate = true;
        return { map, w, h, data };
      })
      .catch(() => null)
      .then((r) => {
        read.set(key, r);
        return r;
      });
    reliefs.set(key, p);
  }
  return p;
}

/** The relief of a painting once it has come, else null. */
export const reliefOf = (key: string): Relief | null => read.get(key) ?? null;
