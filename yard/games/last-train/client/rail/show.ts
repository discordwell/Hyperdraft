// Doctor Sulfur's three acts (content/foes/act1.ts `medicine_show`), each told from the others by looking at it. The Strong
// Man tosses an iron weight up and his mallet sends it at her (drives.ts throws it). The Juggler never lifts the mallet: he
// keeps a bottle in the air for each hit to come, three at the most, and one after another goes at her from up there. For
// the Miracle Cure his organ blows the yellow stuff out of its pipes, once for each time he does it, and it comes down all
// round his wagon. Regression (a stranger's look, 2026-12-24): the first two were one picture, and the third had none.
//
// Every time here is the stage's own, so Fast has all of it, sooner.

import type { FigureId, StageFigure } from "../../../../packages/shell/src/game.ts";
import type { Carry } from "../../../../packages/shell/src/stage/scenery.ts";
import type { Size } from "../blow.ts";
import { SHOT_MS } from "../blow.ts";
import { DRAW } from "../skin.tsx";
import type { Marks, Pen, Point } from "./marks.ts";
import { out, over } from "./marks.ts";
import type { Standing } from "./parts.ts";
import { bottle, shoot, weight } from "./shots.ts";

/** Places in his picture at rest, from the middle of its foot: shares of its width, the way he faces, and of its height. */
const HAND = [0.656, 0.55] as const;
const MALLET = [0.615, 0.27] as const;
const PIPES = [[-0.043, 0.73], [-0.08, 0.77], [-0.12, 0.81], [-0.16, 0.85], [-0.2, 0.89]] as const;
/** How long a bottle is on its way round out of his hand and back into it, how high it goes and how far to either side, by his height. */
const ROUND = { ms: 640, up: 0.62, side: 0.11 } as const;
const IN_THE_AIR = 3;
/** The least anything of his is drawn, as a share of its size at scale 1. */
const LEAST = 0.8;
/** How high the weight goes, by his height. */
const TOSS = 0.5;
/** How long one of the organ's clouds is seen, and how soon the next pipe blows, by the length of one cure. */
const CLOUD = { seen: 0.95, each: 0.09 } as const;
const HOME_MS = 140;
/** Longer than any act of his is, ms. */
const MOST_MS = 20_000;

const placeOn = (s: Standing, dir: 1 | -1, [x, y]: readonly [number, number]): Point => ({ x: s.x + dir * x * s.w, y: s.y - y * s.h });

type Bottle = { readonly from: number; goes: number };
type Juggle = { readonly from: number; toThrow: number; readonly air: Bottle[]; ends: number };

export class Show {
  private readonly marks: Marks;
  private readonly acts = new Map<FigureId, Juggle>();
  /** His organ playing: from when, till when, and how long one cure of it is. */
  private readonly organs = new Map<FigureId, { readonly from: number; readonly ends: number; readonly one: number }>();

  constructor(marks: Marks) {
    this.marks = marks;
  }

  /** `n` bottles are to go at her, and he sets the first of them going round at `t`. */
  juggles(f: StageFigure, n: number, t: number, at: () => Standing | null, k: number): void {
    const act: Juggle = { from: t, toThrow: n, air: Array.from({ length: Math.min(n, IN_THE_AIR) }, (_, i) => ({ from: t + (i * ROUND.ms) / IN_THE_AIR, goes: Number.POSITIVE_INFINITY })), ends: Number.POSITIVE_INFINITY };
    this.acts.set(f.id, act);
    this.marks.add(t, t + MOST_MS, (pen, now) => {
      const s = this.acts.get(f.id) === act ? at() : null;
      if (s === null) return;
      for (const [i, b] of act.air.entries()) {
        if (now < b.from || now >= b.goes) continue;
        const p = Show.round(b, now, s, dirOf(f));
        pen.at(p.x, p.y, -Math.PI / 2 + (i % 2 === 0 ? 1 : -1) * 2 * Math.PI * ((now - b.from) / ROUND.ms), Math.max(LEAST, k));
        bottle(pen, 15, Math.max(1.5, 3 * k));
      }
    });
  }

  /** Where a bottle is on its round: up on the far side of his hand, slow at the top, and down on the near one. */
  private static round(b: Bottle, t: number, s: Standing, dir: 1 | -1): Point {
    const u = ((t - b.from) / ROUND.ms) % 1, hand = placeOn(s, dir, HAND);
    return { x: hand.x + dir * ROUND.side * s.h * Math.sin(2 * Math.PI * u), y: hand.y - ROUND.up * s.h * 4 * u * (1 - u) };
  }

  /** The one that is highest goes at her and lands at `lands`; another comes up out of his hand while there are more to come. */
  throws(f: StageFigure, o: { readonly lands: number; readonly size: Size; readonly at: () => Standing | null; readonly to: () => Point; readonly k: number }): void {
    const act = this.acts.get(f.id);
    if (act === undefined) return;
    const leaves = o.lands - SHOT_MS;
    const high = (b: Bottle): number => Math.abs((((leaves - b.from) / ROUND.ms) % 1) - 0.5) + (leaves < b.from ? 1 : 0);
    const up = act.air.filter((b) => b.goes > leaves).sort((a, b) => high(a) - high(b));
    const goes = up[0];
    if (goes === undefined) return;
    goes.goes = leaves;
    act.toThrow -= 1;
    if (act.toThrow >= up.length) act.air.push({ from: leaves, goes: Number.POSITIVE_INFINITY });
    if (act.toThrow <= 0) act.ends = o.lands + HOME_MS;
    shoot(this.marks, { kind: "bottle", size: o.size, from: () => ((s) => (s === null ? { x: 0, y: 0 } : Show.round(goes, leaves, s, dirOf(f))))(o.at()), to: o.to, lands: o.lands, k: o.k, flashed: true });
  }

  /** The weight goes up out of his hand at `t` and comes down where his mallet meets it at `struck`. */
  tosses(f: StageFigure, t: number, struck: number, at: () => Standing | null, k: number): void {
    this.marks.add(t, struck, (pen, now) => {
      const s = at();
      if (s === null) return;
      const u = over(now, t, struck - t), [a, b] = [placeOn(s, dirOf(f), HAND), placeOn(s, dirOf(f), MALLET)];
      pen.at(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - TOSS * s.h * 4 * u * (1 - u), dirOf(f) * 1.5 * Math.PI * u, Math.max(LEAST, k));
      weight(pen, 17, Math.max(1.5, 3 * k));
    });
  }

  /** His organ blows a cloud out of each pipe, low to high, `n` times over from `t` to `ends`, and they come down round his wagon. */
  cures(f: StageFigure, n: number, t: number, ends: number, at: () => Standing | null): void {
    const dir = dirOf(f), one = (ends - t) / n;
    this.organs.set(f.id, { from: t, ends, one });
    for (let i = 0; i < n; i++)
      for (const [j, pipe] of PIPES.entries()) {
        const from = t + i * one + j * CLOUD.each * one, ms = CLOUD.seen * one;
        this.marks.add(from, from + ms, (pen, now) => {
          const s = at();
          if (s === null) return;
          const u = over(now, from, ms), a = placeOn(s, dir, pipe);
          // The lowest pipe's goes the furthest forward, and the highest's down behind him.
          const x = a.x + (s.x + dir * (0.72 - 0.3 * j) * s.w - a.x) * u, y = a.y + (s.y - 0.06 * s.h - a.y) * u * u - 0.62 * s.h * 4 * u * (1 - u) * (1 - 0.35 * u);
          cloud(pen, x, y, 0.105 * s.h * (0.45 + 0.75 * out(u)) * (1 - u ** 6), j, 0.009 * s.h);
        });
      }
  }

  /** `base`, swaying to it while he juggles, and rocking on his wheels while his organ plays. */
  carry(f: StageFigure, base: Carry, t: number): Carry {
    const organ = this.organs.get(f.id);
    if (organ !== undefined && t >= organ.ends) this.organs.delete(f.id);
    else if (organ !== undefined && t >= organ.from) return { ...base, turn: base.turn + 0.045 * Math.sin((2 * Math.PI * 2 * (t - organ.from)) / organ.one) * (1 - ((t - organ.from) % organ.one) / organ.one) };
    const act = this.acts.get(f.id);
    if (act === undefined) return base;
    if (t >= act.ends) {
      this.acts.delete(f.id);
      return base;
    }
    return { ...base, turn: base.turn + 0.02 * Math.sin(((t - act.from) / ROUND.ms) * 2 * Math.PI) };
  }

  clear(): void {
    this.acts.clear();
    this.organs.clear();
  }
}

const dirOf = (f: StageFigure): 1 | -1 => (f.faces === "right" ? 1 : -1);

/** One cloud of the yellow stuff, `r` large, `n` picking how it lies. */
function cloud(pen: Pen, x: number, y: number, r: number, n: number, line: number): void {
  if (r < 1) return;
  const a = n * 1.9;
  pen.at(x, y).puff([[0, 0, r], [Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.45, r * 0.7], [Math.cos(a + 2.3) * r * 0.85, Math.sin(a + 2.3) * r * 0.5, r * 0.62], [Math.cos(a + 4.2) * r * 0.7, Math.sin(a + 4.2) * r * 0.6, r * 0.55]], DRAW.lamp, line);
  pen.dot(-0.25 * r, -0.3 * r, 0.24 * r, DRAW.white);
}
