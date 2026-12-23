// The Reading Room: the flood came, and the library stayed open. The shelves are wet to the roof and nothing on them has
// been moved, except by the water. One green lamp. She rides the trolley of what is waiting to be put back.

import * as T from 'three';
import { box, cord, mesh, plate, ring, rod } from '../materials.ts';
import { P } from '../palette.ts';
import { glow } from '../citykit.ts';
import type { Kit, SpotSet } from '../spot.ts';

type Group = ReturnType<Kit['pin']>;
const SPINES = [0x96503f, 0x567258, 0x7c6e50, 0x4d6886, 0xb0905a, 0x7d4c70, 0x958668, 0x466660], WET = [0x3d5a40, 0x4a6240, 0x37504a, 0x585a3c];

const set: SpotSet = {
  ground: 'none',
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), drop = top-walk;

    /** A run of books on a board, `from` to `to`, leaning where one is out; some swollen, some gone. */
    const shelf = (p: Group, from: number, to: number, b: number, z: number, h: number, thick: number, dyes: readonly number[], gaps = .12): void => {
      for (let a = from; a<to-thick; ) {
        if (r()<gaps) { a += thick*(1+r()*2); continue; }
        const w = thick*(.6+r()*.8), tall = h*(.68+r()*.3), t = r()<.16 ? -.14-r()*.14 : (r()-.5)*.03; if (a+w>to) break;
        box(p, dyes[Math.floor(r()*dyes.length)]!, a+w/2+tall*.5*Math.abs(t), b+tall/2, z+r()*6, w-1.4, tall, 40, 0, t); if (r()<.34) box(p, P.rubbed, a+w/2+tall*.5*Math.abs(t), b+tall*.72, z+22, w-1, 3, 5, 0, t);
        a += w+tall*Math.abs(t)*.9;
      }
    };

    // ---- the wall of them, down to the water and on under it ----
    const wall = k.pin(.402, .655, -.4), H = 92, rows = 6;
    box(wall, P.deep, 40, 270, -40, 760, 700, 20);
    for (let i = 0; i <= rows; i++) box(wall, i<2 ? P.moss : P.bark, 40, -10+i*H+(i === 3 ? -3 : 0), 0, 748, 9, 56, 0, i === 3 ? .012 : i === 1 ? -.01 : 0);
    for (const a of [-336, -90, 158, 412]) { box(wall, P.hide, a, 262, 8, 20, 590, 58); box(wall, P.scrap, a, 262, 38, 8, 590, 4); }
    for (let i = 0; i<rows; i++) for (const [a, b] of [[-324, -102], [-78, 146], [170, 400]] as const) shelf(wall, a, b, -4+i*H, 2, H-14, 25, i<1 ? WET : i<2 ? [...WET, ...SPINES] : SPINES, i<2 ? .2 : .08);
    plate(wall, P.bark, [[-360, 552], [440, 552], [424, 580], [220, 592], [40, 626], [-140, 592], [-344, 580]], -20, 60, 0); // its cornice
    for (let i = 0; i<9; i++) { const a = -310+i*82+r()*30, b = 90+r()*330; cord(wall, P.moss, [[a, b, 34], [a+5, b-40, 38], [a-3, b-74-r()*50, 36]], 4); }
    // The ladder, on its rail, and the pages that got away from it.
    for (const s of [-1, 1]) rod(wall, P.scrap, [258+s*26, -30, 118], [220+s*22, 520, 44], 5.4, 5, 5); for (let i = 0; i<11; i++) { const t = i/11; rod(wall, P.scrap, [232-t*38+26*(1-t), 0+t*510, 114-t*68], [284-t*38-4*(1-t), 0+t*510, 114-t*68], 3.4, 3.4, 4); } rod(wall, P.brass, [-330, 516, 42], [408, 516, 42], 4, 4, 5);

    // ---- the lamp, on a cabinet of cards nobody will need ----
    const desk = k.pin(.372, .668, 1.4); box(desk, P.hide, 0, 40, 0, 170, 112, 80); box(desk, P.scrap, 0, 99, 0, 184, 8, 92); for (let i = 0; i<4; i++) for (let j = 0; j<3; j++) { box(desk, P.bark, -60+i*40, 14+j*30, 41, 35, 25, 3); box(desk, P.rubbed, -60+i*40, 14+j*30, 44, 10, 5, 3); }
    { const g = new T.Group(); g.position.set(-62, 14, 58); g.rotation.x = .1; desk.add(g); box(g, P.bark, 0, 0, 0, 34, 24, 44); box(g, P.linen, 0, 6, 0, 29, 20, 40); } // one drawer left open
    for (const s of [-1, 1]) plate(desk, P.linen, [[0, 104], [s*46, 111], [s*56, 107], [s*54, 104], [0, 100]], 12, 34, 0);
    rod(desk, P.brass, [0, 103, -14], [0, 109, -14], 28, 24, 10); rod(desk, P.brass, [0, 108, -14], [0, 172, -14], 5, 4, 6); ring(desk, P.brass, 0, 176, -14, 9, 2.6);
    // Its shade: half a barrel of green glass, darkest along the top, and the light along its lower edge.
    const shade = k.part(desk, 0, 172, 6), glass = new T.MeshBasicMaterial({ vertexColors: true }), at: number[] = [], dye: number[] = [], idx: number[] = [];
    for (let i = 0; i<=7; i++) { const a = i/7*Math.PI*.56, h = 46*Math.cos(a), z = 46*Math.sin(a), l = i === 7 ? [.86, 1, .72] : [.05+.012*i, .2+.075*i, .1+.03*i]; for (const s of [-1, 1]) { at.push(s*(58+i*1.4), h, z); dye.push(...l); } if (i) idx.push(i*2-2, i*2, i*2-1, i*2-1, i*2, i*2+1); }
    const half = new T.BufferGeometry(); half.setAttribute('position', new T.Float32BufferAttribute(at, 3)); half.setAttribute('color', new T.Float32BufferAttribute(dye, 3)); half.setIndex(idx); shade.add(new T.Mesh(half, glass));
    for (const s of [-1, 1]) plate(desk, P.brass, [[s*56, 172], [s*56, 218], [s*62, 218], [s*66, 172]], -10, 58, 0); box(desk, P.brass, 0, 219, 4, 16, 6, 16);
    const light = glow(desk, 620, 560, [0, 124, 70], '.3,1.,.46', 'float d=length(q*vec2(1.,.94)); s=.4*pow(max(0.,1.-d),2.)+.26*smoothstep(.62,.1,abs(q.x)/(.35+.9*(1.-st.y)))*smoothstep(.62,.5,st.y)*smoothstep(0.,.5,st.y);');

    // ---- under her: the trolley, two decks of it, and the shelf somebody has leaned against the end ----
    const from = -.03, bend = .262, end = .432, mid = (x(from)+x(bend))/2, wide = x(bend)-x(from);
    box(deck, P.scrap, mid, top-6, -14, wide, 12, 60); box(deck, P.gum, mid, top-1, 4, wide-8, 2, 14); box(deck, P.bark, mid, walk+36, -18, wide-30, 9, 56); box(deck, P.iron, mid, top-15, 0, wide-10, 6, 4);
    for (const u of [from+.012, .112, bend-.012]) box(deck, P.hide, x(u), (top+walk)/2+6, 4, 16, drop-28, 12);
    shelf(deck as Group, x(from)+34, x(.105), walk+41, -14, drop-62, 34, [...SPINES, ...WET], .02); shelf(deck as Group, x(.12), x(bend)-44, walk+41, -14, drop-62, 34, [...SPINES, ...WET], .06);
    for (const u of [.008, .108, .236]) { ring(deck, P.iron, x(u), walk+18, 20, 14, 4); rod(deck, P.nickel, [x(u), walk+18, 16], [x(u), walk+18, 25], 5); }
    { const a = x(bend+.002), b = x(end), h = top-5, l = walk+3, w = Math.hypot(b-a, h-l), t = Math.atan2(l-h, b-a); box(deck, P.bark, (a+b)/2, (h+l)/2-5, -12, w, 10, 48, 0, t); box(deck, P.gum, (a+b)/2, (h+l)/2-.6, 6, w-6, 2, 12, 0, t); for (const [q, h2] of [[.24, 58], [.5, 34]] as const) for (let i = 0; i<h2/17; i++) box(deck, SPINES[(i+Math.round(q*8))%8]!, a+(b-a)*q+(r()-.5)*12, walk+8+i*17, -18, 74+r()*20, 15, 40, 0, (r()-.5)*.06); }
    k.ground(-.06, 1.06, floor, P.shadow, P.moss);
    for (let u = -.04; u<1.05; u += .064) box(deck, r()<.4 ? P.stone : P.deep, x(u+.03), walk-27, 5, x(.061)-x(0), 30, 2);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); for (let i = 0; i<3; i++) { const e = h/3, w = 316-i*16; box(deck, P.linen, c+i*5, walk+e*(i+.5), -13, w-16, e-7, 16); for (const s of [0, 1]) box(deck, SPINES[(i*2+1)%8]!, c+i*5, walk+e*(i+s)+(s ? -2 : 2), -10, w, 4, 22); box(deck, SPINES[(i*2+1)%8]!, c+i*5-w/2+4, walk+e*(i+.5), -10, 9, e-1, 22); } }
    // Those the water put down again.
    const lost = k.pin(.47, floor-.05, 1.6); for (let i = 0; i<9; i++) box(lost, [...SPINES, P.linen][i*2%9]!, -60+i*92+r()*40, r()*10, (r()-.5)*120, 44+r()*20, 10, 34, 0, (r()-.5)*.24);
    return { play: { lamp: (t) => {
      // It gutters twice, and is out.
      const on = t>=1 ? 0 : t<.18 ? 1 : t<.3 ? .2 : t<.46 ? .85 : t<.56 ? .1 : t<.7 ? .5 : 0;
      light.on = on; glass.color.setScalar(.14+.86*on);
    } } };
  },
};
export default set;
