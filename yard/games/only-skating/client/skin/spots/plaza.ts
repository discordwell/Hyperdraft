// The Plaza: a hundred white ledges laid out in rows, and in the middle of them a hill of the ones there was no room for.
// She rides the nearest. At noon somebody is up the hill washing it, under a sky with weather in it. `plaza-roped`: the
// same at closing time, when the lamps are lit and a brass stud has been let into every edge a board could take. The
// scratch she left has been given a frame, and a rope.

import * as T from 'three';
import { box, cord, egg, plate, rod } from '../materials.ts';
import { across, card, flat, footAt, letters, mixed, plain, ropes, shine, written } from '../museum.ts';
import { halo, sheet } from '../front-parts.ts';
import { P } from '../palette.ts';
import { masonry, type Tones } from '../stone.ts';
import type { SpotSet } from '../spot.ts';

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [0, 6], without: ['future:plinth-fields'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, late = k.id === 'plaza-roped', top = y(hero.y), walk = y(floor), clock = { value: 0 }, street = k.back(0);
    const lit = P.wick, air = late ? 0x4a3f58 : 0x86a0b2;
    // Noon falls on the tops; at closing it comes in under the roof from the right, along the ground.
    const tones = (n: number): Tones => { const m = (a: number) => mixed(a, late ? 0x6b5a68 : 0xb9b7a6, n); return late ? { top: m(0x8f7f92), face: m(0x7a6a80), end: m(0xd99a6e) } : { top: m(0xf2f3ec), face: m(0xb4bfc4), end: m(0x8b99a4) }; };
    /** The studs along an edge, once they have been round with the drill. */
    const studs = (p: T.Object3D, cx: number, h: number, z: number, w: number, gap: number): void => { if (late) for (let c = -w/2+gap/2; c<w/2; c += gap) { box(p, P.brass, cx+c, h+5, z-5, 11, 11, 12, 2); box(p, plain(0xf0c878), cx+c-1, h+9, z+1, 6, 3, 2); } };

    // ---- the pavement, and the ledge she is on ----
    k.ground(-.06, 1.06, floor, P.stone, P.pewter);
    for (let u = -.05; u<1.04; u += .105) box(deck, P.deep, x(u), walk-90, -7, 3, 170, 8);
    const end = .318, w = x(end)-x(-.06), m = (x(end)+x(-.06))/2, h = top-walk;
    box(deck, P.deep, m, walk+9, -34, w-46, 18, 52);
    // Hers has had wheels along it since this morning.
    const near = masonry(deck, air), blocks = [-.06, -.012, .098, .208, end]; blocks.slice(1).forEach((b, i) => near.block((x(blocks[i]!)+x(b))/2, walk+18, -31, x(b)-x(blocks[i]!)-1, h-18, 62, tones(.1*(i%2)), 1));
    studs(deck, m, top-3, 0, w, 74);
    const last = k.part(deck); box(last, lit, m, top-6, 3, w+4, 7, 3);

    // ---- the rest of the hundred ----
    const rows = [[1.1, .72, 150, 46], [-.8, .55, 138, 44], [-3.4, .47, 118, 38], [-6.6, .4, 96, 31], [-10.4, .33, 74, 25]] as const;
    rows.forEach(([z, , w1, h1], i) => {
      const g = k.back(z), foot = 500-1000*footAt(floor, z), gap = w1*1.62, row = masonry(g, air);
      for (let c = -1300+(i%2)*gap/2; c<1300; c += gap) if (i || c>-60) {
        const h1_ = h1*(.94+r()*.1); box(g, P.deep, c, foot+h1_*.07, 0, w1*.94, h1_*.16, 54); row.block(c, foot+h1_*.12, 0, w1, h1_*.88, 60, tones(r()*.5), i<2 ? .5 : 0, .16+i*.17); if (i<2) studs(g, c, foot+h1_, 30, w1, w1/3);
      }
      row.lay();
    });
    // The hill: tier on tier of them, and what they are kept clean with left on the way up.
    const z = .95, hill = k.pin(.412, footAt(floor, z), z), tiers = [[452, 74, [.27, .5, .23]], [360, 72, [.36, .42, .22]], [268, 70, [.24, .76]], [186, 150, [1]]] as const, glows: T.Group[] = [], pile = masonry(hill, air);
    let at = 0;
    tiers.forEach(([tw, th, cuts], i) => {
      const depth = 250-i*52, g = k.part(hill), front = depth/2+4; let c = -tw/2;
      box(hill, P.deep, 0, at+3, 0, tw-14, 7, depth-10);
      for (const q of cuts) { const one = tw*q; pile.block(c+one/2, at+5, (r()-.5)*7, one-2, th-5, depth, tones(r()*.45), i<2 ? .8 : .35, .06+i*.02); box(g, lit, c+one/2, at+th*.94, front+2, one-5, th*.1, 3); studs(hill, c+one/2, at+th-1, depth/2, one, one/Math.max(1, Math.round(one/62))); c += one; }
      glows.push(g); at += th;
    });
    pile.lay(); near.lay();
    glows.unshift(last);
    const warm = shine(hill, 760, 560, [0, 190, 140], [1, .72, .34], 's=.55*pow(max(0.,1.-length(q)),1.6);', clock);
    // A ladder up it, a bucket at the top, and the cloth over the edge: gone home by closing.
    const mop = k.part(hill) as T.Group; mop.visible = !late;
    const steps = new T.Group(); mop.add(steps); steps.position.set(168, 0, 150); steps.rotation.z = .22;
    for (const s of [-1, 1]) rod(steps, P.wood, [s*19, 0, 0], [s*15, 318, 0], 4);
    for (let i = 1; i<9; i++) box(steps, P.wood, 0, i*36, 0, 36, 5, 5);
    rod(mop, P.nickel, [16, at, 26], [16, at+34, 26], 15, 19); cord(mop, P.scrap, [[-3, at+32, 26], [16, at+56, 26], [35, at+32, 26]], 1.8, false); rod(mop, P.wood, [22, at+6, 26], [58, at+112, 20], 3); egg(mop, P.linen, 19, at+36, 26, 15, 9, 12);
    plate(mop, P.linen, [[-92, at+2], [-68, at+2], [-67, at-40], [-73, at-52], [-79, at-41], [-86, at-55], [-93, at-38]], 50, 3, 0);

    // ---- a board on its legs, where somebody has just been over it with a mop ----
    const wet = k.pin(.482, footAt(floor, 2.4), 2.4);
    if (!late) { for (const s of [-1, 1]) { const b = plate(wet, P.sulphur, [[-30, 0], [-22, 96], [22, 96], [30, 0]], 0, 3, 0); b.rotation.x = -s*.2; b.position.z = s*20; } written(wet, 46, 74, [0, 52, 14], (c) => { letters(c, 'WET', 23, 22, 28, 38, '#1b1c1f'); letters(c, 'STONE', 23, 50, 28, 38, '#1b1c1f'); }).rotation.x = -.2; }

    // ---- shadows, short and hard at noon, long at closing ----
    for (const [u, l] of [[.02, .3], [.55, .1], [.8, .1]] as const) flat(street, P.asphalt, floor, late ? [[u, 2.05], [u+l, 2.05], [u+l+.2, 2.7], [u+.2, 2.7]] : [[u, 1.95], [u+l, 1.95], [u+l, 2.1], [u, 2.1]], 1.6);
    for (const p of k.perches) { const c = x(p.x), up = y(p.y)-walk; box(deck, P.deep, c, walk+6, -16, 400, 12, 24); const s = masonry(deck, air); for (const q of [-1, 0, 1]) s.block(c+q*146, walk+10, -14, 144, up-10, 26, tones(.2+.1*q), .9); s.lay(); studs(deck, c, y(p.y)-3, 0, 430, 143); }

    // ---- her scratch, and what has been done about it ----
    const posts = late ? k.part(k.pin(.7, floor, 2.96)) : null;
    if (posts) {
      const f = k.pin(.262, .5-(walk+h*.5)/1000, 3.22);
      for (const [a, b] of [[0, 43], [0, -43]] as const) box(f, P.brass, a, b, 3, 142, 13, 10);
      for (const s of [-1, 1]) { box(f, P.brass, s*65, 0, 3, 13, 92, 10); box(f, P.bronze, s*65, 0, 9, 4, 74, 4); }
      for (let i = 0; i<7; i++) box(f, i%2 ? P.deep : P.asphalt, -8+r()*14, -12+i*5, 2, 60+r()*38, 1.5+r()*3, 2, 0, .16+r()*.05);
      written(f, 74, 26, [118, -18, 8], card(74, 26, 'UNTITLED'));
      const feet = [[.196, 16], [.332, 16]] as const;
      ropes(k.pin(.262, floor, 3.24), feet.map(([u, g]) => [(u-.262)*2300, 0, g]), 92, P.lip, 22);
      ropes(posts, [[-150, 0, 50], [150, 0, 50], [132, 8, -90], [-132, 8, -90]], 158, plain(0xa83246), 40, true);
    }
    // ---- the sky over the roof: noon's, with clouds as high as the war goes; and what is left of the sun ----
    const sky = k.back(-74);
    if (late) sheet(sky, 3400, 900, [0, 210, 0], clock, false, `
      float up=st.y, n=puff(vec2(st.x*2.+time*.001,up*4.6))+.4*puff(vec2(st.x*5.,up*13.)), band=smoothstep(.02,.4,n+.32-up*.7);
      vec3 far=mix(vec3(1.,.42,.2),vec3(.2,.13,.33),smoothstep(.1,.72,up)); float s=length((st-vec2(.735,.3))*vec2(3.78,1.)); far+=vec3(1.,.62,.22)*(.9*exp(-s*5.)+1.6*(1.-smoothstep(.075,.085,s)));
      c=mix(far,mix(vec3(.96,.36,.24),vec3(.13,.09,.2),smoothstep(-.05,.35,n+up*.4-.1)),band*.86); a=1.;`);
    else sheet(sky, 3400, 900, [0, 210, 0], clock, false, `
      float up=st.y; vec2 u=vec2(st.x*.85+time*.0009,up*.52+.1), v=u+vec2(-.012,.035);
      float n=texture2D(smog,u*.5,3.).b+.5*texture2D(smog,u*1.2+.3,2.).b+.2*texture2D(smog,u*3.1,1.5).b-.85, m=texture2D(smog,v*.5,3.).b+.5*texture2D(smog,v*1.2+.3,2.).b+.2*texture2D(smog,v*3.1,1.5).b-.85;
      vec3 far=mix(vec3(.56,.71,.78),vec3(.16,.34,.52),smoothstep(.05,.85,up)); float body=smoothstep(-.06,.2,n+.05-.3*abs(up-.5)), under=smoothstep(-.1,.14,n-m+.03);
      c=mix(far,mix(vec3(.42,.52,.6),vec3(.88,.9,.89),under),body*.92); float s=length((st-vec2(.3,.86))*vec2(3.78,1.)); c+=vec3(1.,.95,.8)*(.7*exp(-s*4.5)+1.2*(1.-smoothstep(.05,.07,s))); a=1.;`);
    // Lamps on posts between the rows, lit for whoever locks up.
    if (late) for (const [u, d] of [[.292, -.1], [.552, -1.4], [.665, -.1], [.8, -1.4], [.945, -.1]] as const) {
      const g = k.pin(u, footAt(floor, d), d); rod(g, P.deep, [0, 0, 0], [0, 270, 0], 5, 4); box(g, P.deep, 0, 8, 0, 34, 16, 34, 3); box(g, P.brass, 0, 270, 0, 20, 6, 20); egg(g, plain(0xffe2a8), 0, 292, 0, 20, 20, 20); halo(g as Parameters<typeof halo>[0], 150, [0, 292, 24], '1.,.62,.28', clock, .75);
      halo(g, 120, [0, 4, 30], '1.,.55,.22', clock, .35).scale.y = .22;
    }
    const hush = k.back(-11.5);
    // The far wall of the place, and the one door in it.
    box(hush, late ? P.dusk : P.slate, 0, 44, 0, 2700, 70, 10); box(hush, P.pewter, 0, 80, 4, 2700, 6, 14);
    for (let i = -8; i<=8; i++) box(hush, P.stone, i*160, 48, 8, 16, 78, 14);

    const show = (t: number) => { glows.forEach((g, i) => { g.visible = t*6>i+.001; }); warm.visible = t>.01; warm.material.uniforms['push']!.value = t; };
    show(0);
    const rise = (t: number) => { if (posts) { const e = 1-(1-t)**3; posts.visible = t>0; posts.position.y = -200*(1-e); } };
    rise(0);
    return {
      play: late ? { rope(t, where) { if (where) k.move(posts!.parent as T.Group, where); rise(t); } } : { ledges: show },
      idle(time) { clock.value = time; },
    };
  },
};
export default set;
