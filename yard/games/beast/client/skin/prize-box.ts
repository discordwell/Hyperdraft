import * as THREE from 'three';
import type { Figure } from './cast.ts';
import { ease, swell } from './foe-pose.ts';
import { PEEKS, PEEKS_MS, unstanced } from './foe-acts.ts';
import { Piece, chalk, gloss, pool, sides } from './kit.ts';

// The prize a thing holds (2026-12-24): the box he gave it stands at its feet, on his side of it, until the turn it loses
// for it; then it has its nose in the box, and the box is gone. Regression (filmed, 2026-12-24): the box was gone as it
// touched the floor, and a turn was missed for nothing that was seen.

/** Where it stands and how big it is as he lets it go (hero.ts `hold`), in his heights: its middle over the floor and before the thing, and its width; and beside the thing's middle, in the thing's own. */
const STANDS = { up: .145, ahead: .4, wide: .372, beside: .5 } as const;
/**
 * When this one comes, inside his own, and is whole, 0 to 1 of his act, which is longer with one card than with another; his goes out
 * of the picture from there on (hero.ts `hold`). And how fast one comes that no act of his brings, in ms. Regression (filmed,
 * 2026-12-25): one grew while the other shrank, and for a picture both were half as big.
 */
const SWAPS = { from: .76, to: .82, alone: 130 } as const;
/** His act with it, as a card's pose names it. */
export const GIVES = 'beast_prize';
/** When its lid is off, and when it is put away, in ms of the thing's look into it. */
const LID = { from: 60, to: 230, away: 660 } as const;
/** Half the box, its own units to its width, and how high its lid begins. */
const HALF = 20, SIDE = 34, LIP = 7;
/** What shines out of it. */
const LIGHT = 0xfff1a8;

function build() {
  const { material } = gloss(), root = new THREE.Group(), body = new Piece(), lid = new Piece();
  const high = LIP + SIDE / 2;
  body.box(pool, 0, LIP - high / 2, 0, 2 * HALF, high, SIDE);
  body.box(chalk, 0, LIP - high / 2, 0, HALF * .4, high * 1.02, SIDE * 1.05);
  body.box(LIGHT, 0, LIP - .4, 0, 2 * HALF - 4, 1.6, SIDE - 4);
  // It is hung at his side, so that it opens away from the one it is for.
  const top = SIDE / 2 - LIP;
  lid.box(pool, HALF, top / 2, 0, 2 * HALF * 1.04, top, SIDE * 1.04);
  lid.box(chalk, HALF, top / 2, 0, HALF * .4, top * 1.1, SIDE * 1.09);
  lid.box(chalk, HALF, top / 2, 0, 2 * HALF * 1.07, 5, SIDE * 1.07);
  for (const side of sides) lid.ball(chalk, HALF + side * 8, top + 3.8, 0, 8, 4.8, 3.6, side * .5);
  lid.position.set(-HALF, LIP, 0);
  root.add(body, lid);
  body.finish(material);
  lid.finish(material);
  root.matrixAutoUpdate = false;
  root.name = 'prize';
  return { root, lid };
}

const wears = (key: string): boolean => unstanced(key).slice(1).flat().includes('prized');

/** A figure with the prize it holds at its feet while its key has it `prized`; `tall`: how tall he is drawn, in the stage's measure; `gives`: how far he is through his act with it, 0 to 1, or null. */
export function withPrize(key: string, made: Figure, tall: () => number, gives: () => number | null): Figure {
  const { root } = made, put = new THREE.Matrix4(), undo = new THREE.Matrix4(), at = new THREE.Vector3(), size = new THREE.Vector3(), turn = new THREE.Quaternion(), tilt = new THREE.Euler();
  let box: ReturnType<typeof build> | null = null, holds = wears(key), looked = false;
  // One it holds as it is first drawn has stood there all along.
  let since: number | null = holds ? Number.NEGATIVE_INFINITY : null;
  const stand = (time: number, look: number | null): void => {
    const own = root.parent?.parent?.getWorldScale(size).y ?? 1, his = tall() / (own || 1), t = time === 0 ? Infinity : (time - (since ??= time)) * 1000;
    const far = gives(), there = (far === null ? ease(t, 0, SWAPS.alone) : ease(far, SWAPS.from, SWAPS.to)) * (look === null ? 1 : 1 - ease(look, LID.away, PEEKS_MS)), wide = STANDS.wide * his * there;
    if (box === null) root.add((box = build()).root);
    box.root.visible = there > .001 && !(looked && look === null);
    if (!box.root.visible) return;
    box.lid.rotation.z = look === null ? 0 : 2.5 * ease(look, LID.from, LID.to) + .16 * swell(look, LID.to - 30, LID.to + 40, LID.to + 130);
    turn.setFromEuler(tilt.set(0, -.35, look === null ? 0 : .06 * Math.sin(look / 18) * swell(look, 0, 90, 300)));
    // On the floor where it is: neither how the thing stands nor its breath moves it.
    root.updateMatrix();
    undo.copy(root.matrix);
    if (root.parent !== null) { root.parent.updateMatrix(); undo.premultiply(root.parent.matrix); }
    box.root.matrix.copy(undo.invert()).multiply(put.compose(at.set(-STANDS.beside, -.5 + STANDS.up * his * there, STANDS.ahead * his), turn, size.setScalar(wide / (2 * HALF))));
  };
  return {
    ...made,
    becomes: (next) => {
      const same = made.becomes?.(next) ?? false;
      if (same && wears(next) !== holds) {
        holds = !holds;
        since = null;
        looked = false;
      }
      return same;
    },
    animate: (time, attack, hit, act, told, room) => {
      const went = made.animate(time, attack, hit, act, told, room);
      const look = act?.name === PEEKS ? act.at * PEEKS_MS : null;
      if (look !== null) looked = true;
      if (holds) stand(time, look); else if (box !== null) box.root.visible = false;
      return went;
    },
  };
}
