// Stage effects (SPEC §8.1): marks drawn in code over the figures, in the
// skin's inks only. The hit flash turns a figure's own silhouette toward paper
// (all the way in skin A, half way in B, where it stays a painting); solid ink
// is the same trick in ink. A smear is a few ink speed lines, never a blur.
// A status lands as a stamp. A blow lands as a paper starburst outlined in ink
// at the contact point, a blocked one as a paper arc, a shot as a star at the
// gun's mouth; dust rises at the feet (notes/motion-design.md 4.9; the owner,
// 2026-12-07, BRIEF 5.16). Block draws nothing here: it is the shield at the
// left of its owner's plate (ui-v2 D6), and a hit it takes says so in the pop
// over the plate (screen look 1, defect 4: a shield drawn in front of a figure
// stood on its neighbour in a row). Pixi draws no text: numbers belong to the
// React layer.

import type { StatusId } from "@yard/core";
import { ColorMatrixFilter, Container, Graphics, Sprite, Texture } from "pixi.js";
import { svgUrl } from "../shared/assets/draw/seed.ts";
import { STATUS_SYMBOL, SYMBOLS } from "../shared/theme/symbols.ts";
import { pixiColor, skin } from "../shared/theme/skin.ts";
import type { Fx, Who } from "./director.ts";
import { IRIS, beat } from "./director.ts";
import { ease } from "./motion.ts";
import { hash01 } from "./rig.ts";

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
/** The dark a lost fight ends in: the page's own (theme/css.ts `.dark`: ink at 0.18 of its light and 0.4 of its colour), as Room 9 begins. */
const DARK = ((r, g, b) => {
  const grey = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return [r, g, b].reduce((sum, c) => sum * 256 + Math.round(0.18 * (grey + 0.4 * (c - grey))), 0);
})((INK >> 16) & 255, (INK >> 8) & 255, INK & 255);
const PAPER = pixiColor(skin.color.paper);
const DUST = pixiColor(skin.stage.shadow);

/** A starburst's points: `n` spikes from `r` out, `r * inner` in, the first pointing along `turn` radians. */
function star(x: number, y: number, r: number, inner: number, n: number, turn: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = turn + (i * Math.PI) / n;
    const d = i % 2 === 0 ? r : r * inner;
    out.push(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  return out;
}

/**
 * Where a figure stands this frame, for marks drawn over it. `tip`: where what it strikes with ends (actors.ts
 * `tip`), or null.
 */
export type Spot = { readonly x: number; readonly feetY: number; readonly chestY: number; readonly headY: number; readonly front: number; readonly width: number; readonly height: number; readonly side: 1 | -1; readonly tip: { readonly x: number; readonly y: number } | null };

const stampTextures = new Map<string, Texture>();

/** A stamp's face: an ink disc with a paper rim and the glyph in paper (SPEC §9.5), rasterized once. */
function stampTexture(glyph: StatusId): Texture {
  let t = stampTextures.get(glyph);
  if (t !== undefined) return t;
  const ink = skin.color.ink;
  const paper = skin.color.paper;
  // The status's symbol from the combat screen's table, in paper on the ink disc; its cut lines take the disc's ink.
  const body = SYMBOLS[STATUS_SYMBOL[glyph]].svg.replaceAll("var(--cut)", ink);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="-4 -4 32 32"><circle cx="12" cy="12" r="14.5" fill="${ink}" stroke="${paper}" stroke-width="2"/><g transform="translate(3 3) scale(0.75)" fill="${paper}" color="${paper}">${body}</g></svg>`;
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

let puff: Texture | null = null;

/** A puff of smoke in the colour of paper: a few soft rounds, denser on one side, rasterized once. */
export function puffTexture(): Texture {
  if (puff !== null) return puff;
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const g = c.getContext("2d");
  for (const [x, y, r, a] of [[48, 48, 38, 0.6], [34, 40, 26, 0.55], [60, 36, 24, 0.5], [56, 60, 26, 0.4]] as const) {
    const soft = g?.createRadialGradient(x, y, r * 0.2, x, y, r);
    if (g == null || soft === undefined) break;
    soft.addColorStop(0, `color-mix(in srgb, ${skin.color.paper} ${a * 100}%, transparent)`);
    soft.addColorStop(1, `color-mix(in srgb, ${skin.color.paper} 0%, transparent)`);
    g.fillStyle = soft;
    g.fillRect(0, 0, 96, 96);
  }
  return (puff = Texture.from(c));
}

/** How much a shot lights the whole picture at `t`: 0 is by the lamp alone. */
export const litAt = (t: number, fx: readonly Fx[]): number => Math.max(0, ...fx.map((f) => (f.kind === "glare" && t >= f.t0 && t < f.t1 ? f.by : 0)));

/** Persistent and passing marks over the figures, redrawn each frame from the director's data. */
export class FxLayer {
  readonly root = new Container();
  private readonly lines = new Graphics();
  private readonly stamps = new Container();
  private readonly curtain = new Graphics();
  private readonly stampPool: Sprite[] = [];
  private readonly puffs = new Container();
  private readonly puffPool: Sprite[] = [];
  /** Where a mark stood when it was first drawn, and stays while whoever made it draws back. */
  private readonly struck = new WeakMap<Fx, { readonly x: number; readonly y: number }>();
  /** How far from the feet of the one struck a blow's mark was as it fell: it is stuck to him, and goes where he goes. */
  private readonly stuck = new WeakMap<Fx, { readonly x: number; readonly y: number }>();
  /** Where the last blow on each of them is marked, and since when. */
  private readonly onWhom = new Map<Who, { readonly t: number; readonly x: number; readonly y: number }>();

  constructor() {
    // A mark of many points is drawn with a program of its own, which the browser would build while the first blow of a
    // fight stands still for it: up to 650 ms. In the batch it is drawn with what has drawn the place.
    this.lines.context.batchMode = this.curtain.context.batchMode = "batch";
    this.root.addChild(this.puffs, this.lines, this.stamps, this.curtain);
  }

  private puffAt(i: number): Sprite {
    let s = this.puffPool[i];
    if (s === undefined) {
      s = new Sprite(puffTexture());
      s.anchor.set(0.5);
      this.puffPool.push(s);
      this.puffs.addChild(s);
    }
    s.visible = true;
    return s;
  }

  private stampAt(i: number, glyph: StatusId): Sprite {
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

  /** Draws this frame's passing marks. `reduced` draws every mark at rest, with no motion (§8.1). At rest it draws nothing. */
  draw(t: number, fx: readonly Fx[], spots: ReadonlyMap<Who, Spot>, stage: { readonly width: number; readonly height: number }, reduced: boolean): void {
    const L = this.lines.clear();
    let si = 0;
    const k = stage.width / 1440;
    // The lamp's dip lies over the picture and under the marks: the deepest of them, never two on each other.
    let dark = 0;
    for (const f of fx) {
      if (f.kind !== "veil" || t < f.t0 || t >= f.t1) continue;
      const back = Math.max(0, (t - f.t0 - f.holds) / Math.max(1, f.t1 - f.t0 - f.holds));
      dark = Math.max(dark, f.dark * (1 - ease.inOut(back)));
    }
    if (dark > 0) L.rect(-stage.width, -stage.height, stage.width * 3, stage.height * 3).fill({ color: INK, alpha: dark });
    let puffs = 0;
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
        case "stamp": {
          const s = this.stampAt(si++, f.glyph);
          const size = Math.max(36, sp.height * 0.22);
          const land = f.t0 + beat.stampLand;
          const drop = f.t1 - beat.stampDrop;
          let k = 1;
          // On a person's chest; over a low figure (a rat).
          let y = sp.height < 120 ? sp.feetY - sp.height - size * 0.6 : sp.chestY;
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
        case "impact": {
          // Full for two frames at 30 a second, then shrinking to nothing, with ink lines flying out from it; a kill's
          // throws ink flecks out along the blow. A heavy ink rim and an ink heart keep it plain on the victim's paper
          // flash (the motion look: the thin-rimmed paper star vanished into the flash for its first two frames).
          const e = t - f.t0;
          const full = 67;
          const grow = e < full ? 1 : Math.max(0, 1 - (e - full) / Math.max(1, f.t1 - f.t0 - full));
          const { x, y } = this.at(f, sp, spots);
          const r = f.size * k * grow;
          if (r > 0.5) {
            L.poly(star(x, y, r, 0.42, 7, e * 0.002)).fill({ color: PAPER }).stroke({ color: INK, width: Math.max(2.5, 4 * k), join: "miter" });
            L.poly(star(x, y, r * 0.42, 0.5, 7, e * 0.002 + 0.2)).fill({ color: INK });
          }
          const fly = Math.min(1, e / 140);
          if (fly < 1) {
            const r0 = f.size * k * (1.1 + 0.9 * ease.out(fly));
            const len = f.size * k * 0.7 * (1 - fly);
            for (let i = 0; i < 8; i++) {
              const a = (i * Math.PI) / 4 + 0.39;
              L.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0).lineTo(x + Math.cos(a) * (r0 + len), y + Math.sin(a) * (r0 + len));
            }
            L.stroke({ color: INK, width: Math.max(2, 3 * k), cap: "round" });
          }
          if (f.kill) {
            const u = Math.min(1, e / (f.t1 - f.t0));
            for (let i = 0; i < 6; i++) {
              const a = (f.toward === 1 ? 0 : Math.PI) + (i - 2.5) * 0.42;
              const d = (8 + 30 * ease.out(u)) * k;
              L.circle(x + Math.cos(a) * d, y + Math.sin(a) * d - 10 * k * u * (1 - u), Math.max(1, 3 * k * (1 - u))).fill({ color: INK });
            }
          }
          break;
        }
        case "guard": {
          // A paper arc where Block stopped it, facing the blow.
          const { x, y } = this.at(f, sp, spots);
          const r = Math.max(14, sp.height * 0.09);
          const a0 = f.toward === 1 ? Math.PI * 0.6 : -Math.PI * 0.4;
          // From the arc's own start: an arc goes on from the last point drawn, and after a striker's speed lines it
          // drew an ink line across the stage from the striker to the guard (the fix stage, Hale's blow on a Block).
          const sx = x + Math.cos(a0) * r;
          const sy = y + Math.sin(a0) * r;
          L.moveTo(sx, sy).arc(x, y, r, a0, a0 + Math.PI * 0.8).stroke({ color: INK, width: Math.max(5, 7 * k), cap: "round" });
          L.moveTo(sx, sy).arc(x, y, r, a0, a0 + Math.PI * 0.8).stroke({ color: PAPER, width: Math.max(2.5, 3.5 * k), cap: "round" });
          break;
        }
        case "muzzle": {
          const { x, y } = this.mouth(f, sp);
          L.poly(star(x, y, 45 * k, 0.35, 7, f.t0 * 0.01)).fill({ color: PAPER }).stroke({ color: INK, width: Math.max(2.5, 4 * k), join: "miter" });
          break;
        }
        case "smoke": {
          // Three puffs, one after another, that rise from where the gun spoke, spread and thin out.
          const { x, y } = this.mouth(f, sp);
          for (const [i, dx] of [0, 13, -9].entries()) {
            const u = (t - f.t0 - i * 80) / (f.t1 - f.t0 - i * 80);
            if (u <= 0 || u >= 1) continue;
            const p = this.puffAt(puffs++);
            p.position.set(x + (dx * u + sp.side * 10 * u) * k, y - (4 + 64 * ease.out(u)) * k);
            p.width = p.height = (26 + 54 * ease.out(u)) * k;
            p.rotation = i * 2 + u * 0.6;
            p.alpha = 0.85 * (1 - u) * Math.min(1, u * 8);
          }
          break;
        }
        case "tracer": {
          const to = spots.get(f.to);
          if (to === undefined) break;
          const { x, y } = this.mouth(f, sp);
          for (const [color, width] of [[INK, 9], [PAPER, 4]] as const) L.moveTo(x, y).lineTo(to.front, to.chestY).stroke({ color, width: width * k });
          break;
        }
        case "bottle": {
          const to = spots.get(f.to);
          if (to === undefined || reduced) break;
          const u = Math.min(1, (t - f.t0) / Math.max(1, f.t1 - f.t0));
          const x0 = sp.front;
          const y0 = sp.feetY - sp.height * 0.7;
          const x = x0 + (to.front - x0) * u;
          const y = y0 + (to.chestY - y0) * u - 40 * k * 4 * u * (1 - u);
          const a = u * Math.PI * 3;
          const c = Math.cos(a);
          const s = Math.sin(a);
          const [hw, hl] = f.colour === undefined ? [4 * k, 10 * k] : [7 * k, 20 * k];
          L.poly([x - c * hl - s * hw, y - s * hl + c * hw, x + c * hl - s * hw * 0.6, y + s * hl + c * hw * 0.6, x + c * hl + s * hw * 0.6, y + s * hl - c * hw * 0.6, x - c * hl + s * hw, y - s * hl - c * hw])
            .fill({ color: f.colour ?? INK })
            .stroke({ color: PAPER, width: skin.stroke.hair });
          // Its fuse burns as it goes.
          if (f.colour !== undefined) L.poly(star(x + c * hl * 1.5, y + s * hl * 1.5, 9 * k, 0.4, 5, t * 0.05)).fill({ color: PAPER });
          break;
        }
        case "blast": {
          const e = t - f.t0;
          const [x, y] = [sp.x, sp.chestY];
          if (e < 90) L.poly(star(x, y, 120 * k * (1 - e / 260), 0.5, 9, f.t0 * 0.01)).fill({ color: PAPER }).stroke({ color: INK, width: Math.max(3, 6 * k), join: "miter" });
          for (let i = 0; i < 6; i++) {
            const u = (e - 30 - i * 25) / (f.t1 - f.t0 - 180);
            if (u <= 0 || u >= 1) continue;
            const a = i * 1.05 + 0.4;
            const p = this.puffAt(puffs++);
            p.position.set(x + Math.cos(a) * 85 * ease.out(u) * k, y - (Math.sin(a) * 45 * ease.out(u) + 70 * u) * k);
            p.width = p.height = (60 + 90 * ease.out(u)) * k;
            p.rotation = i * 2 + u * 0.6;
            p.alpha = 0.9 * (1 - u) * Math.min(1, u * 8);
          }
          break;
        }
        case "answer": {
          // Short strokes off it, as off a door that is knocked on: from under his hand, or from where it lies.
          if (reduced) break;
          const at = this.struck.get(f) ?? (f.hand ? sp.tip : null) ?? f.at;
          this.struck.set(f, at);
          const u = Math.min(1, (t - f.t0) / (f.t1 - f.t0));
          const r0 = (16 + 30 * f.size * ease.out(u)) * k;
          const len = 20 * f.size * k * (1 - u);
          for (let i = 0; i < 7; i++) {
            const a = (i * Math.PI * 2) / 7 + f.size;
            L.moveTo(at.x + Math.cos(a) * r0, at.y + Math.sin(a) * r0).lineTo(at.x + Math.cos(a) * (r0 + len), at.y + Math.sin(a) * (r0 + len));
          }
          L.stroke({ color: INK, width: Math.max(5, 7 * k), cap: "round" });
          for (let i = 0; i < 7; i++) {
            const a = (i * Math.PI * 2) / 7 + f.size;
            L.moveTo(at.x + Math.cos(a) * r0, at.y + Math.sin(a) * r0).lineTo(at.x + Math.cos(a) * (r0 + len), at.y + Math.sin(a) * (r0 + len));
          }
          L.stroke({ color: PAPER, width: Math.max(2.5, 3.5 * k), cap: "round" });
          break;
        }
        case "shards": {
          // Splinters thrown on along the blow and up, turning, that come down to the floor and are gone.
          const { x, y } = this.mouth(f, sp);
          const u = (t - f.t0) / (f.t1 - f.t0);
          for (let i = 0; i < 14; i++) {
            const n = (salt: number) => hash01(f.t0, i * 7 + salt);
            const px = x + (f.toward * (-30 + 190 * n(1)) * ease.out(u) + (n(2) - 0.5) * 50) * k;
            const py = Math.min(sp.feetY - 3 * k, y + ((n(3) - 0.5) * 60 - (40 + 150 * n(4)) * u + 520 * u * u) * k);
            const a = n(5) * 6.3 + (n(6) - 0.5) * 16 * u;
            const [l, w] = [(9 + 17 * n(1)) * k, (3 + 5 * n(3)) * k];
            const [c, q] = [Math.cos(a), Math.sin(a)];
            L.poly([px + c * l, py + q * l, px - q * w, py + c * w, px - c * l * 0.7, py - q * l * 0.7, px + q * w * 0.6, py - c * w * 0.6])
              .fill({ color: f.colours[i % f.colours.length]!, alpha: Math.min(1, 5 * (1 - u)) })
              .stroke({ color: INK, width: Math.max(1, 1.6 * k), alpha: Math.min(1, 5 * (1 - u)) });
          }
          break;
        }
        case "dust": {
          if (reduced) break;
          // Three puffs in the floor's shadow ink, growing and fading.
          const u = Math.min(1, (t - f.t0) / (f.t1 - f.t0));
          const half = (sp.width / 2) * f.size;
          const g = half * (0.3 + 0.7 * ease.out(u));
          for (const dx of [-0.55, 0, 0.55]) L.ellipse(sp.x + dx * half, sp.feetY - g * 0.12, g * 0.45, g * 0.16).fill({ color: DUST, alpha: skin.stage.shadowAlpha * 0.5 * (1 - u) });
          break;
        }
        case "iris":
        case "veil":
        case "glare":
        case "room":
          break;
      }
    }
    for (let i = si; i < this.stampPool.length; i++) this.stampPool[i]!.visible = false;
    for (let i = puffs; i < this.puffPool.length; i++) this.puffPool[i]!.visible = false;
    this.drawCurtain(t, fx, spots, stage);
  }

  /**
   * Where a blow's mark stands: as it fell where its striker's fist or weapon ended, which was taken to the man's body
   * (`f.aimed`), or no further into him (`victim`) than the middle of him; or, for a blow from across the room that ends
   * short of him, on his front at the weapon's height, never in the air between them. A mark with no striker (`f.by`) is on
   * his front at its own height. From then on it goes with him.
   */
  private at(f: Extract<Fx, { kind: "impact" | "guard" }>, victim: Spot, spots: ReadonlyMap<Who, Spot>): { readonly x: number; readonly y: number } {
    const on = this.stuck.get(f);
    if (on !== undefined) return { x: victim.x + on.x, y: victim.feetY + on.y };
    const at = this.falls(f, victim, spots);
    this.stuck.set(f, { x: at.x - victim.x, y: at.y - victim.feetY });
    this.onWhom.set(f.who, { t: f.t0, ...at });
    return at;
  }

  private falls(f: Extract<Fx, { kind: "impact" | "guard" }>, victim: Spot, spots: ReadonlyMap<Who, Spot>): { readonly x: number; readonly y: number } {
    const tip = f.by == null ? null : (spots.get(f.by)?.tip ?? null);
    // Where he is struck: his front, or his back from behind.
    const struck = victim.x - f.toward * Math.abs(victim.front - victim.x);
    if (tip === null) return { x: struck, y: victim.feetY - ((victim.feetY - victim.headY) / 0.9) * f.high };
    const near = f.toward === -1 ? Math.max : Math.min, far = f.toward === -1 ? Math.min : Math.max;
    const top = victim.feetY - victim.height * 0.9;
    const low = victim.feetY - victim.height * 0.2;
    return { x: f.aimed === true ? tip.x : near(victim.x, far(struck, tip.x)), y: Math.min(low, Math.max(top, tip.y)) };
  }

  /** Where the blow that fell on `who` no earlier than `since` is marked, or null when none is drawn yet: what it took, or the shield that stopped it, stands there too (encounter/fx/fx.ts). */
  struckOn(who: Who, since: number): { readonly x: number; readonly y: number } | null {
    const at = this.onWhom.get(who);
    return at === undefined || at.t < since ? null : at;
  }

  /** The mouth of the gun as it spoke: what comes out of it stays there while the gun kicks back and sinks. */
  private mouth(f: Fx, shooter: Spot): { readonly x: number; readonly y: number } {
    const at = this.struck.get(f) ?? shooter.tip ?? { x: shooter.front, y: shooter.feetY - shooter.height * 0.62 };
    this.struck.set(f, at);
    return at;
  }

  /** Every mark drawn now, as boxes on the canvas, for the probe: none at rest. */
  marks(): { readonly x: number; readonly y: number; readonly w: number; readonly h: number }[] {
    const out: { x: number; y: number; w: number; h: number }[] = [];
    for (const g of [this.lines, ...this.stampPool.filter((s) => s.visible)]) {
      const b = g.getBounds();
      if (b.width > 0 && b.height > 0) out.push({ x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) });
    }
    return out;
  }

  /** The loss: the dark closes on Augie's hat where he kneels, holds round it, and shuts (§8.5 `encounterEnded` loss). */
  private drawCurtain(t: number, fx: readonly Fx[], spots: ReadonlyMap<Who, Spot>, stage: { readonly width: number; readonly height: number }): void {
    const iris = fx.find((f): f is Extract<Fx, { readonly kind: "iris" }> => f.kind === "iris" && t >= f.t0);
    const c = this.curtain.clear();
    if (iris === undefined) return;
    const sp = spots.get(iris.who);
    const cx = sp?.x ?? stage.width / 2;
    const cy = sp?.headY ?? stage.height / 2;
    const far = Math.hypot(Math.max(cx, stage.width - cx), Math.max(cy, stage.height - cy));
    const e = t - iris.t0;
    const held = (IRIS.hat * stage.width) / 1440;
    const shuts = Math.min(1, Math.max(0, (e - IRIS.closes - IRIS.holds) / IRIS.shuts));
    const r = iris.cuts ? (e < IRIS.closes + IRIS.holds ? held : 0) : e < IRIS.closes ? held + (far - held) * (1 - ease.inOut(e / IRIS.closes)) : held * (1 - ease.in(shuts));
    if (r >= far) return;
    // The ink outside the opening, as one wide ring: a hole cut larger than its shape fills the whole shape.
    const outer = far + 16;
    c.circle(cx, cy, (r + outer) / 2).stroke({ color: DARK, width: outer - r });
  }
}
