// The picture behind the fight, by the key the game's stage scene names: a picture from the art table (its stand-in
// until the game has one), drawn to cover the stage, or a drawing made in code for the stage's size (a ground of
// blocks, a room dug out), drawn again when the stage's size changes so it scales with the screen (4:3 shows more
// ground). Both the WebGL stage and the no-WebGL fallback draw it from `backdropSource`, so they draw the same thing.

import type { Texture } from "pixi.js";
import { Texture as PixiTexture } from "pixi.js";
import type { ArtTable, Rect, Size, StageTable } from "../game.ts";
import { raster, svgUrl } from "./actors.ts";
import type { ShadeStops } from "./shade.ts";
import { shadeAt } from "./shade.ts";
import { pixiColor } from "./effects.ts";

/** What a backdrop key draws at a size: a picture's address, or a drawing's markup made for that size. */
export type BackdropSource = { readonly kind: "picture"; readonly url: string } | { readonly kind: "drawn"; readonly svg: string };

export function backdropSource(table: Pick<StageTable, "backdrop">, art: ArtTable, key: string, size: Size): BackdropSource {
  const b = table.backdrop(key);
  if ("drawn" in b) return { kind: "drawn", svg: b.drawn(size) };
  const url = art.picture(b.picture);
  return url === null ? { kind: "drawn", svg: art.standIn(b.picture)(size) } : { kind: "picture", url };
}

/** The drawing that stands in for a backdrop's picture while it comes, as an address; for a drawing, the drawing. */
export function underBackdrop(table: Pick<StageTable, "backdrop">, art: ArtTable, key: string, size: Size): string {
  const b = table.backdrop(key);
  return svgUrl("drawn" in b ? b.drawn(size) : art.standIn(b.picture)(size));
}

/** The cache's key for a source: a picture by its address, a drawing by its markup (a drawing is its size's own). */
export function sourceKey(s: BackdropSource): string {
  return s.kind === "picture" ? `p:${s.url}` : `d:${s.svg.length}:${s.svg}`;
}

export type Backdrop = { readonly texture: Texture; readonly size: Size; readonly drawn: boolean };

/**
 * Backdrops kept a stage: a window dragged through many sizes makes a drawing at each; the oldest past this many is let
 * go.
 */
const KEPT = 6;

/** A stage's backdrops, rasterized once a source at a resolution, the one shown never let go. */
export class Backdrops {
  private readonly loaded = new Map<string, Promise<Backdrop | null>>();
  /** The key of the backdrop the stage shows now: never let go while shown. */
  shown: string | null = null;

  /** The key a source loads under: a drawing at `resolution` pixels a stage pixel (1 to 2). */
  static key(s: BackdropSource, resolution: number): string {
    return `${sourceKey(s)}@${s.kind === "drawn" ? Math.min(2, Math.max(1, resolution)) : 1}`;
  }

  load(s: BackdropSource, resolution: number): Promise<Backdrop | null> {
    const key = Backdrops.key(s, resolution);
    const hit = this.loaded.get(key);
    if (hit !== undefined) {
      this.loaded.delete(key);
      this.loaded.set(key, hit);
      return hit;
    }
    for (const [k, p] of this.loaded) {
      if (this.loaded.size < KEPT) break;
      if (k === this.shown) continue;
      this.loaded.delete(k);
      void p.then((b) => b?.texture.destroy(true));
    }
    const url = s.kind === "picture" ? s.url : svgUrl(s.svg);
    const p = raster(url, s.kind === "drawn" ? Math.min(2, Math.max(1, resolution)) : 1)
      .then((c): Backdrop => ({ texture: PixiTexture.from(c), size: { w: c.width, h: c.height }, drawn: s.kind === "drawn" }))
      .catch(() => null);
    this.loaded.set(key, p);
    return p;
  }

  destroy(): void {
    for (const p of this.loaded.values()) void p.then((b) => b?.texture.destroy(true));
    this.loaded.clear();
  }
}

/**
 * Where a backdrop of `size` is drawn on a stage `w` by `h`: a drawing fills it (it was made for it); a picture covers
 * it at its own shape, centred across and standing on the stage's bottom, so the ground stays under the figures when
 * the stage's shape changes; or with the row `holds` (a share of its height, `StageTable.backdrop`) on the stage's same
 * row.
 */
export function coverRect(size: Size, stage: Size, drawn: boolean, holds = 1): Rect {
  if (drawn) return { x: 0, y: 0, w: stage.w, h: stage.h };
  const k = Math.max(stage.w / Math.max(1, size.w), stage.h / Math.max(1, size.h));
  const w = size.w * k;
  const h = size.h * k;
  return { x: (stage.w - w) / 2, y: (stage.h - h) * holds, w, h };
}

const shades = new Map<string, Texture>();

/** The shade as a 1 px wide strip from `st.top` to `bottom`, one texel per row, made once per geometry (six kept). */
export function shadeTexture(st: ShadeStops, bottom: number, color: string): Texture {
  const rows = Math.max(1, Math.ceil(bottom - st.top));
  const key = `${color}:${Math.round(st.top)}:${Math.round(st.full)}:${Math.round(st.edge)}:${rows}`;
  const hit = shades.get(key);
  if (hit !== undefined) {
    shades.delete(key);
    shades.set(key, hit);
    return hit;
  }
  for (const [k, t] of shades) {
    if (shades.size < KEPT) break;
    shades.delete(k);
    t.destroy(true);
  }
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = rows;
  const g = c.getContext("2d");
  if (g !== null) {
    const n = pixiColor(color);
    const img = g.createImageData(1, rows);
    for (let i = 0; i < rows; i++) {
      img.data[i * 4] = (n >> 16) & 255;
      img.data[i * 4 + 1] = (n >> 8) & 255;
      img.data[i * 4 + 2] = n & 255;
      img.data[i * 4 + 3] = Math.round(255 * shadeAt(st.top + i + 0.5, st));
    }
    g.putImageData(img, 0, 0);
  }
  const t = PixiTexture.from(c);
  shades.set(key, t);
  return t;
}
