// How a foe bears itself through a turn, on top of what the shell has it do (stage/director.ts) and of its gait (ride.ts):
// one struck out of its stride gets up in a spring, where its drawing changed between two frames, and a machine, tipped on
// its hind wheels, drops back on its rail and rocks (a man or a beast painted at rest alone has not changed, and only leans
// back); one that grows stronger rears and stamps, so it is seen to do it itself; and one running to its victim or home goes round
// whoever stands in its way: on the way out a dog over him and any other in front of him, and on the way home behind him,
// farther up the grass and smaller for it, since the train may be shooting at him by then.

import type { Beat, FigureId, StageFigure } from "../../../../packages/shell/src/game.ts";
import { CLASS } from "../../../../packages/shell/src/stage/classes.ts";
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
/** The rearing: up, and down again as the stamp of the status lands (stage/timing.ts `STAMP`), so high and so far back; not before he is this near his place, a share of his height. */
const REARS = { up: 115, down: 45, rings: 260, high: 0.1, turn: 8 * DEG, home: 0.15 } as const;
/**
 * How near its way passes to another before it goes round, as a share of the two of them side by side; how far over or in
 * front, and how far behind and how large there, as shares of the other's height and of its own size. It is right behind
 * him from `clear` of that nearness on. `turns`: it changes from its way out to its way home over so much of its own
 * height, and `lands`: comes back down to its line over so much of it, before its last `home`.
 */
const ROUND = { near: 0.42, over: 0.6, before: 0.2, behind: 0.46, size: 0.78, clear: 0.6, turns: 0.4, lands: 0.6, home: 0.4 } as const;

/** The dogs, however they run. */
const DOGS: ReadonlySet<string> = new Set(["enemy/heeler", "enemy/coyote", "enemy/hound"]);

/** The least a struck drawing stands (stage/director.ts `beat.reducedHold`). */
const STANDS_MS = 80;

/** Whether it has a picture of its own to be struck in. */
const painted = (art: string): boolean => stage.poses(art).includes("hit");

/** 0 to 1 and there, slow at both ends. */
const eased = (u: number): number => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};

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
  /** How far down it goes round another, and how large it is drawn there. */
  private readonly round = new Map<FigureId, { readonly down: number; readonly size: number }>();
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

  /** The top of his head as he is drawn this frame, whoever he goes round. */
  crown(f: StageFigure): { readonly x: number; readonly y: number } | null {
    const at = this.drawn.get(f.id), { down, size } = this.round.get(f.id) ?? { down: 0, size: 1 };
    return at === undefined ? null : { x: at.x, y: at.y + down - f.height * size };
  }

  /** Whether he is to rear, and is not home yet to do it. */
  waits(f: StageFigure): boolean {
    return this.due.has(f.id) && this.away(f, REARS.home);
  }

  /** Whether the foe is away from his place, `by` of his height or more. */
  private away(f: StageFigure, by: number): boolean {
    const at = this.drawn.get(f.id);
    return at !== undefined && Math.abs(at.x - f.feet.x) >= by * f.height;
  }

  /** Where a foe's drawing stands on the stage this frame. */
  saw(who: FigureId, x: number, y: number): void {
    this.drawn.set(who, { x, y: y - (this.round.get(who)?.down ?? 0) });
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
      // Its struck painting is painted tipped; one that has none is tipped for as long itself.
      const tipped = t < up ? (painted(f.art) ? 0 : 1) : rocks(t - up);
      if (tipped === null) this.ups.delete(f.id);
      else tips(ROCKS.turn * tipped);
    } else if (up !== undefined) {
      const u = t < up ? over(t, up - UP.before, UP.before) : 1 - over(t, up, UP.after);
      // Up off its back to the height of its spring as the drawing changes, and down onto its feet out of it.
      dy -= f.height * UP.high * Math.sin((u * Math.PI) / 2);
      turn += back * UP.turn * (t < up ? -u : u * u);
      if (t > up + UP.after) this.ups.delete(f.id);
    }
    const due = this.due.get(f.id);
    if (due !== undefined && !this.away(f, REARS.home)) {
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
    const { goes, far } = railed ? { goes: 0, far: undefined } : this.goesRound(f, foes);
    this.round.set(f.id, { down: goes - (far?.up ?? 0), size: far?.size ?? 1 });
    dy += goes;
    return { ...base, dy, turn, ...(far === undefined ? {} : { far }) };
  }

  /** Px down (up: less than 0) it goes round another whose place it is passing, and how far behind him it runs. */
  private goesRound(f: StageFigure, foes: readonly StageFigure[]): { readonly goes: number; readonly far?: NonNullable<Carry["far"]> } {
    const at = this.drawn.get(f.id);
    if (at === undefined || f.rides !== undefined || !this.away(f, ROUND.home)) {
      this.reached.delete(f.id);
      return { goes: 0 };
    }
    const off = Math.abs(at.x - f.feet.x), reached = Math.max(this.reached.get(f.id) ?? 0, off);
    this.reached.set(f.id, reached);
    // Out at a run, home at a trot: too slow to be in the air for as long as it takes.
    const turned = eased(((reached - off) / f.height - 0.1) / ROUND.turns);
    const lands = eased((off / f.height - ROUND.home) / ROUND.lands);
    let goes = 0, up = 0, behind = 0;
    for (const o of foes) {
      if (o.id === f.id || o.rides !== undefined) continue;
      const side = ROUND.near * (f.height * aspectOf(f.art) + o.height * aspectOf(o.art));
      const u = 1 - (Math.abs(at.x - o.feet.x) / side) ** 2;
      if (u <= 0) continue;
      const by = (DOGS.has(f.art) ? -ROUND.over : ROUND.before) * o.height * u * (1 - turned);
      if (Math.abs(at.y - o.feet.y) <= 0.45 * o.height && Math.abs(by) > Math.abs(goes)) goes = by;
      const share = turned * lands * eased(u / ROUND.clear);
      behind = Math.max(behind, share);
      // One who comes down from the train is that far up already.
      up = Math.max(up, share * Math.max(0, at.y - (o.feet.y - ROUND.behind * o.height)));
    }
    return behind === 0 ? { goes } : { goes, far: { up, size: 1 - (1 - ROUND.size) * behind } };
  }
}
