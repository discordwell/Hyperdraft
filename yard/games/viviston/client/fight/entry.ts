// How a boss comes (asked for so, 2026-12-23): an empty sky and no sound, its shadow over her, and then the ship itself out
// of the top of the picture, slow and heavy. What is written of it comes as it rests. A press cuts all of it. It is given
// the board's clock and keeps none of its own.

import type { Spot } from "./arms-types.ts";
import { picture, ship } from "./foes.ts";

/** Seconds since the board was there, at the normal pace. It follows its shadow so closely that this is still at her tail. */
const FALLS = 0.6, PASSES = 0.9, PUSHES = 1.35;
/** Its way in is that of a weight that is caught: how fast it is spent, and how fast it gives. It goes some 2 % too far, once, and there it stands still for a moment: that is where the board takes it over. */
const SPENT = 3.7, GIVES = 3, OVER = PUSHES + Math.PI / GIVES;
/** Whoever comes with it sets out so long after it. */
const COMPANY = 0.2;
/** Her hands draw in one after the other, the nearest to it first; for so long; and hang again. */
const APART = 0.05, IN = 0.3, STAY = 0.65, OUT = 0.5;
/** How much of her light it takes, and how much wider than the page the shadow is. */
const DARK = 0.64, WIDE = 1.7;

const share = (x: number): number => Math.max(0, Math.min(1, x));
const ease = (x: number): number => { const k = share(x); return k * k * (3 - 2 * k); };
const paper = (w: number, h: number): CanvasRenderingContext2D => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c.getContext("2d") as CanvasRenderingContext2D; };

export class Entry {
  /** The great one. */
  readonly id: string;
  private readonly kind: string;
  /** What every length is multiplied by: the player's own pace. */
  private readonly quick: number;
  private began: number | null = null;
  private pushed = false;
  /** Its own painted outline, if it has one. */
  private readonly own: () => HTMLImageElement | null;
  constructor(id: string, kind: string, quick: number, own: () => HTMLImageElement | null = () => null) { this.id = id; this.kind = kind; this.quick = quick; this.own = own; }

  private t(now: number): number { return (now - (this.began ??= now)) / this.quick; }
  over(now: number): boolean { return this.t(now) >= OVER; }
  /** What is written on the board may come: it is as good as at rest. */
  written(now: number): boolean { return this.t(now) >= OVER - 0.1; }
  /** Once: it begins to push in, or somebody has cut it short of that. */
  pushes(now: number, cut = false): boolean { if (this.pushed || (!cut && this.t(now) < PUSHES)) return false; return (this.pushed = true); }
  /** How far a ship still is from its place, 1 out of the picture to 0; null: it goes there by itself. `rides`: it is a part of the great one, or hangs on it. */
  off(id: string, rides: boolean, now: number): number | null {
    const t = this.t(now) - PUSHES;
    if (id === this.id || rides) return t <= 0 ? 1 : Math.exp(-SPENT * t) * (Math.cos(GIVES * t) + (SPENT / GIVES) * Math.sin(GIVES * t));
    return t < COMPANY ? 1 : null;
  }
  /** How far a hand is drawn in, 0 to 1: the `i`th from the ship. */
  draws(i: number, now: number): number { const t = this.t(now) - PUSHES - 0.1 - i * APART; return ease(t / IN) * (1 - ease((t - STAY) / OUT)); }

  // ---- the shadow ----
  /** Where she and her arms are in the window, small: nothing else there can have a shadow on it. */
  private lit: CanvasRenderingContext2D | null = null; private asked = false; private cast: HTMLCanvasElement | null = null; private laid: CanvasRenderingContext2D | null = null;
  /** Looks at her for as long as it falls, for she moves. What she has drawn is there to be read only until the page shows it: after her own drawing, in the same frame. */
  looks(w: number, h: number, now: number, seen: () => readonly (HTMLCanvasElement | null)[]): void {
    const t = this.t(now) - FALLS; if (this.asked || t < -0.1 || t > PASSES || seen()[0] == null) return;
    this.asked = true;
    setTimeout(() => requestAnimationFrame(() => {
      this.asked = false; this.lit ??= paper(w / 4, h / 4);
      // What was seen before goes little by little: should she not be there to be read once, the shadow doesn't blink.
      const g = this.lit; g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over";
      for (const c of seen()) { if (c === null || c.width < 2) continue; const at = c.getBoundingClientRect(); g.drawImage(c, at.left / 4, at.top / 4, at.width / 4, at.height / 4); }
    }), 0);
  }
  /** Its own outline, black and without an edge: drawn small, and small again. */
  private shape(): HTMLCanvasElement {
    if (this.cast !== null) return this.cast;
    const im = this.own() ?? picture(`foe/${this.kind}`), k = im === null ? 1 : im.naturalHeight / im.naturalWidth, /* a painted one keeps its points */ n = this.own() === null ? 1 : 3, a = paper(56 * n, (56 * k + 8) * n), b = paper(224 * n, (224 * k + 32) * n);
    if (im !== null) a.drawImage(im, 4 * n, 4 * n, 48 * n, 48 * n * k); else { a.translate(28, 32); ship(a, this.kind, 22); }
    a.globalCompositeOperation = "source-in"; a.fillStyle = "#04080c"; a.setTransform(1, 0, 0, 1, 0, 0); a.fillRect(0, 0, a.canvas.width, a.canvas.height);
    b.imageSmoothingQuality = "high"; b.drawImage(a.canvas, 0, 0, b.canvas.width, b.canvas.height);
    return (this.cast = b.canvas);
  }
  /** It goes over her from her head to her tail. */
  shadow(g: CanvasRenderingContext2D, w: number, h: number, now: number): void {
    const q = (this.t(now) - FALLS) / PASSES; if (q <= 0 || q >= 1 || this.lit === null) return;
    const c = this.shape(), wide = WIDE * w, tall = Math.max((wide * c.height) / c.width, 1.25 * h), l = (this.laid ??= paper(w / 4, h / 4)), { width, height } = l.canvas;
    l.globalCompositeOperation = "copy"; l.drawImage(this.lit.canvas, 0, 0);
    l.globalCompositeOperation = "source-in"; l.drawImage(c, (w - (w + wide) * q) / 4, (0.56 * h - tall / 2) / 4, wide / 4, tall / 4);
    g.save(); g.globalAlpha = DARK; g.imageSmoothingQuality = "high"; g.drawImage(l.canvas, 0, 0, width, height, 0, 0, w, h); g.restore();
  }
}
