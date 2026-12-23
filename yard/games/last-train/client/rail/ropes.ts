// How one who swings a loop over his head throws it: it goes back over his shoulder and comes over to the front, flies to
// what he strikes at on its rope and is there as the blow lands, closes on it, is held taut a moment and pulled in. His own
// drawing has the arm that threw it (strides.ts `throw`); the rope and the loop on it are drawn here, over the train.

import { Container, Graphics } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { DRAW } from "../skin.tsx";
import type { Point } from "./marks.ts";
import { over } from "./marks.ts";
import type { Loop, Stride } from "./strides.ts";

/** Ms at Normal: it is this long in the air, closes, is held taut until, and is back in his hand; and then it opens over his head again. */
const GOES = { flies: 110, closes: 60, held: 170, home: 150, opens: 220 } as const;
/** How far back over his shoulder the loop goes, and how far over to the front it has come as it leaves his hand, radians. */
const BACK = 0.42;
const FRONT = -2.5;
/** The loop on what it has caught, px at the train's largest: half its width open and closed, and how flat it lies. */
const RING = { open: 58, closed: 34, flat: 0.52 } as const;
/** How thick the rope is, and the line on either side of it. */
const THICK = 5.5;
const EDGE = 2.4;
/** The least it is drawn of its size at the train's largest. */
const LEAST = 0.8;

type Throw = { readonly from: number; readonly leaves: number; readonly lands: number; readonly pace: number; readonly to: () => Point; readonly k: number };

const smooth = (u: number): number => u * u * (3 - 2 * u);

export class Ropes {
  readonly root = new Container();
  private readonly g = new Graphics();
  private readonly throws = new Map<FigureId, Throw>();

  constructor() {
    this.root.addChild(this.g);
  }

  /** `who` winds up from `from` and strikes at `lands` where `to` says; `pace` ms of the stage's time to one at Normal. */
  throw(who: FigureId, from: number, lands: number, pace: number, to: () => Point, k: number): void {
    this.throws.set(who, { from, leaves: Math.max(from, lands - GOES.flies * pace), lands, pace, to, k: Math.max(LEAST, k) });
  }

  /** How his loop is held at `t`; null while it is out of his hand, undefined while he only swings it. */
  loop(who: FigureId, t: number): Loop | null | undefined {
    const o = this.throws.get(who);
    if (o === undefined || t < o.from) return undefined;
    if (t < o.leaves) {
      const u = over(t, o.from, o.leaves - o.from);
      const turn = u < 0.45 ? BACK * smooth(u / 0.45) : BACK + (FRONT - BACK) * ((u - 0.45) / 0.55) ** 2;
      return { turn, wide: 1, high: 1 + 0.5 * smooth(Math.min(1, u / 0.45)) };
    }
    const home = o.lands + (GOES.held + GOES.home) * o.pace;
    if (t < home) return null;
    const u = over(t, home, GOES.opens * o.pace);
    if (u === 1) this.throws.delete(who);
    return { turn: 0, wide: smooth(u), high: smooth(u) };
  }

  /** Before the figures are laid at each frame. */
  clean(): void {
    this.g.clear();
  }

  /** The rope he has thrown, from his hand as this frame draws him: `layer` lies in the px of his painting in `pose`. */
  draw(who: FigureId, t: number, layer: Container, pose: string, row: Stride): void {
    const o = this.throws.get(who);
    const from = pose === "attack" ? row.fist : row.hand;
    if (o === undefined || from === undefined || t < o.leaves) return;
    const { lands, leaves, pace, k } = o;
    const back = over(t, lands + GOES.held * pace, GOES.home * pace);
    if (back === 1) return;
    const a = this.root.toLocal({ x: from[0], y: from[1] }, layer);
    const to = o.to();
    const u = t < lands ? over(t, leaves, lands - leaves) : 1 - smooth(back);
    // Up in an arc on the way there, and in along the ground.
    const far = Math.hypot(to.x - a.x, to.y - a.y);
    const high = t < lands ? 0.18 * far * 4 * u * (1 - u) : -0.1 * far * 4 * u * (1 - u);
    const at = { x: a.x + (to.x - a.x) * u, y: a.y + (to.y - a.y) * u - high };
    const shut = smooth(over(t, lands, GOES.closes * pace)) * (1 - back);
    const r = (RING.open + (RING.closed - RING.open) * shut) * k * (t < lands ? 0.55 + 0.45 * u : 1 - 0.55 * back);
    const ring: number[] = [];
    for (let i = 0; i <= 28; i++) ring.push(at.x + r * Math.cos((i / 28) * Math.PI * 2), at.y + r * RING.flat * Math.sin((i / 28) * Math.PI * 2));
    // From the hand to the near side of the loop, hanging where nothing pulls on it.
    const way = Math.atan2(a.y - at.y, a.x - at.x);
    const end = { x: at.x + r * Math.cos(way), y: at.y + r * RING.flat * Math.sin(way) };
    const hangs = (t < lands ? 0.16 * (1 - u) : 0.2 * back) * far;
    const line: number[] = [];
    for (let i = 0; i <= 16; i++) line.push(a.x + ((end.x - a.x) * i) / 16, a.y + ((end.y - a.y) * i) / 16 + 4 * hangs * (i / 16) * (1 - i / 16));
    for (const [ink, wide] of [[DRAW.line, THICK + 2 * EDGE], [DRAW.hide, THICK]] as const)
      for (const points of [line, ring]) this.g.poly(points, false).stroke({ color: ink, width: wide * k, cap: "round", join: "round" });
  }

  clear(): void {
    this.throws.clear();
    this.g.clear();
  }

  destroy(): void {
    this.root.destroy({ children: true });
  }
}
