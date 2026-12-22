import * as T from 'three';
import { POOL } from '../../mechanics/line/cards.ts';
import type { Cover, LightName } from './cover.ts';
import { mesh, weather } from './materials.ts';
import { P, random } from './palette.ts';
import { board } from './props.ts';
import { dust, flick, iron, slivers, sparks, swirl } from './things.ts';

/** The inks a trail is drawn in: its edges, a shade over the light's own. */
const GOLD = 0xff9d1e, BLUE = 0x3fa9ff, ROSE = 0xff4f97;

/** A stone, `r` round, seen as big as it feels. */
function pebble(p: T.Object3D, x: number, y: number, z: number, r: number): T.Mesh {
  const g = new T.SphereGeometry(r, 40, 28), at = g.getAttribute('position'), v = new T.Vector3(), rnd = random(8), k = Array.from({ length: 9 }, () => new T.Vector3(rnd()-.5, rnd()-.5, rnd()-.5).normalize());
  for (let i = 0; i < at.count; i++) { v.fromBufferAttribute(at, i); let d = 1; for (const a of k) d -= .22*Math.max(0, v.clone().normalize().dot(a)-.72); v.multiplyScalar(d); at.setXYZ(i, v.x*1.18, v.y*.9, v.z); }
  g.computeVertexNormals(); return mesh(p, P.aged, g, x, y, z);
}

/**
 * Every card's picture, by its key: a line a card, for a card that is a trick; more for one that is a picture of something
 * else. `render/cards.ts` draws them, and says how to add one.
 */
const COVERS: Readonly<Record<string, Cover>> = {
  // ---- the starter ----
  ollie: { back: 'spires', from: [14, -38, .72], at: .2, lean: -6, fill: 1, sun: [-1.1, -.5, 0] },
  brace: { back: 'troops', from: [52, -14, .95], at: .4, fill: 1, put: [-.12, 0], look: [30, 0, 1], sun: [1.3, .3, 0],
    pose: (s) => { s.at = [0, 0]; s.loose = 1; s.feet = 4.5; s.ride = [[-14, 33, 0], -.34, .5, [18, 46, 6], Math.PI/2-.12, .1, [0, 0, 0], [0, 0, 0]]; s.left = { on: [20, 0, 7], w: 1 }; s.right = { on: [-13, 0, 7], w: 1 }; },
    with: ({ all }) => {
      for (const [y, z] of [[70, 2], [48, -6], [30, 8]] as const) { slivers(all, ROSE, [{ head: [30, y, z], back: [150, 34, -70], wide: 1.3 }]); sparks(all, [28, y, z], [.7, .5, .2], { n: 26, far: 34, spread: .9, wide: .9, seed: y, hex: 0xff9a4a }); }
    } },
  boneless: { back: 'ships', from: [-34, -34, .74], at: .36, lean: 10, fill: 1, sun: [.9, .5, 0], look: [-10, -10, 1] },
  ollie_180: { back: 'cathedral', from: [148, -26, .85], at: .32, fill: 1, sun: [-.75, .2, .55], with: ({ all }) => { swirl(all, GOLD, { turns: .5, r: 52, y: [66, 84], wide: 13, end: 60 }); } },
  ollie_flip: { back: 'guns', from: [22, -34, .8], at: .3, fill: 1.02, sun: [-.9, .35, .42], with: ({ on }) => flick(on('board'), BLUE, { turns: .6, r: 12, wide: 4, x: [-27, 27], end: 200 }) },
  five_o: { back: 'steps', from: [-46, -20, .84], at: .42, fill: 1, put: [.1, 0], sun: [.5, .5, 0], with: ({ all, stance }) => { iron(all); sparks(all, [stance.at[0]-20, 16, 0], [-1, .5, -.5], { n: 190, far: 130, spread: .45, wide: .6 }); } },
  nose_grab: { back: 'dome', from: [6, -32, .86], at: .36, lean: -14, fill: 1.02, sun: [-.9, .4, 0] },
  pebble: { back: 'sky', from: [24, -4, 1.1], at: .12, she: 'aside', fill: .84, put: [-.1, -.12], sun: [.35, .1, .78], trick: { act: 'bail' },
    pose: (s) => { s.at = [-6, 44]; s.tip = .7; },
    with: ({ all, her }) => {
      const b = board(all); b.position.set(-38, 20, 0); b.rotation.set(.1, .1, -.5); weather(b, 90); her.getObjectByName('board')!.visible = false;
      const s = pebble(all, 22, 13, 0, 17); sparks(all, [2, 8, 4], [-.2, 1, .2], { n: 26, far: 34, wide: 1, spread: .8, hex: ROSE }); dust(all, 0xe9c8d8, [-30, 2, 6], [-1, .1, 0], { size: 16, n: 8 }); return [s, b];
    } },

  // ---- spin ----
  five_forty: { back: 'bell', from: [-24, -24, 1.35], at: .4, fill: 1.04, sun: [.95, .45, 0], with: ({ all }) => { swirl(all, GOLD, { turns: 1.5, r: 44, y: [44, 116], wide: 13, end: 10, grow: .2 }); } },

  // ---- grind ----
  fifty_fifty: { back: 'arches', from: [40, -24, .84], at: .42, fill: 1, sun: [-.8, .1, 0], with: ({ all, stance }) => { iron(all); sparks(all, [stance.at[0]-20, 16, 0], [-1, .4, -.4], { n: 170, far: 120, spread: .4, wide: .7 }); } },

  // ---- Hands ----
  melon: { back: 'park', from: [-30, -30, .84], at: .4, lean: 16, fill: 1.02, sun: [.7, .5, .3] },

  // ---- flip ----
  kickflip: { back: 'ships', from: [36, -36, .84], at: .36, lean: -8, fill: 1.02, sun: [-.7, .1, 0], look: [6, -16, 1], with: ({ on }) => flick(on('board'), BLUE, { turns: .8, r: 12, wide: 5, x: [-28, 28], end: 90 }) },
};

type Pooled = { readonly kind: 'spin' | 'grind' | 'hands' | 'flip' | null };
const kindOf = (key: string): Pooled['kind'] => (POOL as Readonly<Record<string, Pooled | undefined>>)[key]?.kind ?? null;
/** The light a card's kind burns in; the war's rose for a card of none. */
export const lightOf = (key: string): LightName => { const kind = kindOf(key); return kind === null ? 'rose' : ({ spin: 'gold', grind: 'ember', hands: 'green', flip: 'blue' } as const)[kind]; };

/** Every card there is a picture to draw of. */
export const COVERED: readonly string[] = [...new Set([...Object.keys(POOL), ...Object.keys(COVERS)])];

/** A card's picture: its own line, or, until it has one, its own move from somewhere its name picks. */
export function coverOf(key: string): Cover {
  const own = COVERS[key];
  if (own) return own;
  let n = [...key].reduce((x, c) => (x*31+c.charCodeAt(0)) >>> 0, 7);
  const pick = <X,>(of: readonly X[]): X => { const x = of[n%of.length]!; n = Math.floor(n/of.length)+977; return x; }, kind = kindOf(key);
  return { back: pick(['spires', 'cathedral', 'dome', 'steps', 'bell', 'cog', 'chains', 'troops', 'arches', 'knights', 'wire', 'park'] as const), from: [pick([14, -34, 36, -48, 24]), pick([-34, -24, -30]), pick([.8, .92])], lean: pick([-10, 8, 14, -6]), at: .4, fill: 1, sun: [pick([-.8, .8, -.4]), pick([.4, -.3, .1]), pick([0, .4])],
    with: ({ all, on, stance, trick }) => {
      if (kind === 'spin') swirl(all, GOLD, { turns: Math.max(.5, Math.abs(trick.turns)), r: 50, y: [40, 98], wide: 12, end: 80 });
      if (kind === 'flip') flick(on('board'), BLUE, { turns: .7, r: 12, wide: 5, x: [-28, 28], end: 120 });
      if (kind === 'grind') { iron(all); sparks(all, [stance.at[0]-20, 16, 0], [-1, .5, -.4], { n: 160, far: 120, spread: .45, wide: .7 }); }
    } };
}
