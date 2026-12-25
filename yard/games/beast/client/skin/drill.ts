import type { Kit, Point } from './kit.ts';
import type { Stance } from './foe-acts.ts';
import type { Grip, Man, Pose } from './man.ts';
import { toward } from './man.ts';
import { heave } from './foe-pose.ts';

// What a trained man does with the bones of man.ts (2026-12-24, as asked for: "more like MTF task force"): he breathes,
// looks over the room and shifts his weight; he sets himself before a blow; struck, he is thrown back on one foot and has
// himself again; in a fright he runs on his own legs, looking back; and behind a door he does his job at the bars. A unit
// says the ways it stands at the ends of these, and he goes from one to the next.
const { sin, cos, abs, max, min, PI, sign } = Math;

export type Drill = {
  readonly easy: Pose;
  /** Before a blow, and at its top. */
  readonly ready: Pose;
  readonly blow: Pose;
  /** Thrown back by a scare. */
  readonly hit: Pose;
  /** What he carries as he runs: his legs are the run's. */
  readonly runs: Pose;
  /** Behind a door, at a time: what he does there. */
  readonly caged: (time: number) => Pose;
  readonly grips?: readonly [Grip | null, Grip | null];
  /** The stance he stands in before a blow (foe-acts.ts `READY`). */
  readonly before?: Stance;
  /** How much he moves while nothing is asked of him, 1 for most. */
  readonly calm?: number;
  /** Asleep in a room one hand long: what is another than sitting down with it where he stood. */
  readonly sleeps?: Partial<Pose>;
  /** The last word on how he stands, over all of it. */
  readonly own?: (pose: Pose, now: Now) => Pose;
};
/** What goes on with him at a moment: each 0 to 1. */
export type Now = { readonly time: number; readonly attack: number; readonly hit: number; readonly ready: number; readonly down: number; readonly runs: number; readonly fright: number };

/** One way he stands, like another but for what is named. */
export const like = (pose: Pose, change: Partial<Pose>): Pose => ({ ...pose, ...change });
const add = (a: Point, x: number, y: number, z: number): Point => [a[0] + x, a[1] + y, a[2] + z];

/** His legs at a run, `phase` round of two steps, over how he carries himself. */
function strides(p: Pose, phase: number): Pose {
  const leg = (k: 0 | 1): Pose['feet'][0] => {
    const a = phase + k * PI, ahead = sin(a), lifts = max(0, cos(a));
    return [k === 0 ? -4.6 : 4.6, 2 + 21 * ahead, 15 * lifts + 2 * max(0, -ahead), 0, .95 * max(0, -ahead + .35 * lifts)];
  };
  const swing = .22 * sin(phase);
  return like(p, { hips: [0, 46.5 + 2.6 * abs(cos(phase)), 2], pelvis: [.12, swing, 0], chest: add(p.chest, .2, -1.5 * swing, 0), feet: [leg(0), leg(1)], knees: [[-.12, 0, 1], [.12, 0, 1]] });
}

/** His legs alone, under whatever the rest of him does: how he comes over for a blow, and backs home from it with his face to the Beast. `k`: how long his steps are. */
function steps(p: Pose, phase: number, k: number): Pose {
  const run = strides(p, phase), short = (f: Pose['feet'][0]): Pose['feet'][0] => [f[0], 2 + (f[1] - 2) * k, f[2] * k, f[3], f[4] * k];
  return like(p, { hips: [p.hips[0], max(p.hips[1], 44) + (run.hips[1] - 46.5) * k, p.hips[2]], pelvis: [p.pelvis[0], p.pelvis[1] * (1 - k) + run.pelvis[1], 0], feet: [short(run.feet[0]), short(run.feet[1])], knees: run.knees });
}

/** Down on the floor with his head on his chest, breathing slowly. */
const asleep = (d: Drill, t: number): Pose => { const b = .03 * sin(t * 1.05); return like(d.easy, { hips: [0, 8.5, -8], pelvis: [-.1, 0, 0], chest: [.42 + b, .06, .05], head: [.62 - b, .1, .2], feet: [[-9, 17, 0, -.3, 0], [9, 14, 0, .3, 0]], knees: [[-.5, .9, .5], [.5, .9, .5]], ...d.sleeps }); };
/** A shoulder to the bars, all of them together: `k` how hard now. */
const shoving = (p: Pose, k: number): Pose => like(p, { hips: [0, 45.5 - 2 * k, 5 + 4 * k], pelvis: [.12, -.3, 0], chest: [.3 + .1 * k, -.34, .06], head: [.1, .2, 0], feet: [[-9, -13, 0, -.5, .35], [8, 13, 0, .05, 0]] });

/** Has a man do his drill. `then` runs once he stands, for what hangs or shines on him. */
export function drill(kit: Kit, him: Man, d: Drill, then?: (now: Now) => void): void {
  let last = 0, was = 0, phase = 0, going = 0, pace = 0;
  const calm = d.calm ?? 1;
  kit.move((time, attack, hit) => {
    const { flees, down, eyes, across, goes } = kit.mood, dt = max(0, min(.1, time - last)), gone = across - was;
    // His own act takes him somewhere, or a fright does: he runs there, and backs home with his face to him.
    const way = flees !== 0 ? -flees : dt === 0 ? 0 : max(-1, min(1, gone / dt * .9));
    going = time === 0 ? 0 : flees !== 0 ? way : going + (way - going) * min(1, dt * 22);
    phase += (flees !== 0 ? dt * 3.45 : -sign(gone) * min(dt * 3.8, abs(gone) / 1.5)) * 2 * PI;
    // The stage's own way over for a blow and home: he takes it on his feet.
    pace = time === 0 ? 0 : pace + (goes - pace) * min(1, dt * 30);
    if (flees === 0 && gone === 0) phase += -sign(pace) * min(dt * 3.4, abs(pace) * dt / 1.5) * 2 * PI;
    last = time; was = across;
    const runs = min(1, abs(going)), ready = d.before === undefined ? 0 : kit.stands(d.before, time), fright = min(1, max(0, eyes - 1) / .6);
    const still = (1 - ready) * (1 - kit.stands('sleeps', time)) * (1 - max(0, attack)) * (1 - down) * calm, breath = sin(time * 1.55);
    // He breathes, stands on one foot and then on the other, and looks from one side of the room to the other.
    const looks = still * (.2 * sin(time * .43 + 1) + .12 * sin(time * 1.07) ** 3), leans = still * 1.3 * sin(time * .37);
    let p = toward(d.easy, d.ready, ready);
    p = like(p, { hips: add(p.hips, leans, -.12 * abs(leans) + .12 * breath, 0), pelvis: add(p.pelvis, 0, 0, -.012 * leans), chest: add(p.chest, .012 * breath, .1 * looks, .016 * leans), head: add(p.head, -.01 * breath, looks, 0) });
    if (attack !== 0) p = toward(p, attack > 0 ? d.blow : d.ready, min(1.15, abs(attack)));
    p = toward(p, d.hit, hit);
    const over = (1 - runs) * (1 - down) * min(1, max(0, abs(pace) - .3) / .9), long = min(1, .45 + abs(pace) / 8);
    if (over > .01) p = toward(p, steps(p, phase, long), over);
    if (runs > .01) p = toward(p, strides(d.runs, phase), min(1, runs * 1.3));
    const shoves = kit.stands('shoves', time) * (1 - down), sleeps = kit.stands('sleeps', time);
    if (shoves > .01) p = toward(p, shoving(p, heave(time * 1000)), shoves);
    if (sleeps > .01) p = toward(p, asleep(d, time), sleeps);
    if (down > .001) p = toward(p, d.caged(time), down);
    const now: Now = { time, attack, hit, ready, down, runs, fright };
    if (d.own !== undefined) p = d.own(p, now);
    him.stand(p, d.grips, runs > .01 ? (going < 0 ? -runs : flees < 0 ? runs : -runs) : -.55 * over);
    then?.(now);
  });
}

/** Down on his right knee, his left foot ahead: how low his hips are then. */
export const KNEELS: Pick<Pose, 'hips' | 'pelvis' | 'feet' | 'knees'> = { hips: [0, 26.4, -2], pelvis: [.06, -.12, 0], feet: [[-7.5, -27, .6, -.2, 1.15], [7.5, 13, 0, .15, 0]], knees: [[-.3, -.2, 1], [.35, .5, 1]] };
