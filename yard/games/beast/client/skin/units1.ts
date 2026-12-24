import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { sides } from './kit.ts';
import { KNEELS, drill, like } from './drill.ts';
import { crop, face, SKINS } from './face.ts';
import { block, cloth, dome, flat, folds, hard, letters, lit, loft, man, plate, rod, strap, type Hold, type Man, type Pose } from './man.ts';
import { AIMED, EASY, FOX, THROWN, carrier, fist, fourEyes, helmet, holster, hood, legs, open, shirt, type Look } from './mtf.ts';

// Who comes for him in the cell block (2026-12-24): the Site's own guards with their catch poles, and Mobile Task Force
// Epsilon-11, Nine-Tailed Fox, the first soldiers he meets: a shield, a ram, and their captain.
const { sin, cos, abs, max, min, PI } = Math;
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

const NET = cloth(0xd8dfd0, .12);
/** The pole across his body, its hook at the door of your cage. */
const POLED: Pose = like(EASY, {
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
    // He runs with his own net pulled down over his head.
    runs: like(POLED, { chest: [.12, 0, 0], tool: [1, -22, 11, .16, .05, .06], elbows: [[-1, -.6, -.5], [1, -.2, -.6]] }),
    // The pole out between two bars: he feels for the catch with the hook.
    caged: t => like(POLED, { ...KNEELS, chest: [.2, .15, 0], head: [.04, 0, .1], tool: [2 + 1.6 * sin(t * 1.9), 17 + 2 * sin(t * 2.7), 16, .3, .1, .66 - PI + .08 * sin(t * 1.9)] }),
    grips, before: 'braced',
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
  hips: [2, 43.5, -2], pelvis: [.08, -.25, 0], chest: [.16, -.1, .02], head: [.02, .28, 0], feet: [[-9, -8, 0, -.5, 0], [8, 9, 0, .1, 0]], free: [0, 1],
  tool: [-10, -2, 16, -.2, .3, -.02], hands: [[-8, 6, 14, 0, 1, 0, 1, 0, 0], [25, 7, -11, .75, .1, -.6, -.4, 0, 1]], elbows: [[-1, -.6, -.3], [.6, -1, -.2]], knees: [[-.5, 0, 1], [.35, 0, 1]],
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
  rod(tool, edge, [-4, 8, -1.6], [-4, 20, -1.6], 1.1);
  fox(him.arms[1], [2.6, -5, 3.6], 3, .62);
  open(him.hands[1], 1, FOX.glove, .1);
  const grips: readonly [Hold, null] = [[-4, 13, -1.6, .1, .2, 1, .6, 0, .4], null];
  const down = like(SHIELDED, { ...KNEELS, chest: [.24, .1, 0], tool: [-7, 8, 17, -.28, -.05, 0], hands: [SHIELDED.hands[0], [10, 6, 17, -.2, .3, 1, -.7, 0, .5]] });
  drill(kit, him, {
    easy: SHIELDED,
    ready: like(SHIELDED, { hips: [2, 42, -5], pelvis: [.06, -.5, 0], chest: [.14, -.2, 0], head: [.05, .6, 0], tool: [-13, -1, 15, -.2, .62, .04] }),
    blow: like(SHIELDED, { hips: [0, 43, 9], pelvis: [.12, .1, 0], chest: [.26, .1, 0], head: [-.1, -.1, 0], feet: [[-8, -11, 0, -.3, .5], [8, 15, 0, .1, 0]], tool: [-5, 6, 25, -.4, -.2, -.05], hands: [SHIELDED.hands[0], [16, 10, -6, .6, .3, -.5, -.4, 0, 1]] }),
    hit: like(SHIELDED, { hips: [2, 42, -8], pelvis: [-.05, -.2, 0], chest: [-.12, -.1, -.03], head: [.2, .2, 0], feet: [[-9, -15, 0, -.5, 0], [8, 2, 0, .1, 0]], tool: [-6, 4, 14, -.45, .2, .08], hands: [SHIELDED.hands[0], [20, 12, -4, .75, .5, -.4, -.4, 0, 1]] }),
    // On his back as he runs.
    runs: like(SHIELDED, { chest: [.3, 0, 0], head: [-.2, 0, 0], tool: [0, 0, -14, .12, PI, 0], hands: [[-9, 8, 11, .3, .5, 1, .6, -.6, 0], [10, 10, 9, -.3, .5, 1, -.6, -.6, 0]], free: [1, 1] }),
    caged: t => { const push = max(0, sin(t * 2.4)) ** 2; return like(down, { hips: [0, 27.5, -2 + 2.4 * push], tool: [-7, 8 + .8 * push, 17 + 3 * push, -.28, -.05, 0] }); },
    grips, before: 'braced',
  });
};

/** Rocks the ram, as if a door were already before him: it hangs by his left hip, on the side one sees. */
const RAMS: Pose = like(EASY, {
  hips: [0, 46.6, 0], pelvis: [.08, .1, 0], chest: [.2, .1, -.03], head: [-.06, -.1, 0], feet: [[-9.5, 7, 0, -.2, 0], [10, -8, 0, .5, 0]],
  tool: [10, -1, 5, .05, -.14, 0], elbows: [[-.9, -.7, -.3], [1, .2, -.9]], knees: [[-.4, 0, 1], [.6, 0, 1]],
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
  rod(tool, red, [0, 0, -24], [0, 0, 20], 5.2, 5.2, 18); rod(tool, bare, [0, 0, 19], [0, 0, 27], 5.3, 5, 18);
  tool.shape(bare, flat(new THREE.CylinderGeometry(6.8, 6.8, 4.4, 12).rotateX(BACK)), 0, 0, 29);
  tool.shape(dark, new THREE.CylinderGeometry(5.6, 5.6, 2.4, 18).rotateX(BACK), 0, 0, -24.6);
  for (const z of [-13, 8]) tool.shape(dark, new THREE.CylinderGeometry(5.5, 5.5, 2, 18).rotateX(BACK), 0, 0, z);
  for (let k = 0; k < 7; k++) tool.shape(bare, block(1.6 + k % 3, .7, 5 - k % 3, .2).rotateZ(k * .9), 5.1 * cos(k * .9), 5.1 * sin(k * .9), 16 - k % 2 * 3);
  tool.cord(dark, 1.05, [0, 5, -15], [0, 9, -14], [0, 9, -7], [0, 5, -6]); tool.cord(dark, 1.05, [0, 5, 5], [0, 9, 6], [0, 9, 13], [0, 5, 14]);
  const grips: readonly [Hold, Hold] = [[0, 9.2, 9.5, .5, -.8, .3, .7, .5, 0], [0, 9.2, -10.5, -.2, -1, .2, -1, 0, 0]];
  drill(kit, him, {
    easy: RAMS,
    ready: like(RAMS, { hips: [-1, 44, -5], pelvis: [.06, .35, 0], chest: [.12, .4, -.06], head: [0, -.7, 0], feet: [[-9.5, 11, 0, 0, 0], [10, -13, 0, .8, 0]], tool: [11, 1, -9, -.12, -.6, 0] }),
    blow: like(RAMS, { hips: [0, 44, 9], pelvis: [.12, -.2, 0], chest: [.34, -.2, 0], head: [-.2, .3, 0], feet: [[-9, 16, 0, 0, 0], [9.5, -12, 0, .3, .5]], tool: [5, 3, 21, .08, .3, 0], elbows: [[-1, -.5, -.3], [1, -.1, -.6]] }),
    hit: like(RAMS, { hips: [-2, 45, -5], pelvis: [-.06, .4, 0], chest: [-.14, .5, .08], head: [.25, -.7, 0], feet: [[-8, 6, 1, .1, -.1], [11, -13, 0, .8, 0]], tool: [12, 2, 0, .15, -.8, -.1] }),
    runs: like(RAMS, { chest: [.34, 0, 0], head: [-.3, 0, 0], tool: [6, 1, 10, .2, -.1, 0], elbows: [[-1, -.5, -.6], [1, 0, -.9]] }),
    // At the hinges, as regular as a clock.
    caged: t => { const k = (t % 1.1) / 1.1, hits = k < .62 ? -.5 * sin(k / .62 * PI / 2) : -.5 + 1.5 * sin((k - .62) / .38 * PI) ** 2 * (k < .81 ? 1 : 1); return like(RAMS, { hips: [0, 44, 2 + 3 * hits], chest: [.24 + .06 * hits, .1 - .2 * hits, 0], tool: [9 - 2 * hits, 0, 7 + 9 * hits, .04, -.1 + .2 * hits, 0] }); },
    grips, before: 'braced',
    own: (p, now) => (now.time === 0 || now.ready > 0 || now.attack > 0 || now.down > 0 || now.runs > 0 ? p : like(p, { tool: [p.tool[0] - 1.6 * sin(now.time * 2.2), p.tool[1], p.tool[2] + 3.4 * sin(now.time * 2.2), p.tool[3], p.tool[4], p.tool[5]] })),
  });
};

/** Baton low, counting heads with two fingers. */
const COUNTS: Pose = like(EASY, {
  hips: [0, 51, 0], pelvis: [.02, -.15, 0], chest: [.03, 0, 0], head: [.02, .1, 0], feet: [[-8, -2, 0, -.4, 0], [8, 3, 0, .35, 0]], free: [0, 1],
  tool: [-15, 5, 10, .5, -.2, .35], hands: [[-14, 0, 8, 0, 0, 1, 1, 0, 0], [12, 14, 16, -.1, .45, 1, -.9, -.2, .1]], elbows: [[-1, -.5, -.6], [1, -.9, -.3]],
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
  const up = like(COUNTS, { chest: [-.05, .1, 0], head: [-.05, 0, 0], tool: [-13, 37, 7, -.1, 0, .1], elbows: [[-1, .3, .3], [1, -.9, -.3]], hands: [COUNTS.hands[0], [16, 14, 13, -.9, .3, .4, 0, -.2, -1]] });
  drill(kit, him, {
    easy: COUNTS,
    ready: like(COUNTS, { hips: [0, 49.4, -2], pelvis: [.02, -.4, 0], chest: [-.04, -.2, 0], head: [.02, .55, 0], feet: [[-9, -8, 0, -.7, 0], [8, 7, 0, .1, 0]], tool: [-14, 33, 3, -.35, 0, .3], elbows: [[-1, .4, 0], [1, -.6, 0]], hands: [COUNTS.hands[0], [9, 15, 21, -.2, .25, 1, -.8, -.4, 0]] }),
    blow: like(COUNTS, { hips: [0, 48, 6], pelvis: [.08, .1, 0], chest: [.2, .15, 0], head: [-.08, -.1, 0], feet: [[-8, -9, 0, -.4, .4], [8, 11, 0, .1, 0]], tool: [-10, 22, 21, 1.3, -.3, 0], elbows: [[-1, -.2, -.2], [1, -.9, -.6]], hands: [COUNTS.hands[0], [13, 4, 6, -.1, .2, 1, -.9, -.2, .1]] }),
    hit: like(COUNTS, { hips: [-1, 49, -5], chest: [-.1, -.1, -.05], head: [.1, .1, .04], feet: [[-9, -11, 0, -.5, 0], [8, 3, 0, .3, 0]], tool: [-14, 12, 8, -.1, -.2, .7] }),
    // Backs in, waving the rest after him.
    runs: like(up, { chest: [.06, -.5, 0], head: [0, -.7, 0], hands: [COUNTS.hands[0], [18, 16, 4, -.8, .5, .2, 0, 0, -1]] }),
    // In the middle with the baton up; each time it comes down, everyone in there puts a shoulder to the bars.
    caged: t => { const k = (t % 1.72) / 1.72, falls = k < .7 ? 0 : sin((k - .7) / .3 * PI); return like(up, { hips: [0, 50 - 1.6 * falls, 1.5 * falls], chest: [-.05 + .22 * falls, .1, 0], tool: [-13 + 2 * falls, 37 - 17 * falls, 7 + 13 * falls, -.1 + 1.2 * falls, 0, .1] }); },
    grips, before: 'braced',
  }, ({ time, fright }) => speaks(max(.001, .7 * fright), time));
};

export const UNITS_ONE: Readonly<Record<string, Build>> = { guard: security, office_guard: security, hands: shield, drain_hands: shield, third_chair: breacher, captain };
void AIMED; void THROWN;
