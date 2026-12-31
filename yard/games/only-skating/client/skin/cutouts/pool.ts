/// <reference path="../../../../../packages/shell/node_modules/vite/client.d.ts" />
// The Deep End as a painting, and Lord Alabaster, his guards and Scuff as painted miniatures in it: the first fight that
// stands so (31 December 2026). What the fight does to its place moves as ever: her wheels' tracks up the tiles, his two
// loads of sand, the cart that never stops tipping.

import * as T from 'three';
import { fetchPainted } from '../painted.ts';
import { falling } from '../carts.ts';
import { heroGodsOf } from '../../shape.tsx';
import { AXLE, PIECES, STROKES, TRACK, WHEEL } from '../strokes.ts';
import { SPOTS } from '../../spots.ts';
import type { Paints } from '../spot.ts';
import { paintedFoe, type Acts } from './foes.ts';
import { pane } from './pane.ts';
import { paintedPlace, stone, type Layer } from './place.ts';
import { paintedScuff } from './scuff.ts';
import { SHEETS } from './sheets.ts';

const FILES = import.meta.glob<string>('../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/*.webp', { query: '?url', import: 'default', eager: true });
const file = (name: string): string => FILES[`../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/${name}.webp`]!;

const { hero, floor, perches: [step] } = SPOTS.pool;

/** The pieces of the ground, in px of their pictures: how wide and high each is and where in it what stands on it stands; how far under the shallow end's edge the floor lies, where its coping ends, and where its curve is down. */
const SHALLOW = { wide: 1081, high: 634, top: 11, step: 188, ends: 812, toe: 972 } as const, FLOOR = { wide: 740, high: 519, top: 45 } as const, STEP = { wide: 687, top: 9 } as const;
/** How far across the stage the coping she rides ends. */
const BLOCK = .262;

const LAYERS: readonly Layer[] = [
  { url: file('pool-far'), wide: 1536, high: 1024, z: -9, on: [.5, .496], at: [.5, floor+.004], size: 2.64, covers: 1.05 },
  { url: file('pool-wall'), wide: 1536, high: 1024, z: -1.4, on: [.5, .496], at: [.5, floor+.004], size: 2.64, covers: 1.05,
    under: [[0, .195], [.056, .195], [.06, .262], [.29, .277], [.36, .262], [.55, .238], [.67, .218], [.81, .197], [1, .15]],
    fires: [[.029, .245, .03], [.288, .305, .017], [.177, .256, .02], [.2055, .262, .012], [.7235, .258, .012], [.993, .24, .02]] },
];

/** Where the end of a guard's and the lord's blade is, in the picture of the blow. */
const GUARD: Acts = {
  stands: 'stands', shows: { polish: 'threatens', rope: 'draws', club: 'draws' }, walks: ['walks', 'stands'],
  blows: { any: { drawn: 'draws', lands: 'thrusts', after: 'chops', tip: [.02, .06] }, polish: { drawn: 'threatens', lands: 'thrusts', tip: [.02, .06] } },
  hit: 'hit', kneels: 'kneels', lies: 'lies', wide: .16,
};
const LORD: Acts = {
  stands: 'stands', shows: { reach: 'draws' }, walks: ['stands', 'stands'], idles: { pose: 'reads', every: 13, for: 3.2 },
  blows: { any: { drawn: 'draws', lands: 'shoves', tip: [.01, .36] }, order: { drawn: 'calls', lands: 'calls', tip: [.02, .3] } },
  hit: 'hit', kneels: 'kneels', lies: 'lies', wide: .3, boss: true,
};
const WHO: Readonly<Record<string, readonly [sheet: 'guard' | 'lord', acts: Acts]>> = { deep_attendant: ['guard', GUARD], lord: ['lord', LORD] };

/** Her wheels' tracks up the pool's wall, a stroke a trick (../strokes.ts), laid on the painted tiles. */
function tracks(): T.Mesh<T.BufferGeometry, T.ShaderMaterial> {
  const pos: number[] = [], along: number[] = [];
  for (const [shape, u, up, w, h] of STROKES) {
    const way = Array.from({ length: PIECES+1 }, (_, i) => { const [a, b] = TRACK[shape](i/PIECES); return [(u-.5)*2560+a*w*1.15, up*.8-22+b*h*1.05] as const; });
    for (const wheel of [-AXLE, AXLE]) {
      const edge = way.map(([c, e], i) => {
        const a = way[Math.max(0, i-1)]!, b = way[Math.min(PIECES, i+1)]!, l = Math.hypot(b[0]-a[0], b[1]-a[1]), nx = (a[1]-b[1])/l, ny = (b[0]-a[0])/l, half = WHEEL*1.05*Math.min(1, .25+Math.min(i, PIECES-i)/PIECES*7);
        return [[c+nx*(wheel-half), e+ny*(wheel-half), -1], [c+nx*(wheel+half), e+ny*(wheel+half), 1]] as const;
      });
      for (let i = 0; i < PIECES; i++) { const [a, b] = edge[i]!, [c, e] = edge[i+1]!; for (const p of [a, c, b, b, c, e]) { pos.push(p[0], p[1], 0); along.push(p[2], p[0]*.05+p[1]*.04); } }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('at', new T.Float32BufferAttribute(along, 2)); g.setDrawRange(0, 0);
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'attribute vec2 at; varying vec2 st; varying vec2 p; void main(){ st=at; p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    // Black rubber on tiles out of focus: soft at its edges, thinner over the joints.
    fragmentShader: `varying vec2 st, p; float hash(vec2 q){ q=fract(q*vec2(123.34,345.45)); q+=dot(q,q+34.345); return fract(q.x*q.y); }
      void main(){ float edge=1.-smoothstep(.35,1.,abs(st.x)), joint=min(smoothstep(0.,2.4,abs(mod(p.x,17.)-8.5)),smoothstep(0.,2.4,abs(mod(p.y,17.)-8.5)));
        gl_FragColor=vec4(.028,.026,.03,edge*(.93-.16*(1.-joint)-.22*hash(floor(p*.55)))); }`,
  }));
  m.frustumCulled = false; m.renderOrder = 3;
  return m;
}

function world() {
  let place: ReturnType<typeof paintedPlace> | null = null;
  const clock = { value: 0 };
  place = paintedPlace(LAYERS, (root) => {
    const marks = tracks(), on = new T.Group(); on.add(marks); root.add(on);
    const put = (pose: string, z: number, order: number) => { const p = pane(file('pool-sand'), SHEETS['pool-sand']); p.uniforms.grounded.value = 0; p.mesh.renderOrder = order; p.show(pose); const g = new T.Group(); g.position.z = z; g.add(p.mesh); root.add(g); return { p, g }; };
    // What everybody stands on: the shallow end she rides, the floor the others came down to, the lord's one step.
    const under = stone(file('pool-floor'), 19), deck = stone(file('pool-shallow'), 21), more = stone(file('pool-shallow'), 20), his = stone(file('pool-step'), 22);
    for (const { m } of [under, deck, more, his]) { m.position.z = 3.2; root.add(m); }
    // He has it filled in: a cart that hangs there and pours, and what has come down of it.
    const cart = put('tipped', 1.6, 8), pours = falling(1, 1, clock, .3), heap = put('heap', 2.2, 10);
    pours.renderOrder = 9; pours.frustumCulled = false; root.add(pours);
    const loads = [['heap', .63], ['mound', .8]] as const, lain = loads.map(([pose]) => put(pose, 2.4, 11));
    const sizes = { cart: .00092, heap: .0009, load: [.00135, .00125] } as const;
    const stand = (g: T.Group, u: number, v: number, size: number, a: number): void => { const near = 5-g.position.z; g.position.x = (u-.5)*a*near; g.position.y = (.5-v)*near; g.scale.setScalar(size*near); };
    return {
      fit(a) {
        on.position.set(0, 0, -1.38); on.scale.set(.001*6.38*a/2.56, .001*6.38, 1);
        // The block ends where her part of the stage does, on every stage, and goes on to the left mirrored; the floor runs under all of it.
        const px = (floor-hero.y)/SHALLOW.step, x = BLOCK*a-SHALLOW.ends*px, top = hero.y-SHALLOW.top*px, w = SHALLOW.wide*px, h = SHALLOW.high*px;
        deck.lay(a, x, top, w, h); more.lay(a, x-w, top, w, h, 1, 2);
        const slab = px*.75, tile = FLOOR.wide*slab, from = x+SHALLOW.toe*px;
        under.lay(a, from-.1, floor-FLOOR.top*slab, 1.3*a-from+.1, FLOOR.high*slab, 0, (1.3*a-from+.1)/tile);
        const wide = STEP.wide*slab*1.08; his.lay(a, step.x*a-wide*.5, step.y-STEP.top*slab, wide, floor-step.y+STEP.top*slab+.002);
        stand(cart.g, .452, .27, sizes.cart, a); stand(heap.g, .418, floor+.004, sizes.heap, a);
        const lip = .352, foot = floor-.075, near = 5-1.7; pours.position.set(((.452-.5)*a-.094)*near, (.5-(lip+foot)/2)*near, 1.7); pours.scale.set(.07*near, (foot-lip)*near, 1);
        lain.forEach(({ g }, i) => stand(g, loads[i]![1], floor+.002, sizes.load[i]!, a));
      },
      animate(time) {
        clock.value = time;
        cart.p.show('tipped', { turn: time > 0 ? .012*Math.sin(time*.7) : 0, about: [0, 260] });
        marks.geometry.setDrawRange(0, Math.round(place!.done('marks')*STROKES.length)*PIECES*12);
        ['sand1', 'sand2'].forEach((name, i) => { const t = place!.done(name), { p, g } = lain[i]!; g.visible = t > .02; p.show(loads[i]![0], { high: Math.max(.02, t), wide: Math.max(.3, t) }); });
      },
    };
  });
  return place;
}

/** How many of each stand there: no two of them move as one. */
const second = new Map<string, number>();

export const poolPaints: Paints = {
  fetch: async () => { await Promise.all([...LAYERS.map((l) => l.url), ...['pool-shallow', 'pool-floor', 'pool-step', 'pool-sand', 'lord', 'guard', 'scuff', 'board'].map(file)].map(fetchPainted)); },
  world: () => { second.clear(); return world(); },
  cast(key) {
    const who = heroGodsOf(key) === null ? WHO[key.slice(key.lastIndexOf('/')+1).split('~')[0]!] : undefined;
    if (who === undefined) return null;
    const n = second.get(who[0]) ?? 0;
    second.set(who[0], n+1);
    return paintedFoe(key, file(who[0]), SHEETS[who[0]], who[1], n);
  },
  cart() {
    const root = new T.Group(), full = pane(file('pool-sand'), SHEETS['pool-sand']), over = pane(file('pool-sand'), SHEETS['pool-sand']);
    for (const p of [full, over]) { p.uniforms.grounded.value = 0; root.add(p.mesh); }
    // It is painted level and gone over; between the two it is tilted a little, each its own way.
    return { root, tips(far) {
      full.mesh.visible = far < .42; over.mesh.visible = !full.mesh.visible;
      full.show('full', { turn: .5*far }); over.show('tipped', { turn: -.32*(1-far) });
    } };
  },
  her: (key) => paintedScuff(key, file('scuff'), SHEETS.scuff, { url: file('board'), sheet: SHEETS.board }),
};

