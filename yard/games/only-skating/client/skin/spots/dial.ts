// The dial: a sundial as high as the hall, stood up on its edge among the garden's smaller ones, at the end of the day. On
// its face lies the shadow of somebody, and nobody is standing there to throw it. She rides the blade.

import * as T from 'three';
import { box, cord, egg, loft, mesh, plate, rod, type XY } from '../materials.ts';
import { across, flat, footAt, letters, round, shine, written } from '../museum.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';

const HOURS = ['VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'I', 'II', 'III', 'IV', 'V', 'VI'];
/** Whoever it is, from the feet up: a board under one arm, a hat, and the other hand out for balance. */
const SOMEBODY: readonly XY[] = [[-34, 0], [-40, 7], [-16, 14], [-20, 92], [-31, 168], [-36, 196], [-74, 170], [-104, 176], [-110, 188], [-76, 192], [-40, 232], [-20, 246], [-13, 254], [-17, 268], [-30, 272], [-30, 279], [-16, 281], [-13, 304], [12, 306], [16, 283], [31, 278], [31, 271], [17, 267], [13, 254], [24, 246], [40, 226], [46, 186], [40, 164], [56, 170], [62, 64], [50, 58], [42, 66], [34, 128], [30, 90], [34, 15], [50, 6], [46, 0], [12, 0], [8, 88], [2, 112], [-4, 86], [-6, 0]];

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [-40, 10], without: ['future:plinth-fields', 'future:rib-conduits'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), clock = { value: 0 }, street = k.back(0);

    // ---- the terrace, and every shadow on it long and to the left ----
    k.ground(-.06, 1.06, floor, P.stone, P.scrap);
    for (let u = -.04, i = 0; u<1.04; u += .07, i++) box(deck, P.deep, x(u), walk-40-(i%2)*46, -7, 3, 62, 8);
    box(deck, P.deep, 0, walk-62, -8, 2400, 4, 8);
    for (const [u, w] of [[.5, .05], [.68, .035], [.8, .05], [.97, .06]] as const) flat(street, P.asphalt, floor, [[u, 1.95], [u+w, 1.95], [u+w-.17, 4.4], [u-.17, 4.4]], 1.6);

    // ---- the blade: a fin of bronze as long as a tram, its edge worn by whoever could not leave it alone ----
    const tip = .392, foot = walk;
    plate(deck, P.rubbed, [[x(-.06), top-6], [x(.29), top-6], [x(tip), foot+42], [x(tip), foot], [x(-.06), foot]], -34, 26, 0);
    plate(deck, P.tomb, [[x(-.06), top-44], [x(.272), top-44], [x(.36), foot+30], [x(.35), foot+16], [x(-.06), foot+16]], -8, 5, 0);
    box(deck, P.bronze, (x(-.06)+x(.29))/2, top-6, -20, x(.29)-x(-.06), 12, 44); cord(deck, P.brass, [[x(-.06), top-2.6, 3], [x(.29), top-2.6, 3], [x(tip), foot+40, 3]], 2.8, false);
    box(deck, P.rubbed, (x(.29)+x(tip))/2, (top+foot+38)/2-4, -20, Math.hypot(x(tip)-x(.29), top-foot-40), 9, 44, 0, Math.atan2(foot+38-top, x(tip)-x(.29)));
    for (let u = .01, i = 0; u<.3; u += .058, i++) { for (const h of [.24, .56]) egg(deck, P.brass, x(u), foot+(top-foot)*h, 0, 5); if (i%2) box(deck, P.bronze, x(u)+56, foot+58, -2, 8, 84, 4); }

    // ---- the dial on its steps ----
    const z = 1.35, d = k.pin(.424, footAt(floor, z), z), R = 246, up = R+52;
    for (const [a, b, c] of [[500, 0, 24], [420, 24, 22]] as const) { box(d, P.stone, 0, b+c/2, 0, a, c, 190-b*2); box(d, P.ash, 0, b+c-2, 1, a+3, 4, 192-b*2); }
    const face = new T.Group(); d.add(face); face.position.set(0, up, 0); face.rotation.y = -.16;
    plate(face, P.stone, round(0, 0, R+24, 26), -40, 34, 4); plate(face, P.vellum, round(0, 0, R, 26), -2, 5, 0); plate(face, P.linen, round(0, 0, R*.7, 26), 3, 2, 0);
    for (const s of [-1, 1]) plate(face, P.stone, [[s*120, -R-6], [s*250, -R-6], [s*236, -R+40], [s*196, -R*.55]], -30, 40, 3);
    written(face, R*2, R*2, [0, 0, 8], (c) => {
      c.strokeStyle = '#2c2a2b'; c.translate(R, R);
      for (let i = 0; i<=24; i++) {
        const a = Math.PI*(-.5-.13)+Math.PI*1.26*i/24, on = i%2 === 0;
        c.globalAlpha = on ? .85 : .5; c.lineWidth = on ? 3.6 : 1.8; c.beginPath(); c.moveTo(Math.sin(a)*34, -Math.cos(a)*34); c.lineTo(Math.sin(a)*R*(on ? .69 : .62), -Math.cos(a)*R*(on ? .69 : .62)); c.stroke();
        if (on) { c.save(); c.rotate(a); c.globalAlpha = .95; letters(c, HOURS[i/2]!, 0, -R*.84, 70, 80, '#2c2a2b'); c.restore(); }
      }
      c.globalAlpha = .6; for (const q of [.7, .975]) { c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R*q, 0, 7); c.stroke(); }
    });
    // Cracked through once and pinned.
    cord(face, P.deep, [[-96, R*.94, 9], [-70, 150, 9], [-104, 96, 9], [-78, 40, 9], [-120, -14, 9]], 2.4, false);
    for (const [a, b, t] of [[-84, 176, .5], [-90, 66, -.4]] as const) box(face, P.scrap, a, b, 11, 44, 8, 5, 0, t);

    // ---- whose shadow it is ----
    const ink = new T.MeshBasicMaterial({ color: new T.Color(.004, .004, .011), transparent: true, opacity: .84, depthWrite: false, side: T.DoubleSide });
    const fall = k.part(d, 26, 50, 106), who = mesh(fall, P.deep, new T.ShapeGeometry(new T.Shape(SOMEBODY.map(([a, b]) => new T.Vector2(a*1.16, b*1.16)))));
    who.material = ink; who.renderOrder = 4;

    // ---- the garden's others, each telling its own time ----
    [[.03, .7, .9], [.262, -1.5, .8], [.535, -.2, 1], [.655, .8, .92], [.745, -2, .9], [.8, .4, 1.06], [.93, -1, .9], [.1, -3.4, .8], [.6, -4.6, .9], [.86, -4.8, .9]].forEach(([u, zz, s]) => {
      const g = k.back(zz!), o = new T.Group(); g.add(o); o.position.set(across(u!), 500-1000*footAt(floor, zz!), 0); o.scale.setScalar(s!); o.rotation.y = (r()-.5)*.8;
      box(o, P.shadow, 0, 6, 0, 84, 12, 60); loft(o, P.stone, [[12, 26, 26], [22, 19, 19], [96, 16, 16], [104, 30, 30], [110, 32, 32]], 1, 0, 0, 7);
      const t = new T.Group(); o.add(t); t.position.set(0, 124, 0); t.rotation.x = -.95; plate(t, P.ash, round(0, 0, 46, 12), -4, 8, 0); plate(t, P.bronze, [[-3, -30], [3, -30], [3, 26], [-3, 26]], 4, 3, 0);
      plate(t, P.bronze, [[0, 0], [34, 0], [0, 40]], 4, 3, 0).rotation.y = -Math.PI/2;
    });
    // A clipped tree at each edge of it, that nobody has clipped lately.
    for (const [u, s] of [[-.004, 1.1], [1.004, 1]] as const) {
      const t = k.pin(u, footAt(floor, 2.35), 2.35); t.scale.multiplyScalar(s); box(t, P.stone, 0, 34, 0, 116, 68, 80); box(t, P.ash, 0, 68, 1, 126, 9, 84);
      loft(t, P.moss, [[70, 12, 12], [96, 12, 12], [104, 60, 50], [180, 70, 58], [300, 54, 46], [420, 34, 30], [520, 12, 10], [548, 2, 2]], 1, .11, 0, 10);
      for (let i = 0; i<5; i++) rod(t, P.moss, [(r()-.5)*70, 170+i*62, 30], [(r()-.5)*150, 210+i*66, 40], 4, 1.4);
    }
    for (const p of k.perches) { const c = x(p.x), h = y(p.y)-walk; box(deck, P.stone, c, walk+h/2-2, -14, 420, h-4, 26); box(deck, P.ash, c, y(p.y)-4, -12, 436, 8, 30); box(deck, P.deep, c, walk+h*.4, 0, 400, 3, 2); }

    // ---- the sun going, low and from the right ----
    shine(k.back(-9), 1500, 420, [across(.86), 110, 0], [1, .52, .26], 's=.34*exp(-2.6*dot(q*vec2(.8,1.3),q*vec2(.8,1.3)))*(.8+.8*(texture2D(smog,st*.4).g-.5));', clock);
    shine(d, 640, 620, [0, up, 96], [1, .62, .32], 's=.2*smoothstep(1.,.3,length(q))*(.5+.5*q.x);', clock);
    return {
      play: {
        // It goes over backwards, all its length along the steps, and lies there.
        shadow(t) { const e = t<.75 ? (t/.75)**2.4 : 1-.05*Math.sin((t-.75)*4*Math.PI); fall.rotation.z = -1.52*e; fall.scale.set(1, 1-.18*e, 1); fall.position.set(26-190*e, 50+12*e, 106+6*e); },
      },
      idle(time) { clock.value = time; if (fall.rotation.z === 0) who.rotation.z = time === 0 ? 0 : .012*Math.sin(time*.8); },
    };
  },
};
export default set;
