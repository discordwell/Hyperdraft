import * as T from 'three';
import { sculpt } from '../sculpt.ts';
import { mesh } from '../materials.ts';
import { P } from '../palette.ts';
import { ease, flesh, once, reach, skinned, type Figure } from './kit.ts';
import type { Pt } from '../materials.ts';

/** Bedtime is a grandfather clock that grew a mouth, a cap, and a great many legs. */
const TALL = 118;
const UP = new T.Vector3(0, 1, 0);

const caseSkin = () => flesh({
  dye: 0x59635b, deep: 0x21131b, wet: .48,
  mark: `
    // The green case has old varnish, tide marks, and a black split down its belly.
    float grain=texture2D(grit,Q.xy*.027+Q.z*vec2(.014,-.011)).g-.5;
    float tide=smoothstep(0.,1.,sin(Q.y*.075+grain*3.)*.5+.5)*smoothstep(4.,35.,Q.y);
    float seam=1.-smoothstep(.0,1.3,abs(Q.x));
    dye=mix(dye,vec3(.20,.12,.14),seam*.78);
    dye*=.86+grain*.35;
    dye=mix(dye,vec3(.24,.20,.17),tide*.18);
    float wetline=smoothstep(.63,.84,texture2D(grit,Q.xz*.018+.37).r);
    dye=mix(dye,vec3(.29,.18,.16),wetline*.16);
  `,
  bend: `
    // It is never quite still, and the blow makes the tall case ring like a bell.
    float shiver=(h*1.4+dead*(1.-dead)*2.2)*sin(time*31.+Q.y*.32);
    p.x+=shiver*.35;
    p.z+=sin(time*1.7+Q.y*.06)*.42*(1.-dead);
  `,
});
const lipSkin = () => flesh({
  dye: 0x9b3f53, deep: 0x260813, wet: .95,
  mark: `
    float vein=texture2D(grit,Q.xy*.044+Q.z*.02).b-.5;
    dye*=.86+vein*.33;
    dye+=vec3(.16,.025,.035)*smoothstep(.12,.48,vein);
  `,
});
const limbSkin = () => flesh({ dye: 0x714451, deep: 0x210b16, wet: .72,
  mark: `float bruise=texture2D(grit,Q.yz*.024+.2).b-.5; dye*=.82+bruise*.45;` });
const capSkin = () => flesh({ dye: 0x394764, deep: 0x161424, wet: .3,
  mark: `float stain=smoothstep(.08,.32,texture2D(grit,Q.xy*.018+vec2(.2)).r-.5); dye=mix(dye,vec3(.18,.10,.17),stain*.42);` });

/** A half clock case. Separate halves let the final stroke split the case open. */
const shell = (side: -1 | 1) => once(() => sculpt({ k: 5, of: [
  { a: [0, 10, 0], b: [0, 94, 0], ra: 15.6, rb: 14.1 },
  { at: [0, 97, 0], r: [15.1, 9.2, 10.6] },
  { at: [0, 14, 0], r: [15.4, 7.2, 10.5] },
] }, {
  cell: 2.05, shade: 8,
  carve: (x, y, z) => .34*Math.sin(y*.34+Math.atan2(x,z)*4.) + .22*Math.sin(z*.6-y*.07),
  cut: (x) => side*x + .72,
}));

const cap = once(() => sculpt({ k: 5, of: [
  { at: [0, 105, 0], r: [15.4, 8.1, 11.2] },
  { a: [9, 107, 1], b: [14, 94, 0], ra: 5.6, rb: 4.2 },
  { a: [14, 94, 0], b: [23, 82, 0], ra: 4.2, rb: 2.25 },
] }, { cell: 1.85, shade: 7,
  carve: (x, y, z) => .42*Math.sin(y*.47+Math.atan2(x,z)*3.) + .2*Math.sin(z*.8),
}));

const armUpper = once(() => sculpt({ k: 3, of: [{ a: [0, 0, 0], b: [0, 27, 0], ra: 4.3, rb: 3.4 }] }, { cell: 1.5, shade: 6, carve: (x, y) => .28*Math.sin(y*.55+x) }));
const armLower = once(() => sculpt({ k: 3, of: [{ a: [0, 0, 0], b: [0, 27, 0], ra: 3.6, rb: 2.35 }] }, { cell: 1.5, shade: 6, carve: (x, y) => .24*Math.sin(y*.72+x*1.7) }));
const legUpper = once(() => sculpt({ k: 3, of: [{ a: [0, 0, 0], b: [0, 18, 0], ra: 3.15, rb: 2.45 }] }, { cell: 1.45, shade: 5 }));
const legLower = once(() => sculpt({ k: 3, of: [{ a: [0, 0, 0], b: [0, 18, 0], ra: 2.6, rb: 1.7 }] }, { cell: 1.45, shade: 5, carve: (x, y) => .22*Math.sin(y*.9+x) }));
const hook = once(() => sculpt({ k: 3, of: [
  { a: [0, 0, 0], b: [0, 3.5, 2.5], ra: 1.8, rb: 1.5 },
  { a: [0, 3.5, 2.5], b: [-4.5, 3.4, 4.3], ra: 1.5, rb: 1.0 },
] }, { cell: 1.4, shade: 5 }));
const tongue = once(() => sculpt({ k: 4, of: [
  { a: [0, 0, 0], b: [0, 13, 0], ra: 1.55, rb: .72 },
  { at: [0, 13, 0], r: [1.55, 2.5, 1.2] },
] }, { cell: 1.35, shade: 5, carve: (x, y) => .18*Math.sin(y*1.1+x*2.) }));

const rigidSphere = once(() => new T.SphereGeometry(1, 18, 12));
const pendulumRod = once(() => new T.CylinderGeometry(1.05, 1.25, 24, 9));
const candleRod = once(() => new T.CylinderGeometry(1.25, 1.7, 12, 10));
const candleBase = once(() => new T.CylinderGeometry(3.2, 3.8, 1.7, 10));
const tooth = once(() => new T.ConeGeometry(2.05, 9.2, 8));
const sidePost = once(() => new T.CylinderGeometry(2.0, 2.35, 76, 10));
const spring = once(() => new T.TorusGeometry(2.7, .62, 7, 14));
const topTrim = once(() => new T.BoxGeometry(13, 3.1, 17));
const baseTrim = once(() => new T.BoxGeometry(13, 3.2, 17));
const innerRimGeo = once(() => new T.TorusGeometry(13.7, 1.0, 8, 28));
const bellyRimGeo = once(() => new T.TorusGeometry(8.6, 1.5, 8, 22));
const flameGeo = once(() => new T.ConeGeometry(2.8, 8.5, 10));
const flameCoreGeo = once(() => new T.ConeGeometry(1.4, 5.3, 9));

/** A torus with an open side, used so the mouth can come apart with the case. */
const lipArc = (side: -1 | 1) => once(() => {
  const major = 13.8, tube = 2.8, nu = 18, nv = 10;
  const start = side < 0 ? Math.PI/2 : -Math.PI/2;
  const end = side < 0 ? Math.PI*1.5 : Math.PI/2;
  const pos: number[] = [], norm: number[] = [], index: number[] = [];
  for (let i = 0; i <= nu; i++) {
    const u = start+(end-start)*i/nu, cu = Math.cos(u), su = Math.sin(u);
    for (let j = 0; j < nv; j++) {
      const v = j/nv*Math.PI*2, cv = Math.cos(v), sv = Math.sin(v), rr = major+tube*cv;
      pos.push(rr*cu, rr*su, tube*sv);
      norm.push(cv*cu, cv*su, sv);
    }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i*nv+j, b = i*nv+(j+1)%nv, c = (i+1)*nv+j, d = (i+1)*nv+(j+1)%nv;
    index.push(a,b,c,b,d,c);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos,3));
  g.setAttribute('normal', new T.Float32BufferAttribute(norm,3));
  g.setIndex(index);
  return g;
});

type Leg = { root: T.Group; upper: T.Mesh; lower: T.Mesh; foot: T.Mesh; joint: T.Mesh; x: number; z: number; phase: number; side: number };
type Tooth = { mesh: T.Mesh; x: number; y: number; z: number; q: T.Quaternion };

export const bedtime = { tall: TALL, make(rank: number): Figure {
  const root = new T.Group(), turned = new T.Group(), body = new T.Group();
  // The clock turns toward the skater at left while leaving the face broad to the viewer.
  turned.rotation.y = -.5;
  root.add(turned); turned.add(body);

  const caseMaterial = caseSkin(), lipMaterial = lipSkin(), limbMaterial = limbSkin(), capMaterial = capSkin();
  const left = new T.Group(), right = new T.Group();
  body.add(left, right);
  skinned(left, shell(-1)(), caseMaterial); skinned(right, shell(1)(), caseMaterial);
  // Brass-coloured side rails make the silhouette read as a clock at stage distance.
  mesh(left, P.bronze, sidePost(), -14.2, 55, 4.6);
  mesh(right, P.bronze, sidePost(), 14.2, 55, 4.6);
  mesh(left, P.rubbed, topTrim(), -7.2, 96, 1.6);
  mesh(right, P.rubbed, topTrim(), 7.2, 96, 1.6);
  mesh(left, P.brass, baseTrim(), -7.2, 12.5, 2.0);
  mesh(right, P.brass, baseTrim(), 7.2, 12.5, 2.0);

  const mouth = new T.Group();
  body.add(mouth); mouth.position.set(0, 78, 12.4);
  const lipLeft = new T.Group(), lipRight = new T.Group();
  lipLeft.add(skinned(lipLeft, lipArc(-1)(), lipMaterial));
  lipRight.add(skinned(lipRight, lipArc(1)(), lipMaterial));
  mouth.add(lipLeft, lipRight);
  const hollow = mesh(mouth, P.fissure, rigidSphere(), 0, 0, -.85);
  hollow.scale.set(13.8, 15.8, 1.3);
  const innerRim = mesh(mouth, P.lip, innerRimGeo(), 0, 0, .7);
  innerRim.scale.y = 1.14;

  const teeth = new T.Group(); mouth.add(teeth);
  const toothList: Tooth[] = [];
  for (let i = 0; i < 12; i++) {
    const a = i/12*Math.PI*2, x = Math.sin(a)*15.2, y = Math.cos(a)*16.6, z = 2.2;
    const m = mesh(teeth, P.bone, tooth(), x, y, z);
    m.quaternion.setFromUnitVectors(UP, new T.Vector3(-Math.sin(a), -Math.cos(a), 0));
    toothList.push({ mesh: m, x, y, z, q: m.quaternion.clone() });
  }

  const hands = new T.Group(); mouth.add(hands);
  const handA = new T.Group(), handB = new T.Group();
  hands.add(handA, handB);
  skinned(handA, tongue(), limbMaterial); skinned(handB, tongue(), limbMaterial);
  handA.rotation.z = -.35; handB.rotation.z = 1.82; handB.scale.set(.78, .86, .82);
  const handKnuckle = mesh(hands, P.lip, rigidSphere(), 0, 0, 2.9); handKnuckle.scale.set(2.1, 2.1, 1.3);

  // The belly is an open, wet cavity with its pendulum organ hanging through it.
  const belly = new T.Group(); body.add(belly); belly.position.set(0, 48, 11.4);
  const bellyHole = mesh(belly, P.fissure, rigidSphere(), 0, 0, -.8); bellyHole.scale.set(8.5, 20.5, 1.25);
  const bellyRim = mesh(belly, P.lip, bellyRimGeo(), 0, 0, .4); bellyRim.scale.y = 2.25;
  const pendulum = new T.Group(); body.add(pendulum); pendulum.position.set(0, 67, 14.1);
  mesh(pendulum, P.vein, pendulumRod(), 0, -12, 0);
  const bob = mesh(pendulum, P.lip, rigidSphere(), 0, -24, 0); bob.scale.set(4.8, 5.4, 2.8);

  // Six hooked legs are enough to make the clock look precarious before the close-up reveals more joints.
  const legs: Leg[] = [];
  const legSpecs: readonly [number, number][] = [[-15,11],[-8,14],[8,14],[15,11],[-13,-2],[13,-2]];
  for (let i = 0; i < legSpecs.length; i++) {
    const [x,z] = legSpecs[i]!, g = new T.Group(); body.add(g);
    const a = skinned(g, legUpper(), limbMaterial), b = skinned(g, legLower(), limbMaterial), f = skinned(g, hook(), limbMaterial);
    const joint = mesh(g, P.lip, rigidSphere(), 0, 0, 0); joint.scale.setScalar(2.15);
    legs.push({ root:g, upper:a, lower:b, foot:f, joint, x, z, phase:i*1.73, side:x<0?-1:1 });
  }

  // A single long arm keeps the only warm light in the undercity aloft.
  const arm = new T.Group(); body.add(arm);
  const armA = skinned(arm, armUpper(), limbMaterial), armB = skinned(arm, armLower(), limbMaterial);
  const palm = mesh(arm, P.lip, rigidSphere(), 0, 0, 0); palm.scale.set(3.2,3.8,3.0);
  const candle = new T.Group(); arm.add(candle);
  mesh(candle, P.brass, candleBase(), 0, 0, 0);
  mesh(candle, P.brass, candleRod(), 0, 6.3, 0);
  const flame = new T.Mesh(flameGeo(), new T.MeshBasicMaterial({ color: 0xff6428 })); candle.add(flame); flame.position.set(0,14.1,0);
  const flameCore = new T.Mesh(flameCoreGeo(), new T.MeshBasicMaterial({ color: 0xffffb0 })); candle.add(flameCore); flameCore.position.set(0,15.3,.35);
  flame.rotation.z = .08;

  const capGroup = new T.Group(); body.add(capGroup);
  skinned(capGroup, cap(), capMaterial);
  const bobble = mesh(capGroup, P.dusk, rigidSphere(), 24, 80, 0); bobble.scale.setScalar(3.6);

  // Loose springs stay hidden in the case until the twelve-stroke death animation.
  const bursts = [new T.Group(), new T.Group(), new T.Group()];
  bursts.forEach((g) => body.add(g));
  bursts.forEach((g, i) => { const s = mesh(g, P.brass, spring(), 0, 0, 0); s.rotation.x = Math.PI/2+i*.2; });

  const sway = rank * 2.17;
  return { root, pose({ time, attack: k, hit, dying: dead }) {
    const collapse = ease(.34, .98, dead), capDrop = ease(.50, .90, dead);
    const pulse = Math.sin(dead*Math.PI*24), shake = pulse*(1-ease(.74,1,dead))*(1-ease(0,.34,dead));
    const breath = Math.sin(time*1.57+sway) + .25*Math.sin(time*3.71+sway*.4);
    const alive = 1-collapse;
    body.position.set(-2.3*breath*alive - 9.5*k + 10.5*hit, -4*collapse, 2.2*k - 5.5*hit);
    body.rotation.set((.025*breath-.19*k+.24*hit+shake*.045)*alive, 0, (.035*Math.sin(time*.83+sway)+.28*hit)*alive);

    // The two case halves shudder on each stroke, then fall apart and flatten.
    left.position.set(-.2-10*collapse-shake*1.5, -5*collapse, 0);
    right.position.set(.2+10*collapse+shake*1.5, -5*collapse, 0);
    left.rotation.z = (-.015+shake*.035)*alive - .62*collapse;
    right.rotation.z = (.015-shake*.035)*alive + .62*collapse;
    left.scale.set(1, 1-.82*collapse, 1); right.scale.set(1, 1-.82*collapse, 1);

    // The mouth lunges toward the skater and grows beyond the case before it snaps shut.
    const bite = Math.max(k, hit*.35);
    mouth.position.set(-5.4*k+4.5*hit, 78-5.3*k-60*collapse, 12.4+4*k+4*collapse);
    mouth.rotation.z = (-.18*k-.28*hit+shake*.12) * alive - dead*dead*2.2*Math.PI;
    mouth.scale.set(1+.72*k, (1+.62*k)*(1-.65*collapse), 1);
    lipLeft.position.set(-.45*collapse, 0, 0); lipRight.position.set(.45*collapse, 0, 0);
    lipLeft.rotation.z = -.22*collapse; lipRight.rotation.z = .22*collapse;
    innerRim.scale.y = (1.14+1.05* bite)*(1-.75*collapse);
    hollow.scale.set(13.8*(1+.72*k), 15.8*(1+.75*bite)*(1-.66*collapse), 1.3);
    handA.rotation.z = -.35 + .45*k - 3.4*hit - dead*dead*18*Math.PI;
    handB.rotation.z = 1.82 - .5*k + 3.1*hit + dead*dead*15*Math.PI;
    hands.scale.set(1, 1-.6*collapse, 1);

    for (let i = 0; i < toothList.length; i++) {
      const t = toothList[i]!, out = ease(.38,.78,dead), len = Math.hypot(t.x,t.y)||1;
      const dx=t.x/len, dy=t.y/len;
      t.mesh.position.set(t.x + dx*out*(5+18*out), t.y + dy*out*(5+18*out), t.z + out*(i%2?4:-2));
      t.mesh.quaternion.copy(t.q); t.mesh.rotateZ((i%2?1:-1)*out*1.7);
      t.mesh.scale.setScalar(1+.25*out);
    }

    const pendSwing = Math.sin(time*4.6+sway)*.38 + .12*Math.sin(time*9.1);
    pendulum.position.set(0, 67-57*collapse, 14.1+3*k);
    pendulum.rotation.z = pendSwing + .45*k + shake*.2;
    pendulum.scale.set(1, 1-.64*collapse, 1);
    belly.position.y = 48-38*collapse; belly.scale.set(1,1-.72*collapse,1);

    for (const leg of legs) {
      const twitch = Math.sin(time*3.2+leg.phase)*.75*alive;
      const anchor: Pt = [leg.x+twitch, 20*alive+2, leg.z];
      const elbow: Pt = [leg.x*1.08+twitch*1.7, 9*alive+1.2, leg.z+2.2];
      const foot: Pt = [leg.x*1.18+leg.side*2.2+twitch*2, 2.1, leg.z+5.3];
      reach(leg.upper, anchor, elbow, 18); reach(leg.lower, elbow, foot, 18);
      leg.joint.position.set(...elbow);
      leg.foot.position.set(...foot); leg.foot.scale.set(leg.side < 0 ? 1 : -1,1,1);
      leg.root.rotation.z = .03*Math.sin(time*1.1+leg.phase)*alive;
    }

    const shoulder: Pt = [13, 81*alive+5, 1];
    const elbow: Pt = [20-17*k+4*hit, 94-9*k-17*collapse, 4+5*k];
    const hand: Pt = [23-21*k+6*hit, 101-18*k-76*collapse, 5+6*k];
    reach(armA, shoulder, elbow, 27); reach(armB, elbow, hand, 27);
    palm.position.set(...hand); palm.quaternion.copy(armB.quaternion);
    arm.position.set(0,0,0); arm.rotation.z = (.06*Math.sin(time*1.3+sway)-.22*k+.24*hit+shake*.15)*alive; arm.scale.set(1,1-.62*collapse,1);
    candle.position.set(hand[0], hand[1], hand[2]); candle.rotation.z = -.08-.2*k+.4*hit+shake*.2;
    const flick = 1+.12*Math.sin(time*13.7+sway)+.06*Math.sin(time*29.); flame.scale.set(flick, flick*(1+.12*Math.sin(time*8.)), flick); flame.position.y=14.1+.4*Math.sin(time*11.);
    flameCore.scale.set(.9*flick, .9*flick, .9*flick); flameCore.position.y=15.3+.3*Math.sin(time*14.);

    capGroup.position.set(0, -65*capDrop, 1.5*hit+18*capDrop);
    capGroup.rotation.set((.05*Math.sin(time*1.2+sway)+.5*k+.1*hit)*(1-capDrop), 0, (-.13+.12*Math.sin(time*.71+sway)-.28*k+.18*hit)*(1-capDrop));
    capGroup.scale.set(1, 1-.25*capDrop, 1);
    bobble.rotation.z = .04*Math.sin(time*2.3+sway);

    for (let i = 0; i < bursts.length; i++) {
      const g = bursts[i]!, out = ease(.43,.72,dead), s = i-1;
      g.position.set(s*18*out, 44-72*out+s*8*out, 12+22*out);
      g.rotation.set(out*(i+1), out*2*s, out*3.1*s); g.scale.setScalar(out*(1-out*.25));
    }
  } };
} };
