// The only gate. The wall goes up out of the picture on both sides of it, its iron is down, and there is a mile of dark
// beyond it with the war's light at the end. The wagon stands in the arch, since whoever wants to leave has to pay it.
// She rides the toll bar, which somebody has already driven through.

import * as T from 'three';
import { box, cord, egg, loft, mesh, plate, ring, rod, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import { chain, glow, letters } from '../citykit.ts';
import type { SpotSet } from '../spot.ts';

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [-330, -10], without: ['future:walking-nave', 'future:void-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), drop = top-walk, U = .69, fire = new T.MeshBasicMaterial({ color: 0xffb454 });

    // ---- the gatehouse: one wall with an arch in it as high as a church, ribs round the arch, a tower at either side ----
    const gate = k.pin(U, .668, -.5), WIDE = 500, RISE = 452;
    const arch = (w: number, up: number, n = 16): XY[] => Array.from({ length: n+1 }, (_, i): XY => { const a = i/n*Math.PI; return [-w*Math.cos(a), up+w*.62*Math.sin(a)]; });
    const face = new T.Shape(([[-700, -60], [-700, 900], [1800, 900], [1800, -60]] as const).map((p) => new T.Vector2(...p))); face.holes.push(new T.Path([[WIDE, -60] as XY, ...arch(WIDE, RISE-WIDE*.4).reverse(), [-WIDE, -60] as XY].map((p) => new T.Vector2(...p))));
    mesh(gate, P.shadow, new T.ExtrudeGeometry(face, { depth: 60, bevelEnabled: false }), 0, 0, -70);
    for (const [w, d, dye] of [[WIDE+6, 24, P.stone], [WIDE+44, 38, P.slate]] as const) { const line = arch(w, RISE-WIDE*.4, 22); for (let i = 1; i<line.length; i++) { const [a, b] = [line[i-1]!, line[i]!], m = box(gate, i%5 === 2 ? P.steps : dye, (a[0]+b[0])/2, (a[1]+b[1])/2, d-30, Math.hypot(b[0]-a[0], b[1]-a[1])-3, 34, 40); m.rotation.z = Math.atan2(b[1]-a[1], b[0]-a[0]); } for (const s of [-1, 1]) for (let i = 0; i<5; i++) box(gate, i%2 ? dye : P.shadow, s*w, -30+i*46, d-30, 34, 43, 40); }
    for (let i = 0; i<54; i++) { const a = -690+r()*1660, b = -40+r()*860; if (Math.abs(a)<WIDE+80 && b<RISE+190) continue; box(gate, i%2 ? P.stone : P.dusk, a, b, -6, 52+r()*40, 30, 8); }
    // The dark on the other side, and a little of the war at the end of it.
    box(gate, 0x14161d, 0, 200, -330, 1240, 1000, 10);
    const beyond = glow(gate, 1120, 660, [-300, 170, -322], '1.,.42,.24', 'float n=texture2D(smog,q*.3+.2).r; s=.62*pow(max(0.,1.-length(vec2(q.x*.9,(q.y+.3)*.95))),1.1)*(.3+1.3*n);');
    // The iron, down, with its teeth in the road; one bar bent by somebody who very nearly left.
    const iron = k.part(gate, 0, 0, -96);
    for (let i = 0; i<17; i++) { const a = -480+i*60, bent = i === 2; if (bent) cord(iron, P.deep, [[a, 700, 0], [a, 250, 0], [a-26, 150, 20], [a-20, 90, 24], [a, 20, 0], [a, -20, 0]], 9); else rod(iron, P.shadow, [a, -14, 0], [a, 720, 0], 9, 9, 6); mesh(iron, P.shadow, new T.ConeGeometry(12, 34, 5).rotateX(Math.PI), a, -28, 0); }
    for (let i = 0; i<9; i++) box(iron, P.shadow, 0, 30+i*76, 6, 1000, 12, 12); for (let i = 0; i<17; i += 2) for (let j = 0; j<9; j += 2) egg(iron, P.nickel, -480+i*60, 30+j*76, 14, 9, 9, 6);

    // ---- the tower she sees whole, its slits, its torch; the other one is behind the wagon ----
    const towers = k.pin(U, .69, .6), tower = new T.Group(), right = new T.Group(); tower.position.x = -662; right.position.x = 782; towers.add(tower, right); // they keep to the arch, however wide the picture
    loft(tower, P.shadow, [[-60, 156, 140], [30, 150, 132], [84, 128, 112], [900, 122, 106]]); for (const h of [330, 610]) loft(tower, P.stone, [[h, 126, 110], [h+8, 138, 122], [h+24, 138, 122], [h+32, 126, 110]]);
    for (let i = 0; i<34; i++) { const q = -1.5+r()*3, h = 100+r()*560, m = box(tower, i%2 ? P.stone : P.slate, Math.sin(q)*124, h, Math.cos(q)*108, 42+r()*18, 24, 6); m.rotation.y = q; }
    for (const [q, h] of [[-.5, 210], [.6, 430], [-.4, 520]] as const) { const m = box(tower, P.deep, Math.sin(q)*127, h, Math.cos(q)*111, 13, 74, 6); m.rotation.y = q; }
    // What it says over the way in, in stone; and who it says it to.
    box(tower, P.steps, 0, 292, 116, 190, 48, 14); letters(tower, P.deep, 'ALL PAY', 0, 292, 125, 25, 5.6);
    loft(right, P.shadow, [[-60, 156, 140], [30, 150, 132], [84, 128, 112], [900, 122, 106]]); for (const h of [330, 610]) loft(right, P.stone, [[h, 126, 110], [h+8, 138, 122], [h+24, 138, 122], [h+32, 126, 110]]);
    const flames: { readonly f: T.Group; readonly g: { on: number } }[] = [];
    for (const [t, a] of [[tower, 34], [right, -64]] as const) { rod(t, P.iron, [a, 126, 116], [a-6, 206, 150], 8, 7, 6); ring(t, P.iron, a-6, 212, 151, 16, 4, true); loft(t, P.iron, [[196, 8, 8], [214, 19, 19], [222, 19, 19]]); t.children[t.children.length-1]!.position.set(a-6, 0, 151); const f = k.part(t, a-6, 222, 151); for (const [d, h, w] of [[0, 62, 15], [-9, 38, 10], [10, 44, 10]] as const) mesh(f, fire, new T.ConeGeometry(w, h, 6), d, h/2-3, d); flames.push({ f, g: glow(t, 560, 560, [a-6, 246, 160], '1.,.46,.14', 's=.52*pow(max(0.,1.-length(q)),2.3);') }); }
    for (const [a, l] of [[-470, 250], [470, 210]] as const) chain(gate, P.iron, [a, RISE+300, 40], [a*.97, RISE+300-l, 44], 17);

    // ---- under her: the toll bar, its weight at one end, and the other end where the last one through it left it ----
    const bend = .262, end = .432, stripe = (u: number): number => Math.floor((u+1)/.0262)%2 ? 0xa92a24 : P.wax, R = 13;
    const h = (u: number): number => { if (u<=bend) return top; const t = (u-bend)/(end-bend); return walk+3+(drop-3)*(1-t)*(1+.34*t); };
    for (let u = -.02; u<end-.001; u += .0131) { const v = Math.min(end, u+.0131), a = x(u), b = x(v), q = h(u), s = h(v), t = Math.atan2(s-q, b-a), w = Math.hypot(b-a, s-q); box(deck, stripe(u), (a+b)/2, (q+s)/2-R, -8, w+1.4, R*2, 26, 0, t); box(deck, P.edge, (a+b)/2, (q+s)/2-1, 1, w+1.4, 2, 9, 0, t); }
    box(deck, P.iron, x(.018), top-34, -16, 118, 84, 60); for (const s of [-1, 1]) for (const q of [-1, 1]) egg(deck, P.nickel, x(.018)+s*46, top-34+q*30, 15, 5, 5, 4); letters(deck, P.pewter, '500', x(.018), top-36, 15, 32, 6); // its weight, and how much
    for (const u of [.092, .246]) { box(deck, P.slate, x(u), (walk+top)/2-14, -22, 30, drop-26, 30); box(deck, P.iron, x(u), top-2*R-3, -10, 44, 8, 40); box(deck, P.stone, x(u), walk+8, -20, 62, 16, 44); }
    ring(deck, P.nickel, x(.092), top-R, 7, 9, 3); for (let i = 0; i<5; i++) box(deck, i%2 ? P.scar : P.linen, x(.33+r()*.09), walk+4+r()*4, 8+r()*8, 14+r()*22, 5, 6, 0, (r()-.5)*.8);
    k.ground(-.06, 1.06, floor, P.shadow, P.pewter);
    for (let u = -.05; u<1.05; u += .034) box(deck, r()<.35 ? P.slate : P.deep, x(u+.016), walk-24, 5, x(.032)-x(0), 26, 2);
    for (const p of k.perches) { const e = y(p.y)-walk, c = x(p.x); box(deck, P.stone, c, walk+e/2-2, -12, 384, e-2, 16); box(deck, P.slate, c, y(p.y)-5, -8, 402, 10, 20); }

    // ---- the booth: shut, with a lamp in it, and the queue it had ----
    const booth = k.pin(.268, .672, 1.2); box(booth, P.tomb, 0, 108, 0, 138, 216, 110); box(booth, P.hide, 0, 34, 57, 130, 60, 4); for (let i = 0; i<5; i++) box(booth, P.bark, -52+i*26, 34, 60, 3, 58, 3); plate(booth, P.shadow, [[-92, 214], [92, 214], [66, 262], [0, 286], [-66, 262]], -66, 132, 0);
    mesh(booth, new T.MeshBasicMaterial({ color: 0x8a5a26 }), new T.PlaneGeometry(92, 78), 0, 138, 57); for (let i = 0; i<6; i++) rod(booth, P.deep, [-40+i*16, 98, 60], [-40+i*16, 180, 60], 2.6, 2.6, 4); box(booth, P.scrap, 0, 92, 68, 112, 7, 30); loft(booth, P.deep, [[98, 24, 10], [128, 20, 9], [140, 9, 8], [156, 12, 10], [168, 5, 5]]); booth.children[booth.children.length-1]!.position.z = 54;
    box(booth, P.linen, 0, 201, 60, 96, 20, 3); letters(booth, P.scar, 'NEXT', 0, 201, 63, 14, 3);
    // Whoever waits for his turn at it: the rest of the Levy, from the booth to the wagon's gate, one behind the other.
    const queue: T.Group[] = [];
    for (let i = 0; i<11; i++) {
      const m = k.part(k.pin(.318+i*.041+r()*.009, .672-.003*(i%3), .92-.04*(i%2)), 0, 0, -26-9*(i%3)), h = 128+r()*20, coat = i%3 ? P.fern : P.hide;
      loft(m, coat, [[0, 25, 17], [h*.3, 20, 15], [h*.62, 24, 16], [h*.8, 20, 13], [h*.86, 8, 7]], .9); egg(m, P.clay, -3, h*.95, 3, 9.5, 12, 10);
      loft(m, P.shadow, [[h*.98, 14.5, 13.5], [h*1.02, 13, 12], [h*1.08, 6, 6]]);
      rod(m, P.bark, [14, h*.34, 12], [20, h*1.16, 4], 2.6, 2, 5); queue.push(m);
    }
    const left = k.pin(.036, .674, 1.1); for (const [a, b, w, e] of [[-20, 0, 66, 44], [52, 0, 54, 60], [-14, 44, 50, 34], [104, 0, 40, 30]] as const) { box(left, a>40 ? P.bark : P.hide, a, b+e/2, 0, w, e, 30, 0, (r()-.5)*.08); for (const s of [-1, 1]) box(left, P.stain, a+s*w*.3, b+e/2, 16, 5, e, 3); cord(left, P.stain, [[a-8, b+e, 6], [a-6, b+e+9, 6], [a+6, b+e+9, 6], [a+8, b+e, 6]], 1.8); } // the luggage of those who could not
    return { idle(time) {
      flames.forEach(({ f, g }, i) => { const s = time === 0 ? 0 : Math.sin(time*11+i*2)*.5+Math.sin(time*7.3+i)*.5; f.scale.set(1-.08*s, 1+.16*s, 1); f.rotation.z = .07*s; g.on = 1+.12*s; });
      queue.forEach((m, i) => { m.rotation.z = time === 0 ? 0 : .018*Math.sin(time*(.7+i%4*.13)+i*2.1); });
      beyond.on = time === 0 ? 1 : 1+.14*Math.sin(time*1.9)*Math.sin(time*.7);
    } };
  },
};
export default set;
