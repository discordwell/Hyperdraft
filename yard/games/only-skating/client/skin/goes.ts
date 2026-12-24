import type { Object3D } from 'three';
import type { Cast } from '../../../../packages/shell/src/cinema/scene.tsx';
import type { Told } from '../../../../packages/shell/src/stage/director.ts';
import { aliases } from './cast.ts';
import { BOOT, isBelow, staysPut } from './below/names.ts';
import type { Move, Steps } from './poses.ts';

/**
 * How each of her foes comes for her and goes home again. The stage tells one with a gait how far through a stride and a
 * blow he is (director.ts `Told`); here that is legs, shoulders and a weapon. Nobody slides: he walks, or rolls on what
 * he rides, or comes on in hops, where he has no legs to be seen.
 */
type Way = {
  /** `rides`: on a board or a pool of his own, which carries him; `hops`: all of him, a little at a time. */
  readonly on: 'legs' | 'rides' | 'hops';
  /** A stride of his at the most, on the way to her, ms at Normal. */
  readonly stride: number;
  /** What each stride of a heavy one jolts the ground by, px. */
  readonly jolt?: number;
  /** How far before his middle his blow ends as it lands, in his own heights, as drawn (`LANDS`): he stops that far short of her. */
  readonly reach: number;
  /** The same of his boot, where he has legs to put one out with. */
  readonly kicks?: number;
};
const MAN: Way = { on: 'legs', stride: 88, reach: .85, kicks: .64 };
const WAYS: Readonly<Record<string, Way>> = {
  levy: { ...MAN, reach: .92 }, sergeant: { ...MAN, reach: 1.1 }, bailiff: { ...MAN, reach: .72, kicks: .5 },
  attendant: { ...MAN, reach: .8, kicks: .46 }, alabaster: { ...MAN, stride: 120, reach: .52, kicks: .46 },
  unbending: { on: 'legs', stride: 118, jolt: 1.2, reach: .98, kicks: .76 }, greedygut: { on: 'legs', stride: 108, jolt: 1, reach: 1.24, kicks: .78 },
  cook: { on: 'legs', stride: 124, jolt: 1.6, reach: 1.24, kicks: .78 }, prizefighter: { on: 'legs', stride: 138, jolt: 1.6, reach: .7, kicks: .42 }, receiver: { on: 'legs', stride: 130, reach: 1.06, kicks: .5 },
  velvet: { on: 'rides', stride: 200, reach: .5 }, bought: { on: 'rides', stride: 200, reach: .7 },
  shrine_walker: { on: 'hops', stride: 120, jolt: 1.2, reach: .5 }, crawler: { on: 'hops', stride: 70, reach: .5 }, swarm_mother: { on: 'hops', stride: 110, jolt: 1, reach: .55 },
};
/** How `key`'s figure goes, or null for one that never leaves its place (names.ts `staysPut`). */
export function wayOf(key: string): Way | null {
  const raw = key.split('/').pop()!, name = aliases[raw] ?? raw;
  if (staysPut(raw)) return null;
  return WAYS[raw] ?? WAYS[name] ?? (isBelow(name) ? { on: 'hops', stride: 88, reach: .55 } : MAN);
}

/** How a Bailiff who is paid goes: the share of it he takes to turn, the steps he walks off in, and how far that is in his heights. */
export const PAID_GOES = { turn: .16, steps: 6, far: 2.3 } as const;

const clamp = (n: number) => Math.min(1, Math.max(0, n)), soft = (n: number) => n*n*(3-2*n);
/** A blow a little past its pose as it lands, so that what he is drawn with on the way and what he strikes with are two pictures. */
const LANDS = 1.12;

/** How far his body is into his blow: -1 drawn back for it, up to `LANDS` as it lands, 0 at rest. */
export function blowAt(swing: NonNullable<Told['swing']>): number {
  const up = swing.at < .5 ? soft(swing.at*2) : 1, down = swing.at < .5 ? 0 : ((swing.at-.5)*2)**2;
  return (-up+(LANDS+up)*down)*soft(swing.left);
}

/** How far he is into his legs, and how far he has turned his back for the way home, 0 to 1. */
function strides(steps: NonNullable<Told['steps']>): { readonly by: number; readonly turned: number } {
  const ends = Math.min(steps.at, steps.of-steps.at);
  // A shift of a step or two as the row closes up is a side step; home from a blow he walks.
  return { by: clamp(ends*2.5), turned: steps.way > 0 && steps.of > 3 ? soft(clamp(ends/1.1)) : 0 };
}

/** A boot swings his arms back as his leg goes out, by this much of drawing back for a blow. */
const ARMS = .55;
/** How far he is into his blow by what the stage tells of him. Its own `attack` is kept where he shoots. */
const into = (attack: number, told: Told | null | undefined): number => told?.shoots ? attack : told?.swing ? blowAt(told.swing) : 0;

/** His rig posed by what the stage tells of him: his weapon drawn back and brought down, and his legs under him. */
export function onLegs(way: Way, pose: (move: Move, time: number, attack: number, hit: number, trick: null, steps: Steps | null) => void): Cast['animate'] {
  return (time, attack, hit, _act, told) => {
    const steps = told?.steps, legs = way.on === 'legs', kick = legs && told?.swing?.with === BOOT ? blowAt(told.swing) : 0;
    pose('idle', time, kick === 0 ? into(attack, told) : -ARMS*Math.max(0, kick), hit, null, legs && (steps || kick !== 0) ? { at: steps?.at ?? 0, by: steps ? strides(steps).by : 0, kick } : null);
  };
}
/** One with a body of his own making (below/) has its own blow, and no legs of these: it leans back with the stage. */
export const byItself = (animate: Cast['animate']): Cast['animate'] => (time, attack, hit, act, told) => animate(time, Math.max(0, into(attack, told)), hit, act, told);

/** How high each stride takes one, in his heights, how he rocks over it, and how one that rides leans into his way. */
const STEP = { up: .018, hop: .06, rock: .03, leans: .1 } as const;

/** Where all of him goes in a stride: up and over each foot, and round with his back to her on the way home. */
export function goes(way: Way, root: Object3D, inner: Cast['animate']): Pick<Cast, 'animate' | 'gait' | 'reach'> {
  return {
    gait: { stride: way.stride, jolt: way.jolt ?? 0 },
    reach: (using) => using === BOOT ? way.kicks ?? way.reach : way.reach,
    animate(time, attack, hit, act, told) {
      const moved = inner(time, attack, hit, act, told), steps = told?.steps;
      if (!steps) return moved;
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
