import * as THREE from 'three';
import type { Build, Piece, Point } from './kit.ts';
import { sides } from './kit.ts';
import { drill, like } from './drill.ts';
import { crop, face, glasses, SKINS, type Looks } from './face.ts';
import { block, cloth, dome, hard, lit, loft, man, plate, rod, shown, strap, type Hold, type Pose } from './man.ts';
import { EASY, FOX, carrier, fist, helmet, hood, legs, open, shirt, type Look } from './mtf.ts';
import { skirt } from './staff.ts';
import { seenBeside } from './body/foes.ts';

// Who comes for him in the offices (2026-12-24): the O5 Council's Red Right Hand, the Ethics Committee's Left Hand, and
// the units that are sent for one thing each: Savage Beasts for a noise, Forget Me Nots for what is better forgotten, and
// Maz Hatters for what must not be breathed.
const { sin, cos, max, min, PI } = Math;
const BACK = PI / 2;

// ---- Alpha-1, Red Right Hand --------------------------------------------------------------------------------------------

const BLACK: Look = { cloth: cloth(0x33383f, .04), dark: cloth(0x24282e), gear: hard(0x1c2026, .42, .05), web: cloth(0x1a1d22), glove: cloth(0x1f2227), boot: hard(0x17191d, .3), hood: cloth(0x1f2227) };
const RED = hard(0xa8141c, .3, .16), REDDER = hard(0x7c0d14, .25, .1);
const HOLDS: Pose = like(EASY, {
  hips: [0, 51.4, 0], pelvis: [0, -.08, 0], chest: [0, -.04, 0], head: [0, .06, 0], feet: [[-6, -2, 0, -.16, 0], [6, 3.4, 0, .06, 0]], elbows: [[-1, -.9, -.35], [1, -.2, -.8]], free: [0, 1], hands: [[-14, -3, 3, .1, -1, .2, 1, 0, .2], [14, -10, 2, -.05, -1, .15, -1, 0, .1]], tool: [-18.05, 9.7, 20.03, 0, -.217, 0],
});
/** Red Right Hand: tall and slim, black armour with no name on it, a face plate without eyes, and one arm red to the elbow with a net gun in it. */
const redHand: Build = kit => {
  const him = man(kit, .72), look = BLACK, { chest, head, tool, pelvis } = him;
  legs(him, look, { loose: .95 }); shirt(him, look, { pads: false, loose: .95 });
  // Plates that lie over one another, and no word, number or patch on any.
  for (const [y, wide, k] of [[14.6, 19, 0], [8.4, 17, 1], [3.6, 15.4, 2]] as const) for (const side of sides) chest.shape(look.gear, block(wide / 2 - .3, [9.4, 5.4, 4.4][k]!, 1.9, .5, 9.6), side * wide / 4, y, 7.4 - k * .4, side * .06);
  chest.shape(look.gear, plate([[-8, -9], [-9, 5], [-4, 9.4], [4, 9.4], [9, 5], [8, -9]], 2.6, .7).rotateY(PI), 0, 12, -7.6);
  chest.shape(look.web, loft([[2, 8.9, 6.6, 0, 2.4], [11, 10.6, 7.6, 0, 2.4]], { round: 30, steps: 2 }), 0, 0, 0);
  chest.shape(look.gear, loft([[22, 9, 6.6, -.2], [25.4, 5.8, 5.6, -.2], [27.4, 5, 5.2, -.2], [27.6, 4.4, 4.6, -.2]], { round: 28, steps: 3 }), 0, 0, 0);
  pelvis.shape(look.gear, loft([[2.8, 9.4, 6.9, -.1, 2.4], [6.4, 9.2, 6.8, -.1, 2.4]], { round: 28, steps: 1 }), 0, 0, 0);
  for (const side of sides) pelvis.shape(look.gear, block(7.4, 9, 1.6, .5, 8).rotateY(side * .9), side * 7.8, 0, 4.4);
  sides.forEach((side, k) => {
    const up = him.arms[k]!, fore = him.fores[k]!, red = side < 0;
    up.shape(look.gear, loft([[2.6, 4.6, 4.8], [0, 5.5, 5.6], [-5.4, 4.9, 5.1], [-6.4, 4.4, 4.6]], { round: 18, steps: 3 }), 0, 0, 0);
    fore.shape(red ? RED : look.gear, loft([[1.6, 3.4, 3.6], [.2, 4.3, 4.6], [-6, 3.8, 4], [-12.4, 2.9, 3.1], [-13.4, 2.5, 2.7]], { round: 20, steps: 4 }), 0, 0, 0);
    fore.shape(red ? REDDER : look.gear, block(4.4, 11, 1.8, .6, 4.4).rotateY(PI), 0, -5, -3.7);
    if (red) fist(him.hands[0], -1, RED, REDDER); else open(him.hands[1], 1, look.glove, .55);
    him.thighs[k]!.shape(look.gear, block(9, 15, 1.8, .6, 6, .92), 0, -9.6, 6.1);
    him.shins[k]!.shape(look.gear, block(7, 14, 1.8, .6, 5, 1.1), 0, -10, 4.6);
  });
  // The face plate: one smooth sheet from his crown to his chin.
  hood(head, look.hood);
  head.shape(look.gear, dome(6, 7.4, 7.3, a => 1.42 + .56 * max(0, -sin(a)), .6), 0, 8.2, -.3);
  head.shape(hard(0x0d0f13, .72, .02), loft([[-.8, 2.2, 2.2, 3.8], [.6, 3.9, 3.8, 3], [4, 5.1, 5.2, 2.2], [8, 5.6, 6, 1.6], [12, 4.9, 5.4, 1.2], [14.6, 2.4, 3.2, .8]], { round: 34, steps: 5 }), 0, 0, 0);
  kit.face(head);
  // The net gun: short, fat, and its mouth as wide as a dustbin lid with a red light round it.
  const dark = hard(0x23272e, .35), steel = hard(0x9aa5ad, .55, .06);
  tool.shape(dark, block(4, 5.4, 15, .8), 0, 2.4, -1); tool.shape(dark, block(2, 6.4, 3, .5).rotateX(.2), 0, -2.4, -2.6);
  tool.shape(steel, new THREE.CylinderGeometry(2.4, 2.4, 9, 18).rotateX(BACK), 0, 6.4, -2); tool.shape(RED, new THREE.CylinderGeometry(2.5, 2.5, 1.2, 18).rotateX(BACK), 0, 6.4, 1.2);
  const bell = [[2.6, 0], [3.4, 5], [8, 9.4], [10.6, 11], [10.6, 12.4], [9.6, 12.4], [7, 9.8], [2.4, 5.8]].map(([r, z]) => new THREE.Vector2(r, z));
  tool.shape(dark, new THREE.LatheGeometry(bell, 34).rotateX(BACK), 0, 2.6, 5);
  tool.shape(lit(0xff2a2f, 1.1), new THREE.TorusGeometry(10.1, .55, 8, 40), 0, 2.6, 17.5);
  tool.shape(cloth(0x08090b, 0), new THREE.CylinderGeometry(6.8, 6.8, .6, 26).rotateX(BACK), 0, 2.6, 13.6);
  // And the net under it, where the cards hang: as many of them as he has taken, up to four that can be counted.
  const net = kit.joint(tool, 0, 0, 3), string = cloth(0xb9c2c6, .08), deep = 25;
  const at = (a: number, t: number): Point => { const r = 7.6 * (1 - .15 * cos(t * PI)) * (t > .7 ? 1 - ((t - .7) / .3) ** 2 * .75 : .62 + .5 * sin(min(1, t / .7) * BACK)); return [r * cos(a), -1 - deep * t, .55 * r * sin(a)]; };
  for (let k = 0; k < 12; k++) for (const way of [-1, 1]) net.cord(string, .24, ...[0, .25, .5, .75, 1].map(t => at(k * PI / 6 + way * t * 1.5, t)));
  net.ball(string, 0, -1, 0, 5, .8, 3); net.ball(string, 0, -1 - deep, 0, 1.6, .9, 1);
  const cards = [[-2.6, -12, .5, .25], [2.2, -14.6, 1.2, -.2], [-.6, -17.6, 1.9, .08], [1.8, -20, 2.5, -.32]].map(([x, y, z, lean], k) => { const c = seenBeside(kit.joint(net, x, y, z), `hang-card${k + 1}`); c.rotation.z = lean!; c.shape(lit(0xf4f1e6, .35), block(6.4, 9, .4, .08), 0, 0, 0); c.shape(cloth(0x7a3d8c, .1), block(5.2, 3.8, .44, .08), 0, 1.7, .04); c.shape(cloth(0x5a5660), block(5, .5, .44, .05), 0, -1.6, .04); c.shape(cloth(0x5a5660), block(4, .5, .44, .05), -.4, -2.8, .04); return c; });
  const grips: readonly [Hold, null] = [[0, -2.2, -2.6, 0, .1, 1, 1, 0, 0], null], stances = ['net_1', 'net_2', 'net_3', 'net_4'] as const;
  drill(kit, him, {
    easy: HOLDS, calm: .35,
    ready: like(HOLDS, { hips: [0, 50.2, .6], pelvis: [.02, -.14, 0], chest: [.05, -.16, 0], head: [.02, .28, 0], feet: [[-7, -8, 0, -.4, 0], [7, 8, 0, .05, 0]], elbows: [[-1, -.7, -.2], [1, -.9, 0]], free: [0, 1], hands: [[-14, -3, 3, .1, -1, .2, 1, 0, .2], [-2.5, 9.6, 21.5, -.7, .02, .72, -.72, .1, -.7]], tool: [-10.70, 11.7, 16.59, 0, -.08, 0] }),
    blow: like(HOLDS, { hips: [0, 50, -.6], pelvis: [.02, -.14, 0], chest: [-.03, -.24, .02], head: [.05, .36, 0], feet: [[-7, -8, 0, -.4, 0], [7, 8, 0, .05, 0]], elbows: [[-1, -.7, -.2], [1, -.9, 0]], free: [0, 1], hands: [[-14, -3, 3, .1, -1, .2, 1, 0, .2], [-3, 13.4, 16.5, -.7, .16, .7, -.72, .1, -.7]], tool: [-11.16, 15.30, 10.66, -.216, -.08, 0] }),
    // His head goes back an inch; that is all.
    hit: like(HOLDS, { hips: [0, 51.2, -2], pelvis: [0, -.08, 0], chest: [-.05, -.04, 0], head: [-.22, .06, 0], feet: [[-6, -2, 0, -.16, 0], [6, 3.4, 0, .06, 0]], elbows: [[-1, -.9, -.35], [1, -.2, -.8]], free: [0, 1], hands: [[-14, -3, 3, .1, -1, .2, 1, 0, .2], [14, -10, 2, -.05, -1, .15, -1, 0, .1]], tool: [-17.98, 9.12, 18.44, -.049, -.197, 0] }),
    // Bolt upright, even so.
    runs: like(HOLDS, { hips: [0, 51.4, 0], pelvis: [0, -.08, 0], chest: [-.3, 0, 0], head: [0, 0, 0], feet: [[-6, -2, 0, -.16, 0], [6, 3.4, 0, .06, 0]], elbows: [[-1, -.5, -.7], [1, -.1, -1]], free: [0, 1], hands: [[-14, -3, 3, .1, -1, .2, 1, 0, .2], [12, 6, 9, -.1, .3, 1, -1, 0, 0]], tool: [-14.31, 7.36, 18.10, .29, -.1, 0] }),
    // One bar in the red hand, and it bends, slowly.
    caged: t => like(HOLDS, { hips: [0, 50, 1], pelvis: [0, .1, 0], chest: [.08, .15, 0], head: [.04, -.05, 0], feet: [[-6, -2, 0, -.16, 0], [6, 3.4, 0, .06, 0]], elbows: [[-1, -.5, -.2], [1, -.2, -.8]], free: [1, 1], tool: [14.86, -18.11, -2.67, .06, -.1, 0], hands: [[-10 + 2.4 * sin(t * .9), 17, 23, .1, .5, .9, .3, -.2, 1], [14.2, -11.5, 4, -.05, -1, .15, -1, 0, .1]] }),
    grips, before: 'braced', sleeps: { tool: [-16.01, 10.09, 20.71, -.315, -.291, 0] },
  }, ({ time, runs, hit, down }) => {
    const falls = kit.mood.flees > 0 ? runs : 0;
    net.rotation.set(.1 * sin(time * 1.3) - tool.rotation.x, .5 * sin(time * .8), .08 * sin(time * 1.1) + .3 * hit);
    // It hangs half as deep as he runs and behind the bars, and lies in a heap where he sleeps, or it would go through the floor.
    // With cards in it the page draws the net again over this one, to say which they are (signs.tsx `Net`), and it is no longer than that.
    him.hung['hang-net'] = min(1 - .5 * max(falls, down), 1 - .75 * kit.stands('sleeps', time), 1 - .26 * kit.wears('net_1', time));
    net.scale.setScalar(him.hung['hang-net']);
    cards.forEach((c, k) => { c.visible = kit.wears(stances[k]!, time) > .5 && max(falls, down) < .3; });
  });
};

// ---- Omega-1, Law's Left Hand -------------------------------------------------------------------------------------------

const PALE: Look = { cloth: cloth(0xb9bdc0, .07), dark: cloth(0x95999d), gear: hard(0x4a4f57, .15), web: cloth(0x2f333a), glove: cloth(0x24272c), boot: hard(0x1c1e22, .25), hood: cloth(0x2f333a) };
const UNDER: Look = { ...PALE, cloth: cloth(0x4a4f59), dark: cloth(0x3a3f48) };
/** Down on his right knee, the rifle at his left shoulder: he is the Left Hand. */
const SIGHTS: Pose = like(EASY, {
  hips: [0, 27.5, -3], pelvis: [.06, .25, 0], chest: [.14, .12, .02], head: [.1, -.36, .16], feet: [[-9, 14, 0, -.1, 0], [8.4, -17, 0, .35, 1.25]], knees: [[-.3, .6, 1], [.5, -.2, 1]],
  tool: [5.4, 16, 16, .1, -.36, 0], elbows: [[-.6, -1, .1], [1, -.5, -.4]], hands: [[-14, -3, 3, .1, -1, .2, 1, 0, .2], [12, 0, 8, -.1, -1, .2, -1, 0, .2]],
});
/** Law's Left Hand: a lean man of fifty in a long pale coat, a long rifle, a white glove at its trigger, and a red beam to the cards you keep. */
const leftHand: Build = kit => {
  const him = man(kit, .86), look = PALE, { chest, head, tool, pelvis } = him;
  legs(him, UNDER, { pads: false }); shirt(him, look, { pads: false, loose: 1.06, collar: false });
  const speaks = face(kit, head, { skin: SKINS.grey, lean: .8, jaw: .5, nose: .8, old: .9, beard: .2, brows: 0x8b8e90, stern: 1, wide: .97 });
  crop(head, 0xc4c8ca, { thick: .55, brow: .15, parted: 1.4 }); glasses(head, 0x8c7a4e, { size: 1.2 });
  kit.face(head);
  chest.shape(look.dark, loft([[22.6, 9, 6, -.4], [26.4, 6.2, 6, -1], [28.8, 5.8, 5.8, -1.2], [29, 5, 5, -1.2], [25, 4.6, 4.8, -.6]], { round: 30, steps: 4 }), 0, 0, 0);
  chest.shape(look.web, plate([[-3.4, 22.6], [3.4, 22.6], [5, 14], [4.4, 0], [-4.4, 0], [-5, 14]], 2, .5), 0, 0, 7.2);
  chest.shape(lit(0xf1f3f3, .3), plate([[-1.6, 24], [1.6, 24], [1.3, 21.6], [-1.3, 21.6]], .8, .2), 0, 0, 7.4);
  // The scales of the Ethics Committee, small, on his lapel.
  const pin = hard(0xd8c27a, .6, .2); rod(chest, pin, [6.4, 17, 8], [6.4, 20, 7.8], .22); rod(chest, pin, [4.8, 19.4, 8], [8, 19.4, 7.8], .2); for (const x of [4.8, 8]) chest.ball(pin, x, 18, 8, .75, .35, .4);
  pelvis.shape(look.web, loft([[4.2, 9.8, 7.2, -.1], [6.8, 9.6, 7.1, -.1]], { round: 28, steps: 1 }), 0, 0, 0); pelvis.shape(hard(0x9aa5ad, .5), block(3.4, 3, 1, .3), 0, 5.4, 7.2);
  const swings = skirt(kit, him, look.cloth, [[8, 10, 7.6], [2, 11.4, 9], [-8, 13, 11, .4], [-22, 14.6, 12.4, .4], [-36, 16, 13.6, .2]], .34, .3);
  // The rifle: as long as he is tall when he kneels.
  const steel = hard(0x2a2e35, .4, .05), wood = hard(0x6b4630, .12), glass = lit(0x9fd4ff, .5);
  tool.shape(wood, block(2.6, 5.4, 11, .7), 0, .6, -11); tool.shape(wood, block(2.3, 3, 26, .6), 0, 1.4, 9); tool.shape(steel, block(2.5, 3, 15, .5), 0, 4, 3);
  rod(tool, steel, [0, 4.2, 9], [0, 4.2, 44], .95, .75); rod(tool, steel, [0, 4.2, 43], [0, 4.2, 50], 1.5, 1.5); tool.shape(steel, block(1.7, 5.4, 2.4, .4).rotateX(-.35), 0, -1.6, -3.6);
  rod(tool, steel, [0, 8.6, -5], [0, 8.6, 13], 1.25); rod(tool, steel, [0, 8.6, 11], [0, 8.6, 16], 1.3, 2.1); rod(tool, steel, [0, 8.6, -8], [0, 8.6, -4], 1.8, 1.4); tool.shape(glass, new THREE.CylinderGeometry(1.8, 1.8, .4, 18).rotateX(BACK), 0, 8.6, 16);
  for (const z of [-1, 7]) tool.shape(steel, block(1.4, 4, 1.4, .3), 0, 6.6, z);
  tool.shape(steel, block(2, 2, 6, .4), 0, 1.4, 25); tool.shape(lit(0xff3326, 1.2), new THREE.CylinderGeometry(.75, .75, .5, 12).rotateX(BACK), 0, 1.4, 28.2);
  for (const side of sides) rod(tool, steel, [side * .6, 1.2, 24], [side * 1, .6, 38], .4);
  // The beam runs from under the barrel to his hand of cards, while there is one in it to shoot at.
  const beam = kit.joint(tool, 0, 1.4, 28), red = lit(0xff3a2c, 1.3);
  rod(beam, red, [0, 0, 0], [0, 0, 100], .34, .34, 6);
  const flash = kit.joint(tool, 0, 4.2, 50); for (let k = 0; k < 7; k++) flash.shape(lit(0xffe6a0, 1.4), new THREE.ConeGeometry(1.5, 11 - k % 3 * 3, 6).translate(0, 4.6, 0).rotateX(BACK - .5 * (k ? 1 : 0)).rotateZ(k * 1.05), 0, 0, 0);
  fist(him.hands[0], -1, look.glove, null); fist(him.hands[1], 1, lit(0xf7f8f8, .3), null);
  const grips: readonly [Hold, Hold] = [[-.4, 0, 14, -.1, .94, .3, 1, .3, 0], [0, -1.6, -3.8, 0, 0, 1, -1, 0, 0]];
  drill(kit, him, {
    easy: SIGHTS, calm: .25,
    ready: like(SIGHTS, { tool: [5.4, 17.4, 15.6, .04, -.36, 0], head: [.13, -.36, .2], hips: [0, 27, -2] }),
    blow: like(SIGHTS, { chest: [-.04, .16, .04], tool: [5.8, 18, 11.6, -.16, -.36, 0], head: [.04, -.36, .1], hips: [0, 27.5, -4] }),
    hit: like(SIGHTS, { chest: [-.14, .2, .06], head: [.1, -.2, 0], hips: [-1, 28, -7], tool: [5, 19, 12, -.8, -.3, .1] }),
    runs: like(SIGHTS, { hips: [0, 46, 0], chest: [.5, 0, 0], head: [-.3, 0, 0], tool: [2, 8, 12, -.4, 1.1, .3], elbows: [[-1, -.5, -.5], [1, -.5, -.5]] }),
    // Looks every bar over through the scope, then puts his boot to the lowest hinge.
    caged: t => { const k = (t % 5) / 5, kicks = k < .8 ? 0 : sin((k - .8) / .2 * PI) ** 2; return like(SIGHTS, { hips: [0, 27.5 + 2 * kicks, -3 - 4 * kicks], tool: [5.4, 15.4, 16, .06 + .14 * sin(t * .9), -.36 + .3 * sin(t * .55) * (1 - kicks), 0], head: [.1, -.36 + .2 * sin(t * .55), .16], feet: [[-9, 14 + 13 * kicks, 7 * kicks, -.1, -.5 * kicks], SIGHTS.feet[1]] }); },
    grips, before: 'braced',
  }, ({ time, attack, fright, runs }) => {
    speaks(max(.001, .4 * fright), time); swings();
    const on = max(kit.stands('snaps', time), kit.wears('snaps', time) * min(1, max(0, attack)));
    beam.visible = on > .02 && runs < .1; beam.scale.set(1, 1, beam.visible ? 2.6 * on : 1e-4);
    flash.visible = attack > .6 && sin(time * 90) > -.3; flash.scale.setScalar(flash.visible ? 1 : 1e-4); flash.rotation.z = time * 40;
  });
};

// ---- Eta-11, Savage Beasts ----------------------------------------------------------------------------------------------

const DISHED: Pose = like(EASY, {
  hips: [0, 49.6, -1], pelvis: [0, -.1, 0], chest: [-.06, 0, 0], head: [.04, .1, 0], feet: [[-9.4, 5, 0, -.35, 0], [9.4, -4, 0, .5, 0]],
  tool: [0, 10, 14, 0, -.1, 0], elbows: [[-1, -.35, -.5], [1, -.35, -.5]],
});
/** Sound Man: short and square, ear defenders as big as fists, and a loudspeaker dish a metre across. */
const soundMan: Build = kit => {
  const him = man(kit, .55), look = FOX, { head, tool, chest } = him;
  legs(him, look, { loose: 1.08 }); shirt(him, look, { broad: 1.12 }); carrier(him, look, { pouches: false, radio: false });
  hood(head, look.hood); helmet(head, look, { set: false }); kit.face(head);
  // His eyes, all that is seen of him, and what keeps the noise out of his ears.
  const seen = kit.joint(head), shut = kit.joint(head);
  head.shape(SKINS.warm, block(7, 2.2, 1.2, .3, 5.4), 0, 7, 4.9);
  for (const side of sides) { seen.ball(lit(0xf4f1e8, .2), side * 1.7, 7.1, 5.6, .8, .5, .4); seen.ball(hard(0x1a1715), side * 1.7, 7.1, 5.95, .4, .42, .2); shut.ball(SKINS.warm, side * 1.7, 7.1, 5.6, .9, .55, .45); }
  kit.lids(seen, shut);
  const steel = hard(0xaab4bb, .6, .08), foam = cloth(0x16181c, 0), amber = hard(0xe09a2a, .15, .2);
  for (const side of sides) { head.shape(foam, new THREE.CylinderGeometry(4.2, 4.2, 1.8, 22).rotateZ(BACK), side * 5.2, 6.4, -.6); head.shape(steel, new THREE.CylinderGeometry(4.6, 4.4, 2.6, 22).rotateZ(-side * BACK), side * 7.2, 6.4, -.6); head.shape(amber, new THREE.CylinderGeometry(2.6, 3.6, .8, 22).rotateZ(-side * BACK), side * 8.8, 6.4, -.6); }
  strap(head, steel, [[-7.6, 8, -.6], [-6.8, 14, -.6], [0, 17.4, -.6], [6.8, 14, -.6], [7.6, 8, -.6]], 2, .7, [0, 6, 0]);
  chest.shape(look.gear, loft([[24.6, 5.2, 5.4, -.2], [26.4, 5, 5.2, -.2]], { round: 24, steps: 1 }), 0, 0, 0); for (const side of sides) chest.shape(steel, new THREE.CylinderGeometry(1.4, 1.4, 1.4, 14).rotateX(BACK), side * 2, 25.4, 5.2);
  // The dish: a rim, a cone, and rings that are lit as far out as your noise was loud.
  const dark = hard(0x262a31, .3), cone = hard(0x3a404a, .1);
  const bowl = [[2, -5.5], [8, -5], [17, -1.4], [21, 1.6], [22, 1.6], [22, .2], [18, -3], [9, -6.8], [2, -7.4]].map(([r, z]) => new THREE.Vector2(r, z));
  tool.shape(dark, new THREE.LatheGeometry(bowl, 46).rotateX(BACK), 0, 0, 0);
  tool.shape(steel, new THREE.TorusGeometry(21.6, .9, 9, 52), 0, 0, 1.4);
  const rings = [5, 8.6, 12.2, 15.8, 19.2].map((r, k) => { const at = -5 + (r / 21) ** 2 * 6.2, ring = kit.joint(tool, 0, 0, at); ring.shape(lit(0xffa92e, 1.05), new THREE.TorusGeometry(r, .62, 7, 46), 0, 0, 0); const off = kit.joint(tool, 0, 0, at - .15); off.shape(cone, new THREE.TorusGeometry(r, .6, 7, 46), 0, 0, 0); void k; return ring; });
  tool.shape(hard(0x14161a, .5), new THREE.SphereGeometry(3.6, 24, 14).scale(1, 1, .55), 0, 0, -4); 
  const waves = [0, 1, 2].map(k => { const wave = kit.joint(tool, 0, 0, 2); wave.shape(lit(0xffc266, 1), new THREE.TorusGeometry(20, .5, 6, 48), 0, 0, 0); void k; return wave; });
  for (const side of sides) { tool.cord(dark, 1.2, [side * 21.4, 5, -.6], [side * 24, 3, -4], [side * 24, -3, -4], [side * 21.4, -5, -.6]); strap(chest, look.web, [[side * 7, 5, 8.6], [side * 7.6, 16, 8.6], [side * 7.6, 23, 4], [side * 6.6, 22, -6]], 2.4, .7, [0, 12, 0]); }
  sides.forEach((side, k) => fist(him.hands[k]!, side, look.glove, look.gear));
  const grips: readonly [Hold, Hold] = [[-24, 0, -4, .5, .3, .8, 1, 0, -.4], [24, 0, -4, -.5, .3, .8, -1, 0, -.4]];
  drill(kit, him, {
    easy: DISHED,
    ready: like(DISHED, { hips: [0, 47.6, -4], pelvis: [-.02, -.2, 0], chest: [-.14, -.2, 0], head: [.14, .4, 0], tool: [0, 15, 13, -.05, .1, 0] }),
    blow: like(DISHED, { hips: [0, 48, 3], chest: [.12, 0, 0], head: [-.04, 0, 0], tool: [0, 12, 20, .02, -.1, 0], feet: [[-9.4, 10, 0, -.2, 0], [9.4, -9, 0, .5, .4]] }),
    hit: like(DISHED, { hips: [0, 48, -7], chest: [-.2, .1, -.04], head: [.3, .1, .12], feet: [[-9.4, 3, 1, -.3, -.12], [9.4, -12, 0, .6, 0]], tool: [1, 13, 12, -.3, .1, .1], free: [0, .9], hands: [DISHED.hands[0], [9.6, 32, 1, -.4, .8, 0, -1, 0, 0]] }),
    // On his back, booming at every step.
    runs: like(DISHED, { chest: [.4, 0, 0], head: [-.3, 0, 0], tool: [0, 11, -13, -.15, PI, 0], free: [1, 1], hands: [[-9, 14, 10, .4, .5, .8, .6, -.6, 0], [9, 14, 10, -.4, .5, .8, -.6, -.6, 0]] }),
    caged: t => { const beat = max(0, sin(t * 5.2)) ** 3; return like(DISHED, { hips: [0, 46, 4], pelvis: [.05, 0, 0], chest: [.12, 0, 0], head: [.12, .1, 0], feet: [[-9.4, 9, 0, -.2, 0], [9.4, -12, 0, .5, .3]], tool: [0, 11, 17 + .9 * beat, 0, 0, 0] }); },
    grips, before: 'braced',
  }, ({ time, attack, down, runs }) => {
    const loud = max(kit.wears('loud_1', time), 2 * kit.wears('loud_2', time), 3 * kit.wears('loud_3', time), 4 * kit.wears('loud_4', time), 5 * kit.wears('loud_5', time), 5 * max(0, attack), 4 * down, 3 * runs);
    rings.forEach((ring, k) => { ring.visible = loud > k + .4; ring.scale.setScalar(1 + .015 * sin(time * 30 + k) * min(1, loud)); });
    const out = max(max(0, attack), down * max(0, sin(time * 5.2)));
    waves.forEach((wave, k) => { const u = (time * 1.6 + k / 3) % 1; if (!shown(wave, out > .15)) return; wave.position.z = 3 + 30 * u; wave.scale.set(1 + .35 * u, 1 + .35 * u, max(.05, 1 - u)); });
  });
};

// ---- Epsilon-7, Forget Me Nots ------------------------------------------------------------------------------------------

const PLAIN: Look = { cloth: cloth(0x75806f), dark: cloth(0x5a6456), gear: hard(0x4c5449, .06), web: cloth(0x3d443b), glove: cloth(0xc3b596, .06), boot: hard(0x3b352c, .08), hood: cloth(0x4c5449) };
/** Reads his orders off his glove as if for the first time. */
const ORDERS: Pose = like(EASY, {
  hips: [0, 50.8, 0], pelvis: [0, -.1, 0], chest: [.08, .1, 0], head: [.2, .28, 0], feet: [[-6.6, -4, 0, -.35, 0], [6.6, 4, 0, .2, 0]], free: [1, 1],
  hands: [[-14.4, -9, 4, .1, -1, .2, 1, 0, .2], [3.4, 15.6, 18, -.5, .75, .1, .1, .25, -1]], elbows: [[-1, -.3, -.8], [1, -.9, 0]],
});
const forgetMeNot: Build = kit => {
  const him = man(kit, .5), look = PLAIN, { chest, head, pelvis } = him;
  legs(him, look, { pads: false }); shirt(him, look, { pads: false, broad: .92 });
  const speaks = face(kit, head, { skin: SKINS.pale, lean: .3, jaw: .4, nose: .3, brows: 0x6b5a48, stern: .1 });
  crop(head, 0x8b7a62, { thick: .4 }); kit.face(head);
  // The harness that carries the bottle, and nothing on it but a small blue flower.
  for (const side of sides) strap(chest, look.web, [[side * 5, 2, 7], [side * 6, 14, 8.2], [side * 6.4, 23, 4.6], [side * 6, 23, -3], [side * 5, 14, -8]], 2.6, .8, [0, 12, 0]);
  chest.shape(look.web, loft([[8.6, 10, 7.4, 0, 2.3], [10.6, 10.4, 7.6, 0, 2.3]], { round: 28, steps: 1 }), 0, 0, 0);
  pelvis.shape(look.web, loft([[3.6, 9.6, 6.9, -.1], [6.2, 9.4, 6.8, -.1]], { round: 28, steps: 1 }), 0, 0, 0); for (const side of sides) pelvis.shape(look.gear, block(3, 5, 4.6, .6), side * 9.6, 3, 1.4);
  const petal = lit(0x5fb4ff, .7), at: Point = [1.6, -4, 4.4];
  him.arms[1].shape(look.dark, new THREE.CylinderGeometry(2.7, 2.7, .5, 20).rotateX(BACK).rotateY(.35), ...at);
  for (let k = 0; k < 5; k++) him.arms[1].shape(petal, new THREE.SphereGeometry(.95, 10, 8).scale(1, 1, .4).translate(1.2 * cos(k * 1.257), 1.2 * sin(k * 1.257), .5).rotateY(.35), ...at);
  him.arms[1].shape(lit(0xffd84a, .8), new THREE.SphereGeometry(.6, 10, 8).translate(0, 0, .8).rotateY(.35), ...at);
  // The collar, with the needle in it, and the glass on his back: it never gets emptier.
  const steel = hard(0xb7c2c9, .65, .08), glass = lit(0xa9dcff, .55), milk = lit(0x7fc4f7, .95), dark = hard(0x2f3540, .3);
  chest.shape(steel, loft([[25.6, 5.6, 5.8, 0], [28.4, 5.4, 5.6, .1], [28.4, 4.7, 4.9, .1], [25.6, 4.8, 5, 0]], { round: 30, steps: 1 }), 0, 0, 0);
  chest.shape(dark, block(3.4, 3.4, 3, .5), 5.2, 27, 2.6); rod(chest, steel, [4.2, 27.4, 4.4], [2.6, 27.8, 5.6], .35, .12, 8); chest.shape(lit(0x7fd0ff, 1), block(1.2, 1.2, .5, .1), 6, 27.4, 4.2);
  const flask = [[0, -13], [7.4, -13], [8.4, -11.4], [8.4, 8], [6.6, 12], [3, 14.4], [3, 17], [0, 17]].map(([r, y]) => new THREE.Vector2(r, y));
  chest.shape(milk, new THREE.LatheGeometry(flask, 30), 1.6, 14, -16.4); chest.shape(glass, new THREE.LatheGeometry([[2.4, 14], [6.2, 12.4], [8.7, 8.2], [8.7, 5]].map(([r, y]) => new THREE.Vector2(r!, y!)), 30), 1.6, 14, -16.4);
  for (const y of [-12.4, -4, 6]) chest.shape(steel, new THREE.CylinderGeometry(8.8, 8.8, 1.5, 30), 1.6, 14 + y, -16.4);
  chest.shape(dark, new THREE.CylinderGeometry(3.4, 3.4, 3, 20), 1.6, 31.4, -16.4); chest.shape(dark, block(13, 20, 2.4, .6), 0, 13, -8.4);
  chest.cord(glass, .75, [1.6, 32.6, -16.4], [5, 37, -13], [9.4, 35, -5], [8.4, 29, .4], [5.6, 27.4, 2]);
  const drops = [0, 1, 2, 3].map(() => { const d = kit.joint(chest); d.ball(lit(0xffffff, 1), 0, 0, 0, .95, 1.2, .95); return d; }), pipe = new THREE.CatmullRomCurve3([[1.6, 32.6, -16.4], [5, 37, -13], [9.4, 35, -5], [8.4, 29, .4], [5.6, 27.4, 2]].map(p => new THREE.Vector3(...(p as Point))));
  sides.forEach((side, k) => open(him.hands[k]!, side, look.glove, .3));
  // What is written on his palm.
  for (let k = 0; k < 4; k++) him.hands[1].shape(cloth(0x1f3f8c), block(3.6 - .6 * (k % 2), .42, .16, .03), .1 * k, 1.6 - k * 1.2, 1.1);
  drill(kit, him, {
    easy: ORDERS,
    ready: like(ORDERS, { hips: [0, 49, -2], pelvis: [0, -.35, 0], chest: [.06, -.3, 0], head: [.02, .6, 0], hands: [[-13, 16, 5, .1, .5, .8, .8, 0, .2], [8, 18, 15, -.4, .7, .5, -.6, 0, .6]], elbows: [[-1, -.4, -.5], [1, -.6, 0]] }),
    blow: like(ORDERS, { hips: [0, 48, 6], pelvis: [.08, .2, 0], chest: [.28, .25, 0], head: [-.1, -.3, 0], feet: [[-6.6, -9, 0, -.2, .5], [6.6, 11, 0, .1, 0]], hands: [[-9, 19, 26, .1, .1, 1, .5, -.8, 0], [12, 8, 6, -.2, .3, 1, -1, 0, 0]], elbows: [[-1, -.4, -.3], [1, -.4, -.7]] }),
    hit: like(ORDERS, { hips: [-1, 49.4, -6], chest: [-.1, 0, -.04], head: [-.1, .2, .06], feet: [[-7, -11, 0, -.4, 0], [6.6, 3, 0, .2, 0]], hands: [[-14, 8, 12, .2, .6, .6, .4, .2, 1], [13, 12, 13, -.2, .7, .5, -.3, .2, 1]] }),
    // Reaches for the collar, too late.
    runs: like(ORDERS, { chest: [.3, 0, 0], head: [-.1, 0, 0], hands: [[-9, 8, 10, .3, .4, 1, 1, 0, 0], [7.4, 26, 9, -.3, .6, -.4, -.4, 0, -1]], elbows: [[-1, -.2, -.9], [1, .1, .3]] }),
    // Tries the bars one by one, loses count and starts again.
    caged: t => { const u = t % 4.2, k = min(3, Math.floor(u / .8)), lost = u > 3.3; return like(ORDERS, lost ? { hips: [0, 50, 0], head: [.1, .1 + .2 * sin(t * 6), 0] } : { hips: [0, 50, 2], chest: [.1, 0, 0], head: [.05, -.35 + .22 * k, 0], hands: [[-13 + 6.4 * k, 18, 22 + 1.2 * sin(u * 8), .1, .4, 1, .1, -.3, 1], ORDERS.hands[1]], elbows: [[-1, -.5, -.2], [1, -.9, 0]] }); },
    before: 'braced',
  }, ({ time, fright, hit }) => { speaks(max(.001, fright, .5 * hit), time); drops.forEach((d, k) => { pipe.getPoint((time * .35 + k / 4) % 1, d.position); }); });
};

// ---- Beta-7, Maz Hatters ------------------------------------------------------------------------------------------------

const SEALED: Look = { cloth: hard(0xe3bd1f, .04, .1), dark: hard(0xb08f12, .04, .06), gear: hard(0x30343c, .2), web: hard(0x9aa3a8, .3), glove: hard(0x2c3138, .12), boot: hard(0x24272d, .15), hood: cloth(0x30343c) };
const HEAVY: Pose = like(EASY, {
  hips: [0, 49, 0], pelvis: [.02, -.1, 0], chest: [.06, 0, 0], head: [0, 0, 0], feet: [[-10, -2, 0, -.35, 0], [10, 3, 0, .3, 0]], free: [1, 1],
  hands: [[-19, 0, 8, .1, -.9, .4, 1, 0, 0], [19, 0, 8, -.1, -.9, .4, -1, 0, 0]], elbows: [[-1, -.1, -.6], [1, -.1, -.6]],
});
/** Four of them in Lab Four are four people: who looks out of the glass, and how he stands while he waits. */
const HATTERS: readonly { readonly looks: Looks; readonly hair: number; readonly easy: Pose }[] = [
  { looks: { skin: SKINS.warm, lean: .5, jaw: .4, old: .8, beard: .7, brows: 0x3c2d22, nose: .5 }, hair: 0x4b3a2b, easy: HEAVY },
  // His hands on the straps of what is on his back.
  { looks: { skin: SKINS.dark, lean: .3, jaw: .7, brows: 0x14100d, nose: .4 }, hair: 0x14100d, easy: like(HEAVY, { hips: [-2, 49, -1], pelvis: [.02, .2, 0], chest: [0, .12, .04], head: [.05, -.35, 0], hands: [[-9, 27, 12, .3, .5, -.4, -.3, 0, 1], [9, 27, 12, -.3, .5, -.4, .3, 0, 1]], elbows: [[-1, -.4, .1], [1, -.4, .1]] }) },
  // Reads what the box on his chest says.
  { looks: { skin: SKINS.pale, lean: .8, jaw: .2, old: .3, brows: 0x9a5a2c, nose: .8 }, hair: 0xa35a28, easy: like(HEAVY, { chest: [.12, -.1, -.03], head: [.32, .05, 0], hands: [[-7, 14, 15, .5, .5, .5, .1, -.6, .8], [19, 1, 7, -.1, -.9, .4, -1, 0, 0]], elbows: [[-1, -.4, .2], [1, -.1, -.6]] }) },
  // Looks behind him.
  { looks: { skin: SKINS.brown, lean: .4, jaw: .5, old: .9, beard: 1, brows: 0xb9b5ac, nose: .6 }, hair: 0xb9b5ac, easy: like(HEAVY, { hips: [2, 49, 0], pelvis: [.02, .15, 0], chest: [.04, .3, .04], head: [0, .75, 0], hands: [[-20, 2, 6, .1, -.9, .4, 1, 0, 0], [15, 3, 13, -.3, -.6, .6, -.8, .3, 0]] }) },
];
const hatter: Build = kit => {
  const { looks, hair, easy } = HATTERS[kit.who]!;
  const him = man(kit, .45), look = SEALED, { chest, head, pelvis } = him;
  legs(him, look, { pads: false, loose: 1.42 }); shirt(him, look, { pads: false, broad: 1.1, loose: 1.3, collar: false });
  // Taped at the wrist and the ankle, sealed down the front, two hoses over the shoulders to what is on his back.
  const tape = look.web, seam = look.dark;
  sides.forEach((side, k) => {
    him.fores[k]!.shape(tape, loft([[-10.4, 4, 4.2], [-13.4, 3.5, 3.7]], { round: 18, steps: 1 }), 0, 0, 0); him.shins[k]!.shape(tape, loft([[-13, 7, 7.2, -.2], [-16, 6.2, 6.4]], { round: 20, steps: 1 }), 0, 0, 0);
    open(him.hands[k]!, side, look.glove, .35);
    chest.cord(hard(0x2b3037, .15), 1.7, [side * 5, 27, -9], [side * 9, 33, -5], [side * 10, 31, 4], [side * 8, 22, 9.6], [side * 6.4, 14, 10.6]);
    for (let j = 0; j < 9; j++) { const u = j / 8; chest.ball(hard(0x3d434c, .15), side * (6.4 + 3.4 * sin(u * PI)), 14 + 18 * u, 10.6 - 6 * u ** 2, 2, .5, 2); }
  });
  chest.shape(seam, block(1.6, 26, .8, .2), 0, 10, 10); pelvis.shape(seam, loft([[3, 13, 9.4, 0], [6, 12.6, 9.2, 0]], { round: 30, steps: 1 }), 0, 0, 0);
  chest.shape(look.gear, block(6.6, 4.6, 1.8, .5), 0, 14.4, 10.4); chest.shape(lit(0x7dffb0, .8), block(3.4, 1.4, .5, .1), 0, 15, 11.4);
  chest.shape(tape, new THREE.CylinderGeometry(4.6, 4.6, 22, 22), -4.8, 13, -13); chest.shape(tape, new THREE.CylinderGeometry(4.6, 4.6, 22, 22), 4.8, 13, -13); for (const x of [-4.8, 4.8]) chest.shape(hard(0xd5542b, .2, .1), new THREE.SphereGeometry(4.6, 20, 10), x, 24, -13);
  // The helmet: a drum with a round front of glass, lit from inside, and in it the face of a tired man.
  const drum = hard(0xaab2b6, .45, .07), rim = hard(0x59616a, .4);
  chest.shape(rim, loft([[24, 11.6, 10.4, .6], [27, 11, 10.4, .8]], { round: 34, steps: 2 }), 0, 0, 0);
  head.shape(drum, loft([[-1, 10, 9.6, .6], [2, 10.6, 10, .7], [15, 10.6, 10, .7], [18, 9.6, 9, .6], [19.4, 6, 5.6, .5]], { round: 40, steps: 3 }), 0, 0, 0);
  for (let k = 0; k < 14; k++) head.ball(rim, 10.8 * cos(k * .449), 1, .7 + 10.1 * sin(k * .449), .6);
  head.shape(lit(0x7a5a30, .7), new THREE.CylinderGeometry(8.4, 8.4, .5, 40).rotateX(BACK), 0, 8, 10.7);
  head.shape(rim, new THREE.TorusGeometry(8.6, 1.3, 9, 44).scale(1, 1, 1.9), 0, 8, 11.6);
  for (let k = 0; k < 8; k++) head.ball(drum, 8.6 * cos(k * PI / 4 + .4), 8 + 8.6 * sin(k * PI / 4 + .4), 13.8, .55);
  const inside = kit.joint(head, 0, 1.7, 10.4); inside.scale.set(.88, .88, .5);
  const speaks = face(kit, inside, { ...looks, stern: -1.2 });
  crop(inside, hair, { thick: .3, brow: .2 });
  const fog = kit.joint(head, 0, 7, 13.8); fog.shape(lit(0xdfe9ea, .3), new THREE.SphereGeometry(4.4, 22, 10).scale(1, .8, .08), 0, 0, 0);
  kit.face(head);
  const TWO: Hold = [-15, 31, 13, .02, 1, .05, .1, 0, 1];
  // Two fingers up: the rest of that hand folded down.
  const two = kit.joint(him.hands[0]); for (const x of [-1.9, .7]) two.cord(look.glove, 1.05, [x * .7, 1, .2], [x, 5, 0], [x * 1.25, 9.4, 0]); two.ball(look.glove, 1.6, 2, 1.6, 2, 1.6, 1.4);
  drill(kit, him, {
    easy, calm: .7,
    ready: like(HEAVY, { hips: [0, 47.6, -3], pelvis: [0, -.3, 0], chest: [-.04, -.25, 0], head: [.02, .5, 0], hands: [[-17, 22, 6, .1, .8, .4, .3, 0, 1], [14, 18, 15, -.2, .7, .6, -.4, 0, 1]], elbows: [[-1, -.1, -.4], [1, -.3, -.2]] }),
    blow: like(HEAVY, { hips: [0, 47, 6], pelvis: [.08, .1, 0], chest: [.3, .1, 0], head: [-.1, -.1, 0], feet: [[-10, -10, 0, -.2, .4], [10, 11, 0, .15, 0]], hands: [[-9, 15, 27, .1, .1, 1, .3, -1, 0], [10, 15, 26, -.1, .1, 1, -.3, -1, 0]], elbows: [[-1, 0, -.3], [1, 0, -.3]] }),
    hit: like(HEAVY, { hips: [-1, 48, -5], chest: [-.14, 0, -.06], head: [.05, .1, .05], feet: [[-10, -9, 0, -.4, 0], [10, 3, 1, .3, -.1]], hands: [[-17, 16, 12, .3, .7, .4, .1, .1, 1], [4, 32, 17, -.7, .5, 0, 0, 0, -1]], elbows: [[-1, 0, -.2], [1, -.1, .2]] }),
    runs: like(HEAVY, { chest: [.14, 0, .06], head: [0, 0, 0], hands: [[-20, 8, 6, 0, .2, 1, 1, 0, 0], [20, 8, 6, 0, .2, 1, -1, 0, 0]] }),
    // Checks the next man's seals, then puts his back to the bars.
    caged: t => { const k = min(1, max(0, 2 * sin(t * .6))), push = max(0, sin(t * 2.6)); return like(HEAVY, { hips: [0, 46.5 - 1.4 * push * (1 - k), 4 + 2 * push * (1 - k)], pelvis: [.05, .5 * k, 0], chest: [.2, .3 * k, 0], head: [.05, .3 * k, 0], feet: [[-10, 8, 0, -.2, 0], [10, -9, 0, .4, .2]], hands: [[-10 + 4 * k, 18, 24, .1, .5, 1, .3, -.2, 1], [10 + 10 * k, 18, 24 - 8 * k, -.1, .5, 1, -.3, -.2, 1]] }); },
    before: 'braced',
    own: (p, now) => { const up = kit.stands('counts_two', now.time); return up > 0 ? like(p, { hands: [p.hands[0].map((v, k) => v + (TWO[k]! - v) * up) as unknown as Hold, p.hands[1]], elbows: [[-1, -.5, .2], p.elbows[1]] }) : p; },
  }, ({ time, fright, hit }) => {
    speaks(max(.001, fright, .55 * max(0, sin(time * 1.9))), time);
    const up = kit.stands('counts_two', time); two.visible = up > .4; two.scale.setScalar(1.15);
    // Struck, he has breathed all over the glass.
    fog.scale.setScalar(.6 + 1.1 * hit); fog.visible = hit > .25;
  });
};

/** The patch of the Fire Eaters, for the coat of whoever burns the cells open (act2.ts): a tongue of flame in a ring. */
export function flame(piece: Piece, at: Point, size: number, turn = 0): void {
  const put = (g: THREE.BufferGeometry, color: number, z: number) => { g.translate(0, 0, z * size).rotateY(turn); piece.shape(color, g, ...at); };
  put(new THREE.CylinderGeometry(size, size, .3 * size, 26).rotateX(BACK), cloth(0x14181e), 0);
  put(new THREE.TorusGeometry(size, .1 * size, 7, 28), lit(0xff8a3c, .5), .1);
  put(plate([[0, .82], [.22, .4], [.5, .2], [.42, -.34], [0, -.66], [-.42, -.34], [-.46, .06], [-.18, .3]].map(([x, y]) => [x! * size, y! * size] as [number, number]), .2 * size, .04 * size), lit(0xff8a3c, .8), .22);
  put(plate([[0, .2], [.2, -.1], [.14, -.4], [0, -.5], [-.16, -.36], [-.14, -.06]].map(([x, y]) => [x! * size, y! * size] as [number, number]), .2 * size, .04 * size), lit(0xfff0b0, 1), .3);
}

export const UNITS_TWO: Readonly<Record<string, Build>> = { a2_security: redHand, a2_clerk: leftHand, a2_typewriter: soundMan, a2_lab_rat: forgetMeNot, a2_specimen: hatter };
