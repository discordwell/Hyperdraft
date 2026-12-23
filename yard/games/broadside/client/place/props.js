// props.js: what the sets have that no fight has: signposts, ferries, pumps, benches.
import * as T from 'three'
import { Geo, many, rng, col, round, HUE, signMat } from '../board/look/kit.js'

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

const steel = { d: 0, m: 0.8, r: 0.25 }, matt = { d: 0, r: 0.8 }
/** What hangs on a peg board, each about two tall and flat against z = 0: a wrench, a hammer, a saw, a tyre, a hoop of hose. */
export const TOOLS = [
  (g) => { g.ink('#e2304a', matt).box(0, 0, 0, 0.34, 1.4, 0.2); g.ink('#cfd3e6', steel); g.box(0, 1.4, 0, 0.24, 0.4, 0.14); g.box(-0.3, 1.7, 0, 0.28, 0.5, 0.16); g.box(0.3, 1.7, 0, 0.28, 0.5, 0.16) },
  (g) => { g.ink('#c98a5a', matt).box(0, 0, 0, 0.22, 1.9, 0.18); g.ink('#6f62a6', { d: 0, m: 0.5, r: 0.4 }).box(0.1, 1.7, 0, 1.2, 0.46, 0.34) },
  (g) => { g.ink('#12a06b', matt).box(0, 0, 0, 0.6, 0.6, 0.2); g.ink('#e4ebf6', steel).face([[-0.42, 0.6, 0.02], [0.42, 0.6, 0.02], [0.14, 2.2, 0.02], [-0.14, 2.2, 0.02]], [0, 0, 1]) },
  (g) => g.at(0, 1.1, 0, [Math.PI / 2, 0, 0], () => g.ink('#43305f', matt).lathe([[0.5, -0.16], [0.85, -0.2], [0.85, 0.2], [0.5, 0.16], [0.5, -0.16]], 22)),
  (g) => g.at(0, 1.1, 0, [Math.PI / 2, 0, 0], () => g.ink('#e2304a', { d: 0 }).lathe([[0.55, -0.12], [0.8, -0.16], [0.8, 0.16], [0.55, 0.12], [0.55, -0.12]], 22)),
]
/** a board of pegs on a wall that looks at +z, with tools on it at `at`: [x, which, y?] */
export function pegs(g, x0, x1, y0, y1, z, at) {
  g.ink('#ffcf9a', matt).box((x0 + x1) / 2, y0, z, x1 - x0, y1 - y0, 0.1, { bev: 0.02 }); g.ink('#e0ab7a', matt)
  for (let x = x0 + 0.35; x < x1 - 0.2; x += 0.45) for (let y = y0 + 0.3; y < y1 - 0.15; y += 0.45) g.box(x, y, z + 0.06, 0.08, 0.08, 0.02, { bev: 0 })
  for (const [x, which, y = (y0 + y1) / 2 - 1.1] of at) g.at(x, y, z + 0.2, () => TOOLS[which](g))
}

/** a flat sign of w by h that looks at +z, painted by draw(ctx, w, h) in a space `px` pixels wide */
export function board(w, h, px, draw) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); draw(c.getContext('2d'), c.width, c.height)
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return new T.Mesh(new T.PlaneGeometry(w, h), signMat(t))
}
