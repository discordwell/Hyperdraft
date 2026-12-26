// Gravy: it comes up the line. The Greedyguts fire one engine and boil gravy in it for water, so the same fire pulls it and
// feeds them; this is as far as the rails go. She rides the last rail, up on its sleepers. The lid on the dome lifts with
// each card, the count of them chalked on the tank, and at the eighth it is over everybody.

import * as T from 'three';
import { box, cord, egg, mesh, ring, rod, type Paint, type Pt } from '../materials.ts';
import { P, SIGN_RED } from '../palette.ts';
import type { SpotSet } from '../spot.ts';
import { bank, halo, plume, push, sheet, turned, words, type Clock, type Group } from '../front-parts.ts';

const GRAVY = 0x6b3d1c, GRAVY_LIT = 0x8f5526, COAT = 0x4c5a3c, RED = Number('0x'+SIGN_RED.slice(1));

/** A drum lying along the engine, from its back end to its front. */
function drum(p: T.Object3D, dye: Paint, from: number, to: number, y: number, z: number, r: number, r2 = r, n = 26): void {
  mesh(p, dye, new T.CylinderGeometry(r, r2, to-from, n).rotateZ(Math.PI/2), (from+to)/2, y, z);
}
/** A driving wheel in the engine's side: tyre, spokes, and the weight that balances its rod. */
function wheel(p: T.Object3D, x: number, r: number, z: number, turn: number): void {
  mesh(p, P.edge, new T.TorusGeometry(r*.95, r*.075, 5, 24), x, r, z); mesh(p, P.shadow, new T.TorusGeometry(r*.82, r*.1, 5, 24), x, r, z);
  for (let i = 0; i<9; i++) { const a = turn+i/9*Math.PI*2; rod(p, COAT, [x, r, z], [x+Math.cos(a)*r*.8, r+Math.sin(a)*r*.8, z], r*.06); }
  drum2(p, P.iron, x, r, z, r*.2, 26); mesh(p, P.shadow, new T.CircleGeometry(r*.78, 10, turn+1.9, 1.7), x, r, z+3);
}
const drum2 = (p: T.Object3D, dye: Paint, x: number, y: number, z: number, r: number, thick: number): void => { mesh(p, dye, new T.CylinderGeometry(r, r, thick, 14).rotateX(Math.PI/2), x, y, z); };

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [-330, -40], without: ['future:tracked-battery', 'future:searchlight', 'future:drop-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor), end = .325;

    // ---- the last rail: head, web and foot, on two cribs of sleepers ----
    k.bar([[x(-.06), top], [x(end), top]], 9, P.iron, P.edge);
    box(deck, P.scrap, x((end-.06)/2), top-26, -8, x(end)-x(-.06), 24, 9); box(deck, P.rubbed, x((end-.06)/2), top-40, -8, x(end)-x(-.06), 7, 34);
    for (const u of [.028, .286]) for (let j = 0; j<4; j++) {
      const h = top-58-j*34; if (j%2) for (const s of [-1, 1]) box(deck, P.tomb, x(u)+s*46, h, -26, 40, 30, 70, 0, (r()-.5)*.03);
      else box(deck, j ? P.bark : P.hide, x(u), h, -26+j*2, 176, 30, 52, 0, (r()-.5)*.03);
    }
    for (const u of [.028, .286]) for (const s of [-1, 1]) box(deck, P.iron, x(u)+s*30, top-37, 6, 26, 9, 14);
    // Off it: the plank the bowls go down.
    const a: Pt = [x(end-.004), top-3, 0], b: Pt = [x(.436), walk, 0], long = Math.hypot(b[0]-a[0], b[1]-a[1]), turn = Math.atan2(b[1]-a[1], b[0]-a[0]);
    box(deck, P.bark, (a[0]+b[0])/2, (a[1]+b[1])/2-9, -24, long+8, 16, 58, 0, turn); box(deck, P.hide, (a[0]+b[0])/2, (a[1]+b[1])/2-2, -4, long+4, 4, 22, 0, turn);

    // ---- the ground: ballast, and boards nobody has washed ----
    k.ground(-.06, 1.06, floor, P.shadow, P.hide);
    for (let u = -.04; u<.43; u += .017) egg(deck, r()<.4 ? P.tomb : P.scrap, x(u)+r()*14, walk-8, 5+r()*8, 13+r()*12, 8+r()*6, 10);
    for (let u = .446; u<1.05; u += .041) { box(deck, r()<.4 ? P.tomb : P.bark, x(u), walk-10, 4, 76, 17, 12, 0, (r()-.5)*.014); egg(deck, P.nickel, x(u)-30, walk-9, 11, 2.4); if (r()<.3) { egg(deck, GRAVY, x(u)+18, walk-15, 13, 22+r()*20, 4, 4); cord(deck, GRAVY, [[x(u)+22, walk-16, 13], [x(u)+23, walk-34-r()*26, 13]], 4, false); } }
    for (const p of k.perches) {
      // A flat truck with its sides down.
      const h = y(p.y)-walk; box(deck, P.hide, x(p.x), y(p.y)-7, -14, 392, 14, 34); box(deck, P.iron, x(p.x), y(p.y)-19, -8, 372, 10, 26); for (const s of [-1, 1]) for (const d of [-34, 34]) drum2(deck, P.shadow, x(p.x)+s*120+d, walk+h*.36, 4, h*.38, 14);
    }

    // ---- the engine, come round to face them ----
    const stand = k.pin(.348, .742, .9) as Group, eng = k.part(stand) as Group; eng.rotation.y = -.44;
    const line = new T.Group(); line.rotation.y = -.44; stand.add(line);
    for (const z of [-96, 96]) { box(line, P.edge, 10, -5, z, 760, 7, 12); box(line, P.scrap, 10, -13, z, 760, 14, 20); } for (let i = -4; i <= 4; i++) box(line, P.tomb, i*88+20, -24, 0, 40, 16, 300);
    for (const z of [-92, 92]) for (const [i, c] of [-168, -34, 100].entries()) wheel(eng, c, 64, z+(z>0 ? 4 : -4), i*.7); for (const z of [-92, 92]) wheel(eng, 206, 40, z, .3);
    box(eng, P.shadow, -10, 96, 0, 500, 44, 130); for (const z of [-1, 1]) { box(eng, P.iron, -34, 58, z*114, 290, 15, 9, 0, .012); drum(eng, COAT, 168, 262, 96, z*104, 32, 32, 14); drum(eng, P.edge, 60, 168, 88, z*110, 6, 6, 8); }
    box(eng, P.iron, 4, 136, 0, 520, 13, 236); box(eng, RED, 4, 134, 119, 520, 7, 4);
    // The tank: riveted hoops, a rail along it, and what it is full of on its side.
    const mid = 252, R = 112; drum(eng, COAT, -140, 214, mid, 0, R); for (const c of [-128, -34, 100, 206]) { drum(eng, P.rubbed, c-7, c+7, mid, 0, R+4); for (let i = 0; i<9; i++) { const q = -.5+i*.3; egg(eng, P.edge, c, mid+Math.sin(q)*(R+5), Math.cos(q)*(R+5), 5, 5, 4); } }
    drum(eng, P.shadow, 214, 268, mid, 0, R+6); drum(eng, P.iron, 268, 276, mid, 0, R-8, R-14); drum(eng, P.tomb, 276, 288, mid, 0, R-28, R-52); rod(eng, P.edge, [288, mid, 0], [306, mid, 0], 9); for (const s of [-1, 1]) rod(eng, P.edge, [302, mid, 0], [302, mid+s*30, s*24], 5); for (const s of [-1, 1]) box(eng, P.edge, 280, mid+s*36, -46, 8, 10, 92);
    cord(eng, P.brass, [[-130, mid+66, R*.88], [200, mid+66, R*.88]], 4.5, false);
    const side = new T.Group(); side.position.set(33, mid+6, 0); side.rotation.x = -.06; eng.add(side); words(side, P.wax, 'GRAVY', 0, 26, R+4, 62, r, .2);
    // The count: one stroke for each card, the eighth across them.
    const count = Array.from({ length: 8 }, (_, i) => { const g = k.part(eng), late = i>3 ? 30 : 0, c = -66; g.position.set(33, mid-34, 0); if (i === 3 || i === 7) { const m = c+(i === 3 ? 24 : 126); rod(g, P.wax, [m-46, -16, R+4], [m+40, 18, R+4], 4.6); } else { const q = c+(i>3 ? i-1 : i)*25+late; rod(g, P.wax, [q, -20+(i%2)*4, R+2], [q+4, 22+(i%3)*3, R+4], 4.6); } g.visible = false; return g; });
    // The tap, for whoever cannot wait: a bent pipe with a hand wheel, and the bucket under it.
    rod(eng, P.brass, [-100, mid-24, R-14], [-100, mid-24, R+18], 6); rod(eng, P.brass, [-100, mid-20, R+18], [-100, mid-88, R+18], 6); ring(eng, RED, -100, mid-46, R+30, 19, 4); for (const q of [.5, 1.55, 2.6]) rod(eng, RED, [-100-Math.cos(q)*19, mid-46-Math.sin(q)*19, R+30], [-100+Math.cos(q)*19, mid-46+Math.sin(q)*19, R+30], 2.6); cord(eng, GRAVY, [[-100, mid-88, R+18], [-100, 146, R+19]], 3.5, false); turned(eng, P.nickel, [[17, 0], [24, 32], [26, 34]], 14).position.set(-100, 143, R+2);
    // The chimney, wide at the top so that the sparks stay in it.
    const stack = turned(eng, P.tomb, [[46, 0], [36, 18], [32, 96], [40, 112], [88, 172], [92, 188], [60, 216], [46, 218]], 22); stack.position.set(166, mid+R-10, 0); const hoop = ring(eng, P.edge, 166, mid+R+172, 0, 91, 5, true); hoop.scale.setScalar(1); ring(eng, P.brass, 166, mid+R+8, 0, 45, 6, true);
    // The dome, the lid that is only laid on, and the brick that is to hold it.
    turned(eng, P.brass, [[80, 0], [70, 14], [66, 58], [72, 72], [64, 74]], 22).position.set(22, mid+R-12, 0);
    for (const [q, l] of [[.3, 60], [1.1, 34], [1.9, 88], [2.7, 46], [-.6, 40]] as const) { const c = 22+Math.cos(q)*72, z = Math.sin(q)*72; cord(eng, GRAVY, [[c, mid+R+62, z], [22+Math.cos(q)*76, mid+R+20, Math.sin(q)*76], [22+Math.cos(q)*88, mid+R-l*.4, Math.sin(q)*86]], 8, false); }
    for (const [c, q, l] of [[52, .5, 1.1], [-12, .62, .8], [94, .9, .5]] as const) cord(eng, GRAVY, Array.from({ length: 5 }, (_, i): Pt => { const w = q+i/4*l; return [c, mid+Math.cos(w)*(R+3), Math.sin(w)*(R+3)]; }), 6.5, false);
    const lid = k.part(eng, 22, mid+R+62, 0) as Group; turned(lid, P.iron, [[80, 0], [81, 10], [58, 26], [20, 36], [0, 37]], 22); ring(lid, P.edge, 0, 5, 0, 81, 5, true); box(lid, RED, 3, 46, 4, 60, 22, 30, 3, .05);
    // The cab: a shed they had, with somebody's front door on it.
    box(eng, P.bark, -196, 262, -104, 118, 240, 10); box(eng, P.bark, -196, 206, 104, 118, 128, 10); for (const c of [-250, -142]) box(eng, P.tomb, c, 262, 104, 14, 250, 14); box(eng, P.tomb, -196, 376, 104, 118, 16, 14); box(eng, P.bark, -142, 262, 0, 10, 240, 206); box(eng, 0xc7741f, -196, 322, 60, 100, 92, 4);
    mesh(eng, P.iron, new T.CylinderGeometry(150, 150, 170, 14, 1, false, -.86, 1.72).rotateX(-Math.PI/2).rotateY(Math.PI/2), -196, 286, 0);
    halo(eng, 90, [-196, 322, 112], '1.,.52,.16', clock, .75);
    // Its lamp, the beam it pushes, buffers and a hook.
    box(eng, P.iron, 246, mid+R+22, 0, 34, 40, 40); drum(eng, P.wick, 262, 268, mid+R+22, 0, 14); halo(eng, 120, [276, mid+R+22, 0], '1.,.8,.44', clock, .7).rotation.y = .44;
    box(eng, RED, 276, 104, 0, 18, 62, 262); for (const z of [-86, 86]) { drum(eng, P.shadow, 284, 320, 106, z, 15, 15, 12); drum(eng, P.edge, 320, 330, 106, z, 34, 34, 18); } cord(eng, P.iron, [[286, 100, 0], [306, 92, 0], [304, 66, 0], [292, 62, 0]], 6, false);
    for (const [s, c] of [[-1, 290], [1, 290]] as const) box(eng, P.scrap, c, 48, s*70, 8, 60, 40, 0, .25);
    // What burns under it, and shows on the ballast.
    halo(stand, 230, [-150, 20, 120], '1.,.36,.08', clock, .7); halo(stand, 150, [20, 16, 120], '1.,.36,.08', clock, .4);

    // ---- what is round it: a table with the bowls out, and a signal at the edge ----
    const table = k.back(-.2); box(table, P.bark, 560, -152, 0, 800, 20, 150); for (const c of [200, 460, 740, 920]) box(table, P.tomb, c, -212, 40, 24, 110, 24);
    for (const [c, s] of [[250, 1], [440, .8], [680, 1.1], [880, .9]] as const) { turned(table, P.shadow, [[34*s, 0], [58*s, 14], [74*s, 42], [68*s, 46]], 12).position.set(c, -140, 0); rod(table, P.scrap, [c+20, -108, 0], [c+64*s, -30, -10], 5); egg(table, P.scrap, c+70*s, -20, -10, 13, 20, 5, -.5); }
    const post = k.pin(.975, .75, 2.2) as Group; rod(post, P.shadow, [0, -20, 0], [0, 640, 0], 11, 8); for (let i = 0; i<9; i++) box(post, P.shadow, 0, 60+i*56, 12, 34, 5, 5); box(post, RED, -84, 566, 10, 150, 34, 5, 0, -.5); box(post, P.wax, -122, 588, 14, 18, 34, 3, 0, -.5); box(post, P.shadow, -4, 560, 8, 40, 66, 14); egg(post, P.vigil, -2, 574, 20, 9);
    const far = k.back(-3); for (const c of [-300, 120, 520, 900]) { rod(far, P.shadow, [c, -120, 0], [c, 190, 0], 7, 5); for (const h of [150, 172]) box(far, P.shadow, c, h, 0, 74, 6, 6); } for (const h of [172, 150]) cord(far, P.shadow, Array.from({ length: 13 }, (_, i): Pt => [-300+i*100, h-34*Math.abs(Math.sin((i+.6)*.75)), 0]), 1.6, false);

    // ---- steam, and what comes out at the eighth ----
    const smoke = plume(k.pin(.42, .1, .5), 620, 420, [0, 60, 0], clock, '.17,.13,.09', '.5,.4,.26', .7, -.5, 2), hiss = plume(eng, 260, 260, [22, mid+R+204, 10], clock, '.4,.34,.26', '.9,.84,.7', .7, -.3, 4); hiss.rotation.y = .44;
    bank(k.back(-.4), 2800, 170, [0, -190, 0], clock, '.24,.2,.14', .5);
    // Thick, brown and shining: straight up out of the dome, and over in one long arm, down the length of the row.
    const slow = '\n#define SLOW(p) (texture2D(smog,(p)*.31,2.4).b*1.7+texture2D(smog,(p)*.83,2.4).g*.9-1.3)\n';
    const wet = 'c=mix(vec3(.2,.1,.04),vec3(.5,.29,.13),clamp(.5+lit,0.,1.))+vec3(.95,.78,.5)*smoothstep(.42,.75,lit)*.7;';
    const jet = sheet(k.pin(.351, .285, 1.7), 330, 560, [0, 268, 0], clock, false, `${slow}
      float go=min(1.,push*3.), n=SLOW(vec2(st.x*1.3,st.y*1.5-push*7.)), m=SLOW(vec2(st.x*3.1+4.,st.y*3.-push*11.)), wide=.24+.1*n+.04*m+.5*pow(st.y,4.)*go, up=go*(1.-pow(max(0.,push-.5)*2.,2.));
      float lit=n*1.2+m*.3-q.x*1.4-.05; ${wet} a=(1.-smoothstep(wide-.03,wide,abs(q.x)))*(1.-smoothstep(up-.03,up,st.y+.12*n+.35*q.x*q.x))*step(.001,push);`);
    const arm = sheet(k.pin(.665, .37, 1.45), 1290, 800, [0, 0, 0], clock, false, `${slow}
      float x=st.x, arc=.8+1.*x-1.8*x*x, n=SLOW(vec2(x*3.2-push*3.4,st.y*2.6+2.)), m=SLOW(vec2(x*8.-push*6.,st.y*5.5)), run=push*1.55, d=st.y-arc+.035*n;
      float drip=.07+.26*max(0.,SLOW(vec2(x*6.3-push*1.2,.4+push*.4)))*smoothstep(.1,.5,x), top=.075+.07*n+.012*m, here=(1.-smoothstep(run-.05,run-.02,x+.1*n))*smoothstep(run-.85,run-.62,x+.2*m);
      float lit=d/top*.55+n*.9+m*.35; ${wet} a=smoothstep(0.,.012,top-d)*smoothstep(0.,.012,d+drip+.03*m)*here*step(.001,push);`);
    const pool = k.part(k.pin(.7, .742, 1.3)) as Group; for (let i = -4; i <= 4; i++) egg(pool, i%2 ? GRAVY : GRAVY_LIT, i*112, 4, (i%3)*20, 92, 12+r()*8, 40); pool.visible = false;
    const puffed = sheet(k.pin(.37, .26, 2.1), 900, 620, [0, 0, 0], clock, false, 'float n=puff(st*2.2-vec2(0.,push*.4)), d=length(q*vec2(1.,1.1)); a=.42*sin(min(1.,push)*3.1416)*(1.-smoothstep(.3,.95,d+n*.5)); c=mix(vec3(.3,.19,.1),vec3(.86,.62,.36),.5+n);');

    const ease = (t: number): number => t*t*(3-2*t);
    let shake = 0;
    const pose = (t: number): void => {
      // Up a hand's width for each card; at the eighth it goes, and the whole engine sits down after it.
      const lift = Math.min(1, t*2), go = Math.max(0, (t-.5)*2), back = ease(Math.max(0, (go-.66)/.34));
      shake = go>0 && go<1 ? 0 : lift<1 ? lift : 0;
      const high = go<=0 ? lift*40 : go<.66 ? 40+620*Math.sin(go/.66*Math.PI*.5) : 660*(1-back);
      lid.position.y = mid+R+62+high; lid.rotation.z = go>0 ? go*(1-back)*5 : lift*.12;
      eng.position.y = go>0 && go<.5 ? 22*Math.sin(go*2*Math.PI) : 0; eng.rotation.z = go>0 && go<.6 ? .035*Math.sin(go/.6*Math.PI*3)*(1-go) : 0;
      count.forEach((g, i) => { g.visible = go<=0 && t*16>i+.5; });
      push(jet, Math.min(1, go*1.7)); push(arm, Math.min(1, Math.max(0, go-.14)/.74));
      const lies = Math.min(1, Math.max(0, (go-.55)/.2))*(1-Math.max(0, (go-.86)/.14)); pool.visible = lies>0; pool.scale.set(1, Math.max(.01, lies), 1);
      push(puffed, go); push(hiss, .35+lift*1.1*(go>.3 ? 1-back : 1));
    };
    pose(0);
    return { play: { lid: pose }, idle(time) { clock.value = time; if (time>0 && shake>0) lid.rotation.x = .05*shake*Math.sin(time*21)*Math.sin(time*3.1); else lid.rotation.x = 0; push(smoke, 1); } };
  },
};
export default set;
