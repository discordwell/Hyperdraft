// The Stairs of Old: twelve steps and a rail that every skater has seen a picture of. The lord has them under glass, and the
// low wall that ran down beside them with every name still in it. She rides the wall.

import * as T from 'three';
import { vault } from '../deeps.ts';
import { box, cord, egg, loft, mesh, plate, rod, type Pt, type XY } from '../materials.ts';
import { across, flat, footAt, letters, mixed, plain, ropes, round, shine, written } from '../museum.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';

/** Who has been here, and what each of them says he did; and a place nobody has cut yet. */
const NAMES = [['WHEELS', '900'], ['KIT', '212'], ['VELVET', '720'], ['OLD NED', '97'], ['BO', '305'], ['MARGE', '640'], ['DUTCH', '411'], null, ['NIBS', '3'], ['PAPA', '150'], ['ELLA B', '512']] as const;

const set: SpotSet = {
  ground: 'street',
  skyline: { far: vault },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), clock = { value: 0 }, street = k.back(0);

    // ---- the hall's floor, black and polished ----
    k.ground(-.06, 1.06, floor, P.dusk, P.steel);
    for (let u = -.02; u<1.05; u += .12) box(deck, P.deep, x(u), walk-62, -7, 3, 108, 8);

    // ---- the low wall: flat along the top of the steps, then down with them ----
    const brow = .262, toe = .436, fall = (t: number): number => walk+34+(top-walk-34)*(1-t);
    const pts: XY[] = [[x(-.06), walk], [x(-.06), top-12], [x(brow), top-12], [x(toe)-4, fall(1)-10], [x(toe)-4, walk]];
    plate(deck, 0x9a9c98, pts, -40, 40, 0); const slant = Math.atan2(fall(1)-top, x(toe)-x(brow)), long = Math.hypot(x(toe)-x(brow), top-fall(1));
    box(deck, plain(0xcdd3d6), (x(-.06)+x(brow))/2, top-7, -20, x(brow)-x(-.06)+4, 14, 50); box(deck, plain(0xb4bdc3), (x(brow)+x(toe))/2, (top+fall(1))/2-7, -20, long+6, 14, 50, 0, slant); box(deck, P.scrap, (x(-.06)+x(brow))/2-10, top-2, 5, x(brow)-x(-.06), 4, 3);
    box(deck, P.shadow, (x(brow)+x(toe))/2, (top+fall(1))/2-3, 5.4, long*.8, 5, 2, 0, slant);
    // Every name on it, and a number after each.
    const W = x(brow)-x(-.055)+80, H = top-walk-20, rows = 4;
    written(deck, W, H, [x(-.055)+W/2, walk+H/2+2, 3], (c) => {
      for (let i = 0; i<130; i++) { c.globalAlpha = .1+r()*.3; c.strokeStyle = r()<.5 ? '#1f2328' : '#d6d9d6'; c.lineWidth = .8+r()*1.4; const a = r()*W, b = r()*H; c.beginPath(); c.moveTo(a, b); c.lineTo(a+(r()-.4)*70, b+(r()-.5)*24); c.stroke(); }
      NAMES.forEach((name, i) => { if (!name) return; const [who, n] = name, a = 176+(i%4)*128+(r()-.5)*10, b = 18+Math.floor(i/4)*H/rows*1.22+(r()-.5)*7, s = 24+r()*5; c.save(); c.translate(a, b); c.rotate((r()-.5)*.14); c.globalAlpha = .92; letters(c, `${who}  ${n}`, 1.4, 1.4, s, 120, '#e4e6e2'); letters(c, `${who}  ${n}`, 0, 0, s, 120, '#22272d'); c.restore(); });
    });
    const hers = k.part(deck, x(.243), walk+24, 4.4); written(hers, 150, 44, [0, 0, 0], (c) => { c.globalAlpha = 1; letters(c, 'SCUFF', 76.6, 23.6, 36, 110, '#eef4ee'); letters(c, 'SCUFF', 75, 22, 36, 110, '#15403a'); });
    const chisel = k.part(deck, x(.243)+66, walk+34, 9); rod(chisel, P.steel, [0, 0, 0], [30, 42, 0], 4.5); rod(chisel, P.wood, [30, 42, 0], [48, 68, 0], 8, 9); chisel.visible = false;

    // ---- the twelve steps, straight up, and the rail down the middle of them ----
    const z = .95, at = k.pin(.424, footAt(floor, z), z), g = new T.Group(); at.add(g); g.rotation.y = -.34;
    box(g, P.shadow, 0, 10, -110, 400, 20, 440); box(g, P.brass, 0, 20, -110, 404, 4, 444);
    const N = 12, up = 27.5, back = 26, wide = 248;
    for (let i = 0; i<N; i++) {
      const b = 22+i*up, d = 80-i*back;
      box(g, plain(mixed(0x8b949b, 0x5d666f, i/N)), 0, b+up/2, d-14, wide, up, 28); box(g, plain(mixed(0xf0f4f5, 0xb5bfc6, i/N)), 0, b+up-2.5, d-12, wide+4, 5, 32);
      for (let j = 0; j<2; j++) if (r()<.6) box(g, plain(0x39414a), (r()-.5)*wide*.8, b+up-3-r()*3, d+4, 12+r()*30, 5, 2, 0, r()*.3);
    }
    const rise = N*up, run = N*back, tilt = Math.atan2(run, rise);
    for (const s of [-1, 1]) { const b = box(g, plain(s<0 ? 0xa3adb4 : 0x6b757e), s*(wide/2+17), 30+rise/2+12, 80-run/2, 30, Math.hypot(rise, run)+20, 46); b.rotation.x = -tilt; const c = box(g, plain(0xdfe5e8), s*(wide/2+17), 30+rise/2+34, 80-run/2+14, 34, Math.hypot(rise, run)+24, 5); c.rotation.x = -tilt; }
    box(g, plain(0xaab4bb), 0, 22+rise-3, 80-run-44, wide+64, 6, 74); for (const s of [-1, 1]) box(g, P.iron, s*(wide/2-6), 22+rise+64, 80-run-60, 16, 128, 16);
    const rail: Pt[] = [[0, 96, 118], [0, 92, 92], [0, 22+rise+62, 80-run], [0, 22+rise+62, 80-run-60]];
    cord(g, plain(0x3b4650), rail, 8, false); cord(g, plain(0xdbe8f2), rail.map(([a, b, c]): Pt => [a-3, b+4, c+4]), 3, false); for (const q of [0, .5, 1]) rod(g, plain(0x3b4650), [0, 24+rise*q, 84-run*q], [0, 92+rise*q, 84-run*q], 6);

    // ---- the glass it is under: edges of brass, and the light that slides on the panes ----
    const cw = 372, ch = 448, front = 128, rear = -330;
    for (const s of [-1, 1]) { box(g, P.brass, s*cw/2, ch/2+20, front, 7, ch, 7); box(g, P.bronze, s*cw/2, ch/2+20, rear, 6, ch, 6); box(g, P.brass, s*cw/2, ch+20, (front+rear)/2, 7, 7, front-rear); }
    box(g, P.brass, 0, ch+20, front, cw+7, 8, 8); box(g, P.bronze, 0, ch+20, rear, cw+7, 7, 7);
    shine(g, cw, ch, [0, ch/2+20, front+2], [.8, .92, 1], 's=.055+.17*smoothstep(.055,0.,abs(st.x*.6+st.y-1.18))+.1*smoothstep(.025,0.,abs(st.x*.6+st.y-1.03))+.12*smoothstep(.045,0.,abs(st.x*.6+st.y-.42));', clock);
    ropes(at, [[-250, -14, 170], [-88, -18, 206], [84, -18, 206], [246, -14, 170]], 88, P.lip, 24);

    // ---- everybody who came to take it again: lamps on legs, a box camera under its cloth ----
    ([[.292, 1.7, 366, 1, .34], [.512, 1.5, 330, -1, .3]] as const).forEach(([u, d, h, s, a]) => {
      const p = k.pin(u, footAt(floor, d), d); for (const q of [-1, 0, 1]) rod(p, P.iron, [q*44, 0, q ? 10 : 40], [0, 96, 0], 3.6); rod(p, P.iron, [0, 90, 0], [0, h, 0], 3.4);
      const head = new T.Group(); p.add(head); head.position.set(0, h, 0); head.rotation.set(-.2, s*.5, -s*a); rod(head, P.shadow, [-s*46, 0, 0], [s*10, 0, 0], 15, 19); mesh(head, plain(0xe6eef4), new T.CircleGeometry(66, 14), s*22, 0, -4); plate(head, P.shadow, round(s*22, 0, 72, 8), -14, 6, 0); for (let i = 0; i<8; i++) { const t = i*Math.PI/4; rod(head, P.iron, [s*22, 0, -2], [s*22+66*Math.sin(t), 66*Math.cos(t), 0], 1.3); } egg(head, plain(0xffffff), s*14, 0, 10, 13, 13, 9);
    });
    const cam = k.pin(.535, footAt(floor, 2.35), 2.35); for (const q of [-1, 0, 1]) rod(cam, P.bark, [q*46, 0, q ? 0 : 30], [q*8, 116, 0], 4); box(cam, P.bark, -6, 140, 0, 60, 48, 40); rod(cam, P.brass, [-38, 142, 6], [-60, 143, 6], 14, 17); loft(cam, P.deep, [[60, 30, 20, 44], [110, 27, 24, 34], [156, 30, 28, 20], [176, 20, 20, 12]], .9, .08, 0, 8);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, P.shadow, c, walk+h/2-3, -16, 420, h-6, 28); box(deck, P.steel, c, y(p.y)-4, -14, 436, 8, 32); for (const s of [-1, 1]) box(deck, P.brass, c+s*150, walk+h*.44, 0, 40, 16, 3); }

    // ---- the pictures of it, along the wall behind, each of the same twelve steps ----
    const wall = k.back(-2.2), low = 500-1000*footAt(floor, -2.2); box(wall, P.shadow, 0, low+88, -8, 2800, 190, 10); box(wall, P.iron, 0, low+186, 0, 2800, 8, 20);
    for (let i = 0; i<11; i++) { const c = across(.05+i*.096), w = 84+(i%3)*12; box(wall, P.pewter, c, low+108, 0, w, 100, 4, 0, (r()-.5)*.05); box(wall, P.deep, c, low+108, 3, w-14, 86, 2); for (let j = 0; j<5; j++) box(wall, P.pewter, c-w*.2+j*w*.1, low+132-j*13, 5, w*.12, 3, 1); cord(wall, P.pewter, [[c-w*.3, low+146, 6], [c+w*.3, low+84, 6]], 1.4, false); }

    // ---- the flash ----
    const flash = shine(k.back(.4), 1500, 1160, [across(.42), 110, 0], [.82, .92, 1], 's=.3*pow(max(0.,1.-length(q)),1.4);', clock), pools = shine(street, 2600, 300, [across(.42)*.7, -205, 180], [.7, .84, 1], 's=.3*pow(max(0.,1.-length(q)),1.6);', clock);
    flat(street, P.steel, floor, [[.34, 2.1], [.5, 2.1], [.5, 2.13], [.34, 2.13]], .8);
    const carve = (t: number) => { const e = Math.min(1, t/.8), q = e*e*(3-2*e); hers.position.y = walk+24+34*q; hers.position.x = x(.243)+(t>0 && t<1 ? 1.6*Math.sin(t*90) : 0); chisel.visible = t>0 && t<1; chisel.position.y = walk+30+34*q+8*Math.abs(Math.sin(t*40)); chisel.rotation.z = .1*Math.sin(t*40); };
    carve(0);
    return {
      play: { wall: carve },
      idle(time) { clock.value = time; const on = time>0 && time%6.1<.13 ? 2.5 : 1; flash.material.uniforms['push']!.value = on; pools.material.uniforms['push']!.value = on; },
    };
  },
};
export default set;
