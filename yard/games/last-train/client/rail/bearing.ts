// How a foe bears itself through a turn, on top of what the shell has it do (stage/director.ts) and of its gait (ride.ts):
// one struck out of its stride gets up in a spring, where its drawing changed between two frames; one that grows stronger
// rears and stamps, so it is seen to do it itself; and one running to its victim or home goes round whoever stands in its
// way, a dog over him and any other in front of him.

import type { Beat, FigureId, StageFigure } from "../../../../packages/shell/src/game.ts";
import { CLASS } from "../../../../packages/shell/src/stage/classes.ts";
import type { Carry } from "../../../../packages/shell/src/stage/scenery.ts";
import { FORCE_PAUSE, hitPause } from "../../../../packages/shell/src/stage/weight.ts";
import { STRENGTH } from "../../content/foes.ts";
import { aspectOf } from "../art.tsx";
import { DRAW } from "../skin.tsx";
import type { Marks } from "./marks.ts";
import { out, over } from "./marks.ts";
import { gaitOf } from "./ride.ts";

const DEG = Math.PI / 180;
/** The spring up: so long before its drawing changes and so long after, so high, and so far over. */
const UP = { before: 90, after: 150, high: 0.16, turn: 15 * DEG } as const;
/** The rearing: up, and down again as the stamp of the status lands (stage/timing.ts `STAMP`), so high and so far back. */
const REARS = { up: 115, down: 45, rings: 260, high: 0.1, turn: 8 * DEG } as const;
/** How near its way passes to another before it goes round, as a share of the two of them side by side; how far over or in front. */
const ROUND = { near: 0.42, over: 0.6, before: 0.15 } as const;

/** The least a struck drawing stands (stage/director.ts `beat.reducedHold`). */
const STANDS_MS = 80;

type Hit = Extract<Beat, { readonly beat: "hit" }>;

export class Bearing {
  private readonly ups = new Map<FigureId, number>();
  private readonly rears = new Map<FigureId, number>();
  /** Where each foe was drawn last frame, its going round left out. */
  private readonly drawn = new Map<FigureId, { readonly x: number; readonly y: number }>();
  private readonly round = new Map<FigureId, number>();

  struck(b: Hit, f: StageFigure, t: number): void {
    if (b.blocked || b.amount === 0 || b.light === true) return;
    this.ups.set(b.who, t + Math.max(STANDS_MS, hitPause(b.amount, "medium") + FORCE_PAUSE * (b.force ?? 0) + CLASS[f.weight].hold));
  }

  falls(who: FigureId): void {
    this.ups.delete(who);
    this.rears.delete(who);
  }

  gains(who: FigureId, glyph: string, delta: number, t: number, at: () => { readonly x: number; readonly y: number; readonly w: number } | null, marks: Marks, k: number): void {
    if (glyph !== STRENGTH || delta <= 0) return;
    this.rears.set(who, t);
    const lands = t + REARS.up + REARS.down;
    marks.add(lands, lands + 190, (pen, now) => {
      const p = at();
      if (p === null) return;
      const u = over(now, lands, 190);
      for (const side of [-1, 1] as const)
        for (const i of [0, 1, 2]) pen.at(p.x + side * (0.26 * p.w + (10 + 30 * out(u)) * k), p.y - (2 + i * 8) * k, side < 0 ? Math.PI + 0.3 * i : -0.3 * i).poly([0, -4 * k * (1 - u), (30 - 6 * i) * k * (1 - u), 0, 0, 4 * k * (1 - u)], DRAW.white, 2.2 * k);
    });
  }

  /** Where a foe's drawing stands on the stage this frame. */
  saw(who: FigureId, x: number, y: number): void {
    this.drawn.set(who, { x, y: y - (this.round.get(who) ?? 0) });
  }

  clear(): void {
    this.ups.clear();
    this.rears.clear();
    this.drawn.clear();
    this.round.clear();
  }

  /** `base` with what the foe `f` does itself at `t`, among `foes`, all of them that stand. */
  carry(f: StageFigure, base: Carry, t: number, foes: readonly StageFigure[]): Carry {
    let { dy, turn, pose, lays } = base;
    const back = f.faces === "left" ? 1 : -1;
    const up = this.ups.get(f.id);
    if (up !== undefined) {
      const u = t < up ? over(t, up - UP.before, UP.before) : 1 - over(t, up, UP.after);
      // Up off its back to the height of its spring as the drawing changes, and down onto its feet out of it.
      dy -= f.height * UP.high * Math.sin((u * Math.PI) / 2);
      turn += back * UP.turn * (t < up ? -u : u * u);
      if (t > up + UP.after) this.ups.delete(f.id);
    }
    const rears = this.rears.get(f.id);
    if (rears !== undefined) {
      const u = t - rears;
      const high = u < REARS.up ? out(u / REARS.up) : 1 - over(u, REARS.up, REARS.down) ** 2;
      const rings = u < REARS.up + REARS.down ? 0 : (1 - over(u, REARS.up + REARS.down, REARS.rings)) ** 2 * Math.sin((u - REARS.up - REARS.down) / 24);
      dy -= f.height * REARS.high * high;
      turn += back * (REARS.turn * high - 0.02 * rings);
      if (gaitOf(f.art) !== "paws" && u < REARS.up + REARS.down + 170) pose = "attack";
      if (u > REARS.up + REARS.down + REARS.rings) this.rears.delete(f.id);
    }
    const goes = this.goesRound(f, foes);
    this.round.set(f.id, goes);
    dy += goes;
    return { dx: base.dx, dy, turn, breathes: base.breathes, value: base.value, ...(pose === undefined ? {} : { pose }), ...(lays === undefined ? {} : { lays }) };
  }

  /** Px down (up: less than 0) it goes round another whose place it is passing. */
  private goesRound(f: StageFigure, foes: readonly StageFigure[]): number {
    const at = this.drawn.get(f.id);
    if (at === undefined || f.rides !== undefined || Math.abs(at.x - f.feet.x) < 0.4 * f.height) return 0;
    let most = 0;
    for (const o of foes) {
      if (o.id === f.id || o.rides !== undefined || Math.abs(at.y - o.feet.y) > 0.45 * o.height) continue;
      const side = ROUND.near * (f.height * aspectOf(f.art) + o.height * aspectOf(o.art));
      const u = 1 - (Math.abs(at.x - o.feet.x) / side) ** 2;
      if (u <= 0) continue;
      const goes = gaitOf(f.art) === "paws" ? -ROUND.over * o.height * u : ROUND.before * o.height * u;
      if (Math.abs(goes) > Math.abs(most)) most = goes;
    }
    return most;
  }
}
