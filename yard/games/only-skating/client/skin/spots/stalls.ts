// First Night: the lord's own theatre before the curtain goes up. The curtain is two floors high, and somebody behind it has
// put an eye to the one hole in it. She rides the backs of the front row; the foes have got up on the stage.

import * as T from 'three';
import { box, cord, egg, loft, mesh, plate, rod, type Paint, type XY } from '../materials.ts';
import { across, drape, flat, footAt, guest, plain, round, shine } from '../museum.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';

const RED = 0x86222e, WINE = 0x4d1822, GILT = 0x9c7a3e;

/** One of the two faces over a stage: `s` 1 laughs, -1 does not. */
function face(p: T.Object3D, x: number, y: number, z: number, k: number, s: number): void {
  const g = new T.Group(); p.add(g); g.position.set(x, y, z); g.scale.setScalar(k); g.rotation.z = -s*.14;
  loft(g, P.vellum, [[-52, 8, 8], [-34, 27, 20], [0, 38, 26], [30, 36, 24], [48, 18, 12]], .9, 0, 0, 10);
  for (const i of [-1, 1]) plate(g, P.deep, [[i*7, 4], [i*26, 4+s*3], [i*22, 14+s*5], [i*10, 14]], 24, 6, 0);
  plate(g, P.deep, s>0 ? [[-21, -8], [0, -17], [21, -8], [14, -28], [0, -35], [-14, -28]] : [[-21, -30], [-13, -16], [0, -11], [13, -16], [21, -30], [0, -21]], 22, 7, 0);
  for (const i of [-1, 1]) for (let j = 0; j<3; j++) cord(g, RED, [[i*36, 20, 0], [i*(48+j*7), -30-j*12, 6], [i*(40+j*11), -78-j*16, 8]], 3, false);
}

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [0, 30], without: ['future:plinth-fields', 'future:rib-conduits'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), end = .398, clock = { value: 0 }, street = k.back(0);

    // ---- the stage: its edge, its boards going back under the curtain ----
    k.ground(end-.03, 1.06, floor, P.shadow, P.bark);
    for (let u = end; u<1.05; u += .052) { box(deck, P.hide, x(u)+50, walk-50, -3, 94, 66, 6); box(deck, GILT, x(u), walk-50, 1, 7, 74, 5); }
    box(deck, GILT, x(.72), walk-14, 0, 1500, 5, 8); box(deck, GILT, x(.72), walk-88, 0, 1500, 8, 8);
    for (let i = 0; i<9; i++) flat(street, i%2 ? P.hide : P.bark, floor, [[.34, 1.86+i*.27], [1.1, 1.86+i*.27], [1.3, 2.12+i*.27], [.36, 2.12+i*.27]], 1.5);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, P.shadow, c, walk+h/2-3, -16, 420, h-6, 28); box(deck, P.hide, c, y(p.y)-5, -14, 440, 10, 34); for (const s of [-1, 1]) box(deck, GILT, c+s*120, walk+h*.4, 0, 90, 4, 3); }

    // ---- the front row from behind: one long rail over the plush, and an iron end to it ----
    const w = x(end)-x(-.06), m = (x(end)+x(-.06))/2, below = walk-120;
    box(deck, P.bark, m, top-8, -20, w, 16, 34); box(deck, P.brass, m, top-2, -2, w, 4, 5);
    for (let u = -.044, i = 0; u<end-.03; u += .0545, i++) {
      const c = x(u)+54, a = 47;
      plate(deck, i === 4 ? WINE : RED, [[c-a, below], [c-a, top-36], [c-a*.8, top-20], [c+a*.8, top-20], [c+a, top-36], [c+a, below]], -26, 14, 3);
      plate(deck, WINE, [[c-a+10, below], [c-a+10, top-48], [c+a-10, top-48], [c+a-10, below]], -10, 3, 1);
      for (const [q, h] of [[-.5, 76], [.5, 76], [0, 104], [-.5, 132], [.5, 132]] as const) egg(deck, GILT, c+a*q, top-h, -5, 4);
      box(deck, P.brass, c, top-32, -5, 22, 13, 4); box(deck, P.iron, c+54, (top+below)/2-16, -14, 9, top-below-30, 22);
      if (i === 2) { cord(deck, P.linen, [[c-20, top-66, -4], [c+4, top-92, -4], [c-8, top-124, -4]], 3.4, false); egg(deck, P.linen, c+6, top-94, -5, 15, 12, 6); }
    }
    plate(deck, P.iron, [[x(end)-16, below], [x(end)-16, top], [x(end)+4, top], [x(end)+22, top-24], [x(end)+14, top-64], [x(end)+26, below]], -34, 34, 3);
    plate(deck, GILT, round(x(end)+3, top-66, 15, 9), 1, 4, 0); box(deck, P.deep, m, below-160, -40, w, 340, 10);
    // The row in front of it, with whoever could not wait.
    const next = k.back(2.35), line = 500-1000*(hero.y+.012);
    for (let i = 0; i<9; i++) { const c = across(-.03+i*.053); plate(next, WINE, [[c-48, -300], [c-48, line-34], [c-34, line-10], [c+34, line-10], [c+48, line-34], [c+48, -300]], -10, 10, 3); }
    ([[.022, 3, 1], [.255, 1, 0], [.31, 2, 1], [.365, 4, 0]] as const).forEach(([u, hat, mask], i) => guest(next, across(u), line-34, -30, .98, { hat, mask, look: 1, coat: i%2 ? P.purple : P.shadow, lean: (r()-.5)*.14 }));

    // ---- the curtain ----
    const cloth = k.back(-.5), foot = 500-1000*footAt(floor, -.5), high = 452;
    drape(cloth, RED, 180, high, 0, 2500, high-foot-6, 46, 17, 5);
    box(cloth, GILT, 180, foot+25, 18, 2500, 9, 5);
    for (let i = 0; i<72; i++) box(cloth, GILT, -1050+i*34.5, foot+9, 18, 6, 22, 5);
    // Its patches: moth, and one place where a sandbag went through.
    for (const [u, v, a, b] of [[.62, 40, 80, 60], [.8, 120, 60, 74], [.93, -50, 90, 52], [.53, -96, 66, 46]] as const) { box(cloth, WINE, across(u), v, 24, a, b, 3, 0, (r()-.5)*.3); for (let i = 0; i<4; i++) box(cloth, P.linen, across(u)-a*.4+i*a*.27, v+b*.5, 27, 2.4, 12, 2, 0, .3); }

    // ---- the hole, and who is at it ----
    const hole = k.pin(.405, .345, .2); hole.scale.multiplyScalar(1.22);
    plate(hole, WINE, round(0, 0, 76, 11, .84), 0, 4, 0); mesh(hole, plain(0x08060a), new T.CircleGeometry(55, 11), 0, 0, 6);
    for (let i = 0; i<11; i++) { const a = i*.571; box(hole, GILT, 66*Math.sin(a), 66*Math.cos(a), 7, 3.4, 21, 3, 0, -a+.3); }
    const eye = k.part(hole, 0, 0, 0);
    egg(eye, plain(0xb9b49a), 0, 0, 8, 40, 27, 3); const iris = k.part(eye, 9, -2, 12);
    mesh(iris, plain(0x3f7a72), new T.CircleGeometry(17, 14)); mesh(iris, plain(0x07070b), new T.CircleGeometry(8, 10), 0, 0, 1); mesh(iris, plain(0xe8f0ea), new T.CircleGeometry(3.4, 7), -5, 6, 2);
    const lids = k.part(hole, 0, 0, 14);
    for (const s of [-1, 1]) plate(lids, P.hide, Array.from({ length: 9 }, (_, i): XY => [-46+i*11.5, s*(17+13*Math.sin(Math.PI*i/8))]).concat([[46, s*44], [-46, s*44]]), 0, 3, 0);

    // ---- what stands round a stage: the gilt arch, the swags, the two faces, a box with nobody's friends in it ----
    const arch = k.back(1.6), side = k.pin(1.004, floor, 2.3), left = k.pin(-.006, floor, 2.2);
    box(arch, P.shadow, 0, 470, -10, 2700, 90, 40); box(arch, GILT, 0, 424, 10, 2700, 9, 26); box(arch, GILT, 0, 448, 12, 2700, 4, 26);
    for (let i = 0; i<13; i++) { const a = -1220+i*190; drape(arch, WINE, a+95, 424, 14, 184, 62+r()*16, 3, 7, 12, i); }
    face(arch, -530, 414, 40, .82, 1); face(arch, -442, 408, 44, .82, -1);
    for (const [p, s] of [[side, -1], [left, 1]] as const) {
      box(p, P.shadow, s*16, 330, 0, 96, 700, 80); for (const e of [-1, 1]) box(p, GILT, s*16+e*40, 330, 42, 6, 700, 5);
      for (let i = 0; i<5; i++) plate(p, GILT, round(s*16, 90+i*124, 24, 8, .72), 42, 5, 0);
    }
    box(side, P.hide, -96, 268, 20, 190, 74, 110); box(side, GILT, -98, 306, 24, 200, 8, 116); for (let i = 0; i<4; i++) plate(side, GILT, round(-168+i*46, 266, 14, 6, .7), 78, 3, 0);
    drape(side, RED, -98, 498, 30, 196, 84, 4, 8, 14); box(side, GILT, -98, 502, 26, 204, 9, 90);
    guest(side, -176, 312, 30, .92, { hat: 1, mask: 1, look: -1 }); guest(side, -108, 312, 24, .92, { hat: 5, mask: 0, look: -1, coat: P.purple });

    // ---- his stars, gilt tin on strings, let down as the number grows ----
    const at = [[.318, .19], [.36, .15], [.405, .128], [.45, .15], [.492, .19]] as const;
    const stars = at.map(([u, v]) => {
      const g = k.part(k.pin(u, v, .8)), tin: Paint = plain(0xf0c257);
      rod(g, P.deep, [0, 20, 0], [0, 420, 0], 1.4); plate(g, GILT, round(0, 0, 45, 5, .42), -4, 5, 0); plate(g, tin, round(0, 0, 37, 5, .42), 3, 3, 0);
      return g;
    });
    const sheen = shine(k.pin(.405, .19, 1.0), 620, 380, [0, 0, 0], [1, .66, .3], 's=.5*pow(max(0.,1.-length(q)),1.5);', clock);
    // One lamp left on in the prompter's corner, on the curtain's foot.
    shine(k.back(-.2), 1700, 460, [across(.6), foot+150, 0], [1, .42, .26], 's=.2*smoothstep(1.,0.,length(q*vec2(1.,1.)+vec2(0.,.5)));', clock);

    const show = (t: number) => {
      stars.forEach((g, i) => { const e = Math.min(1, Math.max(0, t*5-i)); g.visible = e>0; g.position.y = 320*(1-e)**2; g.rotation.y = 3*(1-e); });
      sheen.visible = t>0; sheen.material.uniforms['push']!.value = t;
    };
    show(0);
    return {
      play: { stars: show },
      idle(time) {
        clock.value = time;
        const blink = time>0 && time%5.3<.16; eye.visible = !blink; lids.scale.y = blink ? .3 : 1;
        iris.position.x = time === 0 ? 9 : [9, 17, -15, 16, 4][Math.floor(time/1.9)%5]!;
      },
    };
  },
};
export default set;
