// Stage effects (SPEC §8.1): marks drawn in code over the figures, in the
// skin's inks only. The hit flash turns a figure's own silhouette toward paper
// (all the way in skin A, half way in B, where it stays a painting); solid ink
// is the same trick in ink. A smear is a few ink speed lines, never a blur.
// Block is a guard in front of a figure (A's crescent, B's shield); a status
// lands as a stamp. Pixi
// draws no text: numbers belong to the React layer.

import type { StatusId } from "@yard/core";
import { ColorMatrixFilter, Container, Graphics, Sprite, Texture } from "pixi.js";
import { svgUrl } from "../shared/assets/draw/seed.ts";
import { statusGlyphs, uiGlyphs } from "../shared/theme/glyphs.ts";
import { pixiColor, skin } from "../shared/theme/skin.ts";
import type { Fx, Rig, Who } from "./director.ts";
import { beat } from "./director.ts";
import { ease } from "./motion.ts";

/**
 * The colour matrix that turns every pixel `k` of the way to one ink, keeping alpha (k = 1: the ink alone). Each
 * colour row keeps 1 - k of its own channel and adds k of the ink's.
 */
export function towardMatrix(hex: string, k: number): number[] {
  const n = pixiColor(hex);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const keep = 1 - k;
  return [keep, 0, 0, 0, r * k, 0, keep, 0, 0, g * k, 0, 0, keep, 0, b * k, 0, 0, 0, 1, 0];
}

/** A filter that paints every pixel `k` of the way to one ink, keeping alpha. */
function fill(hex: string, k = 1): ColorMatrixFilter {
  const f = new ColorMatrixFilter();
  f.matrix = towardMatrix(hex, k) as typeof f.matrix;
  return f;
}

/**
 * The hit flash: the figure turned toward paper by the skin's `stage.flash` (A: the silhouette in paper; B: the
 * painting lit, still a painting).
 */
export function paperFlash(): ColorMatrixFilter {
  return fill(skin.color.paper, skin.stage.flash);
}

/** A figure out of the light: arriving, killed, leaving. */
export function inkFill(): ColorMatrixFilter {
  return fill(skin.color.ink);
}

const INK = pixiColor(skin.color.ink);
const PAPER = pixiColor(skin.color.paper);
const GUARD = pixiColor(skin.stage.guard.fill);
const RIM = pixiColor(skin.stage.guard.rim);

/** Where a figure stands this frame, for marks drawn over it. */
export type Spot = { readonly x: number; readonly feetY: number; readonly chestY: number; readonly headY: number; readonly front: number; readonly width: number; readonly height: number; readonly side: 1 | -1 };

const stampTextures = new Map<string, Texture>();

/** A stamp's face: an ink disc with a paper rim and the glyph in paper (SPEC §9.5), rasterized once. */
function stampTexture(glyph: StatusId | "clock"): Texture {
  let t = stampTextures.get(glyph);
  if (t !== undefined) return t;
  const p = glyph === "clock" ? uiGlyphs.clock : statusGlyphs[glyph];
  const ink = skin.color.ink;
  const paper = skin.color.paper;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="-4 -4 32 32"><circle cx="12" cy="12" r="14.5" fill="${ink}" stroke="${paper}" stroke-width="2"/><path d="${p.d}" fill="${p.fill === true ? paper : "none"}" stroke="${paper}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const img = new Image();
  img.src = svgUrl(svg);
  const c = document.createElement("canvas");
  c.width = 144;
  c.height = 144;
  t = Texture.from(c);
  const tex = t;
  img.onload = () => {
    c.getContext("2d")?.drawImage(img, 0, 0, 144, 144);
    tex.source.update();
  };
  stampTextures.set(glyph, t);
  return t;
}

/**
 * A guard in front of a figure: A's tall paper crescent with an ink edge, bowed toward the threat; or B's shield, a
 * heater shield in the skin's guard colours with an inner rule (`parts.guard`).
 */
function guardPath(g: Graphics, h: number, side: 1 | -1): Graphics {
  if (skin.parts.guard === "shield") {
    const s = Math.max(28, h * 0.19);
    const w = s * 0.82;
    const shield = (k: number) => {
      const a = (s * k) / 2;
      const b = (w * k) / 2;
      return g
        .moveTo(-b, -a)
        .lineTo(b, -a)
        .lineTo(b, -a + s * k * 0.36)
        .quadraticCurveTo(b, a * 0.55, 0, a)
        .quadraticCurveTo(-b, a * 0.55, -b, -a + s * k * 0.36)
        .closePath();
    };
    shield(1).fill({ color: GUARD }).stroke({ color: RIM, width: skin.stroke.base, join: "round" });
    return shield(0.66).stroke({ color: RIM, width: skin.stroke.hair, join: "round" });
  }
  const hh = h * 0.3;
  const bow = h * 0.11 * side;
  const thick = Math.max(8, h * 0.07) * side;
  // A raised guard seen edge on: a heavy paper crescent, bowed toward the threat, with one ink seam.
  return g
    .moveTo(0, -hh)
    .quadraticCurveTo(bow * 2, 0, 0, hh)
    .quadraticCurveTo(bow * 2 - thick * 2, 0, 0, -hh)
    .fill({ color: GUARD })
    .stroke({ color: RIM, width: skin.stroke.base, join: "miter" })
    .moveTo(bow * 0.25, -hh * 0.62)
    .quadraticCurveTo(bow * 1.55 - thick * 0.9, 0, bow * 0.25, hh * 0.62)
    .stroke({ color: RIM, width: skin.stroke.hair });
}

/** Persistent and passing marks over the figures, redrawn each frame from the director's data. */
export class FxLayer {
  readonly root = new Container();
  private readonly lines = new Graphics();
  private readonly guards = new Container();
  private readonly stamps = new Container();
  private readonly curtain = new Graphics();
  private readonly guardPool: Graphics[] = [];
  private readonly stampPool: Sprite[] = [];
  private guardKey = new Map<Graphics, string>();

  constructor() {
    this.root.addChild(this.lines, this.guards, this.stamps, this.curtain);
  }

  private guardAt(i: number, h: number, side: 1 | -1): Graphics {
    let g = this.guardPool[i];
    if (g === undefined) {
      g = new Graphics();
      this.guardPool.push(g);
      this.guards.addChild(g);
    }
    const key = `${Math.round(h)}:${side}`;
    if (this.guardKey.get(g) !== key) {
      this.guardKey.set(g, key);
      guardPath(g.clear(), h, side);
    }
    g.visible = true;
    g.alpha = 1;
    return g;
  }

  private stampAt(i: number, glyph: StatusId | "clock"): Sprite {
    let s = this.stampPool[i];
    if (s === undefined) {
      s = new Sprite();
      s.anchor.set(0.5);
      this.stampPool.push(s);
      this.stamps.addChild(s);
    }
    s.texture = stampTexture(glyph);
    s.visible = true;
    return s;
  }

  /**
   * Draws this frame. `blocks` is each figure's Block in the presented View, so a
   * guard stands in front of every figure that has some. `reduced` draws every
   * mark at rest, with no motion (§8.1).
   */
  draw(t: number, fx: readonly Fx[], spots: ReadonlyMap<Who, Spot>, rigs: ReadonlyMap<Who, Rig>, blocks: ReadonlyMap<Who, number>, stage: { readonly width: number; readonly height: number }, reduced: boolean): void {
    const L = this.lines.clear();
    let gi = 0;
    let si = 0;
    // Guards held by Block. A gain slams the guard in with a small overshoot.
    for (const [who, block] of blocks) {
      const sp = spots.get(who);
      const r = rigs.get(who);
      if (sp === undefined || r === undefined || block <= 0 || r.leaveAt !== null) continue;
      if (fx.some((f) => f.kind === "guard" && f.who === who && t < f.t1)) continue;
      const g = this.guardAt(gi++, sp.height, sp.side);
      const u = reduced ? 1 : Math.min(1, Math.max(0, (t - r.guardAt) / 180));
      const k = 1.5 - 0.5 * ease.snap(u);
      g.position.set(sp.front + sp.side * sp.width * 0.18, sp.chestY);
      g.scale.set(k);
    }
    for (const f of fx) {
      const sp = spots.get(f.who);
      if (sp === undefined || t < f.t0) continue;
      switch (f.kind) {
        case "smear": {
          if (reduced) break;
          // Speed lines trailing the striker, shortening as it lands.
          const u = (t - f.t0) / (f.t1 - f.t0);
          const len = sp.width * 0.9 * (1 - u);
          const back = sp.x - sp.side * sp.width * 0.45;
          for (const [dy, dl] of [
            [0.32, 1],
            [0.5, 0.7],
            [0.66, 0.85],
          ] as const) {
            const y = sp.feetY - sp.height * dy;
            L.moveTo(back, y).lineTo(back - sp.side * len * dl, y);
          }
          L.stroke({ color: INK, width: Math.max(3, sp.height * 0.018), cap: "butt" });
          break;
        }
        case "guard": {
          // Block takes the hit: the guard stands until the impact, rings, and cracks apart if it gave.
          const x = sp.front + sp.side * sp.width * 0.18;
          if (t < f.impact || !f.broke) {
            const g = this.guardAt(gi++, sp.height, sp.side);
            const ring = reduced || t < f.impact ? 0 : Math.max(0, 1 - (t - f.impact) / 160);
            g.position.set(x + sp.side * ring * 4 * (Math.floor((t - f.impact) / 30) % 2 === 0 ? 1 : -1), sp.chestY);
            g.scale.set(1 + ring * 0.12);
            break;
          }
          // It gave: an upper and a lower shard fall apart, then are gone.
          const u = Math.min(1, (t - f.impact) / (f.t1 - f.impact));
          const h = sp.height * 0.3;
          for (const half of [-1, 1] as const) {
            const y = sp.chestY + half * h * 0.5 + (reduced ? 0 : u * u * sp.height * 0.25);
            const dx = reduced ? 0 : -sp.side * u * sp.width * 0.4;
            L.moveTo(x + dx, y - h * 0.45)
              .lineTo(x + dx + sp.side * h * 0.18, y)
              .lineTo(x + dx, y + h * 0.45)
              .closePath()
              .fill({ color: GUARD })
              .stroke({ color: RIM, width: skin.stroke.base });
          }
          break;
        }
        case "guardDrop": {
          if (reduced) break;
          const u = (t - f.t0) / (f.t1 - f.t0);
          const g = this.guardAt(gi++, sp.height, sp.side);
          g.position.set(sp.front + sp.side * sp.width * 0.18, sp.chestY + u * u * sp.height * 0.3);
          g.scale.set(1, Math.max(0.05, 1 - u));
          break;
        }
        case "stamp": {
          const s = this.stampAt(si++, f.glyph);
          const size = Math.max(36, sp.height * 0.22);
          const land = f.t0 + beat.stampLand;
          const drop = f.t1 - beat.stampDrop;
          let k = 1;
          // On a person's chest; over a low figure (a rat) and over Augie's head for the clock.
          let y = f.glyph === "clock" || sp.height < 120 ? sp.feetY - sp.height - size * 0.6 : sp.chestY;
          if (!reduced && t < land) k = 1.8 - 0.8 * ease.snap((t - f.t0) / beat.stampLand);
          else if (!reduced && t >= drop) {
            const u = (t - drop) / beat.stampDrop;
            k = 1 - 0.6 * u;
            y += (sp.feetY - y) * ease.in(u);
          }
          s.position.set(sp.x, y);
          s.width = size * k;
          s.height = size * k;
          break;
        }
        case "drip": {
          if (reduced) break;
          const u = (t - f.t0) / (f.t1 - f.t0);
          const y = sp.chestY + (sp.feetY - sp.chestY) * ease.in(u);
          const r = Math.max(4, sp.height * 0.022);
          const x = sp.x + sp.side * sp.width * 0.1;
          L.moveTo(x, y - r * 2.4)
            .quadraticCurveTo(x + r * 1.1, y - r * 0.6, x + r, y)
            .arc(x, y, r, 0, Math.PI)
            .quadraticCurveTo(x - r * 1.1, y - r * 0.6, x, y - r * 2.4)
            .fill({ color: INK })
            .stroke({ color: PAPER, width: skin.stroke.hair });
          break;
        }
        case "iris":
          break;
      }
    }
    for (let i = gi; i < this.guardPool.length; i++) this.guardPool[i]!.visible = false;
    for (let i = si; i < this.stampPool.length; i++) this.stampPool[i]!.visible = false;
    this.drawCurtain(t, fx, spots, stage);
  }

  /** The loss: an ink iris closes on Augie's head and stays closed (§8.5 `encounterEnded` loss). */
  private drawCurtain(t: number, fx: readonly Fx[], spots: ReadonlyMap<Who, Spot>, stage: { readonly width: number; readonly height: number }): void {
    const iris = fx.find((f) => f.kind === "iris" && t >= f.t0);
    const c = this.curtain.clear();
    if (iris === undefined) return;
    const sp = spots.get(iris.who);
    const cx = sp?.x ?? stage.width / 2;
    const cy = sp?.headY ?? stage.height / 2;
    const far = Math.hypot(Math.max(cx, stage.width - cx), Math.max(cy, stage.height - cy));
    const u = iris.t1 <= iris.t0 ? 1 : Math.min(1, (t - iris.t0) / (iris.t1 - iris.t0));
    const r = far * (1 - ease.inOut(u));
    if (r >= far) return;
    // The ink outside the opening, as one wide ring: a hole cut larger than its shape fills the whole shape.
    const outer = far + 16;
    c.circle(cx, cy, (r + outer) / 2).stroke({ color: INK, width: outer - r });
  }
}
