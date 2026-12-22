import * as T from 'three';
import { sculpt } from '../sculpt.ts';
import type { Pt } from '../materials.ts';
import { ballOf, block, ease, eyeSkin, flesh, inOpen, lerp, once, reach, skinned, type Figure } from './kit.ts';
import { foreArm, hand, SKINS, sleeve, upperArm } from './people.ts';

/**
 * Lost Property: the trunk under the counter, which has eaten everything anybody ever handed in, and then the people who
 * came to ask for it. It gets about on their arms. It has teeth where its lid shuts, somebody looks out through its
 * keyhole, and two boards it has not finished stick out of its mouth.
 */

const TALL = 88;
/** Where the box stands on its arms, and how big it is. */
const FLOOR = 25, HIGH = 32, WIDE = 66, DEEP = 40, HINGE: Pt = [0, FLOOR+HIGH, -DEEP/2];

/** Planks across, under old council paint that is coming off, darker where a wet hand has been at it. */
const PLANKS = `
  float lie=abs(N.y)>.8?Q.z:Q.y;
  float row=lie/7.4,of=floor(row),gap=abs(fract(row)-.5);
  float grain=texture2D(grit,vec2(Q.x*.006+of*.37,lie*.09)).r;
  vec3 wood=vec3(.36,.2,.115)*(.5+1.*grain);
  float chip=smoothstep(.47,.56,texture2D(grit,vec2(Q.x*.017+of*.21,lie*.026+Q.z*.013)).g+.1*sin(Q.x*.19+of*2.));
  dye=mix(dye*(.82+.4*grain),wood,chip);
  dye*=mix(.16,1.,smoothstep(.5,.44,gap));
  wet=mix(.42,.12,chip);`;
const paint = once(() => flesh({ dye: 0x3f8d86, deep: 0x0d1c22, wet: .4, mark: PLANKS }));
const brass = once(() => flesh({ dye: 0xc4913f, deep: 0x3b1d16, wet: .72, mark: `float rub=texture2D(grit,Q.xy*.03+Q.z*.02).r; dye=mix(dye,vec3(.23,.36,.29),smoothstep(.52,.66,rub)*.7); dye*=.7+.5*rub;` }));
const gumSkin = once(() => flesh({ dye: 0xb23a51, deep: 0x3a0716, wet: 1, mark: `dye*=.7+.6*texture2D(grit,Q.xz*.04+Q.y*.03).r;` }));
const toothSkin = once(() => flesh({ dye: 0xf1e3bd, deep: 0x7a4a2c, wet: .85, mark: `dye=mix(dye,vec3(.5,.33,.14),smoothstep(1.2,-2.4,Q.y)*.65);` }));
const inside = once(() => flesh({ dye: 0x3a0d18, deep: 0x080206, wet: .25, mark: `dye*=.35+.65*smoothstep(.35,1.,length(Q.xz)); ` }));

const box = block(WIDE, HIGH, DEEP, 2.2);
/** A round-topped lid, its flat side down, hinged along its back. */
const lid = once(() => {
  const s = new T.Shape();
  s.moveTo(0, 0); s.lineTo(DEEP, 0); s.lineTo(DEEP, 6); s.absellipse(DEEP/2, 6, DEEP/2, 11, 0, Math.PI, false); s.lineTo(0, 0);
  const g = new T.ExtrudeGeometry(s, { depth: WIDE-2, bevelEnabled: true, bevelSize: 1, bevelThickness: 1, bevelSegments: 2, curveSegments: 18 });
  // The shape is seen from the side: its x is how far forward, its depth how far across.
  g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(-1, 0, 0)));
  g.translate(WIDE/2-1, 0, 0);
  return inOpen(g);
});
const strap = once(() => {
  const s = new T.Shape();
  s.moveTo(-.9, 0); s.lineTo(DEEP+.9, 0); s.lineTo(DEEP+.9, 6); s.absellipse(DEEP/2, 6, DEEP/2+.9, 12, 0, Math.PI, false); s.lineTo(-.9, 0);
  const g = new T.ExtrudeGeometry(s, { depth: 5, bevelEnabled: true, bevelSize: .4, bevelThickness: .4, bevelSegments: 1, curveSegments: 18 });
  g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(-1, 0, 0)));
  g.translate(2.5, 0, 0);
  return inOpen(g);
});
const band = block(5, HIGH+1.6, DEEP+2, .8), corner = block(7, 7, 7, 1.6), plate = block(15, 17, 2.4, 1.1), tag = block(13, 7.5, .8, .4);
const stud = once(() => inOpen(new T.SphereGeometry(1.35, 9, 6)));
const gum = once(() => sculpt({ k: 5, of: [
  { a: [-28, 0, 14], b: [28, 0, 14], ra: 4.2, rb: 4.2 }, { a: [-28, 0, 14], b: [-28, 0, -12], ra: 4, rb: 3 }, { a: [28, 0, 14], b: [28, 0, -12], ra: 4, rb: 3 },
] }, { cell: 1.35, shade: 6, carve: (x, y, z) => Math.sin(x*1.1+z*.7)*.35+Math.sin(y*1.3+x*.4)*.25 }));
/** A big back tooth, its root down. */
const tooth = once(() => sculpt({ k: 2.4, of: [
  { at: [0, 1.6, 0], r: [2.8, 3.3, 2.5] }, { at: [-1.3, 4, .3], r: [1.35, 1.2, 1.5] }, { at: [1.3, 4, .2], r: [1.35, 1.2, 1.5] }, { a: [0, -3, 0], b: [0, 1, 0], ra: 1.8, rb: 2.3 },
] }, { cell: .7, shade: 3 }));

/** A tongue as long as the box is wide: out over the front teeth and down, its tip turned up. */
const tongue = once(() => sculpt({ k: 6, of: [
  { a: [0, 0, -8], b: [0, 2, 6], ra: 6, rb: 6 }, { a: [0, 2, 6], b: [-1, -3, 14], ra: 6, rb: 5.6 },
  { a: [-1, -3, 14], b: [-3, -15, 16.5], ra: 5.6, rb: 4.9 }, { a: [-3, -15, 16.5], b: [-7, -25, 18], ra: 4.9, rb: 3.6 }, { a: [-7, -25, 18], b: [-13, -27, 21], ra: 3.6, rb: 2 },
] }, { cell: 1.2, shade: 6, carve: (x, y, z) => (Math.abs(x+(y < 0 ? -y*.2 : 0)) < 1 ? .9 : 0)+Math.sin(z*1.7+y*1.5)*.16 }));
const tongueSkin = once(() => flesh({ dye: 0xe0637c, deep: 0x5c0d24, wet: 1,
  bend: `float out_=smoothstep(4.,-26.,p.y); p.x+=sin(time*2.1+p.y*.17)*2.2*out_*(1.-dead); p.z+=cos(time*1.6+p.y*.14)*1.4*out_;`,
  mark: `float bud=texture2D(grit,Q.xz*.16+Q.y*.11).r; dye*=.72+.55*bud;` }));

/** A board with both ends turned up, its wheels under it. */
const deck = once(() => {
  const s = new T.Shape(), L = 13, r = 4.6;
  s.moveTo(-L, -r); s.lineTo(L, -r); s.absarc(L, 0, r, -Math.PI/2, Math.PI/2, false); s.lineTo(-L, r); s.absarc(-L, 0, r, Math.PI/2, Math.PI*1.5, false);
  const g = new T.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: true, bevelSize: .3, bevelThickness: .3, bevelSegments: 1, curveSegments: 10, steps: 1 });
  g.rotateX(-Math.PI/2);
  const at = g.getAttribute('position');
  for (let i = 0; i < at.count; i++) { const x = Math.abs(at.getX(i)), up = Math.max(0, x-11); at.setY(i, at.getY(i)+up*up*.085); }
  g.computeVertexNormals();
  return inOpen(g);
});
const wheel = once(() => inOpen(new T.CylinderGeometry(1.75, 1.75, 1.7, 14).rotateX(Math.PI/2)));
const axle = once(() => inOpen(new T.CylinderGeometry(.6, .6, 8, 7).rotateX(Math.PI/2)));
const DECKS = [0xd8452f, 0xe7b43a, 0x4a8fd0].map((c) => once(() => flesh({ dye: c, deep: 0x2a1420, wet: .4, mark: `
  dye=mix(dye,vec3(.93,.9,.8),step(abs(Q.x+Q.z*.7),1.7)); dye=mix(dye,vec3(.93,.9,.8),step(abs(Q.x+Q.z*.7-5.),.6));
 dye*=.7+.5*texture2D(grit,Q.xz*.05).r;` })));
const rubber = once(() => flesh({ dye: 0xefe6cf, deep: 0x5a4a44, wet: .5 }));
const steel = once(() => flesh({ dye: 0x9aa3ad, deep: 0x22252c, wet: .8 }));
function board(parent: T.Object3D, colour: number): T.Group {
  const g = new T.Group(); parent.add(g);
  skinned(g, deck(), DECKS[colour]!());
  for (const x of [-9, 9]) { skinned(g, axle(), steel(), x, -1.6, 0); for (const z of [-3.7, 3.7]) skinned(g, wheel(), rubber(), x, -2, z); }
  return g;
}
const shoe = once(() => sculpt({ k: 3, of: [
  { a: [-4, 3, 0], b: [6, 2.4, 0], ra: 3.2, rb: 2.9 }, { a: [-4, 3, 0], b: [-4.6, 8, 0], ra: 3.1, rb: 2.9 }, { a: [-1, 4.6, 0], b: [3, 3.6, 0], ra: 2.5, rb: 2.4 },
] }, { cell: .95, shade: 4, cut: (_x, y) => .2-y }));
const shoeSkin = once(() => flesh({ dye: 0xc7342b, deep: 0x340b12, wet: .3, mark: `dye=mix(vec3(.93,.9,.84),dye,smoothstep(1.7,2.1,Q.y)); dye=mix(dye,vec3(.93,.9,.84),step(4.6,Q.x)*.9); dye=mix(dye,vec3(.93,.9,.84),step(.6,sin(Q.x*4.2))*step(4.2,Q.y)*step(-2.,Q.x)*step(Q.x,2.8));` }));

const SLEEVES = [
  `dye=mix(dye,vec3(.86,.82,.74),step(0.,sin(Q.y*1.05)));`, `dye*=.7+.5*texture2D(grit,Q.xy*.05).g;`,
  `float a_=atan(Q.x,Q.z)*4.; dye=mix(dye,vec3(.1,.13,.2),.55*step(0.,sin(a_))+.4*step(0.,sin(Q.y*.9)));`,
].map((mark, i) => once(() => flesh({ dye: [0x2a3350, 0xd97a26, 0xb23b34][i]!, deep: 0x160b14, wet: .16, mark })));

/** What it stands on: where each arm leaves the box, where its hand is, and whose it was. */
const ARMS: readonly { readonly from: Pt; readonly to: Pt; readonly who: 0 | 1 | 2; readonly clad: 0 | 1 | 2 | null }[] = [
  { from: [-25, 30, 17], to: [-43, 0, 27], who: 0, clad: 0 }, { from: [1, 27, 19], to: [-7, 0, 36], who: 1, clad: null }, { from: [27, 30, 16], to: [43, 0, 24], who: 2, clad: 1 },
  { from: [-29, 30, -13], to: [-52, 0, -13], who: 1, clad: 2 }, { from: [29, 30, -13], to: [54, 0, -11], who: 0, clad: null },
];
const card = block(7, 10, .5, .2);
const CARDS = [0xe06a3c, 0x3fa7a0, 0xe2b53b, 0x8d6bc4].map((c) => once(() => flesh({ dye: c, deep: 0x2b1a22, wet: .25, mark: `dye=mix(vec3(.95,.92,.84),dye,step(abs(Q.x),2.7)*step(-.4,Q.y)*step(Q.y,4.2)); dye=mix(dye,vec3(.3,.26,.27),step(abs(Q.x),2.4)*step(.6,sin(Q.y*4.6))*step(Q.y,-1.));` })));
const LOOKS = once(() => eyeSkin(0x5aa83a));

const mix3 = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export const lost = { tall: TALL, make(rank: number): Figure {
  const root = new T.Group(), turned = new T.Group(), hull = new T.Group(), legs = new T.Group(), out = new T.Group();
  turned.rotation.y = -.52; root.add(turned); turned.add(hull, legs, out);

  skinned(hull, box(), paint(), 0, FLOOR+HIGH/2, 0);
  for (const x of [-22, 22]) skinned(hull, band(), brass(), x, FLOOR+HIGH/2, 0);
  for (const x of [-1, 1]) for (const y of [FLOOR+2.6, FLOOR+HIGH-2.6]) skinned(hull, corner(), brass(), x*(WIDE/2-2), y, DEEP/2-2);
  for (const x of [-22, 22]) for (const y of [31, 41, 51]) skinned(hull, stud(), brass(), x, y, DEEP/2+1.2);
  skinned(hull, plate(), brass(), 0, 42, DEEP/2+.6);
  // Somebody is in there.
  const hole = skinned(hull, ballOf(), inside(), 0, 42.5, DEEP/2+1); hole.scale.set(5.3, 5.9, 1.4);
  const peep = skinned(hull, ballOf(), LOOKS(), 0, 42.5, DEEP/2-1.2); peep.scale.setScalar(4.6);

  const lower = new T.Group(); lower.position.y = FLOOR+HIGH; hull.add(lower);
  const throat = skinned(lower, ballOf(), inside(), 0, -1, -1); throat.scale.set(WIDE/2-3, 5, DEEP/2-3);
  skinned(lower, gum(), gumSkin(), 0, -.5, 1);
  const jaw = new T.Group(); jaw.position.set(...HINGE); hull.add(jaw);
  skinned(jaw, lid(), paint());
  for (const x of [-22, 22]) skinned(jaw, strap(), brass(), x, 0, 0);
  const roof = skinned(jaw, ballOf(), inside(), 0, 0, DEEP/2-1); roof.scale.set(WIDE/2-3, 3, DEEP/2-3);
  skinned(jaw, gum(), gumSkin(), 0, .5, DEEP/2+1).scale.y = -1;
  for (let i = 0; i < 9; i++) {
    const x = -26+i*6.5, big = .92+.22*Math.sin(i*2.7), lean = .13*Math.sin(i*4.1);
    // One of them is gold.
    const a = skinned(lower, tooth(), i === 6 ? brass() : toothSkin(), x, 3.6, 15.8); a.scale.setScalar(big); a.rotation.z = lean;
    const b = skinned(jaw, tooth(), toothSkin(), x+3, -3.4, DEEP/2+15.6); b.scale.setScalar(1.04-.2*Math.cos(i*3.3)); b.rotation.set(0, 0, Math.PI-lean);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const a = skinned(lower, tooth(), toothSkin(), s*28.5, 3.2, 8-i*7); a.scale.setScalar(.9); a.rotation.y = Math.PI/2;
    const b = skinned(jaw, tooth(), toothSkin(), s*28.5, -3, DEEP/2+4-i*7); b.scale.setScalar(.9); b.rotation.set(0, Math.PI/2, Math.PI);
  }
  const lick = new T.Group(); lick.position.set(-11, 4, 6); lower.add(lick);
  skinned(lick, tongue(), tongueSkin());

  // What it has not finished: two boards, and somebody's shoe.
  const food = [
    { g: board(hull, 0), at: [19, 66, 12] as Pt, turn: [.5, -.62, .86] as Pt, to: [70, 3, 20] as Pt },
    { g: board(hull, 1), at: [27, 61, 2] as Pt, turn: [-.3, -.2, .38] as Pt, to: [-66, 3, 8] as Pt },
  ];
  const left = new T.Group(); hull.add(left); skinned(left, shoe(), shoeSkin());
  const wares = [...food, { g: left, at: [4, 60, 17] as Pt, turn: [.2, -.7, -.35] as Pt, to: [16, 0, 44] as Pt }];

  // And one arm it has only just started on. It is still holding on to a ticket.
  const last = { a: new T.Group(), b: new T.Group(), h: new T.Group() };
  hull.add(last.a, last.b, last.h);
  skinned(last.a, upperArm(), SKINS[0]!()); skinned(last.b, foreArm(), SKINS[0]!()); skinned(last.h, hand(), SKINS[0]!(), 0, -9, 0);
  skinned(last.h, tag(), CARDS[2]!(), 0, 4, 17);

  const arms = ARMS.map((of) => {
    const a = new T.Group(), b = new T.Group(), h = new T.Group();
    legs.add(a, b, h);
    skinned(a, upperArm(), SKINS[of.who]!()); skinned(b, foreArm(), SKINS[of.who]!()); skinned(h, hand(), SKINS[of.who]!());
    if (of.clad !== null) skinned(a, sleeve(), SLEEVES[of.clad]!());
    h.rotation.y = Math.atan2(of.to[0]-of.from[0], of.to[2]-of.from[2]);
    return { a, b, h, of, face: h.rotation.y };
  });
  const cards = Array.from({ length: 26 }, (_, i) => {
    const m = skinned(out, card(), CARDS[i%4]!());
    const a = i*2.4;
    return { m, from: [((i*17)%44)-22, 56, ((i*7)%20)-8] as Pt, to: [Math.sin(a)*(26+(i*13)%46), .5+(i%4)*.3, 14+Math.cos(a)*(12+(i*7)%18)] as Pt, high: 34+(i*11)%44, when: (i%9)*.022, turn: i*1.7 };
  });

  const sway = rank*2.1;
  return { root, pose({ time, attack, hit, dying }) {
    const t = time*2.1+sway, live = 1-ease(0, .1, dying);
    // It retches, twice, and then it all comes up.
    const retch = Math.sin(Math.PI*ease(.02, .11, dying))+Math.sin(Math.PI*ease(.12, .2, dying)), burst = ease(.2, .3, dying);
    const down = ease(.34, .62, dying), gulp = Math.max(0, Math.sin(t*.7))**6*live;
    const bob = (1.4*Math.sin(t)+1.1*gulp)*live, lunge = attack*attack;
    const at: Pt = [(-15*lunge+7*hit)*1, bob-3.4*hit+5*lunge-(FLOOR-1)*down+3*retch, 9*lunge-6*hit];
    hull.position.set(...at);
    hull.rotation.set((.2*lunge-.16*hit)*(1-down)+.05*down, 0, (.03*Math.sin(t*.5)+.09*hit-.05*lunge)*(1-down)-.06*down);
    // The lid chews at rest, gapes to bite, shuts tight on a blow, and falls open for good.
    const chew = .3+.1*Math.sin(t*1.3)*live-.2*gulp;
    jaw.rotation.x = -lerp(lerp(chew, 1.12, attack), .06, hit)*(1-burst)-.5*retch*(1-burst)-(1.95+.05*Math.sin(time*14)*(1-ease(.4, .6, dying)))*burst;
    lick.scale.set(1+.1*lunge, 1-.35*lunge, 1+1.5*lunge); lick.rotation.x = -.32*lunge+.1*hit; lick.position.z = 6-14*ease(.02, .5, hit)*(1-burst);
    peep.rotation.set(.22*Math.sin(t*.61)*(1-attack), lerp(.6*Math.sin(Math.floor(t*.8)*2.7), -.1, attack), 0);
    // Shut on a blow, and for good at the end.
    peep.scale.set(4.6, 4.6*Math.max(.06, 1-hit-ease(.6, .72, dying)), 4.6);

    for (const [i, w] of wares.entries()) {
      const go = ease(.2+i*.02, .56+i*.03, dying), arc = Math.sin(Math.PI*go)*(46-i*8);
      const p = mix3(w.at, [w.to[0]-at[0], w.to[1]-at[1], w.to[2]], go);
      w.g.position.set(p[0], p[1]+arc+1.6*gulp, p[2]);
      w.g.rotation.set(w.turn[0]*(1-go)+go*12.57, w.turn[1]+go*2.4, (w.turn[2]+.05*Math.sin(t*1.3+i)-.1*gulp)*(1-go));
    }
    // It waves. It is the last thing to go down, and it lets go of its ticket.
    const drown = ease(.62, .96, dying), up: Pt = [-19, 58, -2], wave = Math.sin(time*(2.4+4*burst))*(.6+.6*burst);
    const palm: Pt = mix3([-29+5*wave-9*lunge, 96+2*Math.sin(t*.9)+4*lunge-8*hit, 3+4*lunge], [-38, 38, 26], drown);
    const bend: Pt = mix3([-17, 78, -4], [-31, 58, 12], drown);
    reach(last.a, up, bend, 27); reach(last.b, bend, palm, 27);
    last.h.position.set(...palm); last.h.quaternion.copy(last.b.quaternion); last.h.rotateX(-1.5+.5*drown); last.h.scale.setScalar(.86);

    arms.forEach(({ a, b, h, of, face }, i) => {
      const go = ease(.3+i*.045, .5+i*.045, dying), side = Math.sign(of.to[0]) || -1;
      // They take their steps in turn, on the spot, and drum when it is kept waiting.
      const step = Math.max(0, Math.sin(t*.9-i*1.9))**8*live*(1-attack)*(1-hit), slap = i === 0 ? lunge : 0;
      const shoulder: Pt = mix3([of.from[0]+at[0], of.from[1]+at[1], of.from[2]+at[2]], [of.from[0]*.9, 9, of.from[2]], down);
      const to: Pt = [of.to[0]-20*slap+side*13*go, 5.5*step+(slap > 0 ? 26*Math.sin(Math.PI*slap) : 0), of.to[2]+6*slap+4*go*(i%2 ? 1 : -1)];
      const wrist: Pt = [to[0]-Math.sin(face)*2, to[1]+lerp(10, 5, go), to[2]-Math.cos(face)*2];
      const high = lerp(27, 5, go), elbow: Pt = [lerp(shoulder[0], wrist[0], .52)+side*lerp(9, 2, go), Math.max(4, (shoulder[1]+wrist[1])/2+high), lerp(shoulder[2], wrist[2], .5)+(of.to[2] > 0 ? 3 : -4)];
      reach(a, shoulder, elbow, 27); reach(b, elbow, wrist, 27);
      h.position.set(...to);
      // Palm up and open at the end: it has nothing left.
      h.rotation.set(-.35*step+.12*Math.sin(t*3+i)*.3*live, face, go*2.7*side); if (go > 0) h.position.y += 6*go;
    });
    for (const c of cards) {
      const go = ease(.2+c.when, .62+c.when*1.6, dying), fly = Math.sin(Math.PI*go);
      c.m.visible = go > .01;
      const p = mix3(c.from, c.to, go);
      c.m.position.set(p[0], p[1]+fly*c.high, p[2]);
      c.m.rotation.set(lerp(c.turn*3, -Math.PI/2, ease(.8, 1, go)), lerp(c.turn*2, 0, ease(.8, 1, go)), c.turn+go*3);
    }
  } };
} };
