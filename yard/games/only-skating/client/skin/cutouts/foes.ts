import * as T from 'three';
import type { Cast } from '../../../../../packages/shell/src/cinema/scene.tsx';
import type { Told } from '../../../../../packages/shell/src/stage/director.ts';
import { GOES_DOWN } from '../../../../../packages/shell/src/stage/timing.ts';
import { DRAWN_SHARE, FEET_DROP } from '../../shape.tsx';
import { blowAt, goes, wayOf } from '../goes.ts';
import { OVER_HIM, cracks } from './cracks.ts';
import { BOSS_GOES } from '../plays.ts';
import { DIE, RISE, STRIKES, STRIKES_AT, isBelow } from '../below/names.ts';
import { SPOTS } from '../../spots.ts';
import { pane, type Held, type Pane } from './pane.ts';
import type { Cut, Sheet } from './sheets.ts';

/**
 * A foe as a painted miniature: a pose for whatever he does, and between two poses what a hand does that moves such a
 * figure for a film, picture by picture: he leans into the next, gives, and stops. He goes and strikes when the stage has
 * him (../goes.ts): his steps, his weapon's end and his weight are told from here.
 */
type Blow = { readonly drawn: string; readonly lands: string; /** What it runs out into. */ readonly after?: string; /** Where in the picture of it the end of what he strikes with is, in shares of its cut from the upper left: where nothing is said, whatever of him is furthest to the left. */ readonly tip?: readonly [number, number] };
export type Acts = {
  readonly stands: string;
  /** What he does once in a while as he stands there, for how long and how often, s. */
  readonly idles?: { readonly pose: string; readonly every: number; readonly for: number };
  /** How he stands while he shows a blow, by what it is done with (../../blows.ts `withOf`): one that is told by nothing is not here. */
  readonly shows: Readonly<Record<string, string>>;
  readonly walks: readonly [string, string];
  readonly blows: Readonly<Record<string, Blow>> & { readonly any: Blow };
  readonly hit: string; readonly kneels: string; readonly lies: string;
  /** Half of what he stands on, in his heights: as it is painted, where nothing is said. */
  readonly wide?: number;
  /** He never leaves his place. `long`: the arm he strikes with is as long as it has to be to reach her, drawn out between two lines, in his heights to the left of his foot, and no higher up than `under`. */
  readonly rooted?: true; readonly long?: readonly [from: number, to: number, under: number];
  /** How he looks as he strikes with nobody before him: a sign that whips down, a hammer on his own floor. */
  readonly strikes?: string;
  readonly tone?: readonly [number, number, number];
  /** What is done to his floor is done to him: how many cracks he has just now, and how far off his slabs are from where they are as he stands, by the pose. */
  readonly cracks?: { readonly count: () => number; readonly off: Readonly<Record<string, readonly [number, number]>> };
  /** How he stands by something the page says of him (`Told.mood`): the last of these he has come to. */
  readonly fills?: { readonly by: string; readonly poses: readonly (readonly [from: number, pose: string])[] };
  /** One who is a boss goes down by a move of his own. */
  readonly boss?: true;
};

const soft = (n: number) => { const u = Math.min(1, Math.max(0, n)); return u*u*(3-2*u); };
/** Where his soles are, up from the middle the stage has him by (theatre.tsx `fightCast`). */
const GROUND = FEET_DROP-.53/DRAWN_SHARE;
/** How long a crack shakes him, s. */
const JOLT = .42;
/** How long he settles in a pose he has just been put into, s, and how far he goes over it. */
const SETTLES = { in: .16, over: .05 } as const;
/** When of his fall he is on his knees and when he lies, ms from the end of the blow. */
const FALLS = { knees: 110, lies: GOES_DOWN.fall } as const;
/** The same of one of the undercity, who has an end of his own (../below/names.ts `DIE`), in thousandths of it. */
/** One who gets up again from there: until when he lies, and when he is all the way up, in shares of it. */
const RISES = { lies: .4, up: .62 } as const;
const ENDS = { of: 1000, knees: 200, lies: 500 } as const;
/** How far before her middle what reaches for her ends, in heights of the stage, and where she stands on it. */
const AT_HER = { x: SPOTS.pool.hero.x, short: .1, up: .3 } as const;

/** `rank`: how many like him stand there already. Each has his own time, and is not quite as high as the one before him. */
export function paintedFoe(key: string, url: string, sheet: Sheet, acts: Acts, rank = 0): Cast {
  const cuts = sheet.cuts as Readonly<Record<string, Cut>>, wide = acts.wide ?? cuts[acts.stands]![7]/sheet.unit, below = isBelow(key.slice(key.lastIndexOf('/')+1).split('~')[0]!);
  const tipOf = ({ lands, tip }: Blow): readonly [number, number] => tip ?? [.02, cuts[lands]?.[6] ?? .3];
  const root = new T.Group(), base = new T.Group(), him = pane(url, sheet, acts.tone), own = rank*2.3, tall = 1-.035*(rank%3);
  root.name = key; base.scale.setScalar(1/DRAWN_SHARE); base.position.y = GROUND; root.add(base); base.add(him.mesh);
  // The end of what he strikes with, for the stage's light and for how far he goes (goes.ts reads it by this name).
  const weapon = new T.Group(), end = new T.Mesh(new T.BufferGeometry().setFromPoints([new T.Vector3(0, .001, 0)]));
  weapon.name = 'weapon'; weapon.visible = false; weapon.add(end); base.add(weapon);

  const boss = acts.boss === true, blowOf = (using: string | undefined): Blow => (using === undefined ? undefined : acts.blows[using]) ?? acts.blows.any;
  const split = acts.cracks === undefined ? null : cracks();
  if (split !== null) { him.uniforms.cracks.value = split.texture; him.uniforms.cracked.value = 1; }
  let put = '', since = -9, over = false, had = 0, jolted = -9, stage = 0, rose = { at: Number.NaN, lay: false };
  him.mesh.onBeforeRender = ((was) => (r: T.WebGLRenderer, s: T.Scene, camera: T.Camera, g: T.BufferGeometry, m: T.Material, o: T.Group) => { if (camera instanceof T.OrthographicCamera) stage = (camera.right-camera.left)/camera.zoom; was.call(him.mesh, r, s, camera, g, m, o); })(him.mesh.onBeforeRender);
  /** How much further than it is painted the end of his arm has to go to be on her, right and up, in his heights. */
  function reaching([x, y]: readonly [number, number], { rises = 0, tall: hers = .5 }: NonNullable<Told['swing']>): readonly [number, number] | null {
    if (acts.long === undefined || stage === 0) return null;
    him.mesh.updateWorldMatrix(true, false);
    const e = him.mesh.matrixWorld.elements, size = Math.hypot(e[0]!, e[1]!), far = (e[12]!-(AT_HER.x-.5)*stage)/size-AT_HER.short, up = (rises+hers*AT_HER.up)*DRAWN_SHARE;
    return far <= -x ? null : [-far-x, up-y];
  }
  /** Each new one goes through him with a jolt. */
  function feels(time: number): number {
    if (split === null) return 0;
    const n = Math.round(acts.cracks!.count());
    if (n > had) jolted = time;
    had = n; split.draw(n);
    const [x, y] = acts.cracks!.off[him.pose] ?? [0, 0], { left, wide, high } = OVER_HIM;
    him.uniforms.over.value.set(left+x, y, wide, high);
    const t = time-jolted;
    return t < 0 || t > JOLT ? 0 : (1-t/JOLT)**2*Math.sin(t*46);
  }
  function show(wants: string, time: number, held: Held = {}): void {
    // A pose nobody has painted yet is the one before it: he gives way as he is hit, and goes as he stands.
    const pose = him.has(wants) ? wants : wants === acts.kneels && him.has(acts.hit) ? acts.hit : acts.stands;
    if (pose !== put) { put = pose; since = time; }
    // A figure that has just been set down rocks once.
    const t = time > 0 ? Math.min(1, Math.max(0, (time-since)/SETTLES.in)) : 1, rocks = SETTLES.over*(1-t)*Math.sin(t*Math.PI*1.5);
    him.uniforms.time.value = time;
    him.show(pose, { ...held, over: (held.over ?? 0)+rocks+.028*feels(time), high: tall*(held.high ?? 1)*(1-.03*(1-t)), wide: tall*(held.wide ?? 1)*(1+.02*(1-t)) });
  }
  function down(ms: number, knees: number, lies: number, time: number): void {
    him.uniforms.grounded.value = 1;
    if (ms < knees) show(acts.hit, time, { over: .1*soft(ms/knees), turn: -.09*soft(ms/knees), about: [wide*.8, 0] });
    else if (ms < lies) show(acts.kneels, time, { gives: .1*soft((ms-knees)/(lies-knees)), over: -.05*soft((ms-knees)/(lies-knees)) });
    else { const knock = Math.max(0, 1-(ms-lies)/140); show(acts.lies, time, { high: 1+.1*knock*Math.sin(knock*9), wide: 1+.03*knock }); }
  }
  const inner: Cast['animate'] = (time, attack, hit, act, told) => {
    const swing = told?.swing, steps = told?.steps, felled = told?.felled ?? null;
    if (act?.name === DIE) { over = true; down(act.at*ENDS.of, ENDS.knees, ENDS.lies, time); return; }
    if (act?.name === RISE) {
      // Up out of what lies there; or, where nothing did, out of the ground, and a little over.
      if (act.began !== rose.at) rose = { at: act.began, lay: over };
      over = false; const u = act.at;
      if (rose.lay && u < RISES.lies) show(acts.lies, time, { over: .03*Math.sin(u*60) });
      else if (rose.lay) show(u < RISES.up ? acts.hit : acts.stands, time);
      else show(acts.stands, time, { high: Math.max(.04, soft(u*1.7)*(1+.12*Math.sin(Math.min(1, Math.max(0, (u-.5)*2))*Math.PI))), over: .08*Math.sin(u*14)*(1-u) });
      return;
    }
    if (act?.name === STRIKES && !over) {
      const u = act.at, drawn = u < STRIKES_AT-.1, k = Math.min(1, u/(STRIKES_AT-.1));
      if (drawn) show(acts.stands, time, { over: .1*soft(k), gives: .03*soft(k) }); else show(u < .8 ? acts.strikes ?? acts.blows.any.lands : acts.stands, time, { over: -.05*Math.max(0, 1-(u-STRIKES_AT)/.2) });
      return;
    }
    if (act?.name === 'defeat') { over = true; down(act.at*BOSS_GOES.ms, BOSS_GOES.knocks[0], BOSS_GOES.knocks[1], time); return; }
    if (over) { down(9999, 1, 2, time); return; }
    if (felled) { const up = felled.up ?? 0; down(up > 0 ? FALLS.lies*(1-up) : felled.ms, FALLS.knees, FALLS.lies, time); return; }
    him.uniforms.grounded.value = 1;
    if (swing) {
      const blow = blowOf(swing.with), { drawn, lands, after } = blow, a = blowAt(swing), far = swing.at >= .8 || (swing.at > .5 && swing.held !== undefined);
      if (swing.at <= .5) show(-a > .12 ? drawn : resting(told), time, { over: .05*soft(swing.at*2), gives: .02*soft(swing.at*2) });
      else if (!far) show(drawn, time, { over: -.16*((swing.at-.5)/.3) });
      else {
        // The blow itself: all of him goes a little further than he is painted, and comes back into it.
        const on = Math.min(1, (swing.at-.8)/.2), k = swing.left < .35 ? 0 : 1;
        show(k ? (after !== undefined && swing.left < .8 ? after : lands) : resting(told), time, k ? { over: -.05*Math.sin(on*Math.PI), wide: 1+.04*Math.sin(on*Math.PI) } : {});
        if (him.pose === lands) {
          const [x, y] = him.point(tipOf(blow)), more = reaching([x, y], swing);
          if (more !== null) him.stretch(acts.long!, more);
          weapon.position.set(x+(more?.[0] ?? 0), y+(more?.[1] ?? 0), 0);
        }
      }
      return;
    }
    if (hit > .12 && !steps) { show(acts.hit, time, { over: .1*hit, turn: -.05*hit, about: [wide*.8, 0] }); return; }
    if (steps) { const n = Math.floor(steps.at), up = Math.sin(Math.PI*(steps.at%1)); show(acts.walks[n%2]!, time, { over: -.03*steps.way*up*-1 }); return; }
    const does = acts.idles, idle = does && time > 0 && (time+own)%does.every > does.every-does.for ? does.pose : null;
    // He is of iron and does not breathe: what moves in him is that he is old, and gives a little.
    const creaks = time > 0 ? Math.sin(time*.9+own) : 0;
    show(idle ?? resting(told), time, { over: .008*creaks, gives: .004*creaks });
  };
  const filled = (told: Told | null | undefined): string => { const f = acts.fills; return f === undefined ? acts.stands : f.poses.findLast(([from]) => (told?.mood?.[f.by] ?? 0) >= from)?.[1] ?? acts.stands; };
  const resting = (told: Told | null | undefined): string => (told?.ready === undefined || acts.fills !== undefined ? undefined : acts.shows[told.ready]) ?? filled(told);
  const way = acts.rooted ? null : wayOf(key);
  inner(0, 0, 0, null, null);
  const walking = way ? goes(way, key, root, inner) : { animate: inner };
  const half = wide/DRAWN_SHARE;
  /** How far before his middle a blow of his ends, as it is painted, and a little into whom it strikes. */
  const reaches = new Map<string, number>();
  const reach = (using: string | null): number => {
    if (acts.long !== undefined) return 9;
    const blow = blowOf(using ?? undefined), { lands } = blow, known = reaches.get(lands), [, , w, , fx] = cuts[him.has(lands) ? lands : acts.stands]!;
    const far = known ?? Math.max(.4, (fx-tipOf(blow)[0]*w)/sheet.unit*tall/DRAWN_SHARE-.05);
    reaches.set(lands, far);
    return far;
  };
  return {
    root, ...walking, reach, trails: false, planted: true,
    // Struck with his own body: the stage bends nobody who is of one piece.
    strikes: true, answers: true,
    // One who goes nowhere has no steps to be told of, and is told of his blow all the same.
    ...(acts.rooted ? { manned: true as const } : {}),
    footing: { low: GROUND, feet: [[-half, half]] },
    ...(boss || below ? { plays: (name: string) => boss ? name === 'defeat' : name === DIE || name === RISE || name === STRIKES } : {}),
    falls: { knocks: [{ at: FALLS.knees, hard: .4 }, { at: FALLS.lies-20, hard: 1 }] },
    lies: () => 0,
  };
}
export type { Pane };
