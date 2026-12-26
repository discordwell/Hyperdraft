// How a man stands on his handcar while nothing is done to him (ride.ts gait `trolley`): he goes down in the knees as his
// own car crosses a joint, puts his weight on his other leg now and then, and in his own time looks over at her. It is
// small, and it is never a hop: his boots stay where they are.
//
// Two alike are not one man twice (2026-12-25, as asked: "the second Brand Hand is not the first one twice (turned, a
// little nearer, another rhythm)"). Whoever stands beside another of his kind who faces the same way keeps his back to her,
// for as long as he stands there: he has one drawing at rest, so he looks over his shoulder at her with no more than a
// lean. He is turned to her in what he strikes in and is struck in, and from when he is off his car on his way to her. How
// much nearer he stands is layout.tsx's (`stature`).
//
// Regression (a stranger's film, 2026-12-25): he turned about to look at her, and in one picture his torch was in his other
// hand, again and again while nothing happened.

import type { FigureId, StageFigure } from "../../../../packages/shell/src/game.ts";
import type { Carry } from "../../../../packages/shell/src/stage/scenery.ts";
import { hash01 } from "../../../../packages/shell/src/stage/rig.ts";
import type { Track } from "./falls.ts";
import { valueAt } from "./falls.ts";
import { over } from "./marks.ts";
import { CRUISE, saltOf } from "./parts.ts";
import { FENCE, JOINT, gaitOf } from "./ride.ts";

const DEG = Math.PI / 180;

/** His knees as his car goes over a joint, ms after it: a share of `KNEES`; and how far that is at most, a share of his height. */
const GIVES: Track = [[0, 0], [75, 1, "out"], [150, 0.9], [430, 0, "in"]];
const KNEES = 0.026;
/** His weight goes over to his other leg, in `ms`, every so long; he leans over it so far, and his knees give half way. */
const SHIFTS = { every: [2700, 4300], ms: 520, turn: 1.25 * DEG, knees: 0.02 } as const;
/** He looks over at her once in so long, for so long; how far he leans her way for it, and draws himself up; and how he gets there and back, ms. */
const LOOKS = { every: [5200, 8300], lasts: [950, 1700], turn: 2.1 * DEG, tall: 0.013, goes: 260, back: 380 } as const;
/** So long after a blow, or after he is home from his own, he looks at her no more of his own accord, ms. */
const MINDS_MS = 1700;
/** He is off his car once he is so high over it, a share of his height. */
const OFF = 0.02;
/** Two joints nearer to each other than this are heard as one, ms. */
const APART_MS = 600;

const smooth = (u: number): number => u * u * (3 - 2 * u);
const between = ([from, to]: readonly [number, number], u: number): number => from + (to - from) * u;
/** 0 to 1 and back to 0 over `ms`, from `at` on. */
const dips = (t: number, at: number, ms: number): number => Math.sin(Math.PI * over(t, at, ms));

type Man = { /** He keeps his back to her. */ readonly turned: boolean; /** The blows he has yet to land of those he has set out with, and whether he is off his car with them. */ blows: number; off: boolean; /** Until when he minds her, the stage's time. */ until: number; /** The joints his car has crossed, and when he was last heard to. */ joints: number; heard: number };

/** Whether he looks over at her at `t` of his own accord: since when, and until when. */
function looksAt(who: FigureId, t: number): { readonly from: number; readonly to: number } {
  const every = between(LOOKS.every, hash01(who, 3)), i = Math.floor(t / every + hash01(who, 4));
  const lasts = between(LOOKS.lasts, hash01(who, 5 + i)), from = (i - hash01(who, 4)) * every + (every - lasts - LOOKS.back) * hash01(who, 6 + i);
  return { from, to: from + lasts };
}

export class AtRest {
  private readonly men = new Map<FigureId, Man>();

  /** Who stands beside the train, each frame, in the order they came. Whoever is there as another of his kind comes keeps the way he stands. */
  stand(figures: readonly StageFigure[]): void {
    for (const f of figures) {
      if (gaitOf(f.art) !== "trolley" || f.art === FENCE || this.men.has(f.id)) continue;
      const alike = figures.filter((o) => o.id !== f.id && this.men.has(o.id) && o.art === f.art && o.faces === f.faces).at(-1);
      this.men.set(f.id, { turned: alike !== undefined && !this.men.get(alike.id)!.turned, blows: 0, off: false, until: Number.NEGATIVE_INFINITY, joints: Number.NaN, heard: Number.NEGATIVE_INFINITY });
    }
  }

  /** He sets out at her with so many blows. */
  strikes(who: FigureId, blows: number): void {
    const m = this.men.get(who);
    if (m === undefined) return;
    m.blows = blows;
    m.off = false;
    m.until = Number.POSITIVE_INFINITY;
  }

  /** One of them has landed. */
  lands(who: FigureId): void {
    const m = this.men.get(who);
    if (m !== undefined) m.blows = Math.max(0, m.blows - 1);
  }

  /** A blow of hers lands on him at `t`, or he is down on his car again. */
  minds(who: FigureId, t: number): void {
    const m = this.men.get(who);
    if (m === undefined) return;
    m.blows = 0;
    m.off = false;
    m.until = t + MINDS_MS;
  }

  /** He was drawn in `pose`, his feet `lift` of his height over his car. */
  drawn(who: FigureId, pose: string, lift: number): void {
    const m = this.men.get(who);
    if (m === undefined) return;
    if (m.blows > 0) m.off ||= lift > OFF;
    // On his way home he looks where he will come down.
    else if (pose !== "idle") m.off = false;
  }

  /** Whether his drawing at rest has his back to her. */
  about(who: FigureId): boolean {
    const m = this.men.get(who);
    return m !== undefined && m.turned && !m.off;
  }

  /** `f` at `t`, `way` the px of rail gone by, on top of `base`. */
  carry(f: StageFigure, base: Carry, t: number, way: number): Carry {
    const m = this.men.get(f.id);
    if (m === undefined) return base;
    const salt = saltOf(f.id), hers = f.faces === "left" ? -1 : 1;
    const joint = way / JOINT + salt, crossed = (joint - Math.floor(joint)) * (JOINT / CRUISE);
    let knees = KNEES * (0.65 + 0.35 * hash01(f.id, Math.floor(joint))) * valueAt(GIVES, crossed);

    const every = between(SHIFTS.every, hash01(f.id, 1)), i = Math.floor(t / every + hash01(f.id, 2)), since = t - (i - hash01(f.id, 2)) * every;
    const on = (n: number): number => (n % 2 === 0 ? 1 : -1) * (0.55 + 0.45 * hash01(f.id, 40 + n));
    let turn = SHIFTS.turn * (on(i - 1) + (on(i) - on(i - 1)) * smooth(over(since, 0, SHIFTS.ms)));
    knees += SHIFTS.knees * dips(since, 0, SHIFTS.ms);

    const own = looksAt(f.id, t);
    const looks = smooth(over(t, Math.max(own.from, m.until), LOOKS.goes)) * (1 - smooth(over(t, own.to, LOOKS.back)));
    turn += hers * LOOKS.turn * looks;
    return { ...base, turn: base.turn + turn, tall: (base.tall ?? 1) * (1 - knees + LOOKS.tall * looks), ...(this.about(f.id) ? { about: true as const } : {}) };
  }

  /** Whose cars have gone over a joint since the frame before, at `t`, with `way` px of rail gone by. */
  clanks(way: number, t: number, figures: readonly StageFigure[]): readonly FigureId[] {
    return figures.flatMap((f) => {
      const m = this.men.get(f.id);
      if (m === undefined) return [];
      const joints = Math.floor(way / JOINT + saltOf(f.id)), was = m.joints;
      m.joints = joints;
      if (joints !== was + 1 || t - m.heard < APART_MS) return [];
      m.heard = t;
      return [f.id];
    });
  }

  /** The page is brought to where it stands: nobody is on his way to her. */
  snap(): void {
    for (const m of this.men.values()) {
      m.blows = 0;
      m.off = false;
      m.until = Number.NEGATIVE_INFINITY;
    }
  }

  clear(): void {
    this.men.clear();
  }
}
