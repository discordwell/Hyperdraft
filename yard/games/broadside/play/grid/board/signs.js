// The only signs that stand on the board by themselves: what a turn takes. A red −N on her there where it will go, a pale −N on a foe there where it will go; on a side of his too, and "3 of 6" where 3 come and his armor takes 6, as at a small foe; a cross on a thing of his that will be gone, and what she will lose lies torn, in a broken ring. One sign for one place.
// Everything else is told by the thing itself, or when one points at it. (The lead, 2026-12-23, letter 42: a stranger on turn 4 "no longer saw the ships" for the labels.)
import { bodies } from './future.js'
import { HARM } from './tones.js'

/** How something ends that is gone for good. */
export const GONE = new Set(['destroyed', 'crushed', 'cut', 'fuel', 'lost'])
const DEAL = '#f2f6fc', FACES = [[1, 0], [0, 1], [-1, 0], [0, -1]]
const from = (g, a, o) => { const [u, v] = g.facing; return [g.at[0] + a * u - o * v, g.at[1] + a * v + o * u] }, END = { bow: [2.7, 0], stern: [-2.8, 0], port: [0, -0.8], starboard: [0, 0.8] }, ends = (g) => (g.long ? { ...END, bow: [g.long[1] - 0.3, 0], stern: [g.long[0] + 0.2, 0] } : END) /* half of a great ship: ../shadow/ends/halves.mjs */

/** What a blow brought, and who stopped how much of it: the armor of that side, what lay in that bay, or her bulkheads. The box of a number adds up to it. (2026-12-23: "−8 · Bombers ×2: 8 · Armor stops 2" was read as 6; three of them brought 12, the armor took 2 and the Gun that lay there 2.) */
const counts = (m, e) => { const all = e.n ?? (e.card ? e.stopped : e.dmg), kept = all - (e.armor ?? 0) - e.dmg; m.brought.set(e.by, [...(m.brought.get(e.by) ?? []), all]) /* blow by blow: two Guns are "Gun ×2: 6", for the card says 3 (act 2 by hand, 2026-12-24) */; for (const [who, n] of [['armor', e.armor], [e.card ?? 'bulkheads', kept]]) if (n > 0) m.stops.set(who, (m.stops.get(who) ?? 0) + n) }

/** Of the turn as it goes with End turn: { marks: [{ to, place, at, n, by, of, all, brought, stops }], crosses: [{ to, cells, bay, mine }] }. The marks on her add up to what End turn says that it costs, for both are read of the same events.
 *  all: what comes to a side of him, n of it goes through, and by holds what each brings. (The lead, 2026-12-23, letter 46: a stranger sent four ships at his side, "nothing said how much would get through, and nothing did".) */
export function taken({ seen, turns: [turn] }) {
  const marks = new Map(), crosses = [], body = new Map(bodies(seen).map((b) => [b.id, b])), great = { me: seen.me, him: seen.him }, first = seen.ships?.some((p) => p.done) ? 'hitrun' : 'seam' /* by whom it is open already */; let now = seen.me // where she lies at that moment of the turn, for she goes and swings in it
  /** Which end of her was hit there, or which side, where no bay was: a number for her stern stood at her bow. (Act 2 by hand, 2026-12-24.) */
  const endAt = (cell) => { if (!cell) return 'bow'; const [dx, dy] = now.facing, [x, y] = [cell[0] - now.at[0], cell[1] - now.at[1]], a = x * dx + y * dy, o = y * dx - x * dy; return Math.abs(a) < 3 && o ? (o < 0 ? 'port' : 'starboard') : a < 0 ? 'stern' : 'bow' }
  const add = (to, place, at, n, by) => { const k = `${to} ${place}`, m = marks.get(k) ?? { to, place, at, n: 0, by: new Map(), brought: new Map(), stops: new Map() }; marks.set(k, m); m.n += n; if (n) m.by.set(by, (m.by.get(by) ?? 0) + n); return m }
  const into = (place, along, n, all, by) => { if (!(all > 0) || !great.him) return null; const k = `him ${place}`, m = marks.get(k) ?? { to: 'him', place, n: 0, all: 0, u: 0, by: new Map(), brought: new Map(), stops: new Map() }; marks.set(k, m); m.n += n; m.all += all; m.u += along * all; m.by.set(by, (m.by.get(by) ?? 0) + all); return m }
  const end = (to, side, n, by, on, e = { n, dmg: n, by }) => { if (!(n > 0 && great[to])) return; const g = great[to], [a, o] = ends(g)[side] ?? ends(g).bow, along = on && !a ? Math.max(-2.7, Math.min(2.7, (on.at[0] + on.facing[0] * 3 - g.at[0]) * g.facing[0] + (on.at[1] + on.facing[1] * 3 - g.at[1]) * g.facing[1])) : a; counts(to === 'him' ? into(END[side] ? side : 'bow', along, n, n, by) : add(to, side, from(g, along, o), n, by), e) } // on: whose bow goes into that side, and where
  for (const e of turn?.events ?? []) {
    const g = great[e.to]; if (e.id === 'me' && /^(go|turn|shove)$/.test(e.t) && e.at) now = { at: e.at, facing: FACES[e.face] ?? now.facing }
    if (e.t === 'ram') { if (e.by === 'both') { end('me', 'bow', e.dmg, 'ram'); end('him', 'bow', e.cost, 'ram') } else { end(e.to, e.side ?? 'bow', e.dmg, 'ram', turn.after[e.by]); end(e.by, 'bow', e.cost, 'ram') } }
    if (e.t !== 'hit') continue
    if (e.to === 'him' && g) { const c = g.bays[e.bay], place = e.side ?? c?.side ?? 'bow', m = into(place, c ? (c.at[0] - g.at[0]) * g.facing[0] + (c.at[1] - g.at[1]) * g.facing[1] : ends(g)[place][0], e.dmg, e.side ? e.n ?? e.dmg : e.dmg, e.by); if (m) counts(m, e); if (e.lost && c) crosses.push({ to: 'him', bay: e.bay, cells: c.cells }) }
    else if (g) { const c = g.bays[e.bay], o = c && (c.side === 'port' ? 1 : -1); if (c) counts(add(e.to, e.bay, [c.at[0] - o * g.facing[1] * 0.75, c.at[1] + o * g.facing[0] * 0.75], e.dmg, e.by), e); else end(e.to, e.side ?? endAt(e.cell), e.dmg, e.by, null, e); if (e.lost && c) crosses.push({ to: e.to, bay: e.bay, cells: c.cells, mine: true }) }
    else if (body.has(e.to) && (e.dmg > 0 || e.took > 0)) { const had = e.took - e.n; if (had > 0 && !marks.has(`${e.to} `)) counts(add(e.to, '', body.get(e.to).at, had, first), { n: had, dmg: had, by: first }) /* what has stayed open there counts first */; counts(add(e.to, '', body.get(e.to).at, e.dmg || e.n, e.by), { n: e.dmg || e.n, dmg: e.dmg || e.n, by: e.by }); if (!e.dmg) marks.get(`${e.to} `).of = e.size } // of: a foe that takes less than its size in a turn loses nothing by it, so there stands how much of it is reached, "3 of 5", and no −3
  }
  for (const e of turn?.gone ?? []) if (GONE.has(e.why) && body.has(e.id)) crosses.push({ to: e.id, cells: body.get(e.id).cells, mine: e.id === 'me' || !!body.get(e.id).mine })
  for (const m of marks.values()) if (m.all) m.armor = great.him.armor?.[m.place]?.armor ?? 0, m.at = from(great.him, m.u / m.all, crosses.some((c) => c.to === 'him' && great.him.bays[c.bay]?.side === m.place) ? 0 /* a bay there has its cross: the number stands behind it, along the middle of him */ : END[m.place][1])
  const gone = new Set(crosses.filter((c) => c.bay === undefined).map((c) => c.to))
  return { marks: [...marks.values()].filter((m) => great[m.to] ? m.n || m.all : !gone.has(m.to)), crosses: crosses.filter((c, i) => crosses.findIndex((o) => o.to === c.to && o.bay === c.bay) === i) }
}

/** Whoever is pointed at and whoever is at the other end of a blow of his this turn stay bright, and the rings and the lines of the rest go pale: dims(turn, focus)(...ids) is how bright what lies between these is. Nothing goes pale where no blow of his has anything to do with the one that is pointed at. */
export function dims(turn, focus) {
  const lit = new Set(); let g = null
  for (const e of turn.events) { if (e.t === 'gun') g = e; if (!e.his || !e.to || e.t !== 'hit' && !(e.t === 'work' && e.how !== 'guard')) continue; const by = e.t === 'work' ? e.id : e.by === g?.card ? g.id : e.by; if (by === focus) lit.add(e.to); else if (e.to === focus) lit.add(by) }
  return (...ids) => (!lit.size || ids.every((id) => id === focus || lit.has(id)) ? 1 : 0.22)
}
/** Two strokes over a thing of his that will be gone, and over nothing of hers. (The lead, 2026-12-23, letter 46: "The big cross means one thing: a foe that will be gone"; red ones on her ships beside him were read as his dead.) */
function cross(t, [x, y], up, k = 1) {
  const { high, S } = t.scene, r = S * 0.3 * k; for (const [w, tone, a] of [[12 * k, '#0b1020', 0.85], [6 * k, DEAL, 1]]) for (const s of [1, -1]) high.line([[x - r, y - r * s], [x + r, y + r * s]], w, tone, a, { y: up + (a === 1 ? 0.2 : 0) })
}
/** What she will lose: its own ring, broken in two, and the halves have come apart; the ship in it hangs there torn and dark (../pieces/boats.js, doomed). A bay, or she herself, has its frame broken so. (The lead, 2026-12-23, letter 46.) */
function torn(t, cells, up, k) {
  const { high, flat, S } = t.scene, [x, z] = flat(mid(cells)), r = S * 0.43, gap = S * 0.055, [c, n] = [Math.cos(-0.6), Math.sin(-0.6)]
  const half = cells.length === 1 ? Array.from({ length: 21 }, (_, i) => { const a = (-80 + i * 160 / 20) * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r] }) : null
  if (half) { for (const [w, tone, y] of [[9, '#0b1020', 0], [4.5, HARM, 0.2]]) for (const s of [1, -1]) high.line([[half[0][0] + S * 0.06, half[0][1] + S * 0.12], ...half, [half.at(-1)[0] + S * 0.06, half.at(-1)[1] - S * 0.12]] /* its ends are bent in, as of a thing that was broken */.map(([u, v]) => [x + s * ((u + gap) * c - v * n), z + s * ((u + gap) * n + v * c)]), w, tone, k, { y: up + y }); return }
  const [l, u, a, b] = [Math.min, Math.min, Math.max, Math.max].map((f, i) => f(...cells.map((q) => flat(q)[i % 2])) + (i < 2 ? -1 : 1) * S * 0.46), long = a - l > b - u, m = long ? (l + a) / 2 : (u + b) / 2, j = S * 0.16
  for (const s of [1, -1]) { const e = (k) => m + s * (gap + k), side = long ? [[e(j), u], [s > 0 ? a : l, u], [s > 0 ? a : l, b], [e(-j * 0.2), b]] : [[l, e(j)], [l, s > 0 ? b : u], [a, s > 0 ? b : u], [a, e(-j * 0.2)]]; for (const [w, tone, y] of [[10, '#0b1020', 0], [5, HARM, 0.2]]) high.line(side, w, tone, k, { y: up + y }) }
}
const mid = (cells) => [0, 1].map((i) => cells.reduce((n, c) => n + c[i], 0) / cells.length)
/** What a mark says: "0" on a side of his whose armor was reached and passed while what lies in his bays took the rest: his hull loses nothing, and the crosses say what is gone ("8 of 8" stood there, and his armor takes 2: act 2 by hand, 2026-12-24). "3 of 5" of a small foe, that is reached by 3 and breaks at 5; "3 of 6" of a side of his whose armor takes 6; and −2 as soon as 2 go through. One look, one meaning: so much of what it takes is there. ("0 of 6" stood there for a quarter of an hour, none of six through, and "of" meant two things.) */
/** What its box says: whose number it is, one line for each that brings it, and who stops how much of it. Whoever brings something has the name that a player knows, and a part of hers has one too: "rail: 1" stood here for her Deck Guard. (Act 2 by hand, 2026-12-24.) */
export const called = (id, words) => words.cards[id]?.name ?? words.kinds[id]?.name ?? words.parts[id]?.name ?? words[id]?.name /* the rubble */ ?? id
/** Who makes an end of that ship of hers in this turn, for its box, or null where nobody does. What she does herself is called hers. (Act 2 by hand, 2026-12-24: her own Torpedo struck the Fighters she had sent before it, and nothing said so.) */
export function lostBy({ seen, turns: [turn] }, id, words) {
  const events = turn?.events ?? [], end = events.findIndex((e) => e.t === 'gone' && e.id === id && GONE.has(e.why)); if (end < 0) return null
  const { why } = events[end], before = events.slice(0, end), plain = { fuel: 'no fuel', crushed: 'he crushes it' /* hers go out of her own way */, cut: 'his cable' }[why]; if (plain) return plain
  const body = new Map(bodies(seen).map((q) => [q.id, q])); for (const e of events) if (e.t === 'new' && e.piece) body.set(e.piece.id, e.piece)
  /** A torpedo is spent in the blow it strikes: of whom it was is known by that one. */
  const own = (i) => { const e = events.slice(i + 1).find((e) => !(e.t === 'gone' && e.id === id)); return e?.t === 'gone' && e.why === 'spent' && !!body.get(e.id)?.mine && body.get(e.id).card === events[i].by }
  const by = before.flatMap((e, i) => (e.t === 'hit' && e.to === id ? [`${own(i) ? 'your own ' : ''}${body.has(e.by) ? called(body.get(e.by).card ?? body.get(e.by).kind, words) : called(e.by, words)}`] : [])); return [...new Set(by)].join(', ') || null
}
export function boxOf({ seen, state, turns: [turn] }, m, words, gripped) {
  const { to, place } = m, g = { me: seen.me, him: seen.him }[to], side = g?.bays[place]?.side ?? place, body = new Map([...bodies(turn.after), ...bodies(seen)].map((q) => [q.id, q]))
  const who = (id) => { const q = body.get(id); return id === 'him' || id === 'me' ? 'Gun' : q ? words.cards[q.card]?.name ?? called(q.kind, words) : called(id, words) }
  const own = to === 'him' ? state.him : state, it = to === 'him' ? 'He' : 'She', ram = g && turn.events.find((e) => e.t === 'ram' && [e.to, e.by, 'both'].includes(e.by === 'both' ? 'both' : to)), rams = (n) => (ram.by === 'both' ? `Bow to bow: ${n}` : ram.by === to ? `Ramming costs ${n}` : side !== 'bow' ? `Ram: ${n}` : `${it} ${gripped(own) ? 'is held' : own.still === 1 ? 'lies still' : 'stands'} and cannot give way: ${n}`)
  const by = new Map(); for (const [id, blows] of m.brought) { const w = id === 'ram' && ram ? 'ram' : who(id); by.set(w, [...(by.get(w) ?? []), ...blows]) }
  const lines = [...by].map(([w, l]) => { const n = l.reduce((a, b) => a + b, 0); return w === 'ram' ? rams(n) : `${w}${l.length > 1 ? ` ×${l.length}` : ''}: ${n}` }), stops = [...m.stops].map(([w, n]) => { const s = w === 'armor' ? 'Armor' : w === 'bulkheads' ? called(w, words) : `${to === 'him' ? 'His' : 'Your'} ${called(w, words)}`; return `${s} ${/s\+?$/.test(s) ? 'stop' : 'stops'} ${n}.` }).join(' ')
  return { title: g ? side[0].toUpperCase() + side.slice(1) : who(to), lines, stops }
}
export const amount = (m) => (m.of ? `${m.n} of ${m.of}` : m.n ? `−${m.n}` : m.all > m.armor ? '0' : `${m.all} of ${m.armor}`)
/** left: what is left of the blow of this or that one with what is held or pointed at; it stands beside the number that it changes. Gives where the crosses lie, [place, height, half its size]: no number lies on one. */
export function signs(t, f, left = new Map(), dim = () => 1) {
  const { flat, px, S, UP } = t.scene, { marks, crosses } = taken(f), all = bodies(f.seen), hers = (id) => id === 'me' || all.find((b) => b.id === id)?.mine; t.scene.doomed(new Set(crosses.filter((c) => c.mine && c.to !== 'me' && c.to !== t.held).map((c) => c.to)))
  const lie = crosses.map((c) => [flat(mid(c.cells)), c.to === 'me' || c.to === 'him' ? UP + 1 : 6, c.cells.length > 9 ? 3 : c.cells.length > 3 ? 1.6 : 1]); crosses.forEach((c, i) => (c.mine ? torn(t, c.cells, lie[i][1], dim(c.to)) : cross(t, ...lie[i])))
  for (const m of marks) {
    const g = m.to === 'me' || m.to === 'him', at = flat(m.at), then = m.to === 'me' && [...m.by.keys()].some((id) => left.has(id)) ? [...m.by].reduce((n, [id, k]) => n + (left.get(id) ?? k), 0) : null
    const e = t.tag(at, g ? UP + 6 : 4, `${amount(m)}${then === null || then === m.n ? '' : `<i>${then ? `−${then}` : '0'}</i>`}`, `less${hers(m.to) ? ' harm' : m.n ? '' : ' none'}`); e.dataset.of = m.to; e.dataset.at = m.place; e.dataset.n = m.n; if (m.all) e.dataset.all = m.all
    if (!g) { // over the ship, and not on it; where somebody lies there, under it or beside it, on the side that is free (act 1 by hand, 2026-12-23: the "−1" of a Corvette stood past his Fighters at her bow, and End turn cost no hull)
      const [u, v] = px(at, 0), next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { const [x, y] = px([at[0] + a * S, at[1] + b * S], 0); return { x: x - u, y: y - v, taken: all.some((o) => o.id !== m.to && o.cells.some((c) => c[0] === m.at[0] + a && c[1] === m.at[1] + b)) } }).sort((a, b) => a.y - b.y || a.x - b.x)
      const { x, y } = [next[0], next[3], next[2], next[1]].find((q) => !q.taken) ?? next[0]; if (Math.abs(y) > Math.abs(x)) e.style.marginTop = `${Math.round(0.5 * y + 13 * Math.sign(y))}px`; else e.style.marginLeft = `${Math.round(0.5 * x + 24 * Math.sign(x))}px`
    }
  }
  return lie.map(([at, up, k]) => [at, up, S * 0.3 * k])
}
