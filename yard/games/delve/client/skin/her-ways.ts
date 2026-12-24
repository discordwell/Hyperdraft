// Wren as she comes onto a page from its side and as she goes off it (2026-12-24, as asked: "never two Wrens. As one presses,
// the large one at the side gets up and is out of the picture ... at the stop she comes in from that side"). The pages that
// have her stand there draw it (frame/her-steps.tsx), and a fight's stage (stage.ts).

import { Actor } from "./actor.ts";
import type { Stamp } from "./batch.ts";
import { tallOf } from "./cast.ts";
import { standWren } from "./stage.ts";
import { REST } from "./wren.ts";

/** Her on such a way across a picture of its own, `cell` px to a cell of hers. */
export class HerWay {
  private readonly actor: Actor;
  private readonly view: { readonly unit: number; readonly k: number };
  readonly ends: number;

  /** From `x` to `to` across the picture (px), from `t0` on, in `ms`. */
  constructor(from: number, to: number, t0: number, ms: number, cell: number) {
    this.view = { unit: cell, k: 1 };
    this.actor = new Actor({ home: to, tall: tallOf("hero")*cell, cell, spots: [], foe: () => null, foes: () => [] });
    this.actor.comes(from, t0, ms);
    this.ends = t0+ms;
  }

  /** Whether she may still move at `t`. */
  moving(t: number): boolean { return this.actor.busy(t); }

  /** Draws her at `t` with her feet on `floor`; `leaps`: how high (cells) she goes up onto it at the end of her way. */
  draw(stamp: Stamp, t: number, floor: number, leaps = 0) {
    const { actor, view } = this, v = Math.min(1, Math.max(0, (t-this.ends+LEAP)/LEAP)), up = leaps*(4*v*(1-v))*view.unit;
    standWren(stamp, actor.busy(t) ? actor.body(t) : REST, actor.hands(t), actor.x(t), floor-up, view, 0, 1, floor);
  }
}
const LEAP = 170;
