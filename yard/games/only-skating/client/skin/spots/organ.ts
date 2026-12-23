// The organ yard: the church went and its organ did not, so it stands out in the rain, its longest pipes going up out of
// sight. Three of those came down one night and bent where they met the ground: a quarter pipe with a run-out, which is
// what she rides. The walker is standing on the bellows. When the thunder comes the dust comes down out of the pipes.

import * as T from 'three';
import { box, cord, egg, loft, mesh, plate, ring, rod, type Paint, type Pt, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import { drawing, glow, pasted, type Sheet } from '../citykit.ts';
import type { Kit, SpotSet } from '../spot.ts';

type Group = ReturnType<Kit['pin']>;

/** One pipe with the tip of its foot at the group's zero: the foot, the mouth with its two lips, and the body up to `h`. */
function pipe(p: Group, a: number, z: number, r: number, h: number, foot: number, dye: Paint, up = 1): void {
  const g = new T.Group(); g.position.set(a, 0, z); p.add(g);
  rod(g, dye, [0, 0, 0], [0, foot, 0], r*.3, r*.98, 12); rod(g, dye, [0, foot, 0], [0, h, 0], r, r, 12);
  ring(g, P.edge, 0, foot, 0, r*.99, r*.05, true);
  const w = r*.7, m: XY[] = [[-w, foot+r*.12], [w, foot+r*.12], [w*.92, foot+r*.62], [-w*.92, foot+r*.62]];
  plate(g, P.deep, m, r*.78, r*.24, 0); plate(g, P.edge, [[-w, foot+r*.62], [w, foot+r*.62], [w*.5, foot+r*(1.5+up*.5)], [0, foot+r*(2+up*.6)], [-w*.5, foot+r*(1.5+up*.5)]], r*.8, r*.16, 0); plate(g, dye, [[-w*.8, foot+r*.7], [w*.8, foot+r*.7], [0, foot+r*(1.8+up*.6)]], r*.98, r*.03, 0);
}
/** A sheet of music: staves, and notes thrown at them. */
function music(c: CanvasRenderingContext2D, r: () => number): void {
  c.fillStyle = '#cfc6a6'; c.fillRect(0, 0, 160, 208); c.fillStyle = c.strokeStyle = '#201d22'; c.lineWidth = 1.4;
  for (let s = 0; s<5; s++) { const y = 20+s*37; for (let i = 0; i<5; i++) { c.beginPath(); c.moveTo(10, y+i*5); c.lineTo(150, y+i*5); c.stroke(); } for (let i = 0; i<13; i++) { const a = 18+i*10.4, b = y+r()*20; c.beginPath(); c.ellipse(a, b, 3.6, 2.6, -.4, 0, 7); c.fill(); c.fillRect(a+2.6, b-15, 1.5, 15); if (i%3) c.fillRect(a+2.6, b-15, 11, 3); } }
}

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [140, -20], without: ['future:walking-nave'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), U = .392;

    // ---- the case: pipes by size out from the middle, some gone, one leaning; the desk they are played from ----
    const organ = k.pin(U, .655, .9);
    const row = [[0, 41], [-78, 35], [76, 35], [-143, 29], [140, 29], [-196, 23], [192, 24], [-240, 19], [234, 19], [-276, 15], [270, 15]] as const;
    for (const [i, [a, w]] of row.entries()) { if (i === 6) continue; pipe(organ, a, -Math.abs(a)*.12, w, i === 5 ? 420 : 900-Math.abs(a)*.25, 84+w*1.2+Math.abs(a)*.17, i%3 ? P.steel : P.nickel, i%2); }
    { const g = new T.Group(); g.position.set(176, 84, 10); g.rotation.z = -.2; organ.add(g); pipe(g, 0, 0, 22, 470, 60, P.nickel); }
    for (const [a, w] of [[-108, 11], [-48, 12], [40, 12], [106, 11], [-170, 9]] as const) pipe(organ, a, -50, w, 640, 220, P.slate);
    box(organ, P.tomb, 0, 40, -40, 640, 90, 120); box(organ, P.rubbed, 0, 88, -34, 664, 12, 140); box(organ, P.tomb, 0, -40, -30, 610, 90, 110);
    for (let i = 0; i<9; i++) plate(organ, P.rubbed, [[-288+i*66, 6], [-288+i*66, 54], [-268+i*66, 74], [-248+i*66, 54], [-248+i*66, 6]], 22, 4, 1);
    for (const s of [-1, 1]) { loft(organ, P.tomb, [[-80, 26, 26], [330, 22, 22], [342, 34, 34], [360, 34, 34], [372, 20, 20], [402, 26, 26], [430, 6, 6]]); organ.children[organ.children.length-1]!.position.set(s*326, 0, -50); }
    const desk = k.pin(U+.028, .69, 2); box(desk, P.tomb, 0, 40, -10, 210, 120, 66, 0, .02); for (let i = 0; i<3; i++) { box(desk, P.wax, 0, 72+i*22, 40-i*17, 176, 7, 26, 0, .02); for (let j = 0; j<17; j++) if (j%7 !== 2 && j%7 !== 6) box(desk, P.deep, -80+j*10, 77+i*22, 36-i*17, 5, 5, 17, 0, .02); box(desk, P.rubbed, 0, 65+i*22, 46-i*17, 190, 8, 16, 0, .02); }
    for (const s of [-1, 1]) for (let j = 0; j<6; j++) egg(desk, P.linen, s*98, 74+(j%3)*20, 36-(j%3)*14+(j>2 ? 9 : 0), 5, 5, 6);
    box(desk, P.hide, -22, 146, -14, 150, 60, 6, 0, .06); box(desk, P.bark, -150, 12, 40, 96, 9, 40, 0, .5); for (const s of [-1, 1]) rod(desk, P.bark, [-150+s*34, 12+s*18, 40], [-138+s*50, 48+s*10, 44], 4);

    // ---- the longest three, come down out of the sky at the left, bent to the ground, and run out down to the floor ----
    const from = .018, bend = .25, end = .432, R = 25, drop = top-walk;
    for (const [i, z, up] of [[2, -100, -15], [1, -50, -8], [0, 0, 0]] as const) {
      const a = from-i*.012, h = top-R+up, pts: Pt[] = [[x(a), 540, z], [x(a), h+300, z], [x(a+.003), h+170, z], [x(a+.017), h+70, z], [x(a+.043), h+14, z], [x(a+.076), h, z], [x(a+.12), h, z], [x(.2), h, z], [x(bend-.012), h, z]], n = 14, long = end-i*.022;
      for (let j = 1; j <= n; j++) { const t = j/n, e = t*t*(3-2*t); pts.push([x(bend+(long-bend)*t), h-(drop+up)*(e*.62+t*.38)+3*t, z]); }
      mesh(deck, i ? P.slate : P.steel, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, 'centripetal'), 72, R, 12));
      if (i === 0) mesh(deck, P.edge, new T.TubeGeometry(new T.CatmullRomCurve3(pts.slice(3).map(([p, q, s]) => new T.Vector3(p, q+R*.8, s+R*.45)), false, 'centripetal'), 60, 4.6, 5));
      const [ex, ey] = pts[pts.length-1]!; const lip = ring(deck, P.edge, ex, ey, z, R*1.02, 2.6); lip.rotation.y = Math.PI/2; rod(deck, P.deep, [ex-1, ey, z], [ex+1.6, ey, z], R*.93);
      for (const u of [.075, .14, .205]) { const m = ring(deck, P.nickel, x(u-i*.01), h, z, R*1.03, 2.4); m.rotation.y = Math.PI/2; }
      for (const q of [300, 420]) ring(deck, P.nickel, x(a), h+q, z, R*1.03, 2.4, true);
    }
    // What they came down on: pews, and each other.
    for (const [u, w] of [[.028, 90], [.108, 110], [.176, 90], [.236, 80]] as const) { box(deck, P.hide, x(u), (walk+top-2*R)/2, -46, w, top-2*R-walk, 150); box(deck, P.bark, x(u), top-2*R-5, -40, w+22, 12, 160); box(deck, P.deep, x(u), walk+30, 30, w-26, 36, 2); }
    for (const [u, h, w, t] of [[.07, 12, 9, 0], [.146, 9, 7, .05], [.31, 9, 8, -.08], [.36, 6, 6, .1]] as const) { rod(deck, P.nickel, [x(u-.03), walk+h-t*60, 34], [x(u+.03), walk+h+t*60, 30], w); rod(deck, P.deep, [x(u+.03), walk+h+t*60, 30], [x(u+.0312), walk+h+t*61, 30], w*.8); }
    k.ground(-.06, 1.06, floor, P.shadow, P.pewter);
    for (let u = -.04; u<1.05; u += .043) box(deck, r()<.35 ? P.slate : P.deep, x(u+.02), walk-24, 5, x(.041)-x(0), 26, 2);

    // ---- the bellows, with somebody standing on them ----
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, P.hide, c, y(p.y)-5, -12, 420, 10, 24); box(deck, P.hide, c, walk+5, -12, 420, 10, 24); for (let i = 0; i<3; i++) { const b = walk+12+i*(h-22)/3, e = (h-22)/3; plate(deck, i%2 ? P.stain : P.scar, [[c-196, b], [c-206, b+e/2], [c-196, b+e], [c+196, b+e], [c+206, b+e/2], [c+196, b]], -20, 14, 0); box(deck, P.deep, c, b, -5, 392, 2.6, 2); } for (const s of [-1, 1]) box(deck, P.nickel, c+s*186, walk+h/2, 0, 14, h, 4); }

    // ---- what is left of the church round it: a wall with its windows out, and the small pipes nobody has carried off ----
    const wall = k.back(-1.4);
    for (let i = 0; i<9; i++) { const a = -1150+i*300, h = [420, 330, 250, 190, 210, 260, 230, 310, 380][i]!; box(wall, P.shadow, a, -170+h/2, 0, 84, h, 90); box(wall, P.dusk, a, -170+h*.72, 40, 96, 12, 20); if (i<8) { box(wall, P.shadow, a+150, -130, 0, 220, 90, 60); if (i !== 3 && i !== 4) for (const s of [-1, 1]) cord(wall, P.shadow, [[a+150+s*118, h*.32, 10], [a+150+s*104, h*.32+60, 10], [a+150+s*56, h*.32+112, 10], [a+150+(s<0 ? -6 : 16), h*.32+134, 10]], 13); } }
    const rack = k.back(1.9); for (let i = 0; i<11; i++) { const g = new T.Group(); g.position.set(770+i*31, -238, (i%3)*16); g.rotation.z = -.16+(i%4)*.06; rack.add(g); pipe(g, 0, 0, 9-i*.35, 132-i*7+(i%3)*24, 24, P.slate); } box(rack, P.bark, 930, -190, 26, 370, 12, 12, 0, -.03); box(rack, P.bark, 930, -232, 10, 380, 18, 60);

    // ---- the music, the dust, and the light a long way off ----
    const sheets: Sheet[] = []; for (const [a, b, z, l, n] of [[-30, 186, 34, .06, .95], [16, 182, 36, -.05, .95], [-104, -30, 76, .7, .5], [66, 122, 54, -.4, .4]] as const) sheets.push({ at: [a, b-30, z], w: 60, h: 78, lean: l, light: n });
    const page = drawing([160, 208], music); pasted(desk, page, sheets, [.6, .6, .62]);
    const wind = k.part(k.pin(.31, .4, 2.4)), blown: Sheet[] = [[-40, 80, .5], [30, 10, -.7], [70, 130, 1.1]].map(([a, b, l]) => ({ at: [a!, b!, 0], w: 34, h: 44, lean: l!, turn: l!*.9, light: .6 })); pasted(wind, page, blown, [.62, .64, .7]);
    const clock = { value: 0 }, dust = glow(k.pin(U, .3, 1.5), 560, 640, [0, 0, 0], '.46,.5,.62', 'vec2 p=vec2(q.x*2.3,st.y*.34+time*.05); float n=texture2D(smog,p).r*.75+texture2D(smog,p*vec2(2.7,1.6)+vec2(0.,time*.03)).g*.5, col=.5+.5*sin(q.x*21.); s=.34*smoothstep(.42,.95,n)*(.35+.65*col)*(1.-abs(q.x))*smoothstep(0.,.25,st.y);', clock);
    const storm = glow(k.pin(.3, .3, -9), 1100, 620, [0, 0, 0], '.52,.62,1.', 'float n=texture2D(smog,q*.22+.3).r; s=.55*pow(max(0.,1.-length(q*vec2(1.,1.15))),1.6)*(.35+1.1*n);');
    return { idle(time) {
      clock.value = time; const c = time%13; // it is a long way off yet
      storm.on = time === 0 ? .5 : .32+.7*Math.max(0, Math.sin(Math.min(Math.PI, Math.max(0, c-9)*1.3)))*(.75+.25*Math.sin(c*9)); dust.on = time === 0 ? 1 : .5+.7*Math.min(1, Math.max(0, Math.sin((c-9.4)*.5)));
      wind.position.set(14*Math.sin(time*.7), 18*Math.sin(time*.43), 0); wind.rotation.z = .12*Math.sin(time*.9);
    } };
  },
};
export default set;
