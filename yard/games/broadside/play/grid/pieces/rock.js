// rock.js: one block of ice or stone, broken long ago, with flat faces and hard edges: what drifts far off (../her/sky.js) and what lies on the board as rubble (ridges.js) are the same thing.
import * as T from 'three'

/** about one unit from its middle to its rim, longer than wide. seed: which one; cuts: how many flat faces it has at most; long, high, wide: how it is drawn out; rough: how much nearer to its middle a face may lie than another */
export function rock(seed, { cuts = 15, long = 1.35, high = 0.9, wide = 0.8, rough = 0.34 } = {}) {
  let n = seed * 7919 % 2147483647; const r = () => { n = (n * 16807) % 2147483647; return n / 2147483647 }, V = (x, y, z) => new T.Vector3(x, y, z), P = []
  const planes = Array.from({ length: cuts }, (_, i) => { const y = 1 - 2 * (i + 0.5) / cuts, a = i * 2.39996 + 1.1 * (r() - 0.5), k = Math.sqrt(1 - y * y); return { n: V(k * Math.cos(a), y, k * Math.sin(a)), d: 1 - rough + rough * r() } })
  // each face is a wide sheet from which all the other faces cut off what lies beyond them
  for (const p of planes) { const u = V(0, 1, 0).cross(p.n); if (u.length() < 1e-3) u.set(1, 0, 0); u.normalize(); const v = p.n.clone().cross(u), m = p.n.clone().multiplyScalar(p.d); let poly = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => m.clone().addScaledVector(u, a * 4).addScaledVector(v, b * 4))
    for (const q of planes) { if (q === p) continue; const out = [], f = (a) => a.dot(q.n) - q.d; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], s = f(a), t = f(b); if (s <= 0) out.push(a); if ((s < 0) !== (t < 0)) out.push(a.clone().lerp(b, s / (s - t))) }); poly = out }
    for (let i = 1; i + 1 < poly.length; i++) for (const c of [poly[0], poly[i], poly[i + 1]]) P.push(c.x * long, c.y * high, c.z * wide) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g
}
