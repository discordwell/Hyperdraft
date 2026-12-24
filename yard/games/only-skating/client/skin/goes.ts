import { Vector3, type Mesh, type Object3D } from 'three';
import type { Cast } from '../../../../packages/shell/src/cinema/scene.tsx';
import type { Told } from '../../../../packages/shell/src/stage/director.ts';
import { DRAWN_SHARE, FEET_DROP } from '../shape.tsx';
import { treadOf, whoseBody } from '../bodies.ts';
import { heardNow } from '../touches.ts';
import { aliases } from './cast.ts';
import { BOOT, isBelow, staysPut } from './below/names.ts';
import { dustUnder } from './dust.ts';
import type { Does, Move, Steps } from './poses.ts';

/**
 * How each of her foes comes for her and goes home again. The stage tells one with a gait how far through a stride and a
 * blow he is (director.ts `Told`); here that is legs, shoulders and a weapon. Nobody slides: he walks, or rolls on what
 * he rides, or comes on in hops, where he has no legs to be seen.
 */
type Way = {
  /** `rides`: on a board or a pool of his own, which carries him; `hops`: all of him, a little at a time; `stilts`: a house on legs, which tips back as it lifts a pair of them and comes down on it. */
  readonly on: 'legs' | 'rides' | 'hops' | 'stilts';
  /** A stride of his at the most, on the way to her, ms at Normal. */
  readonly stride: number;
  /** What each stride of a heavy one jolts the ground by, px. */
  readonly jolt?: number;
  /** How far before his middle his blow ends as it lands, in his own heights, as drawn (`LANDS`): he stops that far short of her. */
  readonly reach: number;
  /** The same of his boot, where he has legs to put one out with. */
  readonly kicks?: number;
  /** What he does with his own two hands, by the word it is done with (../blows.ts `withOf`), and how far before him that ends: he strikes with his own body, and nobody bends him (the shell's cinema/scene.tsx `Cast.strikes`). */
  readonly does?: Readonly<Record<string, { readonly what: Does['what']; readonly reach: number }>>;
};
const MAN: Way = { on: 'legs', stride: 88, reach: .85, kicks: .64 };
// He has his face before hers with the whistle in it.
const OFFICER: Way = { ...MAN, does: { gun: { what: 'aims', reach: .85 }, whistle: { what: 'whistles', reach: .34 }, order: { what: 'orders', reach: 0 } } };
const SOLDIER: Way = { ...MAN, reach: .92 }, KNIGHT: Way = { on: 'legs', stride: 118, jolt: 1.2, reach: .98, kicks: .76 }, KEEPER: Way = { ...MAN, reach: .8, kicks: .46 };
/** By whose he is: a foe's own row, or that of the body he stands in (../bodies.ts), or of the figure he is drawn as (cast.ts `aliases`). */
const WAYS: Readonly<Record<string, Way>> = {
  levy: SOLDIER, trooper: SOLDIER, sergeant: { ...MAN, reach: 1.1 }, bailiff: { ...MAN, reach: .72, kicks: .5 },
  attendant: KEEPER, framer: KEEPER, lord: { ...MAN, stride: 120, reach: .52, kicks: .46 },
  knight: KNIGHT, captain: KNIGHT, oathless: KNIGHT, brute: { on: 'legs', stride: 108, jolt: 1, reach: 1.24, kicks: .78 },
  cook: { on: 'legs', stride: 124, jolt: 1.6, reach: 1.24, kicks: .78 }, prizefighter: { on: 'legs', stride: 138, jolt: 1.6, reach: .7, kicks: .42 }, brother: { on: 'legs', stride: 112, jolt: 1.4, reach: .62, kicks: .4 }, receiver: { on: 'legs', stride: 130, reach: 1.06, kicks: .5 },
  provost: OFFICER, marshal: OFFICER, velvet: { on: 'rides', stride: 200, reach: .5 }, bought: { on: 'rides', stride: 200, reach: .7 },
  shrine_walker: { on: 'stilts', stride: 240, jolt: 6, reach: .5 }, crawler: { on: 'hops', stride: 70, reach: .5 }, swarm_mother: { on: 'hops', stride: 110, jolt: 1, reach: .55 },
};
/** How `key`'s figure goes, or null for one that never leaves its place (names.ts `staysPut`). */
export function wayOf(key: string): Way | null {
  const raw = key.split('/').pop()!, name = whoseBody(raw)?.body ?? aliases[raw] ?? raw;
  if (staysPut(raw)) return null;
  return WAYS[raw] ?? WAYS[name] ?? (isBelow(name) ? { on: 'hops', stride: 88, reach: .55 } : MAN);
}

/** How a Bailiff who is paid goes: the share of it he takes to turn, the steps he walks off in, and how far that is in his heights. */
export const PAID_GOES = { turn: .16, steps: 6, far: 2.3 } as const;

/** His steps on the way home are quieter than on his way to her, and the one he stands with is louder, dB. */
export const HOME = -5, LAST = 3;

const clamp = (n: number) => Math.min(1, Math.max(0, n)), soft = (n: number) => n*n*(3-2*n);
/** A blow a little past its pose as it lands, so that what he is drawn with on the way and what he strikes with are two pictures. */
const LANDS = 1.12;

/** How far his body is into his blow: -1 drawn back for it, up to `LANDS` as it lands, 0 at rest. */
export function blowAt(swing: NonNullable<Told['swing']>): number {
  const up = swing.at < .5 ? soft(swing.at*2) : 1, down = swing.at < .5 ? 0 : ((swing.at-.5)*2)**2;
  return (-up+(LANDS+up)*down)*soft(swing.left);
}

/** How far he is into his legs, and how far he has turned his back, 0 to 1: only one who leaves for good turns it. Home from a blow he backs off with his face to her, for the next thing he does may come on his way. */
function strides(steps: NonNullable<Told['steps']>): { readonly by: number; readonly turned: number } {
  const ends = Math.min(steps.at, steps.of-steps.at);
  // A shift of a step or two as the row closes up is a side step.
  return { by: clamp(ends*2.5), turned: steps.way > 0 && steps.off && steps.of > 3 ? soft(clamp(ends/1.1)) : 0 };
}
/** Which of his steps he is in: backwards, the same steps from the last to the first. */
const stepAt = (steps: NonNullable<Told['steps']>): number => steps.way > 0 && !steps.off ? steps.of-steps.at : steps.at;

/** A boot swings his arms back as his leg goes out, by this much of drawing back for a blow. */
const ARMS = .55;
/** How far he is into his blow by what the stage tells of him. Its own `attack` is kept where he shoots. */
const into = (attack: number, told: Told | null | undefined): number => told?.shoots ? attack : told?.swing ? blowAt(told.swing) : 0;
/** How far through its flight his shot is as his arm begins to go up after it; it is up as the shot lands. */
const FIRES = .55;
/** Where the mouth of a pistol is that is held out level, before his middle and over his ground, in his heights as drawn; and what he aims it at, in hers over her own. */
const MOUTH = [.79, .755] as const, CHEST = .62;
/** How far under level he holds it for that, radians. */
const dipsTo = ({ rises, tall, away }: NonNullable<Told['swing']>): number =>
  rises === undefined || tall === undefined || away === undefined ? 0 : Math.atan2(MOUTH[1]-rises-CHEST*tall, Math.max(.2, away-MOUTH[0]));
/** What his hands do by what the stage tells of him, or nothing where that is a blow of his weapon or his boot. */
function doesNow(way: Way, swing: Told['swing']): Does | undefined {
  const what = swing?.with === undefined ? undefined : way.does?.[swing.with]?.what;
  if (swing === undefined || what === undefined) return undefined;
  const by = soft(clamp(swing.at*2.4))*soft(swing.left), held = swing.held ?? 0;
  // The barrel lies as he aimed it as the shot leaves it, and is thrown up after; behind a whistle he bends over her as it is heard.
  const kicks = what === 'aims' ? (swing.at < 1 ? 0 : soft(clamp((held-FIRES)/(1-FIRES)))) : clamp((swing.at-.5)*2)**2;
  return { what, by, kicks: kicks*soft(swing.left), ...(what === 'aims' ? { dips: dipsTo(swing) } : {}) };
}
/** How soon what takes hold of her has snapped to on her, a share of the time he has her. */
const SNAPS = .13;
/** How wide open what takes hold of her stands: as wide as it goes on its way to her, 1, and shut on her for as long as he has her, -1 (../blows.ts `pullsHer`). */
const opens = (swing: Told['swing']): number | undefined => swing?.with !== 'grab' ? undefined : swing.held === undefined ? soft(clamp(swing.at*2)) : (1-2*clamp(swing.held/SNAPS))*soft(swing.left);

/** How long a house on legs swings on over the last step it has set down, ms, how far, radians, and how often over and back. */
const ROCKS = { ms: 400, by: .055, times: 2 } as const;

/** His rig posed by what the stage tells of him: his weapon drawn back and brought down, and his legs under him. */
export function onLegs(way: Way, pose: (move: Move, time: number, attack: number, hit: number, trick: null, steps: Steps | null) => void): Cast['animate'] {
  let stood = Number.NaN, walks = false;
  return (time, attack, hit, _act, told) => {
    if (way.on === 'stilts') {
      const { steps } = told ?? {};
      if (walks && !steps) stood = time;
      walks = !!steps;
      const since = (time-stood)*1000/ROCKS.ms, rocks = !steps && since >= 0 && since < 1 ? ROCKS.by*(1-since)**2*Math.sin(since*ROCKS.times*2*Math.PI+Math.PI/2) : 0;
      return pose('idle', time, into(attack, told), hit, null, steps || rocks !== 0 ? { at: steps ? stepAt(steps) : 0, by: steps ? 1 : 0, kick: 0, rocks } : null);
    }
    const steps = told?.steps, swing = told?.swing, legs = way.on === 'legs', kick = legs && swing?.with === BOOT ? blowAt(swing) : 0, does = doesNow(way, swing), open = opens(swing), over = told?.over;
    pose('idle', time, does ? 0 : kick === 0 ? into(attack, told) : -ARMS*Math.max(0, kick), hit, null,
      legs && (steps || kick !== 0 || does || open !== undefined || over !== undefined) ? { at: steps ? stepAt(steps) : 0, by: steps ? strides(steps).by : 0, kick, ...(open === undefined ? {} : { opens: open }), ...(over === undefined ? {} : { over: soft(over) }), ...(does ? { does } : {}) } : null);
  };
}
/** One with a body of his own making (below/) has its own blow, and no legs of these: it leans back with the stage. */
export const byItself = (animate: Cast['animate']): Cast['animate'] => (time, attack, hit, act, told) => animate(time, Math.max(0, into(attack, told)), hit, act, told);

/** How high each stride takes one, in his heights, how he rocks over it, and how one that rides leans into his way. */
const STEP = { up: .018, hop: .06, rock: .03, leans: .1 } as const;

/** Where his soles are, up from the middle he is posed about (theatre.tsx `fightCast`). */
const GROUND = FEET_DROP-.53/DRAWN_SHARE;
/** How low on her body a weapon may end, in her heights over her ground, and where it is brought to if it would end below that; and the same of what goes for her wheels. */
const ON_HER = { body: { low: .25, aim: .5 }, wheels: { low: .2, aim: .27 } } as const;
/** The least of the way down his weapon comes, and how finely the place it stops at is looked for. */
const DOWN = { least: .7, by: .02 } as const;

/** The far end of what he strikes with, in its own joint: its corner furthest from his hand, and of a boot its toe. Null for one with neither by name. */
function endOf(joint: Object3D | undefined): { readonly joint: Object3D; readonly at: Vector3 } | null {
  if (!joint) return null;
  joint.updateWorldMatrix(true, true);
  const at = new Vector3(), v = new Vector3(), here = joint.matrixWorld.clone().invert();
  joint.traverse((part) => {
    const place = (part as Mesh).geometry?.getAttribute('position');
    for (let i = 0; i < (place?.count ?? 0); i++) if (v.fromBufferAttribute(place!, i).applyMatrix4(part.matrixWorld).applyMatrix4(here).lengthSq() > at.lengthSq()) at.copy(v);
  });
  return { joint, at };
}

/** Where all of him goes in a stride: up and over each foot, and round with his back to her where he leaves for good. */
export function goes(way: Way, key: string, root: Object3D, inner: Cast['animate']): Pick<Cast, 'animate' | 'gait' | 'reach' | 'strikes' | 'tip'> {
  const weapon = endOf(root.getObjectByName('weapon')), boot = endOf(root.getObjectByName('shoe-1'));
  // What has two blades takes hold between them.
  const jaws = weapon && { joint: weapon.joint, at: weapon.at.clone().setX(0) };
  let ends: typeof weapon = null;
  const tread = treadOf(key), dust = (way.jolt ?? 0) > 2 ? dustUnder(root) : null;
  let trod: NonNullable<Told['steps']> | null = null, gone = 0;
  /** A foot comes down at the end of every stride, the last as he stands: it is heard, and under a heavy one the dust comes up. */
  function footfalls(time: number, steps: Told['steps']): void {
    const was = trod;
    trod = steps ?? null;
    if (steps) gone = steps.way*(steps.gone ?? 0);
    if (was && (steps ? steps.at >= was.at && Math.floor(steps.at) > Math.floor(was.at) : was.of-was.at < 1)) {
      if (tread) heardNow([{ sound: tread.sound, rate: tread.rate ?? 1, gain: (tread.gain ?? 0)+(was.way > 0 ? HOME : 0)+(tread.grows ?? 0)*Math.floor(was.at)+(steps ? 0 : LAST) }]);
      dust?.comes(time, gone, 1.5);
    }
    dust?.draw(time, gone);
  }
  const stops = new Map<string, number>(), at = new Vector3();
  /**
   * How much of the way down his weapon comes in a blow at her, 1 all of it: a cleaver laid to end on his own ground
   * went by under her board where she stands higher, or is small beside him.
   */
  function stopsAt({ rises = 0, tall, with: using }: NonNullable<Told['swing']>): number {
    if (weapon === null || tall === undefined) return 1;
    const grabs = using === 'grab', end = grabs ? jaws! : weapon, on = ON_HER[grabs ? 'wheels' : 'body'], key = `${grabs} ${rises.toFixed(2)} ${tall.toFixed(2)}`, known = stops.get(key);
    if (known !== undefined) return known;
    const over = (part: number): number => {
      inner(0, 0, 0, null, { struck: null, walked: null, swing: { at: .5+.5*part, left: 1, ...(grabs ? { with: 'grab' } : {}) } });
      weapon.joint.updateWorldMatrix(true, false);
      return ((root.worldToLocal(end.joint.localToWorld(at.copy(end.at))).y-GROUND)*DRAWN_SHARE-rises)/tall;
    };
    let best = 1;
    const down = over(1);
    if (down < on.low) for (let part = 1, off = Math.abs(down-on.aim); part >= DOWN.least; part -= DOWN.by) {
      const now = Math.abs(over(part)-on.aim);
      if (now < off) [best, off] = [part, now];
    }
    stops.set(key, best);
    return best;
  }
  return {
    ...(way.does ? { strikes: true as const } : {}),
    gait: { stride: way.stride, jolt: way.jolt ?? 0 },
    reach: (using) => using === BOOT ? way.kicks ?? way.reach : (using === null ? undefined : way.does?.[using]?.reach) ?? way.reach,
    tip: (at) => ends && ends.joint.localToWorld(at.copy(ends.at)),
    animate(time, attack, hit, act, told) {
      const steps = told?.steps, swing = told?.swing;
      ends = swing === undefined || swing.at <= .5 || told?.shoots || doesNow(way, swing) ? null : swing.with === BOOT ? boot : swing.with === 'grab' ? jaws : weapon;
      const short = ends !== null && ends !== boot ? stopsAt(swing!) : 1;
      const moved = inner(time, attack, hit, act, short === 1 ? told : { ...told!, swing: { ...swing!, at: .5+(swing!.at-.5)*short } });
      footfalls(time, steps);
      if (!steps || way.on === 'stilts') return moved;
      const { by, turned } = strides(steps);
      if (way.on === 'rides') { root.rotation.z += -steps.way*STEP.leans*by; return moved; }
      const over = Math.sin(Math.PI*(steps.at%1))*by;
      root.position.y += over*(way.on === 'hops' ? STEP.hop : STEP.up);
      root.rotation.y += Math.PI*turned;
      root.rotation.z += over*STEP.rock*(Math.floor(steps.at)%2 ? 1 : -1);
      return moved;
    },
  };
}
