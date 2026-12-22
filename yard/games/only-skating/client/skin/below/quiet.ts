import * as T from 'three';
import { sculpt } from '../sculpt.ts';
import { ease, flesh, lerp, once, reach, skinned, type Figure } from './kit.ts';
import type { Pt } from '../materials.ts';

/** Quiet Please is a librarian whose body has become a stack of listening organs and old cloth. */
const TALL = 122;

const cloth = once(() => flesh({
  dye: 0x80766f, deep: 0x22161b, wet: .18,
  bend: `
    float d=smoothstep(.24,.94,dead);
    float sway=sin(time*1.7+p.y*.075)*(.55+.8*a+1.1*h)*(1.-d);
    p.x+=sway*(.35+.65*smoothstep(8.,92.,p.y));
    p.z+=sin(time*1.13+p.x*.13)*.35*(1.-d);
    float heap=4.2+5.5*exp(-dot(p.xz,p.xz)*.0025)+2.2*sin(atan(p.x,p.z)*6.+p.y*.13);
    p.y=mix(p.y,max(.7,heap+1.8*sin(p.x*.4+time*2.)),d);
    p.x+=d*sin(p.y*.32+time*4.)*2.4;
    p.z-=d*smoothstep(24.,90.,Q.y)*3.;`,
  mark: `
    float fold=.5+.5*sin(Q.y*.43+sin(Q.x*.22)*1.7+sin(Q.z*.31));
    float seam=smoothstep(.18,.72,abs(sin(atan(Q.x,Q.z)*8.+Q.y*.035)));
    dye=mix(dye,vec3(.34,.29,.28),fold*.13*(1.-seam));
    dye=mix(dye,vec3(.18,.12,.14),seam*.16*(1.-smoothstep(2.,16.,Q.y)));
    float dust=smoothstep(.18,.42,texture2D(grit,Q.xy*.009+Q.z*vec2(.003,-.004)).b-.5+.09*sin(Q.y*.12));
    dye=mix(dye,vec3(.27,.24,.23),dust*.16);`,
}));
const fleshGrey = once(() => flesh({ dye: 0xc66a7b, deep: 0x391523, wet: .82,
  mark: `dye*=vec3(1.12,.78,.9); float bruise=smoothstep(.38,.64,texture2D(grit,Q.xy*.021+Q.z*.013).r-.5); dye=mix(dye,vec3(.39,.20,.25),bruise*.16);` }));
const headMat = once(() => flesh({ dye: 0xc66a7b, deep: 0x391523, wet: .82,
  bend: `
    float pulse=smoothstep(.04,.28,dead)*(1.-smoothstep(.36,.72,dead));
    float ripple=sin(p.y*1.15+time*16.)*.65+sin(p.x*1.7-time*11.)*.35;
    p.x+=ripple*pulse*1.4; p.z+=sin(p.y*.72-time*13.)*pulse*1.1;
    p*=1.+pulse*.12;`,
  mark: `dye*=vec3(1.12,.78,.9); float bruise=smoothstep(.38,.64,texture2D(grit,Q.xy*.021+Q.z*.013).r-.5); dye=mix(dye,vec3(.39,.20,.25),bruise*.16);` }));
const wetEar = once(() => flesh({ dye: 0xc36f7e, deep: 0x431522, wet: .98,
  mark: `float rim=smoothstep(.25,.9,abs(sin(Q.y*.6+Q.x*1.7))); dye=mix(dye,vec3(.56,.24,.29),rim*.18);` }));
const earHole = once(() => flesh({ dye: 0x401823, deep: 0x11070d, wet: .8,
  mark: `dye*=.62+texture2D(grit,Q.xy*.05).g*.22;` }));
const hairMat = once(() => flesh({ dye: 0x302a31, deep: 0x0d0a12, wet: .3,
  mark: `dye*=.68+.28*texture2D(grit,Q.xy*.017+Q.z*.02).g;` }));
const brass = once(() => flesh({ dye: 0x9c7945, deep: 0x2e1c1e, wet: .65,
  mark: `dye*=.78+.28*texture2D(grit,Q.xy*.025).r;` }));

const dress = once(() => sculpt({ k: 7, of: [
  { a: [0, 3, 0], b: [0, 64, -1], ra: 18, rb: 14 },
  { a: [0, 53, -1], b: [0, 87, -4], ra: 14.5, rb: 10.5 },
  { a: [-11, 84, -4], b: [11, 84, -4], ra: 8.5, rb: 8.5 },
  { a: [0, 78, 3], b: [0, 101, 4], ra: 10.5, rb: 7.2 },
  { a: [-7, 91, 1], b: [7, 91, 1], ra: 5.5, rb: 5.5 },
] }, { cell: 1.9, shade: 9, cut: (_x, y) => 1.2-y,
  carve: (x, y, z) => {
    const a = Math.atan2(x, z), hem = 1-ease(48, 93, y), collar = ease(86, 101, y);
    return Math.sin(a*10+y*.018)*1.1*hem + Math.sin(a*18-y*.035)*.42*hem +
      Math.sin(y*.47+z*.25+a*2)*.42*(1-collar) + Math.sin(a*7+y*.22)*.45*collar;
  },
}));

const head = once(() => sculpt({ k: 4, of: [
  // The face is deliberately one stretched, mouthless plane of flesh.
  { at: [0, 0, 0], r: [10.4, 13.1, 6.7], turn: [0, .06, 0] },
  { a: [0, -11, 0], b: [0, -2, -1], ra: 7.2, rb: 8.2 },
] }, { cell: 1.35, shade: 7, carve: (x, y, z) => .25*Math.sin(y*.55+z*.18)+.18*Math.sin(x*.8-y*.12) }));

const bun = once(() => sculpt({ k: 4, of: [
  { at: [0, 0, 0], r: [7.6, 5.7, 5.3] },
  { a: [-5, -1, 1], b: [5, 1, 1], ra: 3.3, rb: 3.3 },
] }, { cell: 1.25, shade: 6, carve: (x, y, z) => Math.sin(Math.atan2(x, z)*9+y*.3)*.45 }));

const collar = once(() => sculpt({ k: 4, of: [
  { a: [-7, 0, 0], b: [-5, 11, 0], ra: 3.2, rb: 2.4 },
  { a: [7, 0, 0], b: [5, 11, 0], ra: 3.2, rb: 2.4 },
  { a: [-6, 7, 1], b: [6, 7, 1], ra: 2.1, rb: 2.1 },
] }, { cell: 1.2, shade: 5, carve: (x, y) => Math.sin(x*.8+y*.35)*.3 }));

const upperSleeve = once(() => sculpt({ k: 4, of: [{ a: [0, 0, 0], b: [0, 28, 0], ra: 6.5, rb: 5.6 }] }, { cell: 1.35, shade: 6,
  carve: (x, y, z) => Math.sin(y*.65+Math.atan2(x,z)*2.4)*.5 }));
const lowerSleeve = once(() => sculpt({ k: 4, of: [
  { a: [0, 0, 0], b: [0, 28, 0], ra: 5.8, rb: 4.8 },
  { a: [0, 18, -2], b: [0, 30, -8], ra: 5, rb: 3.7 },
] }, { cell: 1.3, shade: 6, carve: (x, y, z) => Math.sin(y*.54+Math.atan2(x,z)*3)*.65 }));

const hand = once(() => sculpt({ k: 5, of: [
  { at: [0, 0, 0], r: [5.1, 4.3, 3.2] },
  { a: [-3.2, 1.5, 0], b: [-8, 14, .2], ra: 1.55, rb: 1.05 },
  { a: [-1.1, 2.4, 0], b: [-2.6, 17, .4], ra: 1.7, rb: 1.08 },
  { a: [1.1, 2.4, 0], b: [2.6, 17, .4], ra: 1.7, rb: 1.08 },
  { a: [3.2, 1.5, 0], b: [8, 13, .2], ra: 1.55, rb: 1.05 },
  { a: [3.8, -1, 0], b: [9, -5, 1], ra: 1.6, rb: .9 },
] }, { cell: 1.05, shade: 5, carve: (x, y, z) => Math.sin(Math.atan2(x,z)*7+y*.3)*.22 }));
const shushHand = once(() => sculpt({ k: 5, of: [
  { at: [0, 0, 0], r: [4.6, 3.9, 3.1] },
  // One thick index is the sign. The other fingers stay curled close to the palm.
  { a: [0, 2, 0], b: [0, 21, .2], ra: 2.05, rb: 1.45 },
  { a: [-2.8, 1, 0], b: [-5.8, 8, .3], ra: 1.35, rb: .9 },
  { a: [2.8, 1, 0], b: [5.8, 7, .3], ra: 1.35, rb: .9 },
  { a: [3.5, -1, 0], b: [7.2, -4, 1], ra: 1.45, rb: .85 },
] }, { cell: 1.05, shade: 5, carve: (x, y, z) => Math.sin(Math.atan2(x,z)*7+y*.3)*.22 }));

const earGeo = once(() => {
  // A heavy loop makes an ear legible at stage scale, while its central opening stays black.
  const g = new T.TorusGeometry(2.25, 1.12, 8, 20, 5.2);
  g.setAttribute('ao', new T.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(1), 1));
  return g;
});
const holeGeo = once(() => sculpt({ k: 2, of: [{ at: [0, .2, 0], r: [1.45, 2.3, .38] }] }, { cell: .8, shade: 3 }));

// Torus frames carry their own AO attribute so the flesh shader can shade them like everything else.
const frameGeo = once(() => {
  const g = new T.TorusGeometry(3.35, .55, 8, 24);
  g.setAttribute('ao', new T.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(1), 1));
  return g;
});
const chainGeo = once(() => sculpt({ k: 2, of: [
  { a: [-3.3, 0, 0], b: [3.3, 0, 0], ra: .42, rb: .42 },
  { a: [-3.3, 0, 0], b: [-4.5, -16, -1], ra: .4, rb: .28 },
  { a: [3.3, 0, 0], b: [4.5, -16, -1], ra: .4, rb: .28 },
] }, { cell: .7, shade: 3 }));

type Ear = { g: T.Group; phase: number; drop: number; base: Pt; rot: Pt; size: number };
type Limb = { s: number; a: T.Group; b: T.Group; hand: T.Group; shush: boolean; ears: Ear[] };

function addEar(parent: T.Object3D, at: Pt, rot: Pt, scale = 1, phase = 0, drop = 0): Ear {
  const g = new T.Group(); g.position.set(...at); g.rotation.set(...rot); g.scale.set(scale, scale*1.35, scale); parent.add(g);
  skinned(g, earGeo(), wetEar());
  const hole = new T.Group(); hole.position.z = .56; skinned(hole, holeGeo(), earHole()); g.add(hole);
  return { g, phase, drop, base: [...at] as Pt, rot: [...rot] as Pt, size: scale };
}
function point(a: Pt, b: Pt, t: number): Pt { return [lerp(a[0],b[0],t), lerp(a[1],b[1],t), lerp(a[2],b[2],t)]; }

export const quiet = { tall: TALL, make(rank: number): Figure {
  const root = new T.Group(), turned = new T.Group(), body = new T.Group();
  // Local +z is the face. The negative yaw turns the librarian toward the skater on the left.
  turned.rotation.y = -.62; root.add(turned); turned.add(body);

  const dressMesh = skinned(body, dress(), cloth());
  const headGroup = new T.Group(); headGroup.position.set(0, 101, 6); body.add(headGroup);
  skinned(headGroup, head(), headMat());
  const bunGroup = new T.Group(); bunGroup.position.set(0, 10, -4.6); headGroup.add(bunGroup); skinned(bunGroup, bun(), hairMat());
  const collarGroup = new T.Group(); collarGroup.position.set(0, 87, 4); body.add(collarGroup); skinned(collarGroup, collar(), cloth());

  // The spectacles are intentionally plain and oversized so they survive the distant stage view.
  const glasses = new T.Group(); glasses.position.set(0, 2.4, 7.15); headGroup.add(glasses);
  for (const s of [-1, 1]) { const ring = new T.Group(); ring.position.x = s*4.15; ring.scale.setScalar(1.08); skinned(ring, frameGeo(), brass()); glasses.add(ring); }
  skinned(glasses, chainGeo(), brass());

  const ears: Ear[] = [];
  // Large ears make the blank face uncanny at a glance, while small ones climb onto the neck and shoulders.
  const headEars: [Pt, Pt, number][] = [
    [[0, 10.5, .4], [0, 0, 0], 1.0], [[-8.9, 7.2, 1.1], [0, 0, -.72], 1.05], [[8.9, 7.2, 1.1], [0, 0, .72], 1.05],
    [[-10.1, 1.0, .8], [0, 0, -1.05], .92], [[10.1, 1.0, .8], [0, 0, 1.05], .92],
    [[-8.3, -5.6, .5], [0, 0, -.9], .82], [[8.3, -5.6, .5], [0, 0, .9], .82],
    [[-4.8, -10.0, -.2], [0, 0, -.38], .72], [[4.8, -10.0, -.2], [0, 0, .38], .72],
  ];
  headEars.forEach(([at, rot, sc], i) => ears.push(addEar(headGroup, at, rot, sc, i*.71, .35+i*.045)));
  const neckEars: [Pt, Pt, number][] = [
    [[-10.5, 94, 6], [0, 0, -.85], .92], [[10.5, 94, 6], [0, 0, .85], .92],
    [[-12.6, 87, 8], [0, 0, -.65], .84], [[12.6, 87, 8], [0, 0, .65], .84],
    [[-8.3, 82, 9], [0, 0, -.4], .72], [[8.3, 82, 9], [0, 0, .4], .72],
  ];
  neckEars.forEach(([at, rot, sc], i) => ears.push(addEar(body, at, rot, sc, 8+i*.63, .55+i*.06)));

  const makeLimb = (s: number, shush: boolean): Limb => {
    const a = new T.Group(), b = new T.Group(), h = new T.Group();
    body.add(a, b, h); skinned(a, upperSleeve(), cloth()); skinned(b, lowerSleeve(), cloth()); skinned(h, shush ? shushHand() : hand(), fleshGrey());
    const lears: Ear[] = [];
    lears.push(addEar(a, [s*3.7, 10, 4.4], [0, 0, s*.7], .7, 13+s, .72));
    lears.push(addEar(b, [s*3.4, 12, 4.1], [0, 0, s*.9], .64, 15+s, .82));
    return { s, a, b, hand: h, shush, ears: lears };
  };
  // One central shushing arm, two long side arms, and a rear arm that only appears when it panics.
  const limbs = [makeLimb(1, true), makeLimb(-1, false), makeLimb(1, false)];
  limbs[2]!.a.position.z = -8; limbs[2]!.b.position.z = -8; limbs[2]!.hand.position.z = -8;
  const allEars = ears.concat(...limbs.map(l => l.ears));
  const upright = new T.Quaternion();

  const sway = rank*1.37;
  return { root, pose({ time, attack, hit, dying }) {
    const d = dying, collapse = ease(.22, .84, d), late = ease(.63, 1, d);
    const alive = 1-collapse;
    body.position.set(2.4*hit-1.6*attack, 0, -3.5*hit);
    body.rotation.set(.045*hit, 0, (.055*Math.sin(time*1.07+sway)+.18*hit-.12*attack)*alive);
    dressMesh.rotation.z = -.04*attack + .05*hit;
    dressMesh.scale.y = 1 + .08*attack;
    headGroup.position.set(-1.5*attack+2.8*hit, lerp(101, 20, collapse), 6+2.1*attack-1.5*hit);
    const swell = ease(.08,.34,d)*(1-ease(.34,.62,d));
    const hs = lerp(1, .43, late)+.38*swell;
    headGroup.scale.set(1+.22*swell, hs, 1+.18*swell);
    headGroup.rotation.set((.1*attack-.25*hit+.3*collapse)*alive, .04*Math.sin(time*.8+sway), (-.1*attack+.2*hit+.35*collapse)*alive);
    bunGroup.rotation.z = .1*Math.sin(time*1.1+sway)+.2*collapse;
    collarGroup.rotation.z = -.08*attack+.12*hit+.22*collapse;
    glasses.position.y = 2.4-2.2*swell+1.4*collapse;
    glasses.rotation.z = -.08*attack+.17*hit+.24*collapse;

    const base: Pt[] = [[0, 96, 24], [-20, 67, 27], [18, 63, 17]];
    const striking: Pt[] = [[-39, 100, 25], [-28, 80, 30], [30, 88, 20]];
    const panic: Pt[] = [[0, 119, 22], [-10, 119, 19], [12, 116, 18]];
    const fallen: Pt[] = [[0, 5, 14], [-20, 6, 16], [20, 5, 13]];
    limbs.forEach((limb, i) => {
      const s = limb.s;
      const shoulder: Pt = [s*(i===0?10.8:16.5), 86-(i===2?3:0), i===2?-8:-3];
      const rest = base[i]!, aimed = striking[i]!, target = panic[i]!, dead = fallen[i]!;
      const panicNow = Math.max(hit, ease(.02, .3, d));
      const handAt = point(point(point(rest, aimed, attack), target, panicNow), dead, late);
      const top: Pt = [lerp(shoulder[0], s*4, late), lerp(shoulder[1], 6, late), lerp(shoulder[2], 5, late)];
      const elbow: Pt = [lerp((top[0]+handAt[0])*.5+s*8*alive, handAt[0]*.6+s*8, late), lerp((top[1]+handAt[1])*.5-13*alive, handAt[1]+8, late), (top[2]+handAt[2])*.5-3];
      reach(limb.a, top, elbow, 28); reach(limb.b, elbow, handAt, 28);
      limb.a.scale.x = limb.a.scale.z = limb.b.scale.x = limb.b.scale.z = lerp(1, .55, late);
      limb.hand.position.set(...handAt); limb.hand.quaternion.copy(limb.b.quaternion);
      if (limb.shush) limb.hand.quaternion.slerp(upright, 1-attack);
      const open = limb.shush ? 1+.78*attack+.36*hit : 1+.22*attack+.35*hit;
      limb.hand.scale.set(open, 1+.35*attack+.18*hit, 1+.15*attack);
      if (limb.shush) limb.hand.rotation.z += -.2*attack;
    });

    allEars.forEach((ear) => {
      const twitch = Math.sin(time*3.2+ear.phase)*(0.08+0.2*hit+0.05*attack);
      const drop = ease(ear.drop, Math.min(1, ear.drop+.2), d);
      ear.g.rotation.x = ear.rot[0] + twitch*.7 + .8*drop;
      ear.g.rotation.y = ear.rot[1] + Math.sin(time*1.7+ear.phase)*.12 + (hit*.28+drop*.7);
      ear.g.rotation.z = ear.rot[2] + twitch*.4;
      ear.g.position.set(ear.base[0]+Math.sin(time*1.2+ear.phase)*.35*(1-d), lerp(ear.base[1], 8, drop), ear.base[2]);
      ear.g.scale.set(ear.size*(1+.12*swell), ear.size*1.35*(1+.12*swell), ear.size*(1+.12*swell));
    });
  } };
} };
