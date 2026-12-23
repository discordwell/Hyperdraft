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
import type { SetLevels, Share } from '../shape.tsx';
import { asked, rest } from '../spot-play.ts';
import { batches } from './batches.ts';
import type { Hour } from './hours.ts';
import { finish, group, type Paint, box, rod, type Pt, cord } from './materials.ts';
import { P, random, type Step } from './palette.ts';

export type XYZ = readonly [number, number, number];

/** One thing's move: draws it `t` of the way along; `where`, for one that goes to somebody. */
export type Move = (t: number, where?: Share) => void;

export type Made = {
  /** What moves, by the names its line in ../spots.ts gives. */
  readonly play?: Readonly<Record<string, Move>>;
  /** What moves by itself, by the stage's clock in seconds: 0 on a stage that stands still. */
  readonly idle?: (time: number) => void;
  /** Told how many times as wide as it is high the stage is, whenever that changes: 1.9 to 4, a phone held sideways over 3.4. */
  readonly fit?: (wide: number) => void;
};

export type SpotSet = {
  /** The act's far skyline from here: moved across and up, in thousandths of the picture's height, and its parts not seen from here by name. */
  readonly skyline?: { readonly at?: readonly [number, number]; readonly without?: readonly string[] };
  /** What lies below the horizon behind the set: the act's own street, mud or water; a sea of smoke far below; or nothing, where the set fills it. */
  readonly ground: 'street' | 'smoke' | 'none';
  build(k: Kit): Made;
};

/** The deck's depth, and one thousandth of the stage's height there. */
const DECK = { z: 3.2, unit: .0018 };

export function kit(root: T.Group, id: string, levels: SetLevels, seed: number) {
  const deck = group(root, 0, 0, DECK.z);
  deck.scale.setScalar(DECK.unit); deck.name = 'deck';
  const pins: { readonly g: T.Group; at: Share; readonly z: number }[] = [];
  const backs: T.Group[] = [];
  const joints = new Set<T.Object3D>([deck]);
  let aspect = 2;
  const seat = (p: (typeof pins)[number]) => p.g.position.set((p.at.x-.5)*aspect*(5-p.z), (.5-p.at.y)*(5-p.z), p.z);
  const x = (u: number) => 2000*(u-.5), y = (v: number) => 500-1000*v;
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
     * under it and the face below down out of the picture.
     */
    ground(from: number, to: number, v: number, body: Paint, lip: Paint, back = 0): void {
      const a = x(from), b = x(to), w = b-a, m = (a+b)/2, h = y(v)*(1+back/1000);
      box(deck, body, m, h-405, -10-back, w, 800, 14);
      box(deck, lip, m, h-5, -4-back, w, 10, 12);
      box(deck, P.deep, m, h-15, -2-back, w, 10, 7);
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

/** Builds a spot's set in the world, and answers what fits it to the stage's width and what moves it on. */
export function standSet(scene: T.Group, set: SpotSet, id: string, levels: SetLevels, hour: Hour, step: Step, noon: boolean) {
  const root = group(scene), { k, joints, fit } = kit(root, id, levels, 836);
  root.name = 'spot';
  const made = set.build(k);
  finish(root, NEAR, step, noon, hour.rim === undefined ? {} : { rim: hour.rim });
  batches(root, [...joints], true);
  rest();
  const began = new Map<string, { readonly of: object; readonly at: number }>();
  const drawn = new Map<string, object>();
  return {
    fit(a: number) { fit(a); made.fit?.(a); },
    animate(time: number) {
      made.idle?.(time);
      for (const [name, a] of asked) {
        const move = made.play?.[name];
        if (move === undefined) continue;
        if ('at' in a) {
          if (drawn.get(name) !== a) move(a.at, a.where);
          drawn.set(name, a);
          continue;
        }
        let b = began.get(name);
        if (b?.of !== a) began.set(name, b = { of: a, at: time });
        const t = time === 0 ? 1 : Math.min(1, (time-b.at)/a.seconds);
        if (drawn.get(name) !== a) move(t, a.where);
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
