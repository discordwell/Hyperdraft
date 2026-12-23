// helm.js: how she moves. No picture and no clock in here: a state, orders, and steps of one thirtieth of a second, so
// that what is foretold is what happens. One unit is a hundred metres; x is ahead and z to starboard when her heading is 0.
export const STEP = 1 / 30, BAR = 8, WHEEL = Math.PI / 4
const DOWN = 1.7 // seconds an order takes to go down through the decks
const YAW = 0.082, FAST = 5.2

export const fresh = () => ({ n: 0, x: 0, z: 0, h: 0, v: 0, w: 0, rudder: 0, want: 0, power: 0, steam: 0, due: [] })

/** order: 'port' | 'starboard' | 'ahead' */
export const order = (s, what) => ({ ...s, due: [...s.due, { n: s.n + Math.round(DOWN / STEP), what }] })

export function step(s) {
  let { n, x, z, h, v, w, rudder, want, power, steam, due } = s
  n++
  if (due.length && due[0].n <= n) {
    for (const d of due) if (d.n <= n) { if (d.what === 'ahead') power = Math.min(1, Math.ceil(power * 3 + 0.02) / 3 + 1 / 3); else { want += d.what === 'port' ? -WHEEL : WHEEL; power = Math.max(power, 0.12) } }
    due = due.filter((d) => d.n > n)
  }
  // the engines take most of a bar to answer, and what they were told fades to slow ahead
  if (power > 1 / 3) power -= STEP / 75
  steam += (power - steam) * STEP / 2.6
  v += (steam * FAST * (1 - Math.abs(w) * 3.2) - v) * STEP / 5.5
  // the wheel is a wish; the rudder follows it, she follows the rudder, and she goes a little past
  const to = Math.max(-YAW, Math.min(YAW, (want - h) * 0.34)) - w
  rudder += (to * 0.62 - rudder) * STEP / 1.1
  w += rudder * STEP
  h += w * STEP
  x += Math.cos(h) * v * STEP; z += Math.sin(h) * v * STEP
  return { n, x, z, h, v, w, rudder, want, power, steam, due }
}
export function after(s, steps) { for (let i = 0; i < steps; i++) s = step(s); return s }

/** Where she will be at the end of this bar and of the ones after it. */
export function foretell(s, bars = 2) {
  const per = Math.round(BAR / STEP), out = []; let to = (Math.floor(s.n / per) + 1) * per
  for (let i = 0; i < bars; i++, to += per) { s = after(s, to - s.n); out.push(s) }
  return out
}
/** Whether anything ordered is still to come. */
export const settling = (s) => s.due.length > 0 || Math.abs(s.want - s.h) > 0.012 || Math.abs(s.w) > 0.003 || Math.abs(s.steam * FAST - s.v) > 0.35
