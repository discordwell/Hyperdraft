import * as T from 'three';
import { POOL } from '../../mechanics/line/cards.ts';
import type { Cover, LightName } from './cover.ts';
import { cord, group, mesh, weather, type Pt } from './materials.ts';
import { P, random } from './palette.ts';
import { board } from './props.ts';
import { block, dust, flick, floor, ink, iron, pole, ribbon, slivers, sparks, swirl } from './things.ts';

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
  // ---- plain ----
  scout: { back: 'roofs', from: [22, -14, .95], at: .3, fill: 1, put: [-.16, 0], sun: [.8, .25, .7], look: [0, -14, 1],
    with: ({ all, on, at, hand }) => { const g = on('stance'), e = at('crown', [2.6, .4, 7]), to = (k: number): Pt => [e[0]+k, e[1]+k*.06, e[2]+k*.35]; pole(g, P.brass, to(-1), to(13), 2.3, 2.7); pole(g, P.brass, to(12), to(30), 3.1, 3.9); pole(g, P.iron, to(28), to(31), 4.6); pole(g, P.ice, to(30), to(31.4), 3.6); hand(1, to(19)); block(all, -30, 0, 0, 190, 80, 46); } },
  bail_out: { back: 'steps', from: [62, -12, .95], at: .3, fill: 1, she: 'aside', put: [.1, 0], sun: [.9, .5, 0],
    pose: (s) => { s.at = [-26, 8]; s.loose = 1; s.feet = 8; s.ride = [[-22, 26, 0], .62, .5, [0, 8, 0], 0, 0, [-58, 58, 24], [26, 78, 30]]; },
    with: ({ all, her, foot, drop }) => { drop(); foot(1, [16, 40, 12], [2, 42, 14]); foot(-1, [10, 14, -8], [-6, 34, -4]); const b = board(all); b.position.set(34, 38, 18); b.scale.setScalar(.8); b.rotation.set(1.1, -.5, .9); weather(b, 90); dust(all, 0xf0c4d8, [-34, 6, 0], [-1, .2, -.3], { n: 12, size: 24 }); return [b, her.getObjectByName('stance')!]; } },
  powerslide: { back: 'park', from: [58, -3, .95], at: 0, fill: 1, put: [-.05, .02], lean: -14, sun: [-.7, .1, 0], trick: { act: 'trick' },
    pose: (s) => { s.shove = 1.35; s.ride = [[-22, 34, 0], .62, .9, [8, 8, 0], 0, .12, [-54, 14, 14], [22, 82, 26]]; },
    with: ({ all, back }) => { floor(back); dust(all, 0xffe3ee, [4, 5, 30], [-1, .1, .2], { n: 18, far: 130, size: 40 }); dust(all, 0xffe3ee, [4, 5, -26], [-1, .1, -.3], { n: 18, far: 130, size: 40, seed: 5 }); } },

  // ---- spin ----
  frontside_180: { back: 'knights', from: [6, -36, .8], at: .27, fill: 1.02, sun: [-.85, .35, 0], with: ({ all }) => { swirl(all, GOLD, { turns: .5, r: 40, y: [60, 84], wide: 11, end: 190 }); } },
  three_sixty: { back: 'pipe', from: [10, -18, 1.35], at: .4, fill: .92, sun: [.1, .1, 0], with: ({ all }) => { swirl(all, GOLD, { turns: 1, r: 42, y: [58, 92], wide: 11, end: 350 }); } },
  body_varial: { back: 'arches', from: [26, -30, 1.2], at: .36, fill: .92, sun: [-.9, 0, 0], pose: (s) => { s.ride[0][1] += 8; s.feet += 8; },
    with: ({ all }) => { swirl(all, GOLD, { turns: .8, r: 38, y: [106, 112], wide: 10, end: 150 }); swirl(all, 0xff5a1e, { turns: -.8, r: 46, y: [48, 48], wide: 9, end: 40 }); } },
  wind_up: { back: 'cog', from: [24, -14, 1.2], at: .067, fill: 1.05, put: [0, -.08], sun: [.9, .3, 0], pose: (s) => { s.at = [0, 42]; s.ride[6] = [22, 40, 20]; s.ride[7] = [-20, 44, 20]; },
    with: ({ all }) => { const n = 90; cord(all, P.brass, Array.from({ length: n }, (_, i) => { const a = i/n*Math.PI*9; return [25*Math.cos(a), 2+i/n*37, 25*Math.sin(a)] as Pt; }), 2.7); return [block(all, 0, 0, 0, 90, 26, 60)]; } },
  windmill: { back: 'roofs', from: [10, -16, 1.8], at: .4, fill: 1.06, sun: [-.9, .2, .5],
    pose: (s) => { s.at = [0, 0]; s.turn = 0; s.ride[3] = [0, 8, 0]; },
    with: ({ all }) => { const hub: Pt = [-46, 8, 0], tower = group(all); pole(tower, P.bark, [-46, -110, -34], [-46, 24, -34], 34, 20); pole(tower, P.stone, [-46, 22, -34], [-46, 44, -34], 24, 3); pole(tower, P.brass, [-46, 8, -30], [-46, 8, 9], 5); weather(tower, 120);
      return [1, 2, 3].map((i) => { const a = i*Math.PI/2, b = board(all); b.position.set(hub[0]+46*Math.cos(a), hub[1]+46*Math.sin(a), 0); b.rotation.set(1.35, 0, a, 'ZXY'); weather(b, 90); return b; }); } },
  overrotate: { back: 'chains', from: [16, -18, 1.15], at: .36, fill: 1.02, sun: [.8, -.2, 0], pose: (s) => { s.tip = 2.35; s.loose = 1; s.feet = 24; s.ride[6] = [-52, 78, 14]; s.ride[7] = [50, 74, 12]; },
    with: ({ all, drop }) => { drop(); const b = board(all); b.position.set(66, 34, -10); b.rotation.set(1.9, .5, .8); weather(b, 90); const g = group(all, 0, 74, 0); g.rotation.z = .5; swirl(g, GOLD, { turns: 1.6, r: 50, y: [-26, 22], wide: 12, end: 300, grow: .25 }); return [b]; } },
  blur: { back: 'sky', from: [6, -14, 1.1], at: .4, fill: .98, put: [.34, 0], sun: [.6, 0, 0], with: ({ again }) => { [.38, .36, .34, .32, .3].forEach((at, i) => again(at, [0x7a4a1c, 0x99621f, 0xb87c2a, 0xd1973c, 0xe4b155][i]!, .82-.14*i, [-26*(i+1), -1.5*i, -7*(i+1)])); } },
  big_spin: { back: 'sky', from: [18, -44, 1.05], at: .4, fill: .9, sun: [.05, .15, 1.15], pose: (s) => { s.loose = 1; s.feet = 48; s.ride[0][1] += 14; },
    with: ({ all, stance }) => { const y = stance.at[1]+stance.ride[3][1]; for (const [a, o] of [[.5, .5], [1, .28]] as const) { const b = board(all); b.position.set(stance.at[0], y, 0); b.rotation.y = stance.turn+stance.shove+a; b.traverse(m => { if (m instanceof T.Mesh) m.material = ink(0xb87320, o); }); } swirl(all, GOLD, { turns: .9, r: 45, y: [y, y], wide: 9, end: 60, x: stance.at[0] }); } },
  revert: { back: 'roofs', from: [214, 34, 1.15], at: .5, fill: .92, put: [.1, .06], sun: [-.7, .5, 0], pose: (s) => { s.at = [0, 0]; s.turn = -2.2; },
    with: ({ all, back }) => { floor(back); for (const [r, e] of [[30, 128], [30, 308], [46, 118], [46, 298]] as const) ribbon(all, GOLD, Array.from({ length: 41 }, (_, i) => { const a = (e-150*(1-i/40))*Math.PI/180; return { on: [r*Math.cos(a), .8, r*Math.sin(a)] as Pt, face: [Math.cos(a), 0, Math.sin(a)] as Pt }; }), r > 40 ? 10 : 5); dust(all, 0xffe2ae, [-14, 4, 20], [-1, .15, .4], { n: 10, size: 20, far: 50 }); dust(all, 0xffe2ae, [14, 4, -20], [1, .15, -.4], { n: 10, size: 20, far: 50, seed: 3 }); } },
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
