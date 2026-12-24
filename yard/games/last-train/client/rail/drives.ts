// How a machine strikes: it stays on its rail. It is thrown back against its brake, runs on at the train and is stopped
// hard with its nose down, and what it strikes with crosses to the train by itself: a jet of steam, slag, shot, a bolt, or
// a hook on its chain. Then it rolls back. One that hooks a carriage holds it until lost.ts has reeled it in.

import type { FigureId, StageFigure } from "../../../../packages/shell/src/game.ts";
import type { Carry } from "../../../../packages/shell/src/stage/scenery.ts";
import type { Size } from "../blow.ts";
import { DRIVES_MS, SHOT_MS } from "../blow.ts";
import { DRAW } from "../skin.tsx";
import type { Draw, Marks, Pen, Point } from "./marks.ts";
import { out, over } from "./marks.ts";
import type { Standing } from "./parts.ts";
import { afloat, starred, throwsOf } from "./ride.ts";
import type { Missile } from "./shots.ts";
import { shoot } from "./shots.ts";

const DEG = Math.PI / 180;
/**
 * What a machine flings in one move, where that is not what its picture always throws (beats.tsx `FLINGS`): nothing of its own
 * (the kitchens do: diner.ts, and the juggler, who doesn't drive at her either: show.ts), what it holds put into the carriage
 * over it, or a missile.
 */
export type Fling = "kitchens" | "stabs" | "juggles" | Missile;
/** Back against the brake, on at the train, and home, ms at Normal; it is stopped this long before what it throws lands. */
const LEGS = { back: 200, on: 120, home: 240 } as const;
const STOPS = DRIVES_MS - LEGS.back - LEGS.on;
/** How far back and how far on, px at most and as a share of its height, and back no further than the page has room behind it, `least` at any rate; how long it stands there before it rolls home. */
const BACK = { px: 34, share: 0.16, least: 16 } as const;
const ON = { px: 90, share: 0.42 } as const;
const STANDS_MS = 40;
/** The furthest one that stabs rolls for it, as a share of its height. */
const STABS = 0.75;
/** How far its nose goes up on the way back, and down as it is stopped. */
const NOSE = { up: 0.5 * DEG, down: 1.5 * DEG } as const;
/** The least a chain and a hook are drawn, as a share of their size at scale 1. */
const LEAST = 0.8;

/** Where what it strikes with leaves it, from the middle of its foot: shares of its width, the way it goes, and of its height. */
const MOUTHS: Readonly<Record<string, readonly [number, number]>> = {
  // Out of the splash its picture shows.
  "enemy/milk_train": [0.4, 0.55],
  "enemy/hangman": [0.445, 0.19],
  "enemy/hangmans_widow": [0.42, 0.24],
  // The burst at its plough.
  "enemy/mail_engine": [0.424, 0.1],
  "enemy/company_town": [0.43, 0.932],
  // The one its front house stood before.
  "enemy/company_town_two": [-0.02, 0.95],
  "enemy/bessemer": [0.36, 0.77],
  "enemy/copy_works": [0.6, 0.88],
  "enemy/bessemer_two": [0.36, 0.77],
  "enemy/riverboat_queen": [0.45, 0.16],
  // The weight goes off his mallet.
  "enemy/medicine_show": [0.6, 0.27],
  "enemy/rail_gang": [0.353, 0.282],
  // The end of the plank its man swings round, and the hole in the sack its crane lets go of.
  "enemy/turntable": [0.434, 0.286],
  "enemy/mail_van": [0.7, 0.34],
  // The end of the slag its picture shows out of the lip.
  "enemy/slag_ladle": [0.73, 0.3],
  // Before the first of the parcels its picture shows out of the gun.
  "enemy/gun_car": [0.677, 0.825],
  // The block out of the tongs.
  "enemy/cold_front": [0.447, 0.376],
  // The end of the plate it rolls out.
  "enemy/model_two": [0.655, 0.355],
  // The bell, brought down on the ground, and the stamp.
  "enemy/chair": [0.68, 0.1],
  "enemy/town_model": [0.25, 0.08],
  // The point of his fork, held out.
  "enemy/devil_table": [0.149, 1.016],
};
const MOUTH = [0.42, 0.36] as const;
/** What a hook goes out on, where that is no chain of steel: hers is wool. */
const LINES: Readonly<Record<string, string>> = { "enemy/her_hook": DRAW.devil };

type Leg = { readonly at: number; readonly ms: number; readonly to: number; readonly goes: (u: number) => number };
type Drive = { readonly legs: Leg[]; stopped: readonly number[]; readonly back: number };
/** A hook out on its chain, from when until when: where its end is, and where it hangs, as each frame is drawn. */
type Chain = { readonly leaves: number; ends: number; at: (t: number) => Point | null; slack: (t: number) => number };

const smooth = (u: number): number => u * u * (3 - 2 * u);
/** The other half of a stop: it has run on and the brake bites. */
const runs = (u: number): number => 1 - (1 - u) ** 1.7;

/** Links from `a` to `b`, the chain hanging `sag` px down between them. */
function links(pen: Pen, a: Point, b: Point, sag: number, k: number, ink: string): void {
  const long = Math.hypot(b.x - a.x, b.y - a.y);
  const n = Math.max(2, Math.ceil(long / (15 * k)));
  const on = (u: number): Point => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u + 4 * sag * u * (1 - u) });
  for (let i = 0; i < n; i++) {
    const [p, q] = [on(i / n), on((i + 1) / n)];
    const half = (Math.hypot(q.x - p.x, q.y - p.y) / 2 + 2 * k) / k, h = i % 2 === 0 ? 4.6 : 2.6;
    pen.at((p.x + q.x) / 2, (p.y + q.y) / 2, Math.atan2(q.y - p.y, q.x - p.x), k).poly([-half, 0, -half * 0.7, -h, half * 0.7, -h, half, 0, half * 0.7, h, -half * 0.7, h], ink, 2.2 * k);
  }
}

/** The hook itself, opening the way it goes, its middle on what it takes. */
function hook(pen: Pen, p: Point, turn: number, k: number): void {
  pen.at(p.x, p.y, turn, k).poly([-30, -5, -8, -6, 4, -17, 19, -16, 29, -4, 28, 11, 17, 21, 3, 22, 13, 13, 17, 4, 13, -5, 6, -5, -4, 6, -30, 5], DRAW.steel, 3 * k);
  pen.poly([-34, -9, -19, -9, -19, 9, -34, 9], DRAW.devil, 2.6 * k);
}

export class Drives {
  private readonly marks: Marks;
  private readonly drives = new Map<FigureId, Drive>();
  private readonly chains = new Map<FigureId, Chain>();

  constructor(marks: Marks) {
    this.marks = marks;
  }

  /**
   * `f` strikes at `lands`, for the first time in its act (`first`) or again while it is still out there; `pace` ms of the
   * stage's time to one at Normal. `at`: where it stands as each frame is drawn; `hangs`: where its own hook hangs, if it
   * has one; `to`: what it strikes; `room`: from its back to the page's edge; `ahead`: from its front to the back of the
   * one before it on its rail, which it runs no nearer to; `chips`: the ink of the Riverboat Queen's.
   */
  strikes(f: StageFigure, o: { readonly lands: number; readonly pace: number; readonly first: boolean; readonly size: Size; readonly at: () => Standing | null; readonly hangs: () => Point | null; readonly to: () => Point; readonly room: number; readonly ahead: number; readonly k: number; readonly chips?: string; readonly flings?: Exclude<Fling, "juggles"> }): void {
    const { lands, pace, at, k, flings } = o;
    const dir = f.faces === "right" ? 1 : -1;
    const back = -Math.min(BACK.px, BACK.share * f.height, Math.max(BACK.least, o.room)), ahead = Math.max(0, Math.min(ON.px, ON.share * f.height, o.ahead));
    const [x, y] = MOUTHS[f.art] ?? MOUTH;
    const mouth = (): Point => {
      const s = at();
      return s === null ? { x: 0, y: 0 } : { x: s.x + dir * x * s.w, y: s.y - y * s.h };
    };
    // One that stabs what stands over it rolls until it is under that.
    const on = flings === "stabs" ? Math.max(-STABS * f.height, Math.min(STABS * f.height, dir * (o.to().x - mouth().x))) : flings === "kitchens" ? 0 : ahead;
    const stops = lands - STOPS * pace, sets = stops - LEGS.on * pace, from = sets - LEGS.back * pace;
    const was = o.first ? undefined : this.drives.get(f.id);
    const d: Drive = was ?? { legs: [], stopped: [], back };
    if (o.first) d.legs.push({ at: from, ms: LEGS.back * pace, to: back, goes: out });
    d.legs.push({ at: sets, ms: LEGS.on * pace, to: on, goes: runs }, { at: lands + STANDS_MS * pace, ms: LEGS.home * pace, to: 0, goes: smooth });
    d.stopped = [...d.stopped, stops];
    this.drives.set(f.id, d);
    const throws = flings ?? throwsOf(f.art);
    if (o.first && flings !== "kitchens" && !afloat(f.art)) this.brakes(throws === "steam" || throws === "milk", from, sets, dir, at, k);
    if (throws === "kitchens") return;
    if (throws === "stabs") return this.stabs(lands, pace, mouth, o.to, k);
    if (throws === "hook") return this.casts(f.id, lands, pace, dir, { ...o, ink: LINES[f.art] ?? DRAW.steel });
    shoot(this.marks, { kind: throws, size: o.size, from: mouth, to: o.to, lands, k, flashed: starred(f.art), ...(o.chips === undefined ? {} : { chips: o.chips }) });
  }

  /** The fork goes up out of his hand into what stands over him, and its handle shakes there. */
  private stabs(lands: number, pace: number, from: () => Point, to: () => Point, k: number): void {
    const goes = lands - SHOT_MS * pace, ends = lands + 260 * pace;
    this.marks.add(goes, ends, (pen, t) => {
      const [a, b] = [from(), to()];
      const u = over(t, goes, lands - goes), v = over(t, lands, ends - lands);
      const turn = Math.atan2(b.y - a.y, b.x - a.x) + 0.16 * Math.sin(30 * v) * (1 - v);
      const long = Math.hypot(b.x - a.x, b.y - a.y) * u * (1 - out(over(v, 0.6, 0.4)));
      if (long < 4) return;
      const tip = 26 * k;
      pen.at(a.x, a.y, turn).poly([0, -4.5 * k, long, -4.5 * k, long, 4.5 * k, 0, 4.5 * k], DRAW.steel, 3 * k);
      for (const side of [-1, 1]) pen.poly([long - 4 * k, side * 3 * k, long + 4 * k, side * 11 * k, long + tip, side * 9 * k, long + tip, side * 5 * k, long + 8 * k, side * 5 * k], DRAW.steel, 3 * k);
    });
  }

  /** What its brake throws up as it is driven back against it: steam out of the cylinders of one that has them, else sparks from under its wheels. */
  private brakes(steam: boolean, from: number, to: number, dir: 1 | -1, at: () => Standing | null, k: number): void {
    const ends = to + (steam ? 0.6 * (to - from) : 0);
    this.marks.add(from, ends, (pen, t) => {
      const s = at();
      if (s === null) return;
      const u = over(t, from, ends - from);
      if (steam) {
        for (const [x, late] of [[0.36, 0], [0.16, 0.22]] as const) {
          const v = over(u, late, 1 - late);
          if (v <= 0) continue;
          const r = 15 * k * (0.5 + out(v)) * (1 - v * v), far = 34 * k * out(v);
          pen.at(s.x + dir * (x * s.w + far), s.y - 0.1 * s.h).puff([[0, 0, r], [dir * r * 0.95, r * 0.25, r * 0.72], [-dir * r * 0.8, r * 0.3, r * 0.6], [dir * r * 0.2, -r * 0.55, r * 0.6]], DRAW.white, 2.6 * k);
        }
        return;
      }
      const beat = Math.floor((t - from) / 40);
      for (const [i, x] of [0.3, -0.24].entries())
        for (let j = 0; j < 3; j++) {
          const long = (20 + 9 * ((beat + i + j) % 3)) * k * (1 - 0.5 * u);
          pen.at(s.x + dir * x * s.w, s.y - 2 * k, (dir > 0 ? 0 : Math.PI) + dir * -(0.16 + 0.3 * j + 0.1 * (beat % 2))).poly([6 * k, -2.6 * k, long + 6 * k, 0, 6 * k, 2.6 * k], j % 2 === 0 ? DRAW.lamp : DRAW.white, 1.8 * k);
        }
    });
  }

  /** The hook goes over on its chain, lands and comes back, unless it is told to hold on (`holds`). */
  private casts(who: FigureId, lands: number, pace: number, dir: 1 | -1, o: { readonly hangs: () => Point | null; readonly to: () => Point; readonly k: number; readonly ink: string }): void {
    const leaves = lands - SHOT_MS * pace, returns = lands + 70 * pace, home = 150 * pace;
    const k = Math.max(LEAST, o.k);
    const chain: Chain = {
      leaves,
      ends: returns + home,
      at: (t) => {
        const a = o.hangs(), b = o.to();
        if (a === null) return null;
        const u = t < lands ? over(t, leaves, lands - leaves) : 1 - smooth(over(t, returns, home));
        return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
      },
      slack: (t) => (t < lands ? 0.12 * (1 - over(t, leaves, lands - leaves)) : 0.16 * over(t, returns, home)),
    };
    this.chains.set(who, chain);
    const draw: Draw = (pen, t) => {
      const a = o.hangs(), b = chain.at(t);
      if (a === null || b === null || t >= chain.ends) return;
      const long = Math.hypot(b.x - a.x, b.y - a.y);
      if (long < 12 * k) return;
      links(pen, a, b, chain.slack(t) * long, k, o.ink);
      hook(pen, b, long < 1 ? (dir > 0 ? 0 : Math.PI) : Math.atan2(b.y - a.y, b.x - a.x), k);
    };
    this.marks.add(leaves, lands + 1200 * pace, draw);
  }

  /** Its hook has closed at `t` on what goes the way `at` says, and lets go of it at `ends`; it does not roll home before `rolls`. */
  holds(who: FigureId, rolls: number, ends: number, at: (t: number) => Point): void {
    const chain = this.chains.get(who);
    if (chain !== undefined) {
      chain.at = at;
      chain.slack = () => 0;
      chain.ends = ends;
    }
    const legs = this.drives.get(who)?.legs;
    const home = legs?.at(-1);
    if (legs !== undefined && home !== undefined) legs[legs.length - 1] = { ...home, at: Math.max(home.at, rolls) };
  }

  /** `base` with what the foe's own drive does to it at `t`. The picture of its throw has no hook on it, so it is shown until the thrown one is home. */
  carry(f: StageFigure, base: Carry, t: number): Carry {
    const d = this.drives.get(f.id);
    if (d === undefined) return base;
    const last = d.legs.at(-1)!;
    if (t >= last.at + last.ms) {
      this.drives.delete(f.id);
      return base;
    }
    let x = 0;
    for (const [i, l] of d.legs.entries()) {
      if (t < l.at) break;
      const next = d.legs[i + 1];
      x += (l.to - x) * l.goes(over(next !== undefined ? Math.min(t, next.at) : t, l.at, l.ms));
    }
    const dir = f.faces === "right" ? 1 : -1;
    const since = t - (d.stopped.findLast((s) => t >= s) ?? Number.POSITIVE_INFINITY);
    const dips = since < 0 || !Number.isFinite(since) ? 0 : Math.exp(-since / 130) * Math.cos(since / 34) * Math.min(1, since / 24);
    const chain = this.chains.get(f.id);
    return { ...base, ...(chain !== undefined && t >= chain.leaves && t < chain.ends ? { pose: "attack" } : {}), dx: base.dx + dir * x, turn: base.turn + dir * (NOSE.down * dips - (x < 0 ? NOSE.up * (x / d.back) : 0)) };
  }

  /** Whether it is out on its drive: it goes round nobody. */
  out(who: FigureId): boolean {
    return this.drives.has(who);
  }

  clear(): void {
    this.drives.clear();
    this.chains.clear();
  }
}
