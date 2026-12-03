// The plate behind the stage (SPEC §5.9, §10): the case's own picture, or its
// act's, through the asset catalog, fitted to cover the stage.

import { Texture } from "pixi.js";
import { resolveAsset } from "../shared/assets/resolve.ts";
import { raster } from "./actors.ts";

const plates = new Map<string, Promise<Texture | null>>();

export function loadPlate(key: string, act: number): Promise<Texture | null> {
  const cacheKey = `${key}@${act}`;
  let p = plates.get(cacheKey);
  if (p === undefined) {
    const r = resolveAsset(key, act);
    p = r === null || r.url === null ? Promise.resolve(null) : raster(r.url).then((c) => Texture.from(c)).catch(() => null);
    plates.set(cacheKey, p);
  }
  return p;
}
