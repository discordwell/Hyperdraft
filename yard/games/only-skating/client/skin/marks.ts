import * as T from 'three';
import { KIND_INK } from '../skin.tsx';
import { file } from './cutouts/files.ts';
import { pane } from './cutouts/pane.ts';
import type { Sheet } from './cutouts/sheets.ts';
import { RAIL, TALL, type Stance } from './tricks.ts';

/**
 * What a trick throws off, each kind in its own ink, as on the bar: a gold stroke round her as she turns, a pale blue
 * one round the board as it flips, the rail she grinds with sparks off her trucks, and dust as the wheels come down.
 * All of it is laid on like paint over what is behind it, as thick as the fourth part of its ink says.
 * Regression (seen on the title, 2026-12-31): it was light that was added, hard-edged and flat, and where the stage lies over a
 * picture of the page the tails of the sparks and of the strokes were black on it; on a white wall there was nothing of them.
 */
const ink = () => new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide });
type Ink = readonly [r: number, g: number, b: number];
const inkOf = (colour: string, white = 0): Ink => new T.Color(colour).lerp(new T.Color('#ffffff'), white).toArray() as [number, number, number];
/** The same scatter each time, so a still of a moment is one picture. */
const roll = (i: number, k: number) => { const v = Math.sin(i*127.1+k*311.7)*43758.5453; return v-Math.floor(v); };

/** How many hairs the brush has that a stroke is laid with. */
const HAIRS = 11;
/** A stroke round the upright: a dry brush, full at its head, each hair of it running out where it will, and darker towards its edges, so that it is seen on the white wall of the pool as on a night. */
function stroke(colour: string, radius: number, wide: number, sweep: number) {
  const n = 48, pos: number[] = [], shade: number[] = [], at: number[] = [], own = inkOf(colour), head = inkOf(colour, .45);
  const hairs = Array.from({ length: HAIRS }, (_, j) => { const side = Math.abs(2*j/(HAIRS-1)-1); return { runs: .5+.5*roll(j, radius), full: (1-side**6)*(.62+.38*roll(j, radius+1)), deep: 1-.58*side**2 }; });
  for (let i = 0; i <= n; i++) {
    const k = i/n, a = -k*sweep, half = wide*.5*(1-.55*k), bright = Math.max(0, 1-k*3);
    hairs.forEach(({ runs, full, deep }, j) => {
      pos.push(radius*Math.cos(a), (2*j/(HAIRS-1)-1)*half, radius*Math.sin(a));
      for (const c of [0, 1, 2] as const) shade.push((own[c]+(head[c]-own[c])*bright)*deep);
      shade.push(Math.min(1, k*18)*full*Math.max(0, 1-k/runs)**.6);
      if (i && j) { const p = i*HAIRS+j; at.push(p-HAIRS-1, p-HAIRS, p-1, p-HAIRS, p, p-1); }
    });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(shade, 4)); g.setIndex(at);
  const m = new T.Mesh(g, ink()); m.frustumCulled = false; return m;
}

/** So many things of a few corners each, set anew for every picture: `corners` of them, of which each `faces` names three. */
function many(count: number, corners: number, faces: readonly number[]) {
  const g = new T.BufferGeometry(), where = new T.BufferAttribute(new Float32Array(count*corners*3), 3), shade = new T.BufferAttribute(new Float32Array(count*corners*4), 4);
  g.setAttribute('position', where); g.setAttribute('color', shade); g.setIndex(Array.from({ length: count }, (_, i) => faces.map((f) => i*corners+f)).flat());
  const mesh = new T.Mesh(g, ink()); mesh.frustumCulled = false;
  return { mesh, put(i: number, corner: number, x: number, y: number, z: number, [r, g, b]: Ink, a: number) { where.setXYZ(i*corners+corner, x, y, z); shade.setXYZW(i*corners+corner, r, g, b, a); }, sent() { where.needsUpdate = true; shade.needsUpdate = true; } };
}
const SPARKS = 120, DUST = 22, RIM = 8;
/** A spark as it comes off the truck, and as it cools. */
const HOT = inkOf('#ffe28a'), WARM = inkOf('#ff9d1c'), COLD = inkOf('#b5350c'), SETTLES = inkOf('#b3a491');
const cools = (age: number): Ink => { const [from, to, k] = age < .3 ? [HOT, WARM, age/.3] : [WARM, COLD, (age-.3)/.7]; return [0, 1, 2].map((c) => from[c]!+(to[c]!-from[c]!)*k) as unknown as Ink; };

/** Half a spark's width, in px of the page: as thin where she is as tall as the title as in a fight, where less would be nothing. Never as thick as her wheels. */
const THIN = 1.5;
/** How many px of the page one of her units is, as `mesh` is drawn. */
const here = new T.Vector3(), there = new T.Vector3();
const pxOf = (mesh: T.Object3D, by: T.WebGLRenderer, eye: T.Camera): number => { here.set(0, 0, 0).applyMatrix4(mesh.matrixWorld).project(eye); there.set(0, 1, 0).applyMatrix4(mesh.matrixWorld).project(eye); return Math.hypot(there.x-here.x, there.y-here.y)*.5*by.domElement.height/by.getPixelRatio(); };

/** The rail as it is painted (art/painted/rail.py), on its feet: where its middle is beside hers. */
export const RAIL_PICTURE = 'rail';
const BAR: Sheet = { wide: 1440, high: 162, unit: 162*TALL/RAIL, cuts: { bar: [0, 0, 1440, 162, 720, 162, 0, 0] } }, BAR_AT = 18/TALL;

export function marksOf(rig: T.Object3D) {
  const base = rig.getObjectByName('stance')!;
  const around = new T.Group(); around.rotation.set(.34, 0, .1);
  const wide = stroke(KIND_INK.spin, 50, 9, 4.6), low = stroke(KIND_INK.spin, 40, 5.5, 3.6), high = stroke(KIND_INK.spin, 34, 4.5, 3.6);
  low.position.y = -30; high.position.y = 30; around.add(wide, low, high);
  const flick = new T.Group();
  for (const x of [-30, 30]) { const b = stroke(KIND_INK.flip, 20, 7, 4.2); b.rotation.z = Math.PI/2; b.position.x = x; flick.add(b); }
  const sparks = many(SPARKS, 4, [0, 1, 2, 1, 3, 2]), dust = many(DUST, RIM+1, Array.from({ length: RIM }, (_, k) => [0, k+1, (k+1)%RIM+1]).flat());
  let px = 2;
  sparks.mesh.onBeforeRender = (by, _, eye) => { px = pxOf(sparks.mesh, by, eye) || px; };
  // She stands before it, and what flies off it before them both.
  const bar = pane(file(RAIL_PICTURE), BAR), rail = new T.Group(); rail.scale.setScalar(TALL); bar.mesh.renderOrder = -1; rail.add(bar.mesh);
  const root = new T.Group(); root.name = 'marks'; root.scale.copy(base.scale); root.position.y = -.5;
  root.add(around, flick, sparks.mesh, dust.mesh, rail); base.parent!.add(root);
  const fade = (g: T.Object3D, a: number) => { g.visible = a > .01; if (g.visible) g.traverse(o => { if (o instanceof T.Mesh) (o.material as T.Material).opacity = a; }); };
  fade(root, 0);
  return {
    draw(s: Stance, time: number) {
      root.visible = true;
      fade(around, s.swoosh); fade(flick, s.flick); fade(sparks.mesh, s.sparks); fade(rail, s.rail); fade(dust.mesh, s.thud);
      around.position.set(s.at[0], s.at[1]+TALL*.5, 0); around.children.forEach((b, i) => { b.rotation.y = s.turn+.4+i*2.1; });
      const [x, y] = s.ride[3];
      flick.position.set(s.at[0]+x, s.at[1]+y, 0); flick.rotation.y = .5; flick.children.forEach(b => { b.rotation.x = s.ride[5]; });
      // It comes up out of the ground under her, and goes down into it again.
      if (rail.visible) { bar.show('bar', { at: [BAR_AT, 0], high: .25+.75*s.rail }); bar.uniforms.time.value = time; }
      if (sparks.mesh.visible) {
        for (let i = 0; i < SPARKS; i++) {
          const age = (time*(2.2+roll(i, 1)*2.2)+roll(i, 2)) % 1, truck = i%3 ? -20 : 20, vx = -70-170*roll(i, 3)**1.5, vy = 15+125*roll(i, 4), up = s.at[1]+1+(vy*age-150*age*age)*.6, falls = up < 0 ? -1 : 1;
          const at = s.at[0]+truck+vx*age*.6, py = Math.abs(up), dx = vx*.055*(1-.4*age), dy = falls*(vy-300*age)*.055*(1-.4*age), l = Math.hypot(dx, dy) || 1, half = Math.min(1.1, THIN/px)*(.7+.6*roll(i, 9))*(1-.5*age), nx = -dy/l*half, ny = dx/l*half, z = 8*(roll(i, 5)-.2), colour = cools(age), full = Math.min(1, 1.7*(1-age));
          sparks.put(i, 0, at, py, z, colour, full); sparks.put(i, 1, at-dx*.3+nx, py-dy*.3+ny, z, colour, full); sparks.put(i, 2, at-dx*.3-nx, py-dy*.3-ny, z, colour, full); sparks.put(i, 3, at-dx, py-dy, z, colour, 0);
        }
        sparks.sent();
      }
      if (dust.mesh.visible) {
        const out = 1-s.thud;
        for (let i = 0; i < DUST; i++) {
          const side = i%2 ? 1 : -1, far = (.35+.65*roll(i, 6))*out**.6, x = s.at[0]+side*(14+22*roll(i, 8)+40*far), size = (2.5+5*roll(i, 7))*(.5+1.1*out**.5), py = size*.5+9*roll(i, 3)*out**.7;
          dust.put(i, 0, x, py, 6, SETTLES, .5*s.thud);
          for (let k = 0; k < RIM; k++) { const a = 2*Math.PI*k/RIM+roll(i, 2); dust.put(i, k+1, x+size*1.5*Math.cos(a), Math.max(-.4, py+size*Math.sin(a)), 6, SETTLES, 0); }
        }
        dust.sent();
      }
    },
    clear() { root.visible = false; },
  };
}
