// ground.js: what is under and behind a stop on each road. The road runs along x, its far kerb at z = 0; the stop stands
// behind the kerb (z < 0), you on the road (z > 0), the camera in front of both.
import { Geo, HUE, many, rng, rect, round, lerp } from '../board/look/kit.js'
import { film, lot, streetLamps, guardRail, cliff, headland, PAINT } from '../board/look/road.js'
import { fleet, tree } from '../board/look/ships.js'

/** A plate to stand on: pavement, a yard, a parking lot. */
export function pad(poly, { y = 0.3, top = '#eadff5', side = '#8f7cc4', deep = 1.1 } = {}) {
  const g = new Geo(); g.ink(side, { r: 0.8 }).prism(poly, -deep, y, { bev: 0.09, bb: 0.25, top: { c: top, r: 0.9 }, edge: { c: '#ffffff', d: 0 } }); return many(g.bake({ maxEdge: 1.2, cell: 0.12 }), 1)
}
/** A road along x from kerb to edge, with its lines. */
function road(k, z0, z1, { lanes = 2, arrows = true, x = 90 } = {}) {
  k.add(film(k.act, [[[-x, z0], [x, z0], [x, z1], [-x, z1]]]))
  for (const z of [z0 + 0.45, z1 - 0.45]) k.road.stroke([[-x, z], [x, z]], { w: 0.1, k: 0.9 })
  for (let i = 1; i < lanes; i++) { const z = lerp(z0, z1, i / lanes); k.road.stroke([[-x, z], [x, z]], { w: 0.1, style: 'dash', period: 3.6, k: 0.8 }) }
  if (arrows) for (let i = 0; i < lanes; i++) for (const q of [-24, 15]) k.road.arrow(q + i * 5, lerp(z0, z1, (i + 0.5) / lanes), 0, 'ahead')
}

/** Side Streets: a road, a pavement of width `deep` behind it, and the town behind that. */
export function streets(k, { deep = 13, wide = 13, yard, lamps = true } = {}) {
  road(k, 0, wide)
  k.add(pad(rect(-60, 60, -deep, -0.05), yard ? { top: yard } : {}))
  k.add(lot([[-60, -deep - 21], [60, -deep - 21], [60, -deep - 0.8], [-60, -deep - 0.8]], { seed: 5 }))
  k.add(lot([[-60, wide + 1], [60, wide + 1], [60, wide + 14], [-60, wide + 14]], { seed: 9 }))
  if (lamps) k.add(streetLamps([-31, -17, 19, 33].map((x) => ({ x, z: -0.9, a: Math.PI / 2 })), k.road))
}

const CARS = ['#ff8fb4', '#ffffff', '#ffc31f', '#8fd8c8', '#e2304a', '#9b7fe0', '#5fc6e8', '#ffd9a0', '#2fae7c'], KIND = ['van', 'saloon', 'barge', 'tug', 'saloon', 'van']
/** Lines of ships on lanes along x. gap: a free stretch [from, to] on lane i. */
export function traffic(k, { z0, lanes, lane = 5.2, x0 = -58, x1 = 58, seed = 3, gaps = {}, back = false, brake = 0.7 }) {
  const r = rng(seed), list = []
  for (let i = 0; i < lanes; i++) for (let x = x0 + r() * 5; x < x1; x += 7.6 + r() * 3.4) { const g = gaps[i]; if (g && x > g[0] && x < g[1]) continue; list.push({ kind: KIND[Math.floor(r() * KIND.length)], x, z: z0 + (i + 0.5) * lane + (r() - 0.5) * 0.7, a: (back ? Math.PI : 0) + (r() - 0.5) * 0.05, c: CARS[Math.floor(r() * CARS.length)], brake: r() < brake ? 1 : 0 }) }
  return k.add(fleet(list))
}
/** The Freeway: eight lanes of somebody else behind the shoulder you stand on. */
export function freeway(k, { deep = 12, wide = 12, lanes = 4, top = '#dfe8fb' } = {}) {
  road(k, 0, wide); k.add(pad(rect(-60, 60, -deep, -0.05), { top, side: '#6f86d6' }))
  const z1 = -deep - 3, z0 = z1 - lanes * 5.2; road(k, z0, z1, { lanes, arrows: false }); k.add(guardRail([[-60, -deep + 0.35], [60, -deep + 0.35]], { every: 2.4 })); return traffic(k, { z0, lanes })
}
/** The Coast Road: a shelf of grass above the sea, and nobody on it. */
export function coast(k, { deep = 12, wide = 12, top = '#c9c884', back = true } = {}) {
  road(k, 0, wide); const line = Array.from({ length: 41 }, (_, i) => { const x = 60 - i * 3; return [x, -deep - Math.sin(x * 0.13) * 1.4 - Math.sin(x * 0.31) * 0.6] })
  const g = new Geo(), r = rng(8); g.ink('#d98aa8', { r: 0.95 }).prism([...line, [-60, -0.05], [60, -0.05]], -0.9, 0.28, { bev: 0.1, top: { c: top, r: 0.95, d: 0 }, edge: { c: '#f3e6b0', d: 0 } })
  for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 110, z = -1.5 - r() * (deep - 3); if (Math.abs(x) > 13 || z < -deep + 2.5) tree(g, x, 0.28, z, r, 2.4 + r() * 2) }
  k.add(many(g.bake({ maxEdge: 1.4, cell: 0.14 }), 1)); k.add(cliff(line, { side: 1 })); k.road.stroke([[-60, wide - 1.2], [60, wide - 1.2]], { w: 0.05, k: 0.5 })
  if (back) { const far = headland(20, 62, (x) => 7 + 3 * Math.sin(x * 0.1), { high: 3.4 }); far.position.set(20, -7, -56); k.add(far) }
}

/** A signpost with blank arms, a letter box and other things every road has. */
export function post(x, z, { y = 0.3, h = 4.4, c = HUE.cream, arms = [[0.86, 1, HUE.exit], [0.68, -1, HUE.park]] } = {}) {
  const g = new Geo(); g.at(x, y, z, () => { g.with('#f4efff', { d: 0 }, () => g.lathe([[0.3, 0], [0.3, 0.2], [0.13, 0.3], [0.11, h]], 10)); for (const [q, s, ink] of arms) { g.with('#ffffff', { d: 0 }, () => g.prism(round(Math.min(0, s * 2.6), Math.max(0, s * 2.6), -0.1, 0.1, 0.08, 1), h * q, h * q + 0.72, { bev: 0 })); g.with(ink, { d: 0, r: 0.4 }, () => g.box(s * 1.3, h * q + 0.08, 0.02, 2.44, 0.56, 0.24, { bev: 0 })) } })
  return many(g.bake({ maxEdge: 0 }), 1)
}
export { PAINT }
