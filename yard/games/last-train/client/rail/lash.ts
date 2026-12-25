// How one on horseback who carries nothing to strike with strikes the train from where he rides: a long lash with a barb
// at its end goes out of his hand, is at what he strikes as his blow lands, and is drawn in again. Anyone whose blow is
// painted as it lands, or who throws a rope (ropes.ts), has his own; of him alone nothing was seen to cross to the train
// (filmed, 2026-12-24).

import { Container, Graphics } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { DRAW } from "../skin.tsx";
import type { Point } from "./marks.ts";
import { Pen, over } from "./marks.ts";
import { gaitOf, isBurst, ropes } from "./ride.ts";

export const lashes = (art: string): boolean => gaitOf(art) === "hooves" && !isBurst(art) && !ropes(art);

/** How long it is on its way, lies there and is drawn in, ms at Normal. */
const GOES = { out: 95, lies: 45, home: 120 } as const;
/** The hand he stretches out as he strikes, as shares of his painting's width and height. */
const HAND = [0.069, 0.45] as const;
/** How thick it is at his hand, px at the train's largest, how thin at its end, as a share of that, and its barb. */
const THICK = 13;
const THIN = 0.4;
const BARB = [-6, -5, -13, -17, 27, 0, -13, 17, -6, 5] as const;
/** How high it bows on its way there, and how far it sags as it comes in, as shares of its length; and how it snakes. */
const BOW = 0.2;
const SAGS = 0.16;
const SNAKES = 0.045;
const STEPS = 18;
/**
 * Shorter than this, px at the train's largest, it is drawn into his hand whole, rope and barb. Regression (a film,
 * 2026-12-24): the barb was left over at his hand, a loose triangle.
 */
const DRAWN_IN = 130;
/** The least it is drawn of its size at the train's largest. */
const LEAST = 0.8;

type Lash = { readonly lands: number; readonly pace: number; readonly to: () => Point; readonly k: number };

export class Lashes {
  readonly root = new Container();
  private readonly g = new Graphics();
  private readonly pen = new Pen(this.g);
  private readonly out = new Map<FigureId, Lash>();

  constructor() {
    this.root.addChild(this.g);
  }

  /** `who` strikes at `lands` where `to` says; `pace` ms of the stage's time to one at Normal. */
  strikes(who: FigureId, lands: number, pace: number, to: () => Point, k: number): void {
    this.out.set(who, { lands, pace, to, k: Math.max(LEAST, k) });
  }

  /** Before the figures are laid at each frame. */
  clean(): void {
    this.g.clear();
  }

  clear(): void {
    this.out.clear();
    this.g.clear();
  }

  destroy(): void {
    this.root.destroy({ children: true });
  }

  /** From his hand as this frame draws him: `layer` lies in the px of his painting `at`, which is drawn `turned` about or not. */
  draw(who: FigureId, t: number, layer: Container, at: { readonly w: number; readonly h: number }, turned: boolean): void {
    const o = this.out.get(who);
    if (o === undefined) return;
    const { lands, pace, k } = o;
    const leaves = lands - GOES.out * pace, home = lands + GOES.lies * pace;
    if (t < leaves) return;
    const back = over(t, home, GOES.home * pace);
    if (back === 1) return void this.out.delete(who);
    const [a, b] = [this.root.toLocal({ x: (turned ? 1 - HAND[0] : HAND[0]) * at.w, y: HAND[1] * at.h }, layer), o.to()];
    const long = Math.hypot(b.x - a.x, b.y - a.y);
    if (long < 1) return;
    const tip = t < lands ? over(t, leaves, lands - leaves) : 1 - back * back;
    const bow = long * (t < lands ? BOW * (1 - 0.7 * tip * tip) : 0.3 * BOW - (0.3 * BOW + SAGS) * back);
    const [nx, ny] = [-(b.y - a.y) / long, (b.x - a.x) / long];
    const on = (u: number): Point => {
      // It is still at his hand, and snakes the more the further from it.
      const s = SNAKES * long * u * (1 - 0.6 * tip * (1 - back)) * Math.sin(u * 9 - t / (22 * pace));
      return { x: a.x + (b.x - a.x) * u + nx * s, y: a.y + (b.y - a.y) * u + ny * s - 4 * bow * u * (1 - u) };
    };
    const whole = Math.min(1, (tip * long) / (DRAWN_IN * k));
    const above: number[] = [], below: number[] = [];
    for (let i = 0; i <= STEPS; i++) {
      const u = (tip * i) / STEPS;
      const [p, q] = [on(u), on(u + 0.01)];
      const far = Math.max(1e-3, Math.hypot(q.x - p.x, q.y - p.y));
      const r = (THICK / 2) * k * whole * (1 - (1 - THIN) * (i / STEPS));
      const [dx, dy] = [(-(q.y - p.y) / far) * r, ((q.x - p.x) / far) * r];
      above.push(p.x + dx, p.y + dy);
      below.unshift(p.x - dx, p.y - dy);
    }
    this.pen.at(0, 0).poly([...above, ...below], DRAW.devil, 3 * k);
    const [p, q] = [on(tip - 0.02), on(tip)];
    this.pen.at(q.x, q.y, Math.atan2(q.y - p.y, q.x - p.x), k * whole).poly(BARB, DRAW.devil, 3 * k);
  }
}
