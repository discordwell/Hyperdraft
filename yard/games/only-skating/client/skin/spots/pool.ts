// The Deep End: the oldest pool there is, lifted whole into the lord's dome, and he is filling it in. The carts tip their
// sand down the far wall. She rides the coping, at the end where it is still as deep as it ever was.

import * as T from 'three';
import { box, cord, egg, loft, mesh, plate, rod, soot, type Pt, type XY } from '../materials.ts';
import { across, flat, footAt, letters, plain, shine, written } from '../museum.ts';
import { P } from '../palette.ts';
import type { Kit, SpotSet } from '../spot.ts';

/** How far over the bare floor her marks lie, in its own measure: over the wet on it, and over the sand that has come down. */
const OVER = .0072;
/** What her two wheels leave of a trick, run along from 0 to 1: how far across (-1 to 1) and how far up (0 to 1). */
const TRACK = {
  arch: (t) => [t*2-1, Math.sin(Math.PI*t)*(1-.35*(t*2-1))],
  ess: (t) => [t*2-1, t+.3*Math.sin(t*2*Math.PI)],
  ring: (t) => [Math.cos(t*5.6-2.2), .5+.5*Math.sin(t*5.6-2.2)],
  slash: (t) => [t*2-1, t*t],
  swoop: (t) => (t<.72 ? [-1+t/.72*1.75, .3*(t/.72)**2.4] : [.75+.25*Math.sin((t-.72)/.28*Math.PI/2), .3+(t-.72)/.28*.7]),
  turn: (t) => (t<.5 ? [-1+1.15*Math.sqrt(t*2), (t*2)**1.5] : [.15+.85*(t*2-1), 1-.8*(t*2-1)**.7]),
} satisfies Record<string, (t: number) => XY>;
/**
 * Every trick's own stroke, in the order she does them: its shape, where across the picture, its foot from the middle, half
 * its width (less than nothing: the other way round) and its height. The first dozen lie where nobody stands, up the far
 * wall and over the flat between the plates and the LAND buttons; the rest go where they can. As many as the floor has
 * room for (mechanics/line/spots-bosses.ts `FLOOR_HOLDS`).
 */
const STROKES: readonly (readonly [keyof typeof TRACK, number, number, number, number])[] = [
  ['arch', .632, -72, 72, 92], ['ess', .338, -85, 62, 90], ['slash', .627, -190, 88, 72], ['ring', .957, -42, 48, 82],
  ['swoop', .335, -205, -84, 88], ['turn', .782, -66, 60, 88], ['slash', .955, -205, -66, 74], ['arch', .507, -74, -66, 104],
  ['ess', .705, -70, -68, 84], ['swoop', .57, -78, 62, 88], ['slash', .468, -200, -62, 66], ['arch', .885, -66, 66, 104],
  ['swoop', .768, -196, -74, 74], ['ring', .55, -170, 58, 62], ['arch', .7, -182, 74, 70], ['turn', .6, -30, 62, 84],
  ['slash', .83, -78, 70, 90], ['ess', .6, -150, 84, 52], ['ring', .665, -30, 44, 70], ['swoop', .925, -120, 70, 80],
  ['arch', .37, -60, 56, 84], ['slash', .74, -100, 90, 60], ['turn', .535, -120, 74, 70], ['arch', .81, -170, -84, 72],
];
/** Half a wheel's track, half the way between the two, and how many pieces one is laid in. */
const WHEEL = 7.5, AXLE = 13, PIECES = 14;
export const SAND = 0xc2a467, WET = 0x8c7447, PLASTER = 0xb9c2c0, BAND = 0x3f7a8c;

/** A tip cart on its four wheels, its body's hinge at the group's zero: `over` is how far it has gone. */
export function cart(p: ReturnType<Kit['pin']>, over: number, full: boolean): T.Group {
  const body = new T.Group();
  for (const s of [-1, 1]) for (const d of [-1, 1]) { rod(p, P.iron, [s*46, -46, d*36-5], [s*46, -46, d*36+5], 21, 21); rod(p, P.scrap, [s*46, -46, d*36+5], [s*46, -46, d*36+9], 8); }
  box(p, P.scrap, 0, -28, 0, 150, 13, 60); for (const s of [-1, 1]) plate(p, P.iron, [[s*10-20, -24], [s*10+20, -24], [s*10+6, 6], [s*10-6, 6]], s*30-3, 6, 0);
  p.add(body); body.rotation.z = over;
  for (const d of [-1, 1]) plate(body, P.scar, [[-24, -2], [24, -2], [88, 74], [-88, 74]], d*44-3, 6, 1); plate(body, P.scrap, [[-24, -2], [24, -2], [88, 74], [-88, 74]], -40, 80, 0);
  box(body, P.iron, 0, 76, 0, 188, 9, 100); for (const s of [-1, 1]) { box(body, P.iron, s*52, 38, 48, 7, 84, 4, 0, -s*.68); for (let i = 0; i<3; i++) egg(body, P.nickel, s*(34+i*20), 18+i*22, 50, 3.6); }
  if (full) loft(body, SAND, [[70, 82, 42], [88, 60, 34], [104, 30, 20], [110, 6, 6]], .9, .05, 0, 9);
  return body;
}

/** The near end of a pool: the deck of it, the coping she rides, and the wall going over from straight down to flat. */
export function brink(k: Kit): void {
  const { x, y, deck, r } = k, top = y(k.hero.y), walk = y(k.floor);
  const brow = .27, toe = .442, wide = x(toe)-x(brow), curve: XY[] = Array.from({ length: 10 }, (_, i): XY => { const a = i/9*Math.PI/2; return [x(toe)-wide*Math.cos(a), top-30-(top-30-walk-2)*Math.sin(a)]; }).map(([a, b], i): XY => [i === 0 ? x(brow) : a, b]);
  plate(deck, PLASTER, [[x(-.06), walk], [x(-.06), top-26], [x(brow), top-26], ...curve.slice(1).map(([a, b]): XY => [a, b]), [x(toe), walk]], -26, 18, 0);
  for (let i = 0; i<9; i++) { const [a, b] = [curve[i]!, curve[i+1]!]; box(deck, plain(i<2 ? 0x3b6b7b : [0x5f6b6c, 0x727f7f, 0x869392, 0x98a4a1, 0xa8b2ad, 0xb4bcb5, 0xbcc2b9][i-2]!), (a[0]+b[0])/2, (a[1]+b[1])/2-4, -34, Math.hypot(b[0]-a[0], b[1]-a[1])+1.5, 8, 70, 0, Math.atan2(b[1]-a[1], b[0]-a[0])); }
  const m = (x(-.06)+x(brow))/2, w = x(brow)-x(-.06);
  box(deck, plain(0xc3c6bb), m, top-6, -26, w, 12, 58); rod(deck, P.edge, [x(-.06), top-9, 6], [x(brow)+3, top-9, 6], 9, 9); box(deck, BAND, m, top-37, -6, w, 30, 6);
  for (let i = 0; i<21; i++) { const c = x(-.055)+i*32; box(deck, i%4 === 1 ? P.dusk : i%5 === 2 ? PLASTER : BAND, c, top-37, -2, 28, 26, 4); box(deck, P.shadow, c+16, top-8, 14, 1.6, 15, 2); }
  egg(deck, P.edge, x(brow)+4, top-10, 4, 12, 11, 12); for (let i = 0; i<16; i++) box(deck, P.shadow, x(-.04)+r()*w*.95, top-60-r()*70, -7, 12+r()*46, 1.8+r()*2, 2, 0, (r()-.5)*.5);
}

/** Sand on its way down, falling straight and spreading as it goes: `from` and `to` are how far down its tail and its head are, 0 to 1. */
export function falling(w: number, h: number, clock: T.IUniform<number>, lean = -34): T.Mesh<T.PlaneGeometry, T.ShaderMaterial> {
  return new T.Mesh(new T.PlaneGeometry(w, h, 1, 8), new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { time: clock, smog: { value: soot() }, from: { value: -1 }, to: { value: 2 } },
    vertexShader: `varying vec2 st; void main(){ st=uv; vec3 p=position; p.x=p.x*(.5+.62*(1.-uv.y))+(${lean.toFixed(1)})*uv.y*uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: 'uniform sampler2D smog; uniform float time,from,to; varying vec2 st; void main(){ float a=texture2D(smog,vec2(st.x*.9,st.y*.16+time*.62)).r, b=texture2D(smog,vec2(st.x*2.3+.3,st.y*.3+time*.9)).g; float edge=smoothstep(0.,.26,st.x)*smoothstep(1.,.74,st.x), down=1.-st.y+(b-.5)*.12; vec3 c=mix(vec3(.42,.33,.19),vec3(.86,.72,.45),smoothstep(.3,.74,a*.6+b*.4)); gl_FragColor=vec4(c,edge*smoothstep(.22,.5,a*.5+b*.35+edge*.22)*smoothstep(0.,.1,st.y)*smoothstep(from,from+.08,down)*(1.-smoothstep(to-.05,to,down))*.94); }',
  }));
}

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [0, 34], without: ['future:plinth-fields'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), clock = { value: 0 }, street = k.back(0);

    // ---- the bottom: plaster gone over with sand, the grate in it ----
    k.ground(-.06, 1.06, floor, 0x6e7776, P.chalk);
    for (let i = 0; i<7; i++) cord(deck, P.shadow, [[-900+i*330, walk-22, 5], [-880+i*330+r()*30, walk-70, 5], [-920+i*330+r()*70, walk-130, 5]], 1.8, false);
    flat(street, 0x7c8887, floor, [[-.2, 1.84], [1.2, 1.84], [1.4, 5.4], [-.4, 5.4]], 2); for (const [a, b, d] of [[.44, .6, 2.5], [.74, 1.1, 2.3], [.5, .9, 3.4]] as const) flat(street, WET, floor, [[a, d], [(a+b)/2, d-.2], [b, d+.05], [b-.03, d+.42], [(a+b)/2, d+.55], [a+.02, d+.3]], 1);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); plate(deck, WET, [[c-236, walk], [c-206, walk+h-10], [c-190, walk+h], [c+200, walk+h], [c+216, walk+h-12], [c+250, walk]], -32, 34, 0); box(deck, SAND, c+4, walk+h-4, -14, 392, 8, 36); for (let i = 0; i<4; i++) box(deck, i%2 ? P.linen : P.khaki, c-140+i*94, walk+h*.36, 2, 90, h*.5, 12, 0, (r()-.5)*.06); }

    // ---- the near end ----
    brink(k);
    written(deck, 150, 60, [x(.222), top-92, -4], (c) => { c.globalAlpha = .8; letters(c, '3.5 m', 75, 32, 58, 140, '#a9c0c4'); });

    // ---- the far wall, bent round them like a hand: coping, tiles, and plaster sweeping down to the bottom ----
    const z = -.9, bowl = k.back(z), foot = 500-1000*footAt(floor, z)+2, lip = (s: number): number => 118-46*Math.cos(s*Math.PI*.9), n = 26, m2 = 7, pos: number[] = [], idx: number[] = [];
    for (let j = 0; j<=m2; j++) for (let i = 0; i<=n; i++) { const s = i/n*2-1, a = j/m2*Math.PI/2, h = lip(s)-foot; pos.push(s*1420, foot+h*(1-Math.sin(a)), 150*(1-Math.cos(a))+90*s*s); if (i && j) { const b = j*(n+1)+i, c = b-n-1; idx.push(c-1, b-1, b, c-1, b, c); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); mesh(bowl, 0x8f9b99, geo);
    const line = (dy: number, dz: number): Pt[] => Array.from({ length: n+1 }, (_, i) => { const s = i/n*2-1; return [s*1420, lip(s)+dy, 90*s*s+dz]; });
    cord(bowl, P.edge, line(6, 6), 9, false); cord(bowl, BAND, line(-16, 3), 11, false); cord(bowl, P.dusk, line(-29, 4), 2.4, false);
    for (let i = 0; i<46; i++) { const s = i/45*2-1; box(bowl, i%7 === 3 ? P.ash : P.dusk, s*1400, lip(s)-16, 90*s*s+14, i%7 === 3 ? 24 : 2.4, 21, 3); }
    for (let i = 0; i<9; i++) { const s = -.1+i*.12+r()*.05; cord(bowl, P.shadow, [[s*1420, lip(s)-34, 12+90*s*s], [s*1420+(r()-.5)*50, lip(s)-80, 24+90*s*s], [s*1420+(r()-.5)*90, lip(s)-130, 60+90*s*s]], 1.7, false); }
    written(bowl, 400, 96, [across(.708), 6, 62], (c) => { c.globalAlpha = .78; letters(c, 'DEEP END', 200, 52, 96, 380, '#1d3a46'); });
    for (const s of [-1, 1]) cord(bowl, P.nickel, [[across(.945)+s*24, -90, 80], [across(.945)+s*24, 96, 60], [across(.945)+s*24, 128, 34], [across(.945)+s*24, 100, -10]], 4.6, false); for (let i = 0; i<5; i++) box(bowl, P.nickel, across(.945), -70+i*36, 78, 48, 5, 8);

    // ---- the carts on their rails along the edge, and the one that is tipping ----
    const track = k.back(-.2); for (const h of [146, 158]) box(track, P.iron, 0, h, h === 146 ? 20 : -40, 2800, 7, 9); for (let i = -12; i<13; i++) { box(track, P.bark, i*108, 138, -8, 30, 11, 110); if (i%3 === 0) box(track, P.shadow, i*108, 60, -30, 20, 150, 20); }
    const tip = k.pin(.408, .262, 1.0); cart(tip, -.98, false); for (const s of [-1, 1]) box(tip, P.bark, s*76, -120, -20, 20, 124, 26); box(tip, P.bark, 0, -72, 0, 230, 12, 110); for (const s of [-1, 1]) rod(tip, P.bark, [s*76, -180, -20], [-s*70, -80, -20], 6);
    for (const [u, v] of [[.63, .33], [.775, .33]] as const) { const p = k.pin(u, v, -.3); p.name = 'pours'; cart(p, 0, true); }
    // What has come down so far, and the shovels left standing in it.
    const heap = k.pin(.43, floor-.004, 2.0); loft(heap, SAND, [[-12, 250, 110, 0], [16, 222, 100, 2], [70, 158, 78, 6], [126, 96, 54, 8], [170, 44, 28, 10], [190, 10, 8, 10]], 1, .045, 0, 10); loft(heap, WET, [[-12, 210, 90, -190], [20, 150, 70, -184], [52, 80, 40, -178], [70, 14, 10, -174]], 1, .05, 0, 9);
    for (const [a, b, t] of [[-112, 78, .3], [130, 62, -.22]] as const) { const g = new T.Group(); heap.add(g); g.position.set(a, b, 70); g.rotation.z = t; rod(g, P.wood, [0, 0, 0], [0, 124, 0], 4.4); box(g, P.wood, 0, 126, 0, 30, 7, 7); plate(g, P.steel, [[-17, 10], [17, 10], [15, -22], [0, -36], [-15, -22]], -3, 4, 0); }
    // It pours, for as long as anybody stands there to see it.
    const fall = falling(118, 330, clock);
    const stream = k.pin(.452, .52, 1.7); fall.position.set(0, 60, 0); fall.renderOrder = 3; stream.add(fall);
    // His other ways to fight have them out (hung.ts).
    tip.name = heap.name = stream.name = 'pours';
    const dust = shine(stream, 460, 260, [0, -70, 20], [.86, .7, .42], 's=.42*pow(max(0.,1.-length(q)),1.4)*(.5+1.4*(texture2D(smog,st*vec2(.6,.4)+vec2(time*.03,-time*.05)).g-.2));', clock);

    // ---- what the fight does to it: her wheels' black tracks for every trick she does, and the lord's two loads of sand ----
    // A point of the picture, laid on the plaster behind it: on the wall that bends up behind them, or on the flat before its foot.
    const lay = (px: number, py: number): Pt => {
      const onWall = (a: number): { readonly seen: number; readonly at: Pt } => {
        const [up, out] = [Math.cos(a), Math.sin(a)], s = px/1420*(1-.15*(1-up)-.09*(px/1420)**2), h = lip(s)-foot;
        const v = foot+h*(1-out)+6*out, d = 150*(1-up)+90*s*s+6*up, near = 1-d*.001;
        return { seen: v/near, at: [px*near*1.18, v*1.18, d*1.18-180] };
      };
      let [lo, hi] = [0, Math.PI/2];
      if (py<onWall(hi).seen) { const d = (floor-.5)*1800/-py; return [px*d/5, -((floor-.5)*1.8-OVER)/.005, (5-d)/.005]; }
      for (let i = 0; i<16; i++) { const a = (lo+hi)/2; if (onWall(a).seen>py) lo = a; else hi = a; }
      return onWall(lo).at;
    };
    const ink: number[] = [];
    for (const [shape, u, up, w, h] of STROKES) {
      const way = Array.from({ length: PIECES+1 }, (_, i): XY => { const [a, b] = TRACK[shape](i/PIECES); return [across(u)+a*w, up+b*h]; });
      for (const wheel of [-AXLE, AXLE]) {
        const edge = way.map(([c, e], i): [Pt, Pt] => {
          const a = way[Math.max(0, i-1)]!, b = way[Math.min(PIECES, i+1)]!, l = Math.hypot(b[0]-a[0], b[1]-a[1]), [nx, ny] = [(a[1]-b[1])/l, (b[0]-a[0])/l], half = WHEEL*Math.min(1, .25+Math.min(i, PIECES-i)/PIECES*7);
          return [lay(c+nx*(wheel-half), e+ny*(wheel-half)), lay(c+nx*(wheel+half), e+ny*(wheel+half))];
        });
        for (let i = 0; i<PIECES; i++) { const [a, b] = edge[i]!, [c, e] = edge[i+1]!; ink.push(...a, ...c, ...b, ...b, ...c, ...e); }
      }
    }
    const scuffs = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(.02,.022,.03,.9); }' }));
    scuffs.geometry.setAttribute('position', new T.Float32BufferAttribute(ink, 3)); scuffs.geometry.setDrawRange(0, 0); /* Over the haze that hangs before the far wall: under it those on the right were as good as gone. */ scuffs.renderOrder = 6; street.add(scuffs);
    const loads = [[.5, .8, .63], [.7, 1.02, .775]].map(([a, b, over], i) => {
      const load = k.part(street); flat(load, i ? 0xb3965c : SAND, floor, [[a!-.06, 1.85], [b!, 1.85], [b!+.05, 2.6], [(a!+b!)/2+.03, 3.5], [a!-.02, 2.7]], -1); load.visible = false;
      const pile = k.pin(over!, floor-.05, -.2); loft(pile, SAND, [[-8, 190, 90, 0], [26, 150, 70, 2], [74, 84, 44, 5], [104, 30, 20, 8], [116, 6, 6, 9]], 1, .045, 0, 10); pile.visible = false;
      return { load, pile };
    });
    const pour = ({ load, pile }: typeof loads[number]) => (t: number): void => { load.visible = pile.visible = t>.02; pile.scale.y = pile.scale.x*Math.max(.02, t); };

    return { play: { marks: (t) => scuffs.geometry.setDrawRange(0, Math.round(t*STROKES.length)*PIECES*12), sand1: pour(loads[0]!), sand2: pour(loads[1]!) }, idle(time) { clock.value = time; dust.material.uniforms['push']!.value = time === 0 ? 1 : .9+.1*Math.sin(time*3); } };
  },
};
export default set;
