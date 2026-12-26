import * as THREE from 'three';
import type { Build, Kit, Piece } from './kit.ts';
import { coat, sides } from './kit.ts';
import { KNEELS, drill, like } from './drill.ts';
import { claws, foot } from './bare.ts';
import { crop, face, glasses, SKINS, type Looks } from './face.ts';
import { block, cloth, folds, hanging, hard, letters, lit, loft, man, plate, rod, shown, strap, type Hold, type Man, type Pose, type Ring } from './man.ts';
import { EASY, legs, open, shirt, type Look } from './mtf.ts';
import { seenBeside } from './body/foes.ts';

// Whoever else is at the Site when the Mobile Task Forces come in (2026-12-24): prisoners in orange, a young doctor with
// his files, and Dr. Gears. They stand on the same bones as the soldiers (man.ts), in what they wear to work.
const { sin, cos, max, min, PI } = Math;

/** Cloth that hangs from his hips and goes with his legs: one half on each thigh, from `rings` below his belt. */
export function skirt(kit: Kit, him: Man, color: number, rings: readonly Ring[], gap: number, vent = .06): () => void {
  const halves = sides.map(side => {
    const half = kit.joint(him.pelvis, 0, 0, 0);
    const [from, to] = side > 0 ? [-PI / 2 + vent, PI / 2 - gap] : [PI / 2 + gap, PI * 1.5 - vent];
    half.shape(color, hanging(rings, [from, to], { round: 22, steps: 5, fold: (a, t) => .5 * t * sin(a * 7 + side) + folds(side + 20, .5, [.1, .2, 1])(a, t, 0) }), 0, 0, 0);
    return half;
  });
  const down = new THREE.Vector3(), back = new THREE.Quaternion();
  return () => halves.forEach((half, k) => {
    // Where that thigh points, as his hips see it: his coat lies on it, and falls straight where it goes back.
    down.set(0, -1, 0).applyQuaternion(him.thighs[k]!.quaternion).applyQuaternion(back.copy(him.pelvis.quaternion).invert());
    const ahead = Math.atan2(down.z, -down.y);
    // On his knee it slides off it to the side, and lies on the floor.
    const off = min(1, max(0, (ahead - .8) / .6));
    half.rotation.x = -(ahead > 0 ? min(.8, ahead) * (1 - .6 * off) : .55 * ahead);
    half.rotation.z = .5 * down.x + (k === 0 ? -.42 : .42) * off;
    half.scale.y = min(1, max(.3, (him.pelvis.position.y - 1) / -rings[rings.length - 1]![0]));
  });
}

/** A loose canvas shoe with no laces. */
function slipOn(foot: Piece, color: number): void {
  const sole = hard(0xb9b3a2, 0);
  foot.shape(sole, plate([[-2.4, -4], [-2.9, -1], [-2.7, 3], [-3.4, 7], [-2.7, 10], [-.4, 11], [2, 10.4], [3.3, 7.2], [2.7, 3], [2.9, -1], [2.4, -4]], 1, .2).rotateX(PI / 2), 0, -4.8, 0);
  foot.shape(color, loft([[-4, 1.5, 1.2, 2.2, 2.6], [-3.2, 2.5, 2.4, 1.8, 2.6], [0, 2.6, 2.4, 1.8, 2.6], [4, 2.8, 1.9, 2.2, 2.6], [8, 3, 1.5, 2.7, 2.6], [10.2, 2.2, 1.1, 3.1, 2.4], [10.9, .9, .6, 3.4]], { round: 20, steps: 4 }).rotateX(PI / 2), 0, 0, 0);
}

// ---- the prisoners -----------------------------------------------------------------------------------------------------

const ORANGE: Look = { cloth: cloth(0xe06a1c, .1), dark: cloth(0xb0500f, .06), gear: hard(0x30343c), web: cloth(0xb0500f), glove: SKINS.pale, boot: cloth(0xa9a596), hood: cloth(0x30343c) };
const SMALL: Partial<Pose> = { free: [1, 1] };
/** As he was painted: his feet wide apart, a hand out before him, and all of his number to be seen. His file rests so (body/foes.ts). */
export const LOOSE: Pose = like(EASY, {
  ...SMALL, hips: [.58, 54.1, 1.1], pelvis: [0, .26, 0], chest: [.35, -.08, -.01], head: [.02, .55, 0],
  feet: [[-14.7, 4.1, 0, -.34, 0], [14.7, -4.1, 0, .33, 0]],
  hands: [[-19.1, 6.1, 18.5, -.4, .22, .89, .46, -.61, .64], [28.9, -8.5, 5.5, .51, -.8, .32, -.84, -.49, -.24]],
  elbows: [[-.22, -.71, -.67], [.83, .53, .16]],
});
/** Three of them, one after another: what each is like, and his number. */
const PRISONERS: readonly { readonly number: string; readonly looks: Looks; readonly hair?: number }[] = [
  { number: 'D-4417', looks: { skin: SKINS.pale, lean: .8, shaved: 1, beard: .8, nose: .8, brows: 0x3a2a1e } },
  { number: 'D-8260', looks: { skin: SKINS.dark, lean: .4, jaw: .8, shaved: 1, wide: 1.05, nose: .4, brows: 0x15100d } },
  { number: 'D-1093', looks: { skin: SKINS.warm, lean: 1, jaw: .3, shaved: .9, old: 1, broken: .8, beard: 1, brows: 0x7d776e } },
];
const SIT: Pose = like(LOOSE, {
  hips: [0, 8.5, -8], pelvis: [-.12, 0, 0], chest: [.34, 0, 0], head: [.3, 0, 0], feet: [[-9, 17, 0, -.25, 0], [9, 15, 0, .25, 0]], knees: [[-.5, .9, .5], [.5, .9, .5]],
  hands: [[-3.4, 40, -1, .9, .25, -.2, .1, -1, 0], [3.4, 40, -1, -.9, .25, -.2, -.1, -1, 0]], elbows: [[-1, .3, .7], [1, .3, .7]],
});

/** A D-class: an ordinary thin man in an orange jumpsuit a size too big, an open cuff on one wrist, his number across him. */
const prisoner: Build = kit => {
  const who = PRISONERS[kit.who]!, him = man(kit, .62), look = { ...ORANGE, glove: who.looks.skin };
  legs(him, look, { pads: false, loose: 1.02, shoes: slipOn });
  shirt(him, look, { pads: false, broad: .96, loose: 1.06, collar: false });
  const speaks = face(kit, him.head, who.looks);
  kit.face(him.head);
  // Buttoned to the neck; a belt sewn on; and the number, as large as it goes.
  him.chest.shape(look.dark, loft([[23.8, 6.4, 5.2, -.4], [25.6, 4.6, 4.7, -.5], [26.2, 4.2, 4.3, -.5]], { round: 24 }), 0, 0, 0);
  him.pelvis.shape(look.dark, loft([[4.4, 9.4, 6.9, -.1], [7, 9.2, 6.7, -.1]], { round: 28, steps: 1 }), 0, 0, 0);
  const black = cloth(0x17130f, 0), belly = (x: number, y: number): number => 7.7 * max(0, 1 - (x / (10.8 + (y - 11) * .12)) ** 2) ** .5;
  for (const [side, behind] of [[1, false], [-1, true]] as const) {
    const over = (x: number, y: number): number => side * (belly(x, y) + .5);
    letters(him.chest, black, who.number.slice(0, 2), [behind ? 4.6 : -4.6, 17.4, 0], 3.4, { skin: over, behind, wide: .8, thick: .9 });
    letters(him.chest, black, who.number.slice(2), [0, 11, 0], 7, { skin: over, behind, wide: .74, thick: .9 });
  }
  sides.forEach((side, k) => open(him.hands[k]!, side, who.looks.skin, .42));
  // The cuff, and the half of it that is open.
  const steel = hard(0xaeb9c2, .6, .08), cuff = him.fores[0];
  cuff.shape(steel, new THREE.TorusGeometry(2.9, .5, 7, 20).rotateX(PI / 2), 0, -12.6, 0);
  const hangs = kit.joint(cuff, -2.8, -12.8, 0);
  for (let k = 0; k < 3; k++) hangs.shape(steel, new THREE.TorusGeometry(.6, .17, 5, 10).rotateY(k % 2 * PI / 2), 0, -.7 - k * .95, 0);
  hangs.shape(steel, new THREE.TorusGeometry(2.6, .45, 7, 18, PI * 1.35), 0, -6, 0);
  drill(kit, him, {
    easy: LOOSE,
    // A fist back by his ear and the other out before him, his number still to be seen.
    ready: like(LOOSE, { hips: [2, 50.6, -3], pelvis: [.02, .06, 0], chest: [.2, -.16, -.06], head: [.02, .62, 0], hands: [[-22, 27, -1, .25, .95, .1, .3, -.2, 1], [8, 22, 21, -.25, .85, .5, -.6, .2, -.6]], elbows: [[-1, -.35, -.5], [.9, -.7, 0]] }),
    blow: like(LOOSE, { hips: [0, 47, 7], pelvis: [.1, .25, 0], chest: [.34, .3, .05], head: [-.1, -.4, 0], feet: [[-7.6, -9, 0, -.2, .5], [6.6, 12, 0, .1, 0]], hands: [[-12, 22, 27, -.3, .1, 1, .3, -1, 0], [13, 8, 2, -.2, .2, 1, -1, 0, 0]], elbows: [[-1, -.1, -.4], [1, -.3, -.6]] }),
    hit: like(LOOSE, { hips: [-1, 46, -6], pelvis: [-.08, -.2, 0], chest: [.35, 0, 0], head: [.35, 0, 0], feet: [[-8, -13, 0, -.4, 0], [6.6, 5, 0, .2, 0]], hands: [[-3, 38, 8, .85, .45, -.1, .1, -.6, -1], [4, 39, 7, -.85, .45, -.1, -.1, -.6, -1]], elbows: [[-1, .2, 1], [1, .2, 1]] }),
    runs: like(LOOSE, { chest: [.6, 0, 0], head: [-.35, .2, 0], hands: [[-7, 9, 20, .2, .1, 1, .2, -1, 0], [13, 6, 0, -.2, .3, .9, -1, 0, 0]], elbows: [[-1, -.3, -.5], [1, -.2, -1]] }),
    // Down on the floor with his hands on his head, as he was taught.
    caged: t => like(SIT, { head: [.3 + .02 * sin(t * 1.3), .35 * sin(t * .5), 0] }),
    before: 'braced',
  }, ({ fright, time, ready, attack, hit, down }) => { him.fists.fill((1 - max(hit, down)) * max(.15, 1.15 * ready, 1.2 * max(0, attack))); speaks(max(fright, .001), time); hangs.rotation.z = .25 * sin(time * 2.1) + fright; });
};

// ---- the staff ---------------------------------------------------------------------------------------------------------

const COATED: Look = { cloth: cloth(0xeef0ea, .1), dark: cloth(0xc9cec9, .06), gear: hard(0x30343c), web: cloth(0x3a3f4a), glove: SKINS.pale, boot: hard(0x3a2a1e, .1), hood: cloth(0x30343c) };
const SLACKS: Look = { ...COATED, cloth: cloth(0x4d5563), dark: cloth(0x3a404c) };

/** A low shoe. */
function shoe(foot: Piece, color: number): void {
  slipOn(foot, color);
  foot.shape(cloth(0x23262e), loft([[-3, 2.1, 2.6], [5, 2.4, 2.7]], { round: 16 }), 0, 0, 0);
}

const page = coat(0xf7f5ea, -.3, .16), ruled = cloth(0x8f9aa8), manila = cloth(0xd9b46a, .08);
/** One sheet of a file: a line of a heading and rows under it. */
function sheet(piece: Piece, wide: number, high: number): void {
  piece.shape(page, block(wide, high, .16, .02), 0, 0, 0);
  for (let k = 0; k < 6; k++) piece.shape(k === 1 ? cloth(0x1b1b1b, 0) : ruled, block(wide * (k === 1 ? .8 : .72 - .1 * (k % 3)), .3, .06, .01), -wide * .04 * (k % 3), high * (.36 - k * .13), .12);
}

export const HUGS: Pose = like(EASY, {
  free: [1, 1], pelvis: [.02, -.15, 0], chest: [.12, .05, 0], head: [.26, .1, 0], feet: [[-6, -3, 0, -.35, 0], [6, 4, 0, .3, 0]],
  tool: [0, 10.5, 12, -.32, 0, .03],
  hands: [[-3.5, 6, 14.6, .9, .1, .3, .1, .3, -1], [5, 12.5, 15.2, -.9, .2, .3, -.1, 0, -1]], elbows: [[-1, -.9, -.2], [1, -.9, -.2]],
});
/** The Researcher: a white coat to the knee, his shirt half out, a cracked glass, and an armful of case files. */
const researcher: Build = kit => {
  const him = man(kit, .58);
  legs(him, SLACKS, { pads: false, shoes: shoe });
  shirt(him, COATED, { pads: false, broad: .92, loose: 1.04, collar: false });
  const speaks = face(kit, him.head, { skin: SKINS.pale, lean: .5, jaw: .35, nose: .7, brows: 0x4a3322, stern: 0 });
  crop(him.head, 0x5a3d26, { thick: 1, parted: 1.6, brow: .8 }); glasses(him.head, 0x2c3440, { cracked: true });
  kit.face(him.head);
  const { chest, pelvis } = him;
  // Open over a blue shirt with one tail out, a tie pulled loose, the badge on its band.
  const blue = cloth(0x7f9fc4, .06), tie = cloth(0x8a2f36);
  chest.shape(blue, plate([[-3.4, 22.4], [3.4, 22.4], [2.4, 6], [2, -3], [-2, -3], [-2.4, 6]], 1, .2), 0, 0, 7.2);
  chest.shape(blue, loft([[23, 5, 4.6], [26, 4, 4.2]], { round: 20 }), 0, 0, -.2);
  chest.shape(tie, plate([[-.9, 21], [.9, 21], [1.5, 8], [.1, 5.4], [-1.3, 8]], .7, .15), .6, 0, 8.1);
  chest.shape(tie, block(2.2, 2.2, 1.2, .3), .3, 21, 7.4);
  for (const side of sides) {
    chest.shape(COATED.dark, plate([[side * 2.6, 23.6], [side * 6.4, 21.4], [side * 5.6, 15.6], [side * 3.4, 9.4]].sort(() => 0) as [number, number][], .9, .2), 0, 0, 7.5);
    chest.shape(COATED.dark, block(4, 4.4, .7, .15), side * 6.6, 5, 6.7);
  }
  chest.shape(blue, hanging([[2, 3.2, 1.6], [-6, 3.4, 1.8]], [.3, PI - .3], { round: 8 }), 1.6, -1, 6);
  strap(chest, cloth(0x2d5fa8, .2), [[-4, 23.6, 3], [-3.6, 18, 8.6], [-1.4, 11, 9.2], [1.6, 11, 9.2], [3.8, 18, 8.6], [4, 23.6, 3]], .8, .25, [0, 15, 0]);
  chest.shape(page, block(3.2, 4.2, .5, .1), 0, 8.4, 9.6);
  chest.shape(cloth(0xb23a2e, .1), block(3.2, .9, .54, .1), 0, 9.8, 9.6);
  pelvis.shape(hard(0x3a2a1e, .1), loft([[4.4, 9, 6.6, -.1], [6.4, 9, 6.6, -.1]], { round: 28, steps: 1 }), 0, 0, 0);
  const swings = skirt(kit, him, COATED.cloth, [[9, 9.4, 7], [3, 10.6, 8.2], [-6, 12.4, 10, .6], [-18, 13.2, 10.8, .6], [-29, 13.8, 11.4, .4]], .28);
  // His files: a stack of folders with pages out of it at every edge.
  const { tool } = him;
  for (let k = 0; k < 6; k++) {
    tool.shape(k % 2 ? manila : cloth(0xc49a54, .08), block(12.6 - k * .2, 16.4, .7, .1), (k % 3 - 1) * .5, (k % 2) * .6, k * .95 - 1.6, (k - 3) * .025);
    tool.shape(page, block(11.8, 16.8, .4, .05), (k % 2 - .5) * .9, .7, k * .95 - 1.15, (2 - k) * .03);
  }
  const top = kit.joint(tool, 0, .4, 4.4);
  sheet(top, 11.4, 15.4);
  // The pages that fly from him as he is struck, and as he breaks.
  const loose = [0, 1, 2, 3, 4].map(k => { const p = seenBeside(kit.joint(him.stage)); sheet(p, 7.4, 9.6); p.visible = false; return { p, k }; });
  sides.forEach((side, k) => open(him.hands[k]!, side, SKINS.pale, .5));
  const over: readonly [Hold, Hold] = [[-6, 41, 5, .5, .5, .5, .2, .9, -.2], [7, 41, 5, -.5, .5, .5, -.2, .9, -.2]];
  drill(kit, him, {
    easy: HUGS,
    ready: like(HUGS, { hips: [1, 49, -3], chest: [-.06, -.45, 0], head: [.05, .5, 0], tool: [-3, 12, 13, -.2, -.2, .1], hands: [[-10, 9, 14, .4, .3, .8, .6, 0, -.3], [4, 8, 19, -.6, .5, .5, -.4, 0, -1]] }),
    blow: like(HUGS, { hips: [0, 48, 5], pelvis: [.08, .3, 0], chest: [.34, .4, 0], head: [-.1, -.3, 0], feet: [[-6, -9, 0, -.2, .5], [6, 10, 0, .15, 0]], tool: [2, 13, 23, .3, 0, -.2], hands: [[-7, 14, 25, .1, .2, 1, .6, -.7, 0], [9, 13, 23, -.1, .2, 1, -.6, -.7, 0]], elbows: [[-1, -.4, -.4], [1, -.4, -.4]] }),
    hit: like(HUGS, { hips: [-1, 48, -6], chest: [-.2, -.15, -.05], head: [.1, .1, .1], feet: [[-7, -11, 0, -.4, 0], [6, 4, 0, .2, 0]], tool: [1, 13, 14, -.7, .1, .35] }),
    runs: like(HUGS, { chest: [.24, 0, 0], head: [.1, .1, 0], tool: [0, 40, 3.5, -1.5, 0, 0], hands: over, elbows: [[-1, .2, .2], [1, .2, .2]] }),
    // On his knees at the lock with a straightened paper clip.
    caged: t => like(HUGS, { ...KNEELS, chest: [.34, .1, 0], head: [.12, 0, .1 * sin(t * .7)], tool: [17, -31, 9, 1.24, .2, .5], hands: [[-3 + .5 * sin(t * 6), 17 + .4 * sin(t * 9), 21, .3, .2, 1, .6, -.6, 0], [4, 14, 19, -.4, .3, .9, -.7, 0, .3]], elbows: [[-1, -.8, -.2], [1, -.8, -.2]] }),
    before: 'braced',
  }, ({ time, hit, fright, runs, attack, down }) => {
    speaks(max(.001, fright), time);
    swings();
    top.rotation.set(-.25 * max(0, sin(time * .6)) ** 8, 0, 0);
    // Off to the one behind him where he backs into that one.
    const flung = max(hit, attack > 0 ? attack : 0, runs) * (1 - down), aside = 46 * min(1, max(0, kit.mood.across) / .3);
    for (const { p, k } of loose) {
      if (!shown(p, flung > .04)) continue;
      p.scale.setScalar(1);
      const far = flung * (1 + .2 * k), t = time * 9 + k * 2;
      p.position.set(-6 + k * 4 + aside * (.6 + .1 * k) + (attack > 0 ? 0 : 14 * far * (k % 2 ? 1 : .4)), 62 + 20 * far + 5 * sin(t * .5) - k * 3, 15 + (attack > 0 ? 26 : 6) * far);
      p.rotation.set(t * .7, t * .5 + k, k);
    }
  });
};

/** Dr. Gears: tall, bald, a grey suit, a face on which nothing has moved for years. He walks. Everybody else runs. */
const SUIT: Look = { cloth: cloth(0x8b929c), dark: cloth(0x6b727d), gear: hard(0x30343c), web: cloth(0x3a3f4a), glove: SKINS.grey, boot: hard(0x191b1f, .25), hood: cloth(0x30343c) };
const READS: Pose = like(EASY, {
  hips: [0, 51.2, 0], pelvis: [0, -.1, 0], chest: [.03, 0, 0], head: [.22, .05, 0], feet: [[-5, -2, 0, -.2, 0], [5, 2, 0, .2, 0]], free: [1, 0],
  tool: [6, 11, 15, -.9, .1, 0], hands: [[-14, -9, 3, .1, -1, .1, 1, 0, .1], [6, 9, 16, -.6, .2, .9, 0, 1, 0]], elbows: [[-.8, -.3, -.8], [1, -.9, -.2]],
});
const OPENED: readonly [null, Hold] = [null, [1, -4.6, -1.6, -.35, .9, 0, 0, 0, 1]];
const gears: Build = kit => {
  const him = man(kit, .55), look = SUIT;
  legs(him, { ...look, cloth: look.dark }, { pads: false, loose: .98, shoes: shoe });
  shirt(him, look, { pads: false, broad: .98, loose: 1.02, collar: false });
  const speaks = face(kit, him.head, { skin: SKINS.grey, lean: .7, jaw: .6, nose: .8, old: .9, stern: 1, brows: 0x6f6a62, wide: .98 });
  kit.face(him.head);
  const { chest, pelvis, tool } = him, shirted = cloth(0xf1f2ee, .1), black = cloth(0x15171b, 0);
  chest.shape(shirted, plate([[-2.8, 23], [2.8, 23], [.3, 9.6], [-.3, 9.6]], .8, .15), 0, 0, 7.4);
  chest.shape(shirted, loft([[23, 4.6, 4.4], [26.6, 3.7, 4]], { round: 22 }), 0, 0, -.3);
  chest.shape(black, plate([[-.7, 22], [.7, 22], [1.1, 12], [0, 10], [-1.1, 12]], .6, .12), 0, 0, 8);
  chest.shape(black, block(1.9, 1.9, 1, .3), 0, 22.6, 7.2);
  for (const side of sides) chest.shape(look.dark, plate(side > 0 ? [[.4, 8.4], [5.8, 17.4], [4.6, 18.4], [5.8, 20], [3, 23.8]] : [[-3, 23.8], [-5.8, 20], [-4.6, 18.4], [-5.8, 17.4], [-.4, 8.4]], .7, .15), 0, 0, 8);
  for (const up of [6, 1.4]) chest.ball(black, .4, up, 6.6 + up * .06, .55, .55, .3);
  // A Foundation badge: the ring with three arrows into it.
  const mark = lit(0xf4f7f8, .5);
  chest.shape(black, new THREE.CylinderGeometry(2, 2, .5, 24).rotateX(PI / 2), 6.6, 15.4, 8.1);
  chest.shape(mark, new THREE.TorusGeometry(1.35, .2, 6, 24), 6.6, 15.4, 8.4);
  for (let k = 0; k < 3; k++) { const a = PI / 2 + k * PI * 2 / 3; rod(chest, mark, [6.6 + 1.9 * cos(a), 15.4 + 1.9 * sin(a), 8.4], [6.6 + .5 * cos(a), 15.4 + .5 * sin(a), 8.4], .2); }
  void pelvis;
  const swings = skirt(kit, him, look.cloth, [[9.6, 9.2, 6.9], [3, 10.4, 8], [-5, 11.2, 9, .2], [-12, 11.6, 9.4, .2]], .1, .24);
  // The file, thick and grey, open in his left hand.
  const halves = sides.map(side => { const half = kit.joint(tool, 0, 0, 0); half.shape(cloth(0x565d68), block(10, 14.6, 1, .2), side * 5, 0, 0); half.shape(page, block(9.2, 13.8, 1.5, .1), side * 4.8, 0, .9); for (let k = 0; k < 7; k++) half.shape(k === 0 ? black : ruled, block(7 - k % 3, .4, .1, .02), side * 4.7, 5 - k * 1.5, 1.72); return half; });
  const leaf = kit.joint(tool, 0, 0, 1.9);
  leaf.shape(page, block(9.2, 13.6, .14, .02), 4.6, 0, 0);
  open(him.hands[0], -1, SKINS.grey, .12); open(him.hands[1], 1, SKINS.grey, .5);
  const flat: Hold = [-7, 18, 24, .05, 1, -.05, 0, 0, 1];
  drill(kit, him, {
    easy: READS,
    ready: like(READS, { head: [.02, .3, 0], hands: [flat, READS.hands[1]], elbows: [[-1, -.9, 0], [1, -.9, -.2]] }),
    blow: like(READS, { hips: [0, 50, 3], chest: [.2, .5, 0], head: [0, -.35, 0], feet: [[-5, -7, 0, -.2, .4], [5, 7, 0, .2, 0]], tool: [-3, 19, 22, -.4, -.5, -1.2], free: [1, 0] }),
    hit: like(READS, { head: [-.1, .2, 0], chest: [-.04, 0, 0], hips: [0, 51, -2] }),
    runs: like(READS, { chest: [.02, 0, 0], head: [.02, 0, 0] }),
    // Looks at his watch, and opens the file again.
    caged: t => { const looks = max(0, sin(t * .7)) ** 6; return like(READS, { head: [.24, .05 - .3 * looks, 0], hands: [looks > 0 ? [-3 * looks - 14 * (1 - looks), -4 + 17 * looks, 2 + 13 * looks, looks, -1 + looks, .1, 1 - looks, -looks, .1] : READS.hands[0], READS.hands[1]] }); },
    grips: OPENED, before: 'braced',
    // He never runs: his steps are a walk's.
    own: (p, now) => now.runs < .01 && now.attack === 0 && now.down === 0 && kit.wears('order', now.time) > 0 ? { ...p, hands: [p.hands[0].map((v, k) => v + (flat[k]! - v) * kit.wears('order', now.time)) as unknown as Hold, p.hands[1]], elbows: [[-1, -.9, 0], p.elbows[1]] } : now.runs > .01 ? like(p, { hips: [0, 50.4, 0], pelvis: [0, p.pelvis[1] * .4, 0], chest: [.03, 0, 0], feet: [[p.feet[0][0], p.feet[0][1] * .55, p.feet[0][2] * .3, 0, p.feet[0][4] * .4], [p.feet[1][0], p.feet[1][1] * .55, p.feet[1][2] * .3, 0, p.feet[1][4] * .4]] }) : p,
  }, ({ time, fright, runs, hit }) => {
    speaks(.12 * fright, time); swings();
    const shut = max(runs, hit * .0, fright > .3 ? 1 : 0), turns = (time * .22) % 1;
    halves.forEach((half, k) => { half.rotation.y = (k === 0 ? 1 : -1) * (.22 + 1.3 * shut); });
    leaf.rotation.y = -PI * min(1, max(0, (turns - .86) / .14)) * (1 - shut) - .22;
    leaf.visible = shut < .1;
  });
};

/** SCP-049-2: one of the office staff after SCP-049 has cured him (2026-12-24). His eyes are sewn shut, his scalp is sewn on again, one forearm is somebody else's, and he stands straighter than anybody stands. */
const DEAD = coat(0x8c9c98, -.25, .05), OTHERS = coat(0x7a5238, -.25, .05), THREAD = cloth(0x120e12, 0);
const OFFICE: Look = { cloth: cloth(0xd9d6c6, .08), dark: cloth(0xb7b3a2, .05), gear: hard(0x30343c), web: cloth(0x3a3f4a), glove: DEAD, boot: hard(0x191b1f, .2), hood: cloth(0x30343c) };
const STILL: Pose = like(EASY, {
  free: [1, 1], hips: [0, 51.4, 0], pelvis: [0, -.12, 0], chest: [-.03, 0, 0], head: [-.04, .05, .2], feet: [[-4.4, 0, 0, -.12, 0], [4.4, 0, 0, .12, 0]],
  hands: [[-13.4, -10, 1, .1, -1, .1, 1, 0, .1], [13.4, -10, 1, -.1, -1, .1, -1, 0, .1]], elbows: [[-1, -.1, -.8], [1, -.1, -.8]],
});
const LEVEL: readonly [Hold, Hold] = [[-7.5, 21, 31, 0, .1, 1, 0, 1, 0], [7.5, 21, 31, 0, .1, 1, 0, 1, 0]];
const cured: Build = kit => {
  const him = man(kit, .6), { chest, head, pelvis } = him;
  legs(him, { ...OFFICE, cloth: cloth(0x4a4654), dark: cloth(0x383542) }, { pads: false, loose: 1, shoes: (at, color) => (at === him.feet[0] ? shoe(at, color) : foot(at, 1, DEAD, coat(0x5a6664, -.2, .04))) });
  shirt(him, OFFICE, { pads: false, broad: .94, loose: 1.05, collar: false, torn: 0 });
  const speaks = face(kit, head, { skin: DEAD, lean: 1, jaw: .4, old: .8, nose: .6, brows: 0x4a4440, stern: 0 });
  crop(head, 0x3c3230, { thick: .5, parted: -1, brow: .3 }); kit.face(head);
  // A stitch: a thread across a seam. `sewn` lays them along a line of points.
  const sewn = (p: Piece, line: readonly (readonly [number, number, number])[], long: number, thick = .22): void => {
    p.cord(THREAD, thick, ...line.map(([x, y, z]) => [x, y, z] as [number, number, number]));
    for (let k = 0; k < line.length - 1; k++) for (const u of [.25, .75]) {
      const [a, b] = [line[k]!, line[k + 1]!], at = a.map((v, i) => v + (b[i]! - v) * u) as [number, number, number], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      p.cord(THREAD, thick, [at[0] - dy / l * long, at[1] + dx / l * long, at[2] + .12], [at[0], at[1], at[2] + .3], [at[0] + dy / l * long, at[1] - dx / l * long, at[2] + .12]);
    }
  };
  // Each lid down over its eye and sewn to the cheek; a seam round his brow where the top of his head was off.
  for (const side of sides) {
    head.ball(DEAD, side * 1.75, 7.15, 3.95, 1.5, 1.2, 1.05);
    sewn(head, [[side * .6, 6.7, 4.95], [side * 1.75, 6.4, 5.05], [side * 2.9, 6.75, 4.6]], .55, .19);
  }
  sewn(head, [-1.15, -.75, -.35, 0, .35, .75, 1.15].map((a) => [4.55 * sin(a), 10.2 + .25 * sin(a * 5), 5.3 * cos(a) - .1] as const), .75);
  // His collar open on the long seam down his chest.
  chest.shape(DEAD, plate([[-2.7, 6], [2.7, 6], [.3, -5], [-.3, -5]], .7, .15).rotateX(-.24), 0, 18, 6.9);
  sewn(chest, [[0, 23, 6.3], [.1, 20, 7.1], [0, 17, 7.8], [0, 13.4, 8.5]], .95);
  const tie = cloth(0x9b2b3c, .06);
  chest.shape(tie, loft([[23.2, 5.4, 5], [24.6, 4.8, 4.6]], { round: 20, steps: 1 }), 0, 0, 0);
  chest.shape(tie, plate([[-.7, 9], [.7, 9], [1.5, -6], [0, -8.6], [-1.5, -6]], .5, .1).rotateX(-.1), 3.2, 14, 7.9, .1);
  pelvis.shape(hard(0x1d1a18, .15), loft([[3.6, 9.3, 7.4, .1], [6, 9.3, 7.4, .1]], { round: 28, steps: 1 }), 0, 0, 0);
  // The near sleeve is torn off at the elbow: from the seam on that arm was somebody else's.
  const fore = him.fores[0]!, arm = OTHERS;
  fore.shape(arm, loft([[2.2, 2.2, 2.3], [0, 3.1, 3.2], [-4, 3.1, 3.2], [-9, 2.3, 2.5], [-13, 1.8, 2.1], [-14.4, 1.6, 1.9]], { round: 22, steps: 4 }), 0, 0, 0);
  sewn(fore, [-1.4, -.8, -.2, .4, 1].map((a) => [3.2 * sin(a), -1.6, 3.3 * cos(a)] as const), .8);
  sides.forEach((side, k) => claws(him.hands[k]!, side, k === 0 ? arm : DEAD, coat(0x4a5452, -.1, .04), 4.4, { thick: .7, bend: .2, tip: .5 }));
  drill(kit, him, {
    easy: STILL, calm: .12,
    // Both arms come up level, and nothing else of him moves.
    ready: like(STILL, { hands: LEVEL, elbows: [[-1, -.6, 0], [1, -.6, 0]] }),
    blow: like(STILL, { hips: [0, 50, 7], pelvis: [.1, 0, 0], chest: [.16, 0, 0], head: [-.1, 0, .25], feet: [[-5, -10, 0, -.1, .5], [5, 11, 0, .1, 0]], hands: [[-6, 20, 32, .3, .1, 1, .2, .6, 0], [6, 20, 32, -.3, .1, 1, -.2, .6, 0]], elbows: [[-1, -.6, 0], [1, -.6, 0]] }),
    hit: like(STILL, { hips: [-1, 50.4, -5], chest: [-.16, -.1, 0], head: [-.3, .1, .45], feet: [[-5, -7, 0, -.2, 0], [5, 3, 0, .2, 0]], hands: [[-16, -6, -2, .2, -1, .1, 1, 0, .1], [15, -8, 1, -.1, -1, .2, -1, 0, .1]] }),
    runs: like(STILL, { chest: [.12, 0, 0], head: [-.1, 0, .35], hands: LEVEL, elbows: [[-1, -.6, 0], [1, -.6, 0]] }),
    // Face to the bars, and quite still.
    caged: t => like(STILL, { hips: [0, 51, 3], chest: [.1, 0, 0], head: [.1, 0, .3 + .04 * sin(t * .9)], hands: [[-7, 15, 19, .2, .5, 1, .3, -.4, 0], [8, 17, 19, -.2, .5, 1, -.3, -.4, 0]], elbows: [[-1, -.7, -.2], [1, -.7, -.2]] }),
    before: 'braced', sleeps: { head: [.5, 0, .3] },
  }, ({ time, fright, hit }) => speaks(.5 * max(fright, hit), time));
};

export const STAFF_FIGURES: Readonly<Record<string, Build>> = { a2_patient: cured, hall_moth: prisoner, chair: researcher, office_chair: researcher, a2_head: gears };
