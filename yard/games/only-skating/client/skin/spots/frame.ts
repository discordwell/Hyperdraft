// One for the Wall: a gold frame as big as a house, hung before anybody has made what goes in it. She rides along the bottom
// of it, so for as long as she does there is a picture there. `frame-sold`: the same with a lot number, half in its crate.

import * as T from 'three';
import { box, cord, egg, mesh, plate, rod, type XY } from '../materials.ts';
import { across, card, drape, flat, footAt, frameOf, letters, plain, round, shine, written } from '../museum.ts';
import { PHONE_WIDE } from '../../spots.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';

const GOLD = P.brass, OLD = P.bronze, DULL = 0x6f5830;
/** Her going through something: the hole it leaves. */
const HER: readonly XY[] = [[-78, -84], [-66, -96], [58, -78], [72, -64], [30, -66], [44, -28], [22, 6], [34, 28], [84, 44], [86, 56], [30, 48], [22, 66], [30, 84], [14, 100], [-6, 94], [-12, 74], [-22, 60], [-70, 78], [-78, 68], [-34, 38], [-30, 4], [-44, -34], [-34, -74]];

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [0, 40], without: ['future:plinth-fields', 'future:rib-conduits'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, sold = k.id === 'frame-sold', top = y(hero.y), walk = y(floor), clock = { value: 0 }, street = k.back(0);
    const wall = sold ? 0x4a2430 : 0x274a40, stripe = sold ? 0x3a1b26 : 0x1f3c35;

    // ---- the gallery: its parquet, its skirting, its cloth wall up to the glass ----
    k.ground(-.06, 1.06, floor, P.bark, P.hide);
    for (let u = -.05, i = 0; u<1.05; u += .036, i++) box(deck, i%2 ? P.stain : P.hide, x(u), walk-52, -7, 66, 76, 6, 0, i%2 ? .5 : -.5);
    box(deck, P.bark, 0, walk-16, -4, 2500, 14, 8); box(deck, P.bark, 0, walk-94, -4, 2500, 14, 8);
    for (let i = 0; i<7; i++) flat(street, i%2 ? P.bark : P.hide, floor, [[-.1, 1.86+i*.3], [1.1, 1.86+i*.3], [1.3, 2.15+i*.3], [-.3, 2.15+i*.3]], 1.5);
    const back = k.back(-.9), foot = 500-1000*footAt(floor, -.9), rise = 432;
    box(back, wall, 0, (foot+rise)/2, -8, 2900, rise-foot, 10); for (let i = -22; i<23; i++) box(back, stripe, i*62, (foot+rise)/2, -2, 27, rise-foot, 3);
    box(back, P.bark, 0, foot+17, 4, 2900, 34, 14); box(back, P.bark, 0, foot+86, 2, 2900, 8, 12); box(back, DULL, 0, rise, 4, 2900, 18, 22); box(back, P.shadow, 0, rise+30, 0, 2900, 46, 30); rod(back, P.brass, [-1400, rise-24, 14], [1400, rise-24, 14], 4);

    // ---- what he has already: a shoe, a wheel, half a board, each in gold and none of them lit ----
    ([[.525, 60, 128, 158, 0], [.605, 128, 100, 90, 1], [.607, -26, 108, 122, 2], [.69, 66, 150, 176, 3], [.775, 116, 96, 112, 1], [.772, -20, 118, 90, 0], [.852, 60, 122, 172, 2], [.935, 96, 128, 122, 3], [.94, -46, 140, 82, 1]] as const).forEach(([u, v, w, h, what], i) => {
      const g = frameOf(back, across(u), v+(r()-.5)*8, 10, w, h, 17, DULL, P.scrap); g.rotation.z = i === 4 ? .09 : (r()-.5)*.02;
      box(g, i%3 ? P.tomb : P.shadow, 0, 0, -2, w, h, 3); cord(g, P.deep, [[-w*.3, h/2+17, 0], [0, h/2+60, 4], [w*.3, h/2+17, 0]], 1.6, false);
      const s = Math.min(w, h)/110;
      if (what === 0) { plate(g, P.scar, [[-30, -20], [-32, 24], [-12, 26], [-6, 6], [30, -4], [36, -20]].map(([a, b]): XY => [a!*s, b!*s]), 2, 6, 0); box(g, P.linen, 2*s, -24*s, 5, 72*s, 9*s, 8); }
      if (what === 1) { plate(g, P.linen, round(0, 0, 30*s, 12), 2, 8, 0); plate(g, P.iron, round(0, 0, 12*s, 8), 11, 3, 0); }
      if (what === 2) { plate(g, P.maple, [[-13, -44], [13, -44], [15, 14], [4, 8], [-3, 24], [-14, 10]].map(([a, b]): XY => [a!*s, b!*s]), 2, 5, 0); for (const e of [-1, 1]) egg(g, P.scar, e*14*s, -30*s, 8, 6*s); }
      if (what === 3) { plate(g, P.maple, [[-15, -56], [-10, -66], [10, -66], [15, -56], [15, 56], [10, 66], [-10, 66], [-15, 56]].map(([a, b]): XY => [a!*s, b!*s]), 2, 5, 0).rotation.z = .5; for (const e of [-1, 1]) box(g, P.iron, -e*18*s, e*32*s, 8, 40*s, 7, 6, 0, .5); }
    });

    // ---- the frame: its bottom under her wheels, its top out of reach ----
    const l = -.004, e = .432, high = 432, t = 46, bar = (dye: number, u0: number, u1: number, v0: number, v1: number, z: number, d: number) => box(deck, dye, (x(u0)+x(u1))/2, (v0+v1)/2, z, x(u1)-x(u0), Math.abs(v1-v0), d);
    const thick = .021;
    bar(GOLD, l, e, top, top-t, -14, 30); bar(OLD, l, e, top-t, top-t-16, -10, 24); bar(P.brass, l, e, top, top-5, 2, 4); bar(OLD, l+thick*.6, e-thick*.6, top-16, top-28, 3, 5);
    bar(GOLD, l, e, high, high-t, -14, 30); bar(OLD, l, e, high-t+4, high-t-10, -10, 24); bar(OLD, l, e, high+12, high, -10, 26);
    for (const u of [l, e-thick]) { bar(GOLD, u, u+thick, top, high, -14, 30); bar(OLD, u+thick*.36, u+thick*.62, top, high, 3, 5); }
    for (const [u, s] of [[l+thick, 1], [e-thick, -1]] as const) bar(OLD, u, u+s*.006, top, high-t, -12, 20);
    // The light along its edges, where the gilt is still good.
    const shine1 = plain(sold ? 0xc99a55 : 0xd8b257), worn = plain(0x8d6f36);
    bar(shine1, l+.002, e-.05, top-1, top-5, 4, 3); bar(shine1, l+.01, e-.002, high-2, high-6, 4, 3); bar(worn, l+thick, e-thick, high-t-8, high-t-12, 4, 3); bar(worn, l+thick, e-thick, top-t-12, top-t-15, 4, 3);
    for (const u of [l+.0016, e-thick+.0012]) bar(shine1, u, u+.0022, top-20, high-10, 4, 3);
    for (let i = 0; i<17; i++) egg(deck, P.brass, x(l+.03)+i*(x(e-.03)-x(l+.03))/16, high-t*.5, 4, 8, 11, 6);
    for (let i = 0; i<8; i++) for (const u of [l+thick/2, e-thick/2]) egg(deck, P.brass, x(u), top+66+i*76, 4, 8, 15, 6);
    // A gilt leaf at each corner; the one by the floor was knocked off on the way in.
    ([[l, high, 1, -1], [e, high, -1, -1], [l, top-t, 1, 1]] as const).forEach(([u, v, sx, sy]) => {
      for (const [a, q] of [[.1, 78], [.5, 96], [.9, 78], [1.25, 60]] as const) plate(deck, a === .5 ? P.brass : GOLD, ([[0, -9], [.5, -17], [.86, -9], [1, 3], [.8, 12], [.4, 12], [0, 8]] as XY[]).map(([d, o]): XY => [x(u)+sx*(d*q*Math.cos(a)-o*Math.sin(a)), v+sy*(d*q*Math.sin(a)+o*Math.cos(a))]), 6, 7, 2);
      egg(deck, P.brass, x(u)+sx*10, v+sy*10, 14, 15, 15, 8);
    });
    // The boss on its upright: whoever is to go through the frame goes by it.
    const boss = k.pin(e-thick/2, .268, 3.23) as T.Group; plate(boss, OLD, round(0, 0, 90, 24, .93), -8, 6, 2); plate(boss, GOLD, round(0, 0, 80, 24), -2, 5, 2); plate(boss, OLD, round(0, 0, 72, 24), 3, 2, 0);
    for (const s of [-1, 1]) for (const a of [-.5, 0, .5]) plate(boss, a ? GOLD : P.brass, ([[-9, 78], [-13, 98], [0, 122-Math.abs(a)*22], [13, 98], [9, 78]] as XY[]).map(([p, q]): XY => [p*Math.cos(a)+q*Math.sin(a), s*(q*Math.cos(a)-p*Math.sin(a))]), -6, 6, 1);
    // What it stands on until the hanging: two baulks and a wedge.
    for (const u of [.03, .218, .395]) { box(deck, P.bark, x(u), (top-t-14+walk)/2, -18, 84, top-t-16-walk, 26); box(deck, P.hide, x(u)-12, walk+7, 2, 120, 14, 12); }
    for (const u of [.06, .372]) { const p = k.pin(u, .5-high/1000, 3.1); cord(p, P.iron, [[0, 0, 0], [0, 130, 0]], 3, false); }

    // ---- the lights over it, on for nothing yet ----
    for (const u of [.12, .216, .312]) {
      const p = k.pin(u, .5-high/1000, 3.24); cord(p, P.brass, [[0, 0, -8], [0, 26, 16], [0, 30, 46]], 3.4, false); rod(p, P.bronze, [-34, 24, 52], [34, 24, 52], 9); box(p, plain(0xffdb95), 0, 16, 52, 60, 3, 9);
    }
    const lit = k.back(-.75), glow = shine(lit, 900, 800, [across(.214), 130, 0], sold ? [1, .62, .36] : [1, .86, .56], 's=.36*smoothstep(1.,.2,abs(q.x))*(.25+.75*st.y)*smoothstep(1.,.94,st.y);', clock);

    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, P.bark, c, walk+h/2-2, -18, 420, h-4, 28); for (const s of [-1, 0, 1]) box(deck, P.wood, c+s*142, walk+h/2, -3, 10, h-4, 4); box(deck, P.wood, c, y(p.y)-5, -14, 432, 10, 34); box(deck, P.wood, c, walk+9, -4, 430, 12, 6); }

    const canvasUp = sold ? null : k.part(k.back(2.72)), patch = canvasUp ? k.part(canvasUp) : null, ripped = canvasUp ? k.part(canvasUp) : null;
    if (canvasUp && patch && ripped) {
      const a = across(l+.016), b = across(e-.016), hx = across(.318), hy = 128, cut = HER.map(([p, q]): XY => [hx+p*1.25, hy+q*1.25]);
      const s = new T.Shape(([[a, top-t], [b, top-t], [b, high-14], [a, high-14]] as XY[]).map((q) => new T.Vector2(...q))); s.closePath(); s.holes.push(new T.Path(cut.map((q) => new T.Vector2(...q))));
      mesh(canvasUp, P.linen, new T.ShapeGeometry(s)); plate(patch, P.linen, cut, -1, 1, 0); plate(ripped, plain(0x0c1716), cut, -3, 1, 0);
      cut.forEach(([p, q], i) => { if (i%2 === 0) plate(ripped, P.vellum, [[p-8, q-6], [p+9, q+5], [p+(p-hx)*.2+(r()-.5)*20, q+(q-hy)*.26-14]], 3, 1.4, 0); });
      for (const d of [-1, 1]) for (let i = 0; i<3; i++) box(ripped, P.deep, hx-190+i*30, hy-150+d*14+i*7, 3, 34, 5, 1.6, 0, .24);
    }
    const flashed = canvasUp ? shine(canvasUp, 960, 700, [across(.214), 130, 6], [1, .93, .74], 's=.6*smoothstep(1.,.1,length(q*vec2(.9,.8)));', clock) : null;

    // ---- sold: the number on it, the crate it goes in, and whoever is holding up his hand for it ----
    let crate: T.Group | null = null;
    const paddle = sold ? k.part(k.pin(.7, floor, 3.0)) : null;
    if (paddle) {
      const c = crate = k.pin(.392, floor, 3.34), w = 268;
      for (let i = 0; i<6; i++) if (i !== 4) { box(c, i%2 ? P.wood : P.maple, -40, 24+i*62, 0, w+(r()-.5)*24, 48, 9, 0, (r()-.5)*.03); for (const s of [-1, 1]) egg(c, P.nickel, -40+s*92, 24+i*62, 6, 3.4); }
      for (const s of [-150, 70]) box(c, P.bark, s, 176, 9, 30, 372, 9); for (let i = 0; i<16; i++) cord(c, P.maple, [[-170+i*17, 334+r()*18, -8], [-160+i*17+r()*20, 372+r()*26, 4], [-176+i*17+r()*40, 340+r()*30, 10]], 1.8, false);
      written(c, 190, 116, [-40, 56, 16], (q) => { q.globalAlpha = .8; letters(q, 'FRAGILE', 95, 30, 46, 170, '#1e1712'); letters(q, 'NOTHING', 95, 84, 46, 170, '#1e1712'); });
      const lot = k.pin(.3, .165, 3.3); cord(lot, P.linen, [[8, 86, 0], [0, 44, 4]], 2, false); written(lot, 150, 96, [0, 0, 6], card(150, 96, 'LOT 1')).rotation.z = -.1;
      // The man with the hammer has gone round the back; his desk has not.
      const desk = k.pin(.986, floor, 2.5); plate(desk, P.bark, [[-90, 0], [-90, 210], [-60, 250], [90, 250], [90, 0]], -40, 80, 2); box(desk, P.hide, 0, 128, 44, 130, 170, 4); box(desk, GOLD, 0, 128, 47, 96, 6, 3); box(desk, P.wood, -10, 257, 0, 210, 12, 100);
      rod(desk, P.wood, [-40, 276, 20], [22, 288, 26], 4.5); rod(desk, P.bark, [-52, 262, 20], [-44, 296, 20], 15);
      drape(k.back(.6), wall, across(.985), 460, 0, 330, 420, 8, 15, 8);
      rod(paddle, P.wood, [0, -60, 0], [0, 78, 0], 6); plate(paddle, plain(0xc9bfa4), round(0, 122, 60, 14), -3, 6, 0); plate(paddle, plain(0x7c2c34), round(0, 122, 50, 14), 3, 2, 0); plate(paddle, plain(0xc9bfa4), round(0, 122, 43, 14), 5, 2, 0);
      for (const [a, b, c2, d] of [[-9, 122, 7, 42], [11, 138, 26, 7], [11, 122, 24, 7], [11, 106, 26, 7], [21, 130, 7, 18], [2, 114, 7, 20]] as const) box(paddle, P.deep, a, b, 8, c2, d, 2);
      paddle.visible = false;
    }

    const hang = (t: number) => {
      // The canvas is let down behind her with the lights up; then there is a hole in it.
      if (!canvasUp || !patch || !ripped || !flashed) return;
      const e = Math.min(1, t/.45), q = 1-(1-e)**3; canvasUp.visible = t>0; canvasUp.scale.y = Math.max(.001, q); canvasUp.position.y = high*(1-q)*.004;
      const gone = t>=.7; patch.visible = !gone; ripped.visible = gone;
      flashed.material.uniforms['push']!.value = t<.45 ? 0 : gone ? .3 : .5+Math.max(0, 1-(t-.45)*9);
    };
    hang(0);
    return {
      play: sold ? {
        paddle(t, where) { if (!paddle) return; if (where) k.move(paddle.parent as T.Group, { x: where.x+.066, y: where.y }); const q = 1-(1-Math.min(1, t*1.6))**3; paddle.visible = t>0; paddle.position.y = 60+210*q; paddle.rotation.z = .16+.12*Math.sin(t*16)*(1-t); },
      } : { frame: hang },
      // On a phone her line hangs over the top of it, so the boss sits lower, and the crate stands clear of it.
      fit(wide) { const phone = wide > PHONE_WIDE; k.move(boss, { x: e-thick/2, y: phone ? .47 : .268 }); if (crate) k.move(crate, { x: phone ? .35 : .392, y: floor }); },
      idle(time) { clock.value = time; glow.material.uniforms['push']!.value = time === 0 ? 1 : .96+.04*Math.sin(time*2.3); },
    };
  },
};
export default set;
