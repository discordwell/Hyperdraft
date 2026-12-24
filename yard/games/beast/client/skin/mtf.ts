import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { sides } from './kit.ts';
import { KNEELS, drill, like } from './drill.ts';
import { block, cloth, dome, flat, folds, hard, lit, loft, man, plate, rod, strap, type Grip, type Man, type Pose, type Ring } from './man.ts';

// The Mobile Task Forces (2026-12-24, as asked for: "like the guys with the nets are fine but they should be more like MTF
// task force"). One trained man on the bones of man.ts, in cloth that folds and plates that do not, and each unit a way to
// dress and arm him: its own outline, its own one large thing and one lit mark, for dark men in a dark room are told apart
// by those alone.
const { sin, cos, abs, max, min, PI } = Math;
const BACK = PI / 2;

/** What a soldier's kit is made of. */
export type Look = { readonly cloth: number; readonly dark: number; readonly gear: number; readonly web: number; readonly glove: number; readonly boot: number; readonly hood: number };
export const FOX: Look = { cloth: cloth(0x5b6468), dark: cloth(0x434a4e), gear: hard(0x373d47, .1), web: cloth(0x2b3038), glove: cloth(0x2a2e35), boot: hard(0x24272d, .1), hood: cloth(0x23272e) };

// ---- what he wears -----------------------------------------------------------------------------------------------------

/** Trousers with folds at the hip and the knee, tucked into laced boots. */
export function legs(him: Man, look: Look, { pads = true, loose = 1, shoes = boot }: { pads?: boolean; loose?: number; shoes?: ((foot: Piece, color: number) => void) | null } = {}): void {
  const w = loose, tucked = shoes === boot;
  him.pelvis.shape(look.cloth, loft([[-7, 5.6, 5], [-3, 9.2 * w, 6.6 * w, -.3], [2, 9.4 * w, 6.6 * w, -.2], [7.5, 8.7 * w, 6 * w]], { round: 32, steps: 5, fold: folds(3, .8, [.3, .4, 1]) }), 0, 0, 0);
  sides.forEach((side, k) => {
    const thigh = him.thighs[k]!, shin = him.shins[k]!, foot = him.feet[k]!;
    thigh.shape(look.cloth, loft([[4.6, 1.6, 2], [3.4, 4, 4.6], [.6, 5.6 * w, 6.1 * w], [-6, 5.9 * w, 6.4 * w], [-13, 5.3 * w, 5.8 * w], [-20, 4.7 * w, 5.1 * w], [-24.6, 4.5 * w, 4.9 * w], [-27.4, 2.6, 3]], { round: 30, steps: 6, fold: folds(side + 5, .95, [.12, .16, .9], [.9, .2, 1.1]) }), 0, 0, 0);
    if (tucked) {
      // A pocket on the outside of it.
      thigh.shape(look.cloth, block(2, 8.4, 6.6, .5), side * 5.9 * w, -13.6, .2);
      thigh.shape(look.dark, block(2.3, 2.4, 7, .4), side * 6 * w, -10, .2);
    }
    const calf: Ring[] = [[3, 2.4, 2.6], [1, 4.3 * w, 4.6 * w], [-4, 4.5 * w, 4.9 * w, -.4], [-9, 4.4 * w, 4.9 * w, -.8]];
    shin.shape(look.cloth, loft([...calf, ...(tucked ? [[-13.4, 4.9, 5.2, -.2], [-16.2, 4.8, 5], [-17.4, 3.2, 3.6]] : [[-15, 4.6 * w, 5 * w, -.6], [-20.4, 4.7 * w, 5.4 * w, 0], [-22.4, 4.5 * w, 5.3 * w, .2], [-22.8, 3.4, 3.8, .2]]) as Ring[]], { round: 30, steps: 6, fold: folds(side + 11, .95, [.06, .16, .9], [.84, .2, 1.3]) }), 0, 0, 0);
    shoes?.(foot, look.boot);
    if (!pads) return;
    // His knee's own shell, on two straps.
    shin.shape(look.gear, block(7.4, 8.6, 2, .7, 5.2, 1.08), 0, -.6, 5);
    shin.shape(look.gear, block(5, 4.6, 1.2, .5, 4.8), 0, -.2, 6.3);
    for (const up of [2, -3.6]) shin.shape(look.web, loft([[up - .7, 5, 5.3], [up + .7, 5, 5.3]], { round: 20, steps: 1 }), 0, 0, 0);
  });
}

/** A laced boot; its foot points ahead, its ankle at 0. */
export function boot(foot: Piece, color: number): void {
  const sole = hard(0x15171b, .02);
  const outline = [[-2.5, -4.2], [-3.1, -1], [-2.9, 3], [-3.7, 7], [-3, 10.4], [-.6, 11.6], [2, 11], [3.6, 7.6], [2.9, 3], [3.1, -1], [2.5, -4.2]] as const;
  foot.shape(sole, plate(outline, 1.5, .3).rotateX(BACK), 0, -4.5, 0);
  foot.shape(sole, block(5.6, 1.4, 4.6, .3), 0, -4.4, -1.8);
  // Its upper runs from the heel to the toe, and its shaft stands on it.
  foot.shape(color, loft([[-4.2, 1.6, 1.4, 1.6, 2.6], [-3.4, 2.7, 3, .8, 2.6], [0, 2.9, 3.6, 0, 2.6], [4, 3, 2.9, 1.2, 2.6], [8, 3.3, 2, 2.2, 2.6], [10.6, 2.6, 1.6, 2.5, 2.4], [11.4, 1.2, .8, 2.8]], { round: 22, steps: 4 }).rotateX(BACK), 0, 0, 0);
  foot.shape(color, loft([[-3, 2.8, 3.8], [1, 2.9, 3.5, -.2], [4, 3.2, 3.7, -.4], [6.6, 3.5, 3.9, -.5], [7.4, 3.5, 3.9, -.5]], { round: 22, steps: 3, fold: folds(2, .22, [.3, .3, 1]) }), 0, 0, 0);
  foot.shape(sole, loft([[6.8, 3.7, 4.1, -.5], [7.8, 3.7, 4.1, -.5]], { round: 22, steps: 1 }), 0, 0, 0);
  for (let k = 0; k < 6; k++) foot.shape(sole, block(2.7, .45, .6, .1), 0, -.4 + k * 1.5, 3.6 - Math.max(0, 1 - k) * -.5, 0);
}

/** A combat shirt: its body, two sleeves to the wrist, and a shell on each elbow. */
export function shirt(him: Man, look: Look, { pads = true, broad = 1, loose = 1, collar = true }: { pads?: boolean; broad?: number; loose?: number; collar?: boolean } = {}): void {
  const b = broad * loose, w = loose * (.5 + .5 * broad);
  him.chest.shape(look.cloth, loft([[-3, 8.5 * b, 5.9 * w], [3, 8.5 * b, 6 * w], [9, 9.6 * b, 6.8 * w, .2], [15, 11.4 * b, 7.3 * w, .3], [19.6, 12.2 * broad, 6.6 * w, 0, 2.3], [22.6, 10 * broad, 5.2, -.4], [24.8, 5.6, 4.6, -.4], ...((collar ? [[27, 4.2, 4.4]] : [[25.6, 4.6, 4.2, -.4]]) as Ring[])], { round: 36, steps: 5, fold: folds(1, .8, [.12, .2, 1.1], [.75, .2, .5]) }), 0, 0, 0);
  sides.forEach((side, k) => {
    const arm = him.arms[k]!, fore = him.fores[k]!;
    arm.shape(look.cloth, loft([[3.9, 1.2, 1.4], [3, 3, 3.1], [1, 4 * w, 4.1 * w], [-2.4, 4.4 * w, 4.5 * w], [-6, 4.1 * w, 4.3 * w], [-11, 3.6 * w, 3.9 * w], [-16, 3.5 * w, 3.7 * w], [-18.4, 2, 2.2]], { round: 26, steps: 5, fold: folds(side + 7, .8, [.2, .16, .8], [.84, .2, 1.2]) }), 0, 0, 0);
    fore.shape(look.cloth, loft([[1.8, 2.4, 2.5], [0, 3.6 * w, 3.7 * w], [-4, 3.6 * w, 3.6 * w], [-9, 2.9 * w, 3 * w], [-12.4, 2.5 * w, 2.7 * w], [-13.4, 2.5 * w, 2.7 * w]], { round: 24, steps: 5, fold: folds(side + 9, .7, [.1, .2, 1.2], [.75, .3, .7]) }), 0, 0, 0);
    if (!pads) return;
    fore.shape(look.gear, block(5.4, 6.4, 1.8, .6, 4, 1.05).rotateY(PI), 0, .4, -3.9);
    fore.shape(look.web, loft([[-3, 3.95, 4], [-1.9, 3.95, 4]], { round: 18, steps: 1 }), 0, 0, 0);
  });
}

/** Gloves: a fist round a bar that lies across it, or a hand held open. */
export function fist(hand: Piece, side: number, color: number, guard: number | null, round = 1.2): void {
  hand.shape(color, loft([[-6.2, 2.4, 2.1], [-4.4, 2, 1.8], [-3, 2.4, 1.6, -.5], [0, 2.8, 1.3, -round - .6, 3], [2, 2.7, 1.2, -round - .1, 3], [2.8, 2.2, .8, -round + .3]], { round: 18, steps: 3 }), 0, 0, 0);
  const far = round + .85;
  for (let k = 0; k < 4; k++) {
    const x = (k - 1.5) * 1.34, long = 1 - .07 * abs(k - 1.4), at = (a: number, r = far): Point => [x * long, sin(a) * r, cos(a) * r];
    hand.cord(color, .84 * long, at(2.5, far + .5), at(1.75, far + .35), at(.9), at(0), at(-.9, far * .9));
  }
  hand.cord(color, .95, [-side * 2.2, -3.4, -.4], [-side * 3, -1.4, round * .6], [-side * 2.4, -.2, round + 1], [-side * .9, .1, round + 1.7]);
  if (guard !== null) {
    hand.shape(guard, block(4.6, 3.4, .9, .35), 0, .2, -round - 2.2);
    for (let k = 0; k < 4; k++) hand.shape(guard, block(1.1, 1.5, .8, .25), (k - 1.5) * 1.3, 2.9, -round - .5);
  }
}
export function open(hand: Piece, side: number, color: number, curl = .3): void {
  hand.shape(color, loft([[-6.2, 2.4, 2.1], [-4.4, 1.9, 1.7], [-2.6, 2.4, 1.3], [.4, 2.8, 1.1, 0, 3], [2.2, 2.6, .9, 0, 3]], { round: 18, steps: 3 }), 0, 0, 0);
  for (let k = 0; k < 4; k++) {
    const x = (k - 1.5) * 1.34, long = [5, 6, 5.7, 4.4][side < 0 ? 3 - k : k]!, bend = curl * long;
    hand.cord(color, .74, [x, 1.4, 0], [x * 1.12, 2 + long * .5, bend * .25], [x * 1.2, 1.8 + long, bend]);
  }
  hand.cord(color, .9, [-side * 2, -2.6, .3], [-side * 3.6, -.6, .9], [-side * 4.2, 1.6, 1.4]);
}

/** The plates over his chest and his back, what holds them, and what hangs on them. */
export function carrier(him: Man, look: Look, { pouches = true, radio = true }: { pouches?: boolean; radio?: boolean } = {}): void {
  const { chest, pelvis } = him;
  const cut = [[-6.9, -8], [-7.4, 3], [-4.4, 8.4], [4.4, 8.4], [7.4, 3], [6.9, -8]] as const;
  chest.shape(look.gear, plate(cut, 3, .8), 0, 11.4, 8);
  chest.shape(look.gear, plate(cut, 3, .8).rotateY(PI), 0, 11.8, -8.2);
  chest.shape(look.web, loft([[2.6, 9.6, 7.4, 0, 2.6], [10.6, 10.7, 7.9, 0, 2.6]], { round: 30, steps: 2 }), 0, 0, 0);
  for (const up of [4.2, 6.6, 9]) chest.shape(look.gear, loft([[up - .5, 10.2 + up * .06, 7.8 + up * .02, 0, 2.6], [up + .5, 10.3 + up * .06, 7.9 + up * .02, 0, 2.6]], { round: 30, steps: 1 }), 0, 0, 0);
  for (const side of sides) strap(chest, look.gear, [[side * 5, 17.6, 8.6], [side * 6.2, 22.4, 5.6], [side * 6.6, 24.2, 0], [side * 6.2, 22.6, -5.8], [side * 5, 18, -8.8]], 3.8, 1.3, [side * 5.5, 14, 0]);
  if (pouches) {
    // Three magazines across his belly, and what one keeps under them.
    for (const k of [-1, 0, 1]) {
      chest.shape(look.gear, block(4.1, 6.4, 2.6, .45), k * 4.5, 5.6, 10.4);
      chest.shape(look.web, block(4.3, 2.4, 3, .4), k * 4.5, 8.2, 10.5);
      chest.shape(hard(0x1b1e23, .2), block(2.7, 1.6, 1.4, .25), k * 4.5, 9.9, 10.4);
    }
    chest.shape(look.gear, block(8.2, 4, 1.7, .4), 0, 13.6, 10);
  }
  if (radio) {
    chest.shape(hard(0x1b1e23, .2), block(3, 6.6, 2.4, .4), 9.3, 14, 6.4);
    rod(chest, hard(0x1b1e23, .2), [10, 17, 6], [11.4, 31, 4.6], .42, .3, 8);
    chest.cord(hard(0x1b1e23, .2), .4, [9.3, 17.4, 6.6], [7, 19.6, 8.4], [5.4, 16.4, 9.8], [4.2, 15.4, 9.8]);
  }
  // The belt: a buckle, two pouches at the side, a tourniquet.
  pelvis.shape(look.web, loft([[3.2, 9.7, 7, -.1, 2.3], [6.2, 9.5, 6.9, -.1, 2.3]], { round: 28, steps: 1 }), 0, 0, 0);
  pelvis.shape(look.gear, block(4, 3.4, 1.2, .4), 0, 4.7, 7);
  for (const side of sides) {
    pelvis.shape(look.gear, block(3.2, 5.6, 5, .6), side * 9.8, 3, 1.6);
    pelvis.shape(look.gear, block(4.4, 4.8, 3, .6), side * 5.6, 3, -6.6);
  }
}

/** A pistol on his right thigh. */
export function holster(him: Man, look: Look): void {
  const at = him.thighs[0];
  at.shape(look.gear, block(2.8, 10, 4.6, .6, 0, 1.2), -6.9, -8, 1);
  at.shape(hard(0x1b1e23, .25), block(1.8, 4.2, 2.6, .4), -7, -1.6, -.4, .1);
  for (const up of [-6, -11]) at.shape(look.web, loft([[up - .7, 6.6 - (up + 6) * .09, 7 - (up + 6) * .09], [up + .7, 6.6 - (up + 6) * .09, 7 - (up + 6) * .09]], { round: 20, steps: 1 }), 0, 0, 0);
}

/** A hood with nothing of him to be seen but the line of his nose. */
export function hood(head: Piece, color: number): void {
  head.shape(color, loft([[-3, 4.3, 4.6, -.6], [-.6, 3.9, 4.5, .2], [1.2, 3.7, 4.7, .9], [3.6, 4.2, 5.2, .8], [7, 4.6, 5.7, .2], [10.4, 4.5, 5.5, -.2], [13.2, 2.6, 3.2, -.4]], { round: 28, steps: 4, fold: folds(4, .22, [.1, .2, 1.4]) }), 0, 0, 0);
  head.ball(color, 0, 4.6, 5.4, 1.1, 1.9, 1.5);
}

/** A helmet cut high over the ears, with rails, what holds the lenses, and a set over each ear. */
export function helmet(head: Piece, look: Look, { set = true } = {}): void {
  const shell = look.gear;
  const rim = (a: number): number => { const f = sin(a), front = max(0, f), rear = max(0, -f), ear = 1 - abs(f); return 1.36 + .06 * front + .56 * rear ** 1.4 - .1 * ear ** 2; };
  head.shape(shell, dome(6.2, 7.6, 7.5, rim, .7), 0, 8.4, -.3);
  head.shape(look.web, dome(6.28, 7.5, 7.58, a => rim(a) + .02, .3, 40, 2).scale(1, 1, 1), 0, 8.4, -.3);
  head.shape(look.web, block(3.6, 3.6, 1.6, .4), 0, 12.4, 6.6, 0);
  for (const side of sides) {
    head.shape(look.web, block(.9, 1.7, 7.6, .3), side * 6.15, 10.4, -.6);
    if (set) {
      head.shape(look.gear, flat(new THREE.CylinderGeometry(2.7, 2.9, 2.2, 10).rotateZ(BACK).scale(1, 1.18, 1)), side * 5.5, 5.8, -.5);
      head.shape(look.web, block(.7, 3.4, 2.6, .3), side * 6.8, 5.8, -.5);
    }
    head.cord(look.web, .42, [side * 5.4, 7.6, 2.6], [side * 4.6, 3, 3.4], [side * 1.4, .1, 4.4], [0, -.2, 4.6]);
  }
  if (set) head.cord(look.web, .34, [5.8, 4.4, 1], [5.4, 2.2, 4], [3, 1.8, 6.2], [1.2, 2.4, 6.6]);
  head.shape(look.web, block(4.6, 3.6, 2, .5), 0, 7.4, -7.6);
}

/** Four lenses on an arm from the brim of his helmet, two ahead and two to the sides, lit; they go dark while he sleeps. */
export function fourEyes(kit: Kit, head: Piece, color: number): void {
  const tube = hard(0x1b1e23, .22), glass = lit(color, 1.1), dead = hard(0x16301f, .3, 0);
  const arm = kit.joint(head, 0, 7.2, 6.6);
  arm.shape(tube, block(2.4, 4.6, 2, .4), 0, 3, .4);
  arm.shape(tube, block(9.4, 1.8, 2, .4), 0, 1.4, .4);
  const open = kit.joint(arm), shut = kit.joint(arm);
  for (const [x, turn] of [[-4.2, -.5], [-1.55, 0], [1.55, 0], [4.2, .5]] as const) {
    const put = (g: THREE.BufferGeometry, ahead: number) => g.rotateX(BACK).translate(0, 0, ahead).rotateY(turn);
    arm.shape(tube, put(new THREE.CylinderGeometry(1.5, 1.32, 5.4, 16), 1.6), x, 0, 0);
    arm.shape(tube, put(new THREE.TorusGeometry(1.42, .3, 7, 18).rotateX(BACK), 4.4), x, 0, 0);
    open.shape(glass, put(new THREE.SphereGeometry(1.26, 14, 8).scale(1, .42, 1), 4.3), x, 0, 0);
    shut.shape(dead, put(new THREE.SphereGeometry(1.26, 14, 8).scale(1, .3, 1), 4.2), x, 0, 0);
  }
  kit.lids(open, shut);
}

/** Goggles down over his eyes: one wide pane, lit amber, on a band. */
export function goggles(kit: Kit, head: Piece, color: number, band: number): void {
  const rim = hard(0x191c21, .15);
  head.shape(rim, block(9.4, 4.6, 2.2, .8, 6), 0, 7, 5);
  const seen = kit.joint(head), shut = kit.joint(head);
  seen.shape(lit(color, .55), block(8, 3.2, 1.2, .7, 5.6), 0, 7, 5.9);
  seen.shape(lit(0xffffff, .5), block(2.4, .5, .3, .1).rotateZ(.5), -2, 7.7, 6.6);
  shut.shape(hard(0x2a2620, .3, 0), block(8, 3.2, 1.2, .7, 5.6), 0, 7, 5.8);
  head.shape(band, loft([[5.9, 5, 5.9, -.1], [8, 5, 5.9, -.1]], { round: 28, steps: 1 }), 0, 0, 0);
  kit.lids(seen, shut);
}

// ---- how he stands -----------------------------------------------------------------------------------------------------

/** The rifle held low, his weight on both feet, his knees not locked. */
export const EASY: Pose = {
  hips: [0, 50.6, 0], pelvis: [.02, -.2, 0], chest: [.1, -.12, 0], head: [-.04, .3, 0],
  feet: [[-9.4, -6, 0, -.6, 0], [8.4, 7.5, 0, .1, 0]],
  tool: [-3.4, 8.6, 15, .5, .5, 0],
  hands: [[-15, -9, 4, .1, -1, .2, 1, 0, .2], [15, -9, 4, -.1, -1, .2, -1, 0, .2]], free: [0, 0],
  elbows: [[-1, -.55, -.5], [.9, -.7, -.2]],
  knees: [[-.35, 0, 1], [.25, 0, 1]],
};

/** A rifle, for the man every other is dressed from. Its grip is at 0, its mouth ahead. */
function rifle(tool: Piece, look: Look): { readonly grips: readonly [Grip, Grip] } {
  const steel = hard(0x202329, .3), body = look.gear;
  tool.shape(steel, block(2.4, 4, 13, .5), 0, 3.6, 2.6);
  tool.shape(body, block(2.9, 3.4, 14, .7), 0, 4, 15.6);
  for (let k = 0; k < 5; k++) for (const side of sides) tool.shape(steel, block(.3, 1.1, 1.6, .1), side * 1.5, 4, 10.4 + k * 2.5);
  rod(tool, steel, [0, 4, 22], [0, 4, 27], .7);
  rod(tool, steel, [0, 4, 26], [0, 4, 36], 1.25);
  tool.shape(steel, block(1.7, 6, 2.8, .4), 0, -1, -.6, 0);
  tool.shape(steel, block(1.7, 9, 3.4, .4).rotateX(-.22), 0, -1.6, 7);
  tool.shape(steel, block(1.6, 2, 9, .4), 0, 4.2, -7);
  tool.shape(body, block(2.2, 6.4, 5, .6), 0, 2.6, -11.6);
  tool.shape(steel, block(2, 1, 20, .3), 0, 6, 8);
  tool.shape(steel, block(2.6, 3.2, 5.4, .6), 0, 7.8, 3);
  tool.shape(lit(0x7dffb0), block(1.4, 1.6, .3, .1), 0, 7.9, 5.8);
  return { grips: [[0, -1.2, -.6, 0, 0, 1, 1, 0, 0], [.4, 3, 12.6, .1, .94, .34, -1, 0, 0]] };
}

/** The rifle at his shoulder: his left foot ahead, his weight on it, his cheek on the stock. */
export const AIMED: Pose = like(EASY, {
  hips: [0, 47, 2.6], pelvis: [.05, -.42, 0], chest: [.16, -.16, .02], head: [.02, .5, -.16],
  feet: [[-9.5, -11, 0, -.85, 0], [8.5, 12, 0, .05, 0]],
  tool: [-3.6, 19.6, 17.5, -.06, .56, 0], elbows: [[-1, -.5, -.3], [.5, -1, .1]], knees: [[-.55, 0, 1], [.2, 0, 1]],
});
export const THROWN: Pose = like(EASY, {
  hips: [-2, 48, -5], pelvis: [-.1, -.35, .04], chest: [-.24, -.2, -.08], head: [.2, .3, .1],
  feet: [[-10, -14, 0, -.6, 0], [8, 7, 1, .1, -.12]], tool: [-3, 14, 15, -.5, .2, .3], elbows: [[-1, -.2, -.3], [1, -.1, 0]],
});

/** One of Nine-Tailed Fox with a rifle: the one good man. */
export const trooper: Build = kit => {
  const him = man(kit, .8), look = FOX;
  legs(him, look); shirt(him, look); carrier(him, look); holster(him, look);
  hood(him.head, look.hood); helmet(him.head, look); fourEyes(kit, him.head, 0x6bff9a);
  kit.face(him.head);
  const { grips } = rifle(him.tool, look);
  sides.forEach((side, k) => fist(him.hands[k]!, side, look.glove, look.gear));
  drill(kit, him, {
    easy: EASY, ready: AIMED, blow: like(AIMED, { chest: [.06, -.2, .02], tool: [-4.2, 20.2, 14.6, -.14, .56, 0] }), hit: THROWN,
    runs: like(EASY, { chest: [.16, .1, 0], head: [-.1, -.1, 0], tool: [-2, 13, 13, .2, 1, .1] }),
    caged: t => like(EASY, { ...KNEELS, chest: [.1 + .05 * max(0, sin(t * 5)), .1, 0], head: [.05, .1, 0], tool: [0, 14 + 1.5 * max(0, sin(t * 5)), 17, .1, .3, 1.2] }),
    grips, before: 'braced',
  });
};
export const MTF_FIGURES: Readonly<Record<string, Build>> = { mtf: trooper };
