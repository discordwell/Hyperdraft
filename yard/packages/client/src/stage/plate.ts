// The background picture behind the whole screen (SPEC §5.9, §10): the case's
// own picture, or its act's, through the asset catalog. The maintainer's
// ruling, 2026-12-03: "a background is shown whole, behind the whole encounter
// screen, with the characters' heads at about 40% of its height and their feet
// at about 82%". A painted plate fills the layout's picture rectangle; a plate
// drawn in code (1440 by 424, the old stage band) stands at the screen's width
// with its own feet line on the picture's.

import type { Sprite } from "pixi.js";
import { Texture } from "pixi.js";
import { resolveAsset } from "../shared/assets/resolve.ts";
import { tinyAt } from "../shared/assets/tiny.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { STAGE } from "../shared/layout/encounter.ts";
import { pixiColor, skin } from "../shared/theme/skin.ts";
import { PLATE_FEET } from "../assets/plates.ts";
import { raster } from "./actors.ts";
import type { ShadeStops } from "./shade.ts";
import { shadeAt } from "./shade.ts";

export type Plate = { readonly texture: Texture; readonly status: "real" | "standin" | "drawn" };

const plates = new Map<string, Promise<Plate | null>>();
const here = new Set<string>();

/** Whether a place's painting has come. */
export const plateHere = (key: string, act: number): boolean => here.has(`${key}@${act}`);

/** A place's small copy, inside the build (shared/assets/tiny.ts), or null for a place drawn in code. */
export function tinyOf(key: string, act: number): string | null {
  const r = resolveAsset(key, act);
  return r?.status === "real" ? tinyAt(r.url) : null;
}

export function loadPlate(key: string, act: number): Promise<Plate | null> {
  const cacheKey = `${key}@${act}`;
  let p = plates.get(cacheKey);
  if (p === undefined) {
    const r = resolveAsset(key, act);
    p = r === null || r.url === null ? Promise.resolve(null) : raster(r.url).then((c) => ({ texture: Texture.from(c), status: r.status })).catch(() => null);
    void p.then(() => here.add(cacheKey));
    plates.set(cacheKey, p);
  }
  return p;
}

/**
 * Where a plate's texture is drawn: a picture of the plates' shape fills `picture`; any other (a code drawing, an old
 * stand-in) is drawn the picture's width at its own shape, with its feet line on the picture's.
 */
export function fitPlate(size: { readonly w: number; readonly h: number }, status: "real" | "standin" | "drawn", picture: Rect): Rect {
  if (Math.abs(size.h / size.w - STAGE.aspect) < 0.02) return picture;
  const h = (picture.w * size.h) / size.w;
  const feet = status === "drawn" ? PLATE_FEET : STAGE.feet;
  return { x: picture.x, y: picture.y + STAGE.feet * picture.h - feet * h, w: picture.w, h };
}

/**
 * Draws `sprite` over `r`, flipped left to right for a reverse shot (encounter v2 2.6). Every call sets the scale's
 * sign afresh: Pixi's `setSize` keeps the sign the scale had, so an unmirrored plate after a mirrored one would be
 * drawn flipped about its left edge, off the screen (screen look 3, defect 1: the School on Cable Street went black
 * from its second beat).
 */
export function placePlate(sprite: Sprite, r: Rect, mirror: boolean): void {
  sprite.setSize(r.w, r.h);
  sprite.scale.x = (mirror ? -1 : 1) * Math.abs(sprite.scale.x);
  sprite.position.set(mirror ? r.x + r.w : r.x, r.y);
}

const shades = new Map<string, Texture>();
/**
 * Geometries kept: a window dragged through a hundred sizes made a hundred strips and kept every one (BRIEF 5.13,
 * resizing); the oldest past this many is let go.
 */
const SHADES_KEPT = 6;

/** The shade as a 1 px wide strip from `st.top` to `bottom`, one texel per screen row, made once per geometry. */
export function shadeTexture(st: ShadeStops, bottom: number): Texture {
  const rows = Math.max(1, Math.ceil(bottom - st.top));
  const key = `${Math.round(st.top)}:${Math.round(st.full)}:${Math.round(st.edge)}:${rows}`;
  const hit = shades.get(key);
  if (hit !== undefined) {
    shades.delete(key);
    shades.set(key, hit);
    return hit;
  }
  for (const [k, t] of shades) {
    if (shades.size < SHADES_KEPT) break;
    shades.delete(k);
    t.destroy(true);
  }
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = rows;
  const g = c.getContext("2d");
  if (g !== null) {
    const n = pixiColor(skin.stage.shade);
    const img = g.createImageData(1, rows);
    for (let i = 0; i < rows; i++) {
      img.data[i * 4] = (n >> 16) & 255;
      img.data[i * 4 + 1] = (n >> 8) & 255;
      img.data[i * 4 + 2] = n & 255;
      img.data[i * 4 + 3] = Math.round(255 * shadeAt(st.top + i + 0.5, st));
    }
    g.putImageData(img, 0, 0);
  }
  const t = Texture.from(c);
  shades.set(key, t);
  return t;
}
