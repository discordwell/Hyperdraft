import * as T from 'three';
import { ease, tell, type Figure } from './kit.ts';
import { many } from './many.ts';
import { handful } from './handful.ts';
import { bedtime } from './bedtime.ts';
import { quiet } from './quiet.ts';
import { inspector } from './inspector.ts';
import { lost } from './lost.ts';
import { oldNo } from './old-no.ts';
import { noFlip, noGrind, noHands, noSpin } from './sign.ts';
import { DIE, RISE, STRIKES, STRIKES_AT, type BelowId } from './names.ts';
import type { Move } from '../poses.ts';

/** The people of the undercity, by their foe's id. Each is its own body (kit.ts), `tall` of a person's height at rest. */
const BELOW: Readonly<Record<BelowId, { readonly tall: number; make(rank: number): Figure }>> = { many, handful, bedtime, quiet, inspector, lost, old_no: oldNo, no_spin: noSpin, no_grind: noGrind, no_hands: noHands, no_flip: noFlip };

/** One of them as the cast holds a figure: feet on the ground, one unit tall at rest. It stays as it fell once it has died, until the stage stands it up again. */
export function belowRig(key: string, id: BelowId, rank: number) {
  const { tall, make } = BELOW[id], root = new T.Group(), base = new T.Group(), figure = make(rank);
  root.name = key;
  root.add(base); base.add(figure.root);
  base.scale.setScalar(1/tall); base.position.y = -.5;
  let dead = false;
  // As a figure goes, the stage leans it and shrinks it about its middle, which would lift what lies on the floor off it.
  // One that has died stays level and on the ground it fell on.
  const at = new T.Vector3(), turn = new T.Quaternion(), size = new T.Vector3(), lean = new T.Euler();
  let fell = 0, over = false;
  const lie = (still: boolean) => {
    // As the frame before was drawn: the stage leans and squashes it only once it has been posed.
    root.matrixWorld.decompose(at, turn, size);
    if (!still || fell === 0) fell = size.y;
    if (!still) return;
    base.rotation.z = -lean.setFromQuaternion(turn).z;
    base.position.y = -.5*fell/Math.max(size.y, 1e-3);
    // One the stage laid over on its back and has stood up again is alive: by its own move, or at once where a press skipped that.
    if (Math.abs(lean.z)>.5) over = true;
    else if (over && Math.abs(lean.z)<.05) { dead = over = false; base.rotation.z = 0; base.position.y = -.5; }
  };
  const show = (time: number, attack: number, hit: number, dying: number) => {
    const m = { time: time+rank*3.7, attack, hit, dying };
    figure.pose(m); tell(figure.root, m);
  };
  const animate = (time: number, attack: number, hit: number, act?: { readonly name: string; readonly at: number } | null) => {
    if (act?.name === DIE) { dead = true; over = false; lie(false); show(time, 0, 0, act.at); return; }
    if (dead) lie(true);
    if (act?.name === RISE) { show(time, 0, 0, 1-ease(0, 1, act.at)); return; }
    if (!dead) {
      const u = act?.name === STRIKES ? act.at : 1, up = ease(0, STRIKES_AT-.12, u)*(1-ease(STRIKES_AT-.1, STRIKES_AT, u)), down = ease(STRIKES_AT-.1, STRIKES_AT, u)*(1-ease(STRIKES_AT+.14, 1, u));
      // All of him comes off the floor with it, and down on it.
      base.position.y = -.5+.05*up;
      if (u < 1) { show(time, 1.3*down-.6*up, 0, 0); return; }
    }
    show(time, dead ? 0 : attack, dead ? 0 : hit, dead ? 1 : 0);
  };
  const pose = (move: Move, t: number, a = +(move === 'attack'), h = +(move === 'hit')) => show(t, a, h, move === 'defeat' ? 1 : 0);
  animate(0, 0, 0);
  // Its place at rest: what moves in a shader has no box of its own.
  const rest = new T.Box3(new T.Vector3(-.4, -.5, -.3), new T.Vector3(.4, .5, .3));
  return { root, pose, animate, plays: (name: string) => name === DIE || name === RISE || name === STRIKES, rest };
}
export { ease };
