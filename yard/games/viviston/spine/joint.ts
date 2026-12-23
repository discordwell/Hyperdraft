// Where an arm is joined to her: one point, the shoulder the painted limb turns about. Whoever moves the arm asks for that point, hands over finished triangles on a page, and draws nothing on her skin.
import * as THREE from 'three';
import { clamp } from './net.ts';
import type { V } from './net.ts';
import { Pile } from './pile.ts';
import type { Four } from './pile.ts';
import type { Sheet, Solid } from './tool.ts';

/** Dots of the page to one unit of hers. */
const S = 100;
export type Joint = { /** on the page, y down */ root: [number, number]; /** how large the arm is */ k: number; /** which way her skin faces there, as an angle on the page */ out: number };
export type Unit = { name: string; w: number; h: number; x: number; y: number; S?: [number, number]; E?: [number, number]; half?: number; /** the same hand without its thumb: drawn again before a thing it holds */ front?: unknown };
/** The page an arm is drawn on. `over`: how far before what was drawn so far the next piece lies (a thumb behind a thing, the fingers before it), in units. */
export type ArmPage = { w: number; h: number; over: number; mesh(u: Unit, v: Float32Array, tri: Uint32Array, o?: { al?: number }): void };
export class Joints {
  readonly page: ArmPage; readonly mesh: THREE.Mesh; private pile = new Pile(); private now = { x: 0, Y: 0, z: 0, id: 0, colour: [0, 0, 0] as V, n: 0 };
  readonly b: Solid; readonly s: Sheet; readonly rows: readonly { x: number; y: number; k: number }[]; private readonly at: V;
  constructor(b: Solid, s: Sheet, rows: readonly { x: number; y: number; k: number }[], at: V, material: THREE.Material) {
    this.b = b; this.s = s; this.rows = rows; this.at = at;
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), material); this.mesh.frustumCulled = false;
    this.page = { w: 1728, h: 934, over: 0, mesh: (u, v, tri, o) => {
      if (o?.al !== undefined && o.al < 1) return; const r = this.s.at[u.name]; if (!r) throw new Error(`no picture of ${u.name} on the sheet`); const p = this.pile, q = this.now, base = p.pos.length / 3, W = this.page.w / 2 / S, H = this.page.h / 2 / S, lift = 0.03 + 0.012 * q.n++ + this.page.over, limb = u.S && u.E ? { S: [u.S[0] - u.x, u.S[1] - u.y] as const, d: Math.atan2(u.E[1] - u.S[1], u.E[0] - u.S[0]), half: u.half ?? 40 } : undefined; p.now = [...q.colour, 0] as Four;
      // towards her the limb spreads like the foot of a tree: which way it runs on the page is read from its own corners
      const on = (i: number): [number, number] => [v[i]! * W + this.at[0], v[i + 1]! * H + this.at[1]], along = (i: number) => limb ? ((v[i + 4]! * u.w - limb.S[0]) * Math.cos(limb.d) + (v[i + 5]! * u.h - limb.S[1]) * Math.sin(limb.d)) / limb.half : 9, across = (i: number) => limb ? (-(v[i + 4]! * u.w - limb.S[0]) * Math.sin(limb.d) + (v[i + 5]! * u.h - limb.S[1]) * Math.cos(limb.d)) / limb.half : 9; let A: [number, number] = [0, 1];
      if (limb) { let best = 9; for (let i = 0; i < v.length; i += 7) { const l = along(i), c = Math.abs(across(i)); if (l > 2 && l < 4 && c < best) { const [x, y] = on(i), d = Math.hypot(x - q.x, y - q.Y); best = c; A = [(x - q.x) / d, (y - q.Y) / d]; } } }
      for (let i = 0; i < v.length; i += 7) { let [x, y] = on(i); const a = v[i + 4]!, c = v[i + 5]!, grown = limb ? clamp((0.9 - along(i)) / 2.1) : 0; if (grown > 0) { const X = x - q.x, Y = y - q.Y, l = X * A[0] + Y * A[1], f = 1.1 * grown * grown; x += (X - l * A[0]) * f; y += (Y - l * A[1]) * f; } const far = Math.hypot(x - q.x, y - q.Y), t = clamp(far / 0.9), z = Math.max(q.z, this.b.front(x, y) + 0.08) + lift + 0.12 * t * t * (3 - 2 * t); p.corner([x, y, z], [0, 0, 1], 'card', 0, 1, q.id, [r[0] + r[2] * a, r[1] + r[3] * c, grown, 1]); }
      for (const j of tri) p.idx.push(base + j);
    } };
  }
  /** The shoulder of arm i as it stands now, and from here on what is drawn belongs to that arm. */
  joint(i: number): Joint {
    const q = this.rows[i]!, { x } = this.b.at(q.x, q.y), Y = this.b.mid(x) + (2 * q.y - 1) * this.b.half(x), up = (d: number) => this.b.mid(x + d) + this.b.half(x + d) * Math.sign(q.y - 0.5), slope = (up(0.1) - up(-0.1)) / 0.2; this.page.over = 0; this.now = { x, Y, /* the arm hangs level before her: over the swelling it stands on, and nearer only where her side comes forward */ z: this.b.front(x, Y) + q.k * this.b.long * 0.42, id: 480 + i, colour: this.b.colour(x, this.b.at(q.x, clamp(q.y, 0.1, 0.9)).s), n: 0 };
    return { root: [(x - this.at[0]) * S + this.page.w / 2, this.page.h / 2 - (Y - this.at[1]) * S], k: (q.k * this.b.long * S) / 100, out: q.y >= 0.5 ? Math.atan2(-1, -slope) : Math.atan2(1, slope) };
  }
  begin() { this.pile = new Pile(); }
  /** All arms are drawn: they go to the card. */
  end() { const g = this.mesh.geometry, p = this.pile, was = g.getAttribute('position') as THREE.BufferAttribute | undefined; if (was && was.count === p.pos.length / 3 && g.index!.count === p.idx.length) { for (const [n, a] of [['position', p.pos], ['more', p.more], ['own', p.own]] as const) { const b = g.getAttribute(n) as THREE.BufferAttribute; (b.array as Float32Array).set(a); b.needsUpdate = true; } return; } this.mesh.geometry = p.made(); g.dispose(); }
}
