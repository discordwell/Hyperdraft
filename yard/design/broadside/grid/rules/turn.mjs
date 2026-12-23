// One fixed order of a turn. Pieces act by their number `n`, lowest first. A piece acts one cell at a time:
//   move (what is lighter makes room) -> touch -> fire -> shove -> the next cell.
// What each will do is settled before the first one moves, and nothing is thrown until the last event is past.
// A piece: { id, n, shape, at, face, w, hull, ...yours }. w is its weight: it pushes what is lighter and is stopped by the rest.
// A piece with `vital: true` stays on the board when its hull is gone, and the turn plays on, so that what is shown of a lost turn is all of it.
// With `vital: 'end'` the turn stops the moment it falls: a foe whose fall wins the fight.

/** A copy of a state: plain JSON, a few times faster than going through text. */
export function copy(x) {
  if (x === null || typeof x !== 'object') return x
  if (Array.isArray(x)) { const a = new Array(x.length); for (let i = 0; i < x.length; i++) a[i] = copy(x[i]); return a }
  const o = {}
  for (const k in x) if (x[k] !== undefined) o[k] = copy(x[k])
  return o
}

/** A number from 0 up to 1, from `s.dice`. While a turn plays there are no dice, and this throws. */
export function roll(s) {
  if (s.dice === null) throw new Error('no dice between END and the last event')
  s.dice = (s.dice + 0x6d2b79f5) >>> 0
  let t = Math.imul(s.dice ^ (s.dice >>> 15), 1 | s.dice)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/**
 * The board while something happens on it: who lies where, and the only ways to change that. Every change is an event, and
 * events with the same `beat` happen at once. `crash(thing, against, left)` is called when a shot shoves something into what will not give way.
 */
export function table(B, s, out, { crash = () => {} } = {}) {
  const who = B.fill(s.pieces), asked = []
  let beat = out.length ? out[out.length - 1].beat ?? 0 : 0
  const put = (p) => { for (const n of B.nums(p)) who[n] = p }
  const lift = (p) => { for (const n of B.nums(p)) if (who[n] === p) who[n] = null }
  const say = (e) => out.push({ ...e, beat })

  /** Everything that has to go one cell along `way` for q to do so, or what stands in the way of it. */
  function chain(q, way, force, list = []) {
    list.push(q)
    const to = B.goes(q, way - q.face)
    if (!to.fits) return 'edge'
    for (const n of to.nums) { const r = who[n]; if (!r || list.includes(r)) continue; if (r.w >= force) return r.id; const no = chain(r, way, force, list); if (typeof no === 'string') return no }
    return list
  }
  function shift(list, way, by) {
    for (const q of list) lift(q)
    for (const q of list) q.at = B.goes(q, way - q.face).at
    for (const q of list) { put(q); say({ t: 'shove', id: q.id, at: q.at, by }) }
  }

  const t = {
    B, s, out, say,
    tick: () => { beat++ },
    who: (c) => { const n = B.num(c); return n < 0 ? null : who[n] },
    get: (id) => s.pieces.find((p) => p.id === id),
    add: (p) => { s.pieces.push(p); put(p); say({ t: 'new', piece: copy(p) }) },
    gone: (p, why) => { lift(p); s.pieces = s.pieces.filter((q) => q !== p); say({ t: 'gone', id: p.id, at: p.at, why }) },
    /** dmg comes off the hull; `stopped` is what a shield took. */
    hit: (p, { by, dmg, stopped = 0, cell }) => {
      if (!s.pieces.includes(p)) return
      const took = p.vital ? dmg : Math.min(p.hull, dmg)
      p.hull -= took
      say({ t: 'hit', by, to: p.id, dmg: took, stopped, cell })
      if (p.hull <= 0 && !p.vital) t.gone(p, 'destroyed')
    },
    /** Asks for a shove of n cells along a face. It happens when all the shots of this cell are fired, in the order asked. */
    shove: (p, way, n, by, force = Infinity) => { asked.push([p, B.mod(way), n, by, force]) },
    settle: () => {
      while (asked.length) {
        const [p, way, n, by, force] = asked.shift()
        for (let left = n; left > 0 && s.pieces.includes(p); left--) {
          t.tick()
          const list = chain(p, way, force)
          if (typeof list !== 'string') { shift(list, way, by); continue }
          say({ t: 'crash', id: p.id, against: list, by })
          crash(p, t.get(list) ?? null, left, t)
          break
        }
      }
    },
    /** One cell, or one swing: { go: way } or { turn: 1 or -1, pivot }. Returns what it met: { moved, met: [pieces], by } with `by` what stopped it. */
    pace: (p, how) => {
      t.tick()
      const turn = how.turn, m = turn ? B.turnsBy(p, turn, how.pivot) : B.goes(p, how.go)
      if (!m.fits) { say({ t: 'held', id: p.id, by: 'edge' }); return { moved: false, met: [], by: 'edge' } }
      const met = []
      for (const n of m.nums) { const q = who[n]; if (q && q !== p && !met.includes(q)) met.push(q) }
      const stop = met.find((q) => q.w >= p.w)
      if (stop) { say({ t: 'held', id: p.id, by: stop.id }); return { moved: false, met: [stop], by: stop.id } }
      for (const q of [p, ...met]) lift(q)
      p.at = m.at; p.face = m.face; put(p)
      say(turn ? { t: 'turn', id: p.id, at: p.at, face: p.face, by: turn, pivot: how.pivot ?? 0 } : { t: 'go', id: p.id, at: p.at })
      if (!met.length) return { moved: true, met, by: null }
      // What is lighter makes room: ahead of a hull that goes on, and back along her new side when she swings.
      const swept = new Set([...m.nums, ...B.nums(p)]), stern = turn ? new Set(m.stern.map(B.num)) : null
      const rest = met.map((q) => ({ q, way: m.push[stern && B.nums(q).some((n) => stern.has(n)) ? 1 : 0] }))
      const along = ({ q, way }) => { const [x, y] = B.g.at(q.at), [a, b] = B.g.at(B.dirs[way]); return x * a + y * b }
      rest.sort((a, b) => along(b) - along(a))
      for (const { q, way } of rest) {
        let no = null
        while (no === null && B.nums(q).some((n) => swept.has(n))) {
          const to = B.goes(q, way - q.face)
          if (!to.fits) { no = 'edge'; break }
          for (const n of B.nums({ ...q, at: to.at })) { const r = who[n]; if (!r || r === p) continue; const list = r.w >= p.w ? r.id : chain(r, way, p.w); if (typeof list === 'string') { no = list; break } shift(list, way, p.id) }
          if (no === null) q.at = to.at
        }
        if (no === null) { put(q); say({ t: 'shove', id: q.id, at: q.at, by: p.id }) } else t.gone(q, 'crushed')
      }
      return { moved: true, met: met.filter((q) => s.pieces.includes(q)), by: null }
    },
  }
  return t
}

/**
 * Plays one whole turn on `s` (hand it a copy) and writes it to `out`. The toy says:
 *   paces(s, p)        what p will do, settled for everybody before the first one moves: [{ go: 0 }, { turn: 1 }, ...]
 *   fire(s, p, i, t)   what p fires in the cell where it is; i counts the cells it has gone, 0 before the first; the last call has i === paces.length
 *   touch(s, p, q, t)  p has met q: pushed it aside, or been stopped by it (then t.stopped is true, and p's turn is over)
 *   crash(thing, against, left, t)   a shot shoved it into what does not give way; against is null at the edge
 */
export function play(B, s, out, toy) {
  const dice = s.dice, t = table(B, s, out, toy), here = (p) => s.pieces.includes(p)
  const stop = () => s.pieces.some((p) => p.vital === 'end' && p.hull <= 0)
  s.dice = null
  const row = s.pieces.map((p) => ({ p, paces: toy.paces(s, p) })).sort((a, b) => a.p.n - b.p.n || (a.p.id < b.p.id ? -1 : 1))
  const shoot = (p, i) => { if (!here(p) || stop()) return; toy.fire?.(s, p, i, t); t.settle() }
  for (const { p, paces } of row) {
    shoot(p, 0)
    for (let i = 0; i < paces.length && here(p) && !stop(); i++) {
      const r = t.pace(p, paces[i])
      t.stopped = !r.moved
      for (const q of r.met) if (here(p) && here(q)) toy.touch?.(s, p, q, t)
      if (!r.moved) { shoot(p, paces.length); break }
      shoot(p, i + 1)
    }
    if (stop()) break
  }
  s.dice = dice
  return t
}

/** The pieces after some events: all a page needs to draw a turn, and the proof that nothing happens unsaid. */
export function redraw(pieces, events) {
  let on = copy(pieces)
  for (const e of events) {
    const p = on.find((q) => q.id === (e.to ?? e.id))
    if (e.t === 'new') on.push(copy(e.piece))
    else if (e.t === 'gone') on = on.filter((q) => q !== p)
    else if (e.t === 'hit') p.hull -= e.dmg
    else if (e.t === 'go' || e.t === 'shove' || e.t === 'turn') { p.at = e.at; if (e.t === 'turn') p.face = e.face }
  }
  return on
}
