import * as T from 'three';
import { POOL } from '../../mechanics/line/cards.ts';
import type { Cover, LightName } from './cover.ts';
import { longHand } from './gods.ts';
import { box, cord, egg, group, mesh, weather, type Pt } from './materials.ts';
import { P, random } from './palette.ts';
import { board, wheel } from './props.ts';
import { arm, block, bones, burst, candle, cassette, contract, deck, dust, flick, floor, ghost, gleam, gum, holes, hoop, ink, iron, pole, ribbon, road, rose, rotted, sink, slate, slivers, snail, sparks, swirl, weight, wing } from './things.ts';

/** The inks a trail is drawn in: its edges, a shade over the light's own. */
const GOLD = 0xff9d1e, BLUE = 0x3fa9ff, ROSE = 0xff4f97, LIME = 0x9fe04a, EMBER = 0xff6a24;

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
  // What a foe hands her.
  sign_here: { back: 'sky', from: [-14, 10, 1.05], she: 'gone', fill: 1.24, put: [0, .16], lean: -9, light: 'violet', sun: [.7, .3, .4], with: ({ all }) => [contract(all)] },
  // ---- plain ----
  scout: { back: 'roofs', from: [22, -14, .95], at: .3, fill: 1, put: [-.16, 0], sun: [.8, .25, .7], look: [0, -14, 1],
    with: ({ all, on, at, hand }) => { const g = on('stance'), e = at('crown', [2.6, .4, 7]), to = (k: number): Pt => [e[0]+k, e[1]+k*.06, e[2]+k*.35]; pole(g, P.brass, to(-1), to(13), 2.3, 2.7); pole(g, P.brass, to(12), to(30), 3.1, 3.9); pole(g, P.iron, to(28), to(31), 4.6); pole(g, P.ice, to(30), to(31.4), 3.6); hand(1, to(19)); block(all, -30, 0, 0, 190, 80, 46); } },
  bail_out: { back: 'steps', from: [62, -12, .95], at: .3, fill: 1, she: 'aside', put: [.1, 0], sun: [.9, .5, 0],
    pose: (s) => { s.at = [-26, 8]; s.loose = 1; s.feet = 8; s.ride = [[-22, 26, 0], .62, .5, [0, 8, 0], 0, 0, [-58, 58, 24], [26, 78, 30]]; },
    with: ({ all, her, foot, drop }) => { drop(); foot(1, [16, 40, 12], [2, 42, 14]); foot(-1, [10, 14, -8], [-6, 34, -4]); const b = board(all); b.position.set(34, 38, 18); b.scale.setScalar(.8); b.rotation.set(1.1, -.5, .9); weather(b, 90); dust(all, 0xf0c4d8, [-34, 6, 0], [-1, .2, -.3], { n: 12, size: 24 }); return [b, her.getObjectByName('stance')!]; } },
  powerslide: { back: 'park', from: [58, -3, .95], at: 0, fill: 1, put: [-.05, .02], lean: -14, sun: [-.7, .1, 0], trick: { act: 'trick' },
    pose: (s) => { s.shove = 1.35; s.ride = [[-22, 34, 0], .62, .9, [8, 8, 0], 0, .12, [-54, 14, 14], [22, 82, 26]]; },
    with: ({ all, back }) => { floor(back); dust(all, 0xffe3ee, [4, 5, 30], [-1, .1, .2], { n: 18, far: 130, size: 40 }); dust(all, 0xffe3ee, [4, 5, -26], [-1, .1, -.3], { n: 18, far: 130, size: 40, seed: 5 }); } },
  mixtape: { back: 'sky', from: [10, -8, 1.3], at: 0, fill: .98, sun: [-.6, .35, .4], pose: (s) => { s.at = [0, 0]; s.ride[6] = [-13, 88, 12]; s.ride[7] = [24, 92, 16]; },
    with: ({ all, drop }) => { drop(); const c = cassette(all); c.position.set(0, -23, 0); c.scale.set(.98, .98, 1.5);
      ribbon(all, 0x3a1a22, Array.from({ length: 90 }, (_, i) => { const t = i/89; return { on: [-34-190*t, -56+26*Math.sin(t*9)*t+t*22, 8-40*t] as Pt, face: [.2*Math.sin(t*11), 1, .4*Math.cos(t*11)] as Pt }; }), 9, 0x6b3040); return [c]; } },
  everything_at_once: { back: 'sky', from: [12, -30, 1.15], at: .4, fill: 1, sun: [0, .1, 0], trick: { act: 'trick', turns: 0, air: .5, grab: 'toe' },
    with: ({ all, again }) => { [[0xffb02e, -62, 6], [0xff5a1e, -32, -14], [0x8fd13f, 32, -14], [0x3fa9ff, 62, 6]].forEach(([hex, x, y], i) => again([.2, .3, .5, .62][i]!, hex!, .95, [x!, y!, -26+Math.abs(x!)*-.2])); burst(all, ROSE, [8, 78, -60], 190, { n: 30, round: 12, wide: 3, from: 62 }); } },
  owe_it: { back: 'spires', from: [0, -4, 1.3], she: 'gone', fill: .84, put: [-.16, 0], light: 'violet', sun: [.1, .2, 0], look: [0, -10, 1],
    with: ({ all }) => { const h = group(all, 30, 44, 2); h.scale.setScalar(58); longHand(h, 1, 1.4); const p = group(all, 0, 46, 0); p.rotation.set(0, .16, -.08); box(p, ink(0xeadfc6), 0, 0, 0, 104, 58, 1.2, .3); const w = 3.2;
      pole(p, P.deep, [-34, -15, 1], [-34, 15, 1], w); hoop(p, P.deep, -8, 0, 1, 13.5, w); cord(p, P.deep, [[16, 15, 1], [16, -4, 1], [24, -14, 1], [33, -4, 1], [33, 15, 1]], w); for (const x of [-26, 11, 41]) egg(p, P.vigil, x, -15, 1, 2.6); return [p]; } },
  pay_them_back: { back: 'cathedral', from: [6, -14, 1.45], at: 0, fill: 1, light: 'violet', lean: 6, sun: [.1, .3, 0], trick: { act: 'trick' },
    pose: (s) => { s.at = [-50, 12]; s.loose = 1; s.feet = 7; s.ride = [[2, 44, 0], -.5, .5, [48, 82, 12], .3, .3, [12, 74, 14], [22, 78, 16]]; },
    with: ({ all, cast }) => { burst(all, 0xc88aff, [30, 90, -22], 56, { n: 20, round: 6, wide: 3, from: 8 }); return [cast('bailiff', 52, 0, -4, 112, 0)]; } },
  long_way_round: { back: 'roofs', from: [-86, 13, 2.3], at: 0, fill: .62, put: [-.34, -.3], sun: [.42, .16, .34], look: [36, 4, .5], trick: { act: 'trick' }, with: ({ back }) => { floor(back, 0, 2200); road(back, [[-120, 0], [40, 0], [210, -90], [360, 130], [600, 330], [860, 40], [1100, -40], [1500, 260], [2200, 180]], 74); } },
  lean_on_it: { back: 'troops', from: [14, -12, 1.05], at: 0, fill: .96, put: [-.1, 0], sun: [-.9, .4, 0], trick: { act: 'trick' }, pose: (s) => { s.at = [-8, 0]; s.tip = .26; s.loose = 1; s.feet = 5; s.ride = [[0, 50, 0], -.1, 1.1, [0, 8, 0], 0, 0, [-20, 52, 14], [24, 78, 4]]; },
    with: ({ all, drop, foot }) => { drop(); foot(-1, [14, 6, 14], [2, 28, 14]); block(all, 58, 150, -4, 46, 260, 50); deck(all, [-44, 33, -6], [0, .3, 1.32], .9); } },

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
  carve: { back: 'park', from: [62, -4, .95], at: .2, fill: 1, put: [.1, 0], lean: 30, level: true, sun: [-.8, .3, .5], pose: (s) => { s.at = [0, 0]; s.ride = [[-6, 30, 0], -.6, .5, [0, 8, 0], 0, .1, [-44, 60, -10], [30, 12, 26]]; s.right = null; s.left = null; },
    with: ({ all }) => { for (const [z, w] of [[8, 9], [-8, 6]] as const) ribbon(all, GOLD, Array.from({ length: 60 }, (_, i) => { const t = i/59; return { on: [14-230*t, 1, z-90*t*t] as Pt, face: [0, .12, 1] as Pt }; }), w); dust(all, 0xffe2ae, [-26, 5, 0], [-1, .15, -.3], { n: 12, size: 24, far: 70 }); } },
  nine_hundred: { back: 'sky', from: [8, -16, 1.75], at: .42, fill: .96, sun: [0, 0, 1.12], with: ({ all }) => { swirl(all, 0xff6a14, { turns: 2.5, r: 43, y: [34, 142], wide: 14, end: 30, grow: .12 }); } },
  backspin: { back: 'roofs', from: [10, -4, 1.25], at: 0, fill: .98, sun: [.7, .4, .45], trick: { act: 'trick' }, pose: (s) => { s.tip = 2.75; s.at = [0, 6]; s.turn = .5; s.ride = [[0, 44, 0], -.12, .5, [6, 14, 0], .1, -.1, [-44, 100, 12], [44, 98, 10]]; },
    with: ({ all, back }) => { floor(back); swirl(all, GOLD, { turns: 1.3, r: 58, y: [6, 6], wide: 10, end: 60 }); swirl(all, GOLD, { turns: .8, r: 40, y: [84, 84], wide: 8, end: 200 }); } },
  red_mist: { back: 'spires', from: [4, -20, .9], at: 0, she: 'aside', fill: .9, light: 'ember', sun: [0, .3, .5], trick: { act: 'trick' }, pose: (s) => { s.at = [0, 0]; s.ride = [[0, 48, 0], -.1, 1.2, [0, 8, 0], 0, 0, [-34, 40, 12], [34, 42, 16]]; s.clench = 1; },
    with: ({ all, again, on, her }) => { const g = again(0, 0x120406, 1); her.traverse(o => { o.visible = !(o as T.Mesh).isMesh; }); const e = on('crown'); for (const x of [-2.7, 2.7]) { const m = egg(e, ink(0xfff2d0), x, .4, 7.6, 1.9, 1.3, 1); m.visible = true; } const r = random(4); for (let i = 0; i < 26; i++) dust(all, i%2 ? 0xff3a1e : 0xa8160c, [(r()-.5)*220, r()*46, -20-r()*50], [r()-.5, .3, 0], { n: 2, size: 58, far: 20, opacity: .5, seed: i }); return [g]; } },
  centrifuge: { back: 'dome', from: [6, 12, 1.9], at: .4, fill: 1, sun: [0, .2, 0], pose: (s) => { s.at = [0, 0]; s.ride = [[0, 48, 0], 0, .3, [0, 8, 0], 0, 0, [-46, 74, 4], [46, 74, 4]]; },
    with: ({ all, cast }) => { swirl(all, GOLD, { turns: 1.9, r: 52, y: [18, 26], wide: 12, end: 40, grow: .5 }); return [12, 168, 214, 326].map((a, i) => { const t = a*Math.PI/180, m = cast('trooper', 0, 0, 0, 58, 0, 'hit'), g = group(all, 112*Math.cos(t), 56+16*Math.sin(i*2.2), 80*Math.sin(t)); g.add(m); m.position.set(0, 0, 0); g.rotation.set(.3*Math.sin(i*3), 0, -Math.cos(t)*1.35); return g; }); } },
  storm_eye: { back: 'chains', from: [0, -8, 1.9], at: 0, fill: .98, sun: [0, .3, .3], trick: { act: 'trick' }, pose: (s) => { s.at = [0, 6]; s.loose = 1; s.feet = 8; s.ride = [[0, 34, 0], .02, 1.35, [0, 8, 0], 0, 0, [-20, 44, 22], [20, 44, 22]]; },
    with: ({ all, foot }) => { foot(1, [12, 12, 14], [26, 26, 20]); foot(-1, [-10, 12, 16], [-24, 26, 18]); for (let i = 0; i < 8; i++) swirl(all, i%2 ? 0xa8661c : 0x7a4315, { turns: .56, r: 52+i*9, y: [2+i*15, 6+i*15], wide: 13, end: 178-i*4, white: i%2 ? 0xe3ac54 : 0xb87a30 }); const r = random(31); for (let i = 0; i < 9; i++) { const a = 3.3+r()*2.9, k = 74+r()*46; const b = box(all, P.wood, k*Math.cos(a), 10+r()*110, k*Math.sin(a), 22, 3, 5); b.rotation.set(r()*3, r()*3, r()*3); } } },
  kinetic: { back: 'cog', from: [16, -6, 1.6], she: 'gone', fill: .94, sun: [-.7, .4, 0], with: ({ all }) => {
    const g = group(all); for (const z of [-26, 26]) { pole(g, P.nickel, [-70, 112, z], [70, 112, z], 2.4); for (const x of [-70, 70]) pole(g, P.nickel, [x, 0, z], [x, 112, z], 2.4); } box(g, P.shadow, 0, 0, 0, 160, 6, 66, 1);
    [-24, 0, 24, 48].forEach(x => { for (const z of [-26, 26]) pole(g, P.linen, [x, 112, z], [x, 44, 0], .7); wheel(g, x, 34, 0, 11.8); }); const a = 1.0, x = -48-78*Math.sin(a), y = 112-78*Math.cos(a); for (const z of [-26, 26]) pole(g, P.linen, [-48, 112, z], [x+5, y+8, 0], .7); wheel(g, x, y, 0, 11.8);
    ribbon(all, GOLD, Array.from({ length: 30 }, (_, i) => { const t = i/29, b = a*(1-t*.96); return { on: [-48-78*Math.sin(b), 112-78*Math.cos(b), -1] as Pt, face: [Math.sin(b), Math.cos(b), 0] as Pt }; }), 17); weather(g, 120); return [g]; } },
  vertigo: { back: 'sky', from: [0, 0, 1.7], at: .3, fill: .66, sun: [0, 0, 0], trick: { act: 'bail' }, pose: (s) => { s.at = [0, 40]; s.tip = .9; s.turn = .6; s.loose = 1; s.feet = 20; s.ride = [[0, 48, 0], .2, .4, [26, 2, 0], .9, .6, [-46, 96, 6], [40, 104, 10]]; },
    with: ({ back }) => { for (const k of [0, Math.PI]) { const n = 260, w = 34, at = Array.from({ length: n }, (_, i) => { const t = i/(n-1), a = k+t*Math.PI*7, r = 420*(1-t)**1.5+4; return { on: [r*Math.cos(a), 90+r*Math.sin(a), -90] as Pt, face: [Math.cos(a)*(1-t), Math.sin(a)*(1-t), 0] as Pt }; }); ribbon(back, k ? 0x5a5a5a : 0x101010, at, w*1.7, k ? 0x5a5a5a : 0x101010); } } },

  // ---- grind ----
  fifty_fifty: { back: 'arches', from: [40, -24, .84], at: .42, fill: 1, sun: [-.8, .1, 0], with: ({ all, stance }) => { iron(all); sparks(all, [stance.at[0]-20, 16, 0], [-1, .4, -.4], { n: 170, far: 120, spread: .4, wide: .7 }); } },
  rail_ride: { back: 'cathedral', from: [66, -10, .95], at: .4, fill: 1, put: [.16, 0], lean: -7, sun: [-.5, .3, 0], with: ({ all, stance }) => { iron(all, { from: -620, to: 62, posts: 12 }); sparks(all, [stance.at[0]-20, 16, 0], [-1, .5, .55], { n: 150, far: 120, spread: .4, wide: .6 }); } },
  smith: { back: 'arches', from: [18, -30, .92], at: .4, fill: 1, put: [.08, 0], lean: -4, sun: [.85, .3, .4], pose: (s) => { s.ride[4] = -.52; s.ride[3][1] += 1; }, with: ({ all, stance }) => { iron(all); sparks(all, [stance.at[0]-22, 16, 0], [-1, .7, -.2], { n: 120, far: 90, spread: .35, wide: .6 }); } },
  feeble: { back: 'chains', from: [-26, -42, .95], at: .42, fill: 1, put: [.05, 0], sun: [-.2, .5, 0], pose: (s) => { s.shove += .45; }, with: ({ all, stance }) => { iron(all, { to: 240 }); sparks(all, [stance.at[0]-14, 16, 0], [-1, -.1, .3], { n: 130, far: 100, spread: .4, wide: .6 }); } },
  handrail: { back: 'steps', from: [16, -4, 1.15], at: .42, fill: .82, put: [-.1, .16], lean: 24, level: true, look: [70, 20, 1], sun: [.9, .7, 0], with: ({ all, stance }) => {
    iron(all, { from: -260, to: 260, posts: 1 }); sparks(all, [stance.at[0]-20, 16, 0], [-1, .5, -.2], { n: 130, far: 100, spread: .35, wide: .6 });
    const g = group(all); g.rotation.z = 24*Math.PI/180; const k = Math.tan(24*Math.PI/180);
    for (let i = -7; i <= 8; i++) { const x = i*30, y = -k*x-30; box(g, P.stone, x, y-60, -34, 30, 120, 150, .4); box(g, P.edge, x+14, y-1, -34, 3, 2.6, 150, .4); if (i%2 === 0) pole(g, P.nickel, [x, y, 0], [x, y+40, 0], 1.8); } weather(g, 120, -200); } },
  sparks: { back: 'wire', from: [34, -14, .62], at: .42, she: 'aside', fill: .62, put: [.24, -.1], sun: [-.5, .1, 0], trick: { act: 'trick', grind: 'fifty' }, with: ({ all, stance, her }) => { iron(all, { to: 60 }); for (const [x, n, z] of [[-22, 120, .5], [22, 60, .7]] as const) sparks(all, [stance.at[0]+x, 15, 4], [-1, .55, z], { n, far: 105, spread: .55, wide: .45, seed: n }); return [her.getObjectByName('board')!]; } },
  not_a_scratch: { back: 'sky', from: [-6, -4, 1.5], at: 0, fill: .92, put: [0, -.02], sun: [-.7, .7, 0], trick: { act: 'trick' },
    pose: (s) => { s.ride = [[-1, 51, 0], .04, 1.1, [0, 8, 0], 0, 0, [-26, 45, 16], [20, 92, 26]]; },
    with: ({ all, back }) => { floor(back); const w = group(back); mesh(w, ink(0x4a4a4a), new T.PlaneGeometry(700, 260), 0, 100, -26);
      holes(back, -25, 330, 160, 90, (x, y) => !(Math.hypot((x+1)/34, (y-52)/62) < 1 || (Math.abs(x) < 46 && y < 20))); for (const [x, y] of [[-70, 96], [64, 60], [92, 118], [-104, 40]] as const) dust(all, 0xe8a27a, [x, y, -24], [.1, 1, .1], { n: 6, far: 36, size: 12, opacity: .5 }); } },
  dig_in: { back: 'steps', from: [-38, -14, .95], at: .42, fill: 1, put: [.12, 0], sun: [.9, .4, 0], with: ({ all, stance }) => { const x = stance.at[0]; block(all, x+20, 13, 0, 260, 60, 60); const r = random(21); for (let i = 0; i < 20; i++) { const a = r()*1.5+1.75, k = 18+84*r(), b = box(all, i%3 ? P.stone : P.slate, x-24+Math.cos(a)*k, 16+Math.sin(a)*k*.7, 8+(r()-.5)*44, 3+9*r(), 3+6*r(), 3+8*r(), .4); b.rotation.set(r()*3, r()*3, r()*3); } sparks(all, [x-24, 14, 6], [-.6, .8, .4], { n: 90, far: 80, spread: .5, wide: .6 }); dust(all, 0xe8a27a, [x-28, 14, 10], [-.7, .5, .3], { n: 10, size: 24, far: 50 }); } },
  long_rail: { back: 'roofs', from: [14, -8, 1.8], at: .42, fill: .56, put: [.1, .1], lean: -24, level: true, sun: [.12, .12, .74], with: ({ all, stance }) => { iron(all, { from: -900, to: 900, posts: 1, r: 4 }); sparks(all, [stance.at[0]-20, 16, 0], [-1, .4, 0], { n: 150, far: 170, spread: .25, wide: .8 }); } },
  darkslide: { back: 'wire', from: [24, -8, .92], at: .42, fill: 1, lean: -8, sun: [-.8, .4, .4], with: ({ all, stance }) => { iron(all, { to: 230 }); sparks(all, [stance.at[0]-6, 16, 0], [-1, .1, .3], { n: 170, far: 120, spread: .35, wide: .6 }); } },
  wax: { back: 'arches', from: [16, -4, 1.1], she: 'gone', fill: .8, put: [0, -.02], sun: [.02, .3, 0], with: ({ all }) => { iron(all, { from: -260, to: 260, y: 0, r: 5, posts: 3, h: 60 }); const c = [[-38, 34, 1], [0, 54, 1.25], [36, 26, .95]].map(([x, h, k]) => { const g = candle(all, h!); g.position.set(x!, 3, 0); g.scale.setScalar(k!); return g; }); const r = random(3); for (let i = 0; i < 17; i++) { const x = -56+i*7, l = 5+15*r(); pole(all, P.wax, [x, 3, 4.6], [x, -l, 5], 2.6, 1.7); egg(all, P.wax, x, -l, 5, 2.4, 3.4, 2.4); } box(all, P.wax, -4, 5, 0, 114, 3, 11, 1.4); return c; } },
  wallride: { back: 'chains', from: [16, -20, 1.0], at: 0, fill: .92, put: [0, .1], lean: 66, level: true, sun: [.9, .4, 0], trick: { act: 'trick' }, pose: (s) => { s.ride = [[-6, 34, 0], -.4, .4, [0, 8, 0], 0, 0, [-44, 66, 6], [40, 62, 8]]; },
    with: ({ all }) => { const g = group(all), r = random(6); for (let i = -9; i <= 9; i++) for (let j = -5; j <= 4; j++) box(g, r() < .5 ? P.scar : P.clay, i*30, -4, j*15+(i%2 ? 7 : 0), 28.4, 8, 13.6, .6); box(g, P.shadow, 0, -6, 0, 620, 8, 200); weather(g, 90, -40); sparks(all, [-24, 1, 6], [-1, .3, .3], { n: 90, far: 90, spread: .3, wide: .6 }); } },
  rot: { back: 'troops', from: [18, 2, 1.1], she: 'gone', fill: .94, sun: [-.8, .5, .35], look: [0, 12, 1], with: ({ all, back }) => { floor(back, 0, 620, P.fern); return [rotted(all)]; } },
  gravel_rash: { back: 'guns', from: [66, -6, .98], at: 0, fill: 1, put: [.2, 0], lean: 10, sun: [-.7, .4, 0], trick: { act: 'trick' }, pose: (s) => { s.shove = 1.2; s.ride = [[-22, 32, 0], .6, .8, [8, 8, 0], 0, .12, [-50, 12, 14], [22, 80, 26]]; },
    with: ({ all, back }) => { floor(back); const r = random(44); for (let i = 0; i < 70; i++) { const t = r()**.8, k = 1.2+2.6*r(), m = box(all, i%4 ? P.chalk : P.stone, 14+44*t, 4+(r()*40)*t, 16+(r()-.1)*60*t, k, k*.8, k*1.1, k*.3); m.rotation.set(r()*3, r()*3, r()*3); } dust(all, 0xe8a27a, [14, 5, 16], [.7, .3, .4], { n: 9, size: 24, far: 40, opacity: .6 }); } },
  slow_grind: { back: 'sky', from: [20, -6, 1.1], she: 'gone', fill: .9, put: [0, .04], sun: [-.3, .1, .86], with: ({ all }) => { iron(all, { from: -300, to: 300 }); const b = deck(all, [0, 21, 0], [0, 0, 0]), s = snail(all); s.position.set(0, 21.6, 0); s.scale.setScalar(.9); sparks(all, [-24, 16, 4], [-1, .8, .3], { n: 7, far: 30, spread: .4, wide: .8 }); return [b, s]; } },
  dead_weight: { back: 'cathedral', from: [22, -14, 1.05], at: 0, fill: 1, sun: [.8, .4, 0], trick: { act: 'trick' }, pose: (s) => { s.ride = [[-6, 24, 0], -.72, .6, [0, 8, 0], 0, 0, [-26, 62, 10], [20, 62, 14]]; s.feet = 0; }, with: ({ all, back }) => { floor(back); const w = weight(all); w.position.set(-1, 58, 0); w.scale.setScalar(1.12); w.rotation.z = -.07; for (const s of [-1, 1]) dust(all, 0xe8a27a, [s*30, 3, 6], [s, .1, .2], { n: 6, size: 16, far: 30 }); return [w]; } },
  body_armour: { back: 'knights', from: [6, -14, .98], at: 0, fill: .88, sun: [-.9, .5, 0], trick: { act: 'trick' }, pose: (s) => { s.ride = [[-1, 47, 0], -.02, 1.3, [0, 8, 0], 0, 0, [-34, 62, 20], [36, 66, 22]]; s.clench = 1; },
    with: ({ all }) => { const up = [-Math.PI/2, 0, Math.PI/2] as const; deck(all, [1, 56, 17], up, .66); deck(all, [-35, 60, 27], [up[0], 0, up[2]+.16], .92); deck(all, [37, 64, 29], [up[0], 0, up[2]-.12], .92); } },

  // ---- Hands ----
  melon: { back: 'park', from: [-30, -30, .84], at: .4, lean: 16, fill: 1.02, sun: [.7, .5, .3] },
  stalefish: { back: 'dome', from: [168, -30, .9], at: .4, fill: 1, lean: 8, sun: [.8, .4, .35] },
  hang_on: { back: 'roofs', from: [8, -8, 1.35], at: 0, fill: .92, put: [.2, -.05], sun: [-1, .2, 0], look: [0, -26, 1], trick: { act: 'trick' },
    pose: (s) => { s.ride = [[4, 50, 0], .1, .9, [10, 10, 0], .22, .1, [-7, 114, 2], [12, 119, 2]]; s.clench = 1; },
    with: ({ all, back }) => { pole(all, P.deep, [-74, 88, 0], [62, 132, 0], 2.6, 1.6); pole(all, P.deep, [-74, 88, 0], [-46, 22, -4], 3.4, 1.8); pole(all, P.brass, [-74, 88, -8], [-74, 88, 7], 8);
      const face = new T.Mesh(new T.CircleGeometry(178, 72), ink(0xf4f4f4)); face.position.set(-74, 88, -46); back.add(face); hoop(back, 0x141414, -74, 88, -44, 176, 6);
      for (let i = 0; i < 12; i++) { const a = i*Math.PI/6, at = (r: number): Pt => [-74+r*Math.cos(a), 88+r*Math.sin(a), -42]; pole(back, 0, at(132), at(160), i%3 ? 2.4 : 6).material = ink(0x101010); } } },
  one_foot: { back: 'bell', from: [30, -32, .92], at: .38, fill: 1, lean: -8, sun: [-.9, .1, 0], with: ({ foot }) => { foot(1, [48, 46, 26], [26, 48, 22]); } },
  nosebone: { back: 'ships', from: [26, -30, .98], at: .4, fill: 1, lean: 10, sun: [-.6, .5, 0], look: [20, -6, 1], pose: (s) => { s.ride[4] = -.7; s.ride[3][0] += 8; s.ride[0][0] -= 6; } },
  take_the_hit: { back: 'sky', from: [8, -14, 1.6], at: 0, fill: .92, put: [.05, 0], lean: -4, sun: [-.1, .1, 0], trick: { act: 'trick' },
    pose: (s) => { s.at = [-64, 8]; s.tip = -.42; s.loose = 1; s.feet = 6; s.ride = [[-12, 38, 0], .3, .3, [18, 52, 10], 1.4, 0, [6, 36, 14], [8, 72, 14]]; },
    with: ({ all, cast }) => { burst(all, ROSE, [-22, 54, -14], 62, { n: 20, round: 8, wide: 3.2, from: 7 }); return [cast('unbending', 88, 0, -8, 118, 0, 'attack')]; } },
  death_grip: { back: 'spires', from: [22, -20, 1.0], at: .34, fill: .84, put: [.06, .18], sun: [.8, .4, .3], with: ({ all, stance }) => { const [x, y] = stance.ride[3]; bones(all, [stance.at[0]+x-27, stance.at[1]+y-9, 0], 2.1); } },
  white_knuckles: { back: 'roofs', from: [4, 4, 1.1], at: 0, she: 'aside', fill: .56, put: [0, .14], trick: { act: 'trick' }, sun: [.5, .4, .4],
    pose: (s) => { s.ride = [[0, 54, -34], .1, Math.PI/2-.15, [10, 2, -30], .2, 0, [-19, 99, 13], [21, 99, 13]]; s.clench = 1; },
    with: ({ all, her }) => { block(all, 0, 94, -2, 420, 130, 26); return [her.getObjectByName('crown')!, her.getObjectByName('fist1')!, her.getObjectByName('fist-1')!]; } },
  long_game: { back: 'sky', from: [2, -8, 1.6], at: 0, fill: 1, sun: [.02, -.1, .62], trick: { act: 'trick' },
    pose: (s) => { s.at = [-52, 0]; s.ride = [[-8, 27, 0], -.3, .3, [0, 8, 0], 0, 0, [-6, 34, 12], [30, 56, 8]]; },
    with: ({ all, back, cast }) => { floor(back); const m = cast('attendant', 56, 0, 0, 100, 0); block(all, 0, 30, 0, 44, 30, 40); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i+j)%2) box(all, P.wax, -15+i*6, 30.4, -15+j*6, 6, .8, 6); const man = (x: number, z: number, c: number, h: number) => { const g = group(all, x, 30.6, z); pole(g, c, [0, 0, 0], [0, h*.7, 0], 3.4, 1.4); egg(g, c, 0, h*.8, 0, h*.2); }; man(-13, 6, P.wax, 12); man(-9, -8, P.wax, 16); man(12, 4, P.deep, 13); man(8, -9, P.deep, 18); man(1, 10, P.wax, 11); return [m]; } },
  hold_tight: { back: 'wire', from: [18, -26, .95], at: .4, fill: 1, sun: [.7, .5, .4], trick: { act: 'trick', grab: null }, pose: (s) => { s.loose = 1; s.feet = 24; s.ride = [[-4, 46, 0], -.5, .8, [14, 60, 13], 1.4, 1.2, [24, 72, 26], [22, 52, 27]]; s.look = 0; }, with: ({ foot }) => { foot(1, [22, 24, 6], [32, 46, 12]); foot(-1, [2, 18, -8], [16, 40, -6]); } },
  japan: { back: 'gate', from: [22, -28, .98], at: .4, fill: 1, sun: [-.1, .1, .82], look: [0, -14, 1], pose: (s) => { s.ride[1] = .2; s.ride[3] = [-14, 20, -6]; s.ride[4] = .5; s.ride[5] = .8; } },
  late_grab: { back: 'guns', from: [24, 2, .92], at: .4, fill: 1, put: [0, .04], lean: -4, sun: [.9, .3, 0], look: [0, 0, -1], pose: (s) => { s.at = [s.at[0], 2]; s.ride[4] = .06; }, with: ({ all, back, stance }) => { floor(back); dust(all, 0xe4efb0, [stance.at[0]-24, 3, 8], [-1, .12, .1], { n: 14, size: 22, far: 80 }); slivers(all, LIME, [0, 1, 2, 3].map(i => ({ head: [stance.at[0]-40-6*i, 12+i*17, -8] as Pt, back: [-90, 0, -10] as Pt, wide: 1.1 }))); } },
  handplant: { back: 'park', from: [-20, -16, 1.2], at: .36, fill: .94, put: [-.06, .06], sun: [.6, .4, .4], with: ({ all, stance }) => { block(all, stance.at[0]+70, -3, 0, 170, 90, 50); } },
  yank: { back: 'arches', from: [4, -12, 1.5], at: 0, fill: 1, sun: [.8, .3, 0], trick: { act: 'trick' }, pose: (s) => { s.at = [-62, 0]; s.ride = [[-16, 36, 0], .42, .5, [0, 8, 0], 0, 0, [-22, 58, 16], [2, 62, 16]]; s.clench = 1; },
    with: ({ all, cast }) => { const m = cast('trooper', 0, 0, 0, 80, 0, 'hit'), g = group(all, 62, 74, 0); g.add(m); m.position.set(0, 0, 0); g.rotation.z = 1.95; cord(all, P.gum, [[-84, 57, 16], [-60, 62, 16], [-20, 68, 10], [34, 72, 6], [50, 74, 4]], 1.7); hoop(g, P.gum, 0, -4, 0, 15, 2.2, true); slivers(all, LIME, [30, 54, 84].map((y, i) => ({ head: [100+i*6, y, -4] as Pt, back: [90, 6, -10] as Pt, wide: 1.4 }))); return [g]; } },
  crash_test: { back: 'sky', from: [0, -8, 1.3], at: 0, fill: .98, sun: [0, 0, 0], trick: { act: 'trick' }, pose: (s) => { s.ride = [[0, 47, 0], 0, 1.35, [0, 8, 0], 0, 0, [-46, 78, 4], [46, 78, 8]]; },
    with: ({ all, back }) => { const disc = (p: T.Object3D, x: number, y: number, z: number, r: number, lit: number, dark: number) => { for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.CircleGeometry(r, 24, i*Math.PI/2, Math.PI/2), ink(i%2 ? dark : lit)); m.position.set(x, y, z); p.add(m); } hoop(p, P.deep, x, y, z, r, r*.05); }; disc(back, 0, 52, -60, 104, 0xffffff, 0x000000); disc(all, 0, 60, 17, 9.5, 0xffe23a, 0x111111); for (const s of [-1, 1]) for (const y of [16, 48, 80]) slivers(all, LIME, [{ head: [s*70, y, 0], back: [s*70, (y-48)*.5, 0], wide: 1.8 }]); } },
  hangtime: { back: 'roofs', from: [8, 6, 1.35], at: 0, fill: .72, put: [0, .02], sun: [.75, .45, .4], look: [0, -24, 1], trick: { act: 'trick' }, pose: (s) => { s.at = [0, 0]; s.tip = -1.42; s.loose = 1; s.feet = 6; s.ride = [[0, 48, 0], -.06, .3, [0, -300, 0], 0, 0, [-20, 92, 10], [-16, 94, -10]]; },
    with: ({ all, drop, foot }) => { drop(); foot(1, [20, 34, 4], [26, 56, 6]); const b = deck(all, [4, 32, 0], [.06, 0, .03], 1.35); dust(all, 0xf2f7cf, [-70, 10, -10], [1, 0, 0], { n: 9, size: 40, far: 130, opacity: .6 }); return [b]; } },
  ambidextrous: { back: 'cathedral', from: [0, -14, 1.2], at: 0, fill: 1, sun: [0, .35, .62], trick: { act: 'trick' }, pose: (s) => { s.ride = [[0, 48, 0], 0, 1.4, [0, 8, 0], 0, 0, [-30, 44, 24], [30, 44, 24]]; },
    with: ({ all }) => [1, -1].flatMap(s => [[54, 60, 1.35], [50, 92, .7], [28, 116, .3]].map(([x, y]) => arm(all, [s*12, 74, -6], [s*x!*.62, 58+(y!-58)*.55, -10], [s*x!, y!, -4]))) },
  let_go: { back: 'roofs', from: [14, -22, 1.35], at: 0, fill: 1, sun: [-.7, 0, .5], look: [0, -20, 1], trick: { act: 'trick' }, pose: (s) => { s.at = [-14, 0]; s.loose = 1; s.feet = 6; s.ride = [[0, 50, 0], .1, .9, [0, 8, 0], 0, 0, [-24, 44, 12], [24, 106, 14]]; s.look = 1; },
    with: ({ all, drop }) => { drop(); const b = deck(all, [48, 122, 6], [.35, .3, .2], .9), r = random(15), knot: Pt = [50, 134, 4]; const seen: T.Object3D[] = [b]; block(all, -16, 2, 0, 90, 60, 60); for (let i = 0; i < 8; i++) { const x = 34+(i%4)*13+(r()-.5)*8, y = 168+Math.floor(i/4)*17+r()*6, z = (r()-.5)*24; seen.push(egg(all, [P.vigil, P.ion, P.wax, P.brass][i%4]!, x, y, z, 9.6, 11.6, 9.6)); pole(all, P.linen, [x, y-11, z], knot, .5); } return seen; } },
  grudge: { back: 'sky', from: [176, -6, 1.15], at: 0, fill: 1, put: [-.42, -.04], sun: [.6, .5, 0], trick: { act: 'trick' }, pose: (s) => { s.ride = [[0, 48, 0], -.04, -1.2, [0, 8, 0], 0, 0, [-24, 46, -12], [14, 98, -22]]; },
    with: ({ back }) => { const w = group(back); box(w, P.stone, 0, 60, 34, 420, 220, 10); weather(w, 180, -80); const chalk = ink(0xffffff), r = random(9); for (let row = 0; row < 3; row++) for (let k = 0; k < 4; k++) { const x = -30-k*40, y = 104-row*34; for (let i = 0; i < 4; i++) { const m = pole(back, P.wax, [x-i*6.4+r(), y-11, 28], [x-i*6.4+r()*2, y+11, 28], 1.3); m.material = chalk; } const m = pole(back, P.wax, [x+5, y-9, 27], [x-25, y+9, 27], 1.3); m.material = chalk; } } },

  // ---- flip ----
  kickflip: { back: 'ships', from: [36, -36, .84], at: .36, lean: -8, fill: 1.02, sun: [-.7, .1, 0], look: [6, -16, 1], with: ({ on }) => flick(on('board'), BLUE, { turns: .8, r: 12, wide: 5, x: [-28, 28], end: 90 }) },
  double_flip: { back: 'cog', from: [26, -34, .98], at: .36, lean: 6, fill: .84, put: [0, .14], sun: [.8, .2, 0], with: ({ all, on, stance }) => { flick(on('board'), BLUE, { turns: 1.6, r: 13, wide: 6, x: [-26, 26], end: 90 }); const [x, y] = stance.ride[3]; for (const [r, d, o] of [[1.1, -13, .6], [2.2, -26, .34]] as const) { const b = deck(all, [stance.at[0]+x-d*.3, stance.at[1]+y+d, d*.4], [stance.ride[5]+r, 0, 0]); b.traverse(m => { if (m instanceof T.Mesh) m.material = ink(0x9cc8ec, o); }); } } },
  triple_flip: { back: 'spires', from: [-18, -40, 1.25], at: .36, fill: .78, put: [0, .1], sun: [0, .1, .92], with: ({ all, on, stance }) => { flick(on('board'), BLUE, { turns: 2.4, r: 13, wide: 5, x: [-27, 27], end: 30 }); const [x, y] = stance.ride[3]; for (const [r, d, o] of [[.9, 13, .85], [1.8, 26, .6], [2.7, 39, .4]] as const) { const b = deck(all, [stance.at[0]+x+d*.5, stance.at[1]+y-d, 0], [stance.ride[5]+r, d*.008, 0]); b.traverse(m => { if (m instanceof T.Mesh) m.material = ink(0x3f74ab, o); }); } } },
  showboat: { back: 'lamps', from: [8, -18, 1.35], at: 0, fill: .98, sun: [0, .2, 0], trick: { act: 'trick' }, pose: (s) => { s.at = [0, 0]; s.loose = 1; s.feet = 6; s.ride = [[0, 52, 0], .06, 1.0, [0, 8, 0], 0, 0, [-32, 50, 12], [20, 112, 10]]; },
    with: ({ all, drop, foot }) => { drop(); foot(1, [16, 6, 10], [18, 30, 14]); const b = deck(all, [20, 128, 10], [.22, .5, .06], .9); swirl(all, BLUE, { turns: .8, r: 40, y: [128, 128], wide: 7, end: 200, x: 20, z: 10 }); for (const [x, y, t, k] of [[-58, 60, .9, 1], [70, 40, -.7, 1.1], [-84, 24, 1.3, .8], [54, 88, -1.2, .8], [-46, 112, 2.2, .8]] as const) rose(all, [x, y, 16], t, k); return [b]; } },
  flip_out: { back: 'bell', from: [14, -26, 1.25], at: .36, fill: 1, sun: [.1, .2, .5], trick: { flips: 0 }, pose: (s) => { s.ride[6] = [-44, 100, 4]; s.ride[7] = [42, 104, 6]; }, with: ({ all, stance }) => { const c: Pt = [stance.at[0], stance.at[1]+58, 0]; for (let i = 0; i < 9; i++) { const a = i/9*6.28+.3, k = i%2 ? 92 : 78; deck(all, [c[0]+k*1.15*Math.cos(a), c[1]+k*.72*Math.sin(a), (i%3-1)*22], [i*1.3, i*.9, a+i], .8); } } },
  clean_catch: { back: 'park', from: [34, -14, .92], at: .4, fill: .98, sun: [-.7, .4, .5], with: ({ all, stance }) => { const [x, y] = stance.ride[3]; gleam(all, BLUE, [stance.at[0]+x+30, stance.at[1]+y+3, 14], 50, 34); } },
  ghost_ride: { back: 'arches', from: [26, -8, 1.15], she: 'gone', fill: .98, sun: [-.75, .4, .4], with: ({ all, back }) => { floor(back); const b = deck(all, [0, 8, 0], [0, 0, 0]), g = ghost(all); g.position.set(-2, 9, 0); slivers(all, BLUE, [22, 48, 74].map((y, i) => ({ head: [-34-i*4, y, -4] as Pt, back: [-90, 0, -6] as Pt, wide: 1.4 }))); return [b, g]; } },
  kitchen_sink: { back: 'ships', from: [24, -4, 1.15], she: 'gone', fill: .96, sun: [.8, .5, 0], look: [0, 0, -1], with: ({ all, back }) => { floor(back); const b = deck(all, [0, 9, 0], [0, 0, 0], 1.15), k = sink(all); k.position.set(0, 14, 0); k.scale.setScalar(.92); slivers(all, BLUE, [16, 44, 66].map((y, i) => ({ head: [-54-i*4, y, -4] as Pt, back: [-80, 0, -6] as Pt, wide: 1.4 }))); return [b, k]; } },
  deja_vu: { back: 'dome', from: [14, -26, 1.2], at: .36, fill: 1, put: [.36, 0], sun: [-.4, .1, .7], trick: { act: 'trick', flips: 1, air: .42 }, with: ({ again }) => { again(.36, 0x2f6ea8, 1, [-74, 0, -30]); again(.36, 0x6aa5d6, 1, [-150, 0, -66]); } },
  double_take: { back: 'lamps', from: [4, -6, 1.2], at: 0, fill: 1, she: 'aside', sun: [-.8, .3, 0], trick: { act: 'trick' }, pose: (s) => { s.ride = [[0, 48, 0], 0, 1.35, [0, 8, 0], 0, 0, [-34, 60, 24], [34, 60, 24]]; }, with: ({ all, at }) => { const s = slate(all), c = at('crown', [0, 0, 0]); s.position.set(0, 38, 34); s.scale.setScalar(.86); const top = egg(all, ink(0, 0), c[0], c[1]+12, c[2], 1); return [s, top]; } },
  pop_shove_it: { back: 'park', from: [30, -30, .98], at: .31, fill: 1.02, sun: [.6, .5, .3], look: [-8, 0, -1], with: ({ all, stance }) => { const y = stance.at[1]+stance.ride[3][1]; swirl(all, BLUE, { turns: -.55, r: 42, y: [y, y], wide: 8, end: -30, x: stance.at[0] }); } },
  sticky_feet: { back: 'roofs', from: [18, -20, 1.0], at: .36, fill: 1, sun: [-.8, .3, .5], trick: { flips: 0 }, pose: (s) => { s.loose = 1; s.feet = 52; s.ride[0][1] += 20; s.ride[3] = [0, 8, 0]; s.ride[4] = .16; s.ride[5] = -.2; },
    with: ({ all, at, stance }) => { const lift = stance.at[1]; for (const s of [-1, 1] as const) { const a = at('shoe'+s, [0, -4, 0]), b = at('board', [s*15, 1, 0]); gum(all, 0xff9ccf, [a[0]+stance.at[0], a[1]+lift, a[2]], [b[0]+stance.at[0], b[1]+lift, b[2]], 5); } } },
  quick_feet: { back: 'sky', from: [38, -22, .78], at: .36, she: 'aside', fill: .8, put: [0, 0], sun: [.1, .3, .55], trick: { flips: 0, act: 'trick' }, pose: (s) => { s.loose = 1; s.feet = 30; s.ride[3][1] = 8; },
    with: ({ on, her }) => { for (const s of [-1, 1] as const) { const g = on('shoe'+s); for (const z of [-1, 1]) { const w = wing(g, .9); w.position.set(-5, 1, z*5); w.rotation.y = z*.4; w.rotation.z = .95; } } return [her.getObjectByName('shoe1')!, her.getObjectByName('shoe-1')!, her.getObjectByName('board')!]; } },
  switch_up: { back: 'sky', from: [8, -10, 1.7], at: .36, fill: 1, sun: [0, 0, .95], trick: { flips: 0 }, pose: (s) => { s.at = [-36, 0]; }, with: ({ all, twin }) => { const g = group(all, 6, 94, 0), t = twin(.36, [0, 0, 0]); g.add(t); g.rotation.z = Math.PI; flick(all, BLUE, { turns: .5, r: 2, wide: 1, x: [] }); return [t]; } },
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
  return { back: pick(['spires', 'cathedral', 'dome', 'steps', 'bell', 'cog', 'chains', 'troops', 'arches', 'knights', 'wire', 'park'] as const), from: [pick([14, -34, 36, -48, 24]), pick([-34, -24, -30]), pick([.8, .92])], lean: pick([-10, 8, 14, -6]), at: .4, fill: kind === 'spin' ? .95 : 1, ...(kind === 'spin' ? { pose: (s) => { s.turn = -.7; } } : {}), sun: [pick([-.8, .8, -.4]), pick([.4, -.3, .1]), pick([0, .4])],
    with: ({ all, on, stance, trick }) => {
      if (kind === 'spin') swirl(all, GOLD, { turns: Math.max(.5, Math.abs(trick.turns)), r: 50, y: [40, 98], wide: 12, end: 80 });
      if (kind === 'flip') flick(on('board'), BLUE, { turns: .7, r: 12, wide: 5, x: [-28, 28], end: 120 });
      if (kind === 'grind') { iron(all); sparks(all, [stance.at[0]-20, 16, 0], [-1, .5, -.4], { n: 160, far: 120, spread: .45, wide: .7 }); }
    } };
}
