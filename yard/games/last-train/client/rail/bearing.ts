// How a foe bears itself through a turn, on top of what the shell has it do (stage/director.ts) and of its gait (ride.ts):
// one struck out of its stride gets up in a spring, where its drawing changed between two frames, and a machine, tipped on
// its hind wheels, drops back on its rail and rocks (a man or a beast painted at rest alone has not changed, and only leans
// back); one that is only scratched stumbles (stumble.ts); one that grows stronger rears and stamps, so it is seen to do it
// itself; and one running to its victim or home goes round whoever stands in its way, on the train's side of him and drawn
// behind him, a dog over him.

import type { Beat, FigureId, StageFigure } from "../../../../packages/shell/src/game.ts";
import { CLASS } from "../../../../packages/shell/src/stage/classes.ts";
import type { Carry } from "../../../../packages/shell/src/stage/scenery.ts";
import { FORCE_PAUSE, hitPause } from "../../../../packages/shell/src/stage/weight.ts";
import { STRENGTH } from "../../content/foes.ts";
import { aspectOf, stage } from "../art.tsx";
import { wheelsOf } from "../reach.ts";
import type { Track } from "./falls.ts";
import { valueAt } from "./falls.ts";
import type { Marks } from "./marks.ts";
import { out, over, thud } from "./marks.ts";
import { saltOf } from "./parts.ts";
import { DOGS, gaitOf, onBack, stumblerOf } from "./ride.ts";
import { toSlip } from "./strides.ts";
import type { Comes, Slip } from "./stumble.ts";
import { Steps, Stumbles } from "./stumble.ts";

const DEG = Math.PI / 180;
/** The spring up: so long before its drawing changes and so long after, so high, and so far over. */
const UP = { before: 90, after: 150, high: 0.16, turn: 15 * DEG } as const;
/** One painted on its back rolls over as it goes up, out of that picture upside down, and comes down on its feet: ms from when its drawing changes, how high that is, and how high up it goes, by its height. */
const ROLLS: { readonly tall: Track; readonly high: Track; readonly before: number; readonly after: number } = {
  before: 115,
  after: 230,
  tall: [[-115, 1], [0, -0.6], [0, 0.82], [100, 1.04, "out"], [140, 0.9, "in"], [230, 1, "out"]],
  high: [[-115, 0], [0, 0.2, "out"], [115, 0, "in"]],
};
/** A machine's fall back on its rail: so far tipped, down in so long, and up again twice, each so long and so much of it. */
const ROCKS = { turn: 4 * DEG, drops: 90, back: [{ ms: 130, share: 0.4 }, { ms: 90, share: 0.15 }] } as const;
/** The rearing: up, and down again as the stamp of the status lands (stage/timing.ts `STAMP`), so high and so far back; not before he is this near his place, a share of his height. */
const REARS = { up: 115, down: 45, rings: 260, high: 0.1, turn: 8 * DEG, home: 0.15 } as const;
/**
 * How near its way passes to another before it goes round, as a share of the two of them side by side; how far up from him, a
 * dog in its leap and any other; and how far from its own place it goes straight for that, and has room to go round, in
 * shares of its height. Regression (filmed, 2026-12-23): they came home 40 px in front of the others, two or three bodies in one heap.
 */
const ROUND = { near: 0.42, over: 0.6, beyond: 0.42, home: 0.4, clear: 1.2 } as const;

/** Where a horse's feet are, before and behind the middle of its foot, by its height. */
const LEGS = { behind: 0.3, before: 0.3 } as const;
/** The Fence stands on a sleeper as long as itself: where that ends, by its height. */
const SLEEPER = { behind: 0.88, before: 0.88 } as const;

/** The least a struck drawing stands (stage/director.ts `beat.reducedHold`). */
const STANDS_MS = 80;

/** Whether it has a picture of its own to be struck in. */
const painted = (art: string): boolean => stage.poses(art).includes("hit");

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
  private readonly stumbles = new Stumbles();
  private readonly steps = new Steps();
  /** Those who are yet to lose their footing, and the clock their legs go by, as of this frame. */
  private readonly slips = new Map<FigureId, Slip>();
  private stride = 0;
  /** How far a scratch has each of them drawn off its place this frame, px. */
  private readonly back = new Map<FigureId, number>();

  /** A hit lands on it at `t`. When it loses its footing for it, where it only stumbles; else null. `strides`: it runs in painted drawings of its stride. */
  struck(b: Hit, f: StageFigure, t: number, { strides = false, ...comes }: Comes & { readonly strides?: boolean } = {}): number | null {
    if (b.blocked || b.amount === 0) return null;
    if (b.light === true) {
      const slip = this.stumbles.hit(f, b.amount, t, comes);
      if (slip === null) return null;
      if (strides) this.slips.set(b.who, slip);
      this.slip(t);
      return slip.at;
    }
    this.stumbles.harder(b.who, t);
    this.slips.delete(b.who);
    if (painted(f.art) || gaitOf(f.art) === "wheels") this.ups.set(b.who, t + Math.max(STANDS_MS, hitPause(b.amount, "medium") + FORCE_PAUSE * (b.force ?? 0) + CLASS[f.weight].hold));
    return null;
  }

  /** Those who slip by `t` are on the foot they slip on. */
  private slip(t: number): void {
    for (const [who, { at, hind }] of this.slips) {
      if (at > t) continue;
      this.slips.delete(who);
      this.steps.skips(who, toSlip(this.stride + this.steps.of(who), saltOf(who), hind ? "hind" : "fore"));
    }
  }

  /** It sets out to strike at `t`, from its own place. */
  strikes(who: FigureId, t: number): void {
    this.stumbles.strikes(who, t);
  }

  /** The steps of those that were scratched, once a frame, before any of them is laid out; `stride`: the clock the others' legs go by. */
  frame(stride: number, t: number, foes: readonly StageFigure[]): void {
    this.stride = stride;
    this.steps.frame(stride, foes.flatMap((f): (readonly [FigureId, number])[] => {
      const at = this.stumbles.last(f.id);
      return at === null ? [] : [[f.id, t - at]];
    }));
    this.slip(t);
  }

  /** How far a scratch has it behind its place, as the land goes by, px on the page. */
  behind(who: FigureId): number {
    return this.back.get(who) ?? 0;
  }

  /** How far its own steps are before the others', in ms of the stride. */
  stepsOf(who: FigureId): number {
    return this.steps.of(who);
  }

  /** When it last lost its footing for a scratch, on the stage's time, or null; and how far its forelegs have gone from under it, a share of its height (its hind legs: less than 0). */
  scratched(who: FigureId): number | null {
    return this.stumbles.last(who);
  }
  trips(who: FigureId, t: number): number {
    return this.stumbles.at(who, t)?.trips ?? 0;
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
    const at = this.drawn.get(f.id);
    return at === undefined ? null : { x: at.x, y: at.y + (this.round.get(f.id) ?? 0) - f.height };
  }

  /** Whether he is to rear, and is not home yet to do it. */
  waits(f: StageFigure): boolean {
    return this.due.has(f.id) && this.away(f, REARS.home);
  }

  /** Whether the foe is away from his place, `by` of his height or more. */
  private away(f: StageFigure, by: number): boolean {
    const at = this.drawn.get(f.id);
    return at !== undefined && Math.abs(at.x - (this.back.get(f.id) ?? 0) - f.feet.x) >= by * f.height;
  }

  /**
   * Where a foe's drawing stands on the stage this frame; `on`: px all of them have gone on ahead together, in which none
   * passes another. Regression (a film, 2026-12-23): the Hangman went on past a train he had beaten, and his crane rose off
   * the rail to go round the place where he had stood.
   */
  saw(who: FigureId, x: number, y: number, on = 0): void {
    this.drawn.set(who, { x: x + on, y: y - (this.round.get(who) ?? 0) });
  }

  clear(): void {
    this.ups.clear();
    this.rears.clear();
    this.due.clear();
    this.drawn.clear();
    this.round.clear();
    this.stumbles.clear();
    this.steps.clear();
    this.slips.clear();
    this.back.clear();
  }

  /** `base` with what the foe `f` does itself at `t`, among `foes`, all of them that stand; `railed`: it is on its rail, and goes round nobody. */
  carry(f: StageFigure, base: Carry, t: number, foes: readonly StageFigure[], railed = false): Carry {
    let { dy, turn } = base;
    const back = f.faces === "left" ? 1 : -1;
    const rolls = gaitOf(f.art) === "wheels";
    const lies = onBack(f.art);
    let tall = 1;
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
    } else if (up !== undefined && lies !== null) {
      tall = valueAt(ROLLS.tall, t - up);
      // Over about the middle of its body, and then on its feet.
      dy -= f.height * (valueAt(ROLLS.high, t - up) + (t < up ? lies * (1 - tall) : 0));
      if (t > up + ROLLS.after) this.ups.delete(f.id);
    } else if (up !== undefined) {
      const u = t < up ? over(t, up - UP.before, UP.before) : 1 - over(t, up, UP.after);
      // Up off its back to the height of its spring as the drawing changes, and down onto its feet out of it.
      dy -= f.height * UP.high * Math.sin((u * Math.PI) / 2);
      turn += back * UP.turn * (t < up ? -u : u * u);
      if (t > up + UP.after) this.ups.delete(f.id);
    }
    const far = this.stumbled(f, t);
    if (far !== null) {
      dy += far.dy;
      turn += far.turn;
      tall *= far.tall;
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
    const goes = railed ? 0 : this.goesRound(f, foes);
    this.round.set(f.id, goes);
    dy += goes;
    return { ...base, dx: base.dx + (far?.dx ?? 0), dy, turn, ...(tall === 1 ? {} : { tall }) };
  }

  /** What a scratch still has him do at `t`, on the ground or on a carriage; null for nothing. */
  stumbled(f: StageFigure, t: number): { readonly dx: number; readonly dy: number; readonly turn: number; readonly tall: number } | null {
    const s = this.stumbles.at(f.id, t);
    if (s === null) {
      this.back.delete(f.id);
      return null;
    }
    const kind = stumblerOf(f.art, f.rides !== undefined);
    // All of them run her way, so one who loses his pace falls behind with the land, to the right. One on a carriage goes back from what he faces.
    const back = f.faces === "left" ? 1 : -1;
    const dx = (f.rides === undefined ? 1 : back) * s.back * f.height;
    this.back.set(f.id, dx);
    // A man turns about his feet and a bird about itself. What stands on four legs or on wheels goes up about the hind ones, and down about the fore ones; a sleeper, about its ends.
    const ends = kind === "machine" || kind === "boat" ? wheelsOf(f.art) : kind === "rider" ? LEGS : kind === "post" ? SLEEPER : null;
    const over = ends === null ? 0 : Math.sin(Math.abs(s.nose)) * (s.nose > 0 ? ends.behind : ends.before) * f.height;
    return { dx, dy: s.down * f.height - over, turn: (kind === "rider" || kind === "flier" || kind === "runner" ? 1 : back) * s.nose, tall: 1 - s.sinks };
  }

  /** Px down (up: less than 0) it goes round another whose place it is passing. */
  private goesRound(f: StageFigure, foes: readonly StageFigure[]): number {
    const at = this.drawn.get(f.id);
    if (at === undefined || f.rides !== undefined) return 0;
    const clear = over(Math.abs(at.x - (this.back.get(f.id) ?? 0) - f.feet.x) / f.height, ROUND.home, ROUND.clear - ROUND.home);
    if (clear === 0) return 0;
    const up = DOGS.has(f.art) ? ROUND.over : ROUND.beyond;
    let most = 0;
    for (const o of foes) {
      if (o.id === f.id || o.rides !== undefined) continue;
      const side = ROUND.near * (f.height * aspectOf(f.art) + o.height * aspectOf(o.art));
      const u = 1 - (Math.abs(at.x - o.feet.x) / side) ** 2;
      if (u <= 0) continue;
      // Its leap takes it over him as far as it goes; and it is behind him however high it is.
      most = Math.min(most, -1, o.feet.y - at.y - up * o.height * u * clear);
    }
    return most;
  }
}
