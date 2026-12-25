// The stage's effects: marks drawn in code over the figures, in the skin's stage tokens only (`ShellTokens.stage`). A
// hit's flash turns a figure toward the skin's flash colour; a figure gone to ink, to stone or past the light is the
// same trick toward another ink. A smear is a few speed lines, never a blur. A blow lands as a starburst outlined in
// the dark ink at the contact point, a blocked one as an arc, a shot as a star at the gun's mouth; dust rises at the
// feet. Block and statuses draw nothing here: they are the plate's and the overlay's (fx/). Pixi draws no text: numbers
// belong to the React layer.

import { Color, ColorMatrixFilter, Container, Graphics } from "pixi.js";
import type { FigureId } from "../game.ts";
import type { Fx } from "./director.ts";
import type { StageTokens } from "./light.ts";
import { DARK_K, SHADOW_ALPHA } from "./light.ts";
import { ease } from "./motion.ts";

/** How far a hit's flash turns a figure toward the flash colour, 0 to 1: lit, still itself, not a flat cut-out. */
export const FLASH_K = 0.6;
/** How far a figure gone to stone is turned toward grey. */
export const STONE_K = 0.75;

/** A CSS colour as a Pixi number (0xRRGGBB). */
export function pixiColor(css: string): number {
  return new Color(css).toNumber();
}

/**
 * The colour matrix that turns every pixel `k` of the way to one ink, keeping alpha (k = 1: the ink alone). Each colour
 * row keeps 1 - k of its own channel and adds k of the ink's.
 */
export function towardMatrix(css: string, k: number): number[] {
  const c = new Color(css);
  const keep = 1 - k;
  return [keep, 0, 0, 0, c.red * k, 0, keep, 0, 0, c.green * k, 0, 0, keep, 0, c.blue * k, 0, 0, 0, 1, 0];
}

/** A filter that paints every pixel `k` of the way to one ink, keeping alpha. */
export function fill(css: string, k = 1): ColorMatrixFilter {
  const f = new ColorMatrixFilter();
  f.matrix = towardMatrix(css, k) as typeof f.matrix;
  return f;
}

/** Stone: the figure's own light and dark kept, its colour gone, pulled toward the dark ink. */
export function stoneFill(dark: string): ColorMatrixFilter {
  const c = new Color(dark);
  const k = STONE_K;
  // Each channel: the pixel's grey (its luminance) kept 1 - k, the ink's channel added k.
  const row = (ink: number) => [0.3 * (1 - k), 0.59 * (1 - k), 0.11 * (1 - k), 0, ink * k];
  const f = new ColorMatrixFilter();
  const m: number[] = [...row(c.red), ...row(c.green), ...row(c.blue), 0, 0, 0, 1, 0];
  f.matrix = m as typeof f.matrix;
  return f;
}

/**
 * The filters every figure shares, made once a stage: the hit's flash, solid ink, stone, a figure past the light, the
 * split's two tints.
 */
export type Fills = { readonly flash: ColorMatrixFilter; readonly ink: ColorMatrixFilter; readonly stone: ColorMatrixFilter; readonly dark: ColorMatrixFilter; readonly splitA: ColorMatrixFilter; readonly splitB: ColorMatrixFilter };

export function makeFills(t: StageTokens): Fills {
  return { flash: fill(t.flash, FLASH_K), ink: fill(t.dark), stone: stoneFill(t.dark), dark: fill(t.dark, DARK_K), splitA: fill(t.rim, 0.7), splitB: fill(t.flash, 0.7) };
}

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
 * Where a figure stands this frame, for marks drawn over it. `tip`: where the drawing it shows reaches furthest toward
 * the other side (a contact pose's weapon end), or null.
 */
/**
 * `front`: its rest drawing's front edge. `skin`: where a blow meets it, the front edge of the drawing it is struck in
 * where that stands further back. Regression (played, 2026-12-21): a running dog's struck drawing sits up, half as long as
 * its stride, and the blow's star burst on the open ground before it. `across`: how far the drawing it shows reaches left
 * and right at the height `y`, null where nothing of it is; absent until that drawing is in. `laid`: how its drawing is
 * laid about its feet just now, for a mark that goes with it.
 */
export type Spot = { readonly x: number; readonly feetY: number; readonly chestY: number; readonly headY: number; readonly front: number; readonly skin: number; readonly width: number; readonly height: number; readonly side: 1 | -1; readonly tip: { readonly x: number; readonly y: number } | null; readonly across?: (y: number) => readonly [left: number, right: number] | null; readonly laid?: Laid };
/** `x`, `y`: its feet; `turn` and `lean` radians (rig.ts `Sample` `rotation`, `skew`); `tall`: how high it is of what is drawn; `bows`: scenery.ts `Carry`. */
type Laid = { readonly x: number; readonly y: number; readonly turn: number; readonly lean: number; readonly tall: number; readonly bows: number };
type Point = { readonly x: number; readonly y: number };

/** How far the scenery has a point of its drawing down, `x` px right of its feet: at its front all of `bows`, or, where its hind end goes down, at that. */
const bowed = ({ width, side }: Spot, { bows }: Laid, x: number): number => Math.abs(bows) * Math.min(1, Math.max(0, 0.5 + (Math.sign(bows) * side * x) / Math.max(1, width)));

/** The spot of a figure's drawing that is at `p` on the stage; and where that spot is, once the figure is laid another way. */
function spotOn(sp: Spot, on: Laid, p: Point): Point {
  const [dx, dy] = [p.x - on.x, p.y - on.y];
  const x = Math.cos(on.turn) * dx + Math.sin(on.turn) * dy, y = Math.cos(on.turn) * dy - Math.sin(on.turn) * dx;
  // Laid leaning, what is up over its feet is that much to the side and lower.
  const up = y / Math.cos(on.lean), across = x + Math.sin(on.lean) * up;
  return { x: across, y: (up - bowed(sp, on, across)) / on.tall };
}
function whereIs(sp: Spot, on: Laid, q: Point): Point {
  const up = q.y * on.tall + bowed(sp, on, q.x);
  const x = q.x - Math.sin(on.lean) * up, y = Math.cos(on.lean) * up;
  return { x: on.x + Math.cos(on.turn) * x - Math.sin(on.turn) * y, y: on.y + Math.sin(on.turn) * x + Math.cos(on.turn) * y };
}

/** How far from a figure's middle toward its front a blow from over it lands (`Fx` `over`). Regression (a player's look, 2026-12-22): shot from the train above, the first of two foes standing close had the star burst on the second. */
const ON_BODY = 0.3;

/**
 * Where a blow lands that no weapon's end marks: at its victim's front, or, from over it, on its body, as wide as the
 * drawing it is struck in is at that height. Regression (a player's look, 2026-12-24): a crane's arm is flung up and
 * back as it is hit, and the star burst in the air where the arm had been.
 */
export function landsOn(f: Pick<Extract<Fx, { kind: "impact" | "guard" }>, "high" | "over">, sp: Spot): { readonly x: number; readonly y: number } {
  const y = sp.feetY - sp.height * f.high;
  if (f.over !== true) return { x: sp.skin, y };
  const x = sp.x + (sp.skin - sp.x) * ON_BODY;
  const [left, right] = sp.across?.(y) ?? [x, x];
  return { x: Math.min(right, Math.max(left, x)), y };
}

/** How far inside its drawing's far end a star in it has its middle, in px at 1440 wide. */
const IN_STAR = 24;
/** How much larger than its number's own star a blow built up to its fullest bursts. */
const BUILT_UP = 1.6;

/** Passing marks over the figures, redrawn each frame from the director's data. */
export class FxLayer {
  readonly root = new Container();
  private readonly lines = new Graphics();
  private readonly ink: number;
  private readonly paper: number;
  private readonly dust: number;
  private readonly heart: number | null;
  /**
   * A blow's mark struck with a contact pose stands where its weapon ended when first drawn, while the striker recoils.
   */
  private readonly struck = new WeakMap<Fx, { readonly x: number; readonly y: number }>();
  /** The spot of its victim's drawing that a mark which goes with him burst on. */
  private readonly on = new WeakMap<Fx, Point>();

  constructor(tokens: StageTokens) {
    this.root.addChild(this.lines);
    this.ink = pixiColor(tokens.dark);
    this.paper = pixiColor(tokens.flash);
    this.dust = pixiColor(tokens.shade);
    this.heart = tokens.heart === undefined ? null : pixiColor(tokens.heart);
  }

  /** Draws this frame's passing marks. `reduced` draws no moving mark. At rest it draws nothing. */
  draw(t: number, fx: readonly Fx[], spots: ReadonlyMap<FigureId, Spot>, stage: { readonly width: number }, reduced: boolean): void {
    const L = this.lines.clear();
    const k = stage.width / 1440;
    const INK = this.ink;
    const PAPER = this.paper;
    for (const f of fx) {
      const sp = spots.get(f.who);
      if (sp === undefined || t < f.t0 || t >= f.t1) continue;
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
        case "impact": {
          // Full for two frames at 30 a second, then shrinking to nothing, with lines flying out from it; a killing
          // blow's throws flecks out along the blow. A heavy rim and its heart keep it plain on the victim's flash.
          const e = t - f.t0;
          const full = 67;
          const grow = e < full ? 1 : Math.max(0, 1 - (e - full) / Math.max(1, f.t1 - f.t0 - full));
          const { x, y } = this.goes(f, sp, this.at(f, sp, spots, k) ?? landsOn(f, sp));
          // A blow the game built up to bursts as much larger, as it does on a stage of models (cinema/marks.ts).
          const size = f.size * (1 + BUILT_UP * (f.force ?? 0));
          const r = f.starred === true ? 0 : size * k * grow;
          if (r > 0.5) {
            L.poly(star(x, y, r, 0.42, 7, e * 0.002)).fill({ color: PAPER }).stroke({ color: INK, width: Math.max(2.5, 4 * k), join: "miter" });
            // A heart of a game's own is larger, on a small one all but the rim: there the ink covers what paper is left.
            if (this.heart === null) L.poly(star(x, y, r * 0.42, 0.5, 7, e * 0.002 + 0.2)).fill({ color: INK });
            else L.poly(star(x, y, Math.min(0.68 * r, 0.42 * r + 5 * k), 0.46, 7, e * 0.002)).fill({ color: this.heart });
          }
          const fly = Math.min(1, e / 140);
          if (fly < 1) {
            const r0 = size * k * (1.1 + 0.9 * ease.out(fly));
            const len = size * k * 0.7 * (1 - fly);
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
          // An arc where Block stopped it, facing the blow, drawn from its own start (an arc goes on from the last
          // point drawn, and after a striker's speed lines it drew a line across the stage).
          const { x, y } = this.at(f, sp, spots, k) ?? landsOn(f, sp);
          const r = Math.max(14, sp.height * 0.09);
          const a0 = f.toward === 1 ? Math.PI * 0.6 : -Math.PI * 0.4;
          const sx = x + Math.cos(a0) * r;
          const sy = y + Math.sin(a0) * r;
          L.moveTo(sx, sy).arc(x, y, r, a0, a0 + Math.PI * 0.8).stroke({ color: INK, width: Math.max(5, 7 * k), cap: "round" });
          L.moveTo(sx, sy).arc(x, y, r, a0, a0 + Math.PI * 0.8).stroke({ color: PAPER, width: Math.max(2.5, 3.5 * k), cap: "round" });
          break;
        }
        case "muzzle": {
          const x = sp.front + sp.side * 6 * k;
          const y = sp.feetY - sp.height * 0.62;
          L.poly(star(x, y, 18 * k, 0.35, 6, 0)).fill({ color: PAPER }).stroke({ color: INK, width: Math.max(1.5, 2 * k) });
          break;
        }
        case "shot": {
          // Its star as it leaves; the flat stage shows no more of it.
          if (t < f.t0 || t > f.t0 + 80) break;
          L.poly(star(sp.front + sp.side * 6 * k, sp.feetY - sp.height * 0.62, 18 * k, 0.35, 6, 0)).fill({ color: PAPER }).stroke({ color: INK, width: Math.max(1.5, 2 * k) });
          break;
        }
        case "tracer": {
          const to = spots.get(f.to);
          if (to === undefined) break;
          L.moveTo(sp.front + sp.side * 18 * k, sp.feetY - sp.height * 0.62)
            .lineTo(to.front, to.chestY)
            .stroke({ color: INK, width: Math.max(1.5, 2 * k) });
          break;
        }
        case "throw": {
          // A thing thrown, spinning along an arc from the thrower's hand to its victim's chest.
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
          const hw = 4 * k;
          const hl = 10 * k;
          L.poly([x - c * hl - s * hw, y - s * hl + c * hw, x + c * hl - s * hw * 0.6, y + s * hl + c * hw * 0.6, x + c * hl + s * hw * 0.6, y + s * hl - c * hw * 0.6, x - c * hl + s * hw, y - s * hl - c * hw])
            .fill({ color: INK })
            .stroke({ color: PAPER, width: 1.5 });
          break;
        }
        case "dust": {
          if (reduced) break;
          // Three puffs in the shade's ink, growing and fading.
          const u = Math.min(1, (t - f.t0) / (f.t1 - f.t0));
          const half = (sp.width / 2) * f.size;
          const g = half * (0.3 + 0.7 * ease.out(u));
          for (const dx of [-0.55, 0, 0.55]) L.ellipse(sp.x + dx * half, sp.feetY - g * 0.12, g * 0.45, g * 0.16).fill({ color: this.dust, alpha: SHADOW_ALPHA * 0.5 * (1 - u) });
          break;
        }
      }
    }
  }

  /**
   * Where a mark struck with a contact pose stands, as first drawn: its striker's weapon end; or, for a blow from
   * across the stage whose weapon ends short of its victim, on the victim's front at the weapon's height. Null for any
   * other mark.
   */
  private at(f: Extract<Fx, { kind: "impact" | "guard" }>, victim: Spot, spots: ReadonlyMap<FigureId, Spot>, k: number): { readonly x: number; readonly y: number } | null {
    const was = this.struck.get(f);
    if (was !== undefined) return was;
    const by = f.by == null ? undefined : spots.get(f.by);
    if (by === undefined || by.tip === null) return null;
    const { tip } = by;
    if (f.kind === "impact" && f.starred === true) {
      const star = { x: tip.x - by.side * IN_STAR * k, y: tip.y };
      this.struck.set(f, star);
      return star;
    }
    const short = (tip.x - victim.front) * victim.side > 0;
    const top = victim.feetY - victim.height * 0.9;
    const low = victim.feetY - victim.height * 0.2;
    const at = { x: short ? victim.front : tip.x, y: Math.min(low, Math.max(top, tip.y)) };
    this.struck.set(f, at);
    return at;
  }

  /** Where a mark that bursts at `p` is now, if it goes with its victim (`Fx` `goes`); any other stays at `p`. */
  private goes(f: Extract<Fx, { kind: "impact" }>, victim: Spot, p: Point): Point {
    if (f.goes !== true || victim.laid === undefined) return p;
    const on = this.on.get(f);
    if (on !== undefined) return whereIs(victim, victim.laid, on);
    this.on.set(f, spotOn(victim, victim.laid, p));
    return p;
  }

  /** Every mark drawn now, as boxes on the canvas, for the probe: none at rest. */
  marks(): { readonly x: number; readonly y: number; readonly w: number; readonly h: number }[] {
    const b = this.lines.getBounds();
    return b.width > 0 && b.height > 0 ? [{ x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }] : [];
  }
}
