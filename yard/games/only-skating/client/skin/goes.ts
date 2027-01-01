import { Vector3, type Mesh, type Object3D } from 'three';
import type { Cast } from '../../../../packages/shell/src/cinema/scene.tsx';
import type { Told } from '../../../../packages/shell/src/stage/director.ts';
import { DRAWN_SHARE, FEET_DROP } from '../shape.tsx';
import { looksLike } from '../../content/keys.ts';
import { treadOf } from '../people.ts';
import { heardNow } from '../touches.ts';
import { BOOT, isBelow, staysPut } from './below/names.ts';
import { dustUnder } from './dust.ts';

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
  readonly does?: Readonly<Record<string, number>>;
};
const MAN: Way = { on: 'legs', stride: 88, reach: .85, kicks: .64 };
// He has his face before hers with the whistle in it.
const OFFICER: Way = { ...MAN, does: { gun: .85, whistle: .34, order: 0 } };
const SOLDIER: Way = { ...MAN, reach: .92 }, KNIGHT: Way = { on: 'legs', stride: 118, jolt: 1.2, reach: .98, kicks: .76 }, KEEPER: Way = { ...MAN, reach: .8, kicks: .46 };
/** Each foe's own; whoever is in no row goes as a man does. */
const WAYS: Readonly<Record<string, Way>> = {
  trooper: SOLDIER, unpaid: SOLDIER, front_trooper: SOLDIER, deep_trooper: SOLDIER, sergeant: { ...MAN, reach: 1.1 }, rails_bailiff: { ...MAN, reach: .72, kicks: .5 },
  // A lean one with long legs, one who shuffles, one on the tips of her hooves, and one on two short legs.
  skinner: { ...MAN, stride: 100, reach: 1 }, weeper: { ...MAN, stride: 58, reach: .8 }, heel: { ...MAN, stride: 74, reach: .95 }, two_for_one: { on: 'hops', stride: 62, reach: .8 },
  attendant: KEEPER, crater_attendant: KEEPER, deep_attendant: KEEPER, framer: KEEPER, lord: { ...MAN, stride: 120, reach: .52, kicks: .46 },
  knight: KNIGHT, knight_captain: KNIGHT, oathless: KNIGHT, brute: { on: 'legs', stride: 108, jolt: 1, reach: 1.24, kicks: .78 },
  cook: { on: 'legs', stride: 124, jolt: 1.6, reach: 1.24, kicks: .78 }, prizefighter: { on: 'legs', stride: 138, jolt: 1.6, reach: .7, kicks: .42 }, brother: { on: 'legs', stride: 112, jolt: 1.4, reach: .62, kicks: .4 }, receiver: { on: 'legs', stride: 130, reach: 1.06, kicks: .5 },
  provost: OFFICER, marshal: OFFICER, velvet: { on: 'rides', stride: 200, reach: .5 }, bought: { on: 'rides', stride: 200, reach: .7 },
  shrine_walker: { on: 'stilts', stride: 240, jolt: 6, reach: .5 }, crawler: { on: 'hops', stride: 70, reach: .5 }, swarm_mother: { on: 'hops', stride: 110, jolt: 1, reach: .55 },
};
/** How `key`'s figure goes, or null for one that never leaves its place (names.ts `staysPut`). */
export function wayOf(key: string): Way | null {
  const name = key.split('/').pop()!.split('~')[0]!;
  if (staysPut(name)) return null;
  return WAYS[name] ?? WAYS[looksLike(name)] ?? (isBelow(name) ? { on: 'hops', stride: 88, reach: .55 } : MAN);
}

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
  return { by: clamp(ends*2.5), turned: turnedBy(steps) };
}
/** How far somebody has turned his back who leaves for good, 0 to 1. */
export const turnedBy = (steps: NonNullable<Told['steps']>): number => steps.way > 0 && steps.off && steps.of > 3 ? soft(clamp(Math.min(steps.at, steps.of-steps.at)/1.1)) : 0;
/** How high each stride takes one, in his heights, how he rocks over it, and how one that rides leans into his way. */
const STEP = { up: .018, hop: .06, rock: .03, leans: .1 } as const;

/** Where his soles are, up from the middle he is posed about (theatre.tsx `herCast`). */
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
    reach: (using) => using === BOOT ? way.kicks ?? way.reach : (using === null ? undefined : way.does?.[using]) ?? way.reach,
    tip: (at) => ends && ends.joint.localToWorld(at.copy(ends.at)),
    animate(time, attack, hit, act, told) {
      const steps = told?.steps, swing = told?.swing;
      ends = swing === undefined || swing.at <= .5 || told?.shoots || (swing.with !== undefined && way.does?.[swing.with] !== undefined) ? null : swing.with === BOOT ? boot : swing.with === 'grab' ? jaws : weapon;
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
