// The Field Kitchen: the washing-up. An army has eaten here and nobody has done it, so the pots stand as high as the
// house they were cooked in, and there is no clean one left for whoever comes next. She rides the rim of the sink. Land on
// them and the whole pile goes over along the row; with nothing to eat out of, nobody else comes for his dinner.

import * as T from 'three';
import { box, cord, egg, mesh, ring, rod, type Paint, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';
import { bank, halo, leaned, plume, push, sheet, turned, words, type Clock, type Group } from '../front-parts.ts';

const STEW = 0x6e4322, STEW_LIT = 0x8d5a2e, ENAMEL = 0x8fa3ad, WHITE = 0xc9cdc2, COPPER = 0x9a5f3c, FOAM = 0xb9c6c6, RIM = 0x2c4668;

/** A pan seen from its side: straight walls, a rolled rim, what was in it down the outside. `long`: a handle, out to that side. */
function pan(p: T.Object3D, dye: Paint, w: number, h: number, r: () => number, o: { readonly rim?: Paint; readonly long?: number; readonly ears?: boolean; readonly belly?: number; readonly over?: boolean } = {}): void {
  const g = new T.Group(); p.add(g); if (o.over) { g.rotation.z = Math.PI; g.position.y = h; }
  const b = o.belly ?? 0;
  turned(g, dye, [[0, 0], [w*.86, 0], [w*.98, h*.1], [w*(1+b), h*.45], [w, h*.94]], 22); turned(g, o.rim ?? P.shadow, [[w, h*.92], [w*1.05, h*.94], [w*1.05, h], [w*.9, h]], 22); turned(g, P.deep, [[w*.9, h*.985], [0, h*.985]], 22);
  if (o.ears) for (const s of [-1, 1]) cord(g, o.rim ?? P.iron, [[s*w*.98, h*.84, 14], [s*w*1.24, h*.8, 16], [s*w*1.26, h*.62, 16], [s*w*.98, h*.58, 14]], w*.055);
  if (o.long !== undefined) { rod(g, P.iron, [Math.sign(o.long)*w*.96, h*.8, 20], [o.long, h*.9, 30], 8, 6); ring(g, P.iron, o.long+Math.sign(o.long)*12, h*.9, 30, 11, 3.5); }
  for (let i = 0; i<4; i++) { const a = -.95+i*.55+r()*.4, l = h*(.25+r()*.5), q = w*1.02; cord(g, r()<.5 ? STEW : STEW_LIT, [[Math.sin(a)*q*1.03, h*.97, Math.cos(a)*q*1.03], [Math.sin(a)*q*(1+b), h*.97-l*.6, Math.cos(a)*q*(1+b)], [Math.sin(a)*q*(1+b), h*.97-l, Math.cos(a)*q*(1+b)]], 4+r()*5, false); }
  // Chips down to the iron.
  for (let i = 0; i<5; i++) { const a = (r()-.5)*2.2, q = 4+r()*9; egg(g, P.tomb, Math.sin(a)*w*(1+b*.8), h*(.15+r()*.6), Math.cos(a)*w*(1+b*.8), q, q*.8, 3).rotation.y = a; }
}
/** Plates, as they were put down. */
function plates(p: T.Object3D, w: number, n: number, r: () => number): void {
  for (let i = 0; i<n; i++) { const at = turned(p, i%3 ? P.wax : WHITE, [[w*.5, 0], [w*.62, 3], [w, 13], [w, 17], [w*.55, 10], [0, 9]], 20); at.position.set((r()-.5)*w*.22, i*13, (r()-.5)*8); at.rotation.z = (r()-.5)*.05; }
  egg(p, STEW, w*.7, n*13+4, 20, 24, 5, 12);
}

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [180, -44], without: ['future:tracked-battery', 'future:searchlight', 'future:drop-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor);

    // ---- the sink: its rolled rim, and as much of its front as shows ----
    const l = -.06, e = .322, w = x(e)-x(l), m = x((l+e)/2);
    box(deck, WHITE, m, top-8, -18, w, 16, 44, 7); box(deck, P.edge, m, top-2, 3, w-10, 4, 8); box(deck, RIM, m, top-18, 5, w-6, 5, 6);
    box(deck, P.deep, m, top-26, -12, w-20, 8, 30);
    const tub = k.pin((l+e)/2, .5, 2.55) as Group, W = 505, rim = -118;
    // Its belly: rows of the outline from the rim down, bent out where the light catches it.
    const geo = new T.CylinderGeometry(1, 1, 2*W, 40, 1, true, -.2, 2.2).rotateZ(Math.PI/2); geo.scale(1, 260, 90); mesh(tub, ENAMEL, geo, 0, rim-262, -40);
    box(tub, ENAMEL, 0, rim-420, 40, 2*W, 300, 20);
    for (let i = 0; i<11; i++) { const c = -430+r()*860, h = 40+r()*170, q = 6+r()*15; egg(tub, P.tomb, c, rim-h, 52+Math.sqrt(Math.max(0, 1-((h-60)/300)**2))*2, q, q*(.5+r()*.6), 5); }
    // The plug, out, on its chain; and what ran over.
    for (let i = 0; i<9; i++) ring(tub, P.brass, 212+i*2.4, rim-10-i*13, 58, 6, 2).rotation.y = i%2 ? 1.2 : 0; turned(tub, P.rubber, [[16, 0], [24, 8], [21, 22], [8, 26]], 14).position.set(236, rim-150, 60);
    for (const [c, h, q] of [[-330, 70, 5], [-318, 40, 4], [-150, 104, 6], [66, 60, 5], [336, 120, 7], [350, 66, 4]] as const) { cord(tub, STEW, [[c, rim, 58], [c, rim-h*.5, 60], [c, rim-h, 60]], q, false); egg(tub, STEW, c, rim-h, 60, q*1.4, q*2, q); }
    // Suds, heaped at both ends of her and over the front, never behind her wheels.
    const suds = (g: Group, w: number, h: number, cx: number, cy: number, hill: string): void => push(sheet(g, w, h, [cx, cy, 0], clock, false, `
      vec2 p=st*vec2(${w.toFixed(1)},${h.toFixed(1)}); c=vec3(.36,.44,.46);
      for(int i=0;i<4;i++){ float s=74.-float(i)*17.; vec2 g=p/s+float(i)*3.7, id=floor(g); vec4 h=fract(sin(vec4(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9)),dot(id,vec2(71.7,97.3)))+float(i)*9.7)*43758.5); vec2 f=fract(g)-.5-(h.xy-.5)*.7; float d=length(f)/(.26+.36*h.z);
        vec2 at=((id+.5+(h.xy-.5)*.7-float(i)*3.7)*s)/vec2(${w.toFixed(1)},${h.toFixed(1)}), k=at*2.-1.; if(d<1. && ${hill}){ a=1.; float up=sqrt(1.-d*d); c=vec3(.3,.37,.4)+vec3(.5,.52,.5)*clamp(dot(normalize(vec3(f/.6,up)),normalize(vec3(-.55,.75,.4))),0.,1.)+.25*smoothstep(.16,.0,length(f-vec2(-.13,.16))); } }`), 1);
    suds(k.pin(.262, hero.y, 2.5) as Group, 230, 130, 0, 58, 'at.y<.86*(1.-k.x*k.x)'); suds(k.pin(-.004, hero.y, 2.5) as Group, 260, 170, 0, 76, 'at.y<.9*(1.-k.x*k.x)'); suds(k.pin(.036, hero.y, 3.24) as Group, 150, 190, 0, -84, 'abs(k.x)<.86*sqrt(at.y)');
    // Water nobody would put a hand in.
    const wet = k.pin((l+e)/2, hero.y, 2.1) as Group; box(wet, 0x4c4a36, 0, 2, 0, 1150, 5, 200);
    // The tap over it, still running.
    const tap = k.pin(.055, hero.y+.03, 2.2) as Group; rod(tap, P.rubbed, [0, 0, 0], [0, 330, 0], 19, 17); for (const h of [40, 262]) turned(tap, P.brass, [[27, 0], [30, 8], [27, 18], [18, 22]], 14).position.y = h;
    mesh(tap, P.rubbed, new T.TorusGeometry(74, 17, 8, 18, Math.PI), 74, 330, 0); rod(tap, P.rubbed, [148, 330, 0], [148, 282, 0], 17, 21, 10); box(tap, P.brass, 0, 296, 22, 92, 13, 13); for (const s of [-1, 1]) egg(tap, P.brass, s*48, 296, 22, 13, 13, 13);
    const run = sheet(tap, 34, 300, [148, 134, 6], clock, false, 'float n=puff(vec2(st.x*.5,st.y*2.6+time*2.4)); c=mix(vec3(.3,.38,.4),vec3(.78,.86,.86),.5+n); a=.62*(1.-smoothstep(.3,.62+n*.4,abs(q.x)));');

    // Off it: the draining board, grooved, down to the floor.
    const a = [x(e-.004), top-4] as const, b = [x(.44), walk] as const, turn = Math.atan2(b[1]-a[1], b[0]-a[0]), long = Math.hypot(b[0]-a[0], b[1]-a[1]);
    box(deck, P.bark, (a[0]+b[0])/2, (a[1]+b[1])/2-8, -22, long+6, 14, 56, 0, turn); for (let i = 0; i<4; i++) box(deck, P.hide, (a[0]+b[0])/2, (a[1]+b[1])/2-1, -40+i*13, long, 4, 6, 0, turn);
    box(deck, P.scrap, x(.392), (walk-140)/2+(top-60)/2-30, -34, 60, 110, 30);

    // ---- the washing-up, three storeys of it, each put down on the last by somebody in a hurry ----
    const heap = k.pin(.384, .742, 1.15) as Group;
    const low = k.part(heap) as Group, middle = k.part(heap) as Group, high = k.part(heap) as Group;
    const put = (g: T.Object3D, c: number, h: number, tilt: number, z = 0): T.Group => { const n = new T.Group(); n.position.set(c, h, z); n.rotation.z = tilt; g.add(n); return n; };
    pan(put(low, 0, 0, 0), P.nickel, 176, 96, r, { ears: true, over: true, rim: P.steel }); pan(put(low, -10, 94, .035), ENAMEL, 138, 152, r, { ears: true, rim: RIM });
    plates(put(low, -2, 246, -.03), 104, 5, r); pan(put(low, 214, 0, -.05, -30), P.tomb, 74, 84, r, { belly: .16, ears: true }); plates(put(low, -218, 0, .02, 30), 66, 4, r); pan(put(low, -214, 50, .12, 30), COPPER, 52, 44, r, { long: -128 });
    // From here up it leans, and each piece turns with what is under it.
    middle.position.set(16, 311, 0); high.position.set(66, 530, 0);
    pan(put(middle, 0, 0, -.07), COPPER, 112, 84, r, { long: -246, rim: P.scrap }); pan(put(middle, 26, 80, .06), P.tomb, 92, 98, r, { belly: .22, ears: true }); plates(put(middle, 34, 178, -.11), 88, 3, r);
    const colander = put(high, 0, 0, -.09); pan(colander, WHITE, 84, 58, r, { over: true, ears: true, rim: 0x8c3b34 }); for (let i = 0; i<18; i++) { const q = -1+(i%6)*.4, h = 12+Math.floor(i/6)*15; egg(colander, P.deep, Math.sin(q)*84, h, Math.cos(q)*84, 4, 4, 3); }
    pan(put(high, 14, 56, .05), P.shadow, 118, 18, r, { long: 252 }); pan(put(high, 30, 74, -.16), ENAMEL, 58, 62, r, { long: -138, rim: RIM }); const cup = put(high, 44, 132, .1); turned(cup, 0x3f4239, [[52, 0], [44, 10], [32, 14], [28, 34], [12, 44], [0, 46]], 16);
    // Ladles and forks stood in whatever would hold them.
    for (const [g, c, h, to, z] of [[low, -96, 236, -152, 40], [low, 98, 230, 170, 30], [middle, -58, 176, -120, 40], [high, 62, 130, 104, 20]] as const) { rod(g, P.nickel, [c, h, z], [to, h+112, z], 5); egg(g, P.nickel, to+(to>c ? 6 : -6), h+120, z, 19, 23, 9, to>c ? -.4 : .4); }

    // ---- over them: a gantry with two lamps on it, and what is still clean by its hook ----
    const over = k.pin(.31, .5, .2) as Group; box(over, P.shadow, 170, 418, 0, 1240, 22, 30); for (const c of [-420, 560]) { box(over, P.shadow, c, 60, -20, 26, 740, 26); for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(c+s*48, 372, -10); g.rotation.z = s*.8; over.add(g); box(g, P.shadow, 0, 0, 0, 14, 130, 14); } }
    for (const [c, h] of [[-40, 372], [440, 384]] as const) { rod(over, P.deep, [c, 418, 10], [c, h, 10], 3); turned(over, P.fern, [[54, 0], [50, 8], [16, 34], [12, 44]], 16).position.set(c, h-36, 10); egg(over, P.wick, c, h-36, 14, 17, 13, 17); halo(over, 150, [c, h-44, 30], '1.,.62,.24', clock, .7); }

    // ---- where they eat ----
    k.ground(.43, 1.06, floor, P.shadow, P.scrap); for (let u = .445; u<1.05; u += .031) { box(deck, P.tomb, x(u), walk-10, 4, 54, 16, 12, 5, (r()-.5)*.05); if (r()<.2) { box(deck, WHITE, x(u)+12, walk-14, 12, 44, 5, 8, 0, .12); egg(deck, STEW_LIT, x(u)+20, walk-17, 12, 26, 4, 5); } }
    for (const p of k.perches) { const h = y(p.y)-walk; box(deck, P.bark, x(p.x), y(p.y)-7, -16, 384, 14, 36); box(deck, P.rubbed, x(p.x), y(p.y)-2, 3, 384, 4, 4); for (const s of [-1, 1]) for (const t of [-1, 1]) { const g = new T.Group(); g.position.set(x(p.x)+s*128, walk+h/2-7, -14); g.rotation.z = t*.6; deck.add(g); box(g, P.tomb, 0, 0, 0, 15, h*1.05, 14); } }
    const mess = k.back(-1.5); for (const c of [250, 640, 1040]) { box(mess, P.shadow, c, -136, 0, 310, 14, 60); box(mess, P.shadow, c, -182, 50, 290, 9, 26); for (const s of [-1, 1]) box(mess, P.shadow, c+s*120, -190, 0, 14, 110, 50); }
    // More of it wherever there was room.
    for (const [c, h, n] of [[190, -128, 5], [300, -128, 3], [600, -128, 7], [720, -128, 4], [990, -128, 6], [1100, -128, 3]] as const) for (let i = 0; i<n; i++) turned(mess, i%2 ? P.shadow : P.slate, [[24, 0], [38, 6], [40, 17], [34, 19]], 10).position.set(c+(r()-.5)*12, h+i*17, 10);
    // The board. It has been wiped, but not lately.
    const menu = k.pin(.962, .49, 2.4) as Group; for (const s of [-1, 1]) box(menu, P.bark, s*76, -60, -14, 14, 480, 14, 0, s*.05); const slate = leaned(menu, 0, 60, 0, .3, -.03); box(slate, P.bark, 0, 0, -6, 190, 244, 8); box(slate, P.deep, 0, 0, 0, 170, 224, 6); words(slate, P.wax, 'STEW', 0, 76, 5, 38, r); words(slate, P.wax, 'OR', 0, 28, 5, 24, r); words(slate, P.wax, 'STEW', 0, -20, 5, 38, r); box(slate, P.wax, 0, -52, 5, 130, 4, 2); words(slate, P.chalk, 'NO CREDIT', 0, -80, 5, 19, r);

    // ---- the hour: steam off the water ----
    const s1 = plume(k.pin(.05, .52, .6), 520, 520, [0, 0, 0], clock, '.24,.27,.29', '.66,.68,.66', .55, .24, 1), s2 = plume(k.pin(.27, .56, .9), 300, 460, [0, 0, 0], clock, '.26,.29,.3', '.7,.72,.7', .45, .2, 2);
    bank(k.back(-.6), 2800, 200, [0, -170, 0], clock, '.24,.28,.29', .55);

    // ---- when it goes: a wave of crockery along the ground behind them, and what is left lying ----
    const wave = Array.from({ length: 5 }, (_, i) => { const g = k.part(k.pin([.5, .6, .735, .83, .955][i]!, .738, 1.5)) as Group; for (let j = 0; j<4; j++) { const at = put(g, (j-1.5)*74+(r()-.5)*30, 26+r()*20, r()*2-1+j, (r()-.5)*60), q = 58+r()*26; if (j === i%4) pan(at, [COPPER, ENAMEL, P.tomb, P.nickel, ENAMEL][i]!, q, q*1.1, r, { long: q*2.4 }); else if (j%2) turned(at, P.wax, [[q*.4, 0], [q*.86, 12], [q*.82, 16], [0, 8]], 14); else pan(at, [P.tomb, COPPER, ENAMEL][(i+j)%3]!, q*.7, q*.8, r, { ears: true }); } g.visible = false; return g; });
    const splash = sheet(k.pin(.56, .56, 1.6), 1100, 560, [0, 0, 0], clock, false, 'float n=puff(st*2.4-vec2(push*.5,push*.3)), d=length(q*vec2(1.,1.15)); a=.5*sin(min(1.,push)*3.1416)*(1.-smoothstep(.25,.95,d+n*.5)); c=mix(vec3(.22,.21,.19),vec3(.68,.68,.62),.5+n);'); push(splash, 0);

    const ease = (t: number): number => t*t*(3-2*t), part = (t: number, from: number, to: number): number => Math.min(1, Math.max(0, (t-from)/(to-from)));
    /** A storey as it comes down: over about its own foot, out along the row, and flat on the ground. */
    const fall = (g: Group, h: number, c: number, t: number, to: number, spin: number): void => { const q = t*t; g.position.set(c+to*t, h*(1-q)+60*Math.sin(Math.min(1, t*1.6)*Math.PI)*(1-t), 0); g.rotation.z = -spin*ease(t); };
    return {
      play: { pots(t) {
        // It has been about to for days: the top leans, and then all of it.
        const lean = part(t, 0, .26);
        const c = part(t, .2, .62), d = part(t, .26, .7), f = part(t, .34, .8);
        fall(high, 530, 66+70*lean*lean, c, 620, 2.2); if (c === 0) high.rotation.z = -.22*lean*lean; fall(middle, 311, 16+26*lean*lean, d, 400, 1.75); if (d === 0) middle.rotation.z = -.1*lean*lean; fall(low, 0, 0, f, 90, .14);
        if (c>=1) high.position.y = 74; if (d>=1) middle.position.y = 92;
        // The rest goes over their heads and comes down the length of the row, some for each.
        wave.forEach((g, i) => { const q = part(t, .3+i*.05, .62+i*.08), from = -(140+i*190); g.visible = q>0; g.position.set(from*(1-q), 430*(1-q)+(250+i*30)*4*q*(1-q)*.8+(q>=1 ? 14*Math.abs(Math.sin(part(t, .62+i*.08, .8+i*.05)*Math.PI*2))*(1-part(t, .62+i*.08, .8+i*.05)) : 0), 0); g.rotation.z = (1-q)*(5+i); });
        push(splash, part(t, .3, .95));
      } },
      idle(time) { clock.value = time; push(run, 1); push(s1, 1); push(s2, 1); },
    };
  },
};
export default set;
