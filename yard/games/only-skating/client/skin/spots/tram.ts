// The stop where the press gang's tram comes by. It goes round at night and comes back full: bars on its windows and hands
// out between them. She rides the granite edge of the platform, where the men it took have left their cases. Later there is
// nobody at the stop, and the tram is a long way off in the dark with its one lamp; then it runs straight through.

import * as T from 'three';
import { box, cord, egg, loft, plate, rgb, ring, rod, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import { glow, letters, tinHat } from '../citykit.ts';
import type { Kit, Move, SpotSet } from '../spot.ts';

type Group = ReturnType<Kit['pin']>;

/** Its paint: oxblood gone brown below, cream gone grey above; and the one bulb it burns inside. */
const OX = 0x7a3331, CREAM = 0xa39a78;
const LIT = new T.MeshBasicMaterial({ color: rgb(0x6d471c) });

/** A hand held out between bars: a sleeve, a wrist, four fingers. `at` is the bar it comes through. */
function hand(p: Group, a: number, b: number, z: number, down: number, dye: number, r: () => number): void {
  const g = new T.Group(); g.position.set(a, b, z); g.rotation.set(down, (r()-.5)*.8, (r()-.5)*.7); p.add(g);
  rod(g, dye, [0, 0, -10], [0, 0, 34], 9, 8); rod(g, P.skin, [0, 0, 32], [0, 0, 56], 5.4, 5); egg(g, P.skin, 0, 0, 62, 8, 5, 9);
  for (let i = 0; i<4; i++) cord(g, P.skin, [[-5.4+i*3.6, 0, 66], [-7+i*4.6, -2, 78], [-8+i*5, -8, 86]], 1.8, false); cord(g, P.skin, [[7, 0, 58], [13, -1, 66]], 2, false);
}

/** The tram from its side, its nose to the right, its wheels' foot at the group's zero; the middle doors apart in `doors`. */
function car(k: Kit, p: Group, r: () => number): { readonly doors: readonly Group[]; readonly arms: Group } {
  const L = 390, SILL = 176, HEAD = 292;
  // Trucks and wheels under a skirt.
  for (const c of [-230, 230]) { box(p, P.deep, c, 30, 0, 230, 34, 110); for (const s of [-70, 70]) { rod(p, P.iron, [c+s, 26, 40], [c+s, 26, 60], 27, 27, 12); rod(p, P.scrap, [c+s, 26, 60], [c+s, 26, 64], 12, 10); } }
  // Two ends of the body, the doorway between them.
  for (const s of [-1, 1]) {
    const a = s*(52+(L-52)/2), w = L-52;
    box(p, OX, a, 116, 0, w, 122, 150); box(p, CREAM, a, HEAD+16, 0, w, 30, 150); box(p, P.deep, a, (SILL+HEAD)/2, -20, w, HEAD-SILL+8, 100);
    box(p, P.brass, a, SILL, 76, w, 5, 4); box(p, P.scrap, a, 62, 74, w+4, 12, 10); box(p, CREAM, a, 90, 76, w-26, 4, 2);
    for (let i = 0; i <= 3; i++) box(p, CREAM, s*(56+i*(L-60)/3), (SILL+HEAD)/2, 60, 15, HEAD-SILL+6, 34);
    for (let i = 0; i<3; i++) for (let j = 0; j<5; j++) { const b = s*(56+(i+(j+1)/6)*(L-60)/3); rod(p, P.pewter, [b, SILL, 76], [b, HEAD, 76], 3.1); }
    for (const h of [SILL+34, HEAD-28]) box(p, P.pewter, a, h, 77, w-10, 5, 4);
    for (let i = 0; i<9; i++) egg(p, P.nickel, s*(66+i*37), 166, 77, 2.6);
  }
  for (const s of [-1, 1]) box(p, LIT, s*(56+(L-60)/2), (SILL+HEAD)/2, 32, L-64, HEAD-SILL, 2);
  for (const s of [-1, 1]) for (let i = 0; i<3; i++) { const b = s*(56+(i+.5)*(L-60)/3); box(p, P.deep, b-18+i*13, SILL+34, 36, 40, 70, 3); egg(p, P.deep, b-18+i*13, SILL+80, 37, 15, 17, 3); if (i !== 1) { box(p, P.deep, b+34, SILL+22, 36, 34, 60, 3); egg(p, P.deep, b+34, SILL+62, 37, 13, 15, 3); } }
  letters(p, CREAM, 'CITY OF', -222, 138, 77, 17, 3); letters(p, CREAM, '7', 232, 126, 77, 44, 8);
  // The doorway, black, a step and a rail.
  box(p, P.deep, 0, 190, -40, 104, 270, 40); box(p, CREAM, 0, HEAD+16, 0, 104, 30, 150); box(p, P.iron, 0, 52, 70, 120, 12, 40);
  // The roof, its ventilators and the pole up to the wire.
  plate(p, P.shadow, [[-L-22, 0], [-L-6, 22], [-L+60, 34], [L-60, 34], [L+6, 22], [L+22, 0]], -80, 160, 3); p.children[p.children.length-1]!.position.y = HEAD+31;
  for (const a of [-270, -140, 130, 260]) { box(p, P.iron, a, HEAD+72, 0, 70, 20, 60); box(p, P.deep, a, HEAD+72, 31, 60, 7, 2); }
  rod(p, P.iron, [-40, HEAD+64, 0], [-40, HEAD+90, 0], 16); rod(p, P.iron, [-40, HEAD+88, 0], [-250, HEAD+190, 0], 5, 3.4); ring(p, P.bronze, -254, HEAD+192, 0, 9, 3);
  // Its face, in profile: a lamp, a buffer, a cowcatcher.
  for (const s of [-1, 1]) { box(p, OX, s*(L+13), 110, 0, 28, 110, 120); box(p, CREAM, s*(L+10), 238, 0, 22, 144, 116); box(p, P.deep, s*(L+15), 232, 0, 16, 92, 100); rod(p, P.iron, [s*(L+20), 62, 44], [s*(L+48), 62, 44], 11, 13); for (let i = 0; i<4; i++) rod(p, P.scrap, [s*(L+18), 44, 54-i*30], [s*(L+58), 8, 54-i*30], 3.4); }
  rod(p, P.bronze, [L+24, 116, 0], [L+42, 116, 0], 21, 25); rod(p, P.wick, [L+42, 116, 0], [L+44, 116, 0], 20, 20);
  const doors = [-1, 1].map((s) => { const g = k.part(p, s*26, 186, 72); box(g, OX, 0, -62, 0, 50, 120, 6); box(g, CREAM, 0, 58, 0, 50, 120, 6); box(g, P.deep, 0, 54, 4, 32, 86, 2); for (const q of [-9, 0, 9]) rod(g, P.pewter, [q, 10, 7], [q, 98, 7], 2.4); box(g, P.iron, -s*20, -10, 5, 4, 60, 5); return g; });
  const arms = k.part(p);
  for (const [a, b, d, dye] of [[-346, 214, .5, P.fern], [-298, 236, .1, P.khaki], [-262, 204, .9, P.hide], [-206, 240, -.1, P.drab], [-170, 212, .7, P.linen], [-112, 232, .4, P.fern], [-86, 206, 1, P.boot], [102, 236, .2, P.drab], [138, 208, .8, P.khaki], [212, 238, 0, P.hide], [262, 210, .6, P.fern], [330, 232, .3, P.drab]] as const) hand(arms, a, b, 72, d, dye, r);
  return { doors, arms };
}

/** A case somebody packed for one night. */
function suitcase(p: Group, a: number, b: number, z: number, w: number, h: number, dye: number, lean = 0): void {
  const g = new T.Group(); g.position.set(a, b, z); g.rotation.z = lean; p.add(g);
  box(g, dye, 0, h/2, 0, w, h, 26, 9); for (const s of [-1, 1]) { box(g, P.bark, s*w*.28, h/2, 0, 7, h+2, 29); box(g, P.brass, s*w*.28, h*.84, 15, 8, 7, 3); } cord(g, P.boot, [[-13, h, 0], [-9, h+12, 0], [9, h+12, 0], [13, h, 0]], 2.4, false);
}

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [-30, -10] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), night = k.id === 'tram-night', U = .425;

    // ---- the houses across the road, shut ----
    const row = k.back(-1.4);
    for (let i = 0, a = -1240; a<1240; i++) {
      const w = 130+r()*90, h = 330+r()*210+(Math.abs(a)>600 ? 90 : 0); a += w;
      // Later the tram comes up a street between them.
      if (night && a>-370 && a-w<-96) { a = Math.max(a, -96); continue; }
      box(row, [P.shadow, P.blue, P.boot, P.shadow][i%4]!, a-w/2, h/2-150, 0, w-4, h+80, 50);
      if (i%3) plate(row, P.deep, [[a-w-4, h-110], [a-w/2, h-110+w*.5], [a+4, h-110]], -20, 40, 0); else box(row, P.deep, a-w*.3, h-80, 0, 22, 90, 20);
      for (let j = 0; j<Math.floor(h/96); j++) for (const q of [-.24, .24]) { box(row, P.deep, a-w/2+q*w, -70+j*92, 26, 24, 50, 2); if (r()<.05) box(row, P.wick, a-w/2+q*w-4, -72+j*92, 28, 8, 40, 1); }
    }

    // ---- the line and its wire ----
    const wires = k.back(1.5), UP = 356;
    for (const d of [0, 34]) rod(wires, P.deep, [-1700, UP+d, -d*2], [1700, UP+d*1.2, -d*2], 2.2); for (let i = -7; i<8; i++) rod(wires, P.deep, [i*190+20, UP, 0], [i*190+20, UP+36, -60], 1.5);
    for (const u of [.262, 1.0]) { const mast = k.pin(u, .72, 1.45); rod(mast, P.iron, [0, 0, 0], [0, 660, 0], 11, 8); rod(mast, P.iron, [0, 590, 0], [u<.5 ? 210 : -210, 604, 0], 5); cord(mast, P.iron, [[0, 640, 0], [u<.5 ? 120 : -120, 604, 0]], 2.4, false); box(mast, P.stone, 0, 10, 0, 44, 60, 44); for (const h of [120, 134]) rod(mast, P.scrap, [0, h, 0], [0, h+6, 0], 13); }
    const road = k.back(1.6);
    for (const z of [-250, -90]) { box(road, P.pewter, 0, -276, z, 5200, 7, 9); box(road, P.deep, 0, -280, z+12, 5200, 8, 14); }

    // ---- the tram ----
    const play: Record<string, Move> = {};
    let blink: ((time: number) => void) | null = null;
    if (!night) {
      const stand = k.pin(U, .7, 2.2), body = k.part(stand), { doors, arms } = car(k, body, r); body.rotation.y = -.05;
      // Inside, once the doors are apart: a bulb, and hats waiting to get off.
      const within = k.part(body); box(within, P.wick, 0, 268, -16, 26, 9, 4); box(within, P.ochre, 0, 186, -22, 102, 240, 2);
      for (const [a, h, dye] of [[-30, 196, P.fern], [6, 208, P.boot], [36, 188, P.drab]] as const) { const m = new T.Group(); m.position.set(a, 60, -4); within.add(m); loft(m, dye, [[0, 20, 12], [h*.7, 22, 13], [h*.8, 9, 8]]); egg(m, P.scar, 0, h*.88, 4, 10, 12, 10); const hat = new T.Group(); hat.position.y = h*.93; m.add(hat); tinHat(hat, 40, P.fern); }
      within.visible = false;
      const lampBeam = glow(k.pin(U, .7, 2.3), 620, 260, [700, 110, 0], '.95,.72,.38', 's=.3*(1.-smoothstep(0.,.16+.7*st.x,abs(q.y+.1*st.x)))*(1.-st.x)*(1.-st.x);');
      play['doors'] = (t) => { const q = Math.min(1, t/.7), e = q*q*(3-2*q); doors.forEach((d, i) => { d.position.x = (i ? 1 : -1)*(26+46*e); }); within.visible = t>.04; arms.visible = t<.5; };
      blink = (time) => { body.position.y = time === 0 ? 0 : .9*Math.sin(time*31)*Math.max(0, Math.sin(time*.7)); lampBeam.on = time === 0 ? 1 : .94+.06*Math.sin(time*23); };
    } else {
      // The line comes out of the dark at the stop, and bends along it here.
      const away = k.pin(.235, .716, 1.4);
      for (const s of [-1, 1]) box(away, P.pewter, s*56, 0, -1500, 9, 8, 3000);
      for (let i = 0; i<20; i++) box(away, P.tomb, 0, -8, -140-i*i*7-i*60, 170, 8, 34);
      const far = k.part(away, 0, 4, -2300), nose = new T.Group(); far.add(nose); nose.scale.setScalar(1.3); // a street and a half off
      box(nose, OX, 0, 90, 0, 170, 150, 60); box(nose, CREAM, 0, 232, 0, 170, 136, 60); box(nose, LIT, 0, 236, 32, 136, 84, 4); for (const s of [-1, 1]) box(nose, CREAM, s*24, 236, 36, 7, 84, 4); plate(nose, P.shadow, [[-94, 300], [-60, 336], [60, 336], [94, 300]], -40, 80, 0);
      rod(nose, P.bronze, [0, 112, 30], [0, 112, 44], 26); rod(nose, P.wick, [0, 112, 44], [0, 112, 50], 26); for (let i = -3; i <= 3; i++) rod(nose, P.scrap, [i*24, 28, 32], [i*28, 0, 60], 4);
      const eye = glow(far, 1300, 1300, [0, 146, 90], '1.,.8,.46', 's=.95*pow(max(0.,1.-length(q)),3.)+.3*pow(max(0.,1.-abs(q.y)*9.),2.)*pow(max(0.,1.-abs(q.x)),2.);');
      const shine = glow(k.pin(.404, .645, 1.7), 150, 180, [0, 0, 0], '1.,.76,.42', 'float w=texture2D(smog,vec2(st.x*.25,st.y*1.6)).g; s=.75*pow(max(0.,1.-abs(q.x+q.y*.35)),3.)*smoothstep(.36,.62,w)*(1.-abs(q.y))*1.6;');
      const pass = k.pin(-.5, .704, 2.1), body = k.part(pass), lit = glow(pass, 760, 300, [640, 96, 60], '1.,.78,.42', 's=.6*(1.-smoothstep(0.,.14+.7*st.x,abs(q.y)))*(1.-st.x)*(1.-st.x);');
      car(k, body, r); pass.visible = false;
      play['tram'] = (t) => {
        // It comes up the street, and then it is past.
        const near = Math.min(1, t/.34), through = Math.max(0, (t-.3)/.7);
        far.position.z = -2300+1950*near*near; far.visible = near<1; shine.on = near<1 ? 1+near : 0; eye.on = 1+near*1.2;
        pass.visible = through>0 && through<1; k.move(pass, { x: -.28+1.62*through, y: .704 }); body.rotation.z = .006*Math.sin(through*60);
      };
      blink = (time) => { if (far.visible) eye.on = (time === 0 ? 1 : .9+.1*Math.sin(time*2.7))*(far.position.z>-2290 ? 1.8 : 1); lit.on = 1; };
    }

    // ---- the stop: an iron shelter, its sign, and what they left ----
    const shed = k.pin(.028, hero.y, 2.6);
    for (const [a, z] of [[-60, 0], [128, 0], [128, -90]] as const) { rod(shed, P.iron, [a, 0, z], [a, 316, z], 6.4); for (const h of [14, 230]) rod(shed, P.scrap, [a, h, z], [a, h+7, z], 9); cord(shed, P.iron, [[a, 240, z], [a+24, 286, z], [a+58, 306, z]], 4); }
    plate(shed, P.shadow, [[-170, 306], [-120, 352], [150, 352], [208, 306]], -130, 170, 2); for (let i = 0; i<13; i++) plate(shed, P.iron, [[-160+i*29, 306], [-146+i*29, 286], [-132+i*29, 306]], 42, 2, 0);
    box(shed, P.blue, 40, 150, -100, 200, 190, 6); box(shed, P.stone, 40, 52, -60, 170, 9, 50); for (const s of [-1, 1]) box(shed, P.iron, 40+s*70, 24, -60, 7, 50, 40);
    const board = k.pin(.236, hero.y, 2.7);
    rod(board, P.iron, [0, 0, 0], [0, 300, 0], 6); rod(board, OX, [0, 292, 3], [0, 292, 9], 46, 46, 12); rod(board, CREAM, [0, 292, 9], [0, 292, 11], 37, 37, 12); box(board, OX, 0, 292, 12, 100, 21, 3); letters(board, CREAM, 'TRAM', 0, 292, 14.5, 13, 2.8);
    board.children.slice(1, 3).forEach((o) => { o.rotation.set(Math.PI/2, 0, 0); });
    const cases = k.pin(.245, hero.y+.002, 2.95), back = k.pin(.09, hero.y+.002, 2.7);
    suitcase(back, -30, 0, 0, 96, 66, P.hide); suitcase(back, -22, 67, 0, 74, 48, P.boot, .06); suitcase(back, 66, 0, -10, 70, 84, P.bark, -.13);
    if (night) suitcase(cases, 30, 0, 0, 78, 56, P.hide, .04); else { suitcase(cases, 8, 0, -8, 90, 60, P.hide); suitcase(cases, 24, 0, 24, 58, 40, P.lip, .08); const hat = k.part(cases, 0, 66, -8); tinHat(hat, 56, P.khaki); }

    // ---- under her: the platform, its granite worn hollow by boots and black by wax ----
    const bend = .268, end = .43, drop = top-walk;
    for (let u = -.05, i = 0; u<bend-.002; i++) { const w = Math.min(.046, bend-u); box(deck, i%3 ? P.steps : P.frost, x(u+w/2), top-13, -12, x(u+w)-x(u)-2.4, 26, 40); u += .046; }
    box(deck, P.edge, x((bend-.05)/2), top-1.6, 4, x(bend)-x(-.05), 3.2, 9); box(deck, P.deep, x(.11), top-3, 9, x(.24)-x(-.02), 7, 1);
    k.ground(-.06, bend, .5-(top-26)/1000, P.slate, P.stone);
    for (let i = 0; i<19; i++) for (let j = 0; j<3; j++) box(deck, (i+j)%5 ? P.tile : P.teal, x(-.045+i*.0166), top-47-j*21, 3, x(.0156)-x(0), 19, 2);
    { const a: Pt = [x(bend), top, 0], b: Pt = [x(end), walk+3, 0], w = Math.hypot(b[0]-a[0], b[1]-a[1]), t = Math.atan2(b[1]-a[1], b[0]-a[0]);
      box(deck, P.steps, (a[0]+b[0])/2, (a[1]+b[1])/2-12, -12, w+2, 24, 40, 0, t); box(deck, P.edge, (a[0]+b[0])/2, (a[1]+b[1])/2-1.6, 4, w, 3.2, 9, 0, t); plate(deck, P.slate, [[a[0], a[1]-20], [b[0]-14, b[1]-8], [a[0], walk-20]], -14, 14, 0); }
    k.ground(bend-.01, 1.06, floor, P.shadow, P.pewter);
    for (let u = end+.02; u<1.05; u += .03) box(deck, r()<.5 ? P.stone : P.deep, x(u), walk-20, 5, x(.027)-x(0), 17, 2);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, P.slate, c, walk+h/2-2, -12, 392, h-2, 16); box(deck, P.steps, c, y(p.y)-6, -8, 406, 12, 20); for (let i = 0; i<8; i++) box(deck, i%2 ? P.sulphur : P.deep, c-175+i*50, y(p.y)-22, -1, 48, 9, 2); }

    return { play, idle(time) { blink?.(time); } };
  },
};
export default set;
