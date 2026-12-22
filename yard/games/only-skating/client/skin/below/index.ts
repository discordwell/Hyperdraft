import * as T from 'three';
import { ease, tell, type Figure } from './kit.ts';
import { many } from './many.ts';
import { handful } from './handful.ts';
import { bedtime } from './bedtime.ts';
import { quiet } from './quiet.ts';
import { inspector } from './inspector.ts';
import { lost } from './lost.ts';
import { oldNo } from './old-no.ts';
import type { Move } from '../poses.ts';

/** The people of the undercity, by their foe's id. Each is its own body (kit.ts), `tall` of a person's height at rest. */
const BELOW = { many, handful, bedtime, quiet, inspector, lost, old_no: oldNo } as const satisfies Record<string, { readonly tall: number; make(rank: number): Figure }>;
export type BelowId = keyof typeof BELOW;
export const BELOW_IDS = Object.keys(BELOW) as BelowId[];
export const isBelow = (name: string): name is BelowId => Object.hasOwn(BELOW, name);

/** The move each has for its own end (beats.tsx plays it before the figure goes), and the same run backwards: up out of what lies on the floor. */
export const DIE = 'die', RISE = 'rise';

/** One of them as the cast holds a figure: feet on the ground, one unit tall at rest. It stays as it fell once it has died. */
export function belowRig(key: string, id: BelowId, rank: number) {
  const { tall, make } = BELOW[id], root = new T.Group(), base = new T.Group(), figure = make(rank);
  root.name = key;
  root.add(base); base.add(figure.root);
  base.scale.setScalar(1/tall); base.position.y = -.5;
  let dead = false;
  const show = (time: number, attack: number, hit: number, dying: number) => {
    const m = { time: time+rank*3.7, attack, hit, dying };
    figure.pose(m); tell(figure.root, m);
  };
  const animate = (time: number, attack: number, hit: number, act?: { readonly name: string; readonly at: number } | null) => {
    if (act?.name === DIE) { dead = true; show(time, 0, 0, act.at); return; }
    if (act?.name === RISE) { show(time, 0, 0, 1-ease(0, 1, act.at)); return; }
    show(time, dead ? 0 : attack, dead ? 0 : hit, dead ? 1 : 0);
  };
  const pose = (move: Move, t: number, a = +(move === 'attack'), h = +(move === 'hit')) => show(t, a, h, move === 'defeat' ? 1 : 0);
  animate(0, 0, 0);
  // Its place at rest: what moves in a shader has no box of its own.
  const rest = new T.Box3(new T.Vector3(-.4, -.5, -.3), new T.Vector3(.4, .5, .3));
  return { root, pose, animate, plays: (name: string) => name === DIE || name === RISE, rest };
}
export { ease };
