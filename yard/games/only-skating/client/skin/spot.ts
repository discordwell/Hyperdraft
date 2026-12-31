// What a spot's set is built with, and what stands it in the act's world (world.ts). A set is one file in skin/spots/: it
// draws what she rides at her contact, the foes' floor and perches at theirs (all three from its line in ../spots.ts),
// the one large thing the place is, and what stands round it; and it gives back what moves.
//
// Three ways to stand a thing, because a stage is anything from 1.9 to 3.8 times as wide as it is high:
//
// - `deck`: the plane the feet are on, in front of everything. Across it is measured in shares (`x(.165)`), so it
//   stretches with the stage; up it is thousandths of the stage's height (`y(.733)`). For what runs under feet: a rail, a
//   lip, a floor. A round thing here is an oval on a phone.
// - `pin(u, v, z)`: a group hung at a share of the picture at a depth, never stretched, in thousandths of the picture's
//   height. For everything with a shape: the bell, a pot, a statue. It keeps its share at every width.
// - `back(z)`: the middle distance, in thousandths of the picture's height from its centre, opened sideways on a wide
//   stage as the skyline is. For walls and rows with no end to them.
//
// `z` runs from 3.2 (the deck) back to about -14, where the skyline begins. From 2.3 back the smoke lies over things,
// thicker the deeper and the lower they stand.

import * as T from 'three';
import type { Cast } from '../../../../packages/shell/src/cinema/scene.tsx';
import type { SetLevels, Share } from '../shape.tsx';
import type { PaintedCart } from './crosses.ts';
import type { PaintedScuff } from './cutouts/scuff.ts';
import { asked, rest, type Where } from '../spot-play.ts';
import { signOf, spotOf, type Country, type SpotId } from '../spots.ts';
import { batches } from './batches.ts';
import { chalkOn } from './chalk.ts';
import type { Hour } from './hours.ts';
import { finish, group, type Paint, box, egg, loft, rod, type Pt, cord } from './materials.ts';
import { P, random, type Step } from './palette.ts';

export type XYZ = readonly [number, number, number];

/** One thing's move: draws it `t` of the way along; `where`, for one that goes to somebody. */
export type Move = (t: number, where?: Where) => void;

export type Made = {
  /** What moves, by the names its line in ../spots.ts gives. */
  readonly play?: Readonly<Record<string, Move>>;
  /** What moves by itself, by the stage's clock in seconds: 0 on a stage that stands still. */
  readonly idle?: (time: number) => void;
  /** Told how many times as wide as it is high the stage is, whenever that changes: 1.9 to 4, a phone held sideways over 3.4. */
  readonly fit?: (wide: number) => void;
};

/** A fight whose place is one painting in a few panes and whose people are painted poses (cutouts/): `cast` answers null for one who is not painted yet, and he stands there as he always did. */
export type Paints = {
  fetch(): Promise<void>;
  /** The place as a painting, or null for one that is not painted yet: whoever is painted stands in it as it is built. */
  readonly world: (() => { readonly root: T.Group; animate(time: number): void }) | null;
  /** Another fight begins in it: whoever is cast is the first of his kind. */
  begins(): void;
  cast(key: string): Cast | null;
  /** Her figure, to be posed by her tricks (theatre.tsx `skating`). */
  her(key: string): PaintedScuff;
  /** What he has over her (crosses.ts). */
  cart?(): PaintedCart;
};

export type SpotSet = {
  /** The act's far skyline from here: moved across and up, in thousandths of the picture's height, and its parts not seen from here by name. */
  readonly skyline?: {
    readonly at?: readonly [number, number]; readonly without?: readonly string[];
    /** Another back in its place, from another part of the same country (deeps.ts): draws it into the far group, for the spot it is. */
    readonly far?: (far: T.Group, id: SpotId) => void;
  };
  /** What lies below the horizon behind the set: the act's own street, mud or water; a sea of smoke far below; or nothing, where the set fills it. */
  readonly ground: 'street' | 'smoke' | 'none';
  /** Fetches what a spot of it needs beside this file: a painting (painted.ts). */
  fetch?(id: SpotId): Promise<void>;
  build(k: Kit): Made;
};

/**
 * What the ground is made of where it is cut through under everybody's feet, from `a` to `b` and down from `h`, its near
 * face at `z`: how each country was built, or what has been trodden into it. Low in light, since the plates stand on it.
 */
type Section = (deck: T.Group, a: number, b: number, h: number, z: number, r: () => number) => void;
/** Courses of dressed stone, longer the deeper they lie, a few of them out of line. */
function courses(deck: T.Group, a: number, b: number, h: number, z: number, r: () => number, dyes: readonly number[], rows: readonly (readonly [number, number, number])[]): void {
  for (const [from, tall, long] of rows) for (let u = a+8-r()*long; u<b; ) { const w = long*(.7+r()*.6), l = Math.max(a, u), e = Math.min(b, u+w-5); if (e-l>10) box(deck, dyes[Math.floor(r()*dyes.length)]!, (l+e)/2, h-from-tall/2, z-4+r()*3, e-l, tall-5, 6); u += w; }
}
const city: Section = (deck, a, b, h, z, r) => {
  courses(deck, a, b, h, z, r, [P.shadow, P.deep, P.stone], [[4, 34, 150], [40, 44, 210], [150, 60, 260]]);
  // The city's own pipe between two courses, patched where it has burst.
  rod(deck, P.iron, [a, h-116, z], [b, h-116, z], 17, 17, 8); for (let u = a+70; u<b-20; u += 340) { box(deck, P.scrap, u, h-116, z+2, 15, 46, 34); if (r()<.5) { box(deck, P.tomb, u+140, h-116, z+4, 70, 38, 34); for (const e of [-24, 24]) box(deck, P.scrap, u+140+e, h-116, z+6, 5, 42, 36); } }
};
const front: Section = (deck, a, b, h, z, r) => {
  // Mud, the road that was there before the mud, and what has gone down in it since.
  const seam = (from: number, tall: number, dye: number): void => { let l = h-from; for (let u = a; u<b; u += 92) { const e = Math.min(b, u+92), n = h-from-(r()-.5)*20, m = box(deck, dye, (u+e)/2, (l+n)/2-tall/2, z-3, Math.hypot(e-u, n-l)+3, tall, 6); m.rotation.z = Math.atan2(n-l, e-u); l = n; } };
  seam(34, 13, P.tomb); seam(96, 22, P.asphalt); seam(124, 9, P.tomb);
  for (let u = a+30; u<b-20; u += 46+r()*70) { const v = h-150-r()*90; egg(deck, r()<.4 ? P.asphalt : P.stone, u, v, z-3, 12+r()*20, 8+r()*10, 5); }
  for (let u = a+90, i = 0; u<b-60; u += 210+r()*130, i++) {
    const g = group(deck, u, h-64-(i%2)*8, z+1); g.rotation.z = (r()-.5)*.9;
    if (i%4 === 0) { rod(g, P.rubbed, [-30, 0, 0], [30, 0, 0], 4.4, 4.4, 6); for (const e of [-1, 1]) for (const q of [-1, 1]) egg(g, P.rubbed, e*32, q*4, 0, 6.5, 6, 4); }
    else if (i%4 === 1) { loft(g, P.moss, [[-20, 9, 5], [6, 9, 5], [14, 4, 3], [28, 4, 3]], 1, 0, 0, 7); }
    else if (i%4 === 2) { egg(g, P.rubbed, 0, 0, 0, 15, 13, 7); for (const e of [-1, 1]) egg(g, P.deep, e*5, -1, 6, 3.6, 4, 2.4); box(g, P.rubbed, 0, -12, 0, 15, 8, 8); }
    else { loft(g, P.fern, [[-3, 27, 8], [0, 23, 8], [12, 16, 8], [18, 5, 4]], 1, 0, 0, 9); }
  }
};
const dome: Section = (deck, a, b, h, z, r) => {
  // One slab, the girder it lies on, and his cellar's vaults under that.
  box(deck, P.steel, (a+b)/2, h-3, z-3, b-a, 5, 6); box(deck, P.dusk, (a+b)/2, h-30, z-3, b-a, 42, 5);
  box(deck, P.iron, (a+b)/2, h-58, z, b-a, 9, 8); box(deck, P.shadow, (a+b)/2, h-78, z-3, b-a, 34, 5); box(deck, P.iron, (a+b)/2, h-98, z, b-a, 9, 8);
  for (let u = a+40; u<b; u += 90) for (const e of [-66, -91]) egg(deck, P.steel, u, h+e, z+4, 3.6, 3.6, 2.6);
  for (let u = a+60; u<b+200; u += 400) { const c = Math.min(b, u+400); if (c-u<390) break; box(deck, P.stone, u, h-250, z-2, 54, 300, 6); for (let i = 0; i<9; i++) { const t = Math.PI*(i+.5)/9; box(deck, i%2 ? P.stone : P.slate, u+200-Math.cos(t)*182, h-190+Math.sin(t)*76, z-2, 66, 25, 6, 0, Math.atan2(.42*Math.cos(t), Math.sin(t))); } box(deck, P.deep, u+200, h-240, z-5, 330, 170, 4); if (r()<.8) { rod(deck, P.brass, [u+200, h-118, z], [u+200, h-136, z], 1.6); egg(deck, P.wick, u+200, h-141, z, 5, 6, 4); } }
};
const SECTION: Readonly<Record<Country, Section>> = {
  'holy-ground': city, 'last-park': city, 'no-mans-land': front, 'deep-end': dome,
  // The undercity's own pipes are what is under everything.
  undercity: (deck, a, b, h, z, r) => courses(deck, a, b, h, z, r, [P.shadow, P.deep, P.moss], [[8, 42, 300], [52, 42, 300], [96, 42, 300], [140, 60, 380]]),
};

/** The deck's depth, and one thousandth of the stage's height there. */
export const DECK = { z: 3.2, unit: .0018 };
/** A ground that runs out of the picture on the right goes on to here: the picture travels along it as a fight ends (table.tsx `TRAVELS`). */
export const GOES_ON = { from: 1.06, to: 1.3 } as const;

export function kit(root: T.Group, id: SpotId, levels: SetLevels, seed: number) {
  const deck = group(root, 0, 0, DECK.z);
  deck.scale.setScalar(DECK.unit); deck.name = 'deck';
  const pins: { readonly g: T.Group; at: Share; readonly z: number }[] = [];
  const backs: T.Group[] = [];
  const joints = new Set<T.Object3D>([deck]);
  let aspect = 2;
  const seat = (p: (typeof pins)[number]) => p.g.position.set((p.at.x-.5)*aspect*(5-p.z), (.5-p.at.y)*(5-p.z), p.z);
  const x = (u: number) => 2000*(u-.5), y = (v: number) => 500-1000*v;
  const dig = random(seed+71);
  const run = (from: number, to: number, v: number, body: Paint, lip: Paint, back: number, worn: () => number): void => {
    const a = x(from), b = x(to), w = b-a, m = (a+b)/2, h = y(v)*(1+back/1000);
    box(deck, body, m, h-405, -10-back, w, 800, 14);
    box(deck, lip, m, h-5, -4-back, w, 10, 12);
    box(deck, P.deep, m, h-15, -2-back, w, 10, 7);
    SECTION[spotOf(id).in](deck, a, b, h-30, -4-back, worn);
  };
  const k = {
    /** Which spot is built, for a set that is more than one (../spots.ts `set`). */
    id,
    hero: levels.hero, floor: levels.floor, perches: levels.perches, deck, x, y,
    /** The same numbers every time, for what is worn and uneven. */
    r: random(seed),
    /** A group at a share of the picture and a depth, never stretched: its own zero is that point, its unit a thousandth of the picture's height. */
    pin(u: number, v: number, z: number): T.Group {
      const g = group(root); g.scale.setScalar((5-z)*.001);
      const p = { g, at: { x: u, y: v }, z };
      pins.push(p); joints.add(g); seat(p);
      return g;
    },
    /** Stands a pin at another share: a bell over whoever it is to come down on. */
    move(g: T.Group, at: Share): void {
      const p = pins.find((q) => q.g === g)!;
      p.at = at; seat(p);
    },
    /** The middle distance at a depth, from the picture's centre. */
    back(z: number): T.Group {
      const g = group(root, 0, 0, z); g.scale.setScalar((5-z)*.001);
      backs.push(g); joints.add(g);
      return g;
    },
    /** A part that moves by itself: turned and moved after the set is built, it stays one piece. */
    part(parent: T.Object3D, x = 0, y = 0, z = 0): T.Group {
      const g = group(parent, x, y, z); joints.add(g);
      return g;
    },
    /**
     * A flat run of ground on the deck from one share to another, its worn edge at `v`: a slab with a lip, a shadow
     * under it and the face below down out of the picture. One that reaches the picture's right edge goes on past it, by
     * numbers of its own, so that what is worn before the edge stays as it is.
     */
    ground(from: number, to: number, v: number, body: Paint, lip: Paint, back = 0): void {
      if (to === GOES_ON.from) run(to, GOES_ON.to, v, body, lip, back, random(seed+72));
      run(from, to, v, body, lip, back, dig);
    },
    /** A bar to grind on the deck, worn bright along its top, through points whose heights are where wheels touch it. */
    bar(points: readonly (readonly [number, number])[], r: number, body: Paint, worn: Paint): void {
      const at: Pt[] = points.map(([u, h]) => [u, h-r, 0]);
      cord(deck, body, at, r, false);
      cord(deck, worn, at.map(([u, h]) => [u, h+r*.72, r*.44]), r*.3, false);
      for (const [u, h] of at.slice(1, -1)) rod(deck, body, [u-1, h, 0], [u+1, h, 0], r*1.05);
    },
  };
  return { k, joints, fit(a: number) {
    aspect = a;
    deck.scale.x = DECK.unit*a/2;
    for (const p of pins) seat(p);
    for (const b of backs) b.scale.x = b.scale.y*Math.max(1, a/2.18);
  } };
}
export type Kit = ReturnType<typeof kit>['k'];

/** Something that goes after where it is asked to be, `speed` of its way a second, and is there at once on a stage that stands still. `to` is the set's `play` for it; its `idle` goes in the set's. */
export function follows(speed: number, show: (at: number) => void): { to(goal: number): void; idle(time: number): void } {
  const now = { at: 0, goal: 0, time: 0 };
  show(0);
  return {
    to(goal) { now.goal = goal; if (now.time === 0 && now.at !== goal) show(now.at = goal); },
    idle(time) {
      const step = time === 0 ? 1 : Math.max(0, time-now.time)*speed; now.time = time;
      if (now.at !== now.goal) show(now.at = Math.abs(now.goal-now.at) <= step ? now.goal : now.at+Math.sign(now.goal-now.at)*step);
    },
  };
}

/** Builds a spot's set in the world, and answers what fits it to the stage's width and what moves it on. */
export function standSet(scene: T.Group, set: SpotSet, id: SpotId, levels: SetLevels, hour: Hour, step: Step, noon: boolean) {
  const root = group(scene), { k, joints, fit } = kit(root, id, levels, 836);
  root.name = 'spot';
  const made = set.build(k);
  finish(root, NEAR, step, noon, hour.rim === undefined ? {} : { rim: hour.rim });
  batches(root, [...joints], true);
  rest();
  const mark = chalkOn(root, (wide) => signOf(id, wide));
  const began = new Map<string, { readonly of: object; readonly at: number }>();
  const drawn = new Map<string, object>();
  return {
    fit(a: number) { fit(a); made.fit?.(a); mark.fit(a); },
    animate(time: number) {
      made.idle?.(time); mark.animate(time);
      for (const [name, a] of asked) {
        const move = made.play?.[name];
        if (move === undefined) continue;
        if ('at' in a) {
          if (drawn.get(name) !== a) move(a.at, a.where);
          drawn.set(name, a);
          continue;
        }
        let b = began.get(name);
        if (b?.of !== a) began.set(name, b = { of: a, at: time-Math.max(0, a.since?.() ?? 0)/1000 });
        const t = time === 0 ? 1 : Math.min(1, (time-b.at)/a.seconds);
        if (drawn.get(name) !== a) move(a.from+(a.to-a.from)*t, a.where);
        if (t >= 1) drawn.set(name, a);
      }
    },
  };
}
/** How far off a set is painted, of the skyline's 1: nearer, its metal is brighter and its dyes deeper. */
const NEAR = .62;

/** A sea of smoke far below a high place, from the horizon down: lit from under by the city, dark near her. */
export function smokeSea(map: T.Texture, clock: T.IUniform<number>, tint: XYZ): T.Mesh {
  const m = new T.Mesh(new T.PlaneGeometry(2, 1.2), new T.ShaderMaterial({
    depthWrite: false, transparent: true, uniforms: { smog: { value: map }, time: clock, tint: { value: new T.Vector3(...tint) } },
    vertexShader: 'varying vec2 st; void main(){ st=uv; vec4 p=projectionMatrix*viewMatrix*vec4(0.,0.,-9.5,1.); gl_Position=vec4(position.x*p.w,(position.y-.55)*p.w,p.z,p.w); }',
    fragmentShader: `
      uniform sampler2D smog; uniform float time; uniform vec3 tint; varying vec2 st;
      void main(){
        float down=1.-st.y;
        // Billows seen from above: long banks at the horizon, round heads nearer, each lit along its top.
        float far=1./(.12+down);
        vec2 q=vec2((st.x-.5)*(1.7+1.25*far),far*.34);
        vec2 drift=vec2(time*.0028,0.);
        #define PUFF(p) (texture2D(smog,(p)*.31+drift,2.).b*1.5+texture2D(smog,(p)*.83-drift*1.7,2.5).g*.8-1.15)
        float puff=PUFF(q), lit=puff-PUFF(q+vec2(.012,.05));
        vec3 c=mix(vec3(.3,.22,.36),vec3(.07,.085,.14),smoothstep(.0,.5,down));
        c*=1.+.9*puff;
        c+=vec3(.62,.2,.36)*max(0.,lit)*1.1*(1.-smoothstep(.1,.62,down));
        c+=vec3(.12,.17,.27)*max(0.,-lit)*.8;
        gl_FragColor=vec4(c*tint,smoothstep(.0,.16,down+puff*.14));
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 1;
  return m;
}
