// motion.js: how she goes. An order is given now and happens later: it waits LAG seconds, then takes LAST seconds to happen, and the next may begin NEXT seconds after it.
// She is moved in small equal steps, and the marks on the grid are made by taking the same steps ahead of time; so they are where she will be, to the metre.
export const LAG = 1.7, LAST = 13, NEXT = 6.5, TURN = 30 * Math.PI / 180, WAY = { wheel: 540, ahead: 1120 }, DT = 1 / 30, BOW = 2600
const PIVOT = 560, ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (6 * u - 15) + 10))
export const fresh = (t = 0) => ({ t, x: 0, z: 0, h: 0, v: 0, w: 0, orders: [] })
/** kind: 'port' | 'star' | 'ahead'. Returns when it will have happened */
export function order(s, kind) { const last = s.orders.at(-1), at = Math.max(s.t, last ? last.at + NEXT : 0), o = { kind, at, end: at + LAG + LAST, turn: kind === 'port' ? -TURN : kind === 'star' ? TURN : 0, way: kind === 'ahead' ? WAY.ahead : WAY.wheel }; s.orders.push(o); return o }
export function step(s) {
  const a = s.t, b = a + DT; let dh = 0, ds = 0; for (const o of s.orders) { const k = ease((b - o.at - LAG) / LAST) - ease((a - o.at - LAG) / LAST); dh += k * o.turn; ds += k * o.way } const m = s.h + dh / 2
  // she turns about a place well forward, so her stern swings wide
  s.x += Math.cos(m) * ds + PIVOT * (Math.cos(s.h) - Math.cos(s.h + dh)); s.z += Math.sin(m) * ds + PIVOT * (Math.sin(s.h) - Math.sin(s.h + dh)); s.h += dh; s.v = ds / DT; s.w = dh / DT; s.t = b; if (s.orders.length && s.orders[0].end < s.t - 0.1) s.orders = s.orders.filter((o) => o.end >= s.t - 0.1)
}
/** where she will stand when each order has happened, and the way her bow takes to get there; more: an order that is only being thought about */
export function ahead(s, more) { const q = { ...s, orders: s.orders.slice() }; if (more) order(q, more); const ends = q.orders.map((o) => ({ ...o })), track = [], bow = () => track.push([q.x + Math.cos(q.h) * BOW, q.z + Math.sin(q.h) * BOW]); let i = 0, n = 0; while (i < ends.length && n < 9000) { if (n++ % 6 === 0) bow(); if (q.t >= ends[i].end) { Object.assign(ends[i], { x: q.x, z: q.z, h: q.h }); i++; continue } step(q) } if (ends.length) bow(); return { ends, track } }
