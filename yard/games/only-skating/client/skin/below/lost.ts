import * as T from 'three';
import { sculpt } from '../sculpt.ts';
import type { Pt } from '../materials.ts';
import { ease, flesh, lerp, once, reach, skinned, type Figure } from './kit.ts';

/** Lost Property is the municipal trunk beneath the city. It walks on the hands
 * of the people whose things it swallowed, and keeps its mouth in the lid. */

const TALL = 84;
const metalPaint = { dye: 0x222a2e, deep: 0x070a0d, wet: .38 };
const rustPaint = { dye: 0xc2764f, deep: 0x35151b, wet: .3 };
const handPaint = { dye: 0x887a6d, deep: 0x27181b, wet: .55 };
const tonguePaint = { dye: 0xaa3f56, deep: 0x310c20, wet: .94 };
const cardPaint = { dye: 0xe2c99e, deep: 0x68434a, wet: .16 };

const ironMark = `
  float p=texture2D(grit,Q.xy*.033+Q.z*.011).g-.5;
  float rust=smoothstep(.46,.82,texture2D(grit,Q.yz*.071+Q.x*.009+.3).r);
  dye=mix(dye,vec3(.25,.095,.045),rust*.52);
  dye+=vec3(.18,.20,.18)*smoothstep(.42,.5,p)*(.2+.35*sin(Q.y*.18));
`;
const rustMark = `
  float grain=texture2D(grit,Q.xy*.05+Q.z*.013).b-.5;
  dye+=vec3(.12,.04,.018)*smoothstep(.04,.34,grain+.18*sin(Q.y*.2));
`;
const tongueMark = `
  float vein=sin(Q.x*.34+sin(Q.z*.25)*2.4+time*1.4)*.5+.5;
  dye=mix(dye,vec3(.42,.035,.09),smoothstep(.67,.9,vein)*.24);
`;
const cardMark = `
  float dirt=smoothstep(.2,.7,texture2D(grit,Q.xy*.13+Q.z*.02).r);
  dye=mix(dye,vec3(.2,.12,.09),dirt*.25);
`;
const latch = once(() => new T.BoxGeometry(7, 12, 3));

const trunk = once(() => sculpt({ k: 7, of: [
  // These overlapping ovals make a battered municipal box rather than a clean egg.
  { at: [0, 28, 0], r: [41, 26, 23] },
  { at: [0, 49, -1], r: [39, 12, 22] },
  { a: [-37, 8, 0], b: [37, 8, 0], ra: 8, rb: 8 },
  { a: [-39, 48, 0], b: [39, 48, 0], ra: 6, rb: 6 },
] }, { cell: 2.15, shade: 9, carve: (x, y, z) => {
  const a = Math.atan2(x, z);
  return .45 * Math.sin(a * 8 + y * .06) + .24 * Math.sin(y * .55 + z * .12);
}, cut: (_x, y) => 3.8 - y }));

// The lid is in hinge-space. Its group origin is the rear hinge at world z=-14.
const lid = once(() => sculpt({ k: 6, of: [
  { at: [0, 4, 38], r: [42, 10.5, 23] },
  { a: [-37, -2, 18], b: [37, -2, 18], ra: 5, rb: 5 },
  { a: [-39, 5, 57], b: [39, 5, 57], ra: 4, rb: 4 },
] }, { cell: 2.05, shade: 8, carve: (x, y, z) => .4 * Math.sin(Math.atan2(x, z) * 9 + z * .18) + .2 * Math.sin(y * .7) }));

const cavity = once(() => sculpt({ k: 4, of: [
  { at: [0, 53, 25], r: [36, 8.8, 5.8] },
  { at: [0, 57, 28], r: [32, 5, 3.5] },
] }, { cell: 1.8, shade: 5 }));

const tongue = once(() => sculpt({ k: 4, of: [
  { a: [1, 0, 0], b: [-27, -.7, .2], ra: 4.1, rb: 3.2 },
  { at: [-28, -.7, .2], r: [4.2, 3.1, 3.4] },
] }, { cell: 1.35, shade: 5, carve: (x, y, z) => .16 * Math.sin(x * .8 + z * .5) }));

const bar = once(() => new T.CylinderGeometry(1, 1, 1, 8, 1));
const rivet = once(() => new T.SphereGeometry(2.25, 8, 6));
const tooth = once(() => new T.ConeGeometry(2.2, 7, 7));
const eye = once(() => new T.SphereGeometry(2.1, 10, 8));
const label = once(() => new T.BoxGeometry(8.5, 5, .7));
const card = once(() => new T.BoxGeometry(6, 10, .65));
const umbrellaDome = once(() => new T.SphereGeometry(8, 10, 6));
const trumpetBell = once(() => new T.ConeGeometry(5.2, 10, 10));
const shoe = once(() => sculpt({ k: 4, of: [
  { at: [2, 3, 0], r: [8, 3.8, 4.8] },
  { at: [7, 2.8, 1], r: [5.5, 2.7, 4.1] },
] }, { cell: 1.35, shade: 4, cut: (_x, y) => 1.3 - y }));
const hand = once(() => sculpt({ k: 3, of: [
  { at: [0, 3, 0], r: [4.3, 4.4, 3.7] },
  { a: [-3.2, 5, 0], b: [-4.2, 11, .4], ra: 1.55, rb: 1.05 },
  { a: [-1.1, 5.4, .2], b: [-1.4, 12.5, .4], ra: 1.6, rb: 1.05 },
  { a: [1.1, 5.4, .2], b: [1.4, 12.2, .2], ra: 1.55, rb: 1.0 },
  { a: [3.2, 5, 0], b: [4.3, 10.4, -.2], ra: 1.5, rb: .95 },
  { a: [3.6, 2.5, -1], b: [6.2, 5.4, -1.2], ra: 1.65, rb: 1.05 },
] }, { cell: 1.25, shade: 4, carve: (x, y, z) => .18 * Math.sin(y * 1.4 + x * 2 + z) }));

function rod(parent: T.Object3D, from: Pt, to: Pt, radius: number, material: T.Material): T.Mesh {
  const m = skinned(parent, bar(), material);
  reach(m, from, to, 1);
  m.scale.x = radius; m.scale.z = radius;
  return m;
}

function boxMesh(parent: T.Object3D, geo: T.BufferGeometry, material: T.Material, at: Pt): T.Mesh {
  const m = skinned(parent, geo, material);
  m.position.set(...at);
  return m;
}

type Prop = { readonly group: T.Group; readonly base: Pt; readonly target: Pt; readonly spin: number };
type CardDrop = { readonly mesh: T.Mesh; readonly base: Pt; readonly target: Pt; readonly peak: number; readonly spin: number };

function addUmbrella(parent: T.Object3D, base: Pt, lean: number, fabric: T.Material): Prop {
  const g = new T.Group(); g.position.set(...base); g.rotation.z = lean; parent.add(g);
  rod(g, [0, 0, 0], [0, 29, 0], 1.25, flesh({ ...rustPaint, mark: rustMark }));
  const cap = boxMesh(g, umbrellaDome(), fabric, [0, 30, 0]);
  cap.scale.set(1.15, .5, 1.15);
  return { group: g, base, target: [base[0] + Math.sign(base[0] || 1) * (18 + Math.abs(base[2]) * .2), 22, base[2] + Math.sign(base[2] || 1) * 24], spin: lean * 1.7 };
}

function addShoe(parent: T.Object3D, base: Pt, turn: number, material: T.Material): Prop {
  const g = new T.Group(); g.position.set(...base); g.rotation.y = turn; parent.add(g);
  boxMesh(g, shoe(), material, [0, 0, 0]);
  const sole = boxMesh(g, bar(), flesh({ dye: 0x191b1d, deep: 0x08090a, wet: .12 }), [2.4, 1.1, 0]);
  sole.scale.set(8.6, .8, 5.1);
  return { group: g, base, target: [base[0] + (turn > 0 ? 28 : -24), 9, base[2] + 20], spin: turn * 2.4 };
}

function addBoard(parent: T.Object3D, base: Pt, turn: number, boardMaterial: T.Material): Prop {
  const g = new T.Group(); g.position.set(...base); g.rotation.set(0, turn, -.62); parent.add(g);
  const deck = boxMesh(g, bar(), boardMaterial, [0, 0, 0]); deck.scale.set(19, 1.35, 4.8);
  for (const x of [-8, 8] as const) {
    const axle = rod(g, [x, -2.2, -5], [x, -2.2, 5], 1.05, flesh({ dye: 0x28292b, deep: 0x0c0d10, wet: .18 }));
    for (const z of [-5, 5] as const) boxMesh(g, rivet(), flesh({ dye: 0x7d6653, deep: 0x19161a, wet: .2 }), [x, -3.2, z]).scale.setScalar(1.35);
  }
  return { group: g, base, target: [base[0] + (turn < 0 ? -38 : 34), 7, base[2] + 16], spin: turn * 2.1 };
}

function addCrutch(parent: T.Object3D, base: Pt, turn: number, material: T.Material): Prop {
  const g = new T.Group(); g.position.set(...base); g.rotation.z = turn; parent.add(g);
  rod(g, [0, 0, 0], [0, 34, 0], 1.55, material);
  rod(g, [-5, 30, 0], [5, 30, 0], 1.6, material);
  rod(g, [-5, 30, 0], [0, 0, 0], 1.25, material);
  rod(g, [5, 30, 0], [0, 0, 0], 1.25, material);
  return { group: g, base, target: [base[0] - 30, 11, base[2] + 18], spin: turn * 1.5 };
}

function addTrumpet(parent: T.Object3D, base: Pt, turn: number, material: T.Material): Prop {
  const g = new T.Group(); g.position.set(...base); g.rotation.z = turn; parent.add(g);
  rod(g, [0, 0, 0], [0, 24, 0], 1.55, material);
  const bell = boxMesh(g, trumpetBell(), material, [0, 25, 0]); bell.rotation.x = Math.PI / 2;
  rod(g, [-4, 8, 0], [4, 8, 0], .8, material);
  return { group: g, base, target: [base[0] + 24, 15, base[2] + 23], spin: turn * 2.8 };
}

export const lost = { tall: TALL, make(rank: number): Figure {
  const root = new T.Group();
  const turned = new T.Group(); turned.rotation.y = -.6; root.add(turned);
  const carrier = new T.Group();
  const limbs = new T.Group();
  const spill = new T.Group();
  limbs.position.z = 30;
  turned.add(carrier, limbs, spill);

  const metal = flesh({ ...metalPaint, mark: ironMark, bend: `
    float tremor=(.25*sin(time*2.8)+.12*sin(time*7.1))*(1.-dead);
    p.xz*=1.+.012*tremor;
    p.y+=tremor*.35*sin(Q.x*.11+Q.z*.07);
  ` });
  const rim = flesh({ ...rustPaint, mark: rustMark });
  const dark = flesh({ dye: 0x09090d, deep: 0x010106, wet: .05 });
  const handMat = flesh({ ...handPaint, mark: `
    float bruise=smoothstep(.5,.82,texture2D(grit,Q.yz*.045+Q.x*.02).b);
    dye=mix(dye,vec3(.27,.08,.09),bruise*.3);
  ` });
  const gloveMat = flesh({ dye: 0x4d4c58, deep: 0x14131a, wet: .38, mark: rustMark });
  const tongueMat = flesh({ ...tonguePaint, mark: tongueMark });
  const cardMat = flesh({ ...cardPaint, mark: cardMark });
  const paperMat = flesh({ dye: 0x9f8057, deep: 0x28181a, wet: .14, mark: rustMark });
  const blackMat = flesh({ dye: 0x202126, deep: 0x07080b, wet: .25 });
  const greenMat = new T.MeshBasicMaterial({ color: 0x477664 });
  const ochreMat = new T.MeshBasicMaterial({ color: 0xa7794f });

  skinned(carrier, trunk(), metal);
  // Broad iron straps and corner rivets make the silhouette read as a chest before the mouth is noticed.
  rod(carrier, [-34, 11, 15], [-34, 49, 15], 2.25, rim);
  rod(carrier, [34, 11, 15], [34, 49, 15], 2.25, rim);
  rod(carrier, [-34, 52, 15], [34, 52, 15], 2.1, rim);
  rod(carrier, [-34, 12, -18], [-34, 47, -18], 1.7, rim);
  rod(carrier, [34, 12, -18], [34, 47, -18], 1.7, rim);
  for (const x of [-33, 33] as const) for (const y of [14, 47] as const) boxMesh(carrier, rivet(), rim, [x, y, 18]);

  const jaw = new T.Group(); jaw.position.set(0, 54, -14); carrier.add(jaw);
  skinned(jaw, lid(), metal);
  for (const x of [-34, -17, 0, 17, 34] as const) boxMesh(jaw, rivet(), rim, [x, -3, 57]);
  // The cavity is deliberately black enough to hide its depth until the little lights move.
  skinned(carrier, cavity(), dark);
  const eyes = [-1, 1].map(s => boxMesh(carrier, eye(), new T.MeshBasicMaterial({ color: 0x8dffae }), [s * 12, 54, 31]));
  // Upper teeth and umbrella ribs belong to the moving lid. Lower teeth stay with the box.
  for (let i = 0; i < 9; i++) {
    const x = -30 + i * 7.5;
    const t = boxMesh(jaw, tooth(), flesh({ dye: 0xe0d0a7, deep: 0x50322b, wet: .3 }), [x, -3.8, 43 + Math.sin(i * 1.7) * 1.5]);
    t.rotation.z = Math.PI + (i % 2 ? .12 : -.12);
  }
  for (let i = 0; i < 8; i++) {
    const x = -27 + i * 7.7;
    boxMesh(carrier, tooth(), flesh({ dye: 0xd1bd8b, deep: 0x3e2825, wet: .26 }), [x, 55.2, 29]);
  }
  // Bent umbrella ribs and coat-hanger arcs sit behind the teeth.
  for (let i = 0; i < 5; i++) {
    const x = -29 + i * 14.5, bend = (i - 2) * 1.3;
    rod(jaw, [x, -1, 39], [x + bend, -8, 44], 1.05, rim);
    rod(jaw, [x + bend, -8, 44], [x + bend * 1.6, -2, 49], 1.05, rim);
  }

  const mouth = new T.Group(); mouth.position.set(0, 53, 31); carrier.add(mouth);
  const tongueMesh = skinned(mouth, tongue(), tongueMat);
  const tag = boxMesh(mouth, label(), paperMat, [-14, -1.3, 4]); tag.rotation.z = -.18; tag.scale.set(1.3, 1.15, 1);
  boxMesh(carrier, latch(), new T.MeshBasicMaterial({ color: 0x9b6b43 }), [0, 34, 26]);
  rod(mouth, [-12, .8, 0], [-14, -1, 0], .45, rim);

  // Things visibly jammed in the back of the office.
  const props: Prop[] = [
    addUmbrella(carrier, [-42, 40, 2], -.26, greenMat),
    addUmbrella(carrier, [34, 42, -1], .31, ochreMat),
    addCrutch(carrier, [-15, 39, 15], -.2, rim),
    addShoe(carrier, [14, 61, 5], -.35, blackMat),
    addShoe(carrier, [-24, 58, 1], .42, greenMat),
    addBoard(carrier, [38, 50, -22], .38, rim),
    addBoard(carrier, [-40, 52, -22], -.5, greenMat),
    addTrumpet(carrier, [4, 54, 18], -.36, rim),
  ];
  // A doll arm is a particularly wrong thing to see among the civic hardware.
  const doll = new T.Group(); doll.position.set(27, 49, 25); doll.rotation.z = .32; carrier.add(doll);
  const dollPaint = new T.MeshBasicMaterial({ color: 0xd19a87 });
  rod(doll, [0, 0, 0], [0, 22, 0], 2.1, dollPaint);
  boxMesh(doll, eye(), dollPaint, [0, 24, 0]).scale.set(1.2, 1.4, .8);

  // Twelve two-jointed arms hold the chest up like a crab. The hand mesh has five uneven fingers.
  type Arm = { readonly upper: T.Mesh; readonly lower: T.Mesh; readonly palm: T.Group; readonly shoulder: Pt; readonly rest: Pt; readonly elbowBias: number; };
  const armGeo = once(() => new T.CylinderGeometry(3.2, 3.8, 1, 8, 1));
  const arms: Arm[] = [];
  const shoulders: readonly Pt[] = [
    [-34, 14, 25], [-23, 11, 28], [-11, 9, 30], [2, 8, 31], [16, 10, 28], [30, 14, 24],
    [-39, 11, 8], [39, 11, 7], [-28, 9, -7], [28, 9, -8], [-13, 8, -10], [14, 8, -10],
  ];
  const rests: readonly Pt[] = [
    [-51, 2, 28], [-43, 1, 35], [-30, 1, 39], [-14, 1, 41], [3, 1, 38], [20, 2, 32],
    [-55, 1, 7], [55, 1, 6], [-45, 1, -15], [45, 1, -16], [-20, 1, -24], [23, 1, -23],
  ];
  shoulders.forEach((shoulder, i) => {
    const upper = skinned(limbs, armGeo(), i % 4 === 0 ? gloveMat : handMat);
    const lower = skinned(limbs, armGeo(), i % 4 === 0 ? gloveMat : handMat);
    const palm = new T.Group(); palm.add(skinned(palm, hand(), i % 4 === 0 ? gloveMat : handMat)); limbs.add(palm);
    arms.push({ upper, lower, palm, shoulder, rest: rests[i]!, elbowBias: (i % 3 - 1) * 8 });
  });

  const drops: CardDrop[] = [];
  for (let i = 0; i < 34; i++) {
    const x = ((i * 17) % 56) - 28;
    const base: Pt = [x, 28 + (i % 6) * 4, 18 + (i % 4) * 2];
    const target: Pt = [(i % 2 ? 1 : -1) * (30 + (i * 13) % 43), 1.2 + (i % 4) * .6, -18 + ((i * 11) % 57)];
    const m = boxMesh(spill, card(), cardMat, base); m.scale.setScalar(.1); m.rotation.set(i * .7, i * .3, i * .2);
    drops.push({ mesh: m, base, target, peak: 68 + (i % 7) * 3, spin: (i % 2 ? 1 : -1) * (.8 + i % 5 * .13) });
  }

  const sway = rank * 2.1;
  return { root, pose({ time, attack, hit, dying }) {
    const breath = Math.sin(time * 1.35 + sway) * .8 + Math.sin(time * 2.7 + sway * .3) * .25;
    const hiccup = ease(.04, .42, dying) * (1 - ease(.4, .72, dying)) * Math.sin(time * 18 + sway);
    const dieDrop = ease(.38, .92, dying);
    const bodyUp = 1 - dieDrop * .72;
    const push = -7 * attack + 6 * hit + breath * .35;
    carrier.position.set(push, -dieDrop * 2.3 + hiccup * 1.8, hit * 1.6);
    carrier.rotation.set(.045 * attack - .12 * hit + .07 * dieDrop, .025 * Math.sin(time * .8), .035 * hit - .08 * dieDrop);
    carrier.scale.set(1 + hiccup * .035, bodyUp, 1 + hiccup * .045);
    const deathGape = ease(.05, .23, dying) * (1 - ease(.72, .95, dying));
    const open = Math.max(.22 + .08 * Math.sin(time * 2.4), attack * 1.08, hit * .72, deathGape * 1.3);
    jaw.position.set(0, 52 + deathGape * 10 - 7 * ease(.72, .98, dying), -14);
    jaw.rotation.set(-open * .84, .03 * Math.sin(time * 2.1), .06 * Math.sin(time * 1.3 + 1));
    mouth.scale.set(lerp(.85, 1.7, attack), 1 + attack * .2, 1);
    mouth.rotation.z = -.08 * attack + .08 * hit + .22 * dying;
    mouth.position.y = 53 - dying * 9;
    tongueMesh.scale.set(lerp(.8, 1.85, attack) * (1 - dying * .35), 1 + attack * .1, 1 + .1 * Math.sin(time * 4));
    tongueMesh.rotation.z = -.08 * attack + .12 * hit + .5 * dying;
    tag.rotation.z = -.18 - .2 * attack + .7 * dying;
    eyes.forEach((e, i) => {
      const blink = .25 + .75 * (Math.sin(time * (2.1 + i * .3) + i * 4) > -.82 ? 1 : .08);
      e.scale.set(1, blink, 1);
      e.position.y = 54 + Math.sin(time * 2 + i) * .65 + deathGape * 4;
    });

    // Arms take weight at rest, punch left during the attack, and lose their grip in sequence.
    arms.forEach((a, i) => {
      const release = ease(.12 + i * .035, .42 + i * .045, dying);
      const side = a.rest[0] < 0 ? -1 : 1;
      const shoulder: Pt = [a.shoulder[0] + push * .13, lerp(a.shoulder[1], 2.4, release), a.shoulder[2] + hit * (i % 2 ? -5 : 5)];
      const handX = a.rest[0] - attack * (7 + (i % 4) * 2) + hit * (8 + i * .4) + side * release * (8 + i % 3 * 5);
      const handY = lerp(a.rest[1] + Math.sin(time * 1.6 + i) * .35, .8, release);
      const handZ = a.rest[2] + attack * 8 + hit * (i % 2 ? 10 : -10) + release * (i % 2 ? 9 : -8);
      const handAt: Pt = [handX, handY, handZ];
      const elbow: Pt = [(shoulder[0] + handAt[0]) * .5 + a.elbowBias, Math.max(2, (shoulder[1] + handAt[1]) * .5 - 8 * (1 - release)), (shoulder[2] + handAt[2]) * .5 - 3];
      reach(a.upper, shoulder, elbow, 27); reach(a.lower, elbow, handAt, 27);
      a.upper.scale.x = a.upper.scale.z = a.lower.scale.x = a.lower.scale.z = 1.18;
      a.palm.position.set(...handAt); a.palm.quaternion.copy(a.lower.quaternion); a.palm.scale.set(1 + attack * .15, 1 + attack * .1, 1);
    });

    props.forEach((p, i) => {
      const fly = ease(.08 + i * .018, .52 + i * .02, dying);
      const fall = ease(.52 + i * .02, .96, dying);
      const t = Math.min(1, fly + fall * .55);
      p.group.position.set(lerp(p.base[0], p.target[0], t), lerp(p.base[1], p.target[1], t) + Math.sin(Math.PI * Math.min(1, fly)) * (35 + i * 2), lerp(p.base[2], p.target[2], t));
      p.group.rotation.y += .01 * Math.sin(time * 2 + i);
      p.group.rotation.x = Math.sin(time * 1.5 + i) * dying * p.spin;
    });
    drops.forEach((d, i) => {
      const fly = ease(.04 + (i % 8) * .018, .52 + (i % 8) * .02, dying);
      const fall = ease(.48 + (i % 7) * .02, .96, dying);
      const t = Math.min(1, fly + fall * .58);
      d.mesh.position.set(lerp(d.base[0], d.target[0], t), lerp(d.base[1], d.target[1], t) + Math.sin(Math.PI * Math.min(1, fly)) * d.peak, lerp(d.base[2], d.target[2], t));
      d.mesh.scale.setScalar(.1 + .9 * ease(.03, .25, dying));
      d.mesh.rotation.set(time * d.spin + i, time * d.spin * .63 + i * .4, time * d.spin * .41 + i * .2);
    });
  } };
} };
