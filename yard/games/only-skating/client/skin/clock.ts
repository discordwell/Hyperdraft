// The Town Clock (docs/yard/only-skating/bosses.md): a black gate tower, wider at the top, with one pale dial as large as
// its head. The dial has a single thick hand, and the hour's number in the middle of it. In a lit niche under the dial
// stands the iron man who strikes the bell, and the later the hour the higher his hammer. Nobody else is in it. What the
// hand and the hammer do is asked of them by the fight (spot-play.ts `hour`, `bell`).

import * as T from 'three';
import { asked } from '../spot-play.ts';
import { batches } from './batches.ts';
import { DIE } from './below/names.ts';
import { glow } from './citykit.ts';
import { box, canvas, cord, egg, finish, group, loft, mesh, plate, rod, weather, type XY } from './materials.ts';
import { letters, plain, round, written } from './museum.ts';
import { P, type Step } from './palette.ts';
import type { Move } from './poses.ts';

/** In its own units it is this high, from the road to the top of its battlements. */
const TALL = 198;
/** Its dial: where its middle is, and how far it reaches. */
const DIAL = { y: 134, r: 54 } as const;
/** How long the hand takes over an hour, and how far past it it goes before it stands, in hours. */
const TICK = .26, PAST = .3;
/** The bell's own moment over its time, 0 to 1: the hammer goes up a little, comes down, and is on the bell at `ON` (beats.tsx has it heard then). */
export const ON = .22;
/** The hour a picture of it shows, with no fight to ask: the one its fight begins at, which its sign on the map says beside it. */
const RESTS_AT = 1;

const smooth = (a: number, b: number, n: number): number => { const f = Math.min(1, Math.max(0, (n-a)/(b-a))); return f*f*(3-2*f); };

/** The corners it can come to lie on, and how far leaning over to its right by an angle has to lift it for the lowest of them to be on the road. */
const CORNERS: readonly XY[] = [[-48, 0], [48, 0], [59, 82], [62, 189], [56, TALL]];
const lifts = (angle: number): number => Math.max(...CORNERS.map(([x, y]) => x*Math.sin(angle)-y*Math.cos(angle)));

/** `tips`: how far over it is, in radians, at each moment of its end (cast.ts). */
export function clockRig(step: Step, tips: (u: number) => number) {
  const root = new T.Group(), hull = new T.Group(); root.add(hull);
  root.name = 'enemy/town_clock';
  hull.position.y = -.5; hull.scale.setScalar(1/TALL);

  // ---- the tower: a foot, a shaft, corbels, and a head as wide as the dial wants it ----
  const black = P.shadow, edge = P.slate;
  box(hull, black, 0, 5, 0, 96, 10, 78); box(hull, edge, 0, 10.6, 0, 92, 2, 74);
  loft(hull, black, [[10, 41, 33], [30, 38, 31], [74, 37, 30]], .3, 0, 0, 12);
  for (const [y, w] of [[72, 82], [76.5, 94], [81, 108]] as const) box(hull, y === 76.5 ? edge : black, 0, y, -1, w, 5, 62);
  box(hull, black, 0, 134, -6, 118, 104, 70);
  // Its stones, just told from one another.
  for (let i = 0; i < 26; i++) { const row = i%2, up = 86+Math.floor(i/4)*15, x = (i%4 < 2 ? -1 : 1)*(43+(row ? 11 : 0)); box(hull, i%3 ? P.deep : P.dusk, x, up+row*7, 29.4, 13+(i%5)*2, 6, 1.6); }
  for (const s of [-1, 1]) for (let i = 0; i<4; i++) box(hull, i%2 ? P.deep : P.dusk, s*32.5, 18+i*14, 27, 9, 6, 4);
  box(hull, edge, 0, 187, -6, 124, 4, 76);
  for (let i = 0; i<5; i++) box(hull, black, -49+i*24.5, 193, -6, 14, 10, 70);

  // ---- the niche, lit from inside, and the bell in it ----
  const door: readonly XY[] = [[-27, 14], [27, 14], [27, 48], ...Array.from({ length: 9 }, (_, i): XY => { const a = i/8*Math.PI; return [27*Math.cos(a), 48+19*Math.sin(a)]; }), [-27, 48]];
  plate(hull, plain(0xc06a24), [...door], 33.4, .6, 0);
  for (let i = 0; i<=12; i++) { const a = i/12*Math.PI, x = 29*Math.cos(a), y = 48+21*Math.sin(a), m = box(hull, i%2 ? edge : P.stone, x, y, 32, 8, 5, 5); m.rotation.z = a+Math.PI/2; }
  for (const s of [-1, 1]) box(hull, P.stone, s*29, 31, 32, 5, 34, 5);
  box(hull, edge, 0, 13, 35, 62, 4, 12);
  const lamp = glow(hull, 92, 92, [0, 38, 37], '1.,.5,.16', 's=.3*pow(max(0.,1.-length(q)),1.6);');
  const bell = group(hull, -14, 63, 38);
  rod(bell, P.deep, [0, 4, 0], [0, -3, 0], 1.6); loft(bell, P.deep, [[-24, 12, 12], [-21.5, 10.4, 10.4], [-14, 7.6, 7.6], [-6, 6.4, 6.4], [-2.6, 3, 3]], 1, 0, 0, 12); egg(bell, P.deep, 0, -25, 0, 2.6);

  // ---- the iron man: a flat hat, a long coat of plate, and a hammer in both hands ----
  const man = group(hull, 14, 15, 38);
  loft(man, P.deep, [[0, 8.6, 6], [3, 8, 5.6], [20, 5.8, 4.6], [30, 7, 5], [33, 3.4, 3]], 1, .04, 0, 10);
  egg(man, P.deep, 0, 36.5, 0, 4, 4.6, 4); loft(man, P.deep, [[38.2, 9.4, 8.4], [39.7, 9, 8], [40, 4.8, 4.6], [43.4, 4.4, 4.2], [44.6, 2.4, 2.2]], 1, 0, 0, 14);
  const arm = group(hull, 13, 37, 42);
  rod(arm, P.deep, [0, 0, 0], [0, 12, 0], 2, 1.7); rod(arm, P.deep, [0, 10, 0], [0, 22, 0], 1.1);
  box(arm, P.deep, 0, 22, 0, 13, 7, 7);

  // ---- the dial: the brightest thing there, twelve strokes and one hand ----
  const face = group(hull, 0, DIAL.y, 31), R = DIAL.r;
  plate(face, P.iron, round(0, 0, R+4.5, 40), 0, 3, .8);
  const pale = written(face, R*2, R*2, [0, 0, 4.4], (c) => {
    c.translate(R, R); c.beginPath(); c.arc(0, 0, R-.6, 0, 7); c.fillStyle = '#e9dfc4'; c.fill();
    const g = c.createRadialGradient(0, 0, R*.4, 0, 0, R); g.addColorStop(0, 'rgba(120,96,60,0)'); g.addColorStop(1, 'rgba(96,74,48,.42)'); c.fillStyle = g; c.fill();
    c.fillStyle = '#1b1d22';
    for (let i = 0; i<12; i++) { const big = i%3 === 0; c.save(); c.rotate(i*Math.PI/6); c.fillRect(big ? -3.2 : -1.9, -R+3.4, big ? 6.4 : 3.8, big ? 13 : 9); c.restore(); }
    c.lineWidth = 1.4; c.strokeStyle = '#1b1d22'; c.beginPath(); c.arc(0, 0, R-1.6, 0, 7); c.stroke();
  }, 5);
  pale.material.depthWrite = true;
  const hand = group(face, 0, 0, 6), ink = plain(0x0d0e12);
  plate(hand, ink, [[-4.6, 0], [-4.6, 30], [-9.6, 30], [0, 47], [9.6, 30], [4.6, 30], [4.6, 0]], 0, 1.6, 0);
  plate(face, ink, round(0, 0, 20.5, 32), 8.2, 1.4, 0);
  const hour = canvas(192, 192), map = new T.CanvasTexture(hour.canvas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const number = new T.Mesh(new T.PlaneGeometry(38, 38), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })); number.position.set(0, 0, 10.4); number.renderOrder = 4; face.add(number);
  let told = '';
  const tell = (n: number): void => {
    const font = typeof document.fonts?.check === 'function' && document.fonts.check('100px "League Gothic"'), as = `${n}${font}`;
    if (as === told) return;
    told = as; hour.clearRect(0, 0, 192, 192); hour.textAlign = 'center'; hour.textBaseline = 'middle'; letters(hour, `${n}`, 96, 106, 168, 176, '#f3ead0'); map.needsUpdate = true;
  };
  const dark = mesh(face, 0, new T.CircleGeometry(R, 40), 0, 0, 5), out = new T.MeshBasicMaterial({ color: 0x07080b, transparent: true, opacity: 0, depthWrite: false }); dark.material = out; dark.renderOrder = 3; dark.visible = false;
  const halo = glow(face, 230, 230, [0, 0, -3], '1.,.86,.6', 's=.34*pow(max(0.,1.-length(q)),1.5);');

  // ---- what goes out from the bell as it is struck ----
  const waves = [0, .1, .2].map((after) => { const m = new T.MeshBasicMaterial({ color: 0xffd79a, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }), g = new T.Mesh(new T.RingGeometry(.9, 1, 48), m); g.position.set(-14, 48, 46+after*10); g.renderOrder = 5; g.visible = false; hull.add(g); return { after, g, m }; });

  weather(hull, TALL);
  if (step === 'beyond') finish(root, 0, step);
  batches(hull, [bell, man, arm, face, hand], true);

  // ---- how it moves ----
  let at = RESTS_AT, from = RESTS_AT, to = RESTS_AT, since = 0, rung: object | null = null, rang = 0, gone = false;
  /** Where the hand is, in hours since it began: it only ever goes on, so past twelve it comes to one by the top. */
  const hands = (t: number): number => {
    const a = asked.get('hour'), want = a !== undefined && 'at' in a ? Math.round(a.at*12) : RESTS_AT, now = ((Math.round(to)-1)%12+12)%12+1;
    if (want !== now) { from = at; to = Math.round(to)+((want-now)%12+12)%12; since = t; }
    const u = t === 0 ? 1 : Math.min(1, Math.max(0, t-since)/TICK);
    at = from+(to-from)*smooth(0, .55, u)+(u < 1 ? PAST*Math.sin(Math.max(0, (u-.45)/.55)*Math.PI) : 0);
    return ((Math.round(to)-1)%12+12)%12+1;
  };
  /** How far the bell's moment is, or null with none. */
  const ringing = (t: number): number | null => {
    const b = asked.get('bell');
    if (b === undefined || 'at' in b || t === 0) return null;
    if (b !== rung) { rung = b; rang = t; }
    const u = (t-rang)/b.seconds;
    return u < 2.2 ? u : null;
  };
  const put = (t: number, kick: number, h: number, u: number, still?: number): void => {
    const n = still ?? hands(t), ring = u > 0 ? null : ringing(t);
    const down = tips(u), lean = h*-.05+.012*kick;
    hull.rotation.set(0, .1, lean*(1-Math.min(1, u*4))-down);
    hull.position.y = -.5+lifts(down)/TALL; hull.position.x = -.34*Math.sin(down);
    // As it goes its hand runs away with it, and its light is out once it is down.
    const runs = u === 0 ? 0 : u*u*34;
    hand.rotation.z = -((still ?? at)+runs)/12*Math.PI*2; tell(u === 0 ? n : ((n-1+Math.floor(runs))%12)+1);
    dark.visible = u > .5; out.opacity = Math.min(.86, Math.max(0, (u-.55)*3)); halo.on = 1-Math.min(1, Math.max(0, u-.4)*3);
    // The later the hour, the higher he has his hammer: at one it hangs by the bell, before twelve it is over his hat.
    const raised = .62-(n-1)/11*1.02, struck = .86, blow = ring === null || ring > 1 ? 0 : ring < ON*.6 ? -.16*smooth(0, ON*.6, ring) : ring < ON ? -.16+1.16*((ring-ON*.6)/(ON*.4))**2 : 1-smooth(ON+.06, .8, ring);
    arm.rotation.z = blow < 0 ? raised+blow : raised+(struck-raised)*blow+.02*Math.sin(t*1.3)*(1-blow);
    bell.rotation.z = ring === null || ring < ON ? 0 : -.42*Math.exp(-(ring-ON)*2.3)*Math.cos((ring-ON)*15);
    lamp.on = 1+.08*Math.sin(t*7.3)+(ring === null || ring < ON ? 0 : 1.6*Math.exp(-(ring-ON)*5));
    for (const { after, g, m } of waves) { const f = ring === null ? -1 : (ring-ON-after)/.62; g.visible = f > 0 && f < 1; if (!g.visible) continue; g.scale.setScalar(14+190*f); m.opacity = .85*(1-f)**1.4; }
  };
  // A picture of it is cut out, so nothing shines past its stones.
  const pose = (move: Move, t: number, _a = 0, h = +(move === 'hit')): void => { halo.mesh.visible = lamp.mesh.visible = false; put(t, 0, h, +(move === 'defeat'), move === 'attack' ? 11 : RESTS_AT); };
  const animate = (t: number, a: number, h: number, act?: { readonly name: string; readonly at: number } | null): void => {
    if (act?.name === DIE) { gone = true; put(t, 0, 1-act.at, act.at); return; }
    put(t, gone ? 0 : a, gone ? 0 : h, +gone);
  };
  animate(0, 0, 0);
  // What it is measured by: the tower, and nothing that goes out from it.
  const rest = new T.Box3(new T.Vector3(-.31, -.5, -.25), new T.Vector3(.31, .5, .25));
  return { root, rest, pose, animate, plays: (name: string) => name === DIE };
}
