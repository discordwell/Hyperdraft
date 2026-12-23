// A boss breaks, and pieces of its hull come past close to the eye: out of the break, larger the nearer they are, and gone over the edge of the window.
// They are cut from its own painted wreck while the fight still goes on, so nothing is made in the moment they are seen.

import type { Spot } from "./arms-types.ts";
import { shown } from "./hulls.ts";

/** One piece cut out twice: far from the eye, and so near that it is out of focus. */
type Shard = { readonly far: HTMLCanvasElement; readonly near: HTMLCanvasElement };
/** `way`: where it goes, in radians. `side`: how far from the eye it passes, in heights of the window. */
type Flight = { readonly shard: number; readonly way: number; readonly side: number; readonly big: number; readonly spin: number; readonly lean: number; readonly after: number; readonly long: number };

const SIDE = 256;
/** Where in the picture of the wreck each is cut from, in its width and height. */
const CUTS: readonly (readonly [x: number, y: number])[] = [[0.34, 0.5], [0.5, 0.42], [0.66, 0.52]];
/** Two go wide and early, one passes close and late: no two are abreast, and none of them crosses her blood or the button of the turn while it can be read. */
const FLIGHTS: readonly Flight[] = [
  { shard: 0, way: 3.0, side: 0.075, big: 0.1, spin: 2.1, lean: 0.4, after: 0, long: 0.62 },
  { shard: 1, way: -0.32, side: 0.07, big: 0.085, spin: -2.8, lean: 2.2, after: 0.05, long: 0.7 },
  { shard: 2, way: 1.9, side: 0.05, big: 0.12, spin: 1.5, lean: 4.1, after: 0.1, long: 0.78 },
  { shard: 0, way: -2.5, side: 0.09, big: 0.06, spin: -3.4, lean: 5.2, after: 0.03, long: 0.52 },
  { shard: 1, way: 0.75, side: 0.085, big: 0.07, spin: 3.1, lean: 1.2, after: 0.13, long: 0.6 },
];
/** At the end of its way it is so many times as near as at the break. */
const NEAR = 13;
const smooth = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function cut(im: HTMLImageElement, [cx, cy]: readonly [number, number], n: number): Shard {
  const soft = (blur: number): HTMLCanvasElement => {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = c.height = SIDE;
    if (g === null) return c;
    // A torn edge: no two corners are as far out.
    const torn = document.createElement("canvas"), t = torn.getContext("2d");
    torn.width = torn.height = SIDE;
    if (t === null) return c;
    t.beginPath();
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * Math.PI, r = SIDE * (0.24 + 0.17 * (((i * 7 + n * 5) % 9) / 8)); t.lineTo(SIDE / 2 + Math.cos(a) * r, SIDE / 2 + Math.sin(a) * r); }
    t.clip();
    const w = SIDE * 1.9, h = (w * im.naturalHeight) / im.naturalWidth;
    t.drawImage(im, SIDE / 2 - cx * w, SIDE / 2 - cy * h, w, h);
    g.filter = `blur(${blur}px) brightness(.72)`;
    g.drawImage(torn, 0, 0);
    return c;
  };
  return { far: soft(1.2), near: soft(7) };
}

export class Past {
  private kind: string | null = null;
  private shards: readonly Shard[] = [];
  private flying: { readonly at: Spot; readonly from: number } | null = null;
  /** A boss is there: its pieces are cut while nobody waits for them. */
  ready(kind: string, id: string): void {
    if (this.kind === kind) return;
    this.kind = kind;
    void shown(kind, id, 520, 390).then(async (url) => { const im = new Image(); im.src = url; await im.decode(); this.shards = CUTS.map((at, n) => cut(im, at, n)); }).catch(() => undefined);
  }
  breaks(at: Spot, from: number): void { if (this.shards.length > 0) this.flying = { at, from }; }
  clear(): void { this.flying = null; }
  /** `h`: the height of the window. */
  draw(g: CanvasRenderingContext2D, now: number, h: number): void {
    const { flying } = this;
    if (flying === null) return;
    let left = false;
    for (const f of FLIGHTS) {
      const u = (now - flying.from - f.after) / f.long, shard = this.shards[f.shard];
      if (u < 1) left = true;
      if (u <= 0 || u >= 1 || shard === undefined) continue;
      // It comes at one pace: what is as far as this seems to stand, and what is near is past at once.
      const near = 1 / (1 - (1 - 1 / NEAR) * u), out = f.side * h * near, size = f.big * h * near, blurred = smooth(3, 7, near);
      g.save();
      g.translate(flying.at.x + Math.cos(f.way) * out, flying.at.y + Math.sin(f.way) * out); g.rotate(f.lean + f.spin * u);
      const alpha = smooth(0, 0.12, u) * (1 - 0.55 * smooth(5, NEAR, near));
      if (blurred < 1) { g.globalAlpha = alpha * (1 - blurred); g.drawImage(shard.far, -size / 2, -size / 2, size, size); }
      if (blurred > 0) { g.globalAlpha = alpha * blurred; g.drawImage(shard.near, -size / 2, -size / 2, size, size); }
      g.restore();
    }
    if (!left) this.flying = null;
  }
}
