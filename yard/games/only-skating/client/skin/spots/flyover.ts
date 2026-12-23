// The Flyover: a motorway over the front with its middle gone. She rides the crash barrier to where it is torn off and bent
// up into the air. The men stand on the other half, before the queue that never moved again. A second road crosses over her
// head and breaks off too, and a lorry hangs from the end of it by its back axle, still indicating.

import * as T from 'three';
import { box, cord, egg, mesh, plate, ring, rod, soot, type Paint, type Pt, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import type { Kit, SpotSet } from '../spot.ts';

type Group = ReturnType<Kit['pin']>;

/** A strip of one cross-section (`[out, up]`) laid along a path of points, each with its turn about the picture's axis. */
function strip(p: Group, dye: Paint, section: readonly XY[], path: readonly (readonly [x: number, y: number, z: number, turn: number, twist?: number])[]): void {
  const n = section.length, pos: number[] = [], idx: number[] = [];
  path.forEach(([x, y, z, turn, twist = 0], i) => {
    for (const [out, up] of section) {
      const o = out*Math.cos(twist)-up*Math.sin(twist), u = out*Math.sin(twist)+up*Math.cos(twist);
      pos.push(x-u*Math.sin(turn), y+u*Math.cos(turn), z+o);
    }
    if (i) for (let j = 0; j<n; j++) { const a = (i-1)*n+j, b = (i-1)*n+(j+1)%n; idx.push(a, a+n, b, b, a+n, b+n); }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  mesh(p, dye, geo);
}
/** The barrier's own section: two ridges and the trough between, its top edge at 0. */
const RAIL: readonly XY[] = [[0, 0], [11, -9], [11, -23], [-3, -34], [11, -45], [11, -59], [0, -68], [-5, -66], [4, -57], [4, -46], [-9, -34], [4, -22], [4, -11], [-5, -2]];

/** Light with no surface: a fire a long way down, a headlamp's cone. `shape` gives its strength at `st`, 0 to 1 each way. */
function glow(p: Group, w: number, h: number, at: Pt, dye: string, shape: string, clock: T.IUniform<number>): T.Mesh {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time: clock, smog: { value: soot() }, push: { value: 1 } },
    vertexShader: 'varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D smog; uniform float time,push; varying vec2 st; void main(){ vec2 q=st*2.-1.; float s=0.; ${shape} gl_FragColor=vec4(vec3(${dye})*s*push,1.); }`,
  }));
  m.position.set(...at); m.renderOrder = 2; p.add(m);
  return m;
}

/** What lies under the road, from the horizon down: smoke seen from above, and what burns beneath it. */
function abyss(clock: T.IUniform<number>): T.Mesh {
  const m = new T.Mesh(new T.PlaneGeometry(2, 1.2), new T.ShaderMaterial({
    depthWrite: false, transparent: true, uniforms: { time: clock, smog: { value: soot() }, push: { value: 1 } },
    vertexShader: 'varying vec2 st; void main(){ st=uv; vec4 p=projectionMatrix*viewMatrix*vec4(0.,0.,-9.5,1.); gl_Position=vec4(position.x*p.w,(position.y-.55)*p.w,p.z,p.w); }',
    fragmentShader: `
      uniform sampler2D smog; uniform float time,push; varying vec2 st;
      void main(){
        float down=1.-st.y, far=1./(.16+down);
        vec2 q=vec2((st.x-.5)*(1.3+.9*far),far*.3), wind=vec2(time*.012,time*.002);
        #define PUFF(p) (texture2D(smog,(p)*.23,2.6).b*1.5+texture2D(smog,(p)*.71,2.8).g*.8-1.15)
        float bank=PUFF(q-wind), lit=bank-PUFF(q-wind+vec2(.03,.07));
        // A town in blocks, black from up here, and its streets on fire; some of the blocks too.
        vec2 g=vec2((st.x-.4)*far*15.,far*11.); float row=floor(g.y); g.x+=sin(row*7.3)*3.;
        vec2 cell=vec2(floor(g.x),row), at=fract(g); float luck=fract(sin(dot(cell,vec2(12.9,78.2)))*43758.5);
        float edge=.1+.16*luck, roof=smoothstep(edge-.06,edge+.02,at.x)*smoothstep(1.,.9,at.x)*smoothstep(.2,.3,at.y)*step(.14,luck);
        roof=mix(.75,roof,smoothstep(.05,.16,down));
        float a=PUFF(q*2.1+vec2(.37,.12)), b=PUFF(q*4.3+vec2(.7,.4)+vec2(0.,time*.004)), near=exp(-pow((st.x-.4)*3.1,2.));
        float fires=smoothstep(-.02,.36,a+.6*b)*(.86+.14*sin(time*2.3+luck*40.)), cover=smoothstep(.02,.34,bank);
        float glow=fires*(1.-.9*roof)*(1.-.8*cover)*(.25+.95*near)*smoothstep(.02,.2,down)*push;
        vec3 c=mix(vec3(.15,.165,.225),vec3(.034,.038,.06),smoothstep(.0,.36,down))*(1.+.8*bank);
        c+=vec3(1.3,.46,.11)*glow+vec3(.6,.5,.24)*glow*glow;
        c+=vec3(.5,.17,.07)*(fires*.34+max(0.,-lit)*1.5)*near*smoothstep(.03,.25,down)*push;
        gl_FragColor=vec4(c,smoothstep(.0,.13,down));
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 1;
  return m;
}

/** A car that burnt where it stood, from its side, its nose to the left; `flat`: something came down on its roof. */
function car(p: Group, dye: number, flat: number, r: () => number): void {
  const roof = 128-flat;
  plate(p, dye, [[0, 26], [-4, 60], [30, 76], [104, 86], [150, roof-3], [214, roof-flat*.5], [276, roof], [338, 92], [396, 84], [404, 30], [352, 20], [52, 18]], -128, 118, 5);
  plate(p, P.deep, [[122, 86], [156, roof-10], [208, roof-9-flat*.5], [208, 86]], -4, 3, 0);
  plate(p, P.deep, [[220, 86], [220, roof-9-flat*.5], [270, roof-10], [316, 90]], -4, 3, 0);
  for (const x of [78, 322]) { rod(p, P.deep, [x, 24, -8], [x, 24, 2], 34, 34); rod(p, P.scrap, [x, 20, -20], [x, 20, 6], 23, 23); }
  box(p, P.scrap, 212, 52, 0, 3, 64, 3); box(p, P.rubbed, 236+r()*8, 66, 0, 20, 4, 4);
  box(p, P.scrap, 4, 40, -60, 14, 12, 134); box(p, P.scrap, 400, 42, -60, 12, 12, 130);
}

/** Army canvas after some summers: the one pale thing on the road. */
const CANVAS = 0x9c8c66;
/** The army's lorry on its wheels, its back axle at the group's zero and its nose to the right. */
function lorry(p: Group): void {
  for (const z of [-34, 34]) box(p, P.iron, 200, 26, z, 540, 15, 12);
  for (const [x, w] of [[0, 1], [74, 1], [404, 0]] as const) {
    rod(p, P.tyre, [x, 0, 30-w*8], [x, 0, 62], 36, 36); rod(p, P.scrap, [x, 0, 62], [x, 0, 66], 19, 16);
    rod(p, P.tyre, [x, 0, -62], [x, 0, -30], 36, 36);
  }
  rod(p, P.iron, [150, 10, 48], [214, 10, 48], 17);
  // The bed: boards, and what is left of the canvas over its hoops.
  box(p, P.shadow, 118, 38, 0, 372, 12, 132);
  for (let i = 0; i<3; i++) box(p, i === 1 ? P.fern : P.drab, 118, 56+i*19, 64, 376-i*3, 17, 5, 0, (i-1)*.006);
  for (let i = 0; i<5; i++) box(p, P.iron, -62+i*90, 74, 68, 7, 62, 4);
  box(p, P.drab, -68, 72, 0, 6, 56, 128);
  for (let i = 0; i<6; i++) {
    const x = -62+i*72;
    cord(p, P.iron, [[x, 100, 62], [x, 196, 60], [x, 222, 34], [x, 226, 0], [x, 222, -34], [x, 196, -60], [x, 100, -62]], 3.4, false);
  }
  plate(p, CANVAS, [[-66, 100], [-66, 198], [-30, 206], [10, 197], [46, 207], [82, 197], [118, 207], [154, 196], [190, 206], [226, 198], [262, 204], [268, 178], [240, 166], [258, 146], [226, 132], [232, 112], [196, 122], [180, 101], [96, 104], [60, 99], [20, 104], [-24, 99]], 60, 3, 0);
  plate(p, CANVAS, [[-66, -62], [-66, 62], [262, 62], [268, 40], [236, 20], [258, 2], [226, -30], [240, -62]], 0, 3, 0).position.set(0, 222, 0);
  p.children[p.children.length-1]!.rotation.x = Math.PI/2;
  // The cab, its door hung open, one lamp gone.
  plate(p, P.ochre, [[322, 26], [322, 178], [336, 190], [430, 190], [454, 118], [486, 108], [490, 26]], -60, 120, 3);
  plate(p, P.deep, [[352, 116], [352, 172], [420, 172], [440, 116]], 62, 3, 0);
  plate(p, P.deep, [[-48, 0], [-48, 58], [48, 58], [48, 0]], 0, 3, 0).position.set(446, 120, 0);
  p.children[p.children.length-1]!.rotation.set(0, Math.PI/2, .3);
  box(p, P.drab, 341, 104, 63, 4, 150, 3); box(p, P.rubbed, 404, 98, 65, 22, 5, 5);
  box(p, P.iron, 494, 40, 0, 12, 24, 134);
  for (let i = -3; i <= 3; i++) box(p, P.iron, 490, 76, i*11, 5, 48, 4);
  rod(p, P.scrap, [482, 78, -46], [496, 78, -46], 15); rod(p, P.scrap, [482, 78, 46], [496, 78, 46], 17);
  egg(p, P.wick, 495, 78, 46, 6, 13, 13);
  box(p, P.scrap, 330, 178, 0, 26, 9, 112);
}

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [135, -58] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), road = walk-36, clock = { value: 0 };
    /** A slab of the road seen from above: its corners as shares of the picture at how far away they are (1.8 is the deck). */
    const slab = (points: readonly XY[], high: number, thick: number, dye: Paint) => {
      const g = new T.Group(); deck.add(g); g.rotation.x = -Math.PI/2;
      plate(g, dye, points.map(([u, d]): XY => [x(.5+(u-.5)*d/1.8), (d-1.8)/.0018]), high-thick, thick, 0);
    };
    /** Points along a broken edge from near to far, each a little off the line. */
    const torn = (line: readonly XY[], off: number, rough: number): XY[] => line.flatMap(([u, d], i): XY[] => {
      const next = line[i+1];
      return next === undefined ? [[u+off, d]] : [0, 1, 2].map((j): XY => [u+(next[0]-u)*j/3+off+(r()-.5)*rough, d+(next[1]-d)*j/3]);
    });

    // ---- the road, broken: asphalt over concrete over the steel in it, and between the halves nothing ----
    const mine: XY[] = [[.283, 1.86], [.298, 2.5], [.322, 3.6], [.336, 5], [.35, 7]], theirs: XY[] = [[.448, 1.86], [.492, 2.5], [.548, 3.6], [.585, 5], [.612, 7]];
    slab([[-.06, 1.86], ...torn(mine, 0, .012), [-.06, 7]], road-10, 46, P.war);
    slab([[-.06, 1.86], ...torn(mine, -.015, .012), [-.06, 7]], road, 10, P.asphalt);
    slab([[1.06, 1.86], ...torn(theirs, 0, .012), [1.06, 7]], road-10, 46, P.war);
    slab([[1.06, 1.86], ...torn(theirs, .015, .012), [1.06, 7]], road, 10, P.asphalt);
    for (const [d, w, step] of [[2.2, .045, 0], [3.05, .075, .1], [4.2, .1, .085]] as const) {
      const run = (from: number, to: number) => slab([[from, d], [to, d], [to, d+w], [from, d+w]], road+1.5, 1.5, P.chalk);
      if (step === 0) { run(-.05, .27); run(.5, 1.05); continue; }
      for (let u = -.03; u<1.03; u += step) if (u+step*.5<.29 || u>.6) run(u, u+step*.5);
    }
    // The edge beam she looks down on and the men stand on, and the girder under it.
    for (const [a, b] of [[-.06, .28], [.442, 1.06]] as const) {
      const w = x(b)-x(a), m = (x(a)+x(b))/2;
      box(deck, P.stone, m, walk-34, -15, w, 68, 30); box(deck, P.pewter, m, walk-3, -13, w, 6, 27);
      box(deck, P.deep, m, walk-70, -14, w, 7, 32);
      box(deck, P.shadow, m, walk-118, -70, w-30, 100, 20); box(deck, P.iron, m, walk-166, -58, w-34, 9, 60);
      for (let u = a+.03; u<b; u += .046) { box(deck, P.deep, x(u), walk-34, 1, 3, 62, 2); box(deck, P.iron, x(u), walk-118, -56, 7, 92, 14); }
    }
    // The steel in the concrete, pulled out of both ends.
    for (let i = 0; i<13; i++) {
      const at = i/12, left = i%2 === 0, [a, b] = left ? [.285, .3] : [.444, .462], d = 1.82+at*.5, u = .5+(a+(b-a)*at-.5)*d/1.8, z = -(d-1.8)/.0018, s = left ? 1 : -1;
      const h = road-16-r()*30, l = 34+r()*66;
      cord(deck, i%3 ? P.scrap : P.bronze, [[x(u)-s*20, h, z], [x(u)+s*l*.5, h-3-r()*8, z], [x(u)+s*l, h-20-r()*44, z+4]], 2.6, false);
    }
    // A pier still standing where its road was.
    const pier = k.pin(.386, .775, .6);
    plate(pier, P.stone, [[-104, 0], [-96, -34], [-40, -78], [-34, -500], [34, -500], [40, -78], [92, -38], [98, -10], [60, 4], [22, -6], [-30, 8], [-70, -4]], -60, 110, 3);
    for (let i = 0; i<8; i++) { const a = -84+i*23+r()*9; cord(pier, P.scrap, [[a, -4, -10], [a+r()*10-5, 22+r()*20, -8], [a+r()*44-20, 40+r()*26, -4]], 2, false); }

    // ---- the crash barrier: what she rides, torn off at the break and bent up over it ----
    for (let u = .02; u<.27; u += .049) {
      box(deck, P.iron, x(u), (top+walk)/2-14, -13, 13, top-walk-18, 10);
      box(deck, P.scrap, x(u), top-34, -4, 22, 40, 8);
      for (const s of [-1, 1]) egg(deck, P.nickel, x(u)+s*13, top-34, 3, 3.4);
      box(deck, P.sulphur, x(u)+36, top-34, 1, 11, 9, 5);
    }
    strip(deck, P.steel, RAIL, [[x(-.06), top, 0, 0], [x(.05), top, 0, 0], [x(.074), top, -5, 0], [x(.1), top, 0, 0], [x(.222), top, 0, 0]]);
    cord(deck, P.edge, [[x(-.06), top-2.5, 1], [x(.222), top-2.5, 1]], 2.6, false);
    const lip = k.pin(.222, hero.y, 3.2), bend: [number, number, number, number, number][] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i/12, turn = 1.02*t*t, last = bend[i-1];
      bend.push(last ? [last[0]+16.5*Math.cos(turn), last[1]+16.5*Math.sin(turn), t*t*10, turn, t*t*.34] : [-2, 0, 0, 0, 0]);
    }
    strip(lip, P.steel, RAIL, bend);
    cord(lip, P.edge, bend.map(([a, b, c]): Pt => [a, b-2, c+1]), 2.6, false);
    // The lower ridge tore the other way, and hangs.
    strip(lip, P.iron, RAIL.map(([a, b]): XY => [a, b*.42]), [[112, -40, 6, -.3], [140, -58, 9, -.8], [156, -88, 12, -1.3], [160, -124, 10, -1.6], [152, -152, 4, -1.9]]);

    // ---- the queue on the other half ----
    [[.55, 1.75, P.tomb, 0], [.7, .7, P.shadow, 26], [.83, 1.2, P.scrap, 8], [.955, .5, P.shadow, 0]].forEach(([u, z, dye, flat], i) => {
      const g = k.pin(u!, .5+(-road*.0018)/(5-z!), z!);
      const c = k.part(g, i ? -200 : -150, 0, 0);
      car(c, dye!, flat!, r);
      if (!i) c.rotation.z = .1;
    });
    // Blocks somebody dragged across to close it, for whoever wants to stand higher.
    for (const at of k.perches) for (const i of [-1, 0, 1]) {
      const m = x(at.x)+i*150, h = y(at.y)-walk;
      box(deck, P.stone, m, walk+h*.62-1, -14, 118, h*.76, 26); box(deck, P.war, m, walk+h-5, -12, 134, 10, 26, 0);
      box(deck, P.shadow, m, walk+h*.14, -8, 142, h*.28, 26);
      for (const s of [-1, 1]) box(deck, P.deep, m+s*34, walk+4, 6, 26, 8, 3);
      if (i) cord(deck, P.scrap, [[m-9, walk+h, -12], [m-7, walk+h+10, -12], [m+7, walk+h+10, -12], [m+9, walk+h, -12]], 2, false);
    }
    const rail = k.back(-2);
    for (const [a, b] of [[-1200, -340], [260, 1200]] as const) {
      box(rail, P.iron, (a+b)/2, -72, 0, b-a, 13, 4);
      for (let u = a; u<b; u += 74) box(rail, P.shadow, u, -90, -3, 6, 42, 5);
    }

    // ---- the road over her head, off its last pier, and its underside ----
    const over = k.back(1.3), under = 372, far = -760, off = -254;
    const plan = new T.Group(); over.add(plan); plan.rotation.x = -Math.PI/2;
    const edge = (o: number): XY[] => Array.from({ length: 9 }, (_, i): XY => [off+o+i*9+(r()-.5)*40, i*(-far)/8]);
    plate(plan, P.war, [[-1300, 0], ...edge(0), [-1300, -far]], under, 34, 0);
    plate(plan, P.asphalt, [[-1300, 0], ...edge(-26), [-1300, -far]], under+34, 14, 0);
    box(over, P.stone, -790, under+36, 8, 1060, 76, 18); box(over, P.pewter, -790, under+2, 14, 1060, 6, 14);
    for (let i = 0; i<5; i++) { const z = -70-i*150; box(over, P.shadow, -802, under-22, z, 1050, 44, 16); box(over, P.iron, -802, under-44, z, 1050, 6, 52); }
    for (let i = 0; i<5; i++) box(over, P.deep, -330-i*190, under-14, far/2, 14, 28, -far);
    for (let i = 0; i<12; i++) {
      const z = -10-i*58, l = 30+r()*70;
      cord(over, i%3 ? P.scrap : P.bronze, [[off-30, under+14, z], [off+l*.6, under+8-r()*10, z], [off+l, under-10-r()*60, z+6]], 2.4, false);
    }
    const legs = k.back(-.4);
    for (const u of [-985, -462]) {
      box(legs, P.stone, u, 80, 0, u<-900 ? 118 : 74, 380, 96, 12); plate(legs, P.stone, [[u-60, 208], [u-96, 262], [u+96, 262], [u+60, 208]], -90, 190, 2);
      box(legs, P.shadow, u, 190, 52, u<-900 ? 126 : 82, 12, 8);
    }

    // ---- the lorry, by its back axle ----
    const hook = k.pin(.388, .1, .9), truck = k.part(hook);
    const body = new T.Group(); truck.add(body); body.rotation.z = -Math.PI/2; lorry(body);
    const blink = k.part(truck, 24, -486, 58); egg(blink, P.wick, 0, 0, 0, 9, 7, 5);
    const beam = glow(truck as Group, 330, 520, [78, -755, 46], '1.,.74,.4', 's=.5*(1.-smoothstep(0.,.18+.8*(1.-st.y),abs(q.x)))*st.y*st.y;', clock);
    const chain: Pt[] = [[-70, 8, 30], [-30, -26, 40], [20, -16, 36]];
    cord(hook, P.iron, chain, 5, false);

    // ---- lamps strung over the break, so the next lorry would see it ----
    const N = 7, wire = (t: number): XY => [.274+.168*t, .672+.052*Math.sin(Math.PI*t)+.03*t];
    cord(deck, P.deep, Array.from({ length: 13 }, (_, i): Pt => { const [u, v] = wire(i/12); return [x(u), y(v), -4]; }), 2, false);
    const lamps = Array.from({ length: N }, (_, i) => {
      const lamp = k.part(k.pin(...wire((i+.5)/N), 3.19)), on = k.part(lamp, 0, -17, 0);
      rod(lamp, P.scrap, [0, 2, 0], [0, -9, 0], 5); egg(lamp, P.tomb, 0, -17, 0, 8, 10, 8); ring(lamp, P.scrap, 0, -17, 0, 9, 1.4, true);
      egg(on, P.wick, 0, 0, 0, 9, 11, 9); on.visible = false;
      return { lamp, on };
    });

    // ---- the sign, its places tarred over so nobody could find them ----
    const sign = k.part(k.pin(.806, .17, .5), 0, 0, 0);
    sign.rotation.set(0, -.3, .05);
    box(sign, P.blue, 0, 0, 0, 380, 210, 10); for (const s of [-1, 1]) { box(sign, P.ash, 0, s*97, 6, 364, 5, 3); box(sign, P.ash, s*180, 0, 6, 5, 194, 3); }
    box(sign, P.chalk, -70, -26, 7, 13, 116, 3); cord(sign, P.chalk, [[-70, -20, 7], [-46, 12, 7], [-46, 58, 7]], 6, false);
    plate(sign, P.chalk, [[-90, 30], [-70, 62], [-50, 30]], 7, 3, 0);
    plate(sign, P.deep, [[-20, 28], [-14, 66], [60, 60], [150, 68], [158, 34], [90, 24], [40, 30]], 8, 3, 0);
    plate(sign, P.deep, [[-6, -52], [-10, -12], [70, -18], [140, -10], [132, -50], [60, -58]], 8, 3, 0);
    for (const u of [-120, 130]) box(sign, P.iron, u, -300, -14, 16, 700, 14);

    // ---- the front a long way down, on fire under its smoke ----
    const fire = abyss(clock); deck.parent!.add(fire);

    const swing = { wind: 0, drop: 0 };
    const pose = () => { truck.rotation.z = .07+swing.wind-swing.drop*.34; };
    pose();
    return {
      play: {
        gap: (t) => lamps.forEach(({ on }, i) => { on.visible = t*N>i+.001; }),
        lorry(t) {
          // It lets go in the first tenth and goes down through the break; the ground answers late.
          const s = Math.max(0, t-.1)/.62;
          swing.drop = Math.min(1, s); truck.position.y = -1150*s*s; truck.visible = s<1.05;
          const flash = Math.max(0, 1-Math.abs(t-.84)/.16);
          (fire.material as T.ShaderMaterial).uniforms['push']!.value = 1+1.5*flash+(t>=.84 ? .35 : 0);
          pose();
        },
      },
      idle(time) {
        clock.value = time;
        swing.wind = time === 0 ? 0 : .017*Math.sin(time*1.1)+.007*Math.sin(time*2.7);
        blink.visible = time%1.1<.6; beam.visible = true; pose();
        lamps.forEach(({ lamp }, i) => { lamp.rotation.z = time === 0 ? 0 : .13+.11*Math.sin(time*2.3-i*.5); }); sign.rotation.x = time === 0 ? 0 : .012*Math.sin(time*7.1);
      },
    };
  },
};
export default set;
