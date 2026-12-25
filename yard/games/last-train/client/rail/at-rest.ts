// How a man stands on his handcar while nothing is done to him (ride.ts gait `trolley`): he goes down in the knees as his
// own car crosses a joint, puts his weight on his other leg now and then, and in his own time looks over at her. It is
// small, and it is never a hop: his boots stay where they are.
//
// Two alike are not one man twice (2026-12-25, as asked: "the second Brand Hand is not the first one twice (turned, a
// little nearer, another rhythm)"). Whoever stands beside another of his kind who faces the same way keeps his back to her,
// and turns about to look at her; he turns round too, and stays so, as long as there is something between him and her. How
// much nearer he stands is layout.tsx's (`stature`).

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
/** One with his back to her turns about for it, down in his knees and up again in so long, and is turned at the lowest. */
const ABOUT = { ms: 240, knees: 0.055 } as const;
/** So long after a blow, or after he is home from his own, he has her in his eye, ms. */
const MINDS_MS = 1700;
/** Two joints nearer to each other than this are heard as one, ms. */
const APART_MS = 600;

const smooth = (u: number): number => u * u * (3 - 2 * u);
const between = ([from, to]: readonly [number, number], u: number): number => from + (to - from) * u;
/** 0 to 1 and back to 0 over `ms`, from `at` on. */
const dips = (t: number, at: number, ms: number): number => Math.sin(Math.PI * over(t, at, ms));

type Man = { /** He keeps his back to her while nothing is between them; and whether he has it to her this frame. */ readonly turned: boolean; about: boolean; /** Until when he minds her, and when he began to; the stage's time. */ until: number; from: number; /** The joints his car has crossed, and when he was last heard to. */ joints: number; heard: number };

/** Whether he looks over at her at `t` of his own accord: since when, and until when. */
export function looksAt(who: FigureId, t: number): { readonly from: number; readonly to: number } {
  const every = between(LOOKS.every, hash01(who, 3)), i = Math.floor(t / every + hash01(who, 4));
  const lasts = between(LOOKS.lasts, hash01(who, 5 + i)), from = (i - hash01(who, 4)) * every + (every - lasts - LOOKS.back) * hash01(who, 6 + i);
  return { from, to: from + lasts };
}

/** When he takes his eye off her who would at `t`: a look of his own that he would be in the middle of then, he has out. */
function lets(who: FigureId, t: number): number {
  if (!Number.isFinite(t)) return t;
  const { from, to } = looksAt(who, t);
  return t > from - 2 * ABOUT.ms && t < to ? to : t;
}

export class AtRest {
  private readonly men = new Map<FigureId, Man>();

  /** Who stands beside the train, each frame, in the order they came. Whoever is there as another of his kind comes keeps the way he stands. */
  stand(figures: readonly StageFigure[]): void {
    for (const f of figures) {
      if (gaitOf(f.art) !== "trolley" || f.art === FENCE || this.men.has(f.id)) continue;
      const alike = figures.filter((o) => o.id !== f.id && this.men.has(o.id) && o.art === f.art && o.faces === f.faces).at(-1);
      this.men.set(f.id, { turned: alike !== undefined && !this.men.get(alike.id)!.turned, about: false, until: Number.NEGATIVE_INFINITY, from: Number.NEGATIVE_INFINITY, joints: Number.NaN, heard: Number.NEGATIVE_INFINITY });
    }
  }

  /** From `t` on he has her in his eye: he sets out at her, for as long as that takes (`until`), or is down from it. */
  minds(who: FigureId, t: number, until = t + MINDS_MS): void {
    const m = this.men.get(who);
    if (m === undefined) return;
    if (t > m.until) m.from = t;
    m.until = lets(who, until);
  }

  /** A blow of hers lands on him at `t`: it turns him about at once. */
  struck(who: FigureId, t: number): void {
    const m = this.men.get(who);
    if (m === undefined) return;
    m.from = Math.min(m.until >= t ? m.from : t, t - ABOUT.ms);
    m.until = Math.max(m.until, lets(who, t + MINDS_MS));
  }

  /** Whether he is drawn with his back to her this frame. */
  about(who: FigureId): boolean {
    return this.men.get(who)?.about === true;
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

    const own = looksAt(f.id, t), minds = t <= m.until + ABOUT.ms;
    let about = false;
    if (m.turned) {
      // One look goes into the next where he is struck in it.
      const [from, to] = minds ? [m.from, m.until] : [own.from, own.to];
      about = !(t >= from + ABOUT.ms / 2 && t < to + ABOUT.ms / 2);
      knees += ABOUT.knees * Math.max(dips(t, from, ABOUT.ms), dips(t, to, ABOUT.ms));
    }
    const looks = smooth(over(t, Math.max(own.from, m.until + ABOUT.ms), LOOKS.goes)) * (1 - smooth(over(t, own.to, LOOKS.back)));
    turn += hers * LOOKS.turn * looks;
    m.about = about;
    return { ...base, turn: base.turn + turn, tall: (base.tall ?? 1) * (1 - knees + LOOKS.tall * looks), ...(about ? { about: true as const } : {}) };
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
    for (const m of this.men.values()) m.from = m.until = Number.NEGATIVE_INFINITY;
  }

  clear(): void {
    this.men.clear();
  }
}
