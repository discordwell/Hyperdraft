// The dull players and the one that looks ahead. All use the same list of acts; they differ in what they count.
import { start, end, act, acts, rel, laneOf, where, box, FOES, FULL, coming } from './model.mjs'
const COST = { courier: 5, rig: 7, bus: 8, kid: 2, paper: 6, tail: 6, weaver: 5 }
export const caught = (s) => { let n = 0; for (const f of s.foes) { const l = where(s, f); if ((l === 'L' && s.bellL) || (l === 'R' && s.bellR)) n += f.hp } return n }
const loaded = (s) => s.L.length + s.R.length
// what the sides could still catch: as she lies now, or as she will lie once the ordered swing has come
function promise(e) {
  const dir = e.now || e.next, h = e.her.h ? { ...e.her, h: 0 } : dir ? { ...e.her, h: (dir + 4) % 4 } : e.her; let v = 0
  for (const side of ['L', 'R']) {
    const q = Math.min(1, (e[side].length + 0.5) / FULL); if (e['bell' + side]) continue
    let n = 0; for (const f of e.foes) if (laneOf(...rel(h, f.x, f.y)) === side) n++
    v += q * q * n * 3
  }
  return v
}
export function worth(e) {                             // how good a position is, for one who looks ahead
  if (e.over === 'won') return 1000 + e.her.hull * 5 - e.t * 4
  if (e.over) return -1000 + e.t
  let v = e.her.hull * 5 + loaded(e) * 1 + caught(e) * 5 + promise(e) - coming(e) * 10
  const b = box(e.her); for (const f of e.foes) v -= COST[f.kind] + (f.x > b[1] ? 4 : 0)
  for (const m of e.mine) v += m.kind === 'guard' ? 2 : 1.2
  for (const t of e.torps) if (!t.my) v -= 3
  return v
}
const key = (s) => `${s.her.x},${s.her.y},${s.her.h},${s.now},${s.next},${s.L.length},${s.R.length},${s.her.hull}|${s.foes.map((f) => f.x + '.' + f.y + '.' + f.hp).join()}|${s.mine.map((m) => m.kind[0] + m.x + '.' + m.y).join()}|${s.torps.map((t) => t.x + '.' + t.y).join()}`
export let sims = 0
// the best whole turns by a score of the board after END; width K
export function turns(s, score, K, deep = 7, only = null) {
  const root = { s, a: [], e: end(s) }; root.v = score(root.e, s, s); sims++
  let front = [root]; const all = [root], seen = new Set([key(root.e)])
  for (let i = 0; i < deep && front.length; i++) {
    const kids = []
    for (const p of front) for (const a of acts(p.s)) {
      if (only && !only(a, p.s)) continue
      const n = act(p.s, a); const e = n.over ? n : end(n); sims++
      const q = key(e) + n.hand.length; if (seen.has(q)) continue; seen.add(q)
      kids.push({ s: n, a: [...p.a, a], e, v: score(e, s, n) })
    }
    kids.sort((a, b) => b.v - a.v); front = kids.slice(0, K); all.push(...kids.slice(0, K * 2)); front = front.filter((p) => !p.s.over)
  }
  return all.sort((a, b) => b.v - a.v)
}
const guess = (s) => ({ ...s, r: (s.r ^ 0x5bd1e995) >>> 0 })   // it does not know its next cards
const turnScore = (w) => (e, s0) => {
  if (e.over === 'won') return 1e4; if (e.over === 'towed') return -1e4
  return (e.dealt - s0.dealt) * w.hit + caught(e) * w.soon - (e.lost - s0.lost) * w.hull - (e.knocked - s0.knocked) * w.card + loaded(e) * 0.4 + e.mine.length * w.ships + (w.more ? w.more(e, s0) : 0) + (w.force && (e.now || e.R.length > s0.R.length) ? 5 : 0)
}
const inLane = (e, want) => { let b = 0; for (const f of e.foes) { const [a, r] = rel(e.her, f.x, f.y); if (laneOf(a, r) === want) b = Math.max(b, 10 - Math.abs(a)) } return b }
const near = (e) => { let b = 99; for (const f of e.foes) b = Math.min(b, Math.abs(f.x - e.her.x) + Math.abs(f.y - e.her.y)); return b === 99 ? 0 : b }
const one = (w, only) => (s) => turns(guess(s), turnScore(w), 6, 7, only)[0].a
function search(widths, only) {
  return (s) => {
    const g = guess(s), [K, B] = widths[0], roots = turns(g, worth, K, 7, only).slice(0, B); let best = null
    for (const p of roots) { const v = p.e.over ? p.v : ahead(p.e, 1); if (!best || v > best.v) best = { v, a: p.a } }
    return best.a
    function ahead(e, d) { if (d >= widths.length) return worth(e); const [K, B] = widths[d]; let m = -1e9; for (const p of turns(e, worth, K, 6, only).slice(0, B)) m = Math.max(m, p.e.over ? p.v : ahead(p.e, d + 1)); return m }
  }
}
const BEAM = [[8, 8], [4, 2], [3, 1]], across = (e) => e.her.h % 2
const BEAT = ['load', 'load', 'wheel', 'load']
const clock = (a, s) => (a.k !== 'load' && a.k !== 'wheel') || (a.k === BEAT[(s.t - 1) % 4] && (a.k === 'wheel' ? a.dir === 1 : a.side === 'R'))
export const PLAYERS = {
  HIDE: one({ hit: 3, soon: 0, hull: 3, card: 1, ships: 0.2 }),                                     // this turn only: least hurt, most hit
  HIDEplus: one({ hit: 3, soon: 3, hull: 3, card: 1, ships: 0.2 }),                                 // the same, and it counts what a side that is full now will catch
  TAIL: one({ hit: 2, soon: 2, hull: 2, card: 0.5, ships: 0.2, more: (e) => { const n = e.over ? e : end(e); return inLane(n, 'front') * 2 + inLane(e, 'front') } }), // keeps a driver dead ahead
  PARK: one({ hit: 2, soon: 3, hull: 6, card: 2, ships: 1 }, (a) => a.k !== 'wheel'),                // never touches the wheel, guards first
  RUN: one({ hit: 1.5, soon: 1.5, hull: 4, card: 1, ships: 0.2, more: (e) => { const n = e.over ? e : end(e); return near(n) * 1.5 } }), // as far from everybody as she can
  SWARM: one({ hit: 3, soon: 0, hull: 3, card: 0, ships: 3 }, (a) => a.k !== 'load'),                // small ships only, never loads
  ZIGZAG: one({ hit: 3, soon: 3, hull: 3, card: 1, ships: 0.2, more: (e) => { const n = e.over ? e : end(e); return across(e) * 3 + across(n) * 6 } }), // across the street whenever she can
  CLOCK: one({ hit: 3, soon: 3, hull: 3, card: 1, ships: 0.2, force: 1 }, (a, s) => clock(a, s)),     // always the same four turns for her: load, load, wheel, load
  CLOCK3: search(BEAM, (a, s) => clock(a, s)),                                                        // the same, with small ships that look three turns ahead
  TWO: search([[5, 5], [3, 1]]),                                                                     // looks two turns ahead
  THREE: search(BEAM),                                                                               // looks three turns ahead
  noWheel: search(BEAM, (a) => a.k !== 'wheel'), noLoad: search(BEAM, (a) => a.k !== 'load'), noShips: search(BEAM, (a) => a.k !== 'send'),
  noTorpedo: search(BEAM, (a, s) => !(a.k === 'send' && s.hand[a.i] === 'torpedo')), noOrder: search(BEAM, (a) => a.k !== 'order'), noBeep: search(BEAM, (a) => a.k !== 'beep'),
  noGuard: search(BEAM, (a, s) => !(a.k === 'send' && s.hand[a.i] === 'guard')),
}
// where she lies beside the nearest driver when a turn ends, seen from the driver, who looks up the street
export function place(s) {
  const b = box(s.her); let m = null
  for (const f of s.foes) {
    const x = f.x < b[0] ? b[0] - f.x : f.x > b[1] ? b[1] - f.x : 0, y = f.y < b[2] ? b[2] - f.y : f.y > b[3] ? b[3] - f.y : 0, q = Math.abs(x) + Math.abs(y)
    if (!m || q < m[0]) m = [q, (x > 0 ? 'ahead' : x < 0 ? 'astern' : 'level') + (y ? (y > 0 ? '-right' : '-left') : '')]
  }
  return m ? m[1] : null
}
export function places(s, all) { for (const f of s.foes) { const p = place({ ...s, foes: [f] }); all[p] = (all[p] || 0) + 1 } const h = s.her.h ? 'ACROSS' : 'ALONG'; all[h] = (all[h] || 0) + 1 }
export function fight(name, lineup, seed, watch, deck) {
  let s = start(lineup, seed, deck); const st = { places: {}, all: {}, acts: {}, honks: 0, caught: 0, empty: 0 }
  while (!s.over) {
    for (let again = true; again && !s.over;) {
      again = false
      for (const a of PLAYERS[name](s)) {
        const k = a.k; st.acts[k] = (st.acts[k] || 0) + 1
        if (watch) watch(s, a); s = act(s, a); if (s.over) break
        if (a.k === 'look') { again = true; break }       // new cards: think again
      }
    }
    if (s.over) break
    if (s.bellL || s.bellR) { st.honks += s.bellL + s.bellR; const c = caught(s); st.caught += c; if (!c) st.empty++ }
    const log = watch ? [] : undefined; s = end(s, log); if (watch) watch(s, null, log)
    const p = place(s); if (p) { st.places[p] = (st.places[p] || 0) + 1; places(s, st.all) }
  }
  return { over: s.over, t: s.t, hull: s.her.hull, lost: s.lost, knocked: s.knocked, foes: s.foes.length + coming(s), ...st }
}
