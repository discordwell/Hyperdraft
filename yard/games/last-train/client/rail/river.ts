// The river one that goes on the water runs on (content/foes/rows.ts `Ground`), where another foe has a track of its own
// (land.ts `sideTrack`). Its far bank, its light and its near water go by with the land, each at its own row's speed; the
// water stands before her hull, and her bow and her wheel throw it up. It comes in from ahead with the land before she is
// seen, and as she falls its near end comes in the same way: her bow runs up on it, and river and all are left behind.

import { Graphics } from "pixi.js";
import { INK, NIGHT } from "../skin.tsx";
import { goesBy } from "./land.ts";
import { Pen, out, over } from "./marks.ts";
import type { Going, Standing } from "./parts.ts";
import { seed } from "./smoke.ts";

/** Her place, which the river lies by: the middle of her foot, and how large she stands there. */
type Berth = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** Shares of her height: how far over her foot the far bank is, how high the water stands on her hull, and how wide the wet edge of the land is. */
const BANK = 0.27;
const DRAUGHT = 0.055;
const EDGE = 0.028;
/** Where her hull starts and ends, and where her wheel dips, as shares of her picture's width. */
const HULL = { bow: 0.1, stern: 0.995, wheel: 0.9 } as const;
/** The land's end is at her bow this long after she falls, and the land has all of her by the end of `takes` (falls.ts `QUEEN`). */
export const GROUNDS = { ms: 650, takes: [650, 1250] } as const;
/** How many flecks of light lie on it, and how far apart they come round again, px at scale 1. */
const FLECKS = 46;
const ROUND = 2300;

const wave = (p: number): number => Math.sin(p * 0.0131) + 0.6 * Math.sin(p * 0.0293 + 1.3) + 0.3 * Math.sin(p * 0.071 + 2);

export class River {
  /** Under the figures. */
  readonly back = new Graphics();
  /** Before them. */
  readonly front = new Graphics();
  private berth: Berth | null = null;
  /** The land's clock while it comes in: from when, and how long it takes across the page. */
  private comes: { readonly at: number; readonly ms: number } | null = null;
  /** The stage's time she fell at, the train's way as the last frame of that was drawn, and how far the land has taken her since. */
  private fell: { readonly at: number; way: number; far: number } | null = null;
  private drawn = false;
  /** The land has taken all of it. */
  private past = false;

  /** The scene stands her at `berth`, null: nobody is on the water. `comes`: she is on her way, and there so many ms from now. The river stays under one who falls. */
  place(berth: Berth | null, comes: number | null, clock: number): void {
    if (berth === null) return;
    if (this.berth === null && comes !== null) this.comes = { at: clock, ms: 0.46 * comes };
    else if (comes === null) this.comes = null;
    this.berth = berth;
  }

  /** She falls at `t`, that may be yet to come. */
  grounds(t: number, way: number): void {
    if (this.berth !== null) this.fell = { at: t, way, far: 0 };
  }

  /** The row of the far bank, 0 while there is no river: nothing big of the land stands in it. */
  get shore(): number {
    return this.berth === null || this.past ? 0 : this.berth.y - BANK * this.berth.h;
  }

  clear(): void {
    this.berth = null;
    this.comes = null;
    this.fell = null;
    this.past = false;
  }

  /** The replay is skipped to its end: it is there, and whoever ran aground lies aground. */
  snap(): void {
    this.comes = null;
    if (this.fell !== null) this.fell = { ...this.fell, at: Number.NEGATIVE_INFINITY };
  }

  /** `boat`: her drawing this frame, null once she falls. `t`: the stage's time. */
  draw(g: Going, boat: Standing | null, t: number): void {
    const { back, front, berth } = this;
    if (this.drawn) {
      back.clear();
      front.clear();
    }
    this.drawn = berth !== null;
    if (berth === null) return;
    const at = { rail: g.rail, height: g.view.height, scale: g.scale };
    const top = berth.y - BANK * berth.h, foot = g.view.height + 4;
    const near = goesBy(berth.y, at);
    const pen = new Pen(back);
    let [from, to] = [g.view.left - 80, g.view.right + 80];
    if (this.comes !== null && g.moving) {
      const u = over(g.clock, this.comes.at, this.comes.ms);
      to = from + (to - from) * u;
      if (u >= 1) this.comes = null;
    }
    if (this.fell !== null) {
      const f = this.fell;
      const now = g.moving ? t - f.at : Number.POSITIVE_INFINITY;
      f.far += Math.max(0, g.way - f.way) * near * over(now, GROUNDS.takes[0], GROUNDS.takes[1] - GROUNDS.takes[0]);
      f.way = g.way;
      const bow = berth.x + (HULL.bow + 0.06 - 0.5) * berth.w;
      from = from + (bow - from) * over(now, 0, GROUNDS.ms) + f.far;
    }
    this.past = this.fell !== null && to - from < 8;
    if (to - from < 8) return;
    const night = NIGHT[g.act];
    const slow = goesBy(top, at);
    const edge = EDGE * berth.h;
    // The land's end lies slantwise, further on the nearer it is.
    const end = (x: number, y: number, side: 1 | -1): number => x + side * 0.4 * (y - top) + 0.07 * berth.h * wave(y * 5 + x * 0.02);
    const shape = (rise: number, wide: number): number[] => {
      const p: number[] = [];
      for (let x = from; x < to; x += 34) p.push(x, top - rise + 0.017 * berth.h * wave((x - g.way * slow) / g.scale));
      p.push(to, top - rise);
      for (let y = top; y <= foot; y += 30) p.push(end(to + wide, y, 1), y);
      p.push(end(to + wide, foot, 1), foot, end(from - wide, foot, -1), foot);
      for (let y = foot; y >= top; y -= 30) p.push(end(from - wide, y, -1), y);
      return p;
    };
    pen.poly(shape(edge, edge), night.foot, 0).poly(shape(0, 0), INK.slate, Math.max(1.5, 3 * g.scale));
    // The sky's low light lies under the far bank, and the deep is near.
    const inside = (x: number, y: number): boolean => x > end(from, y, -1) + edge && x < end(to, y, 1) - edge;
    const mid = (g.view.left + g.view.right) / 2;
    for (let i = 0; i < FLECKS; i++) {
      const [a, b, c] = [seed(i + 11), seed(i + 131), seed(i + 307)];
      const row = (i + 0.5) / FLECKS;
      const y = top + (0.05 + 0.93 * row ** 1.3) * (g.view.height - top);
      const by = goesBy(y, at);
      const k = by * (0.55 + 0.6 * row);
      const half = (26 + 74 * b) * k * (1 + 0.8 * g.rush);
      // Each comes round again, on its own piece of the river.
      const x = mid + ((((a * ROUND + g.way * 0.94) % ROUND) + ROUND) % ROUND - ROUND / 2) * by;
      if (!inside(x - half, y) || !inside(x + half, y)) continue;
      const h = (1.7 + 2.6 * c) * k * (1 + (g.moving ? 0.25 * Math.sin(g.clock / 300 + i) : 0));
      pen.at(x, y).poly([-half, 0, -0.4 * half, -h, 0.5 * half, -0.8 * h, half, 0, 0.4 * half, h, -0.5 * half, 0.9 * h], row < 0.22 ? night.low : c > 0.72 ? INK.brim : c > 0.4 ? INK.steel : INK.slateDeep);
    }
    if (boat !== null && (this.fell === null || t < this.fell.at)) this.hull(g, boat, berth);
  }

  /** The water before her hull, what her bow turns over and what her wheel throws up. */
  private hull(g: Going, boat: Standing, berth: Berth): void {
    const pen = new Pen(this.front);
    const { w, h } = boat;
    const [x0, x1] = [boat.x + (HULL.bow - 0.5) * w, boat.x + (HULL.stern - 0.5) * w];
    const line = berth.y - DRAUGHT * h;
    const run = g.moving ? g.way * goesBy(berth.y, { rail: g.rail, height: g.view.height, scale: g.scale }) : 0;
    const p: number[] = [];
    const steps = 26;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, x = x0 + (x1 - x0) * u;
      p.push(x, line + 0.013 * h * Math.sin((x - run) / (0.09 * h)) + (u < 0.05 || u > 0.97 ? 0.02 * h : 0));
    }
    pen.poly([...p, x1 + 0.05 * w, berth.y + 0.035 * h, x0 - 0.02 * w, berth.y + 0.035 * h], INK.slate);
    this.front.poly(p, false).stroke({ color: INK.white, width: Math.max(1.4, 0.014 * h), join: "round", cap: "round" });
    const beat = g.moving ? g.clock / 150 : 0;
    const foam = (x: number, y: number, r: number, n: number, salt: number): void => {
      const rounds = Array.from({ length: n }, (_, i) => {
        const u = (beat * (0.7 + 0.3 * seed(i + salt)) + i / n) % 1;
        return [(1.9 * u - 0.2 * n * seed(i + salt + 5)) * r, -0.5 * r * Math.sin(Math.PI * u) * seed(i + salt + 9), r * (0.36 + 0.42 * seed(i + salt + 17)) * (1 - 0.6 * u)] as const;
      });
      pen.at(x, y).puff(rounds, INK.white, Math.max(1.2, 0.011 * h));
    };
    foam(x0 + 0.02 * w, line + 0.012 * h, 0.06 * h, 5, 3);
    const wheel = boat.x + (HULL.wheel - 0.5) * w;
    foam(wheel, line + 0.012 * h, 0.085 * h, 7, 41);
    if (!g.moving) return;
    // Drops off its paddles, thrown behind it.
    pen.at(0, 0);
    for (let i = 0; i < 6; i++) {
      const u = (g.clock / 620 + i / 6) % 1, s = seed(i + 77 + Math.floor(g.clock / 620 + i / 6) * 7);
      pen.dot(wheel + (0.05 + (0.1 + 0.1 * s) * u) * w, line - (0.16 + 0.34 * s) * h * 4 * u * (1 - u), (0.013 + 0.012 * s) * h * out(1 - u), INK.white, Math.max(1, 0.008 * h));
    }
  }
}
