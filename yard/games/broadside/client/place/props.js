// props.js: what the sets have that no fight has: signposts, ferries, pumps, benches.
import * as T from 'three'
import { Geo, many, rng, col, round, HUE } from '../board/look/kit.js'

/** tiny ferries that thread between the hulls, each a light and a speck: they say how large everything else is */
export function gnats(scene, n, path) {
  const g = new Geo().ink('#ffffff', { t: 1, d: 0 }); g.box(0, 0, 0, 0.17, 0.07, 0.08, { bev: 0 }); g.with({ c: '#ffe9b0', g: 6, d: 0, t: -1 }, () => g.box(0.09, 0.01, 0, 0.035, 0.05, 0.06, { bev: 0 })); g.with({ c: '#ff4a68', g: 5, d: 0, t: -1 }, () => g.box(-0.09, 0.01, 0, 0.03, 0.045, 0.06, { bev: 0 }))
  const m = many(g.bake({ ao: false }), n), r = rng(3), q = Array.from({ length: n }, () => [r(), r(), r(), r()]); m.receiveShadow = false; q.forEach((_, i) => m.setColorAt(i, col(['#ffffff', '#ffd6e4', '#c9f2e4', '#ffe9a8'][i % 4]))); scene.add(m)
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), one = new T.Vector3(1, 1, 1), p3 = new T.Vector3()
  return (t) => { q.forEach((k, i) => { const p = path(k, t, i); m.setMatrixAt(i, M.compose(p3.set(p[0], p[1], p[2]), Q.setFromEuler(E.set(0, -p[3], 0)), one)) }); m.instanceMatrix.needsUpdate = true }
}

/** the post of a road sign, with a foot; the sign itself is the page's own and is pinned to it */
export function post(list) {
  const g = new Geo(); for (const { x, z, h, r = 0.09 } of list) { g.ink('#c9cfe6', { r: 0.35, m: 0.5, d: 0 }).tube(x, 0, z, r, h, { seg: 10 }); g.ink('#8a73cf', { r: 0.7, d: 0 }).prism(round(x - 0.34, x + 0.34, z - 0.34, z + 0.34, 0.1, 2), 0, 0.22, { bev: 0.06 }) }
  return many(g.bake({ maxEdge: 0, ao: false }), 1)
}
