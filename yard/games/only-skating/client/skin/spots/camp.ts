// The Camp: the old highway, and across all four of its lanes the pot; in the Two Brothers' runs a plank over an oil drum is
// where that was. There was a sign for it already. She rides the middle rail; Cook stands in the outside lane. Behind him, as
// far as there is road, everybody else's fires.

import * as T from 'three';
import { box, cord, egg, loft, plate, ring, rod, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import { eased } from '../../plank.ts';
import { DIPS, TIPPED, TIPS, tipsFor } from '../../tips.ts';
import { plankOver } from '../brothers.ts';
import { DRAWN_SHARE } from '../../shape.tsx';
import type { Where } from '../../spot-play.ts';
import type { Kit, Made, SpotSet } from '../spot.ts';
import { bank, flames, halo, leaned, plume, push, sheet, strip, words, type Clock, type Group } from '../front-parts.ts';

const RUST = 0x5b3a2a, BLUE = 0x24507a;
/** A crash barrier's section, its top edge at 0. */
const RAIL: readonly XY[] = [[0, 0], [11, -9], [11, -23], [-3, -34], [11, -45], [11, -59], [0, -68], [-5, -66], [4, -57], [4, -46], [-9, -34], [4, -22], [4, -11], [-5, -2]];

/** The pot, on its fire: what stands across the road in Suet's fight and in no other. */
function dinner(k: Kit, clock: Clock): Made {
  const { r } = k;
  // ---- the pot ----
  // It stands on its fire until somebody tips it; then it goes over to the right and rolls out over them, and the next is pushed in the way it went.
  // Where a landing goes on into the next ones, those have stood behind it: each comes up into its place as the one before goes over, and goes over it.
  const stand = k.pin(.398, .73, .1) as Group, pot = k.part(stand) as Group, W = 372, G = 26;
  const shell = (pot: Group): void => {
    loft(pot, RUST, [[G, 210, 180], [G+26, 296, 250], [G+92, W*.97, 310], [G+190, W, 320], [G+300, W*.985, 315], [G+372, W*.95, 300]], 1, 0, 0, 44);
    loft(pot, P.tomb, [[G+362, W*.97, 306], [G+372, W*1.05, 332], [G+392, W*1.05, 332], [G+398, W*.97, 306]], 1, 0, 0, 44);
    for (const h of [G+176, G+274]) { const hoop = ring(pot, P.iron, 0, h, 0, W*1.003, 8, true); hoop.scale.y = .868; }
    for (const s of [-1, 1]) cord(pot, P.iron, [[s*W*.93, G+340, 90], [s*(W+70), G+330, 90], [s*(W+80), G+210, 90], [s*W*.97, G+190, 90]], 20);
  };
  shell(pot);
  // Plates off lorries, tanks and one bus, riveted round it in rows.
  for (const [h, n, off] of [[G+128, 11, 0], [G+226, 11, .5], [G+322, 11, .2]] as const) { for (let i = 0; i<n; i++) { const t = -1.36+(i+off)*.27; if (t>1.4) continue; const g = new T.Group(); g.position.set(Math.sin(t)*W*.985, h, Math.cos(t)*318); g.rotation.y = t; pot.add(g); box(g, [P.tomb, RUST, P.scrap, P.iron, P.hide][Math.floor(r()*5)]!, 0, (r()-.5)*8, 0, 92, 84+r()*12, 14, 2, (r()-.5)*.05); for (const c of [-36, 0, 36]) for (const e of [-36, 36]) egg(g, P.rubbed, c, e, 9, 4.4); } }
  const no = k.part(pot, -20, G+222, 334) as Group; box(no, P.sulphur, 0, 0, 0, 150, 40, 5, 2, .03); words(no, P.deep, 'BUS LANE', 0, 0, 4, 21, r);
  // A ladder to see if it is done, and what has come over the side.
  for (const c of [150, 192]) rod(pot, P.bark, [c+50, -4, 420], [c, G+430, 338], 6); for (let i = 1; i<11; i++) { const t = i/11; rod(pot, P.wood, [200-50*t, -4+(G+434)*t, 422-82*t], [242-50*t, -4+(G+434)*t, 422-82*t], 5); }
  for (const [t, l] of [[-1.05, 120], [-.62, 210], [-.3, 90], [.16, 150], [.86, 230], [1.12, 80]] as const) { const c = Math.sin(t)*W*1.02, z = Math.cos(t)*334; cord(pot, 0x74451f, [[c, G+392, z], [c, G+392-l*.6, z+4], [c, G+392-l, z+3]], 12, false); egg(pot, 0x74451f, c, G+390-l, z+3, 16, 25, 13); }
  // What is in it that would not fold: a signpost, a mast, a leg of something, a wheel still turning.
  rod(pot, P.nickel, [-190, G+360, 0], [-236, G+520, 0], 8); plate(pot, P.lip, [[-272, 540], [-224, 556], [-198, 512], [-246, 496]], 8, 5, 1); rod(pot, P.bark, [70, G+350, -60], [118, G+590, -60], 11, 8); box(pot, P.bark, 110, G+556, -60, 120, 11, 11, 0, -.2);
  cord(pot, P.bruise, [[-60, G+380, 40], [-84, G+470, 40], [-30, G+520, 50]], 26); egg(pot, P.bruise, -14, G+528, 52, 38, 21, 22, .3);
  const wheel = k.part(pot, 236, G+430, 60) as Group; ring(wheel, P.rubber, 0, 0, 0, 52, 15); rod(wheel, P.nickel, [0, 0, -9], [0, 0, 9], 15); for (let i = 0; i<5; i++) { const t = i*Math.PI*.4; rod(wheel, P.nickel, [0, 0, 0], [Math.cos(t)*46, Math.sin(t)*46, 0], 5); }

  // The others: the same, with fewer plates on them and what has boiled over down their front, each bigger than the last.
  const others = Array.from({ length: Math.max(...Object.values(TIPPED))-1 }, (_, n) => {
    const g = k.part(stand) as Group; shell(g); g.scale.setScalar(1+.05*(n+1)); g.visible = false;
    for (let i = 0; i<7; i++) { const t = -1.2+i*.4, h = G+[128, 226, 322][(i+n)%3]!, at = new T.Group(); at.position.set(Math.sin(t)*W*.985, h, Math.cos(t)*318); at.rotation.y = t; g.add(at); box(at, [P.scrap, P.tomb, P.hide, P.iron][(i+n)%4]!, 0, 0, 0, 112, 88, 14, 2, ((i*7+n*3)%5-2)*.016); for (const c of [-46, 46]) for (const e of [-34, 34]) egg(at, P.rubbed, c, e, 9, 4.4); }
    for (const [t, l] of [[-.8, 150], [-.1, 240], [.42, 110], [.95, 190]] as const) { const c = Math.sin(t+n*.13)*W*1.02, z = Math.cos(t+n*.13)*334; cord(g, 0x74451f, [[c, G+392, z], [c, G+392-l*.6, z+4], [c, G+392-l, z+3]], 14, false); egg(g, 0x74451f, c, G+390-l, z+3, 18, 28, 13); }
    return g;
  });

  // ---- under it: the bus the plates came off, and tyres, burning ----
  for (let i = 0; i<17; i++) { const c = -360+i*45+(r()-.5)*24; ring(stand, P.rubber, c, 6+r()*16, 260+r()*110, 24, 11, r()<.5); } for (let i = 0; i<12; i++) box(stand, i%3 ? P.tomb : P.bark, -330+i*60, 22, 250, 20, 96, 20, 0, (r()-.5)*1.3);
  const fire = flames(k.pin(.398, .7, .75), 900, 170, [0, 0, 0], clock, 4.4, 2), low = flames(k.pin(.398, .735, 1.3), 1000, 110, [0, 0, 0], clock, 6, 7), under = halo(k.pin(.398, .68, .9), 620, [0, 0, 0], '1.,.36,.07', clock, .62); push(low, .9);
  const s1 = plume(k.pin(.37, .06, -.4), 780, 520, [0, 0, 0], clock, '.2,.12,.1', '.72,.44,.28', .62, .3, 5);

  // ---- over it goes, and what was in it over the road ----
  // Each brings a wave of its own along the ground and throws up what it lands in, more than the last.
  const row = [pot, ...others], soup = row.map((_, n) => { const g = k.part(k.pin(.398, .742, 1.1), 0, 0, 0) as Group; egg(g, 0x74451f, 0, 0, 0, 900, 26+9*n, 60); egg(g, 0x9a5c26, -40, 9+6*n, 10, 700, 20+8*n, 44); g.visible = false; return g; });
  const thrown = row.map((_, n) => { const m = sheet(k.pin(.7, .742, 1.4), 1500, 640, [0, 300, 0], clock, false, `
    vec2 p=st*vec2(1500.,640.);
    for(int i=0;i<${12+4*n};i++){
      vec4 h=fract(sin((float(i)+${(n*7.3).toFixed(1)})*vec4(12.99,78.23,37.72,93.99))*43758.5);
      vec2 v=vec2(-300.+1050.*h.x,${520+90*n}.+520.*h.y), at=vec2(560.+320.*h.z,14.)+v*push-vec2(0.,1250.*push*push), way=normalize(v-vec2(0.,2500.*push));
      float R=(9.+${15+4*n}.*h.w*h.w)*(1.15-.5*push); vec2 d=p-at; d=vec2(dot(d,way)*.62,dot(d,vec2(-way.y,way.x)))/R; float l=dot(d,d);
      if(l<1.){ a=1.; vec2 o=mat2(way.x,way.y,-way.y,way.x)*d; c=mix(vec3(.2,.1,.05),vec3(.76,.44,.19),clamp(dot(vec3(o,sqrt(1.-l)),normalize(vec3(-.5,.75,.45))),0.,1.)); }
    }`); m.visible = false; return m; });
  const EDGE = 250, OUT = 2000, PUSHED = .5, BEHIND = 170;
  const lean = (pot: Group, angle: number, across: number, back = 0): void => {
    // About the edge it goes over on, which stays on the road.
    const s = pot.scale.x; pot.rotation.z = angle;
    pot.position.set(across+(EDGE-EDGE*Math.cos(angle)+G*Math.sin(angle))*s, (G-EDGE*Math.sin(angle)-G*Math.cos(angle))*s, -back);
  };
  // Whoever rides on under it has it tipped to her side: what is in it comes over the rim in one gush, over her head and shoulders, and runs off them.
  const DIP = .2, rim = EDGE+(W*1.05-EDGE)*Math.cos(DIP)+398*Math.sin(DIP), high = G+398*Math.cos(DIP)-(W*1.05-EDGE)*Math.sin(DIP)-1000*(.73-k.hero.y);
  const bath = sheet(k.pin(k.hero.x, k.hero.y, 3.7), 950, 640, [145, 120, 0], clock, false, `
    vec2 p=st*vec2(950.,640.)-vec2(330.,200.), on=vec2(-14.,176.), slope=vec2(0.); float f=0., bit=0.;
    for(int i=0;i<90;i++){
      vec4 h=fract(sin(float(i)*vec4(12.99,78.23,37.72,93.99)+4.1)*43758.5);
      float u=(push-.38*float(i)/90.-.05*h.w)/(.2+.07*h.z); if(u<=0.) continue;
      float R, w=(u-1.)*.56, thin=.42; vec2 at, v;
      if(u<1.){ vec2 a0=vec2(rim+30.-70.*h.x,${(high-24).toFixed(1)}+50.*h.y), a1=on+vec2(120.*(h.x-.5),30.*(h.y-.5)); float up=60.+.2*rim+230.*h.y; at=mix(a0,a1,u)+vec2(0.,up*u*(1.-u)); v=a1-a0+vec2(0.,up*(1.-2.*u)); R=(9.+15.*h.w*h.w)*(.8+.4*u); }
      else if(h.z<.5){ at=on+vec2((h.x-.5)*(120.+60.*min(1.,w*4.)),-90.*w-360.*w*w*(.5+h.y)); v=vec2(0.,-1.); R=(12.+13.*h.w)*(1.-.5*smoothstep(.1,.9,w)); }
      else { v=vec2((h.x-.5)*900.,90.+520.*h.y); at=on+v*w-vec2(0.,1000.*w*w); v.y-=2000.*w; R=(6.+13.*h.w*h.w)*(1.-.3*w); thin=.6; }
      v=normalize(v); vec2 d=p-at; d=vec2(dot(d,v)*thin,dot(d,vec2(-v.y,v.x)))/R; float g=1.7*exp(-1.6*dot(d,d)); f+=g; slope+=g*(mat2(v.x,v.y,-v.y,v.x)*d)/R;
      if(h.y>.86) bit=max(bit,smoothstep(.34,.22,dot(d,d)));
    }
    f+=.6*puff(p*.0035+vec2(0.,push*2.6))*min(1.,f); a=smoothstep(.5,.6,f)*.94;
    vec3 n=normalize(vec3(slope*20./max(f,.6),1.)); float lit=clamp(dot(n,normalize(vec3(-.4,.75,.5)))+.4*puff(p*.004+vec2(.4,push*2.6)),0.,1.);
    c=mix(mix(vec3(.3,.11,.02),vec3(.85,.47,.13),lit*lit),mix(vec3(.4,.27,.14),vec3(.86,.74,.5),lit),bit)+vec3(.6,.5,.32)*pow(max(0.,dot(n,normalize(vec3(-.3,.62,.72)))),24.);`, { rim: 126 }); bath.visible = false;
  let gone = false, brought = Number.NaN, hot = 0;
  /** He dips her in the one that hangs: how far along that is. */
  const dip = (t: number): void => {
    const ms = t*DIPS.ms, over = DIPS.lid+DIPS.over, back = (ms-over-160)/(DIPS.ms-over-160);
    const angle = ms <= DIPS.lid*.7 ? 0 : ms < over ? DIP*((ms-DIPS.lid*.7)/(over-DIPS.lid*.7))**1.6 : back <= 0 ? DIP : DIP*Math.max(0, 1-back*1.7)**2-.022*Math.sin(Math.max(0, back-.59)/.41*Math.PI);
    // About the edge on her side.
    pot.rotation.z = angle; pot.position.set(-EDGE+EDGE*Math.cos(angle)+G*Math.sin(angle), G+EDGE*Math.sin(angle)-G*Math.cos(angle), 0);
    const u = (ms-DIPS.lid)/(DIPS.ms-DIPS.lid); bath.visible = u > 0 && u < 1; push(bath, Math.max(0, u));
  };
  /** So many of them go over, one after another: how far along that is. */
  const tip = (pots: number, t: number): void => {
    gone = t >= 1; brought = Number.NaN;
    const ms = t*tipsFor(pots);
    row.forEach((pot, n) => {
      const down = TIPS.down+TIPS.apart*n, falls = n === 0 ? TIPS.down : TIPS.falls, comes = n === 0 ? 0 : down-TIPS.apart-(n === 1 ? TIPS.down*.6 : TIPS.falls*.8);
      const g = (ms-down)/TIPS.out, f = Math.min(1, (ms-down+falls)/falls), here = n < pots && ms >= comes && g < 1 && !gone;
      pot.visible = here; soup[n]!.visible = here && g > 0; thrown[n]!.visible = here && g > 0;
      if (!here) return;
      if (f < 0) { const u = 1-Math.min(1, (ms-comes)/(down-falls-comes)); lean(pot, 0, -40*u*u, BEHIND*u*u); return; }
      const out = Math.max(0, g);
      lean(pot, n === 0 && f < .16 ? .07*Math.sin(f/.16*Math.PI) : -1.42*(n === 0 ? ((f-.16)/.84)**3 : f**2.2)-2.4*out, OUT*out*out);
      const s = Math.min(1, out*1.5); soup[n]!.scale.set(Math.max(.01, s), Math.max(.01, 1-out*out), 1); soup[n]!.position.x = 260+900*s; push(thrown[n]!, out);
    });
  };
  return { play: {
    ...Object.fromEntries(Object.entries(TIPPED).map(([name, pots]) => [name, (t: number): void => tip(pots, t)])),
    pot: (t) => { if (t <= 0 && gone) { gone = false; brought = 0; } else if (t > 0 || Number.isNaN(brought)) tip(1, t); },
    dips: dip,
    heat: (t) => { hot = t; },
  }, fit(wide) {
    // How far its rim is from her: the wider the stage, the farther it has to come. On a narrow one it is over her.
    bath.material.uniforms['rim']!.value = Math.max(90, 1000*(.398-k.hero.x)*wide-rim);
  }, idle(time) {
    wheel.rotation.z = -time*.5;
    if (!Number.isNaN(brought)) {
      if (brought === 0) brought = time;
      const u = time === 0 ? 1 : Math.min(1, (time-brought)/PUSHED), give = Math.max(0, 1-(time-brought-PUSHED)/.09);
      pot.visible = true; for (const g of [...others, ...soup, ...thrown]) g.visible = false; lean(pot, u < 1 ? .05 : time === 0 ? 0 : -.012*give, OUT*(1-u));
      if (time === 0 || (u >= 1 && give === 0)) brought = Number.NaN;
    }
    push(under, (.7+1.1*hot)*(time === 0 ? 1 : .9+.1*Math.sin(time*5.3)*Math.sin(time*2.1))); push(fire, .8+.7*hot); push(low, .7+.6*hot); push(s1, .8+.5*hot);
  } };
}

/** The Two Brothers' plank over an oil drum, from the feet of the one to the feet of the other, wherever the page has them. */
function seesaw(k: Kit): Made {
  const all = k.pin(.625, k.floor, 3.1) as Group, lay = plankOver(k.part(all), k.part(all)), lies = eased();
  const feet: Where[] = k.perches.map((p) => ({ x: p.x, y: k.floor }));
  let wide = 2.5, to = .5, at = .5;
  const draw = (): void => {
    const [l, r] = feet as [Where, Where];
    k.move(all, { x: (l.x+r.x)/2, y: k.floor });
    lay(at, 1000*DRAWN_SHARE*(l.high ?? r.high ?? .5), (r.x-l.x)*wide*500);
  };
  const goes = (i: number) => (t: number, where?: Where): void => { to = t; if (where !== undefined) feet[i] = where; draw(); };
  draw();
  return { play: { plank: goes(0), plank2: goes(1) }, fit(a) { wide = a; draw(); }, idle(time) { const now = lies(to, time); if (now !== at) { at = now; draw(); } } };
}

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [-420, -20], without: ['future:tracked-battery', 'future:searchlight', 'future:drop-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor);

    // ---- the middle rail, worn to the metal; its end curled up by something that sat on it ----
    const end = .335; strip(deck, P.steel, RAIL, [[x(-.06), top, 0, 0], [x(end), top, 0, 0]]); box(deck, P.edge, x((end-.06)/2), top-1.5, 1, x(end)-x(-.06), 3, 9);
    for (let u = -.03; u<end; u += .058) { box(deck, P.iron, x(u), (top+walk)/2-42, -24, 17, top-walk+70, 16); egg(deck, P.nickel, x(u), top-34, 6, 4.5); }
    for (const u of [.05, .21]) { box(deck, P.lip, x(u), top-22, 13, 15, 13, 3); box(deck, P.wax, x(u)+17, top-22, 13, 15, 13, 3); }
    // Down off it: a car bonnet.
    const a = [x(end-.006), top-3] as const, b = [x(.434), walk] as const, turn = Math.atan2(b[1]-a[1], b[0]-a[0]), long = Math.hypot(b[0]-a[0], b[1]-a[1]); box(deck, P.lip, (a[0]+b[0])/2, (a[1]+b[1])/2-7, -26, long+4, 12, 64, 6, turn); box(deck, P.rubbed, (a[0]+b[0])/2, (a[1]+b[1])/2-2, 1, long-16, 4, 7, 0, turn);
    k.ground(-.06, .43, floor+.07, P.shadow, P.asphalt, 60); for (let u = -.03; u<.42; u += .09) box(deck, P.chalk, x(u), walk-71, -46, 74, 4, 20);

    // ---- the road he stands on ----
    k.ground(.425, 1.06, floor, P.shadow, P.asphalt); for (let u = .45; u<1.05; u += .072) { box(deck, P.chalk, x(u), walk-4, 6, 76, 6, 6); if (r()<.5) cord(deck, P.tomb, [[x(u)+40, walk-6, 9], [x(u)+52+r()*20, walk-40, 9], [x(u)+40+r()*30, walk-90-r()*40, 9]], 3, false); }
    for (const p of k.perches) if (p.y < floor) { const h = y(p.y)-walk; for (let i = -3; i <= 3; i++) loft(deck, P.rubber, [[walk, 25, 15], [walk+h*.5, 29, 17], [walk+h-6, 25, 15]], .7, 0, 0, 12).position.set(x(p.x)+i*52, 0, -14); box(deck, P.scrap, x(p.x), y(p.y)-3, -13, 380, 6, 32); }

    // ---- the road behind, four lanes and nothing on them but dinner ----
    const road = k.back(-.4); box(road, P.dusk, 0, -262, -1300, 5200, 14, 3300); for (const c of [-700, -350, 350, 700, 1050]) for (let i = 0; i<9; i++) box(road, P.ash, c, -254, 200-i*330, 13, 2, 150); for (const c of [-1080, 0, 1420]) box(road, P.ash, c, -254, -1300, 9, 2, 3300);
    // Everybody else's fires, and what turns over them on a spit: a joint, or somebody's board.
    for (const [i, [c, z, s]] of ([[430, -6.4, 1], [700, -8.2, .8], [900, -5.2, 1.15], [1180, -7.2, .9], [-760, -6.6, 1], [-1060, -5.4, 1.1], [-520, -8.4, .7]] as const).entries()) {
      const g = k.back(z), h = -92-(8.6+z)*11, up = h+52*s;
      for (const t of [-1, 1]) { const fork = c+t*38*s; rod(g, P.deep, [fork+t*5*s, h-8, 0], [fork, up-4*s, 0], 3); for (const q of [-1, 1]) rod(g, P.deep, [fork, up-4*s, 0], [fork+q*6*s, up+9*s, 0], 2.4); }
      rod(g, P.deep, [c-52*s, up, 0], [c+54*s, up, 0], 2.4); rod(g, P.deep, [c+54*s, up, 0], [c+54*s, up-14*s, 0], 2.4);
      if (i%3 === 2) { box(g, P.deep, c, up+2*s, 0, 54*s, 5*s, 16*s, 2); for (const q of [-1, 1]) egg(g, P.deep, c+q*17*s, up-6*s, 6, 5.5*s); }
      else { egg(g, P.deep, c-5*s, up, 0, 20*s, 13*s, 12*s); egg(g, P.deep, c+17*s, up, 0, 9*s, 5*s, 5*s); }
      push(flames(g, 46*s, 38*s, [c, h+8*s, 10], clock, .6, c), .75); halo(g, 90*s, [c, h, 14], '1.,.38,.08', clock, .36);
    }

    const stands = k.id === 'camp-plank' ? seesaw(k) : dinner(k, clock);

    // ---- the sign, which was here before he was ----
    const gantry = k.pin(.1, .5, .7) as Group; for (const c of [-190, 200]) { rod(gantry, P.iron, [c-9, -300, 0], [c-9, 420, 0], 7); rod(gantry, P.iron, [c+9, -300, -20], [c+9, 420, -20], 7); }
    const board = leaned(gantry, 4, 330, 20, .2, -.02); box(board, BLUE, 0, 0, 0, 470, 164, 8, 3); for (const [c, h, w, q] of [[0, 75, 452, 4], [0, -75, 452, 4], [-226, 0, 4, 154], [226, 0, 4, 154]] as const) box(board, P.wax, c, h, 5, w, q, 3); words(board, P.wax, 'SERVICES', -62, 22, 6, 46, r, .19); words(board, P.wax, 'OPEN', -62, -40, 6, 30, r, .19);
    // Knife and fork.
    const kf = k.part(board, 168, 0, 6) as Group; box(kf, P.wax, -22, -22, 0, 9, 70, 3); for (const c of [-34, -22, -10]) box(kf, P.wax, c, 34, 0, 6, 40, 3); box(kf, P.wax, -22, 16, 0, 30, 8, 3); box(kf, P.wax, 24, -28, 0, 10, 58, 3); plate(kf, P.wax, [[18, 0], [30, 0], [34, 26], [30, 52], [18, 56]], -1, 3, 0);

    // ---- the edges, and the haze off it all ----
    const heap = k.pin(.99, .75, 2.2) as Group; for (let i = 0; i<9; i++) { const c = -60+(i%3)*66+r()*12, h = 20+Math.floor(i/3)*44; box(heap, [P.lip, P.blue, P.scrap, P.fern][i%4]!, c, h, -i%3*20, 128, 30, 60, 9, (r()-.5)*.24); } rod(heap, P.scrap, [-30, -10, 40], [-54, 330, 30], 7); plate(heap, P.tomb, [[-150, 330], [-54, 356], [40, 316], [-10, 250], [-60, 268], [-120, 246]], 24, 6, 1);
    bank(k.back(-.9), 3000, 190, [0, -170, 0], clock, '.34,.18,.13', .5);

    return { ...stands, idle(time) { clock.value = time; stands.idle?.(time); } };
  },
};
export default set;
