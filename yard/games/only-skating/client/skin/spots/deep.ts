// The Deep End as he fights there with his cart (`a3-deep`): there turns out to be more of it. Its wall goes down in steps, each with its mark
// in tiles, and every ride takes her a step further: the whole wall goes up past her, the day over the rim gets small, and
// the mark she is on has the lamp. His cart hangs over her on its chains all the way down.

import * as T from 'three';
import { box, cord, loft, mesh, plate, rgb, type Paint, type XY } from '../materials.ts';
import { CONE, across, flat, letters, plain, shine, written } from '../museum.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';
import { DEEP, downFrom } from '../../../mechanics/line/deep-pool.ts';
import { SAND_CART } from '../../hung-at.ts';
import { SAND, cart, falling, hanging, heaped } from '../carts.ts';
import { brink } from './pool.ts';

/** How many of its steps are built: she is never seen under the last, and the wall goes on. */
const BUILT = 14;
/** A step's height and its depth, and how far off the one she is on stands, in the middle distance's own measure (`Kit.back`). */
const RISE = 120, TREAD = 100, NEAR = 480;
/** How many of those over her a stage has room for. */
const SEEN = 5;
/** How a tile off the wall falls, in the wall's own thousandths a second and a second. */
const FALLS = 900;
/** The tiles off it, each in its own dye and lit from over it: many in one draw. */
const tiles = (): T.ShaderMaterial => new T.ShaderMaterial({
  vertexShader: 'varying vec3 dye; void main(){ vec3 n=normalize(mat3(instanceMatrix)*normal); dye=instanceColor*(.72+.34*n.y+.16*abs(n.z)); gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
  fragmentShader: 'varying vec3 dye; void main(){ gl_FragColor=vec4(dye,1.); }',
});
/** A dye on its way down: the plaster, its tiles and its edge at the top, and what is left of them in the dark. */
const deeper = (top: number, low: number, i: number): Paint => plain(new T.Color(top).lerp(new T.Color(low), 1-.66**i).getHex());

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [0, 34], without: ['future:plinth-fields'] },
  build(k) {
    const { x, y, deck, floor, r } = k, walk = y(floor), clock = { value: 0 }, street = k.back(0), low = -(floor-.5)*360;

    // ---- the step she is on, and hers and his ends of it ----
    k.ground(-.06, 1.06, floor, 0x566568, P.chalk);
    flat(street, 0x64757a, floor, [[-.2, 1.84], [1.2, 1.84], [1.2, 3.2], [-.2, 3.2]], 2);
    for (const [a, b, d] of [[.4, .62, 1.98], [.66, .8, 2.2]] as const) flat(street, 0x4a5c61, floor, [[a, d], [(a+b)/2, d-.1], [b, d+.04], [b-.02, d+.2], [(a+b)/2, d+.3], [a+.02, d+.16]], 1);
    brink(k);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, 0x71868a, c, walk+h/2-4, -14, 420, h-6, 34); box(deck, 0xc3c6bb, c, walk+h-5, -10, 446, 10, 42); box(deck, 0x3f7a8c, c, walk+h-24, 5, 420, 22, 4); for (let i = 0; i<15; i++) box(deck, i%4 === 1 ? P.dusk : P.steel, c-196+i*28, walk+h-24, 8, 2, 22, 2); }

    // ---- the wall: one step over another, bent round them, each with its tiles, its edge, its ladder and its mark ----
    const well = k.part(street), N = 24, bend = (s: number): number => 95*s*s;
    const sweep = (p: T.Object3D, dye: Paint, ends: readonly XY[]): void => {
      const pos: number[] = [], idx: number[] = [], m = ends.length;
      for (let i = 0; i<=N; i++) { const s = i/N*2-1; for (const [h, z] of ends) pos.push(s*1300, h, z+bend(s)); if (i) for (let j = 1; j<m; j++) { const b = i*m+j, a = b-m; idx.push(a-1, b-1, b, a-1, b, a); } }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); mesh(p, dye, geo);
    };
    // Blue as long as he still gets back up when he falls, brass from the step on where he stays down.
    const mark = (c: CanvasRenderingContext2D, n: number): void => {
      const down = n >= DEEP.bottom;
      c.fillStyle = down ? '#a06c1c' : '#23505f'; c.fillRect(6, 6, 148, 100); c.strokeStyle = 'rgba(9,24,32,.75)'; c.lineWidth = 1.4;
      for (let i = 0; i<=9; i++) { c.beginPath(); c.moveTo(6+i*148/9, 6); c.lineTo(6+i*148/9, 106); c.stroke(); } for (let i = 0; i<=6; i++) { c.beginPath(); c.moveTo(6, 6+i*100/6); c.lineTo(154, 6+i*100/6); c.stroke(); }
      c.globalAlpha = .82; letters(c, `×${n}`, 80, 60, 86, 140, down ? '#fff0c2' : '#dfe9e4'); c.globalAlpha = 1;
      for (let i = 0; i<7; i++) { c.fillStyle = down ? 'rgba(58,34,8,.55)' : 'rgba(16,34,42,.6)'; c.fillRect(6+((i*53)%9)*148/9, 6+((i*31)%6)*100/6, 148/9, 100/6); }
    };
    const steps = Array.from({ length: BUILT }, (_, i) => {
      const g = k.part(well, 0, low-i*RISE, NEAR+i*TREAD), at = (u: number): number => across(u)*.52, on = (px: number): number => bend(px/1300);
      sweep(g, deeper(0x9aa8a5, 0x101d26, i), [[0, 0], [RISE-26, 0]]);
      sweep(g, deeper(0x3f7a8c, 0x0c2430, i), [[RISE-26, 0], [RISE-26, 2], [RISE-10, 2], [RISE-10, 0]]);
      sweep(g, deeper(0xc9ccc0, 0x26363d, i), [[RISE-11, 1], [RISE-9, 7], [RISE-3, 8], [RISE, 3], [RISE, -8]]);
      if (i) sweep(g, deeper(0x7c8a89, 0x0e1a22, i), [[RISE, -8], [RISE, -TREAD]]);
      for (let j = 0; j<30; j++) { const px = -640+j*44+r()*6; box(g, deeper(j%5 === 2 ? 0x9fb4b2 : 0x22485a, 0x0a1820, i), px, RISE-18, on(px)+3, 3, 15, 1); }
      // What the water left, and where the plaster has gone.
      for (let j = 0; j<5; j++) { const px = -520+r()*1120, h = 24+r()*48; plate(g, deeper(0x6f8583, 0x0c1b22, i), [[px-7-r()*9, RISE-26], [px+7+r()*9, RISE-26], [px+4, RISE-26-h*.6], [px, RISE-26-h], [px-4, RISE-26-h*.5]], on(px)+.6, .4, 0); }
      for (let j = 0; j<3; j++) { const px = -480+r()*980; cord(g, P.shadow, [[px, 12+r()*30, on(px)+1], [px+(r()-.5)*30, 40+r()*20, on(px)+1], [px+(r()-.5)*44, 74+r()*16, on(px)+1]], .7, false); }
      // A ladder that has been let down from the one before it.
      const l = at(.638); for (const s of [-1, 1]) cord(g, deeper(0x93a4a8, 0x1c2c34, i), [[l+s*11, 2, on(l)+16], [l+s*11, RISE+4, on(l)+16], [l+s*11, RISE+26, on(l)+2], [l+s*11, RISE+4, on(l)-22]], 2, false); for (let j = 0; j<5; j++) box(g, deeper(0x93a4a8, 0x1c2c34, i), l, 14+j*23, on(l)+16, 22, 2.6, 3);
      const n = written(g, 160, 112, [at(.362), (RISE-26)/2+1, on(at(.362))+2.5], (c) => mark(c, i+1), 2); n.scale.setScalar(.76); n.material.color.setScalar(.5+.5*.74**i);
      return { g, n };
    });
    // The last one's mark is written anew for whoever goes further than anybody has.
    let wrote = BUILT;
    const rewrite = (n: number): void => { if (n === wrote) return; wrote = n; const c = (steps.at(-1)!.n.material.map as T.CanvasTexture); const ctx = (c.image as HTMLCanvasElement).getContext('2d')!; ctx.clearRect(0, 0, 160, 112); mark(ctx, n); c.needsUpdate = true; };

    // ---- the rim: the rail the carts stand on, and the day over it ----
    const rim = steps[0]!.g; box(rim, P.bark, 0, RISE+3, -26, 2500, 5, 40); for (const d of [-14, -40]) box(rim, P.iron, 0, RISE+8, d, 2500, 4, 4);
    for (const u of [.3, .47, .75, .97]) { const c = new T.Group(); rim.add(c); c.position.set(across(u)*.56, RISE+42, -28); c.scale.setScalar(.46); cart(c, 0, true); }

    // ---- his cart, on a beam that goes down with them ----
    const HANGS = { x: .262, y: .2 }, rig = k.pin(HANGS.x, HANGS.y, 2.3), body = k.part(rig), load = k.part(body); hanging(rig, body); heaped(load);
    // The sand of it, coming down on her from its lip as it stands tipped, and what lies there after.
    const LIP = { left: .122, down: .01 }, high = k.hero.y-HANGS.y-LIP.down, down = k.pin(k.hero.x+.004, HANGS.y+LIP.down+high/2, 2.62), fall = falling(210, high*1000, clock); fall.renderOrder = 6; down.add(fall); fall.visible = false;
    /** How far to her right the lip is, in the sand's own measure. */
    let beside = 0;
    const lies = k.pin(.17, k.hero.y+.004, 2.9), pile = k.part(lies); loft(pile, SAND, [[-10, 170, 70, 0], [14, 146, 62, 2], [44, 96, 44, 5], [70, 42, 22, 8], [80, 6, 6, 9]], 1, .045, 0, 10); pile.visible = false;
    const dust = shine(lies, 620, 360, [0, 40, 60], [.86, .7, .42], 's=pow(max(0.,1.-length(q)),1.3)*(.5+1.5*(texture2D(smog,st*vec2(.6,.4)+vec2(time*.05,-time*.09)).g-.2));', clock); dust.renderOrder = 7; dust.visible = false;

    // ---- what a landing does to the place, by how deep she comes up from: tiles off the wall, and the dust of the floor ----
    // A tile falls before the wall, behind whoever stands there, and lies at its foot till she rides again.
    const TILES = 72, OFF = { v: .53, z: 2.5 }, his = k.perches[0] ?? { x: .85, y: .66 }, shed = k.pin(his.x-.03, OFF.v, OFF.z), foot = (-(floor-.5)*1.8-(.5-OFF.v)*(5-OFF.z))/((5-OFF.z)*.001);
    const chip = new T.InstancedMesh(new T.BoxGeometry(1, 1, .2), tiles(), TILES), DYES = [0x3f7a8c, 0x22485a, 0x3f7a8c, 0x9fb4b2, 0xc9ccc0].map(rgb);
    const flies = Array.from({ length: TILES }, (_, i) => {
      const up = 90+r()*260, y = (r()-.52)*190, lands = (up+Math.sqrt(up*up+4*FALLS*(y-foot)))/(2*FALLS);
      chip.setColorAt(i, DYES[i%DYES.length]!);
      return { x: (r()-.5)*460, y, across: (r()-.5)*420, up, lands, out: 12+r()*80, turn: 4+r()*9, late: r()*.12, size: 13+r()*13, lies: 1.05+r()*.45, way: r()*3 };
    });
    shed.add(chip); chip.visible = false; chip.frustumCulled = false;
    const under = k.pin(his.x, his.y+.01, 2.7), ring = shine(under, 900, 420, [0, 30, 40], [.9, .78, .52], 's=pow(max(0.,1.-length(q)),1.2)*(.45+1.6*(texture2D(smog,st*vec2(.7,.4)+vec2(-time*.04,-time*.11)).g-.2));', clock); ring.renderOrder = 7; ring.visible = false;

    // ---- the light: the lamp on her mark, the day coming down, and the dark ----
    const lamp = shine(street, 330, 230, [across(.362)*.52, low+RISE/2-10, NEAR+14], [1, .78, .42], 's=.62*pow(max(0.,1.-length(q*vec2(1.,1.05))),1.25);', clock); lamp.renderOrder = 7;
    const day = shine(street, 900, 640, [40, 150, 300], [.92, .86, .6], CONE(.2, .66, .34), clock);
    const dark = new T.Mesh(new T.PlaneGeometry(4.6, 2.1), new T.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, uniforms: { deep: { value: 0 } }, vertexShader: 'varying vec2 st; void main(){ st=uv; gl_Position=vec4((uv*2.-1.),0.,1.); }',
      fragmentShader: 'uniform float deep; varying vec2 st; void main(){ vec2 q=(st-vec2(.45,.62))*vec2(1.5,1.7); gl_FragColor=vec4(.012,.03,.05,deep*(.5+.44*smoothstep(.1,1.1,length(q)))); }',
    }));
    dark.frustumCulled = false; dark.renderOrder = 5; street.add(dark);

    /** Where she is on the way down and where she is going, how deep she last came up from, and the day a landing lets in. */
    const deep = { at: 0, goal: 0, from: 0, lit: 0, time: -1 };
    const stand = (): void => {
      const n = Math.min(deep.at, BUILT-1);
      well.position.set(0, n*RISE, -n*TREAD);
      steps.forEach(({ g }, i) => { g.visible = i<n+1.001 && i>n-SEEN; });
      const gone = 1-.68**deep.at;
      dark.material.uniforms['deep']!.value = gone; day.material.uniforms['push']!.value = .35+1.1*gone+deep.lit; day.scale.x = 1-.62*gone; lamp.material.uniforms['push']!.value = .55+.75*gone;
      if (deep.goal+1>BUILT) rewrite(deep.goal+1);
    };
    const swing = { by: 0 }, put = new T.Object3D();
    stand();
    const over = (t: number, a: number, b: number): number => { const s = Math.min(1, Math.max(0, (t-a)/(b-a))); return s*s*(3-2*s); };
    return {
      fit(aspect) { beside = ((HANGS.x-k.hero.x-.004)*aspect-LIP.left)*1000; },
      play: {
        deep: (at) => {
          const goal = Math.round(downFrom(Math.min(at, .999)));
          if (goal > deep.goal) chip.visible = false;
          deep.from = goal > deep.goal ? 0 : Math.max(deep.from, deep.goal); deep.goal = goal; if (deep.time <= 0) { deep.at = deep.goal; stand(); } },
        boom: (t) => {
          const by = Math.min(5, deep.from), on = by > 0 && t > 0 && t < 1; ring.visible = on; deep.lit = on ? .5*by*(1-t)**2 : 0; stand();
          chip.visible = by > 0 && t > 0; chip.count = Math.min(TILES, by*15);
          if (chip.visible) {
            flies.slice(0, chip.count).forEach((f, i) => {
              const s = Math.max(0, t*1.1-f.late), fell = Math.min(1, s/f.lands), u = Math.min(s, f.lands), lain = fell === 1;
              put.position.set(f.x+f.across*u*(.6+.12*by), lain ? foot+f.size*.3 : f.y+f.up*u-FALLS*u*u, f.out*fell);
              put.rotation.set(lain ? f.lies : f.turn*s, lain ? 0 : f.turn*s*.7, f.way); put.scale.setScalar(s === 0 ? 0 : f.size); put.updateMatrix(); chip.setMatrixAt(i, put.matrix);
            });
            chip.instanceMatrix.needsUpdate = true;
          }
          if (!on) return;
          ring.material.uniforms['push']!.value = (.3+.28*by)*over(t, 0, .06)*(1-over(t, .2, 1)); ring.scale.setScalar((.4+.2*by)*(.45+.75*Math.sqrt(t)));
          swing.by = .05*by*(1-t);
        },
        // His rod has it over (beats.tsx `TIPS_IT`), and the first of its sand is on her as her health goes; that runs on while
        // it goes all the way over by itself, and the rest of it comes out in one (skin/crosses.ts `load`); then it comes level
        // again. What it brought lies there till her next turn.
        cart: (t) => {
          const big = Math.min(4, 1+deep.goal*.7), n = Math.sqrt(big), ms = t*SAND_CART.ms, on = SAND_CART.strikes;
          body.rotation.z = (.74*over(ms, 110, 330)+.38*over(ms, 900, 1340))*(1-over(ms, SAND_CART.ms-420, SAND_CART.ms)); load.visible = ms<1420; load.scale.y = 1-.45*over(ms, 220, 900)-.5*over(ms, 1200, 1420);
          fall.visible = ms>200 && ms<1840; fall.material.uniforms['to']!.value = .72*(Math.max(0, ms-200)/(on-200))**1.6; fall.material.uniforms['from']!.value = (ms-1140)/690-.1; fall.scale.x = .8*n; fall.material.uniforms['lean']!.value = beside/fall.scale.x;
          const lying = over(ms, on, 1520); pile.visible = lying>0; pile.scale.set(.62*n, .5*n*Math.max(.02, lying), 1);
          const puff = over(ms, on-20, on+150)*(1-over(ms, 1060, 1900)); dust.visible = puff>0; dust.material.uniforms['push']!.value = .55*n*puff; dust.scale.setScalar(.8*n);
        },
      },
      idle(time) {
        clock.value = time; const step = Math.max(0, time-Math.max(0, deep.time)); deep.time = time;
        if (deep.at !== deep.goal) {
          const left = deep.goal-deep.at; deep.at = time === 0 || Math.abs(left)<.004 ? deep.goal : deep.at+left*(1-Math.exp(-step*5.2));
          swing.by = Math.max(-.12, Math.min(.12, left*.09)); stand();
        } else swing.by *= Math.exp(-step*1.4);
        rig.rotation.z = time === 0 ? 0 : (.012+Math.abs(swing.by))*Math.sin(time*2.1);
      },
    };
  },
};
export default set;
