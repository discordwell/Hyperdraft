import * as T from 'three';
import { KIND_INK } from '../skin.tsx';
import { RAIL, TALL, type Stance } from './tricks.ts';

/**
 * What a trick throws off, each kind in its own ink, as on the bar: a gold swoosh round her as she turns, a pale blue
 * one round the board as it flips, the rail she grinds with amber sparks off her trucks, and dust as the wheels come
 * down.
 */
const flat = (colour: string) => new T.MeshBasicMaterial({ color: colour, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });

/** A band round the upright, thick at its head and thinning to nothing at its tail. */
function band(colour: string, radius: number, wide: number, sweep: number) {
  const n = 40, pos: number[] = [], ink: number[] = [], at: number[] = [];
  for (let i = 0; i <= n; i++) {
    const k = i/n, a = -k*sweep, half = wide*.5*(1-k)**.7, lit = (1-k)**1.4;
    for (const s of [-1, 1]) { pos.push(radius*Math.cos(a), s*half, radius*Math.sin(a)); ink.push(lit, lit, lit); }
    if (i) at.push(2*i-2, 2*i-1, 2*i, 2*i-1, 2*i+1, 2*i);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(ink, 3)); g.setIndex(at);
  const m = new T.Mesh(g, flat(colour)); m.frustumCulled = false; return m;
}

/** A handful of streaks, each a sliver from its bright head to its dark tail. */
function streaks(colour: string, count: number) {
  const g = new T.BufferGeometry(), where = new T.BufferAttribute(new Float32Array(count*9), 3), ink = new T.BufferAttribute(new Float32Array(count*9), 3);
  g.setAttribute('position', where); g.setAttribute('color', ink);
  const mesh = new T.Mesh(g, flat(colour)); mesh.frustumCulled = false;
  return { mesh, set(i: number, x: number, y: number, z: number, dx: number, dy: number, wide: number, lit: number) {
    const l = Math.hypot(dx, dy) || 1, nx = -dy/l*wide, ny = dx/l*wide;
    where.setXYZ(3*i, x+nx, y+ny, z); where.setXYZ(3*i+1, x-nx, y-ny, z); where.setXYZ(3*i+2, x-dx, y-dy, z);
    ink.setXYZ(3*i, lit, lit, lit); ink.setXYZ(3*i+1, lit, lit, lit); ink.setXYZ(3*i+2, 0, 0, 0);
  }, sent() { where.needsUpdate = true; ink.needsUpdate = true; } };
}
const SPARKS = 72, DUST = 26;
/** The same scatter each time, so a still of a moment is one picture. */
const roll = (i: number, k: number) => { const v = Math.sin(i*127.1+k*311.7)*43758.5453; return v-Math.floor(v); };

export function marksOf(rig: T.Object3D) {
  const base = rig.getObjectByName('stance')!;
  const around = new T.Group(); around.rotation.set(.34, 0, .1);
  const wide = band(KIND_INK.spin, 50, 9, 4.6), low = band(KIND_INK.spin, 40, 5, 3.6), high = band(KIND_INK.spin, 34, 4, 3.6);
  low.position.y = -30; high.position.y = 30; around.add(wide, low, high);
  const flick = new T.Group();
  for (const x of [-30, 30]) { const b = band(KIND_INK.flip, 20, 5, 4.2); b.rotation.z = Math.PI/2; b.position.x = x; flick.add(b); }
  const sparks = streaks(KIND_INK.grind, SPARKS), dust = streaks('#b9c6d6', DUST);
  const rail = new T.Group(), bar = new T.Mesh(new T.BoxGeometry(160, 2.6, 2.6), new T.MeshBasicMaterial({ color: KIND_INK.grind, transparent: true }));
  bar.position.set(18, RAIL-1.3, 0); rail.add(bar);
  for (const x of [-44, 80]) { const post = new T.Mesh(new T.BoxGeometry(2, RAIL-2, 2), new T.MeshBasicMaterial({ color: KIND_INK.grind, transparent: true })); post.position.set(x, RAIL/2-1, 0); rail.add(post); }
  const root = new T.Group(); root.name = 'marks'; root.scale.copy(base.scale); root.position.y = -.5;
  root.add(around, flick, sparks.mesh, dust.mesh, rail); base.parent!.add(root);
  const fade = (g: T.Object3D, a: number) => { g.visible = a > .01; if (g.visible) g.traverse(o => { if (o instanceof T.Mesh) (o.material as T.Material).opacity = a; }); };
  fade(root, 0);
  return {
    draw(s: Stance, time: number) {
      root.visible = true;
      fade(around, s.swoosh); fade(flick, s.flick); fade(sparks.mesh, s.sparks); fade(rail, s.rail*.8); fade(dust.mesh, s.thud);
      around.position.set(s.at[0], s.at[1]+TALL*.5, 0); around.children.forEach((b, i) => { b.rotation.y = s.turn+.4+i*2.1; });
      const [x, y] = s.ride[3];
      flick.position.set(s.at[0]+x, s.at[1]+y, 0); flick.rotation.y = .5; flick.children.forEach(b => { b.rotation.x = s.ride[5]; });
      rail.scale.x = .3+.7*s.rail;
      if (sparks.mesh.visible) {
        for (let i = 0; i < SPARKS; i++) {
          const age = (time*(2.4+roll(i, 1)*2)+roll(i, 2)) % 1, truck = i%3 ? -20 : 20, vx = -80-140*roll(i, 3), vy = 25+105*roll(i, 4);
          sparks.set(i, s.at[0]+truck+vx*age*.6, Math.abs(s.at[1]+1+(vy*age-130*age*age)*.6), 8*(roll(i, 5)-.2), vx*.1, (vy-260*age)*.1, 1.5*(1-age*.6), (1-age)**.8);
        }
        sparks.sent();
      }
      if (dust.mesh.visible) {
        const out = 1-s.thud;
        for (let i = 0; i < DUST; i++) {
          const side = i%2 ? 1 : -1, far = (.35+.65*roll(i, 6))*out**.6, up = 18*roll(i, 7)*out**.7;
          dust.set(i, s.at[0]+side*(14+26*roll(i, 8)+46*far), 1.5+up, 6, side*(5+15*s.thud), up*.35, 1.5*s.thud, .5*s.thud);
        }
        dust.sent();
      }
    },
    clear() { root.visible = false; },
  };
}
