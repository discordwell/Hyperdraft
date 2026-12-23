import * as T from 'three';
import { paint, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import { sculpt } from '../sculpt.ts';
import { ballOf, ease, eyeSkin, flesh, lerp, once, reach, skinned, type Figure } from './kit.ts';

/** Old No is the undercity's municipal god, a wet hulk wearing the sign that made him. */
const TALL = 190;

const point = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const addMesh = (parent: T.Object3D, geo: T.BufferGeometry, material: T.Material, at: Pt = [0, 0, 0]): T.Mesh => {
  const mesh = new T.Mesh(geo, material);
  mesh.position.set(...at); mesh.frustumCulled = false; parent.add(mesh);
  return mesh;
};

// The single hide is broad enough to read at stage distance, with a heavy belly and a hunched shoulder hump.
const hideGeo = once(() => sculpt({ k: 9, of: [
  { at: [7, 47, 0], r: [82, 48, 43], turn: [0, .03, -.03] },
  { at: [13, 84, -2], r: [69, 54, 41], turn: [-.11, .02, .02] },
  { at: [18, 119, -5], r: [56, 43, 37], turn: [-.18, .05, 0] },
  { at: [46, 121, -14], r: [42, 34, 31], turn: [-.2, .08, -.08] },
  { at: [-42, 118, -10], r: [39, 31, 29], turn: [-.1, -.12, .06] },
  { at: [-28, 111, 1], r: [45, 39, 34], turn: [.1, -.18, .05] },
  { at: [0, 20, 2], r: [65, 25, 35] },
  { a: [-72, 27, 0], b: [-62, 86, 2], ra: 21, rb: 17 },
  { a: [68, 28, -3], b: [73, 86, -4], ra: 22, rb: 17 },
] }, { cell: 3.35, shade: 12, carve: (x, y, z) => {
  const a = Math.atan2(x, z);
  const belly = Math.sin(a * 7 + y * .075) * 1.25 + Math.sin(a * 15 - y * .13) * .52;
  const wetFold = Math.sin(y * .27 + z * .12 + Math.sin(a * 3) * 2.4) * .52;
  return belly * (1 - ease(112, 166, y)) + wetFold * ease(4, 112, y);
}, cut: (x, y, z) => 1.2 - y + Math.max(0, Math.sin(x * .14 + z * .09) * 1.6) }));

const armUpperGeo = once(() => sculpt({ k: 5, of: [{ a: [0, 0, 0], b: [0, 29, 0], ra: 10.2, rb: 8.2 }] }, {
  cell: 2.35, shade: 8, carve: (x, y, z) => Math.sin(y * .48 + Math.atan2(x, z) * 4) * .55,
}));
const armLowerGeo = once(() => sculpt({ k: 5, of: [
  { a: [0, 0, 0], b: [0, 31, 0], ra: 8.6, rb: 7.2 },
  { a: [0, 22, -2], b: [0, 34, -4], ra: 7.8, rb: 5.2 },
] }, { cell: 2.2, shade: 7, carve: (x, y, z) => Math.sin(y * .6 + Math.atan2(x, z) * 5) * .5 }));
const fistGeo = once(() => sculpt({ k: 5, of: [
  { at: [0, 2, 0], r: [12, 10, 10] },
  { a: [-7, 1, 3], b: [7, 1, 3], ra: 5.5, rb: 5.5 },
] }, { cell: 2, shade: 7, carve: (x, y, z) => Math.sin(Math.atan2(x, z) * 6 + y * .4) * .55 }));

const skin = once(() => flesh({
  dye: 0x293337, deep: 0x100b16, wet: .78,
  bend: `
    float breathing=1.-dead;
    p.x+=sin(time*1.43+Q.y*.031+Q.z*.018)*1.45*breathing;
    p.z+=sin(time*1.07+Q.x*.041)*.95*breathing;
    p.x+=a*(-7.-Q.y*.018)+h*(8.+Q.y*.012);
    p.z+=a*3.2;
  `,
  mark: `
    float blotch=.5+.5*sin(Q.x*.081+sin(Q.y*.047)*2.1+Q.z*.11);
    blotch*=.5+.5*sin(Q.z*.19-Q.y*.067);
    dye=mix(dye,vec3(.075,.105,.11),smoothstep(.62,.88,blotch)*.52);
    dye=mix(dye,vec3(.23,.12,.17),smoothstep(.72,.94,sin(Q.y*.11+Q.x*.15)*.5+.5)*.18);
    wet=clamp(wet+.13*smoothstep(.52,.92,blotch),0.,1.);
  `,
}));
const throatSkin = once(() => flesh({ dye: 0x191521, deep: 0x030207, wet: 1 }));

// The face is a raised enamel ring, with the empty darkness kept as its own piece behind the slash.
const faceRingBack = once(() => new T.TorusGeometry(47.5, 9.8, 8, 36));
const faceRing = once(() => new T.TorusGeometry(47.5, 7.1, 8, 36));
const throatRing = once(() => new T.TorusGeometry(30, 2.2, 7, 28));
const throatGeo = once(() => sculpt({ k: 5, of: [{ at: [0, 0, 0], r: [39, 40, 5.6] }] }, { cell: 2.5, shade: 8 }));
/** Two people's eyes, and a great many of them. */
const LOOKS = [0xd9821c, 0x4fa04a].map((c) => once(() => eyeSkin(c)));
const toothGeo = once(() => new T.ConeGeometry(3.5, 12, 6));

// Repeated street furniture shares its geometry. Their different scales and angles make the pile feel accumulated.
const streetPlateGeo = once(() => {
  const shape = new T.Shape();
  shape.moveTo(-.5, -.34); shape.lineTo(.5, -.34); shape.lineTo(.5, .34); shape.lineTo(-.5, .34); shape.closePath();
  return new T.ExtrudeGeometry(shape, { depth: 2.8, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelSegments: 1 });
});
const streetBarGeo = once(() => new T.BoxGeometry(1, .13, 1));
const streetPostGeo = once(() => new T.CylinderGeometry(2, 2.8, 66, 8));
const chainGeo = once(() => new T.TorusGeometry(4, 1.25, 6, 12));
const barnacleGeo = once(() => new T.SphereGeometry(1, 9, 6));
const gripGeo = once(() => new T.CylinderGeometry(1.7, 1.35, 13, 7));

function streetSign(parent: T.Object3D, x: number, y: number, z: number, width: number, height: number, angle: number, metal: T.Material, stripe: T.Material): T.Group {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.z = angle; parent.add(g);
  const plate = addMesh(g, streetPlateGeo(), metal); plate.scale.set(width, height, 1);
  const dark = addMesh(g, streetBarGeo(), paint(P.tomb), [0, 0, 3.1]); dark.scale.set(width * .86, height * .18, 1);
  const bar = addMesh(g, streetBarGeo(), stripe, [0, 0, 4]); bar.scale.set(width * .72, height * .1, 1);
  const post = addMesh(g, streetPostGeo(), paint(P.iron), [0, -height * .62, -1.5]);
  post.rotation.z = -.03;
  return g;
}

function chain(parent: T.Object3D, from: Pt, to: Pt, count: number, material: T.Material): void {
  for (let i = 0; i < count; i++) {
    const t = (i + .5) / count, at = point(from, to, t), link = addMesh(parent, chainGeo(), material, at);
    link.rotation.set((i & 1) ? .9 : 0, (i & 1) ? .35 : 0, (i & 1) ? .45 : 0);
    link.scale.setScalar(1 + (i % 3) * .08);
  }
}

type Arm = {
  readonly shoulder: Pt; readonly elbow: Pt; readonly hand: Pt;
  readonly strikeElbow: Pt; readonly strikeHand: Pt; readonly phase: number;
  readonly upper: T.Group; readonly lower: T.Group; readonly fist: T.Group;
};

function makeArm(parent: T.Object3D, at: { shoulder: Pt; elbow: Pt; hand: Pt; strikeElbow: Pt; strikeHand: Pt; phase: number }, material: T.Material): Arm {
  const upper = new T.Group(), lower = new T.Group(), fist = new T.Group();
  parent.add(upper, lower, fist);
  skinned(upper, armUpperGeo(), material); skinned(lower, armLowerGeo(), material); skinned(fist, fistGeo(), material);
  return { ...at, upper, lower, fist };
}

export const oldNo = { tall: TALL, make(rank: number): Figure {
  const root = new T.Group(), turned = new T.Group(), body = new T.Group();
  turned.rotation.y = -.3;
  root.add(turned); turned.add(body);
  skinned(body, hideGeo(), skin());

  // Rusted sign pile, chains and barnacles establish the municipal history before the face is read.
  const iron = paint(P.iron), rust = paint(P.bronze), red = paint(0xd12a34), darkRed = paint(0x4a101b);
  const signs = new T.Group(); body.add(signs);
  const signSpecs: readonly [number, number, number, number, number, number][] = [
    [-66, 125, 40, 1.2, .9, -.24], [-69, 91, 44, 1.1, .72, .13], [-60, 57, 46, .92, .76, -.18],
    [70, 146, 37, .9, .82, .25], [78, 111, 43, 1.15, .75, -.12], [72, 73, 46, .92, .7, .22],
    [-31, 166, 30, .78, .62, .42], [36, 160, 34, .82, .65, -.36], [-8, 176, 31, .62, .55, .18],
    [45, 49, 43, .68, .52, .49], [-37, 29, 45, .72, .58, -.32], [88, 83, 35, .62, .53, -.18],
  ];
  for (const [i, [x, y, z, w, h, angle]] of signSpecs.entries()) {
    const s = streetSign(signs, x, y, z, w * 28, h * 22, angle, i % 3 === 0 ? rust : iron, i % 3 === 0 ? red : darkRed);
    s.rotation.x = (x % 2) * .06;
  }
  const signRest = signs.children.map((sign) => sign.position.clone());
  const chains = new T.Group(); body.add(chains);
  chain(chains, [-74, 165, 39], [-70, 28, 46], 8, iron);
  chain(chains, [-39, 172, 42], [-22, 31, 49], 7, rust);
  chain(chains, [47, 169, 38], [69, 30, 46], 8, iron);
  chain(chains, [80, 137, 44], [42, 48, 49], 6, rust);
  chain(chains, [-5, 166, 45], [12, 77, 49], 6, iron);
  const barnacles = new T.Group(); body.add(barnacles);
  const barnacleMats = [paint(P.moss), paint(P.aged), paint(P.teal)];
  const barnaclesAt: readonly [number, number, number, number][] = [
    [-59, 42, 40, 4.2], [-42, 78, 42, 3.1], [-27, 53, 45, 2.7], [-16, 101, 40, 3.7],
    [13, 67, 44, 3], [31, 97, 42, 4.4], [48, 57, 43, 3.2], [60, 91, 39, 2.8],
    [-2, 147, 30, 2.8], [35, 130, 31, 3.3], [-61, 113, 35, 2.4], [66, 40, 38, 3.5],
  ];
  barnaclesAt.forEach(([x, y, z, size], i) => {
    const b = addMesh(barnacles, barnacleGeo(), barnacleMats[i % barnacleMats.length]!, [x, y, z]);
    b.scale.set(size * .8, size, size * .55); b.rotation.z = (i % 3 - 1) * .4;
  });

  // The prohibition face is in front of the hide so the red ring reads before its detail does.
  const face = new T.Group(); face.position.set(-1, 132, 47); root.add(face);
  addMesh(face, throatGeo(), throatSkin());
  const throat = new T.Group(); face.add(throat);
  addMesh(throat, throatRing(), darkRed, [0, 0, 6]);
  const innerRing = addMesh(throat, throatRing(), darkRed, [0, 0, 6]); innerRing.scale.setScalar(.74);
  addMesh(face, faceRingBack(), new T.MeshBasicMaterial({ color: 0x06050b, side: T.DoubleSide }), [0, 0, 1]);
  const enamel = addMesh(face, faceRing(), red, [0, 0, 7]);
  const rustScars = new T.Group(); face.add(rustScars);
  for (const [x, y, sx, sy, spin] of [[-42, 15, 1.1, .7, -.4], [30, 35, .8, 1.5, .2], [46, -17, 1.3, .65, .5], [-12, -46, .8, 1.2, -.15]] as const) {
    const scar = addMesh(rustScars, barnacleGeo(), rust, [x, y, 9]); scar.scale.set(3.3 * sx, 2.1 * sy, 1.1); scar.rotation.z = spin;
  }
  // Teeth point toward the throat centre. The bar is deliberately a separate falling object.
  const teeth = new T.Group(); face.add(teeth);
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2 + .12, radius = i % 2 ? 26 : 32;
    const tooth = addMesh(teeth, toothGeo(), paint(P.bone), [Math.sin(a) * radius, Math.cos(a) * radius, 13]);
    tooth.rotation.z = a + Math.PI; tooth.scale.setScalar(i % 2 ? .86 : 1);
  }
  // Whoever he has already said it to is looking out.
  const eyes = ([[-13, 12, 12, 8.5], [10, 15, 10, 11], [17, -13, 12, 6.5], [-17, -12, 10, 5]] as const).map(([x, y, z, r], i) => {
    const eye = skinned(face, ballOf(), LOOKS[i % 2]!(), x, y, z); eye.scale.setScalar(r);
    return { eye, r, x };
  });
  // The throat's trapped wind is geometry, invisible until the prohibition bar breaks.
  const windMat = new T.MeshBasicMaterial({ color: 0xa5e9ff, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide });
  const wind = new T.Group(); face.add(wind);
  for (let i = 0; i < 5; i++) {
    const ray = addMesh(wind, new T.ConeGeometry(2.1 + i * .35, 25 + i * 4, 6), windMat, [(i - 2) * 7, (i % 2 ? 1 : -1) * (4 + i), 16]);
    ray.rotation.z = (i - 2) * .26; ray.rotation.x = Math.PI / 2;
  }
  // Not the face's own: it falls off it, and lies where it lands.
  const bar = new T.Group(); root.add(bar);
  const barPath: Pt[] = [[-40, 23, 14], [40, -22, 14]];
  const barDark = new T.Mesh(new T.CylinderGeometry(9.2, 9.2, 1, 12), paint(P.tomb));
  barDark.position.set(0, .5, 17); barDark.scale.y = Math.hypot(barPath[1]![0] - barPath[0]![0], barPath[1]![1] - barPath[0]![1]);
  barDark.rotation.z = Math.atan2(barPath[1]![0] - barPath[0]![0], barPath[1]![1] - barPath[0]![1]) + Math.PI / 2;
  barDark.scale.x = barDark.scale.z = 1; bar.add(barDark);
  const barRed = new T.Mesh(new T.CylinderGeometry(8.4, 8.4, 1, 12), red);
  barRed.position.set(0, .5, 19.4); barRed.scale.y = barDark.scale.y; barRed.rotation.copy(barDark.rotation); barRed.scale.x = barRed.scale.z = 1; bar.add(barRed);

  // Six arms have different lengths and different ideas of where a hand belongs.
  const arms: Arm[] = [
    makeArm(body, { shoulder: [-55, 112, 13], elbow: [-63, 87, 30], hand: [-68, 76, 45], strikeElbow: [-76, 76, 39], strikeHand: [-91, 60, 53], phase: .2 }, skin()),
    makeArm(body, { shoulder: [58, 113, 8], elbow: [72, 91, 27], hand: [86, 71, 43], strikeElbow: [76, 79, 32], strikeHand: [89, 62, 46], phase: 1.4 }, skin()),
    makeArm(body, { shoulder: [-64, 78, 10], elbow: [-70, 57, 28], hand: [-77, 34, 40], strikeElbow: [-81, 49, 32], strikeHand: [-91, 28, 45], phase: 2.3 }, skin()),
    makeArm(body, { shoulder: [68, 75, 7], elbow: [79, 52, 29], hand: [88, 32, 41], strikeElbow: [83, 47, 33], strikeHand: [92, 25, 45], phase: 3.5 }, skin()),
    makeArm(body, { shoulder: [-38, 137, 0], elbow: [-54, 139, 26], hand: [-72, 145, 41], strikeElbow: [-64, 126, 36], strikeHand: [-83, 112, 48], phase: 4.2 }, skin()),
    makeArm(body, { shoulder: [42, 137, -1], elbow: [61, 142, 24], hand: [80, 150, 37], strikeElbow: [67, 125, 34], strikeHand: [86, 111, 47], phase: 5.1 }, skin()),
  ];

  // The oldest signpost is the hammer. Its head is at the lower end, already almost at the floor on impact.
  const club = new T.Group(); body.add(club);
  addMesh(club, new T.CylinderGeometry(3.1, 4.2, 49, 9), paint(P.rubbed), [0, -24, 0]);
  const clubHead = addMesh(club, streetPlateGeo(), rust, [0, -43, 0]); clubHead.scale.set(29, 17, 1.1);
  const clubStripe = addMesh(club, streetBarGeo(), red, [0, -43, 3.2]); clubStripe.scale.set(22, 2.4, 1.1);
  // Three thick knuckles curl around each held post so the grip is legible at stage distance.
  const clubGrip = new T.Group(), malletGrip = new T.Group(); body.add(clubGrip, malletGrip);
  for (const g of [clubGrip, malletGrip]) {
    for (let i = -1; i <= 1; i++) {
      const finger = addMesh(g, gripGeo(), skin(), [i * 4.1, -2.5 + Math.abs(i) * 1.2, 5]);
      finger.rotation.z = i * .16;
    }
  }
  const mallet = new T.Group(); body.add(mallet);
  addMesh(mallet, new T.CylinderGeometry(3, 4, 58, 9), paint(P.bark), [0, -28, 0]);
  const malletHead = addMesh(mallet, new T.BoxGeometry(27, 15, 16), paint(P.tomb), [0, -55, 0]);
  malletHead.rotation.z = .08;
  addMesh(mallet, new T.BoxGeometry(18, 3, 18), rust, [0, -55, 8]);

    // A few deep, almost black wet folds keep the belly from reading as a clean painted panel.
  const folds = new T.Group(); body.add(folds);
  const foldMat = paint(0x0b1017);
  const foldPaths: readonly Pt[][] = [
    [[-50, 23, 43], [-54, 42, 46], [-47, 67, 45], [-51, 88, 39]],
    [[-28, 19, 46], [-23, 38, 48], [-29, 59, 46], [-22, 82, 41]],
    [[-5, 18, 47], [2, 38, 49], [-1, 61, 47], [5, 89, 40]],
    [[20, 19, 46], [25, 40, 48], [18, 63, 45], [25, 91, 39]],
    [[45, 24, 42], [42, 43, 45], [49, 66, 42], [44, 88, 36]],
  ];
  for (const path of foldPaths) {
    const curve = new T.CatmullRomCurve3(path.map(([x, y, z]) => new T.Vector3(x, y, z)));
    addMesh(folds, new T.TubeGeometry(curve, 10, 1.05, 5, false), foldMat);
  }

  const sway = rank * 1.77;
  return { root, pose({ time, attack, hit, dying }) {
    const breath = Math.sin(time * 1.25 + sway), collapse = ease(.16, .96, dying), roll = ease(.48, .98, dying), alive = 1 - collapse;
    body.position.set(-2.5 * breath * alive - 8.5 * attack + 10 * hit, -2.5 * collapse, 1.8 * Math.sin(time * .77 + sway) * alive + 2.5 * attack);
    body.rotation.set((.035 * Math.sin(time * .53 + sway) - .18 * hit) * alive, .015 * Math.sin(time * .41), (.026 * breath + .08 * hit) * alive);
    body.scale.set(1 + .08 * collapse, 1 - .78 * collapse, 1 + .17 * collapse);
    signs.rotation.z = (.03 * Math.sin(time * 1.7 + 2) + .22 * hit) * alive;
    signs.position.set(-1.5 * hit, -15 * collapse, 2.2 * attack);
    signs.children.forEach((sign, i) => {
      const fall = ease(.18 + i * .035, .42 + i * .055, dying), rest = signRest[i]!;
      sign.rotation.x = (i % 2 ? -1 : 1) * fall * (1.1 + (i % 3) * .16);
      sign.rotation.y = (i % 3 - 1) * fall * .45;
      sign.position.set(rest.x + (i % 2 ? 1 : -1) * fall * (4 + i * .5), rest.y - fall * (10 + i * 2.2), rest.z);
    });
    chains.rotation.z = (.05 * Math.sin(time * 1.9 + 1) + .18 * hit) * alive;
    chains.position.y = -18 * collapse;
    barnacles.rotation.z = .018 * Math.sin(time * 1.4 + sway) * alive;

    const strike = attack;
    for (const [i, arm] of arms.entries()) {
      const k = i === 0 ? strike : strike * .22;
      const twitch = Math.sin(time * (1.1 + i * .07) + arm.phase) * .9 * alive;
      const shoulder = point(arm.shoulder, [arm.shoulder[0] * .93, 8, arm.shoulder[2] + 5], collapse);
      const elbowBase = point(arm.elbow, arm.strikeElbow, k);
      const handBase = point(arm.hand, arm.strikeHand, k);
      const elbow = point(elbowBase, [arm.shoulder[0] * .88, 13, arm.shoulder[2] + 5], collapse);
      const hand = point(handBase, [arm.hand[0] * .84, 5, arm.hand[2] + 9], collapse);
      elbow[0] += twitch; hand[0] += twitch * .55;
      reach(arm.upper, shoulder, elbow, 29); reach(arm.lower, elbow, hand, 31);
      arm.upper.scale.x = arm.upper.scale.z = arm.lower.scale.x = arm.lower.scale.z = 1;
      arm.fist.position.set(...hand); arm.fist.rotation.set(.2 * hit, .1 * Math.sin(time + arm.phase), .12 * hit);
      if (i === 0) {
        club.position.set(...hand); club.rotation.set(.04 * hit, .05 * Math.sin(time * 2), lerp(-.12, -.42, strike) + .12 * hit);
        clubGrip.position.set(...hand); clubGrip.rotation.copy(club.rotation);
      }
      if (i === 5) {
        mallet.position.set(...hand); mallet.rotation.set(0, .05 * Math.sin(time * 1.5), -.35 + .18 * strike);
        malletGrip.position.set(...hand); malletGrip.rotation.copy(mallet.rotation);
      }
    }

    eyes.forEach(({ eye, r, x }, i) => {
      const look = Math.sin(Math.floor(time * .7 + i * .37) * 5.3 + i * 2);
      eye.rotation.set(.12 * look, lerp(.35 * look, -.45, Math.max(attack, .4)), 0);
      eye.scale.set(r, r * Math.max(.08, 1 - hit - Math.max(0, Math.sin(time * .9 + i * 2.1)) ** 40 - ease(.3, .5, dying)), r);
      eye.position.x = x + .6 * Math.sin(time * .8 + i);
    });
    const gong = hit * Math.sin(time * 35);
    face.position.set(-1 - 8 * attack + 10 * hit + 18 * roll, 132 - 116 * roll, 47 + 8 * attack + gong * .45);
    face.rotation.set(1.43 * roll + gong * .012, .12 * roll, .12 * hit + .17 * roll);
    face.scale.setScalar(1 - .05 * roll);
    wind.scale.set(1 + 2.8 * roll, 1 + 2.2 * roll, 1 + 3.5 * roll);
    wind.position.z = 12 * roll;
    windMat.opacity = .78 * ease(.2, .55, dying) * (1 - ease(.8, 1, dying));
    const off = Math.min(1, Math.max(0, (dying - .08) / .2)), hop = Math.sin(Math.PI * Math.min(1, Math.max(0, (dying - .28) / .12)));
    bar.position.set(-1 - 8 * attack + 10 * hit - 6 * off, lerp(132, 10, off * off) + 16 * hop, 47 + 8 * attack + gong * .45 + 16 * off);
    bar.rotation.z = lerp(gong * .008 + .12 * hit, 1.03, off * off) + .2 * hop;
    enamel.scale.setScalar(1 + .025 * hit + .02 * Math.sin(time * 29) * hit);
  } };
} };
