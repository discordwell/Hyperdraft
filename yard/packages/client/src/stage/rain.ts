// Rain over a raining scene's picture (SPEC §5.9): slanted streaks in the
// light's colour, in two depths, and a few splashes on the floor line, drawn
// in front of the picture and the figures and behind the interface. The
// streaks are two tiles drawn once and scrolled along their slant, so a frame
// costs two sprite moves and a handful of splashes. Motion reads the client's
// clock, so a frozen clock freezes the rain; reduced motion shows one still
// frame with no splashes.
//
// owner 2026-12-03: "if you can do the rain effects for scenes where it's
// raining I kinda dig it. ... Like, keep the style of B we just don't want rain
// all the time! Occasionally is good!" Which scenes rain is the finals'
// manifest's `raining` (tools/art/finals.ts), read per background.

import { Container, Graphics, Texture, TilingSprite } from "pixi.js";
import { pixiColor, skin, withAlpha } from "../shared/theme/skin.ts";
import { RAIN_LAYERS, RAIN_SLANT, RAIN_TILE, rainTile, rng } from "./rain-tile.ts";

/** Splashes on the floor line: how many at once, how long each lives (ms), and how wide it opens (px at 1440). */
export const SPLASH = { count: 9, life: 260, width: 18 } as const;

/** Where the streaks of a depth have scrolled at time `now` (ms), along the slant: x and y offsets of the tile. */
export function rainOffset(layer: (typeof RAIN_LAYERS)[number], now: number, scale: number): { readonly x: number; readonly y: number } {
  const fall = (now * layer.speed * scale) % (RAIN_TILE * 1000);
  return { x: fall * RAIN_SLANT, y: fall };
}

/** A splash's place and age at `now`: splash `i` repeats every life plus a pause, at a new spot each time. */
export function splashAt(i: number, now: number, floor: { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }): { readonly x: number; readonly y: number; readonly u: number } | null {
  const period = SPLASH.life * (2.2 + (i % 3) * 0.45);
  const phase = (i * 0.37 * period) % period;
  const t = now + phase;
  const cycle = Math.floor(t / period);
  const age = t - cycle * period;
  if (age >= SPLASH.life) return null;
  const r = rng(i * 7919 + cycle * 104729);
  return { x: floor.x0 + r() * (floor.x1 - floor.x0), y: floor.y0 + r() * (floor.y1 - floor.y0), u: age / SPLASH.life };
}

/** The Pixi layer: two scrolling tiles over the picture and a pool of splashes on the floor. */
export class RainLayer {
  readonly root = new Container();
  private readonly tiles: TilingSprite[] = [];
  private readonly splashes: Graphics[] = [];
  private textures: Texture[] = [];

  constructor() {
    this.root.visible = false;
    for (const layer of RAIN_LAYERS) {
      const t = Texture.from(rainTile(layer));
      this.textures.push(t);
      const s = new TilingSprite({ texture: t, width: 1, height: 1 });
      s.blendMode = "add";
      this.tiles.push(s);
      this.root.addChild(s);
    }
    const colour = pixiColor(skin.stage.rain);
    for (let i = 0; i < SPLASH.count; i++) {
      // A crown: two short strokes kicked up from the floor and a flat ring, drawn at unit size and scaled.
      const g = new Graphics()
        .ellipse(0, 0, 1, 0.28)
        .stroke({ color: colour, width: 0.12, alpha: 0.9 })
        .moveTo(-0.45, -0.1)
        .lineTo(-0.7, -0.75)
        .moveTo(0.45, -0.1)
        .lineTo(0.7, -0.75)
        .stroke({ color: colour, width: 0.1, alpha: 0.8 });
      g.blendMode = "add";
      g.visible = false;
      this.splashes.push(g);
      this.root.addChild(g);
    }
  }

  /**
   * Draws the rain for a frame. `area` is the picture's part of the canvas; `floor` the band the splashes land in;
   * `scale` the screen's width over 1440, so the rain falls as fast across every size.
   */
  draw(on: boolean, now: number, reduced: boolean, area: { readonly w: number; readonly h: number }, floor: { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }, scale: number): void {
    this.root.visible = on;
    if (!on) return;
    RAIN_LAYERS.forEach((layer, i) => {
      const s = this.tiles[i]!;
      if (s.width !== area.w || s.height !== area.h) {
        s.width = area.w;
        s.height = area.h;
      }
      s.tileScale.set(scale);
      const o = reduced ? { x: 0, y: 0 } : rainOffset(layer, now, scale);
      s.tilePosition.set(o.x, o.y);
    });
    this.splashes.forEach((g, i) => {
      const p = reduced ? null : splashAt(i, now, floor);
      g.visible = p !== null;
      if (p === null) return;
      const w = SPLASH.width * scale * (0.5 + p.u);
      g.position.set(p.x, p.y);
      g.scale.set(w, w);
      g.alpha = 1 - p.u;
    });
  }

  /** Where the near streaks have scrolled to, for the test hooks: still under reduced motion, moving otherwise. */
  offset(): { readonly x: number; readonly y: number } | null {
    const s = this.tiles[this.tiles.length - 1];
    return this.root.visible && s !== undefined ? { x: s.tilePosition.x, y: s.tilePosition.y } : null;
  }

  destroy(): void {
    this.root.destroy({ children: true });
    for (const t of this.textures) t.destroy(true);
    this.textures = [];
  }
}
