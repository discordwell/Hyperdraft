import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { sides } from './kit.ts';
import { KNEELS, drill, like } from './drill.ts';
import { crop, face, SKINS } from './face.ts';
import { block, cloth, dome, flat, folds, hard, letters, lit, loft, man, plate, rod, strap, toward, type Hold, type Man, type Pose } from './man.ts';
import { EASY, FOX, carrier, fist, fourEyes, goggles, helmet, holster, hood, legs, open, shirt, type Look } from './mtf.ts';

// Who comes for him in the cell block (2026-12-24): the Site's own guards with their catch poles, and Mobile Task Force
// Epsilon-11, Nine-Tailed Fox, the first soldiers he meets: a shield, a ram, and their captain.
const { sin, cos, max, PI } = Math;
const BACK = PI / 2;

/** The white fox with nine tails, on a round patch: its middle at a point, turned by `turn` about its height. */
export function fox(piece: Piece, at: Point, size: number, turn = 0, tilt = 0): void {
  const white = lit(0xf2f6f8, .5), dark = cloth(0x14181e), rim = cloth(0x4b5563);
  const put = (g: THREE.BufferGeometry, color: number, x: number, y: number, z: number) => { g.translate(x * size, y * size, z * size).rotateX(tilt).rotateY(turn); piece.shape(color, g, ...at); };
  const cut = (points: readonly (readonly [number, number])[], thick: number) => plate(points.map(([x, y]) => [x * size, y * size] as [number, number]), thick * size, thick * size * .2);
  put(new THREE.CylinderGeometry(size * 1.08, size * 1.08, .3 * size, 28).rotateX(BACK), rim, 0, 0, 0);
  put(new THREE.CylinderGeometry(size, size, .4 * size, 28).rotateX(BACK), dark, 0, 0, 0);
  // Nine tails stand up behind it like flames, and before them its face: two ears, two cheeks, a long nose.
  for (let k = 0; k < 9; k++) put(cut([[-.05, .16], [-.12, .5], [.03, .92], [.12, .52], [.05, .16]], .1).rotateZ((4 - k) * .43), white, 0, -.02, .24);
  put(cut([[-.42, .4], [-.36, -.02], [-.52, -.16], [-.16, -.34], [0, -.8], [.16, -.34], [.52, -.16], [.36, -.02], [.42, .4], [.16, .14], [-.16, .14]], .16), dark, 0, -.02, .3);
  put(cut([[-.36, .3], [-.3, -.02], [-.42, -.15], [-.13, -.3], [0, -.7], [.13, -.3], [.42, -.15], [.3, -.02], [.36, .3], [.14, .06], [-.14, .06]], .2), white, 0, -.02, .36);
}

// ---- the Site's own guards ----------------------------------------------------------------------------------------------

const NAVY: Look = { cloth: cloth(0x41608f), dark: cloth(0x2f4870), gear: hard(0x2a3140, .1), web: cloth(0x20262f), glove: cloth(0x20252d), boot: hard(0x20242b, .1), hood: cloth(0x232c3b) };

const NET = cloth(0xd8dfd0, .12);
/** The pole across his body, its hook at the door of your cage. */
export const POLED: Pose = like(EASY, {
  hips: [0, 50, 0], pelvis: [.02, -.1, 0], chest: [.06, -.05, 0], head: [-.02, .1, 0], feet: [[-9.5, -4, 0, -.45, 0], [9, 4, 0, .3, 0]],
  tool: [0, 8, 13.5, 0, 0, -.98], elbows: [[-1, -.5, -.6], [1, -.4, -.6]],
});
const security: Build = kit => {
  const him = man(kit, .5), look = NAVY;
  legs(him, look); shirt(him, look); carrier(him, look, { pouches: false });
  hood(him.head, look.hood); helmet(him.head, look, { set: false }); goggles(kit, him.head, 0xffc46b, look.web);
  kit.face(him.head);
  const white = lit(0xf4f7f8, .4);
  // SECURITY across his plate, before and behind.
  him.chest.shape(cloth(0x171b22), block(14.6, 5.2, .6, .1), 0, 13.6, 9.7);
  letters(him.chest, white, 'SECURITY', [0, 13.6, 10.2], 3.6, { wide: .58 });
  him.chest.shape(cloth(0x171b22), block(14.6, 5.2, .6, .1), 0, 15, -10);
  letters(him.chest, white, 'SECURITY', [0, 15, -10.4], 3.6, { wide: .58, behind: true });
  for (const k of [-1, 1]) { him.chest.shape(look.gear, block(5, 5.6, 2.4, .5), k * 4, 6.2, 10.2); him.chest.shape(look.web, block(5.2, 2, 2.8, .4), k * 4, 8.4, 10.3); }
  // The pole: steel, a rubber grip, a hoop with a deep net at its top and a hook at its foot. It runs along its own height.
  const { tool } = him, steel = hard(0xb9c6cd, .5, .06), rubber = cloth(0x20242b);
  rod(tool, steel, [0, -58, 0], [0, 56, 0], 1.15);
  rod(tool, rubber, [0, -20, 0], [0, -4, 0], 1.5); rod(tool, rubber, [0, 8, 0], [0, 26, 0], 1.5);
  tool.cord(steel, 1.05, [0, -57, 0], [0, -64, 0], [-3.4, -69, 0], [-8, -67.4, 0], [-9, -62, 0]);
  const hoop = 13.5, up = 56 + hoop;
  tool.shape(steel, new THREE.TorusGeometry(hoop, 1, 8, 40), 0, up, 0);
  // The net hangs from the hoop: rings that narrow, and cords down it. It fills as he swings.
  const net = kit.joint(tool, 0, up, 0);
  const deep = 26, at = (a: number, t: number): Point => { const r = hoop * (1 - .75 * t ** 1.6); return [r * cos(a), r * sin(a), -deep * t]; };
  for (let k = 0; k < 14; k++) { const a = k * PI / 7; net.cord(NET, .32, at(a, 0), at(a + .15, .3), at(a + .3, .6), at(a + .45, 1)); net.cord(NET, .32, at(a, 0), at(a - .15, .3), at(a - .3, .6), at(a - .45, 1)); }
  net.ball(NET, 0, 0, -deep, 3.4, 3.4, 1.4);
  sides.forEach((side, k) => fist(him.hands[k]!, side, look.glove, look.gear, 1.3));
  const grips: readonly [Hold, Hold] = [[0, -14, 0, .2, .3, 1, -.4, 0, .6], [0, 17, 0, -.2, .5, .8, .3, 0, .8]].map((h, k) => { const [x, y, z] = h as [number, number, number]; return k === 0 ? [x, y, z, .92, .2, .3, 0, 0, 1] : [x, y, z, -.92, .1, .4, 0, 0, 1]; }) as unknown as [Hold, Hold];
  const hooks = like(POLED, { hips: [0, 47, 8], chest: [.3, .1, 0], feet: [[-7, -13, 0, -.3, .4], [8, 13, 0, .1, 0]], tool: [2, 13, 17, .4, .1, 1.35 - PI] });
  drill(kit, him, {
    easy: POLED,
    ready: like(POLED, { hips: [2, 47.6, -4], pelvis: [.02, -.3, 0], chest: [-.06, -.35, -.05], head: [.02, .6, .02], feet: [[-9.5, -10, 0, -.7, 0], [9, 8, 0, .1, 0]], tool: [-1, 24, 11, .2, .2, -.75], elbows: [[-1, 0, -.3], [1, .2, 0]] }),
    blow: like(POLED, { hips: [0, 46, 8], pelvis: [.1, .1, 0], chest: [.42, .1, 0], head: [-.2, -.1, 0], feet: [[-8, -12, 0, -.4, .5], [8, 14, 0, .1, 0]], tool: [-2, 16, 17, .95, -.35, .3], elbows: [[-1, -.2, -.6], [1, -.4, -.3]] }),
    hit: like(POLED, { hips: [-2, 47.6, -5], pelvis: [-.08, -.2, 0], chest: [-.22, -.05, -.08], head: [.3, 0, .1], feet: [[-10, -13, 0, -.5, 0], [8, 5, 1.4, .2, -.2]], tool: [0, 20, 11, -.25, 0, -.75] }),
    // He runs with his own net pulled down over his head, both hands on its hoop, and the pole trails behind him.
    runs: like(POLED, { chest: [.12, 0, 0], tool: [0, 3, -54, .94, 0, 0], free: [1, 1], hands: [[-14, 36, 4, .5, .8, .3, .7, -.4, -.4], [14, 36, 4, -.5, .8, .3, -.7, -.4, -.4]], elbows: [[-1, -.1, .3], [1, -.1, .3]] }),
    // The pole out between two bars: he feels for the catch with the hook.
    caged: t => like(POLED, { ...KNEELS, chest: [.2, .15, 0], head: [.04, 0, .1], tool: [2 + 1.6 * sin(t * 1.9), 17 + 2 * sin(t * 2.7), 16, .3, .1, .66 - PI + .08 * sin(t * 1.9)] }),
    grips, before: 'braced', sleeps: { tool: [-1, 14, 14, 0, 0, -.8] },
    own: (p, now) => (now.runs > .02 && kit.mood.flees === 0 && now.attack > 0 ? like(hooks, { feet: p.feet, hips: p.hips }) : p),
  }, ({ time, attack, hit, runs }) => { net.scale.set(1, 1, 1 + .5 * max(0, attack) - .3 * hit); net.rotation.set(.18 * sin(time * 1.4) + (kit.mood.flees > 0 ? -1.3 * runs : 0), .1 * sin(time * 1.1), 0); });
};

// ---- Epsilon-11, Nine-Tailed Fox ----------------------------------------------------------------------------------------

/** The kit every Fox wears: the patch on his shoulder is what says so. */
function foxed(kit: Kit, turn: number, { broad = 1, bare = false, pouches = true } = {}): Man {
  const him = man(kit, turn), look = FOX;
  legs(him, look); shirt(him, look, { broad }); carrier(him, look, { pouches }); holster(him, look);
  if (!bare) { hood(him.head, look.hood); helmet(him.head, look); fourEyes(kit, him.head, 0x6bff9a); }
  kit.face(him.head);
  sides.forEach((side, k) => fist(him.hands[k]!, side, look.glove, look.gear));
  return him;
}
const CLAW = hard(0xc9d4da, .55, .16);

/** Down behind it, one arm back across the man behind him. */
const SHIELDED: Pose = like(EASY, {
  hips: [2, 43.5, -4], pelvis: [.08, -.25, 0], chest: [.14, -.06, .02], head: [.02, .06, 0], feet: [[-9, -10, 0, -.5, 0], [8, 7, 0, .1, 0]], free: [0, 1],
  tool: [-15, -2.2, 22, -.22, .2, -.02], hands: [[-8, 6, 14, 0, 1, 0, 1, 0, 0], [38.5, 17, -13, .5, .84, -.2, .8, -.5, -.3]], elbows: [[-1, -.35, -.2], [.4, -.75, -.5]], knees: [[-.75, 0, .8], [.35, 0, 1]],
});
/** Fox Shield: a black shield as tall as he is, with a narrow window and claw marks down its front. */
const shield: Build = kit => {
  const him = foxed(kit, .5), { tool } = him, black = hard(0x1f242c, .16, .05), edge = hard(0x3c4552, .2);
  tool.shape(black, block(39, 88, 2.4, .8, 42), 0, 2, 4);
  tool.shape(edge, block(39.6, 3, 3.2, .7, 42), 0, 45, 4); tool.shape(edge, block(39.6, 3, 3.2, .7, 42), 0, -41, 4);
  for (const side of sides) tool.shape(edge, block(1.8, 86, 3, .5), side * 18.6, 2, .3);
  // The window, and the frame about it.
  tool.shape(edge, block(21, 7.6, 3.6, .8, 42), 0, 33, 4.2);
  tool.shape(lit(0x9fe9c0, .5), block(18, 4.6, 4, .6, 42), 0, 33, 4.4);
  // What it has met: three claws, from the top to the foot, down to bare steel.
  const ahead = (x: number): number => 42 * cos(x / 42) - 42 + 5.35;
  for (const k of [-1, 0, 1]) for (let j = 0; j < 9; j++) {
    const at = (n: number): [number, number] => [k * 6 + 9 - n * 2.5 + (n % 2 ? .5 : -.3), 25 - k * 4 - n * 5];
    const [[x0, y0], [x1, y1]] = [at(j), at(j + 1)], wide = 1.5 * sin((j + .8) / 9.6 * PI) + .25;
    const cut = plate([[x0 - wide, y0], [x0 + wide, y0 + .4], [x1 + 1.5 * sin((j + 1.8) / 9.6 * PI) + .25, y1 + .4], [x1 - 1.5 * sin((j + 1.8) / 9.6 * PI) - .25, y1]], .8, .1);
    tool.shape(j % 3 === 1 ? hard(0x8d9aa2, .5, .12) : CLAW, cut, 0, 0, ahead((x0 + x1) / 2));
  }
  fox(tool, [0, -26, 5.8], 6.6);
  // What he holds it by.
  rod(tool, edge, [7.9, -3.3, -4.6], [7.9, 8.7, -4.6], 1.1);
  fox(him.arms[1], [2.6, -5, 3.6], 3, .62);
  open(him.hands[1], 1, FOX.glove, .1);
  const grips: readonly [Hold, null] = [[7.9, 2.7, -4.6, 0, 0, 1, 1, 0, 0], null];
  const down = like(SHIELDED, { ...KNEELS, chest: [.24, .1, 0], tool: [-11, 15, 23, -.28, -.05, 0], hands: [SHIELDED.hands[0], [10, 6, 17, -.2, .3, 1, -.7, 0, .5]] });
  drill(kit, him, {
    easy: SHIELDED,
    ready: like(SHIELDED, { hips: [2, 44, -8], pelvis: [.06, -.3, 0], chest: [.14, -.3, 0], head: [.05, .4, 0], tool: [-17, -1, 27, -.27, .26, .03] }),
    blow: like(SHIELDED, { hips: [0, 42, 11], pelvis: [.12, .1, 0], chest: [.28, .1, 0], head: [-.12, -.1, 0], feet: [[-8, -14, 0, -.3, .5], [8, 19, 0, .1, 0]], tool: [-14, 6, 29, -.42, -.02, -.05], hands: [SHIELDED.hands[0], [33, 12, -15, .62, .7, -.4, .8, -.5, -.3]] }),
    hit: like(SHIELDED, { hips: [2, 42, -9], pelvis: [-.05, -.2, 0], chest: [-.12, -.1, -.03], head: [.2, .2, 0], feet: [[-9, -16, 0, -.5, 0], [8, 2, 0, .1, 0]], tool: [-14, 3, 24, -.42, .2, .08], hands: [SHIELDED.hands[0], [28, 14, -8, .75, .6, -.2, .5, -.5, -.5]] }),
    // On his back as he runs.
    runs: like(SHIELDED, { chest: [.3, 0, 0], head: [-.2, 0, 0], tool: [0, -4, -17.5, .1, PI, 0], hands: [[-9, 8, 11, .3, .5, 1, .6, -.6, 0], [10, 10, 9, -.3, .5, 1, -.6, -.6, 0]], elbows: [[-1, -.55, -.6], [1, -.55, -.6]], free: [1, 1] }),
    caged: t => { const push = max(0, sin(t * 2.4)) ** 2; return like(down, { hips: [0, 26.4, -2 + 2.4 * push], tool: [-11, 15 + .8 * push, 23 + 3 * push, -.28, -.05, 0] }); },
    grips, before: 'braced', sleeps: { tool: [-13, 35, 22, -.55, .2, 0], hands: [SHIELDED.hands[0], [6, 6, 15, -.7, .2, .8, -.5, 0, .5]] },
    // Nobody behind him, he has that hand on his belt.
    own: (at, now) => { const held = now.time === 0 ? 1 : kit.wears('holds', now.time), shoves = now.time === 0 ? 0 : kit.stands('shoves', now.time) * (1 - now.down), [x, y, z, ...turns] = at.tool, p = shoves > 0 ? like(at, { tool: [x - 3 * shoves, y + 5 * shoves, z + 9 * shoves, ...turns] }) : at; return held > .99 || now.attack > 0 || now.down > 0 || now.runs > .02 ? p : { ...p, hands: [p.hands[0], p.hands[1].map((v, k) => v + (NEAR[k]! - v) * (1 - held)) as unknown as Hold] }; },
  });
};
const NEAR: Hold = [15, 3, 7, -.5, .2, .8, -.7, 0, .4];

/** Rocks the ram, as if a door were already before him: it hangs by his left hip, on the side one sees. */
const RAMS: Pose = like(EASY, {
  hips: [-1, 41.8, 1], pelvis: [.08, .26, .04], chest: [.22, .36, .14], head: [-.32, -.88, -.12], feet: [[-12.5, 18, 0, -.16, 0], [13, -17, 0, .55, 0]], elbows: [[-1, -.3, .1], [1, .3, -.7]], knees: [[-.45, 0, 1], [.6, 0, 1]], tool: [-1.03, -5.20, 23.40, -.093, -1.13, .172],
});
/** Fox Breacher: the broadest of them, a blast collar, and a two-handed ram longer than he is wide. */
const breacher: Build = kit => {
  const him = foxed(kit, .72, { broad: 1.16, pouches: false }), { chest, tool, head } = him;
  const pad = cloth(0x343a44), seam = cloth(0x20252d);
  chest.shape(pad, loft([[17, 11, 8.6, 0, 2.6], [19.6, 13.4, 9.8, 0, 2.4], [22.6, 12.4, 9.8, .2], [26.4, 9.6, 9, .5], [29.4, 9, 8.8, .6], [30, 8, 7.8, .6], [26, 6.6, 6.8, .4]], { round: 34, steps: 4, fold: folds(8, .4, [.5, .4, 1]) }), 0, 0, 0);
  chest.shape(seam, loft([[24.8, 10.9, 9.7, .3], [25.8, 10.3, 9.5, .4]], { round: 34, steps: 1 }), 0, 0, 0);
  chest.shape(pad, plate([[-8.4, 20], [8.4, 20], [7.4, 2], [0, -3], [-7.4, 2]], 2.4, .7), 0, 0, 10.4);
  for (const y of [7, 12, 17]) chest.shape(seam, block(14, .5, .4, .1), 0, y, 11.7);
  sides.forEach((side, k) => {
    him.fores[k]!.shape(FOX.gear, loft([[-1, 4.7, 4.9], [-6, 4.7, 4.8], [-12.4, 3.7, 3.9], [-12.8, 3.3, 3.5]], { round: 10, steps: 2 }), 0, 0, 0);
    him.fores[k]!.shape(seam, loft([[-4.6, 4.95, 5.1], [-3.6, 4.95, 5.1]], { round: 18, steps: 1 }), 0, 0, 0);
    him.arms[k]!.shape(FOX.gear, block(8.4, 10, 2.2, .8, 6), side * .6, -3.4, 4.6);
  });
  fox(him.arms[1], [.8, -3.4, 5.9], 3, .1);
  // One side of his helmet has been too near a door.
  head.shape(cloth(0x131210, 0), dome(6.3, 7.68, 7.6, a => .3 + .95 * max(0, cos(a - .3)) ** .7, .2, 40, 10), .02, 8.4, -.3);
  const red = hard(0xc23a2c, .18, .1), bare = hard(0xb9c4ca, .6, .1), dark = hard(0x23272e, .3);
  rod(tool, red, [0, 0, -29], [0, 0, 21], 5.2, 5.2, 18); rod(tool, bare, [0, 0, 20], [0, 0, 28], 5.3, 5, 18);
  tool.shape(bare, flat(new THREE.CylinderGeometry(6.8, 6.8, 4.4, 12).rotateX(BACK)), 0, 0, 30);
  tool.shape(dark, new THREE.CylinderGeometry(5.6, 5.6, 2.4, 18).rotateX(BACK), 0, 0, -30.6);
  for (const z of [-20, 9]) tool.shape(dark, new THREE.CylinderGeometry(5.5, 5.5, 2, 18).rotateX(BACK), 0, 0, z);
  for (let k = 0; k < 7; k++) tool.shape(bare, block(1.6 + k % 3, .7, 5 - k % 3, .2).rotateZ(k * .9), 5.1 * cos(k * .9), 5.1 * sin(k * .9), 16 - k % 2 * 3);
  for (const z of [-15, 15]) tool.cord(dark, 1.05, [0, 5, z - 4.5], [0, 8.7, z - 3.5], [0, 8.7, z + 3.5], [0, 5, z + 4.5]);
  const grips: readonly [Hold, Hold] = [[0, 8.7, 15, .6, -.78, .16, .78, .6, 0], [0, 8.7, -15, .22, -.97, -.06, .97, .22, 0]];
  drill(kit, him, {
    easy: RAMS,
    ready: like(RAMS, { hips: [1.5, 41, -7], pelvis: [.03, .46, .02], chest: [.12, .52, .1], head: [-.14, -1.12, -.08], feet: [[-12.5, 18, 0, -.16, 0], [13, -17, 0, .55, 0]], elbows: [[-1, -.3, .1], [1, .3, -.7]], knees: [[-.45, 0, 1], [.6, 0, 1]], tool: [6.44, -7.40, 15.25, -.251, -1.07, .056] }),
    blow: like(RAMS, { hips: [-1, 39.2, 14], pelvis: [.16, .02, 0], chest: [.46, .1, .1], head: [-.52, -.34, -.08], feet: [[-11, 26, 0, -.05, 0], [12, -18, 0, .3, .42]], elbows: [[-1, -.3, .1], [1, .3, -.7]], knees: [[-.45, 0, 1], [.6, 0, 1]], tool: [8.08, 11.94, 23.35, -.659, -.584, .242] }),
    hit: like(RAMS, { hips: [1, 43.6, -7], pelvis: [-.06, .55, 0], chest: [-.1, .6, .08], head: [.12, -.9, .05], feet: [[-9, 7, 1.2, .1, -.15], [13, -18, 0, .8, 0]], elbows: [[-1, -.3, .1], [1, .3, -.7]], knees: [[-.45, 0, 1], [.6, 0, 1]], tool: [-5.55, -10.97, 20.16, -.125, -1.17, -.157] }),
    runs: like(RAMS, { hips: [-1, 41.8, 1], pelvis: [.08, .26, .04], chest: [.42, .28, 0], head: [-.42, -.24, 0], feet: [[-12.5, 18, 0, -.16, 0], [13, -17, 0, .55, 0]], elbows: [[-1, -.3, .1], [1, .3, -.7]], knees: [[-.45, 0, 1], [.6, 0, 1]], tool: [5.08, 2.75, 22.53, -.317, -.933, .346] }),
    // At the hinges, as regular as a clock.
    caged: t => { const k = (t % 1.1) / 1.1, u = k < .62 ? .33 - .33 * sin(k / .62 * PI / 2) : sin((k - .62) / .38 * PI) ** 2; return like(RAMS, { hips: [0, 42.4 - .8 * u, -2 + 8 * u], chest: [.2 + .16 * u, .46 - .22 * u, .06], head: [-.2 - .2 * u, -.9 + .24 * u, -.05], tool: [8.20 - 5.14 * u, -6.69 + 8.39 * u, 15.96 + 4.39 * u, -.217 - .184 * u, -.975 + .073 * u, .136 + .123 * u] }); },
    grips, before: 'braced', sleeps: { tool: [19.94, -4.48, 17.93, -.323, -.175, .014], head: [.3, -.1, .12], free: [1, 0], hands: [[-7, 5, 17, .1, -.6, 1, 0, 1, .5], RAMS.hands[1]] },
    own: (p, now) => (now.time === 0 || now.ready > 0 || now.attack > 0 || now.down > 0 || now.runs > 0 ? p : like(p, { tool: [p.tool[0] - 1.6 * sin(now.time * 2.2), p.tool[1], p.tool[2] + 3.4 * sin(now.time * 2.2), p.tool[3], p.tool[4], p.tool[5]] })),
  });
};

/** Baton low, counting heads with two fingers. */
const COUNTS: Pose = like(EASY, {
  hips: [0, 51, 0], pelvis: [.02, .5, 0], chest: [.02, .2, 0], head: [-.02, -.92, 0], feet: [[-9.8, 0, 0, .1, 0], [10, 0, 0, 1.12, 0]], elbows: [[-.3, -1, -.5], [.35, -1, -.2]], knees: [[-.2, 0, 1], [.4, 0, 1]], free: [0, 1], hands: [[-14, 0, 8, 0, 0, 1, 1, 0, 0], [17, 24.5, 14, -.07, .96, .27, -.36, -.28, .89]], tool: [-29.42, 12.33, 7.07, .264, -.821, .171],
});
/** Fox Captain: about fifty, the only bare face among them, and a red baton, the one bright light. */
const captain: Build = kit => {
  const him = foxed(kit, .5, { bare: true }), { head, tool, chest } = him, look = FOX;
  const speaks = face(kit, head, { skin: SKINS.grey, lean: .45, jaw: 1, nose: .7, broken: 1, old: .9, beard: .75, shaved: .4, brows: 0x6e7174, stern: 1, wide: 1.03 });
  crop(head, 0xa3a9ad, { thick: .34, brow: .3, wide: 1.03 });
  // His headset, on a band over the crop.
  strap(head, look.web, [[-5.3, 6.4, -.6], [-5.2, 11, -.4], [0, 14.3, -.2], [5.2, 11, -.4], [5.3, 6.4, -.6]], 1.6, .5, [0, 7, 0]);
  for (const side of sides) { head.shape(look.gear, flat(new THREE.CylinderGeometry(2.4, 2.6, 2, 12).rotateZ(BACK).scale(1, 1.15, 1)), side * 5.3, 6.4, -.6); head.shape(look.web, block(.6, 2.6, 2, .2), side * 6.5, 6.4, -.6); }
  head.cord(look.web, .3, [5.6, 5, .6], [5.4, 2.6, 4], [3, 1.6, 6], [1.2, 1.8, 6.4]); head.ball(look.web, 1.2, 1.8, 6.4, .6);
  chest.shape(cloth(0x4a5160), loft([[23.4, 6.6, 5.6, -.4], [26.4, 5, 5.2, -.5], [28, 4.6, 4.9, -.4]], { round: 24, steps: 3, fold: folds(9, .4, [.5, .5, 1]) }), 0, 0, 0);
  fox(him.arms[1], [2.4, -5, 3.6], 3, .5); fox(chest, [-4.2, 15.8, 9.8], 2.7);
  // The baton lies along its own height, lit from its ring up.
  const dark = hard(0x1b1e23, .2), red = lit(0xff3b30, 1.25), glow = lit(0xffb0a4, 1.3);
  rod(tool, dark, [0, -7, 0], [0, 4, 0], 1.35); rod(tool, dark, [0, 4, 0], [0, 5.6, 0], 2.1);
  rod(tool, red, [0, 5.6, 0], [0, 29, 0], 1.7, 1.5); rod(tool, glow, [0, 7, 0], [0, 27.6, 0], 1.78, 1.58, 6); tool.ball(red, 0, 29, 0, 1.5);
  open(him.hands[1], 1, look.glove, .1);
  const grips: readonly [Hold, null] = [[0, -1.4, 0, .1, 0, 1, 1, 0, .1], null];
  const up = like(COUNTS, { hips: [0, 51, 0], pelvis: [.02, .5, 0], chest: [-.04, .14, 0], head: [-.04, -.7, 0], feet: [[-9.8, 0, 0, .1, 0], [10, 0, 0, 1.12, 0]], elbows: [[-1, .1, -.2], [.35, -1, -.2]], knees: [[-.2, 0, 1], [.4, 0, 1]], free: [0, 1], hands: [[-14, 0, 8, 0, 0, 1, 1, 0, 0], [17, 24.5, 14, -.07, .96, .27, -.36, -.28, .89]], tool: [-23.14, 36.38, 3.14, .118, -.183, .081] });
  const blow = like(COUNTS, { hips: [0, 47.5, 7], pelvis: [.1, -.06, 0], chest: [.2, -.2, .05], head: [-.12, -.12, 0], feet: [[-8, 14, 0, -.25, 0], [8.6, -13, 0, .45, .35]], elbows: [[-1, .25, -.1], [1, -.6, -.6]], knees: [[-.2, 0, 1], [.35, 0, 1]], free: [0, 1], hands: [[-14, 0, 8, 0, 0, 1, 1, 0, 0], [17, 6, 3, .2, .1, 1, -.9, -.2, .2]], tool: [-17.33, 15.87, 23.04, .878, -.029, .221] });
  /** The baton brought down over the way in, his feet where they were. */
  const comes = like(blow, { hips: [0, 49, 2], feet: up.feet, knees: up.knees, pelvis: [.05, .3, 0], hands: up.hands, elbows: [blow.elbows[0], up.elbows[1]] });
  drill(kit, him, {
    easy: COUNTS,
    ready: like(COUNTS, { hips: [0, 49.6, -3], pelvis: [0, .36, 0], chest: [-.08, .2, -.04], head: [.04, -.8, .02], feet: [[-9, -7, 0, -.1, 0], [8.8, 5, 0, .75, 0]], elbows: [[-1, .1, -.3], [.6, -1, 0]], knees: [[-.2, 0, 1], [.4, 0, 1]], free: [0, 1], hands: [[-14, 0, 8, 0, 0, 1, 1, 0, 0], [9, 19, 21, -.25, .55, .8, -.6, -.7, .3]], tool: [-24.14, 34.80, -1.47, -.325, -.202, .168] }),
    blow,
    hit: like(COUNTS, { hips: [-1, 48.4, -6], pelvis: [-.08, .42, 0], chest: [-.24, .14, -.08], head: [.22, -.8, .05], feet: [[-9, -12, 0, 0, 0], [8.8, 3, 0, .8, 0]], elbows: [[-.3, -1, -.5], [.35, -1, -.2]], knees: [[-.2, 0, 1], [.4, 0, 1]], free: [0, 1], hands: [[-14, 0, 8, 0, 0, 1, 1, 0, 0], [17, 13, 12, -.2, .8, .55, -.6, -.4, .6]], tool: [-26.01, 4.87, 9.42, .636, -.232, .687] }),
    // Backs in, waving the rest after him.
    runs: like(COUNTS, { hips: [0, 51, 0], pelvis: [.02, .1, 0], chest: [.06, .55, -.04], head: [-.1, .66, .1], feet: [[-9.8, 0, 0, .1, 0], [10, 0, 0, 1.12, 0]], elbows: [[-1, .1, -.2], [.6, -1, -.4]], knees: [[-.2, 0, 1], [.4, 0, 1]], free: [0, 1], hands: [[-14, 0, 8, 0, 0, 1, 1, 0, 0], [16, 5, 12, .1, .4, 1, -.9, -.2, .1]], tool: [-15.31, 39.35, 3.83, -.087, -.16, .241] }),
    // In the middle with the baton up; each time it comes down, everyone in there puts a shoulder to the bars.
    caged: t => { const k = (t % 1.72) / 1.72, falls = k < .7 ? 0 : sin((k - .7) / .3 * PI); return toward(up, comes, .9 * falls); },
    grips, before: 'braced',
  }, ({ time, fright }) => speaks(max(.001, .7 * fright), time));
};

export const UNITS_ONE: Readonly<Record<string, Build>> = { guard: security, office_guard: security, hands: shield, drain_hands: shield, third_chair: breacher, captain };
