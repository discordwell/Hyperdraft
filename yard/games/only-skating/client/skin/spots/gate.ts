// The only gate. The wall goes up out of the picture on both sides of it, its iron is down, and there is a mile of dark
// beyond it with the war's light at the end. The wagon stands in the arch, since whoever wants to leave has to pay it.
// She rides the gate's old oak bar, out of its hooks since the iron came, laid over two of the pay chests; one end has gone.

import * as T from 'three';
import { box, cord, egg, loft, mesh, plate, ring, rod, type Paint, type XY } from '../materials.ts';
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
    // Whoever stands up on the wagon stands before a light, or the night has him: with men before it that is a basket of
    // fire beside it and what it throws up the wall, and where it stands alone what burns down the road, through the iron. What
    // the basket gives is drawn after the pool of light behind the foes (world.ts `footlights`), which covers any fire behind it.
    const basket = k.pin(.975, .69, 2.4), burns = k.part(basket, 0, 118, 0);
    for (const [a, c] of [[-34, 18], [34, 18], [0, -34]] as const) rod(basket, P.iron, [a, 0, c], [a*.5, 96, c*.5], 4, 4, 5);
    loft(basket, P.deep, [[74, 15, 15], [82, 24, 24], [112, 30, 30], [114, 24, 24]]); for (const h of [84, 112]) ring(basket, P.iron, 0, h, 0, h === 84 ? 25 : 31, 4, true); for (let i = 0; i<7; i++) { const q = -1.5+i*.5; rod(basket, P.iron, [Math.sin(q)*25, 80, Math.cos(q)*25], [Math.sin(q)*33, 126, Math.cos(q)*33], 3, 3, 4); }
    for (const [d, h, w] of [[0, 108, 19], [-14, 54, 13], [15, 66, 13]] as const) mesh(burns, fire, new T.ConeGeometry(w, h, 6), d, h/2-8, d*.6);
    const halo = glow(basket, 620, 620, [0, 150, 30], '1.,.46,.14', 's=.5*pow(max(0.,1.-length(q)),2.2);');
    flames.push({ f: burns, g: halo });
    const thrown = glow(k.pin(.895, .69, 2.4), 880, 800, [0, 350, 0], '1.,.44,.15', 'float n=texture2D(smog,q*.22+.4).r; s=.36*pow(max(0.,1.-length(vec2(q.x,q.y*.92))),1.35)*(.62+.6*n);');
    for (const light of [halo, thrown]) light.mesh.renderOrder = 5;
    const down = glow(k.pin(.73, .69, -2.3), 1020, 900, [0, 400, 0], '1.,.45,.2', 'float n=texture2D(smog,q*.26+.7).r; s=.85*pow(max(0.,1.-length(vec2(q.x,q.y*.95))),1.3)*(.55+.8*n);');
    for (const [a, l] of [[-470, 250], [470, 210]] as const) chain(gate, P.iron, [a, RISE+300, 40], [a*.97, RISE+300-l, 44], 17);

    // ---- under her: the bar that held the gate, oak bound with iron, and the end of it the last one through left on the road ----
    const bend = .262, end = .432, R = 17;
    const h = (u: number): number => { if (u<=bend) return top; const t = (u-bend)/(end-bend); return walk+3+(drop-3)*(1-t)*(1+.34*t); };
    const lie = (from: number, to: number, dye: Paint, off: number, tall: number, z: number, deep: number): void => { const a = x(from), b = x(to), q = h(from), e = h(to), t = Math.atan2(e-q, b-a); box(deck, dye, (a+b)/2, (q+e)/2-off, z, Math.hypot(b-a, e-q)+1.4, tall, deep, 0, t); };
    for (let u = -.04, i = 0; u<end-.001; u += .0265, i++) { const v = Math.min(end, u+.0265); lie(u, v, i%3 ? P.bark : P.hide, R, R*2, -8, 30); lie(u, v, P.wood, 1.5, 3, 2, 12); lie(u, v, P.stain, R*.8, 2, 8, 2); lie(u, v, P.stain, R*1.4, 1.6, 8, 2); }
    for (const u of [.004, .062, .124, .19, .252, .318, .374]) { lie(u, u+.0125, P.iron, R, R*2+5, -8, 35); const q = h(u+.006); for (const e of [-1, 1]) egg(deck, P.nickel, x(u+.00625), q-R+e*9, 11, 4, 4, 3); }
    // Split where it broke, and the pin it turned on.
    for (let i = 0; i<5; i++) plate(deck, i%2 ? P.wood : P.gum, [[x(end)-14, walk+4+i*4], [x(end)+14+r()*26, walk+5+i*3+r()*5], [x(end)-14, walk+9+i*4]], 2+i, 3, 0); ring(deck, P.nickel, x(.092), top-R, 9, 11, 3.4);
    // The chests it lies on: banded, locked, and a number on each.
    for (const [u, w, n] of [[.092, 104, '317'], [.236, 118, '500']] as const) { const c = x(u), t = top-2*R-3-walk; box(deck, P.tomb, c, walk+t/2, -26, w, t, 44); box(deck, P.shadow, c, walk+t*.66, -3, w+2, 4, 4); for (const e of [-1, 1]) box(deck, P.iron, c+e*w*.34, walk+t/2, -3.4, 10, t, 3); box(deck, P.iron, c, walk+5, -3, w+3, 10, 4); box(deck, P.brass, c, walk+t*.6, 0, 17, 21, 4); box(deck, P.deep, c, walk+t*.57, 2.4, 4, 9, 2); letters(deck, P.pewter, n, c, walk+t*.27, 1, 20, 4); }
    k.ground(-.06, 1.06, floor, P.shadow, P.pewter);
    for (let u = -.05; u<1.05; u += .034) box(deck, r()<.35 ? P.slate : P.deep, x(u+.016), walk-24, 5, x(.032)-x(0), 26, 2);
    for (const p of k.perches) { const e = y(p.y)-walk, c = x(p.x); box(deck, P.stone, c, walk+e/2-2, -12, 384, e-2, 16); box(deck, P.slate, c, y(p.y)-5, -8, 402, 10, 20); }

    // ---- what everybody has paid so far: a chest nobody could lift, too full to shut, and the lamp to count it by ----
    const chest = k.pin(.285, .682, 1.2), band = (g: T.Object3D, up: number, tall: number): void => { for (const a of [-96, -34, 34, 96]) { box(g, P.iron, a, up+tall/2, 63, 13, tall, 5); for (let i = 0; i<3; i++) egg(g, P.nickel, a, up+tall*(.2+i*.3), 67, 3.4, 3.4, 3); } };
    box(chest, P.tomb, 0, 62, 0, 236, 124, 120); for (let i = 1; i<4; i++) box(chest, P.shadow, 0, i*31, 61, 236, 3, 2); band(chest, 0, 124); box(chest, P.iron, 0, 121, 2, 244, 9, 126); box(chest, P.brass, 0, 92, 66, 34, 42, 6); box(chest, P.deep, 0, 86, 70, 7, 17, 3);
    const lid = new T.Group(); chest.add(lid); lid.position.set(0, 124, -58); lid.rotation.x = -.42; loft(lid, P.tomb, [[0, 118, 14], [70, 118, 26], [104, 116, 16], [112, 112, 5]], .4, 0, 0, 10); for (const a of [-96, -34, 34, 96]) box(lid, P.iron, a, 52, 20, 13, 102, 12);
    for (let i = 0; i<86; i++) { const a = -104+r()*208, up = 44*(1-(a/112)**2)*r()**.5, m = rod(chest, i%4 ? P.brass : P.pewter, [a, 122+up, -30+r()*76], [a+2, 125+up, -30+r()*76+2], 9, 9, 9); m.quaternion.setFromEuler(new T.Euler(r()*1.6-.2, r(), (r()-.5)*1.1)); }
    for (const [a, z] of [[-132, 58], [-146, 70], [128, 66]] as const) rod(chest, P.brass, [a, 1, z], [a, 5, z+1], 9, 9, 9);
    // Rings, a watch, somebody's good boots: when the coins ran out.
    for (const a of [-52, 64]) cord(chest, P.brass, [[a, 142, 50], [a+6, 128, 66], [a+14, 100, 69], [a+22, 126, 67], [a+30, 138, 52]], 1.8); mesh(chest, P.brass, new T.TorusGeometry(9, 2, 5, 12), 78, 96, 70);
    for (const s of [0, 1]) { loft(chest, P.hide, [[150, 13, 11, -18+s*30, 18], [196, 12, 10, -20+s*30, 14], [199, 14, 12, -20+s*30, 14]], 1, 0, 0, 8); box(chest, P.hide, -9+s*30, 153, 26, 34, 13, 20); }
    rod(chest, P.bark, [142, 0, -20], [136, 330, -20], 6, 5, 7); rod(chest, P.iron, [136, 318, -20], [84, 326, -10], 4, 4, 6); box(chest, P.iron, 84, 306, -10, 34, 6, 30); mesh(chest, fire, new T.CylinderGeometry(12, 12, 34, 8), 84, 284, -10); for (const a of [-13, 13]) box(chest, P.iron, 84+a, 284, 3, 3, 38, 3); box(chest, P.iron, 84, 264, -10, 34, 5, 30); glow(chest, 620, 560, [70, 250, 70], '1.,.62,.22', 's=.42*pow(max(0.,1.-length(q)),2.1);');
    // Whoever waits for his turn at it: the rest of the Levy, from the chest to the wagon's gate, one behind the other.
    const queue: T.Group[] = [];
    for (let i = 0; i<11; i++) {
      const m = k.part(k.pin(.352+i*.038+r()*.009, .672-.003*(i%3), .92-.04*(i%2)), 0, 0, -26-9*(i%3)), h = 128+r()*20, coat = i%3 ? P.fern : P.hide;
      loft(m, coat, [[0, 25, 17], [h*.3, 20, 15], [h*.62, 24, 16], [h*.8, 20, 13], [h*.86, 8, 7]], .9); egg(m, P.clay, -3, h*.95, 3, 9.5, 12, 10);
      loft(m, P.shadow, [[h*.98, 14.5, 13.5], [h*1.02, 13, 12], [h*1.08, 6, 6]]);
      rod(m, P.bark, [14, h*.34, 12], [20, h*1.16, 4], 2.6, 2, 5); queue.push(m);
    }
    const left = k.pin(.036, .674, 1.1); for (const [a, b, w, e] of [[-20, 0, 66, 44], [52, 0, 54, 60], [-14, 44, 50, 34], [104, 0, 40, 30]] as const) { box(left, a>40 ? P.bark : P.hide, a, b+e/2, 0, w, e, 30, 0, (r()-.5)*.08); for (const s of [-1, 1]) box(left, P.stain, a+s*w*.3, b+e/2, 16, 5, e, 3); cord(left, P.stain, [[a-8, b+e, 6], [a-6, b+e+9, 6], [a+6, b+e+9, 6], [a+8, b+e, 6]], 1.8); } // the luggage of those who could not
    return { idle(time) {
      flames.forEach(({ f, g }, i) => { const s = time === 0 ? 0 : Math.sin(time*11+i*2)*.5+Math.sin(time*7.3+i)*.5; f.scale.set(1-.08*s, 1+.16*s, 1); f.rotation.z = .07*s; g.on = 1+.12*s; });
      queue.forEach((m, i) => { m.rotation.z = time === 0 ? 0 : .018*Math.sin(time*(.7+i%4*.13)+i*2.1); });
      beyond.on = time === 0 ? 1 : 1+.14*Math.sin(time*1.9)*Math.sin(time*.7);
      down.on = beyond.on; thrown.on = time === 0 ? 1 : 1+.06*Math.sin(time*7.3+4)+.05*Math.sin(time*3.1);
    } };
  },
};
export default set;
