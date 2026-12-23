import * as T from 'three';
import { random } from '../palette.ts';
import type { Pt } from '../materials.ts';
import { sculpt, type Body } from '../sculpt.ts';
import { ease, flesh, lerp, once, reach, skinned, worms, type Figure, type Worm } from './kit.ts';

/**
 * Brother Many: a robe with nine thousand worms standing up in it (the owner, 2026-12-22: "You just have to have a
 * creepy-ass robed alien humanoid that's made of fucking worms, okay?"). In the hood they hold a face together: two holes
 * to look out of and a mouth, which opens. He offers his hand. When he falls the robe is empty, and they all leave.
 */

const TALL = 124;
const PINK = { dye: 0xc9605f, other: 0xe9b5a0, deep: 0x4d0b1c };

const ringOf = (at: Pt, rx: number, ry: number, r: number, n: number, bow = 0): Body[] => Array.from({ length: n }, (_, i): Body => {
  const p = (k: number): Pt => { const a = k/n*Math.PI*2; return [at[0]+Math.sin(a)*rx, at[1]+Math.cos(a)*ry, at[2]-Math.abs(Math.cos(a))*bow+Math.sin(a)*Math.sin(a)*-bow*.4]; };
  return { a: p(i), b: p(i+1), ra: r, rb: r };
});

/** The robe, hood and all, standing by itself. */
const robe = once(() => sculpt({ k: 7, of: [
  { a: [0, 5, -1], b: [0, 60, -1], ra: 27, rb: 14.5 }, { a: [0, 58, -1], b: [0, 88, -3], ra: 14, rb: 16 },
  { a: [-15, 90, -3], b: [15, 90, -3], ra: 8.5, rb: 8.5 },
  { k: 4, of: [
    { at: [0, 110, -1], r: [12.4, 14.6, 13.4], turn: [.16, 0, 0] }, { a: [0, 116, -8], b: [0, 121, -17], ra: 8, rb: 2.6 }, { a: [0, 91, -4], b: [0, 103, -4], ra: 13.5, rb: 10 },
    ...ringOf([0, 108.5, 11.6], 9.4, 12.6, 2.1, 14, 4.4),
  ] },
  // The two edges of its front, never done up.
  { k: 3, of: [-1, 1].flatMap((s): Body[] => [{ a: [s*5, 95, 13], b: [s*5.5, 64, 13.6], ra: 2.6, rb: 2.4 }, { a: [s*5.5, 64, 13.6], b: [s*14, 5, 26], ra: 2.4, rb: 3 }]) },
] }, { cell: 1.75, shade: 9, carve: (x, y, z) => {
  const a = Math.atan2(x, z), skirt = 1-ease(48, 92, y), hood = ease(94, 104, y);
  const folds = Math.sin(a*9+Math.sin(y*.05)*1.6)*1.5*skirt+Math.sin(a*17-y*.04)*.55*skirt+Math.sin(y*.42+Math.sin(a*3)*2)*.5*(1-skirt)*(1-hood)+Math.sin(y*.55+z*.3)*.42*hood;
  return folds;
}, cut: (x, y, z) => { const a = Math.atan2(x, z); return 3+2*Math.sin(a*7+1)+1.4*Math.sin(a*13)-y; } }));

/** A sleeve's two halves, each from the origin up `LONG`. */
const LONG = 27;
const upper = once(() => sculpt({ k: 3, of: [{ a: [0, 0, 0], b: [0, LONG, 0], ra: 7.6, rb: 6.8 }] }, { cell: 1.5, carve: (x, y, z) => Math.sin(y*.8+Math.atan2(x, z)*2)*.5 }));
const lower = once(() => sculpt({ k: 3, of: [{ a: [0, 0, 0], b: [0, LONG, 0], ra: 6.6, rb: 10.2 }, { a: [0, LONG*.7, -4], b: [0, LONG+2, -13], ra: 5, rb: 3 }] }, { cell: 1.5, shade: 6, carve: (x, y, z) => Math.sin(Math.atan2(x, z)*6+y*.1)*.8*ease(6, 24, y), cut: (_x, y, z) => y-LONG-1.5-Math.max(0, -z)*.35 }));

/** Where a worm ends up once he is empty: flat on the ground, on its way out from under. */
function away(r: () => number, thick: number, lift = 0): [Pt, Pt, Pt, Pt] {
  const a = r()*Math.PI*2, far = 34+r()*66, bend = (r()-.5)*1.5, long = 13+r()*12;
  const x = Math.sin(a)*far, z = Math.cos(a)*far*.42+6, d = a+bend;
  const at = (k: number, w: number): Pt => [x+Math.sin(d)*long*k+Math.cos(d)*w, thick+lift, z+Math.cos(d)*long*k*.6-Math.sin(d)*w*.6];
  return [at(-.5, 0), at(-.15, 4*(r()-.5)*2), at(.2, 6*(r()-.5)*2), at(.5, 0)];
}
const worm = (r: () => number, path: [Pt, Pt, Pt, Pt], thick: number, wriggle: number, from: Pt = [0, 0, 0], late = 0): Worm => {
  const to = away(r, thick).map((p): Pt => [p[0]-from[0], p[1]-from[1], p[2]-from[2]]) as [Pt, Pt, Pt, Pt];
  return { path, to, r: thick, wriggle, speed: 2.2+r()*2.4, phase: r()*40, tint: r()**1.6, after: Math.min(.5, .06+late+r()*.24) };
};
/** An arc of a ring standing up in front of him. */
const arc = (at: Pt, rx: number, ry: number, from: number, by: number, bow: number): [Pt, Pt, Pt, Pt] => [0, 1/3, 2/3, 1].map((k): Pt => {
  const a = from+by*k; return [at[0]+Math.sin(a)*rx, at[1]+Math.cos(a)*ry, at[2]-bow*Math.sin(a)*Math.sin(a)];
}) as [Pt, Pt, Pt, Pt];

/** What fills the robe: the chest and the belly, seen where its front hangs open, and the hem they come out under. */
function filling(): Worm[] {
  const r = random(9000), out: Worm[] = [];
  for (let i = 0; i < 96; i++) {
    const y = 7+90*(i/96), wide = lerp(12, 5, ease(6, 66, y)), deep = y < 62 ? lerp(24.5, 13.4, (y-6)/56) : 13;
    const x = (r()-.5)*2*wide, tilt = (r()-.5)*2.4, long = 13+r()*14, up = r() < .5 ? 1 : -1;
    const at = (k: number, w: number): Pt => [x*(1-.3*k)+Math.sin(tilt)*long*k+w, y+Math.cos(tilt)*long*k*up, deep+1.4+r()*3.2-k*k*3];
    out.push(worm(r, [at(-.5, 0), at(-.17, (r()-.5)*11), at(.17, (r()-.5)*11), at(.5, 0)], 1.35+r()*1.15, .9+r()*.7));
  }
  for (let i = 0; i < 30; i++) {
    const a = (i/30-.5)*Math.PI*1.7+r()*.2, near = 23+r()*4, far = near+9+r()*15, turn = (r()-.5)*.6, s = Math.sin(a), c = Math.cos(a);
    out.push(worm(r, [[s*near, 5+r()*4, c*near], [s*(near+3), 2.5, c*(near+3)], [Math.sin(a+turn)*(far-4), 1.6, Math.cos(a+turn)*(far-4)], [Math.sin(a+turn*2)*far, 1.6+r()*4, Math.cos(a+turn*2)*far]], 1.3+r()*.9, 1.4));
  }
  return out;
}
/** The face they hold together, less its mouth. In the head's own space: the middle of the hood's opening is the origin. */
const HEAD: Pt = [0, 108.5, 12];
function face(): Worm[] {
  const r = random(41), out: Worm[] = [], put = (path: [Pt, Pt, Pt, Pt], thick: number, w = .32) => out.push(worm(r, path, thick, w, HEAD, .05));
  // Behind everything, so no cloth is seen through them.
  for (let i = 0; i < 20; i++) { const y = -10+i*1.05, w = Math.sqrt(Math.max(0, 1-(y/12.4)**2))*8; put([[-w, y, -2.4], [-w*.3, y+(r()-.5)*4, .4], [w*.3, y+(r()-.5)*4, .4], [w, y, -2.4]], 1.25+r()*.4, .5); }
  for (const s of [-1, 1]) {
    const eye: Pt = [s*3.9, 3.5, 2.2];
    for (let i = 0; i < 4; i++) put(arc([eye[0], eye[1], eye[2]+i*.25], 2.9+i*.55, 2.7+i*.5, r()*6, 4.6+r(), 1.1), 1+r()*.25, .22);
    // Brow, cheek and the long line down to the jaw.
    put([[s*.8, 6.8, 3.4], [s*3.4, 8.6, 3.2], [s*6.4, 7.6, 1.6], [s*8.2, 3.6, -.8]], 1.35);
    put([[s*7.4, 2.4, .2], [s*7, -1.5, 1.9], [s*5.6, -5.6, 2.2], [s*3.6, -9.8, 1.4]], 1.35);
    put([[s*1.6, -.2, 4], [s*3.6, -1.6, 3.7], [s*5.4, -3.4, 2.7], [s*5.8, -7, 1.6]], 1.15);
  }
  put([[.2, 7.6, 3.6], [-.5, 4, 4.6], [.6, 1.6, 5.2], [-.2, -.6, 5]], 1.35, .2);
  // The ones that hang out of the hood.
  for (let i = 0; i < 9; i++) { const x = (i-4)*1.6; put([[x, -7.6, 1.4], [x*1.1, -12, 4.2], [x*1.2+(r()-.5)*4, -17-r()*5, 6], [x*1.3+(r()-.5)*7, -22-r()*9, 6.4]], 1.05+r()*.5, 1.1); }
  return out;
}
const MOUTH: Pt = [0, -5.2, 3.4];
function mouth(): Worm[] {
  const r = random(77), from: Pt = [HEAD[0]+MOUTH[0], HEAD[1]+MOUTH[1], HEAD[2]+MOUTH[2]];
  return Array.from({ length: 6 }, (_, i) => worm(r, arc([0, 0, .2+i*.12], 2.5+i*.34, 1.7+i*.36, r()*6, 4.8+r(), .7), .95+r()*.3, .2, from, .05));
}
/** A hand: more fingers than a hand has, and none of them the same length. Its palm the origin, reaching along +y. */
function fingers(seed: number, from: Pt): Worm[] {
  const r = random(seed);
  return Array.from({ length: 15 }, (_, i) => {
    const a = i*2.4, near = 1+(i%5)*1.05, out = (i < 6 ? 1.5 : .9)*near, long = i < 6 ? 17+r()*9 : 9+r()*7, s = Math.sin(a), c = Math.cos(a);
    return worm(r, [[s*near, -9, c*near], [s*out*1.4, 0, c*out*1.4], [s*out*2.1, long*.55, c*out*1.6], [s*out*(1.2+r()*1.6), long, c*out*1.8+2]], 1.15+r()*.85, 1, from);
  });
}

const cloth = () => flesh({ dye: 0xc27a2c, deep: 0x1d0e10, wet: .1,
  bend: `
    float fall=smoothstep(.2,.62,dead+.1*(1.-p.y/124.)), ang=atan(p.x,p.z);
    float heap=3.5+5.*exp(-dot(p.xz,p.xz)*.0021)+2.2*sin(ang*5.+p.y*.21)*sin(p.y*.33);
    float shake=(h*1.3+smoothstep(0.,.08,dead)*(1.-smoothstep(.2,.4,dead))*2.2)*sin(p.y*.5+time*31.);
    p.x+=shake*.7; p.z+=(1.1+1.6*h)*sin(p.y*.09+ang*2.-time*2.1)*(1.-smoothstep(30.,86.,p.y))*.6;
    p.y=mix(p.y,max(.6,heap*(.35+.65*p.y/124.)),fall);
    float wide=1.+fall*(.5+.22*sin(ang*3.+2.)+.55*smoothstep(40.,110.,Q.y));
    p.xz*=wide; p.x+=fall*smoothstep(70.,124.,Q.y)*-22.;`,
  mark: `
    // Inside the hood and down the front there is no light at all.
    float slit=smoothstep(1.,-1.,abs(Q.x)-mix(12.5,4.3,smoothstep(4.,64.,Q.y)))*step(0.,Q.z)*(1.-smoothstep(93.,95.,Q.y));
    float cowl=(1.-smoothstep(.86,1.,length((Q.xy-vec2(0.,108.5))/vec2(8.9,12.1))))*step(5.,Q.z);
    float dark=max(slit,cowl);
    float mud=1.-smoothstep(6.,44.,Q.y+18.*sin(Q.x*.21)+9.*sin(Q.z*.33));
    dye=mix(dye,vec3(.17,.13,.08),mud*.72);
    float stain=smoothstep(.1,.22,texture2D(grit,Q.xy*.0061+.2).g-.5+.1*sin(Q.y*.09));
    dye=mix(dye,vec3(.3,.1,.09),stain*.5);
    ao=mix(ao,.0,dark); dye=mix(dye,vec3(.02,.008,.012),dark); deep=mix(deep,vec3(.02,.006,.01),dark);`,
});
const sleeve = () => flesh({ dye: 0xba742a, deep: 0x1d0e10, wet: .1 });

export const many = { tall: TALL, make(rank: number): Figure {
  const root = new T.Group(), turned = new T.Group(), body = new T.Group();
  // He turns to her, and enough to the front to be seen.
  turned.rotation.y = -.62;
  root.add(turned); turned.add(body);
  const wool = cloth(), arm = sleeve();
  skinned(body, robe(), wool);
  const inside = worms(filling(), PINK), head = new T.Group(), jaw = new T.Group();
  body.add(inside, head);
  head.position.set(...HEAD);
  head.add(worms(face(), { ...PINK, along: 18, ground: -HEAD[1] }), jaw);
  jaw.position.set(...MOUTH);
  jaw.add(worms(mouth(), { ...PINK, along: 18, ground: -HEAD[1]-MOUTH[1] }));
  const sides = [-1, 1].map((s) => {
    const a = new T.Group(), b = new T.Group(), palm = new T.Group();
    skinned(a, upper(), arm); skinned(b, lower(), arm);
    body.add(a, b, palm);
    palm.add(worms(fingers(300+s*7, [s*20, 60, 20]), { ...PINK, ground: -60 }));
    return { s, a, b, palm };
  });
  const sway = rank*1.9;
  return { root, pose({ time, attack: k, hit, dying }) {
    const up = 1-ease(.16, .5, dying), breath = Math.sin(time*1.3+sway), rear = ease(0, .14, dying)*up;
    body.position.set(-1.5*breath*up, 0, k*20-hit*7);
    body.rotation.set((.05+.3*k-.24*hit-.16*rear)*up, 0, (.025*breath+.05*hit)*up);
    head.rotation.set((.1+.05*Math.sin(time*.9)+.1*k-.3*hit-.5*rear)*up, (.12*Math.sin(time*.53+sway))*up, (.1*Math.sin(time*.71)+.16*hit)*up);
    head.position.set(0, HEAD[1], HEAD[2]+2*k);
    const open = Math.max(k, hit*.6, rear*1.2);
    jaw.scale.set(1+.35*open, 1+1.5*open+.12*Math.max(0, Math.sin(time*2.3)), 1);
    jaw.position.y = MOUTH[1]-1.6*open;
    for (const { s, a, b, palm } of sides) {
      const near = s > 0;
      const shoulder: Pt = [s*19, 89, -2];
      // One hand is held out to be shaken; the other keeps back until he means it.
      const rest: Pt = near ? [11+1.4*breath, 64+2*Math.sin(time*1.1), 37] : [-12, 55+1.5*breath, 25];
      const strike: Pt = near ? [9, 84, 60] : [-8, 76, 56], thrown: Pt = [s*36, 92+s*7, 6], dead: Pt = [s*46, 3, 14];
      const hand = rest.map((v, i) => lerp(lerp(lerp(lerp(v, strike[i]!, k), thrown[i]!, hit), [s*30, 118, 4][i]!, rear), dead[i]!, 1-up)) as Pt;
      const top = shoulder.map((v, i) => lerp(v, [s*17, 4, 2][i]!, 1-up)) as Pt;
      const elbow: Pt = [(top[0]+hand[0])/2+s*8*up, Math.max(4, (top[1]+hand[1])/2-13*up*(1-k*.7)), (top[2]+hand[2])/2-3];
      reach(a, top, elbow, LONG); reach(b, elbow, hand, LONG);
      a.scale.x = a.scale.z = b.scale.x = b.scale.z = 1;
      if (up < 1) { a.scale.z = b.scale.z = lerp(.4, 1, up); }
      palm.position.set(...hand);
      palm.quaternion.copy(b.quaternion);
      palm.scale.set(1, 1+.85*k, 1);
      if (dying > .12) { palm.position.set(lerp(hand[0], s*20, ease(.12, .3, dying)), lerp(hand[1], 60, ease(.12, .3, dying)), lerp(hand[2], 20, ease(.12, .3, dying))); palm.quaternion.slerp(new T.Quaternion(), ease(.12, .3, dying)); }
    }
  } };
} };
