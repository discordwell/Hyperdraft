import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Pt } from '../materials.ts';
import { sculpt } from '../sculpt.ts';
import { ease, flesh, lerp, once, reach, skinned, type Figure } from './kit.ts';

/** The Inspector is a municipal safety officer whose head has become a packed nest of eyes. */
const TALL = 112;

// Standard hard-surface primitives still need the skin shader's sculpt AO attribute.
const ao = (geo: T.BufferGeometry): T.BufferGeometry => {
  geo.setAttribute('ao', new T.Float32BufferAttribute(new Float32Array(geo.getAttribute('position').count).fill(1), 1));
  return geo;
};

/** The soaked trunk and shirt under the vest, with a shader bend that makes it slump when empty. */
const trunk = once(() => sculpt({ k: 7, of: [
  { at: [0, 47, 0], r: [27, 42, 20] },
  { at: [0, 73, -1], r: [29, 19, 21] },
  { a: [-21, 76, 0], b: [21, 76, 0], ra: 8, rb: 8 },
] }, { cell: 2, shade: 10, carve: (x, y, z) => {
  const a = Math.atan2(x, z);
  return Math.sin(a * 7 + y * .08) * 1.2 + Math.sin(y * .43 + z * .18) * .55;
}, cut: (_x, y) => 2.5 - y }));
const trunkSkin = once(() => flesh({ dye: 0x65534f, deep: 0x21151b, wet: .74,
  bend: `
    float sag=smoothstep(.08,.92,dead);
    float wobble=sin(time*2.7+p.y*.17+p.z*.08)*(.45+1.2*h+1.7*sag);
    p.x+=wobble*.7;
    p.z+=sin(time*1.6+p.y*.09)*(.8+1.4*h)*(.6+.4*sag);
    p.y=mix(p.y,max(1.3,p.y*(.22+.78*(1.-sag))),sag);
    p.x+=sag*(sin(p.y*.11)+sin(p.z*.13))*2.5;`,
  mark: `
    float grime=1.-smoothstep(7.,46.,Q.y+texture2D(grit,Q.xz*.021).r*8.);
    dye=mix(dye,vec3(.19,.095,.10),grime*.30);
    dye*=.91+.08*sin(Q.y*.54+Q.x*.17+texture2D(grit,Q.xy*.03).g*3.);`,
}));
// Deep vertical wet folds keep the soft trunk from reading as a clean rubber balloon.
const trunkFold = once(() => sculpt({ a: [0, 8, 0], b: [0, 82, 0], ra: 1.65, rb: 1.05 }, { cell: .8,
  carve: (x, y, z) => Math.sin(y * .32 + x * .4 + z * .2) * .3 }));
const trunkFoldSkin = once(() => flesh({ dye: 0x321d25, deep: 0x0d0911, wet: .8 }));
const boot = once(() => sculpt({ at: [0, 3.5, 10], r: [8.5, 3.5, 10.5] }, { cell: 1.2, shade: 5,
  carve: (x, z) => Math.sin(x * .35 + z * .2) * .5 }));
const bootSkin = once(() => flesh({ dye: 0x25252a, deep: 0x0b0b10, wet: .55 }));

/** One front half of the orange waistcoat. Two copies leave a dark wet seam down the middle. */
const vestPanel = once(() => sculpt({ k: 4, of: [
  { at: [0, 53, 18.5], r: [11.2, 35, 4.4] },
  { a: [0, 80, 18], b: [0, 25, 20], ra: 3.8, rb: 3.1 },
] }, { cell: 1.45, shade: 7, carve: (x, y, z) => Math.sin(y * .36 + x * .45) * .7 + Math.sin(z * .8) * .35 }));
const vestBack = once(() => sculpt({ k: 5, of: [{ at: [0, 57, -7], r: [27, 32, 5.5] }] }, { cell: 1.65, shade: 8,
  carve: (x, y) => Math.sin(x * .35 + y * .18) * .55 }));
const vestSkin = once(() => flesh({ dye: 0xd36a25, deep: 0x4a1719, wet: .28,
  mark: `
    float dirty=texture2D(grit,Q.xz*.025+Q.y*.003).r;
    dye*=.86+dirty*.28;
    dye=mix(dye,vec3(.25,.055,.025),smoothstep(.12,.55,texture2D(grit,Q.xy*.014).b)*.22);`,
}));
const band = once(() => sculpt({ a: [-21, 0, 23], b: [21, 0, 23], ra: 2.25, rb: 2.25 }, { cell: 1.05, shade: 5 }));
const bandSkin = once(() => flesh({ dye: 0xd9d2b7, deep: 0x61534e, wet: .2,
  mark: `
    float grime=smoothstep(.18,.75,texture2D(grit,Q.xy*.032).r);
    dye=mix(dye,vec3(.53,.48,.39),grime*.28);`,
}));
const seam = once(() => sculpt({ a: [0, 27, 23.3], b: [0, 78, 23.3], ra: 1.15, rb: 1.05 }, { cell: .8 }));
const seamSkin = once(() => flesh({ dye: 0x5b201b, deep: 0x1d0b11, wet: .35 }));
const buttonGeo = once(() => ao(new T.SphereGeometry(1.55, 10, 7)));
const buttonSkin = once(() => flesh({ dye: 0x2a171b, deep: 0x09070c, wet: .46 }));

/** The helmet has a broad brim and a lumpy dent in its crown. */
const helmet = once(() => sculpt({ k: 4, of: [
  { at: [0, 113.5, -1], r: [15.5, 8.5, 12] },
  { at: [0, 108.5, 2], r: [20.5, 2.6, 15.5] },
  { a: [-15, 110.5, 3], b: [15, 110.5, 3], ra: 2.3, rb: 2.3 },
] }, { cell: 1.35, shade: 7, carve: (x, y, z) => {
  const dent = Math.exp(-((x + 5) * (x + 5) + (y - 118) * (y - 118) + (z + 1) * (z + 1)) / 30);
  return -dent * 4 + Math.sin(Math.atan2(x, z) * 7 + y * .12) * .35;
}, cut: (_x, y) => 105.5 - y }));
const helmetSkin = once(() => flesh({ dye: 0xd7d4c7, deep: 0x4d4b55, wet: .2,
  mark: `
    float sootmark=smoothstep(.1,.65,texture2D(grit,Q.xz*.022+Q.y*.01).b);
    dye=mix(dye,vec3(.33,.31,.30),sootmark*.36);`,
}));
const helmetBand = once(() => sculpt({ a: [-15, 111.3, 10.5], b: [15, 111.3, 10.5], ra: 1.15, rb: 1.15 }, { cell: .75 }));
const helmetBandSkin = once(() => flesh({ dye: 0x3b2322, deep: 0x110b12, wet: .3 }));

/** A work sleeve, with a separate hand that can keep the clipboard legible while the trunk sags. */
const upperSleeve = once(() => sculpt({ a: [0, 0, 0], b: [0, 25, 0], ra: 7.8, rb: 6.9 }, { cell: 1.5, shade: 6,
  carve: (_x, y, z) => Math.sin(y * .72 + z * .16) * .55 }));
const lowerSleeve = once(() => sculpt({ k: 3, of: [
  { a: [0, 0, 0], b: [0, 25, 0], ra: 6.8, rb: 5.7 },
  { a: [0, 18, -3], b: [0, 28, -11], ra: 5.4, rb: 3.2 },
] }, { cell: 1.35, shade: 6, carve: (x, y) => Math.sin(Math.atan2(x, 1) * 4 + y * .2) * .55 }));
const sleeveSkin = once(() => flesh({ dye: 0x70544d, deep: 0x24141a, wet: .63,
  mark: `float wetfold=smoothstep(.25,.8,texture2D(grit,Q.xy*.027).g); dye*=.84+wetfold*.25;`,
}));
const cuff = once(() => sculpt({ a: [0, 0, 0], b: [0, 4.5, 0], ra: 6.2, rb: 5.8 }, { cell: 1.1 }));
const cuffSkin = once(() => flesh({ dye: 0xd36a25, deep: 0x4a1719, wet: .28 }));
const hand = once(() => sculpt({ k: 2, of: [
  { at: [0, 1.7, 0], r: [4.4, 4, 3.8] },
  { a: [-2.7, 3, 2], b: [-3.2, 10, 2.3], ra: 1.05, rb: .72 },
  { a: [-.9, 3.2, 3], b: [-.8, 11.5, 3.4], ra: 1.15, rb: .75 },
  { a: [1, 3.1, 2.5], b: [1.8, 10.5, 2.3], ra: 1.05, rb: .68 },
  { a: [2.7, 2.5, 1], b: [4.6, 7.5, .5], ra: .95, rb: .55 },
] }, { cell: .8, shade: 4 }));
const handSkin = once(() => flesh({ dye: 0x9b625b, deep: 0x37151b, wet: .85,
  mark: `dye*=.75+.35*texture2D(grit,Q.yz*.04).r;`,
}));

// The clipboard is intentionally a crisp municipal rectangle amid all the soft, wrong flesh.
const clipboard = once(() => ao(new RoundedBoxGeometry(18, 27, 2, 2, 1.25)));
const paper = once(() => ao(new RoundedBoxGeometry(14, 20, .55, 1, .28)));
const clip = once(() => ao(new RoundedBoxGeometry(7, 2.2, 1.2, 1, .35)));
const boardSkin = once(() => flesh({ dye: 0x674b37, deep: 0x20151a, wet: .26,
  mark: `dye*=.84+.25*texture2D(grit,Q.xy*.022).g;` }));
const paperSkin = once(() => flesh({ dye: 0xd6c8a5, deep: 0x645148, wet: .12,
  mark: `dye*=.86+.22*texture2D(grit,Q.xy*.04).r;` }));
const clipSkin = once(() => flesh({ dye: 0x8c826e, deep: 0x29252b, wet: .3 }));
const pen = once(() => ao(new T.CylinderGeometry(1.25, .9, 18, 9)));
const penTip = once(() => ao(new T.ConeGeometry(.9, 3.2, 9)));
const penSkin = once(() => flesh({ dye: 0x8b3540, deep: 0x1b0a16, wet: .65 }));
const penMetal = once(() => flesh({ dye: 0xb2a787, deep: 0x4a4035, wet: .4 }));

/** Shared eye parts. Their local unit mesh is scaled to make a crowded range of sizes cheap to draw. */
const eyeWhite = once(() => sculpt({ at: [0, 0, 0], r: [1, .84, .72] }, { cell: .17, shade: .9,
  carve: (x, y, z) => Math.sin(Math.atan2(x, z) * 8 + y * 4) * .018 }));
const eyeWhiteSkin = once(() => flesh({ dye: 0xf2e9dc, deep: 0x9b4555, wet: .4,
  mark: `
    float vein=texture2D(grit,Q.xy*.055+Q.z*.021).r;
    dye=mix(dye,vec3(.54,.10,.15),smoothstep(.67,.94,vein)*.34);
    dye=mix(dye,vec3(.78,.045,.075),a*1.05);
    dye*=.92+.1*texture2D(grit,Q.yz*.08).g;`,
}));
const iris = once(() => sculpt({ at: [0, 0, 0], r: [.45, .37, .16] }, { cell: .1, shade: .55 }));
const irisSkin = once(() => flesh({ dye: 0x071b20, deep: 0x02060b, wet: .8,
  mark: `float rings=.5+.5*sin(atan(Q.y,Q.x)*13.+length(Q.xy)*36.); dye*=.64+.38*rings;`,
}));
const pupil = once(() => sculpt({ at: [0, 0, 0], r: [.22, .23, .07] }, { cell: .08, shade: .35 }));
const pupilSkin = once(() => flesh({ dye: 0x100b13, deep: 0x020107, wet: .9 }));
const lid = once(() => sculpt({ k: 2, of: [
  { a: [-.86, .25, .53], b: [0, .43, .66], ra: .16, rb: .18 },
  { a: [0, .43, .66], b: [.86, .25, .53], ra: .18, rb: .16 },
] }, { cell: .12, shade: .65 }));
const lidSkin = once(() => flesh({ dye: 0x6f2837, deep: 0x180711, wet: .86,
  mark: `dye*=.78+.33*texture2D(grit,Q.xy*.06).r;` }));
const drop = once(() => sculpt({ at: [0, 0, 0], r: [.68, .68, .68] }, { cell: .18, shade: .8 }));

type EyeSpec = { readonly p: Pt; readonly r: number; readonly phase: number };
// Listed from the bottom of the heap upward. The final, largest eye is the one that escapes.
const EYES: readonly EyeSpec[] = [
  { p: [-3, 86, 18], r: 5.9, phase: .11 }, { p: [5, 87, 18.5], r: 4.6, phase: .38 },
  { p: [-10, 89, 16], r: 4.2, phase: .76 }, { p: [12, 90, 16], r: 4.8, phase: 1.22 },
  { p: [0, 91, 21], r: 4.9, phase: 1.61 }, { p: [-6, 94, 18], r: 3.8, phase: 2.03 },
  { p: [8, 95, 18], r: 4.1, phase: 2.44 }, { p: [-14, 96, 13], r: 3.3, phase: 2.91 },
  { p: [15, 97, 13], r: 3.5, phase: 3.34 }, { p: [-2, 98, 21], r: 3.7, phase: 3.82 },
  { p: [6, 101, 18], r: 3.1, phase: 4.26 }, { p: [-9, 101, 17], r: 3.4, phase: 4.7 },
  { p: [0, 104, 17], r: 3.1, phase: 5.16 }, { p: [-13, 104, 12], r: 2.8, phase: 5.56 },
  { p: [12, 104, 12], r: 2.7, phase: 5.98 },
  // Extra eyes that look through the fastenings and the sleeves.
  { p: [-7, 69, 21], r: 3.4, phase: 6.32 }, { p: [8, 61, 22], r: 3.1, phase: 6.77 },
  { p: [-8, 47, 21], r: 2.8, phase: 7.19 }, { p: [8, 35, 22], r: 2.5, phase: 7.62 },
  { p: [25, 69, 12], r: 3.1, phase: 8.06 }, { p: [-25, 66, 12], r: 2.8, phase: 8.45 },
  { p: [27, 54, 11], r: 2.35, phase: 8.86 }, { p: [-27, 51, 11], r: 2.3, phase: 9.22 },
  { p: [0, 89, 23], r: 7.25, phase: 9.7 },
];

type EyePart = {
  readonly g: T.Group; readonly upper: T.Group; readonly lower: T.Group; readonly iris: T.Group;
  readonly drops: readonly T.Mesh[]; readonly spec: EyeSpec; readonly order: number;
};

function makeEye(parent: T.Group, spec: EyeSpec, order: number): EyePart {
  const g = new T.Group();
  g.position.set(...spec.p); g.scale.set(spec.r, spec.r * .95, spec.r * 1.04);
  const white = skinned(g, eyeWhite(), eyeWhiteSkin());
  white.frustumCulled = false;
  // Push the iris well out of the slick sclera so it remains legible under the orthographic depth buffer.
  const irisGroup = new T.Group(); irisGroup.position.z = 1.25;
  skinned(irisGroup, iris(), irisSkin());
  const pupilGroup = new T.Group(); pupilGroup.position.z = .13;
  skinned(pupilGroup, pupil(), pupilSkin()); irisGroup.add(pupilGroup); g.add(irisGroup);
  const upper = new T.Group(), lower = new T.Group();
  upper.add(skinned(upper, lid(), lidSkin()));
  lower.scale.y = -1; lower.add(skinned(lower, lid(), lidSkin()));
  g.add(upper, lower); parent.add(g);
  const drops: T.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const d = skinned(parent, drop(), lidSkin()); d.scale.setScalar(.001); drops.push(d);
  }
  return { g, upper, lower, iris: irisGroup, drops, spec, order };
}

type Arm = {
  readonly side: number; readonly a: T.Group; readonly b: T.Group; readonly palm: T.Group;
  readonly clipboard: T.Group; readonly pen: T.Group;
};

export const inspector = { tall: TALL, make(rank: number): Figure {
  const root = new T.Group(), turned = new T.Group(), body = new T.Group(), limbs = new T.Group();
  // Her front is toward +z and her shoulder line turns toward the skater at -x.
  turned.rotation.y = -.54; root.add(turned); turned.add(body, limbs);

  skinned(body, trunk(), trunkSkin());
  // Two heavy work boots pin the otherwise soft silhouette to y = 0.
  for (const s of [-1, 1]) skinned(body, boot(), bootSkin(), s * 9, 0, 0);
  // Recessed folds show in the open sides and below the vest's hem.
  for (const x of [-23, -18, 18, 23]) {
    const f = skinned(body, trunkFold(), trunkFoldSkin(), x, 0, 15);
    f.scale.x = .72 + Math.abs(x) * .012;
    f.scale.z = .5;
  }
  for (const s of [-1, 1]) {
    const panel = skinned(body, vestPanel(), vestSkin(), s * 10, 0, 0); panel.scale.x = s;
  }
  skinned(body, vestBack(), vestSkin());
  for (const y of [37, 60]) { const b = skinned(body, band(), bandSkin()); b.position.y = y; }
  skinned(body, seam(), seamSkin());
  for (const y of [31, 48, 65]) { const b = skinned(body, buttonGeo(), buttonSkin(), 0, y, 24); b.scale.setScalar(1); }

  const hat = new T.Group();
  skinned(hat, helmet(), helmetSkin()); skinned(hat, helmetBand(), helmetBandSkin()); turned.add(hat);

  // Eyes stay in a sibling group so the clothes can collapse underneath them one by one.
  const eyeRoot = new T.Group(); turned.add(eyeRoot);
  const eyes = EYES.map((spec, i) => makeEye(eyeRoot, spec, i));

  const arms: Arm[] = [];
  for (const side of [-1, 1]) {
    const a = new T.Group(), b = new T.Group(), palm = new T.Group();
    skinned(a, upperSleeve(), sleeveSkin()); skinned(b, lowerSleeve(), sleeveSkin());
    skinned(palm, hand(), handSkin());
    const cuffMesh = skinned(b, cuff(), cuffSkin()); cuffMesh.position.y = 20.5;
    limbs.add(a, b, palm);

    const board = new T.Group();
    const boardMesh = skinned(board, clipboard(), boardSkin(), 0, 13.5, 0);
    skinned(board, paper(), paperSkin(), 0, 14, 1.25);
    skinned(board, clip(), clipSkin(), 0, 24.2, 1.65);
    limbs.add(board);
    const penGroup = new T.Group();
    skinned(penGroup, pen(), penSkin(), 0, 7.5, 0);
    skinned(penGroup, penTip(), penMetal(), 0, -3, 0);
    limbs.add(penGroup);
    // Keep the board's hard edge and the pen's point identifiable in the close strip.
    boardMesh.frustumCulled = false;
    arms.push({ side, a, b, palm, clipboard: board, pen: penGroup });
  }

  const sway = rank * 1.47;
  return { root, pose({ time, attack, hit, dying }) {
    const death = Math.min(1, Math.max(0, dying));
    const up = 1 - .78 * death;
    const breath = Math.sin(time * 1.37 + sway), twitch = Math.sin(time * 3.1 + sway * 1.7);
    const bodyX = -1.8 * breath * up - 5.5 * attack + 6.5 * hit;
    const bodyZ = 1.2 * Math.sin(time * .81 + sway) * up + 2.1 * attack - 5.5 * hit;
    body.position.set(bodyX, 0, bodyZ);
    body.rotation.set((.035 * breath + .2 * attack - .25 * hit) * up, 0, (.035 * twitch + .08 * hit) * up);
    body.scale.set(1 - .1 * death, up, 1 - .05 * death);

    // The helmet falls onto the emptied waistcoat and rocks once before settling.
    const hatDrop = ease(.18, .57, death), rock = (1 - ease(.5, .94, death));
    hat.position.set(bodyX + 5.5 * hatDrop, -84 * hatDrop, bodyZ + 2 * hatDrop);
    hat.rotation.set(.22 * hatDrop, .08 * hatDrop, -.2 * hatDrop + Math.sin(time * 17) * .24 * rock);

    limbs.position.set(bodyX, 0, bodyZ);
    limbs.rotation.set((.02 * breath + .12 * attack - .15 * hit) * up, 0, (.03 * twitch + .05 * hit) * up);
    const limp = ease(.1, .8, death);
    for (const arm of arms) {
      const s = arm.side, shoulderX = s * 22, shoulderY = 76;
      const restX = s * 27, restY = s > 0 ? 52 : 57, restZ = 29;
      const strikeX = s > 0 ? 12 : -27, strikeY = s > 0 ? 28 : 69, strikeZ = s > 0 ? 43 : 31;
      const throwX = s * 37, throwY = 91, throwZ = -2;
      const handX = lerp(lerp(restX, strikeX, attack), throwX, hit);
      const handY = lerp(lerp(restY, strikeY, attack), throwY, hit);
      const handZ = lerp(lerp(restZ, strikeZ, attack), throwZ, hit);
      const hx = lerp(handX, s * 24, limp), hy = lerp(handY, 18, limp), hz = lerp(handZ, 11, limp);
      const topX = lerp(shoulderX, s * 18, limp), topY = lerp(shoulderY, 20, limp), topZ = lerp(0, 2, limp);
      const elbowX = (topX + hx) * .5 + s * 8 * (1 - limp), elbowY = Math.max(5, (topY + hy) * .5 - 12 * (1 - limp) * (1 - attack * .6)), elbowZ = (topZ + hz) * .5 - 4;
      reach(arm.a, [topX, topY, topZ], [elbowX, elbowY, elbowZ], 25);
      reach(arm.b, [elbowX, elbowY, elbowZ], [hx, hy, hz], 25);
      arm.palm.position.set(hx, hy, hz); arm.palm.quaternion.copy(arm.b.quaternion);
      arm.palm.scale.set(1, 1 + .35 * attack, 1);

      if (s > 0) {
        arm.clipboard.position.set(hx, hy, hz);
        arm.clipboard.rotation.set(.12 + .2 * hit + .45 * attack, .05 + .86 * attack, -.15 - 1.18 * attack + .06 * twitch);
      } else {
        arm.pen.position.set(hx, hy, hz); arm.pen.quaternion.copy(arm.b.quaternion);
        arm.pen.rotateZ(.2 * attack + .1 * Math.sin(time * 2.1));
      }
    }

    // The heap never has a human rhythm. Every lid has its own small blink and gaze.
    // The whole nest is a neck made of eyes. It pitches toward the skater when the axe comes down.
    eyeRoot.position.set(bodyX - 3.5 * attack, 0, bodyZ + 1.4 * attack);
    eyeRoot.rotation.set(.02 * twitch * up, 0, (.15 * attack + .025 * breath) * up);
    const n = eyes.length;
    for (const e of eyes) {
      const naturalPhase = (time * (1.1 + e.order % 5 * .17) + e.spec.phase) % 1;
      const naturalBlink = naturalPhase < .16 ? Math.sin(naturalPhase / .16 * Math.PI) : 0;
      const deathStart = e.order === n - 1 ? .70 : .08 + e.order / (n - 1) * .58;
      const burst = ease(deathStart, deathStart + .13, death);
      const gone = e.order === n - 1 ? 0 : ease(deathStart + .13, deathStart + .31, death);
      const escape = e.order === n - 1 ? ease(.71, 1, death) : 0;
      const blink = Math.max(hit, naturalBlink * (1 - attack)) * (1 - death);
      const look = -.08 * attack + .13 * Math.sin(time * (.7 + e.order * .013) + e.spec.phase);
      e.iris.position.x = look;
      e.iris.position.y = .04 * Math.sin(time * .91 + e.spec.phase);
      e.upper.position.y = -1 * blink; e.lower.position.y = 1 * blink;
      e.upper.scale.y = 1 + 3 * blink; e.lower.scale.y = -(1 + 3 * blink);
      const float = Math.sin(time * 1.7 + e.spec.phase) * (.18 + .28 * attack) * (1 - escape);
      const ex = e.spec.p[0] + float - 46 * escape;
      const ey = e.spec.p[1] + Math.sin(time * 1.23 + e.spec.phase) * .2 * (1 - death) + (3 - e.spec.p[1]) * escape;
      const ez = e.spec.p[2] + 2 * attack + 4 * escape;
      e.g.position.set(ex, ey, ez);
      const size = Math.max(.001, 1 + burst * .58 - gone);
      // Compress the whole eye into a slit as the two lids meet on a hit.
      e.g.scale.set(e.spec.r * size, e.spec.r * .95 * size * (1 - .58 * blink), e.spec.r * 1.04 * size);
      e.g.rotation.set(.12 * hit + .25 * escape, .18 * Math.sin(time * .8 + e.spec.phase) * (1 - death), .07 * twitch + (escape ? Math.sin(time * 12) * .5 : 0));
      for (let i = 0; i < e.drops.length; i++) {
        const d = e.drops[i]!;
        const side = i === 0 ? -1 : i === 1 ? 1 : 0;
        d.position.set(ex + side * e.spec.r * .55 * burst, ey + (i - 1) * e.spec.r * .5 * burst, ez + e.spec.r * (.3 + i * .15) * burst);
        d.scale.setScalar(.001 + burst * (1 - gone) * (.23 + i * .07));
        d.rotation.z = time * (3 + i) + e.spec.phase;
      }
    }
  } };
} };
