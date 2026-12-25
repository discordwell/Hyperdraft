// How a foe bears itself through a turn, on top of what the shell has it do (stage/director.ts) and of its gait (ride.ts):
// one struck out of its stride gets up in a spring, where its drawing changed between two frames, and a machine, tipped on
// its hind wheels, drops back on its rail and rocks (a man or a beast painted at rest alone has not changed, and only leans
// back); one that is only scratched stumbles (stumble.ts); one that grows stronger rears and stamps, so it is seen to do it
// itself; one running to its victim or home goes round whoever stands in its way, on the train's side of him and drawn
// behind him; and a dog that let go of her comes down on its forefeet and runs the rest of the way.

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
import { DOGS, gaitOf, onBack, onRails, stumblerOf } from "./ride.ts";
import type { Foot } from "./strides.ts";
import { toSlip } from "./strides.ts";
import type { Comes } from "./stumble.ts";
import { Steps, Stumbles } from "./stumble.ts";

const DEG = Math.PI / 180;
/** The spring up: so long before its drawing changes and so long after, so high, and so far over. */
const UP = { before: 90, after: 150, high: 0.16, turn: 15 * DEG } as const;
/**
 * One painted on its back rolls over onto its feet (2026-12-25, as asked: it "turns back onto his feet like a flat playing
 * card through a single line ... and lands unheard"): it curls up where it lies, its head coming up to the boot, and is off
 * the ground with that; its drawing changes as it is smallest, into the one with its legs gathered under it and the boot
 * caught, as high and as far nose up; and it unrolls out of that, up and on, and comes down on its forefeet. Never thinner than a dog is on its side. Ms
 * from when its drawing changes: how `tall` it is, how `high` up it goes and how `far` behind its place it is, shares of
 * its height, and how far its nose is up. `lands`: when it is down.
 */
const ROLLS: { readonly tall: Track; readonly high: Track; readonly far: Track; readonly nose: Track; readonly lands: number; readonly after: number } = {
  lands: 210,
  after: 340,
  tall: [[-150, 1], [-120, 1.03, "out"], [-20, 0.7, "even"], [0, 0.68], [0, 0.72], [80, 1.05, "out"], [210, 1], [255, 0.93, "out"], [340, 1]],
  high: [[-150, 0], [-70, 0], [0, 0.12, "in"], [85, 0.27, "out"], [210, 0, "in"]],
  far: [[-150, 0], [0, 0], [0, 0.42], [260, 0, "out"]],
  nose: [[-150, 0], [-110, -2 * DEG], [0, 13 * DEG, "even"], [90, 9 * DEG], [210, -7 * DEG], [300, 0, "out"]],
};
/** A machine's fall back on its rail: so far tipped, down in so long, and up again twice, each so long and so much of it. */
const ROCKS = { turn: 4 * DEG, drops: 90, back: [{ ms: 130, share: 0.4 }, { ms: 90, share: 0.15 }] } as const;
/** The rearing: up, and down again as the stamp of the status lands (stage/timing.ts `STAMP`), so high and so far back; not before he is this near his place, a share of his height. */
const REARS = { up: 115, down: 45, rings: 260, high: 0.1, turn: 8 * DEG, home: 0.15 } as const;
/**
 * How near its way passes to another before it goes round, as a share of the two of them side by side; how much further from
 * the eye the ground is it goes on there; and how far from its own place it goes straight for that, and has room to go round, in
 * shares of its height. Regression (filmed, 2026-12-23): they came home 40 px in front of the others, two or three bodies in one heap.
 */
const ROUND = { near: 0.42, beyond: 0.42, home: 0.4, clear: 1.2 } as const;

/** One who went up at her was off the ground once he was so high over it, and is on it again so near it, shares of his height. */
const LEAPT = { off: 0.25, down: 0.05 } as const;
/** A dog in the air goes nose up and comes down nose first: the most it does, at how many of its heights a ms, and how long its body takes to follow. */
const NOSES = { most: 10 * DEG, at: 0.004, follows: 45 } as const;
/** How its forelegs fold under it as it lands, a share of its height. */
const LANDS: Track = [[0, 0.13], [50, 0.19, "out"], [200, 0, "in"]];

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
  private readonly due = new Map<FigureId, (t: number, stands: boolean) => void>();
  /** Those who have set out at her: whether he has been off the ground, how far over it he was drawn last and when, px, and how far a dog's nose is up. */
  private readonly leapt = new Map<FigureId, { off: boolean; lift: number; t: number; nose: number }>();
  /** When each dog last came down from that; and how much further from the eye than his own the ground is that each runs on this frame, px. */
  private readonly landed = new Map<FigureId, number>();
  private readonly lanes = new Map<FigureId, number>();
  /** Where each foe was drawn last frame, its going round left out. */
  private readonly drawn = new Map<FigureId, { readonly x: number; readonly y: number }>();
  private readonly round = new Map<FigureId, number>();
  private readonly stumbles = new Stumbles();
  private readonly steps = new Steps();
  /** Those whose legs are yet to be brought to another place in their stride: when, and which; and the clock they all go by, as of this frame. */
  private readonly slips = new Map<FigureId, { readonly at: number; readonly foot: Foot }>();
  /** Those whom a hard blow had, who are to come down onto their feet out of their spring up, and when. */
  private readonly downs = new Map<FigureId, number>();
  private stride = 0;
  /** How far a scratch has each of them drawn off its place this frame, px. */
  private readonly back = new Map<FigureId, number>();

  /** A hit lands on it at `t`. When it loses its footing for it, where it only stumbles; else null. `strides`: it runs in painted drawings of its stride. */
  struck(b: Hit, f: StageFigure, t: number, { strides = false, ...comes }: Comes & { readonly strides?: boolean } = {}): number | null {
    if (b.blocked || b.amount === 0) return null;
    if (b.light === true) {
      const slip = this.stumbles.hit(f, b.amount, t, comes);
      if (slip === null) return null;
      if (strides) this.slips.set(b.who, { at: slip.at, foot: slip.hind ? "hind" : "fore" });
      this.slip(t);
      return slip.at;
    }
    this.stumbles.harder(b.who, t);
    this.slips.delete(b.who);
    if (!painted(f.art) && gaitOf(f.art) !== "wheels") return null;
    const up = t + Math.max(STANDS_MS, hitPause(b.amount, "medium") + FORCE_PAUSE * (b.force ?? 0) + CLASS[f.weight].hold);
    this.ups.set(b.who, up);
    const rolls = onBack(f.art) !== null, gait = gaitOf(f.art);
    // What rolls never leaves its rail, what flies has none, and on a carriage only a scratch is his own.
    if (gait !== "wheels" && gait !== "air" && f.rides === undefined) this.downs.set(b.who, up + (rolls ? ROLLS.lands : UP.after));
    if (rolls && strides) this.slips.set(b.who, { at: up, foot: "gathered" });
    return null;
  }

  /** Those whose time it is by `t` have their legs there. */
  private slip(t: number): void {
    for (const [who, { at, foot }] of this.slips) {
      if (at > t) continue;
      this.slips.delete(who);
      this.steps.skips(who, toSlip(this.stride + this.steps.of(who), saltOf(who), foot));
    }
  }

  /** It sets out to strike at `t`, from its own place. */
  strikes(who: FigureId, t: number): void {
    this.stumbles.strikes(who, t);
    this.leapt.set(who, { off: false, lift: 0, t, nose: 0 });
  }

  /** How much further from the eye than his own the ground is he runs on as he goes round another, px. */
  lane(who: FigureId): number {
    return this.lanes.get(who) ?? 0;
  }

  /** `f` is drawn with his feet `lift` px over the ground he goes on, once a frame: whether he has come down on it just now, out of his leap at her or his spring up off a hard blow. `strides`: he runs in painted drawings of his stride. */
  comesDown(f: StageFigure, lift: number, t: number, strides: boolean): boolean {
    const down = this.downs.get(f.id);
    if (!(down !== undefined && t >= down ? this.downs.delete(f.id) : this.leapsDown(f, lift, t))) return false;
    if (strides) this.steps.skips(f.id, toSlip(this.stride + this.steps.of(f.id), saltOf(f.id), "fore"));
    if (DOGS.has(f.art)) this.landed.set(f.id, t);
    return true;
  }

  private leapsDown(f: StageFigure, lift: number, t: number): boolean {
    const l = this.leapt.get(f.id);
    if (l === undefined || t <= l.t) return false;
    const goes = (lift - l.lift) / ((t - l.t) * f.height * NOSES.at);
    l.nose += (Math.max(-1, Math.min(1, goes)) * NOSES.most - l.nose) * (1 - Math.exp((l.t - t) / NOSES.follows));
    l.lift = lift;
    l.t = t;
    if (lift > LEAPT.off * f.height) l.off = true;
    if (!l.off || lift > LEAPT.down * f.height) return false;
    l.off = false;
    return true;
  }

  /** The steps of those that were scratched, once a frame, before any of them is laid out; `stride`: the clock the others' legs go by. Whoever is to rear and is none of `foes`, on a carriage or in the sky, has no ground to do it on. */
  frame(stride: number, t: number, foes: readonly StageFigure[]): void {
    this.stride = stride;
    for (const [who, due] of this.due) {
      if (foes.some((f) => f.id === who)) continue;
      this.due.delete(who);
      due(t, false);
    }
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
    const landed = this.landed.get(who);
    return (this.stumbles.at(who, t)?.trips ?? 0) + (landed === undefined ? 0 : valueAt(LANDS, t - landed));
  }

  falls(who: FigureId): void {
    this.ups.delete(who);
    this.rears.delete(who);
    this.due.delete(who);
    this.leapt.delete(who);
    this.downs.delete(who);
  }

  gains(who: FigureId, glyph: string, delta: number, at: () => { readonly x: number; readonly y: number; readonly w: number } | null, marks: Marks, k: number, heard: () => void): void {
    if (glyph !== STRENGTH || delta <= 0) return;
    // One still on his way home from a blow does it as he is back, and it is heard then.
    this.due.set(who, (now, stands) => {
      heard();
      if (!stands) return;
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
    this.leapt.clear();
    this.landed.clear();
    this.downs.clear();
    this.lanes.clear();
    this.drawn.clear();
    this.round.clear();
    this.stumbles.clear();
    this.steps.clear();
    this.slips.clear();
    this.back.clear();
  }

  /** `base` with what the foe `f` does itself at `t`, among `foes`, all of them that stand; `railed`: it is on its rail, and goes round nobody. */
  carry(f: StageFigure, base: Carry, t: number, foes: readonly StageFigure[], railed = false): Carry {
    let { dx, dy, turn } = base;
    const back = f.faces === "left" ? 1 : -1;
    const rolls = gaitOf(f.art) === "wheels";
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
    } else if (up !== undefined && onBack(f.art) !== null) {
      tall = valueAt(ROLLS.tall, t - up);
      // All of them run her way, to the left: what lies there is behind.
      dx += f.height * valueAt(ROLLS.far, t - up);
      dy -= f.height * valueAt(ROLLS.high, t - up);
      turn += back * valueAt(ROLLS.nose, t - up);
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
      due(t, true);
    }
    if (DOGS.has(f.art)) turn += back * (this.leapt.get(f.id)?.nose ?? 0);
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
    const { goes, lane } = railed ? { goes: 0, lane: 0 } : this.goesRound(f, foes);
    this.round.set(f.id, goes);
    this.lanes.set(f.id, lane);
    dy += goes;
    return { ...base, dx: dx + (far?.dx ?? 0), dy, turn, ...(tall === 1 ? {} : { tall }), ...(lane === 0 ? {} : { beyond: lane }) };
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
    // On a carriage a dog is drawn as it stands: it goes down in front as one, about its hind legs, as its forelegs give.
    const nose = kind === "dog" && f.rides !== undefined ? s.nose - s.trips / aspectOf(f.art) : s.nose;
    // A man turns about his feet and a bird about itself. What stands on four legs or on wheels goes up about the hind ones, and down about the fore ones; a sleeper, about its ends.
    const ends = kind === "machine" || kind === "boat" ? wheelsOf(f.art) : kind === "rider" || kind === "dog" ? LEGS : kind === "post" ? SLEEPER : null;
    const over = ends === null ? 0 : Math.sin(Math.abs(nose)) * (nose > 0 ? ends.behind : ends.before) * f.height;
    return { dx, dy: s.down * f.height - over, turn: (kind === "rider" || kind === "flier" || kind === "runner" ? 1 : back) * nose, tall: 1 - s.sinks };
  }

  /** Px down (up: less than 0) it goes round another whose place it is passing; `lane`: how much further from the eye the ground is it runs on there. */
  private goesRound(f: StageFigure, foes: readonly StageFigure[]): { readonly goes: number; readonly lane: number } {
    const at = this.drawn.get(f.id), none = { goes: 0, lane: 0 };
    // Regression (filmed, 2026-12-25): a man who rolled in past his mate's place hung a third of his height over his handcar.
    // What stands on rails has no other ground to go round on, but for a man in the air on his way to her.
    if (at === undefined || f.rides !== undefined || (onRails(f.art) && (this.leapt.get(f.id)?.lift ?? 0) <= LEAPT.down * f.height)) return none;
    const clear = over(Math.abs(at.x - (this.back.get(f.id) ?? 0) - f.feet.x) / f.height, ROUND.home, ROUND.clear - ROUND.home);
    if (clear === 0) return none;
    let goes = 0, lane = 0;
    for (const o of foes) {
      if (o.id === f.id || o.rides !== undefined) continue;
      const side = ROUND.near * (f.height * aspectOf(f.art) + o.height * aspectOf(o.art));
      const u = 1 - (Math.abs(at.x - o.feet.x) / side) ** 2;
      if (u <= 0) continue;
      const row = o.feet.y - ROUND.beyond * o.height * u * clear;
      // Its leap takes it over him as far as it goes; and it is behind him however high it is.
      goes = Math.min(goes, -1, row - at.y);
      lane = Math.max(lane, f.feet.y - row);
    }
    return { goes, lane };
  }
}
