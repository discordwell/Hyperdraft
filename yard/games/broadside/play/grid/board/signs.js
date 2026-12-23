// The only signs that stand on the board by themselves: what a turn takes. A red −N on her there where it will go, a pale −N on him or on a foe there where it will go, a cross on a thing that will be gone. One sign for one place.
// Everything else is told by the thing itself, or when one points at it. (The lead, 2026-12-23, letter 42: a stranger on turn 4 "no longer saw the ships" for the labels.)
import { bodies } from './future.js'
import { HARM } from './tones.js'

const GONE = new Set(['destroyed', 'crushed', 'fuel', 'lost']), DEAL = '#f2f6fc'
const from = (g, a, o) => { const [u, v] = g.facing; return [g.at[0] + a * u - o * v, g.at[1] + a * v + o * u] }, END = { bow: [2.7, 0], stern: [-2.8, 0], port: [0, -0.8], starboard: [0, 0.8] }

/** Of the turn as it goes with End turn: { marks: [{ to, at, n, by, of }], crosses: [{ to, cells, bay }] }. The marks on her add up to what End turn says that it costs, for both are read of the same events. */
export function taken({ seen, turns: [turn] }) {
  const marks = new Map(), crosses = [], body = new Map(bodies(seen).map((b) => [b.id, b])), great = { me: seen.me, him: seen.him }
  const add = (to, place, at, n, by) => { const k = `${to} ${place}`, m = marks.get(k) ?? { to, place, at, n: 0, by: new Map() }; marks.set(k, m); m.n += n; m.by.set(by, (m.by.get(by) ?? 0) + n) }
  const end = (to, side, n, by, on) => { if (!(n > 0 && great[to])) return; const g = great[to], [a, o] = END[side] ?? END.bow, along = on && !a ? Math.max(-2.7, Math.min(2.7, (on.at[0] + on.facing[0] * 3 - g.at[0]) * g.facing[0] + (on.at[1] + on.facing[1] * 3 - g.at[1]) * g.facing[1])) : a; add(to, side, from(g, along, o), n, by) } // on: whose bow goes into that side, and where
  for (const e of turn?.events ?? []) {
    const g = great[e.to]
    if (e.t === 'ram') { if (e.by === 'both') { end('me', 'bow', e.dmg, 'ram'); end('him', 'bow', e.cost, 'ram') } else { end(e.to, e.side ?? 'bow', e.dmg, 'ram', turn.after[e.by]); end(e.by, 'bow', e.cost, 'ram') } }
    if (e.t !== 'hit') continue
    if (g) { const c = g.bays[e.bay], o = c && (c.side === 'port' ? 1 : -1); if (e.dmg > 0) c ? add(e.to, e.bay, [c.at[0] - o * g.facing[1] * 0.75, c.at[1] + o * g.facing[0] * 0.75], e.dmg, e.by) : end(e.to, e.side, e.dmg, e.by); if (e.lost && c) crosses.push({ to: e.to, bay: e.bay, cells: c.cells }) }
    else if (body.has(e.to) && (e.dmg > 0 || e.took > 0)) { add(e.to, '', body.get(e.to).at, e.dmg || e.n, e.by); if (!e.dmg) marks.get(`${e.to} `).of = e.size } // of: a foe that takes less than its size in a turn loses nothing by it, so there stands how much of it is reached, "3 of 5", and no −3
  }
  for (const e of turn?.gone ?? []) if (GONE.has(e.why) && body.has(e.id)) crosses.push({ to: e.id, cells: body.get(e.id).cells, mine: !!body.get(e.id).mine })
  const gone = new Set(crosses.filter((c) => c.bay === undefined).map((c) => c.to))
  return { marks: [...marks.values()].filter((m) => !gone.has(m.to) || great[m.to]), crosses: crosses.filter((c, i) => crosses.findIndex((o) => o.to === c.to && o.bay === c.bay) === i) }
}

/** Two strokes over a thing that will be gone: red on hers, pale on his. A plate of a bow has its own where the plates are drawn (page.js, bow). */
export function cross(t, [x, y], up, mine, k = 1) {
  const { high, S } = t.scene, r = S * 0.3 * k; for (const [w, tone, a] of [[12 * k, '#0b1020', 0.85], [6 * k, mine ? HARM : DEAL, 1]]) for (const s of [1, -1]) high.line([[x - r, y - r * s], [x + r, y + r * s]], w, tone, a, { y: up + (a === 1 ? 0.2 : 0) })
}
const mid = (cells) => [0, 1].map((i) => cells.reduce((n, c) => n + c[i], 0) / cells.length)
/** left: what is left of the blow of this or that one with what is held or pointed at; it stands beside the number that it changes. Gives where the crosses lie, [place, height, half its size]: no number lies on one. */
export function signs(t, f, left = new Map()) {
  const { flat, px, S, UP } = t.scene, { marks, crosses } = taken(f), hers = (id) => id === 'me' || bodies(f.seen).find((b) => b.id === id)?.mine
  const lie = crosses.map((c) => [flat(mid(c.cells)), c.to === 'me' || c.to === 'him' ? UP + 1 : 6, c.cells.length > 9 ? 3 : c.cells.length > 3 ? 1.6 : 1]); crosses.forEach((c, i) => cross(t, lie[i][0], lie[i][1], hers(c.to), lie[i][2]))
  for (const m of marks) {
    const g = m.to === 'me' || m.to === 'him', at = flat(m.at), then = m.to === 'me' && [...m.by.keys()].some((id) => left.has(id)) ? [...m.by].reduce((n, [id, k]) => n + (left.get(id) ?? k), 0) : null
    const e = t.tag(at, g ? UP + 6 : 4, `${m.of ? `${m.n} of ${m.of}` : `−${m.n}`}${then === null || then === m.n ? '' : `<i>${then ? `−${then}` : '0'}</i>`}`, `less${hers(m.to) ? ' harm' : ''}`); e.dataset.of = m.to; e.dataset.at = m.place; e.dataset.n = m.n
    if (!g) { const [u, v] = px(at, 0), [x, y] = px([at[0] + S, at[1]], 0), [p, q] = px([at[0], at[1] + S], 0); e.style.marginTop = `${-Math.round(0.5 * Math.max(Math.abs(y - v), Math.abs(q - v)) + 13)}px` } // over the ship, and not on it
  }
  return lie.map(([at, up, k]) => [at, up, S * 0.3 * k])
}
