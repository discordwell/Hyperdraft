// How a foe bears itself through a turn, on top of what the shell has it do (stage/director.ts) and of its gait (ride.ts):
// one struck out of its stride gets up in a spring, where its drawing changed between two frames, and a machine, tipped on
// its hind wheels, drops back on its rail and rocks (a man or a beast painted at rest alone has not changed, and only leans
// back); one that grows stronger rears and stamps, so it is seen to do it itself; and one running to its victim or home goes round
// whoever stands in its way, a dog over him on the way out and in front of him on the way home, and any other in front of him.

import type { Beat, FigureId, StageFigure } from "../../../../packages/shell/src/game.ts";
import { CLASS } from "../../../../packages/shell/src/stage/classes.ts";
import { STAND_IN_LEAN } from "../../../../packages/shell/src/stage/rig.ts";
import type { Carry } from "../../../../packages/shell/src/stage/scenery.ts";
import { FORCE_PAUSE, hitPause } from "../../../../packages/shell/src/stage/weight.ts";
import { STRENGTH } from "../../content/foes.ts";
import { aspectOf, stage } from "../art.tsx";
import { wheelsOf } from "../reach.ts";
import type { Marks } from "./marks.ts";
import { out, over, thud } from "./marks.ts";
import { gaitOf } from "./ride.ts";

const DEG = Math.PI / 180;
/** The spring up: so long before its drawing changes and so long after, so high, and so far over. */
const UP = { before: 90, after: 150, high: 0.16, turn: 15 * DEG } as const;
/** A machine's fall back on its rail: so far tipped, down in so long, and up again twice, each so long and so much of it. */
const ROCKS = { turn: 4 * DEG, drops: 90, back: [{ ms: 130, share: 0.4 }, { ms: 90, share: 0.15 }] } as const;
/** The rearing: up, and down again as the stamp of the status lands (stage/timing.ts `STAMP`), so high and so far back. */
const REARS = { up: 115, down: 45, rings: 260, high: 0.1, turn: 8 * DEG } as const;
/** How near its way passes to another before it goes round, as a share of the two of them side by side; how far over or in front. */
const ROUND = { near: 0.42, over: 0.6, before: 0.2 } as const;

/** The dogs, however they run. */
const DOGS: ReadonlySet<string> = new Set(["enemy/heeler", "enemy/coyote", "enemy/hound"]);

/** The least a struck drawing stands (stage/director.ts `beat.reducedHold`). */
const STANDS_MS = 80;

/** Whether it has a picture of its own to be struck in. */
const painted = (art: string): boolean => stage.poses(art).includes("hit");
/** How far the shell leans one back that has none, radians. */
const LEANS = Math.abs(STAND_IN_LEAN["hit"]!);

type Hit = Extract<Beat, { readonly beat: "hit" }>;

/** How far a machine is tipped `u` ms after it is let go, a share of `ROCKS.turn`; null once it stands. */
function rocks(u: number): number | null {
  if (u < ROCKS.drops) return 1 - (Math.max(0, u) / ROCKS.drops) ** 2;
  let from: number = ROCKS.drops;
  for (const { ms, share } of ROCKS.back) {
    if (u < from + ms) return share * Math.sin(((u - from) / ms) * Math.PI);
    from += ms;
  }
  return null;
}

export class Bearing {
  private readonly ups = new Map<FigureId, number>();
  private readonly rears = new Map<FigureId, number>();
  /** Those who are to rear as soon as they are home. */
  private readonly due = new Map<FigureId, (t: number) => void>();
  /** Where each foe was drawn last frame, its going round left out. */
  private readonly drawn = new Map<FigureId, { readonly x: number; readonly y: number }>();
  private readonly round = new Map<FigureId, number>();
  /** How far from home each one out has been, until he is back. */
  private readonly reached = new Map<FigureId, number>();

  struck(b: Hit, f: StageFigure, t: number): void {
    if (b.blocked || b.amount === 0 || b.light === true || (!painted(f.art) && gaitOf(f.art) !== "wheels")) return;
    this.ups.set(b.who, t + Math.max(STANDS_MS, hitPause(b.amount, "medium") + FORCE_PAUSE * (b.force ?? 0) + CLASS[f.weight].hold));
  }

  falls(who: FigureId): void {
    this.ups.delete(who);
    this.rears.delete(who);
    this.due.delete(who);
  }

  gains(who: FigureId, glyph: string, delta: number, at: () => { readonly x: number; readonly y: number; readonly w: number } | null, marks: Marks, k: number): void {
    if (glyph !== STRENGTH || delta <= 0) return;
    // One still on his way home from a blow does it as he is back.
    this.due.set(who, (now) => {
      this.rears.set(who, now);
      thud(marks, now + REARS.up + REARS.down, at, 3, k);
    });
  }

  /** Where he is drawn this frame, the middle of his foot, wherever he has run. */
  at(who: FigureId): { readonly x: number; readonly y: number } | null {
    return this.drawn.get(who) ?? null;
  }

  /** Whether the foe is away from his place, `by` of his height or more. */
  private away(f: StageFigure, by: number): boolean {
    const at = this.drawn.get(f.id);
    return at !== undefined && Math.abs(at.x - f.feet.x) >= by * f.height;
  }

  /** Where a foe's drawing stands on the stage this frame. */
  saw(who: FigureId, x: number, y: number): void {
    this.drawn.set(who, { x, y: y - (this.round.get(who) ?? 0) });
  }

  clear(): void {
    this.ups.clear();
    this.rears.clear();
    this.due.clear();
    this.drawn.clear();
    this.round.clear();
    this.reached.clear();
  }

  /** `base` with what the foe `f` does itself at `t`, among `foes`, all of them that stand; `railed`: it is on its rail, and goes round nobody. */
  carry(f: StageFigure, base: Carry, t: number, foes: readonly StageFigure[], railed = false): Carry {
    let { dy, turn } = base;
    const back = f.faces === "left" ? 1 : -1;
    const rolls = gaitOf(f.art) === "wheels";
    /** Tipped back on its hind wheels, `by` radians: they stay on the rail. */
    const tips = (by: number): void => {
      turn += back * by;
      dy -= Math.sin(by) * wheelsOf(f.art).behind * f.height;
    };
    const up = this.ups.get(f.id);
    if (up !== undefined && rolls) {
      const tipped = t < up ? 0 : rocks(t - up);
      if (tipped === null) this.ups.delete(f.id);
      // The shell tips one with no struck picture itself, about the middle of its foot.
      else if (t < up && !painted(f.art)) dy -= Math.sin(LEANS) * wheelsOf(f.art).behind * f.height;
      else tips(ROCKS.turn * tipped);
    } else if (up !== undefined) {
      const u = t < up ? over(t, up - UP.before, UP.before) : 1 - over(t, up, UP.after);
      // Up off its back to the height of its spring as the drawing changes, and down onto its feet out of it.
      dy -= f.height * UP.high * Math.sin((u * Math.PI) / 2);
      turn += back * UP.turn * (t < up ? -u : u * u);
      if (t > up + UP.after) this.ups.delete(f.id);
    }
    const due = this.due.get(f.id);
    if (due !== undefined && !this.away(f, 0.15)) {
      this.due.delete(f.id);
      due(t);
    }
    const rears = this.rears.get(f.id);
    if (rears !== undefined) {
      const u = t - rears;
      const high = u < REARS.up ? out(u / REARS.up) : 1 - over(u, REARS.up, REARS.down) ** 2;
      const rings = u < REARS.up + REARS.down ? 0 : (1 - over(u, REARS.up + REARS.down, REARS.rings)) ** 2 * Math.sin((u - REARS.up - REARS.down) / 24);
      if (rolls) tips(REARS.turn * high);
      else dy -= f.height * REARS.high * high;
      turn += back * ((rolls ? 0 : REARS.turn * high) - 0.02 * rings);
      if (u > REARS.up + REARS.down + REARS.rings) this.rears.delete(f.id);
    }
    const goes = railed ? 0 : this.goesRound(f, foes);
    this.round.set(f.id, goes);
    dy += goes;
    return { ...base, dy, turn };
  }

  /** Px down (up: less than 0) it goes round another whose place it is passing. */
  private goesRound(f: StageFigure, foes: readonly StageFigure[]): number {
    const at = this.drawn.get(f.id);
    if (at === undefined || f.rides !== undefined || !this.away(f, 0.4)) {
      this.reached.delete(f.id);
      return 0;
    }
    const far = Math.max(this.reached.get(f.id) ?? 0, Math.abs(at.x - f.feet.x));
    this.reached.set(f.id, far);
    // Out at a run, home at a trot: too slow to be in the air for as long as it takes.
    const leaps = DOGS.has(f.art) && Math.abs(at.x - f.feet.x) > far - 0.1 * f.height;
    let most = 0;
    for (const o of foes) {
      if (o.id === f.id || o.rides !== undefined || Math.abs(at.y - o.feet.y) > 0.45 * o.height) continue;
      const side = ROUND.near * (f.height * aspectOf(f.art) + o.height * aspectOf(o.art));
      const u = 1 - (Math.abs(at.x - o.feet.x) / side) ** 2;
      if (u <= 0) continue;
      const goes = leaps ? -ROUND.over * o.height * u : ROUND.before * o.height * u;
      if (Math.abs(goes) > Math.abs(most)) most = goes;
    }
    return most;
  }
}
