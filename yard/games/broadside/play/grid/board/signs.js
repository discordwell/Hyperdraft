// signs.js: what a turn takes, and how it comes, drawn on the board from the one table of sight.js. Five rules, and nothing on the board breaks them:
//   RED IS WHAT COSTS HER. Filled: with this End turn. A rim: it can, not before the turn after. No red: neither.
//   SEEN THROUGH is where it lies when the turn is over (../pieces/pale.js). No pale body: it stays.
//   HOLLOW is the turn after: plates, arrows and outlines with a rim and nothing in it. One End turn later still: a wedge before the number.
//   A BLOW is a line from whoever strikes to where it lands. A cross: gone when the turn is over. A bar across the line: stopped there, and +2 beside it: two more and something comes of it.
//   WHAT IS NOT DRAWN does not happen this turn. What he does and costs her nothing is a thin line in his own color.
// (24 December 2026, after the owner: "visually it can be kinda hard to see what's coming up". The order is mac/sight/SIGHT.md; three strangers were confused 255 times by what stood here before.)
import { bodies } from './future.js'
import { BERTHS, middle, on, part } from './glass.js'
import { icon } from './icons.js'
import { GONE, turned } from './sight.js'
import { DARK, HARM, HERS, HERWAY, RIM_IN, THEIRS } from './tones.js'
export { GONE, taken } from './sight.js'

/** Whoever brings something has the name that a player knows, and a part of hers has one too: "rail: 1" stood here for her Deck Guard. (Act 2 by hand, 2026-12-24.) */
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
/** What the box of a number says: whose number it is, one line for each that brings it, and who stops how much of it. (Act 2 by hand, 2026-12-24.) */
export function boxOf({ seen, state, turns: [turn] }, m, words, gripped) {
  const { to, place } = m, g = { me: seen.me, him: seen.him }[to], side = g?.bays[place]?.side ?? place, body = new Map([...bodies(turn.after), ...bodies(seen)].map((q) => [q.id, q]))
  const who = (id) => { const q = body.get(id); return id === 'him' || id === 'me' ? 'Gun' : q ? words.cards[q.card]?.name ?? called(q.kind, words) : called(id, words) }
  const own = to === 'him' ? state.him : state, it = to === 'him' ? 'He' : 'She', ram = g && turn.events.find((e) => e.t === 'ram' && [e.to, e.by, 'both'].includes(e.by === 'both' ? 'both' : to)), rams = (n) => (ram.by === 'both' ? `Bow to bow: ${n}` : ram.by === to ? `Ramming costs ${n}` : side !== 'bow' ? `Ram: ${n}` : `${it} ${gripped(own) ? 'is held' : own.still === 1 ? 'lies still' : 'stands'} and cannot give way: ${n}`)
  const by = new Map(); for (const [id, blows] of m.brought) { const w = id === 'ram' && ram ? 'ram' : who(id); by.set(w, [...(by.get(w) ?? []), ...blows]) }
  const lines = [...by].map(([w, l]) => { const n = l.reduce((a, b) => a + b, 0); return w === 'ram' ? rams(n) : `${w}${l.length > 1 ? ` ×${l.length}` : ''}: ${n}` }), stops = [...m.stops].map(([w, n]) => { const s = w === 'armor' ? 'Armor' : w === 'bulkheads' ? called(w, words) : `${to === 'him' ? 'His' : 'Your'} ${called(w, words)}`; return `${s} ${/s\+?$/.test(s) ? 'stop' : 'stops'} ${n}.` }).join(' ')
  return { title: g ? side[0].toUpperCase() + side.slice(1) : who(to), lines, stops }
}
/** What stands on a plate: what goes, −2. And beside a bar: how many more and something comes of it, +2: of a side whose armor takes all of it, and of a foe that is not broken. ("3 of 5" and "4 of 4" were read as so much done, four times; 24 December 2026.) */
export const amount = (m) => (m.n && !m.of ? `−${m.n}` : m.of ? `+${m.of - (m.took ?? m.n)}` : m.all && m.all <= m.armor ? `+${m.armor - m.all + 1}` : '0')
/** The turn after, as it stands on every plate: `0–5`, or `−5` when it is on its way already. */
export const span = ({ from, to }) => (from >= to ? `−${to}` : `${from}–${to}`)
/** A hollow plate, as html. late: so many End turns more in between, a wedge each; card: the most needs a card he may hold; lost: it is all that she would have left; off: an order that is pointed at takes it away. */
export const hollow = (q, { late = 0, lost = false, off = false } = {}) => `<span class="${off ? 'off' : ''}">${'<u></u>'.repeat(late)}${q.card ? '<s></s>' : ''}${span(q)}${lost ? icon('beaten', null, { on: true }) : ''}</span>`

/** Which signs belong to the thing of his that is pointed at, to one of hers that is struck, or to a number: the rest go to a third. Gives (keys of the sign) => 1 or 0.35. */
export function dims(q, focus) {
  if (!focus) return () => 1; const lit = new Set([focus]), him = focus === 'him', me = focus === 'me', plate = focus.startsWith('less:') ? focus.split(':') : null, at = focus.startsWith('next:') ? focus.slice(5) : null
  if (him) for (const k of q.heat.keys()) if (String(k).startsWith('him:')) lit.add(k)
  for (const b of q.blows) if (b.by === focus || b.to === focus || (him && b.id === 'him') || (me && b.to === 'me') || plate && b.to === plate[1] && (plate[1] !== 'me' && plate[1] !== 'him' || String(b.to === 'him' ? b.side : b.part) === plate[2]) || focus === `bay:${b.bay}` && b.id === 'me') { lit.add(b.by); lit.add(b.to); lit.add(`${b.to}:${b.part}`) }
  if (at !== null || me) for (const m of q.next) if (me || String(m.part) === at) { lit.add('next'); for (const id of m.by) lit.add(id); for (const k of q.heat.keys()) if (m.by.includes('guns') && String(k).startsWith('him:')) lit.add(k) }
  const known = him || plate || at !== null || q.pale.some((p) => p.id === focus && !p.mine) || q.blows.some((b) => b.by === focus || b.to === focus && !me) || q.heat.has(focus); return known ? (...keys) => (keys.some((k) => k != null && lit.has(k)) ? 1 : 0.35) : () => 1
}

/** t: the table. q: sight(). o: { dim: dims(), after: the great ships as they lie when the turn is over, seen: as they lie now, was: q before the order that is pointed at, stage: 'rest', 'plays' (only where everybody goes) or 'rested' (the turn has been played: only what may come after it), old: `later` is not there yet, and the old plate stands meanwhile }.
 *  Draws on the ground (scene.low), and gives what lies on the glass and the plates: { glass: (pen) => [...], plates: [{ key, at, h, html, cls, of, place, n }] } */
export function signs(t, q, { dim = () => 1, seen, after, was = null, stage = 'rest', old = false }) {
  const { flat, px, S, UP } = t.scene, P = (c, h = 0) => px(flat(c), h), deck = UP + 1, both = { me: seen.me, him: seen.him }, then = { me: after?.me ?? seen.me, him: after?.him ?? seen.him }, body = new Map(bodies(seen).map((b) => [b.id, b])), pale = new Map(q.pale.map((p) => [p.id, p])), all = [], plates = [], put = (key, html, k = 1, layer = 1) => all.push({ key, html, dim: k, layer })
  /** Where somebody small will be who is gone when the turn is over: there where it ends, unless that lies under one of the great ships, for nobody would see whose cross it is. */
  const under = new Set([both.me, both.him].filter(Boolean).flatMap((g) => g.cells.map(String))), ended = (id) => { const p = pale.get(id); return p?.dead && !under.has(String(p.at)) ? p.at : null }
  const played = stage === 'rested', ship = (to, blow) => (played || blow && turned(blow.pose[to], both[to]) ? then[to] : both[to]) /* on the hull as it lies now, except when it has come round before the blow */, area = (g, what, inboard) => part(what, g, inboard).map(([u, o]) => P(on(g, u, o), deck))
  const plate = (key, g, what, html, cls, how = {}) => { const [u, o] = middle(what, g, how.inboard); plates.push({ key, at: on(g, u, o), h: deck, html, cls, ...how }) }
  return { glass: (pen) => { all.length = 0; draw(pen); return all.slice() }, plates: (() => { mark(); return plates })() }

  /** The plates, which are tags and can be pointed at. */
  function mark() {
    if (stage === 'plays') return
    if (!played) for (const m of q.now) if (m.n) plate(`now ${m.part}`, m.then ? then.me : both.me, m.part, `−${m.n}`, 'less harm', { of: 'me', place: m.part, n: m.n, dim: dim('me', `me:${m.part}`) })
    const hit = (what) => !played && q.now.some((m) => m.part === what && !m.then), over = was ? was.next.filter((m) => !q.next.some((o) => o.part === m.part)) : []
    for (const m of q.next) plate(`next ${m.part}`, played ? then.me : both.me, m.part, hollow(m, { lost: q.next.length === 1 && q.top.lost }), `next${old ? ' old' : ''}`, { of: 'next', place: m.part, inboard: hit(m.part), dim: dim('next', ...m.by), pulse: q.top.lost && q.left > 4 })
    for (const m of over) plate(`next ${m.part}`, both.me, m.part, hollow(m, { off: true }), 'next off', { inboard: hit(m.part) })
    if (!played) for (const m of q.after) { if (q.next.some((o) => o.part === m.part) || q.next.length && q.top.lost) continue; plate(`after ${m.part}`, both.me, m.part, hollow({ from: m.n, to: m.n }, { late: 1 }), 'next late', { inboard: hit(m.part) }) }
    if (played) return
    for (const m of q.his) if (m.n) { const g = both.him, crossed = q.blows.some((b) => b.to === 'him' && b.lost && b.side === m.part); plate(`his ${m.part}`, g, m.part, `−${m.n}`, 'less', { of: 'him', place: m.part, n: m.n, all: m.all, inboard: crossed, dim: dim('him') }) }
    for (const m of q.small) if (m.n && !m.of && !q.gone.some((e) => e.id === m.id) && body.has(m.id)) plates.push({ key: `small ${m.id}`, at: body.get(m.id).at, h: 4, html: `−${m.n}`, cls: `less small${m.mine ? ' harm' : ''}`, of: m.id, place: '', n: m.n, off: true, dim: dim(m.id) })
  }

  /** What lies on the glass. */
  function draw(pen) {
    if (stage === 'plays') return; const { W } = pen, half = (id) => { const b = t.scene.framed(id); return b ? Math.max(b.right - b.left, b.bottom - b.top) / 2 : S * 0.4 }
    // what goes from her now, and what can go in the turn after
    if (!played) for (const m of q.now) put(`part ${m.part}`, pen.struck(area(m.then ? then.me : both.me, m.part), true), dim('me', `me:${m.part}`), 0)
    const hit = (what) => !played && q.now.some((m) => m.part === what && !m.then)
    for (const m of q.next) put(`can ${m.part}`, pen.struck(area(played ? then.me : both.me, m.part, hit(m.part)), false), (old ? 0.45 : 1) * dim('next', ...m.by), 0)
    if (!played) for (const m of q.after) if (!q.next.some((o) => o.part === m.part) && !(q.next.length && q.top.lost)) put(`late ${m.part}`, pen.struck(area(both.me, m.part, hit(m.part)), false), 0.8 * dim('next'), 0)
    // his guns that can strike in the turn after, and what they strike once the turn has been played
    if (then.him) for (const [k, w] of q.heat) { const [who, b] = String(k).split(':'); if (who !== 'him' || !/^\d$/.test(b) || w !== 'later') continue; const g = played ? then.him : both.him, s = b < 3 ? -1 : 1, x = BERTHS[b % 3]; put(`gun ${b}`, pen.rim([[x - 0.56, s * 0.5], [x + 0.56, s * 0.5], [x + 0.56, s * 1.24], [x - 0.56, s * 1.24]].map(([u, o]) => P(on(g, u, o), deck))), dim(k, 'him'), 0) }
    if (played) { for (const b of q.guns) { const m = q.next.find((o) => o.by.includes('guns')), s = b < 3 ? -1 : 1; if (!m || !then.him) continue; const [u, o] = middle(m.part, then.me); put(`shot ${b}`, pen.hollow(P(on(then.him, BERTHS[b % 3], s * 2), 8), P(on(then.me, u, o), UP), 20), 1, 1) } return }
    // every blow: from whoever strikes to where it lands
    const barred = new Set()
    for (const b of q.blows) {
      if (b.how === 'rubble' || b.how === 'cable' || b.how === 'falls') continue; // what falls from far off has its strip on the ground (../shadow/page.js, strip)
      const mine = !b.his && !b.hurts, k = dim(b.by, b.to === 'me' || b.to === 'him' ? `${b.to}:${b.part}` : b.to), color = mine ? HERS : HARM, big = both[b.to], small = !big && body.get(b.to) ? body.get(b.to) : null
      if (b.how === 'ram') { if (b.n && (b.to === 'me' || !q.blows.some((o) => o.how === 'ram' && o.to === 'me' && o.n))) put('ram', pen.burst(P(b.at, UP), 24, color), k, 2); continue } // one, where the hulls meet
      const lands = big ? place(b, ship(b.to, b)) : ended(b.to) ?? small?.at ?? b.at; if (!lands) continue; let a = null, h = 4
      if (b.how === 'gun') { // the mouth of its barrels, as they lie
        const g = ship(b.id, b), s = b.bay < 3 ? -1 : 1, c = BERTHS[b.bay % 3], [u, o] = seenFrom(g, lands), far = Math.max(0.5, Math.abs(o) - 0.8), out = Math.min(2.05, Math.max(1.3, Math.abs(o) - 0.35)); a = on(g, c + Math.max(-0.35, Math.min(0.35, (u - c) / far)) * (out - 0.8), s * out); h = 8
      } else a = (b.start && pale.get(b.id)?.from?.of == null ? body.get(b.id)?.at ?? b.start : null) ?? b.from
      if (!a) continue
      const bend = b.how === 'torpedo' && seen.small?.find((p) => p.id === b.id)?.run?.[0]?.turns; if (bend) for (const c of bend) { put(`bend ${b.id}`, pen.line(P(a, h), P(c.at, h), color), k, 0); a = c.at } // it turns on its way
      const height = big ? UP : 4; let p0 = P(a, h), p1 = P(lands, height); const d = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, to = (r) => { p1 = [p1[0] - (p1[0] - p0[0]) / d * r, p1[1] - (p1[1] - p0[1]) / d * r] }, out = b.how === 'gun' || b.how === 'scrap' ? 0 : Math.min(d * 0.4, half(b.id) * 0.5); p0 = [p0[0] + (p1[0] - p0[0]) / d * out, p0[1] + (p1[1] - p0[1]) / d * out]
      const works = b.hurts || mine && !b.stops && (b.kills || b.dmg > 0 || b.lost || b.n > 0 && !big && q.gone.some((e) => e.id === b.to)) // of what breaks it together each has its beam, not only the last (lesson 3: two Guns)
      if (b.stops) { // it comes to nothing there
        to(big ? 0 : Math.min(d * 0.4, half(b.to) * 0.8)); const key = `${b.to} ${b.side ?? ''}`, first = !barred.has(key), more = first && b.stops.more > 0 && mine ? b.stops.more : null; if (b.stops.why !== 'guard') barred.add(key)
        put(`blow ${b.by} ${b.to} ${b.part}`, pen.line(p0, p1, mine ? HERS : THEIRS) + pen.bar(p1, [p1[0] - p0[0], p1[1] - p0[1]], more), k, 1); const by = b.stops.why === 'guard' && body.get(b.stops.who); if (by) put(`guard ${b.by}`, pen.dots(p1, P(by.at, 6), mine ? THEIRS : HERS), 0.8 * k, 1) // and who does it
      } else if (works) { if (!big) to(Math.min(d * 0.3, half(b.to) * 0.35)); put(`blow ${b.by} ${b.to} ${b.part}`, pen.beam(p0, p1, { color, w: b.kills && !big ? 12 : b.how === 'gun' || b.how === 'torpedo' || b.how === 'shot' ? 22 : 18, star: b.to === 'me' ? 22 : 0 }), k, 1) }
      else put(`blow ${b.by} ${b.to} ${b.part}`, pen.line(p0, p1, mine ? HERS : THEIRS), k, 1)
    }
    // who is gone when it is over: on the thing itself, or where it will have gone by then
    for (const e of q.gone) { if (e.id === 'me' || e.id === 'him') { const g = both[e.id]; put(`gone ${e.id}`, pen.cross(P(g.at, deck), e.id === 'me', W(46, 24)), 1, 3); continue } if (e.why === 'fuel' && e.mine) continue; const b = body.get(e.id), at = ended(e.id) ?? b?.at; if (at) put(`gone ${e.id}`, pen.cross(P(at, 6), e.mine, b?.cells?.length > 1 ? W(26, 15) : undefined), dim(e.id), 3) }
    for (const b of q.blows) if (b.lost && both[b.to]) { const g = ship(b.to, b), s = b.part < 3 ? -1 : 1; put(`gone ${b.to}:${b.part}`, pen.cross(P(on(g, BERTHS[b.part % 3], s * 0.92), deck), b.to === 'me'), dim(b.by, `${b.to}:${b.part}`), 3) }
  }
  /** A place on the board as it lies from a great ship: so many ahead, so many to starboard. */
  function seenFrom(g, [x, y]) { const [u, v] = g.facing, [a, b] = [x - g.at[0], y - g.at[1]]; return [a * u + b * v, b * u - a * v] }
  /** Where on a great ship a blow lands: at the outer edge of the part, there where it comes to. */
  function place(b, g) {
    if (b.part === '') { const [aft, fore] = g.long ?? [-3, 3], [a, o] = seenFrom(g, b.from ?? b.at); return Math.abs(o) > 1.4 ? on(g, Math.max(aft, Math.min(fore, a)), Math.sign(o) * 1.32) : on(g, a > 0 ? fore + 0.42 : aft - 0.4, o) } // stopped before it is anywhere on her: at her rail, on the side it comes from
    const p = b.pose[b.to], [x, y] = b.at ? [b.at[0] - p.at[0], b.at[1] - p.at[1]] : [0, 0], [u, v] = p.facing; let a = x * u + y * v, o = y * u - x * v
    if (typeof b.part === 'number') { a = BERTHS[b.part % 3] + Math.max(-0.4, Math.min(0.4, a - [2, 0, -2][b.part % 3])); o = b.part < 3 ? -1.28 : 1.28 } else if (b.part === 'bow') { a = (g.long?.[1] ?? 3) + 0.42 - Math.max(0, Math.abs(o) - 0.5) * 0.7; o = Math.max(-1.3, Math.min(1.3, o)) } else if (b.part === 'stern') { a = (g.long?.[0] ?? -3) - 0.4; o = Math.max(-1.2, Math.min(1.2, o)) } else o = b.part === 'port' ? -1.32 : 1.32
    return on(g, a, o)
  }
}

/** On the ground, under all bodies: his ships that can go on and strike, and the swings he may have sealed, hollow and red. played: with their numbers, just beyond the points. Gives the plates of those. */
export function steps(t, q, { after, dim = () => 1, played = false }) {
  const { low, flat, S, unit } = t.scene, w = (n) => Math.max(n / 1.26, n / 8.5 * 4 * unit) /* as wide as on the desk, and never under 4 pixels */, tags = [], end = 26
  const tip = ([x, z], a, k) => { low.tip([x, z], a, end + 4, DARK, 0.4 * k, 1); low.tip([x, z], a, end, HARM, k, 1.2); low.tip([x - Math.cos(a) * 1.4, z - Math.sin(a) * 1.4], a, end * 0.54, RIM_IN, k, 1.3) }, line = (pts, k) => { low.line(pts, w(8.5) + 3, DARK, 0.4 * k, { y: 0.9 }); low.line(pts, w(8.5), HARM, k, { y: 1 }); low.line(pts, w(3.7), RIM_IN, k, { y: 1.1 }) }
  if (!after) return tags
  if (!played) for (const { id, part: what } of q.steps.slice(0, 4)) {
    const p = q.pale.find((b) => b.id === id && !b.dead) ?? bodies(after).find((b) => b.id === id); if (!p) continue; const k = dim(id), g = after.me, a = flat(p.at), [u, o] = middle(what, g), rel = [(p.at[0] - g.at[0]) * g.facing[0] + (p.at[1] - g.at[1]) * g.facing[1], (p.at[1] - g.at[1]) * g.facing[0] - (p.at[0] - g.at[0]) * g.facing[1]]
    const to = what === 'bow' || what === 'stern' ? [Math.sign(u) * 3.9, Math.max(-1, Math.min(1, rel[1]))] : [Math.max(-3, Math.min(2.6, rel[0])), Math.sign(o) * 1.8], b = flat(on(g, ...to)), d = Math.atan2(b[1] - a[1], b[0] - a[0]), far = Math.hypot(b[0] - a[0], b[1] - a[1]); if (far < S * 0.75) continue // it lies there already
    const at = (n) => [a[0] + Math.cos(d) * n, a[1] + Math.sin(d) * n]; line([at(S * 0.4), at(Math.max(S * 0.45, far - end * 0.75))], k); tip(at(far - end * 0.45), d, k)
  }
  if (after.him) for (const { by, n } of q.swings) {
    const g = after.him, [x, z] = flat(g.at), f = Math.atan2(g.facing[1], g.facing[0]), r = 3.35 * S, k = dim('him'), at = (deg) => [x + Math.cos(f + by * deg * Math.PI / 180) * r, z + Math.sin(f + by * deg * Math.PI / 180) * r]
    line(Array.from({ length: 13 }, (_, i) => at(18 + 27 * i / 12)), k); const e = at(47), way = f + by * (47 * Math.PI / 180 + Math.PI / 2); tip(e, way, k); if (played) tags.push({ key: `swing ${by}`, at: [0, 1].map((i) => g.at[i] + (e[i] - [x, z][i]) / S + [Math.cos(way), Math.sin(way)][i] * 0.75), html: hollow({ from: n, to: n }), cls: 'next' })
  }
  return tags
}
/** On the ground too: the way of each from where it lies to where it will. Only where that is far enough to be asked for, and an arc where a great ship comes round. */
export function goings(t, q, { seen, dim = () => 1, thin = false }) {
  const { low, flat, S, px, unit } = t.scene, phone = t.root.classList.contains('phone'), w = (phone ? 1.8 : 2.9) * unit, dark = 3 * unit, name = new Map(bodies(seen).map((b) => [b.id, b]))
  const way = (a, b, color, k) => { const d = Math.atan2(b[1] - a[1], b[0] - a[0]), far = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (n) => [a[0] + Math.cos(d) * n, a[1] + Math.sin(d) * n], [p, e] = [at(Math.min(15, far * 0.22)), at(far - Math.min(15, far * 0.22) - 6)]; low.line([p, e], w + dark, DARK, 0.5 * k, { y: 0.8 }); low.line([p, e], w, color, k, { y: 0.9 }); low.tip(at(far - Math.min(15, far * 0.22) - 4), d, phone ? 13 : 15, color, k, 1) }
  for (const p of q.pale) {
    const color = p.mine ? HERWAY : THEIRS, k = dim(p.id) * (thin ? 0.7 : 1), great = p.id === 'me' || p.id === 'him' || p.great
    if (great && p.from && p.from.face !== p.face) { const g = { at: p.at, face: p.from.face }, by = ((p.face - p.from.face + 6) % 4) - 2, [x, z] = flat(g.at), f = p.from.face * Math.PI / 2, r = 3.7 * S, at = (n) => [x + Math.cos(f + by * n * Math.PI / 2) * r, z + Math.sin(f + by * n * Math.PI / 2) * r], pts = Array.from({ length: 33 }, (_, i) => at(0.14 + 0.76 * i / 32)), wide = (phone ? 3.2 : 5.4) * unit; low.line(pts, wide + dark, DARK, 0.45 * k, { y: 0.8 }); low.line(pts, wide, color, k, { y: 0.9 }); low.tip(at(0.92), f + by * 0.9 * Math.PI / 2 + Math.sign(by) * Math.PI / 2, 26, color, k, 1); continue }
    if (p.id === 'me' && p.from && seen.me.orders?.some((o) => o.slide)) { const d = [0, 1].map((i) => p.at[i] - p.from.at[i]), [u, v] = [[1, 0], [0, 1], [-1, 0], [0, -1]][p.face], o = Math.sign(d[1] * u - d[0] * v), a = d[0] * u + d[1] * v; if (o && !a) { const e = [p.at[0] - o * v * 1.75, p.at[1] + o * u * 1.75]; low.tip(flat(e), p.face * Math.PI / 2 + o * Math.PI / 2, 30, color, k, 1) } } // to the side (Sidestep): her bow points where she does not go
    if (great) continue // its pale bow says it
    let from = p.from?.at ?? null; if (p.from?.of) { const g = seen[p.from.of], b = p.from.bay; from = g && (b === 'bow' ? on(g, 3.2, 0) : g.bays[b] && on(g, BERTHS[b % 3], (b < 3 ? -1 : 1) * 1.45)) } else if (p.comes) { from = rim(p) }
    if (from && (p.comes || Math.hypot(from[0] - p.at[0], from[1] - p.at[1]) >= 1.5)) way(flat(from), flat(p.at), color, k)
  }
  /** Who comes in from outside begins at the edge of the picture, on the side that is nearest. */
  function rim(p) { const { me } = seen, d = [p.at[0] - me.at[0], p.at[1] - me.at[1]], far = Math.hypot(...d) || 1, out = Math.abs(d[0]) >= Math.abs(d[1]) ? [Math.sign(d[0]), 0] : [0, Math.sign(d[1])]; for (let n = 2; n < 14; n++) { const c = [p.at[0] + out[0] * n, p.at[1] + out[1] * n], [x, y] = px(flat(c)); if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return c } return [p.at[0] + d[0] / far * 4, p.at[1] + d[1] / far * 4] }
  return name.size
}
