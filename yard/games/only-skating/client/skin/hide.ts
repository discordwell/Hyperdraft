import * as T from 'three';
import { bearing, ground, poolOfLight } from './pictures.ts';
import { both, box, canvas, cord, egg, group, mesh, ring, rod, weather, finish, type Pt } from './materials.ts';
import { P, css, random } from './palette.ts';
import { board, wheel } from './props.ts';
import { rail } from './world.ts';
import type { Stage } from './stage.ts';
import { HIDE } from './hole.ts';

const WIDE = 5*HIDE.w/HIDE.h;
const at = (x: number, y: number): [number, number] => [(x-.5)*WIDE, (.5-y)*5];

/** Paint out of a can on a wall: strokes in shares of the patch, soft at their edges, with what ran down. */
function sprayed(p: T.Object3D, colour: number, x: number, y: number, z: number, size: number, strokes: readonly (readonly [number, number, number, number])[], o: { readonly wide?: number; readonly opacity?: number; readonly runs?: number; readonly seed?: number; readonly round?: number } = {}) {
  const g = canvas(512, 512), r = random(o.seed ?? 61), wide = o.wide ?? 44;
  g.lineCap = 'round'; g.strokeStyle = g.fillStyle = css(colour);
  for (const [blur, k, a] of [[34, 1.25, .34], [9, 1, .8], [3, .6, .9]] as const) {
    g.shadowColor = css(colour); g.shadowBlur = blur; g.globalAlpha = a; g.lineWidth = wide*k;
    for (const [a0, b0, a1, b1] of strokes) { g.beginPath(); g.moveTo(a0*512, b0*512); g.lineTo(a1*512, b1*512); g.stroke(); }
    if (o.round !== undefined) { g.beginPath(); g.arc(256, 250, o.round*512, .5, 6.5); g.stroke(); }
  }
  g.shadowBlur = 2; g.globalAlpha = .8;
  for (let i = 0; i < (o.runs ?? 0); i++) { const s = strokes[i%strokes.length]!, t = .3+.6*r(), u = (s[0]+(s[2]-s[0])*t)*512, v = (s[1]+(s[3]-s[1])*t)*512; g.lineWidth = 3+r()*5; g.beginPath(); g.moveTo(u, v); g.lineTo(u, v+30+r()*90); g.stroke(); }
  for (let i = 0; i < 160; i++) { const q = r()*6.28, d = (.2+r()*.3)*512; g.globalAlpha = r()*.5; g.beginPath(); g.arc(256+Math.cos(q)*d, 256+Math.sin(q)*d, r()*2.6, 0, 7); g.fill(); }
  // The stone shows through where it is rough.
  g.globalCompositeOperation = 'destination-out'; g.shadowBlur = 0;
  for (let i = 0; i < 900; i++) { g.globalAlpha = r()*.55; g.beginPath(); g.arc(r()*512, r()*512, r()*r()*7, 0, 7); g.fill(); }
  mesh(p, new T.MeshBasicMaterial({ map: new T.CanvasTexture(g.canvas), transparent: true, depthWrite: false, opacity: o.opacity ?? .9 }), new T.PlaneGeometry(size, size), x, y, z);
}

/** Courses of cut stone over a stretch of wall, no two of one length. */
function courses(p: T.Group, x0: number, x1: number, y0: number, y1: number, seed: number) {
  const r = random(seed), n = Math.max(1, Math.round((y1-y0)/.46)), h = (y1-y0)/n;
  for (let j = 0; j < n; j++) for (let x = x0-(j%2)*.4; x < x1;) {
    const w = .72+r()*.62, a = Math.max(x, x0), b = Math.min(x+w, x1); x += w;
    if (b-a < .06) continue;
    box(p, r() < .3 ? P.steps : P.stone, (a+b)/2, y0+(j+.5)*h, -.02+r()*.05, b-a-.022, h-.022, .34, .03);
  }
}

/** The place itself, by its measures (hole.ts). */
export function hide(s: Stage) {
  // Over its coping the city burns: looked down at, so that what is low in its sky stands over the wall.
  ground(s, 'home'); s.sea.rotation.x = -.2;
  const [l, top] = at(HIDE.hole.left, HIDE.hole.top), [r, floor] = at(HIDE.hole.right, HIDE.hole.floor), edge = WIDE/2+.3, head = 1.7, mid = (l+r)/2, w = r-l;

  // The wall, its coping and the old rail along it.
  const wall = group(s.actors, 0, 0, 0);
  courses(wall, -edge, l, -2.7, head, 41); courses(wall, r, edge, -2.7, head, 87); courses(wall, l, r, top, head, 133); courses(wall, l, r, -2.7, floor-.5, 211);
  box(wall, P.deep, 0, (head-2.7)/2, -.9, 12, head+2.7, .1);
  for (let x = -edge; x < edge; x += 1.31) box(wall, P.steps, x+.65, head+.08, .04, 1.29, .19, .5, .04);
  for (const d of both) { rod(wall, P.iron, [d*4.42, -2.7, .3], [d*4.42, head, .3], .085); for (const y of [-1.9, -.5, .8]) { ring(wall, P.bronze, d*4.42, y, .3, .1, .03, true); box(wall, P.iron, d*4.42, y, .2, .34, .1, .1, .02); } }
  weather(wall, 4.6, -46); finish(wall, .16, 'asked');
  const top2 = group(s.actors, 0, 0, -.1); rail(top2, [-edge, head+.62, 0], [edge, head+.62, 0], .5, .045, 9); weather(top2, 4, -80);

  // The hole: boards at its back, its iron frame, the sill in front that what lies in it stands behind.
  const den = group(s.actors, 0, 0, -.75);
  for (let i = 0; i < 9; i++) box(den, i%3 === 1 ? P.bark : P.hide, l+(i+.5)*w/9, (top+floor)/2, -.2+(i%2)*.03, w/9-.03, top-floor+.2, .1, .02);
  for (const y of [top-.32, floor+.72]) box(den, P.bark, mid, y, -.1, w, .15, .08, .02);
  rod(den, P.iron, [l, top-.13, .1], [r, top-.13, .1], .055); for (let i = 1; i < 6; i++) ring(den, P.bronze, l+i*w/6, top-.13, .1, .062, .02).rotation.y = Math.PI/2;
  weather(den, 4, -40); finish(den, .22, 'asked');
  // The floor falls towards her, so that it is seen.
  const boards = group(s.actors, mid, floor+.06, -.3); boards.rotation.x = .72;
  for (let i = 0; i < 4; i++) box(boards, i%2 ? P.bark : P.hide, 0, 0, -.42+i*.21, w, .08, .2, .02);
  weather(boards, 3, -70); finish(boards, .2, 'asked');

  // What somebody left standing at the sides of it, back in the dark.
  const left = group(s.actors, 0, 0, -.45);
  for (const [x, y, k] of [[l+.2, floor+.3, .13], [l+.44, floor+.28, .11], [l+.3, floor+.52, .11]] as const) wheel(left, x, y, 0, k, P.khaki);
  const spare = bearing(left, .1); spare.position.set(r-.24, floor+.3, 0);
  const old = board(left); old.scale.setScalar(.0225); old.position.set(r-.36, floor+1.02, -.1); old.rotation.set(0, 1.0, 1.44, 'ZXY');
  cord(left, P.linen, [[l+.14, top-.13, .1], [l+.16, top-.6, .16], [l+.22, top-.92, .1], [l+.12, top-.7, .06], [l+.1, top-.2, .1]] as Pt[], .02);
  weather(left, 3, -80); finish(left, .3, 'asked');

  // The lamp somebody left burning: the one warm light on the page.
  for (const x of [mid-w/6, mid+w/6]) {
    const lamp = group(s.actors, x, top-.36, -.28); lamp.scale.setScalar(.36);
    rod(lamp, P.shadow, [0, .3, 0], [0, .9, 0], .03); rod(lamp, P.iron, [0, .12, 0], [0, .34, 0], .2, .12); egg(lamp, P.wick, 0, -.08, 0, .15, .24, .15); egg(lamp, P.ice, 0, -.04, .08, .08, .14, .08);
    for (let j = 0; j < 6; j++) { const a = j*Math.PI/3; cord(lamp, P.iron, [[.2*Math.cos(a), .12, .2*Math.sin(a)], [.22*Math.cos(a), -.16, .22*Math.sin(a)], [0, -.4, 0]], .014); }
    weather(lamp, 1, -80);
    poolOfLight(s.actors, P.wick, x, top-.5, -.5, 3.4, 2.6, .3); poolOfLight(s.actors, P.wick, x, top-.38, -.2, .9, .86, .42);
  }
  poolOfLight(s.actors, P.wick, mid, floor+.1, -.28, w*1.05, 1.1, .16);
  for (const [x, wide] of [[l+.1, 1], [r-.1, 1]] as const) poolOfLight(s.actors, 0x04060a, x, (top+floor)/2, -.15, wide, 3.2, .72, true);

  // Its frame, rusted, with the stubs of the bolts the plate hung on; and the sill.
  const frame = group(s.actors, 0, 0, .1);
  box(frame, P.iron, mid, top+.05, .12, w+.34, .16, .3, .03); for (const d of both) box(frame, P.iron, d < 0 ? l-.07 : r+.07, (top+floor)/2, .12, .16, top-floor+.2, .3, .03);
  for (let i = 0; i <= 12; i++) egg(frame, P.nickel, l+i*w/12, top+.05, .28, .032, .032, .02); for (const d of both) for (let i = 1; i < 6; i++) egg(frame, P.nickel, d < 0 ? l-.07 : r+.07, floor+i*(top-floor)/6, .28, .032, .032, .02);
  box(frame, P.steps, mid, floor-.24, .2, w+.62, .5, .62, .05); box(frame, P.nickel, mid, floor+.005, .5, w+.6, .03, .06, .01);
  weather(frame, 3.4, -52); finish(frame, .06, 'asked');

  // The plate itself, lifted off and stood against the wall, with half of the mark still on it.
  const plate = group(s.actors, l-.98, -.98, .42); plate.rotation.set(-.1, .3, .13);
  box(plate, P.iron, 0, 0, 0, 1.24, 2.5, .07, .03); for (const y of [-1.12, 1.12]) box(plate, P.nickel, 0, y, .05, 1.2, .1, .05, .02); for (const x of [-.5, .5]) for (const y of [-1.12, 0, 1.12]) egg(plate, P.nickel, x, y, .08, .04, .04, .025);
  weather(plate, 2.6, -40);
  sprayed(plate, 0x68bfa2, .1, .2, .09, 1.3, [[.0, .16, .62, .86], [.0, .9, .56, .2]], { wide: 60, opacity: .62, runs: 3, seed: 9 });

  // The mark, and what others put beside it: they were here, and took one, and left one.
  sprayed(s.actors, 0x68bfa2, 0, 1.3, .46, 1.16, [[.27, .24, .74, .72], [.75, .22, .25, .75]], { wide: 50, runs: 7, opacity: .84 });
  sprayed(s.actors, P.chalk, r-.7, 1.3, .4, .62, [[.2, .3, .2, .7], [.32, .3, .32, .7], [.44, .3, .44, .7], [.56, .3, .56, .7], [.12, .62, .66, .36], [.78, .3, .78, .7]], { wide: 13, opacity: .6, seed: 5 });
  sprayed(s.actors, P.brass, r+.66, .5, .4, .74, [[.5, .5, .5, .5]], { wide: 26, round: .26, opacity: .5, seed: 15, runs: 1 });
  sprayed(s.actors, P.vigil, r+.72, -.62, .4, .66, [[.2, .7, .5, .25], [.5, .25, .8, .7], [.34, .56, .66, .56]], { wide: 26, opacity: .42, seed: 25, runs: 2 });

  // The war's rose along the wall from the right, the cold from the left.
  poolOfLight(s.actors, P.vigil, WIDE*.49, 1.1, .6, 3.4, 5.4, .17); poolOfLight(s.actors, P.ion, -WIDE*.47, 1.2, .6, 4.2, 5, .13);
  poolOfLight(s.actors, 0x04060a, 0, -2.55, .6, 13, 1.7, .6, true);
}
