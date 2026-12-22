// weight.js: what both ships have in common when they come round. The table says where she lies; so much of her is there later: she starts late, is behind all the way, goes a little past it and comes back.
/** whoever has asked for less motion: she does not lean and is not pushed, and what a side leaves lies there at once */
export const calm = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const PULL = 9, HOLD = 3.6
/** the seconds she is behind while she swings: what the ice does because of her waits as long (../board/sea.js) */
export const LAG = calm ? 0 : HOLD / PULL
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
/** Called when she has been put where the table wants her. Gives how fast she comes round. A table that wants her there at once sets p.late to null */
export function late(p, dt) {
  const want = -p.rotation.y; if (calm || !p.late || Math.abs(wrap(want - p.late.a)) > 0.8) p.late = { a: want, v: 0 }
  const q = p.late, n = Math.max(1, Math.ceil(dt / 0.016)), h = dt / n; for (let i = 0; i < n; i++) { q.v += (PULL * wrap(want - q.a) - HOLD * q.v) * h; q.a += q.v * h }
  if (Math.abs(q.v) < 2e-4 && Math.abs(wrap(want - q.a)) < 2e-4) { q.a = want; q.v = 0 } p.rotation.y = -q.a; return q.v
}
