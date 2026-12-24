import * as T from 'three';
import { random } from '../palette.ts';
import type { Pt } from '../materials.ts';
import { ease, lerp, once, worms, type Figure, type Worm } from './kit.ts';

/**
 * A Handful: what gets away from Brother Many. The worms that were his hand still are one, and it walks: up on its
 * fingertips, what is left of a wrist held up behind like a neck, looking about.
 */

const TALL = 40;
const PINK = { dye: 0xc9605f, other: 0xe9b5a0, deep: 0x4d0b1c };

/** The five of them: which way each goes out from the palm, how far, and how thick it is; the thumb is last. */
const FINGERS = [
  { turn: -1.2, out: 17, up: 9, thick: 1.5 }, { turn: -.42, out: 23, up: 13, thick: 1.6 }, { turn: .18, out: 24, up: 14, thick: 1.65 },
  { turn: .78, out: 21, up: 12, thick: 1.5 }, { turn: 2.35, out: 17, up: 8, thick: 1.8 },
] as const;
const PALM: Pt = [0, 17, 0];

/** Flat on the ground and on its way out, from a mesh whose own origin is `from`. */
function away(r: () => number, thick: number, from: Pt): Worm['path'] {
  const a = r()*Math.PI*2, far = 12+r()*34, d = a+(r()-.5)*1.6, long = 9+r()*8, x = Math.sin(a)*far, z = Math.cos(a)*far*.45+3;
  return ([-.5, -.15, .2, .5] as const).map((k, i): Pt => { const w = i === 1 || i === 2 ? (r()-.5)*8 : 0; return [x+Math.sin(d)*long*k+Math.cos(d)*w-from[0], thick-from[1], z+Math.cos(d)*long*k*.6-from[2]]; }) as unknown as Worm['path'];
}
const worm = (r: () => number, path: Worm['path'], thick: number, wriggle: number, from: Pt): Worm =>
  ({ path, to: away(r, thick, from), r: thick, wriggle, speed: 2.6+r()*2.6, phase: r()*40, tint: r()**1.6, after: .05+r()*.3 });

/** One finger, plaited: out from its knuckle at the origin, over its middle joint and down onto its tip. */
const finger = FINGERS.map((f, i) => once((): Worm[] => {
  const r = random(610+i), s = Math.sin(f.turn), c = Math.cos(f.turn), from = PALM;
  return Array.from({ length: 7 }, (_, k): Worm => {
    const a = k/7*Math.PI*2, w = 2.1+(k%2)*.5, x = Math.cos(a)*w, y = Math.sin(a)*w;
    const at = (out: number, up: number, twist: number): Pt => { const q = x*Math.cos(twist)-y*Math.sin(twist), u = x*Math.sin(twist)+y*Math.cos(twist); return [s*out+c*q, up+u, c*out*.8-s*q]; };
    return worm(r, [at(-4, 0, 0), at(f.out*.34, f.up, 1.4), at(f.out*.98, f.up*.72, 2.6), at(f.out+(r()-.5)*2, -PALM[1]+1.2+r()*2, 3.6)], f.thick*(.85+r()*.35), .34, from);
  });
}));
/** The palm, one knot of them. */
const palm = once((): Worm[] => {
  const r = random(640), out: Worm[] = [];
  for (let i = 0; i < 26; i++) {
    const a = r()*Math.PI*2, high = (r()-.4)*7, w = 5+r()*4, by = 2.2+r()*1.8;
    out.push(worm(r, [0, 1/3, 2/3, 1].map((k): Pt => [Math.sin(a+by*k)*w, high+Math.sin(k*3+a)*2.6, Math.cos(a+by*k)*w*.85]) as unknown as Worm['path'], 1.5+r()*.8, .4, PALM));
  }
  return out;
});
/** What was a wrist: a stalk of them, split at the top where he used to go on. */
const WRIST: Pt = [1, 19, -4];
const wrist = once((): Worm[] => {
  const r = random(671);
  return Array.from({ length: 15 }, (_, i): Worm => {
    const a = i*2.4, w = 1.2+(i%4)*1.15, s = Math.sin(a)*w, c = Math.cos(a)*w, long = 15+r()*8, lean = .9+r()*.8;
    return worm(r, [[s, -4, c], [s*1.1+2, long*.4, c-3], [s*1.2+1, long*.8, c-2], [s*(1.6+lean)-3, long+r()*3, c*(1.6+lean)+3]], 1.25+r()*.6, .75, WRIST);
  });
});

export const handful = { tall: TALL, make(rank: number): Figure {
  const root = new T.Group(), body = new T.Group(), knot = new T.Group(), neck = new T.Group();
  root.add(body); body.add(knot, neck);
  // The two of them never stand alike.
  root.rotation.y = -.5+(rank%2)*.9;
  const under = (at: Pt) => ({ ...PINK, along: 16, ground: -at[1] });
  knot.add(worms(palm(), under(PALM)));
  neck.add(worms(wrist(), under(WRIST)));
  const legs = finger.map((of, i) => { const g = new T.Group(); g.add(worms(of(), under(PALM))); body.add(g); return { g, turn: FINGERS[i]!.turn }; });
  return { root, pose({ time, attack: k, hit, dying }) {
    const up = 1-ease(.02, .3, dying), t = time*3.1+rank*2.3, leap = k*k;
    body.position.set(0, (leap*13+hit*2)*up, (leap*18-hit*6)*up);
    body.rotation.set((-.55*leap+.35*hit)*up, 0, (.05*Math.sin(t*.5)+.2*hit)*up);
    knot.position.set(PALM[0], PALM[1]+(1.1*Math.sin(t)-3*hit)*up, PALM[2]);
    neck.position.set(WRIST[0], WRIST[1]+(1.1*Math.sin(t)-3*hit)*up, WRIST[2]);
    neck.rotation.set((.18*Math.sin(t*.37)+.5*k-.6*hit)*up, (.7*Math.sin(t*.29+rank))*up, (.2*Math.sin(t*.43))*up);
    legs.forEach(({ g, turn }, i) => {
      // One finger at a time is lifted and put down: it drums them.
      const drum = Math.max(0, Math.sin(t*1.7-i*1.15))**4*(1-k)*(1-hit);
      g.position.set(PALM[0], PALM[1]+(1.1*Math.sin(t)-3*hit)*up, PALM[2]);
      const lift = (-.34*drum-1.05*leap+.12*hit)*up;
      g.rotation.set(Math.cos(turn)*lift, 0, -Math.sin(turn)*lift);
      g.scale.setScalar(lerp(1, 1+.16*k, up));
    });
  } };
} };
