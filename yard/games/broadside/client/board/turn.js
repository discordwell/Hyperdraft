// turn.js: a turn as it is played, in time and without a picture. When each thing that happened is shown is worked out from the
// events alone, so that the page can be told how long a turn takes before it is drawn. And one turn plays at a time.
export const FLIGHT = 0.42 // from a honk to the hull it lands on
const DRAW = 0.46 // she draws level with a ship, and holds there

const lengthOf = (p) => { let l = 0; for (let i = 3; i < p.length; i += 3) l += Math.hypot(p[i] - p[i - 3], p[i + 1] - p[i - 2]); return l }
/** Hits that no horn of yours made: a ship run into, two that crash, a thing on the road. */
const DULL = new Set(['ram', 'crash', 'mine', 'fire', 'spark', 'tank'])

/**
 * Every event with the second it lands (`z`), and the second its horn is blown (`q`) when one is. `me`: your own drive, when she sets off, how she runs (`prog`: a
 * share of the way at a second) and when she is there. `goes`: the drives of the others. `total`: all of it.
 */
export function timeline(all) {
  let go = 0
  const ev = all.map((e) => ({ ...e, act: (go = e.act || go) })), mine = ev.find((e) => e.t === 'sail' && e.id === 'me'), my = ev.filter((e) => !e.act && e !== mine), at = (e) => e.at ?? 1
  // she runs, holds where she draws level, longer where it is answered, and runs on
  const hold = new Map(); for (const e of my) if (['pass', 'ram', 'boom'].includes(e.t) || (e.t === 'hurt' && e.answer)) hold.set(at(e), Math.max(hold.get(at(e)) ?? 0, e.answer ? DRAW + 0.34 : DRAW)); for (const e of my) if (e.t === 'hit' && e.answer) hold.set(at(e), DRAW + 0.8)
  const run = mine ? 0.5 + 0.17 * lengthOf(mine.path) : 0, knots = [[0.12, 0]]; let t = 0.12, a0 = 0
  for (const [a, d] of [...hold].sort((x, y) => x[0] - y[0])) { t += Math.max(0.02, (a - a0) * run); knots.push([t, a]); if (a < 0.995) { t += d; a0 = Math.min(a + 0.035, 1); knots.push([t, a0]) } else a0 = a }
  if (a0 < 1) { t += (1 - a0) * run; knots.push([t, 1]) }
  const T1 = t, when = (a) => { for (const [q, b] of knots) if (b >= a - 1e-6) return q; return T1 }
  const prog = (q) => { if (q <= knots[0][0]) return 0; for (let i = 1; i < knots.length; i++) if (q <= knots[i][0]) { const [t0, a] = knots[i - 1], [t1, b] = knots[i], k = (q - t0) / (t1 - t0); return a + (b - a) * (knots.length === 2 ? k * k * (3 - 2 * k) * 0.5 + k * 0.5 : k) } return 1 }
  const honk = (e, q) => { e.q = q; e.z = q + FLIGHT }
  let end = T1, last = null // a wreck, a burn, a shove: they land with the hit they came of
  // a ship that is shoved slides, knocks, and what it hit slides on: each a moment after the one before
  const slides = new Map(), struck = new Map(); let bump = 0
  const knock = (e) => {
    if (e.t === 'push') { e.z = Math.max(e.z, struck.get(e.to) ?? 0); slides.set(e.to, e.z) } else if (e.t === 'crash') { bump = e.z = Math.max(e.z, slides.get(e.to) ?? 0) + 0.2; if (e.from) struck.set(e.from, bump) } else if (e.t === 'hit' && e.card === 'crash') e.z = Math.max(e.z, bump)
  }
  // and what one hull takes lands in the order in which it was taken, so that its number only goes the way it went
  const landed = new Map(), inTurn = (e) => { if (['hit', 'hurt', 'dies', 'yields'].includes(e.t)) { const id = e.t === 'hurt' ? 'me' : e.to; e.z = Math.max(e.z, landed.get(id) ?? 0); landed.set(id, e.z) } }
  for (const e of my) {
    const w = when(at(e)), front = T1 + 0.12
    if (e.t === 'hurt' && e.answer) honk(e, w + 0.26)
    else if (e.answer && e.by === 'me') honk(e, w + 0.68)
    else if (e.t === 'bow') e.z = e.q = front
    else if (e.t === 'towed') e.z = T1
    else if (DULL.has(e.card) || e.t === 'ram' || e.t === 'boom' || !e.side || e.t === 'pass' || e.t === 'cover') e.z = last && at(last) === at(e) && e.t !== 'ram' && e.t !== 'pass' ? Math.max(w, last.z) : w
    else honk(e, e.side === 'bow' ? front : e.again ? T1 + 0.2 : w - 0.05)
    knock(e)
    if (e.t === 'dies' || e.t === 'yields') e.z = (last ? last.z : w) + 0.24
    else if (['hit', 'push', 'ram'].includes(e.t)) last = e
    inTurn(e)
    end = Math.max(end, e.z)
  }
  // the others, one after another: each begins when the one before has landed what it had to land
  const goes = []; let t0 = Math.max(T1 + 0.25, end + 0.1)
  for (let i = 1; i <= Math.max(0, ...ev.map((e) => e.act)); i++) {
    const l = ev.filter((e) => e.act === i), sails = l.filter((e) => e.t === 'sail'), way = Math.max(0, ...sails.map((e) => lengthOf(e.path))), d = sails.length ? 0.4 + 0.13 * way : 0.3; let shot = 0; last = null
    for (const e of l) {
      const T = t0 + 0.08 + (e.at ?? 0) * d
      if (e.by === 'fire') e.z = t0
      else if (e.answer && e.by === 'me') honk(e, T + 0.6)
      else if (e.t === 'sail') e.z = t0 + 0.08
      else if (e.t === 'miss') e.z = e.q = T
      else if (e.t === 'dies' || e.t === 'yields') e.z = (last ? last.z : T) + 0.24
      else if (e.t === 'hurt' && l.some((c) => c.t === 'crash' && c.from === e.from)) e.z = T
      else if (['port', 'starboard', 'bow', 'stern', 'round'].includes(e.side) && !e.wake && !DULL.has(e.card) && (e.t === 'hit' || e.t === 'hurt' || e.t === 'cover' || e.t === 'smoked')) honk(e, T)
      else e.z = T + (e.card === 'crash' ? 0.12 : 0)
      knock(e)
      if (e.t === 'hit') last = e
      inTurn(e)
      if (['hit', 'hurt', 'dies'].includes(e.t)) shot = Math.max(shot, e.z)
    }
    goes.push({ t0: t0 + 0.08, d, sails }); end = Math.max(end, t0 + d + 0.1, shot + 0.3); t0 = Math.max(t0 + 0.42, shot ? shot + 0.12 : t0 + 0.36)
  }
  return { ev, mine, T1, prog, goes, total: ev.length ? end + (ev.some((e) => e.t === 'dies') ? 1.0 : 0.5) : 0 }
}

/** The clock of the turn that plays. What is shown next ends it, and then nothing of it happens any more. */
export function makeTurn() {
  let now = null
  return {
    get now() { return now },
    start(turn) { now = { ...turn, t: 0, cues: [...turn.cues].sort((a, b) => a[0] - b[0]) }; return now },
    stop() { now = null },
    /** let it be `t` seconds into the turn: true when that is the end of it */
    to(t) { const P = now; if (!P) return false; P.t = Math.max(P.t, t); while (now === P && P.cues.length && P.cues[0][0] <= P.t) P.cues.shift()[1](); return now === P && P.t >= P.total },
  }
}
