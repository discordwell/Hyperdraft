// The Play: the Mummers' cart, drawn up in a pool the collector had emptied, where the audience sits on the edge and cannot
// leave. She rides the front board of its stage. Behind her is their sea: painted boards on slides, a breaker as high as
// two men, and the crank that works it all. `cart-again`: the same boards set up the wrong way round.

import * as T from 'three';
import { box, cord, egg, loft, mesh, plate, rod, type Paint, type Pt, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import type { Kit, SpotSet } from '../spot.ts';

type Group = ReturnType<Kit['pin']>;

/** The Mummers' own paints, bright enough for the back row. */
const SEA = 0x3f8296, DEEP = 0x2b5a78, SWELL = 0x5a93a0, COAT = 0x2f9480, CREAM = 0xe6dcc0;

/** A round board, or with `teeth` a gilt sun. */
function disc(p: Group, dye: Paint, x: number, y: number, z: number, r: number, teeth = 0): void {
  const n = teeth ? teeth*2 : 13;
  plate(p, dye, Array.from({ length: n }, (_, i): XY => { const a = 2*Math.PI*i/n, q = teeth && i%2 ? r*.76 : r; return [x+q*Math.sin(a), y+q*Math.cos(a)]; }), z, 4, 0);
}
/** The hoop of a wheel, rounder than the sets' own rings. */
const hoop = (p: Group, dye: Paint, r: number, t: number, z = 0): void => { mesh(p, dye, new T.TorusGeometry(r, t, 3, 18), 0, 0, z); };
/** A cart wheel with its spokes. */
function wheel(p: Group, r: number, n: number): void {
  hoop(p, P.bark, r-7, 8); hoop(p, P.iron, r, 4, 3);
  for (let i = 0; i<n; i++) { const a = Math.PI*2*i/n; box(p, P.bark, Math.sin(a)*r*.52, Math.cos(a)*r*.52, 0, 8, r*.8, 7, 0, -a); }
  rod(p, P.scrap, [0, 0, -14], [0, 0, 16], 17, 13); rod(p, P.brass, [0, 0, 16], [0, 0, 21], 6);
}
/** Someone who came to see it, sat down with his legs over the edge; `mask`: the half of them who are in one. */
function sitter(p: Group, x: number, y: number, z: number, s: number, dye: number, mask: boolean, lean: number, hat: number): void {
  const g = new T.Group(); p.add(g); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.z = lean;
  loft(g, dye, [[-6, 26, 18], [34, 25, 16], [56, 17, 12], [62, 7, 7]], .9, 0, 0, 6);
  egg(g, mask ? P.shadow : P.hide, 0, 75, 0, 11.5, 14, 12);
  for (const i of [-1, 1]) box(g, P.shadow, i*12, -22, 26, 12, 54, 13, 0, i*.05);
  if (mask) plate(g, P.wax, [[-11, 83], [0, 87], [11, 83], [9, 70], [1, 59], [-9, 68]], 11, 3, 0);
  if (hat === 1) { box(g, P.shadow, 0, 100, 0, 23, 26, 20); box(g, P.shadow, 0, 87, 0, 40, 4, 34); }
  if (hat === 2) for (const i of [-1, 1]) { box(g, dye, i*12, 93, 0, 24, 8, 8, 0, i*.7); box(g, dye, i*25, 95, 0, 14, 7, 7, 0, -i*.6); }
}

/** A row of painted waves from `a` to `b`, each a claw that breaks to the left, white along its top. */
function waves(p: Group, a: number, b: number, w: number, h: number, dye: Paint, foam: Paint): void {
  const crest: XY[] = [[.06, .02], [.34, .2], [.42, .62], [.12, .82], [.46, 1], [.78, .5]];
  const row = (dx: number, dy: number): XY[] => [[a, -84], ...Array.from({ length: Math.round((b-a)/w) }, (_, i) => crest.map(([u, v]): XY => [a+(i+u)*w+dx, v*h+dy])).flat(), [b, -84]];
  plate(p, dye, row(0, 0), 0, 5, 0); plate(p, foam, row(-2, 7), -6, 5, 0);
}
/** The breaker's outline, from its back foot over the crest and down the hollow. */
const BREAKER: readonly XY[] = [[158, -30], [150, 60], [126, 146], [88, 218], [38, 274], [-20, 308], [-82, 314], [-134, 292], [-164, 252], [-172, 206], [-150, 224], [-124, 240], [-94, 238], [-68, 216], [-52, 178], [-50, 134], [-66, 88], [-98, 48], [-146, 16], [-196, -30]];

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [0, 26] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, again = k.id === 'cart-again', top = y(hero.y), walk = y(floor), end = .432, clock = { value: 0 };
    /** A share of the picture on a `back`. */
    const across = (u: number) => 2180*(u-.5);

    // ---- the pool's floor to the step she sees over, and the front of the cart ----
    k.ground(-.06, 1.06, floor, P.dome, P.chalk);
    for (let u = -.02; u<1.03; u += .066) box(deck, P.tile, x(u), walk-30, -1, 124, 32, 6);
    box(deck, P.deep, x(.72), walk-50, 1, 1300, 5, 4);
    const w = x(end)-x(-.06), m = (x(end)+x(-.06))/2;
    box(deck, P.bark, m, top-15, -8, w, 30, 16); box(deck, P.brass, m, top-2.5, -7, w, 5, 17); box(deck, P.hide, m, top-33, -5, w, 7, 16);
    box(deck, P.shadow, m, top-68, -22, w-8, 66, 10); box(deck, P.bark, m, top-104, -10, w, 13, 18); box(deck, P.deep, m-60, top-122, -90, w-130, 34, 140);
    for (let u = -.03, i = 0; u<end-.02; u += .0385, i++) {
      plate(deck, i%2 ? P.ochre : P.lip, [[x(u)-34, top-68], [x(u), top-40], [x(u)+34, top-68], [x(u), top-96]], -15, 4, 0);
      if (i%2) box(deck, P.bark, x(u)+38, top-68, -11, 7, 62, 8);
    }
    // The stage behind the board, lower than it, and the shells of the footlights along it.
    for (let i = 0; i<5; i++) { const z = 58+i*78, to = x(.5-(.5-end+.01)*(1+z/1000)); box(deck, i%2 ? P.hide : P.bark, (x(-.3)+to)/2, top-30, -z, to-x(-.3), 6, 74); }
    const shells = [.035, .098, .232, .29, .348, .406];
    for (const u of shells) {
      plate(deck, P.scrap, [[x(u)-21, top-22], [x(u)-19, top-7], [x(u)-10, top+3], [x(u), top+6], [x(u)+10, top+3], [x(u)+19, top-7], [x(u)+21, top-22]], 2, 5, 0);
    }
    // Their light, up over whatever stands on the boards.
    const lamps = new T.Mesh(new T.PlaneGeometry(1090, 370), new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time: clock },
      vertexShader: 'varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float time; varying vec2 st; void main(){ float s=0.;
        ${shells.map((u, i) => `{ float d=(st.x-${((u+.06)/.5).toFixed(3)})/(.028+.17*st.y); s+=exp(-d*d)*(.9+.1*sin(time*${(5.3+i*1.7).toFixed(1)}+${i}.)); }`).join('')}
        s*=exp(-st.y*3.4)*smoothstep(0.,.05,st.y)*smoothstep(1.,.93,st.x); gl_FragColor=vec4(vec3(1.,.6,.25)*s*.5,1.); }`,
    }));
    lamps.position.set(across(.19), (top+186)*.973, 0); lamps.renderOrder = 5; k.back(3.15).add(lamps);
    for (const u of [.052, .372]) { const p = k.pin(u, floor-.066, 3.24); wheel(p, 66, 12); p.rotation.z = u*9; }
    // The trunks their costumes came in, for whoever wants to stand higher.
    for (const at of k.perches) for (const i of [-1, 0, 1]) {
      const h = y(at.y)-walk, c = x(at.x)+i*152;
      box(deck, i ? P.bark : P.hide, c, walk+h/2-1, -14, 146, h-2, 26);
      for (const s of [-1, 0, 1]) box(deck, P.scrap, c+s*52, walk+h/2, -11, 9, h, 27);
      box(deck, P.deep, c, walk+h*.72, -8, 148, 4, 26); box(deck, P.brass, c, walk+h*.66, 1, 15, 14, 4);
    }

    // ---- the house the Mummers put up on it: sky cloth, side curtains, and the frame round them ----
    const house = k.back(2.32), left = across(.02), right = across(.424), wide = right-left, mid = (left+right)/2;
    /** A strip of painted sky from one height down, its upper edge in clouds. */
    const cloud = (dye: number, at: number, puff: number, n: number, z: number) => {
      const pts: XY[] = [[left, -150]];
      for (let i = 0; i<n; i++) { const a = left+wide*i/n, b = wide/n, h = at+(r()-.5)*puff; pts.push([a+b*.02, h], [a+b*.2, h+puff*.8], [a+b*.55, h+puff], [a+b*.86, h+puff*.6]); }
      plate(house, dye, [...pts, [right, at], [right, -150]], z, 2, 0);
    };
    box(house, again ? P.hide : P.dusk, mid, 120, -8, wide, 540, 4);
    if (again) {
      // The back of the cloth: its battens, its ropes, and a patch or two.
      for (let i = 0; i<6; i++) box(house, P.bark, left+wide*(i+.5)/6, 120, 0, 13, 520, 8);
      for (const h of [330, 150, -20]) box(house, P.bark, mid, h, 4, wide, 12, 8);
      for (const [a, b] of [[.2, 230], [.61, 60], [.8, 240]] as const) box(house, P.linen, left+wide*a, b, 2, 92, 74, 3, 0, .1);
    } else {
      disc(house, P.linen, across(.092), 262, -2, 74); disc(house, P.dusk, across(.106), 276, 2, 66);
      cloud(P.blue, 170, 46, 6, 6); cloud(P.steps, 84, 34, 8, 10); cloud(P.vein, 34, 22, 10, 14);
    }
    for (const u of [.006, .431]) {
      const at = across(u);
      rod(house, P.bark, [at, -200, 110], [at, 430, 110], 17, 15);
      for (let i = 0; i<9; i++) box(house, i%2 ? P.lip : P.ochre, at, -170+i*66, 110, 34, 13, 35, 0, .32);
      egg(house, P.brass, at, 446, 110, 25, 25, 25);
    }
    box(house, P.bark, mid, 408, 104, wide+66, 34, 26); box(house, P.brass, mid, 389, 110, wide+66, 5, 28);
    const swag = 7;
    for (let i = 0; i<swag; i++) {
      const a = left+wide*i/swag, b = wide/swag, d = 58+r()*16;
      plate(house, i%2 ? P.lip : P.scar, [[a, 392], [a+b, 392], [a+b, 378], [a+b*.86, 392-d*.72], [a+b*.62, 392-d], [a+b*.38, 392-d], [a+b*.14, 392-d*.72], [a, 378]], 96, 5, 0);
plate(house, P.brass, [[a, 392], [a+b, 392], [a+b, 372], [a+b*.87, 385-d*.72], [a+b*.63, 385-d], [a+b*.37, 385-d], [a+b*.13, 385-d*.72], [a, 372]], 92, 3, 0);
    }
    // The side curtains, tied back.
    for (const s of [-1, 1]) for (let i = 0; i<3; i++) {
      const at = (s<0 ? left : right)-s*(16+i*25);
      loft(house, i%2 ? P.lip : P.scar, [[-160, 19, 10, at], [60, 15, 9, at+s*i*11], [120, 9, 7, at+s*i*18], [200, 16, 10, at+s*i*4], [392, 20, 11, at-s*i*5]], 1, 0, 0, 6);
    }

    // ---- the sea: three rows on slides, the breaker, and the crank ----
    const paint = again ? [P.bark, P.hide, P.wood] as const : [DEEP, SEA, DEEP] as const, white = again ? P.hide : CREAM;
    const rows = [[2.5, -14, 62, 118], [2.68, -40, 54, 100], [2.86, -62, 44, 88]].map(([z, at, h, size], i) => {
      const p = k.part(k.back(z!), 0, at!, 0);
      waves(p, left+20+i*13, right-20, size!, h!, paint[i]!, white); p.rotation.x = -.3;
      return { p, at: at! };
    });
    const sea = k.part(k.pin(.346, .598, 2.98), 0, -10, 0); sea.rotation.x = -.3;
    plate(sea, again ? P.wood : SEA, [...BREAKER], 0, 7, 0);
    plate(sea, white, BREAKER.map(([a, b]): XY => [a*1.035-3, b*1.035+3]), -9, 7, 0);
    // The painted hollow, line inside line, and the claws of the crest.
    const hollow = BREAKER.slice(0, 8), inner = (q: number): XY[] => hollow.map(([a, b]): XY => [a*q+18-10*q, Math.max(-20, b*q+14-14*q)]);
    for (const [q, dye, t] of [[.9, again ? P.bark : CREAM, .045], [.76, again ? P.bark : DEEP, .1], [.56, again ? P.bark : SWELL, .08]] as const)
      plate(sea, dye, [...inner(q), ...inner(q-t).reverse()], 7, 2, 0);
    if (!again) [[-172, 206], [-150, 224], [-124, 240], [-94, 238], [-160, 254], [-134, 268]].forEach(([a, b], i) => plate(sea, CREAM, [[a!-3, b!+15], [a!+19, b!+17], [a!+8, b!-3], [a!-1, b!-23-i%3*8], [a!-7, b!-4]], 7, 4, 0));
    for (const a of [-14, 44, 98]) box(sea, P.deep, a, a>60 ? 80 : 120, 8, 2.4, a>60 ? 210 : 290, 2);
    for (const [a, b] of [[-24, 40], [34, 40], [88, 30], [-24, 210], [34, 200], [88, 130]] as const) egg(sea, P.nickel, a, b, 9, 3.6);
    if (again) { box(sea, P.bark, 20, 90, 12, 250, 15, 8, 0, .06); rod(sea, P.bark, [-110, 40, 14], [70, 220, 14], 7); }
    rod(sea, P.bark, [112, 150, -8], [150, 0, -60], 7);
    const crank = k.part(k.pin(.418, .664, 3.3)); hoop(crank, P.iron, 34, 5);
    for (let i = 0; i<4; i++) rod(crank, P.iron, [0, 0, 0], [34*Math.sin(i*Math.PI/2), 34*Math.cos(i*Math.PI/2), 0], 3.4);
    rod(crank, P.scrap, [0, 0, -14], [0, 0, 10], 8); rod(crank, P.wood, [0, 34, 4], [0, 34, 40], 6.5);

    // ---- their Scuff: a board on a stick, cut out by somebody who has seen her once ----
    const stick = k.part(k.pin(.264, .6, 3.04)), ride = k.part(stick, 0, 84, 0);
    stick.rotation.x = -.3; rod(stick, P.bark, [0, -60, -4], [0, 150, -4], 4.4);
    plate(stick, again ? P.wood : COAT, [[-17, 118], [-31, 128], [-25, 158], [-64, 168], [-68, 178], [-22, 177], [-8, 184], [12, 182], [24, 172], [58, 146], [53, 137], [20, 152], [26, 122], [12, 116]], 0, 5, 0);
    for (const s of [-1, 1]) plate(stick, P.shadow, [[s*4, 122], [s*17, 121], [s*28, 104], [s*24, 90], [s*13, 90], [s*14, 103]], 0, 5, 0);
    disc(stick, P.wood, 7, 196, 0, 14); plate(stick, again ? P.wood : COAT, [[-8, 197], [-5, 211], [8, 217], [20, 209], [22, 199]], 2, 5, 0);
    egg(stick, P.deep, 13, 195, 6, 2.2, 3.2, 2); cord(stick, P.scar, [[7, 188, 6], [12, 186, 6], [17, 189, 6]], 1.3, false);
    box(ride, P.maple, 0, 0, 3, 82, 7, 6); for (const s of [-1, 1]) { box(ride, P.maple, s*47, 5, 3, 17, 6, 6, 0, s*.55); disc(ride, P.scar, s*27, -8, 4, 7); }

    // ---- three suns on strings, their backs to the house until they are turned ----
    const suns = [[.243, .222], [.302, .186], [.361, .222]].map(([u, v]) => {
      const p = k.pin(u!, v!, 2.78), g = k.part(p);
      cord(g, P.shadow, [[0, 38, 0], [0, 150, 0]], 1.6, false);
      disc(g, P.brass, 0, 0, 2, 45, 10); disc(g, P.dusk, 0, 0, 7, 30); disc(g, P.bark, 0, 0, -7, 43); box(g, P.hide, 0, 0, -9, 72, 9, 5); box(g, P.hide, 0, 0, -9, 9, 72, 5);
      g.rotation.y = Math.PI;
      return g;
    });

    // ---- the pool: the deep end's wall, its lane marks and ladder, and the house along the edge of it ----
    const pool = k.back(-1.6), lip = 34, foot = -158;
    box(pool, P.tile, 0, (lip+foot)/2, 0, 2500, lip-foot, 20); box(pool, P.chalk, 0, lip+2, 8, 2500, 13, 44); box(pool, P.dusk, 0, lip-16, 12, 2500, 17, 4);
    for (let u = -1180; u<1200; u += 118) box(pool, P.shadow, u, -64, 11, 2, 176, 2);
    for (const h of [-22, -66, -110]) box(pool, P.shadow, 0, h, 11, 2500, 2, 2);
    for (const u of [.5, .665, .795, .945]) { box(pool, P.deep, across(u), -76, 13, 20, 116, 3); box(pool, P.deep, across(u), -52, 13, 74, 19, 3); }
    for (const s of [-1, 1]) cord(pool, P.nickel, [[across(.728)+s*21, -130, 32], [across(.728)+s*21, 58, 32], [across(.728)+s*21, 74, 12], [across(.728)+s*21, 60, -18]], 4, false);
    for (let i = 0; i<5; i++) box(pool, P.nickel, across(.728), -110+i*31, 32, 42, 5, 8);
    [.468, .508, .641, .674, .704, .764, .8, .935].forEach((u, i) => sitter(pool, across(u), lip+8, 16, .8+r()*.14, [P.shadow, P.purple, P.dusk, P.horn][i%4]!, i%2 === (again ? 1 : 0), (r()-.5)*.22, i%5 === 1 ? 1 : i%5 === 3 ? 2 : 0));

    // ---- the diving tower: the best seats ----
    const tower = k.pin(.993, floor, 2.42), high = [[610, 252], [398, 150]] as const;
    for (const s of [-1, 1]) box(tower, P.shadow, s*44, 330, s*20, 34, 700, 40);
    for (let i = 0; i<9; i++) box(tower, P.iron, 0, 40+i*62, 10, 74, 7, 10);
    for (const [h, l] of high) {
      box(tower, P.stone, 66-l/2, h, 10, l+70, 20, 110); box(tower, P.chalk, 66-l/2, h+9, 14, l+72, 5, 112);
      rod(tower, P.iron, [-40, h-74, 20], [-l*.62, h-12, 20], 6);
    }
    sitter(tower, -168, 628, 40, .98, P.purple, true, -.06, 1); sitter(tower, -106, 628, 40, .92, P.shadow, false, .1, 0); sitter(tower, -46, 628, 40, 1, P.horn, true, .02, 2);
    sitter(tower, -58, 416, 40, .95, P.dusk, true, -.12, 0);
    for (const s of [-1, 1]) rod(tower, P.brass, [-184, 706+s*0, 54+s*5], [-206, 701, 54+s*7], 5, 6.5);

    // ---- a line of flags from the cart to the tower ----
    const flags = k.part(k.back(2.2), 0, 402, 0), droop = (t: number) => -112*Math.sin(Math.PI*t)-16*t, from = across(.436), to = across(.94);
    cord(flags, P.deep, Array.from({ length: 9 }, (_, i): Pt => [from+(to-from)*i/8, droop(i/8), 0]), 1.8, false);
    for (let i = 0; i<19; i++) {
      const t = (i+.6)/19.4, a = from+(to-from)*t, b = droop(t);
      if (i%7 !== 4) plate(flags, [P.lip, P.dusk, P.stain, P.vein][i%4]!, [[a-13, b], [a+13, b-1], [a+2+r()*5, b-34-r()*9]], 0, 1.5, 0);
    }

    // ---- the curtain, for the ending they have now ----
    const curtain = again ? k.part(k.back(3), 0, 372, 0) : null, shoe = again ? k.part(k.pin(.34, hero.y+.012, 3.1)) : null;
    if (curtain && shoe) {
      for (let i = 0; i<13; i++) { const c = left+wide*(i+.5)/13; loft(curtain, i%2 ? P.lip : P.scar, [[-500, 44, 18, c], [0, 40, 13, c]], 1, 0, 0, 6); }
      box(curtain, P.brass, mid, -486, 14, wide, 9, 12);
      box(shoe, P.boot, 0, 14, 0, 30, 58, 22, 0, .5); box(shoe, P.boot, -30, 34, 4, 48, 20, 22, 0, .2); box(shoe, P.maple, -32, 21, 4, 52, 6, 24, 0, .2);
      shoe.visible = false; curtain.scale.y = .1;
    }

    const at = { sea: 0 };
    const pose = (time: number) => {
      const t = at.sea, heave = t<=0 || t>=1 ? 0 : Math.sin(Math.PI*Math.min(1, t*1.25));
      rows.forEach(({ p, at: h }, i) => {
        const roll = time === 0 ? 0 : 4*Math.sin(time*.9+i*2.1);
        p.position.y = h+roll+46*heave*Math.sin(t*15+i*2.1)-18*t; p.position.x = 5*Math.sin(time*.45+i)+26*heave*Math.cos(t*15+i*2.1);
      });
      // Up, over, and down through the boards; she goes with it, and her own board comes up again.
      const down = Math.max(0, (t-.62)/.38)**2;
      sea.rotation.z = (time === 0 ? 0 : .012*Math.sin(time*.8))+.2*heave; sea.position.y = -10+34*heave-350*down;
      const tip = Math.min(1, Math.max(0, (t-.24)/.4));
      stick.rotation.z = (time === 0 ? 0 : .035*Math.sin(time*1.3))-1.75*tip*tip; stick.position.set(30*tip, 34*heave-230*Math.max(0, tip-.6)/.4, 0);
      crank.rotation.z = -t*17-(time === 0 ? 0 : .1*Math.sin(time*.9));
    };
    pose(0);
    const turned = (i: number) => (t: number) => { const e = t*t*(3-2*t); suns[i]!.rotation.y = Math.PI*(1-e); suns[i]!.position.y = 10*Math.sin(Math.PI*t); };
    return {
      play: again ? {
        curtain(t) { const e = Math.min(1, t/.7), b = t<=.7 ? 0 : .03*Math.sin((t-.7)*21)*(1-t)/.3; curtain!.scale.y = .1+.9*e*e-b; shoe!.visible = t>=.7; },
      } : { sea(t) { at.sea = t; pose(clock.value); }, 'sun-1': turned(0), 'sun-2': turned(1), 'sun-3': turned(2) },
      idle(time) {
        clock.value = time; pose(time);
        flags.rotation.x = time === 0 ? 0 : .1*Math.sin(time*.7);
      },
    };
  },
};
export default set;
