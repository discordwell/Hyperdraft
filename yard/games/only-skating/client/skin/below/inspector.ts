import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Pt } from '../materials.ts';
import { sculpt } from '../sculpt.ts';
import { ballOf, ease, eyeSkin, flesh, inOpen, lerp, lidOf, lidSkin, once, reach, skinned, type Figure } from './kit.ts';

/** The Inspector is a municipal safety officer whose head has become a packed nest of eyes. */
const TALL = 112;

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
const boot = once(() => sculpt({ at: [0, 3.5, 10], r: [8.5, 3.5, 10.5] }, { cell: 1.2, shade: 5,
  carve: (x, z) => Math.sin(x * .35 + z * .2) * .5 }));
const bootSkin = once(() => flesh({ dye: 0x25252a, deep: 0x0b0b10, wet: .55 }));

/** The waistcoat of somebody in charge: open at the neck, too tight, its two hoops and its braces shining. */
const vest = once(() => sculpt({ k: 7, of: [
  { at: [0, 48, .6], r: [29.4, 44, 22.4] },
  { at: [0, 73, -.6], r: [31.2, 20.5, 23.2] },
] }, { cell: 1.5, shade: 9,
  carve: (x, y, z) => Math.sin(Math.atan2(x, z) * 7 + y * .08) * .7 + Math.sin(y * .5 + x * .22) * .3,
  // Gone below the belly, off the shoulders, and down the front as far as the first button.
  cut: (x, y, z) => Math.max(24 + Math.sin(x * .3) * .8 - y, y - 86, Math.min(z, 1 + Math.max(0, y - 60) * .42 - Math.abs(x)), Math.min(Math.abs(x) - 20, y - 62)),
}));
const vestSkin = once(() => flesh({ dye: 0xf06a1c, deep: 0x5a1712, wet: .3,
  mark: `
    float dirty=texture2D(grit,Q.xz*.025+Q.y*.017).r;
    dye*=.72+dirty*.52;
    float hoop=min(abs(Q.y-36.),abs(Q.y-53.)),brace=mix(99.,abs(abs(Q.x)-13.5),step(55.,Q.y));
    float tape=1.-smoothstep(2.5,2.9,min(hoop,brace)),hem=1.-smoothstep(3.3,3.6,min(hoop,brace));
    dye=mix(dye,vec3(.86,.78,.12),hem);
    // The tape throws back what light there is.
    dye=mix(dye,vec3(.86,.9,.88)*(.7+.5*dirty),tape); lamp=vec3(.16,.19,.17)*tape*open;`,
}));
const buttonGeo = once(() => inOpen(new T.SphereGeometry(1.7, 12, 8)));
const buttonSkin = once(() => flesh({ dye: 0x2a171b, deep: 0x09070c, wet: .8 }));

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
const clipboard = once(() => inOpen(new RoundedBoxGeometry(18, 27, 2, 2, 1.25)));
const paper = once(() => inOpen(new RoundedBoxGeometry(14, 20, .55, 1, .28)));
const clip = once(() => inOpen(new RoundedBoxGeometry(7, 2.2, 1.2, 1, .35)));
const boardSkin = once(() => flesh({ dye: 0x674b37, deep: 0x20151a, wet: .26,
  mark: `dye*=.84+.25*texture2D(grit,Q.xy*.022).g;` }));
const paperSkin = once(() => flesh({ dye: 0xd6c8a5, deep: 0x645148, wet: .12,
  mark: `dye*=.86+.22*texture2D(grit,Q.xy*.04).r;` }));
const clipSkin = once(() => flesh({ dye: 0x8c826e, deep: 0x29252b, wet: .3 }));
const pen = once(() => inOpen(new T.CylinderGeometry(1.25, .9, 18, 9)));
const penTip = once(() => inOpen(new T.ConeGeometry(.9, 3.2, 9)));
const penSkin = once(() => flesh({ dye: 0x8b3540, deep: 0x1b0a16, wet: .65 }));
const penMetal = once(() => flesh({ dye: 0xb2a787, deep: 0x4a4035, wet: .4 }));

/** What they are all set in. */
const nest = once(() => sculpt({ k: 5, of: [
  { at: [0, 96, 3], r: [16.5, 14, 10.5] }, { a: [0, 78, 0], b: [0, 90, 2], ra: 12, rb: 13 },
] }, { cell: 1.5, shade: 6, carve: (x, y, z) => Math.sin(x * .7 + y * .4) * .5 + Math.sin(y * .9 - z * .6) * .4 }));
const nestSkin = once(() => flesh({ dye: 0x7c2c3b, deep: 0x1c0710, wet: .95 }));
/** Nobody's eyes in particular: brown, green, blue, and one that is yellow. */
const IRISES = [0x7a3f16, 0x3f7f3a, 0x2f74a8, 0xd9a01c].map((c) => once(() => eyeSkin(c)));

type EyeSpec = { readonly p: Pt; readonly r: number; readonly phase: number };
// From the bottom of the heap upward, the order they fall out in. The last and largest is the one that gets away.
const EYES: readonly EyeSpec[] = [
  { p: [8, 47, 22.5], r: 3.1, phase: 7.19 }, { p: [-8.5, 57, 23.5], r: 3.5, phase: 6.77 },
  { p: [25, 66, 13], r: 3.7, phase: 8.06 }, { p: [-25, 63, 13], r: 3.4, phase: 8.45 },
  { p: [9, 70, 22.5], r: 4.1, phase: 6.32 },
  { p: [-3.5, 81, 19.5], r: 4.4, phase: .11 }, { p: [6, 82, 18.5], r: 3.8, phase: .38 },
  { p: [-12, 85.5, 13.5], r: 5.1, phase: .76 }, { p: [13.5, 86, 12.5], r: 5.4, phase: 1.22 },
  { p: [-18.5, 93.5, 6], r: 4.3, phase: 2.91 }, { p: [18.5, 94.5, 6], r: 4.5, phase: 3.34 },
  { p: [-13, 97.5, 11.5], r: 6.1, phase: 2.03 }, { p: [12.5, 98, 11.5], r: 5.7, phase: 2.44 },
  { p: [-5.5, 104, 14], r: 3.9, phase: 4.7 }, { p: [4.5, 104.5, 14], r: 4.2, phase: 5.16 },
  { p: [0, 92.5, 17], r: 9.2, phase: 9.7 },
];

type EyePart = {
  readonly g: T.Group; readonly ball: T.Mesh; readonly upper: T.Mesh; readonly lower: T.Mesh;
  readonly spec: EyeSpec; readonly order: number;
};

function makeEye(parent: T.Group, spec: EyeSpec, order: number): EyePart {
  const g = new T.Group();
  parent.add(g);
  const ball = skinned(g, ballOf(), IRISES[order === EYES.length - 1 ? 3 : order % 3]!());
  const upper = skinned(g, lidOf(), lidSkin()), lower = skinned(g, lidOf(), lidSkin());
  return { g, ball, upper, lower, spec, order };
}

type Arm = {
  readonly side: number; readonly a: T.Group; readonly b: T.Group; readonly palm: T.Group;
  readonly held: T.Group;
};

export const inspector = { tall: TALL, make(rank: number): Figure {
  const root = new T.Group(), turned = new T.Group(), body = new T.Group(), limbs = new T.Group();
  // Her front is toward +z and her shoulder line turns toward the skater at -x.
  turned.rotation.y = -.54; root.add(turned); turned.add(body, limbs);

  skinned(body, trunk(), trunkSkin());
  // Two heavy work boots pin the otherwise soft silhouette to y = 0.
  for (const s of [-1, 1]) skinned(body, boot(), bootSkin(), s * 9, 0, 0);
  skinned(body, vest(), vestSkin());
  for (const y of [29, 44.5, 59]) skinned(body, buttonGeo(), buttonSkin(), 0, y, 22.6);

  const hat = new T.Group();
  skinned(hat, helmet(), helmetSkin()); skinned(hat, helmetBand(), helmetBandSkin()); turned.add(hat);

  // Eyes stay in a sibling group so the clothes can collapse underneath them one by one.
  const eyeRoot = new T.Group(); turned.add(eyeRoot);
  const heap = skinned(eyeRoot, nest(), nestSkin());
  const eyes = EYES.map((spec, i) => makeEye(eyeRoot, spec, i));

  const arms: Arm[] = [];
  for (const side of [-1, 1]) {
    const a = new T.Group(), b = new T.Group(), palm = new T.Group();
    skinned(a, upperSleeve(), sleeveSkin()); skinned(b, lowerSleeve(), sleeveSkin());
    skinned(palm, hand(), handSkin());
    const cuffMesh = skinned(b, cuff(), cuffSkin()); cuffMesh.position.y = 20.5;
    limbs.add(a, b, palm);

    // The clipboard is in one hand and the pen in the other.
    const held = new T.Group(); limbs.add(held);
    if (side > 0) {
      skinned(held, clipboard(), boardSkin(), 0, 13.5, 0); skinned(held, paper(), paperSkin(), 0, 14, 1.25); skinned(held, clip(), clipSkin(), 0, 24.2, 1.65);
    } else { skinned(held, pen(), penSkin(), 0, 7.5, 0); skinned(held, penTip(), penMetal(), 0, -3, 0); }
    arms.push({ side, a, b, palm, held });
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
        arm.held.position.set(hx, hy, hz);
        arm.held.rotation.set(.12 + .2 * hit + .45 * attack, .05 + .86 * attack, -.15 - 1.18 * attack + .06 * twitch);
      } else {
        arm.held.position.set(hx, hy, hz); arm.held.quaternion.copy(arm.b.quaternion);
        arm.held.rotateZ(.2 * attack + .1 * Math.sin(time * 2.1));
      }
    }

    // The heap never has a human rhythm. Every lid has its own small blink and gaze.
    // The whole nest is a neck made of eyes. It pitches toward the skater when the axe comes down.
    eyeRoot.position.set(bodyX - 3.5 * attack, 0, bodyZ + 1.4 * attack);
    eyeRoot.rotation.set(.02 * twitch * up, 0, (.15 * attack + .025 * breath) * up);
    const n = eyes.length, empty = ease(.2, .75, death);
    heap.scale.set(1 - .3 * empty, 1 - .86 * empty, 1 - .2 * empty);
    for (const e of eyes) {
      const naturalPhase = (time * (1.1 + e.order % 5 * .17) + e.spec.phase) % 1;
      const naturalBlink = naturalPhase < .16 ? Math.sin(naturalPhase / .16 * Math.PI) : 0;
      // They drop out like marbles, bounce, and roll to where they stop.
      const lets = e.order === n - 1 ? .66 : .08 + e.order / (n - 1) * .46, since = Math.max(0, death - lets);
      const fell = Math.min(1, since / .13), hop = Math.min(1, Math.max(0, since - .13) / .13), hop2 = Math.min(1, Math.max(0, since - .26) / .08);
      const roll = 1 - (1 - Math.min(1, since / .34)) ** 2, escape = e.order === n - 1 ? roll : 0, loose = since > 0 ? 1 : 0;
      const blink = Math.max(hit, naturalBlink * (1 - attack)) * (1 - death);
      // Each looks where it likes, in jumps, as eyes do. When it is about to come down they all look at her.
      const beat = time * (.55 + e.order % 4 * .13) + e.spec.phase, step = Math.floor(beat), jump = ease(0, .16, beat - step);
      const at = (n: number, k: number) => Math.sin(n * 12.9 + e.spec.phase * k);
      const wander = (1 - attack) * (1 - ease(.8, .95, death));
      const yaw = lerp(at(step - 1, 7.3), at(step, 7.3), jump) * .5 * wander - .62 * Math.max(attack, ease(.8, .95, death));
      const pitch = lerp(at(step - 1, 3.1), at(step, 3.1), jump) * .3 * wander + .1 * attack;
      e.ball.rotation.set(pitch, yaw, 0);
      // Half shut and bored at rest, wide open on a swing.
      const bored = .18 * (e.order % 3);
      e.upper.rotation.x = lerp(lerp(-.78 + bored, -1.15, attack), 0, blink);
      e.lower.rotation.x = Math.PI + lerp(lerp(.62, .95, attack), 0, blink);
      e.upper.visible = e.lower.visible = loose === 0;
      const [x, y, z] = e.spec.p, r = e.spec.r, still = 1 - ease(0, .06, death);
      const far = e.order === n - 1 ? -58 : Math.sin(e.spec.phase * 9.7 + e.order * 2.4) * 44, near = 16 + (e.order * 7) % 15;
      const ground = r * .96, bounce = (13 * Math.sin(Math.PI * hop) + 4 * Math.sin(Math.PI * hop2)) * loose;
      e.g.position.set(
        x + Math.sin(time * 1.7 + e.spec.phase) * (.18 + .28 * attack) * still + far * roll,
        lerp(y + Math.sin(time * 1.23 + e.spec.phase) * .2 * still, ground, fell * fell) + bounce,
        z + 2 * attack + near * roll);
      e.g.scale.setScalar(r * (1 + .12 * attack));
      // Set in the heap at its own slant; over and over as it goes, and it ends the right way up, looking at her.
      const slant = Math.sin(e.spec.phase * 5) * .4;
      e.g.rotation.set(y > 80 ? -(y - 93) * .012 * still : 0, x * .018 * still, lerp(slant, -Math.sign(far) * Math.PI * 2 * (e.order === n - 1 ? 2 : 1), roll));
    }
  } };
} };
