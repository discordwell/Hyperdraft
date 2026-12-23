// What End turn will do, drawn on the ice before it is pressed: where every ship will lie, what each does to whom and for how much, what is shot at and what stands in its way, where torpedoes arrive.
// Everything is read from `see` and from END played on a copy (future.js). Numbers and names, no sentences: ../shadow/README.md has the door. Her black is drawn by the page, after this, and stays the loudest.
import { bodies } from './future.js'

import { EDGE, GOLD, HARM, HERPANE, HERS, HISPANE, PALE, THEIRS } from './tones.js'

const same = (a, b) => String(a) === String(b), TAU = Math.PI * 2

/** How a ship looks as a mark, in cells, its bow to the right. Three darts are a flight; the others are as long and broad as they are heavy. */
const dart = (x, z, s) => [[x + 0.16 * s, z], [x - 0.12 * s, z + 0.12 * s], [x - 0.05 * s, z], [x - 0.12 * s, z - 0.12 * s]], hull = (l, w) => [[l / 2, 0], [l * 0.22, w / 2], [-l / 2, w * 0.42], [-l / 2, -w * 0.42], [l * 0.22, -w / 2]]
const FLIGHT = [dart(0.16, 0, 1.2), dart(-0.14, 0.2, 1.2), dart(-0.14, -0.2, 1.2)], LONG = { corvette: [0.6, 0.26], tug: [0.42, 0.3], boardingBoat: [0.46, 0.2], frigate: [0.8, 0.34], destroyer: [0.8, 0.24], tender: [0.66, 0.36], decoy: [0.44, 0.26], minelayer: [0.6, 0.3], torpedo: [0.44, 0.1], slowTorpedo: [0.5, 0.16], smallTorpedo: [0.3, 0.08] }
const FLIES = new Set(['fighters', 'bombers', 'drones', 'leadFlight', 'guardFlight', 'flight'])
export const mark = (kind, big = 1) => (FLIES.has(kind) ? FLIGHT : [hull(...(LONG[kind] ?? [0.7, 0.24]).map((n) => n * big))])

/** What each of his takes of her hull when this turn ends, by its id: that burns, and what comes to nothing is thin. (The lead, 2026-12-23: on a full board it is what one must see first.) */
export const burns = (turn) => { const out = new Map(); for (const e of turn?.events ?? []) if (e.t === 'hit' && e.to === 'me' && e.his && e.dmg > 0 && /^[sf]\d/.test(e.by)) out.set(e.by, (out.get(e.by) ?? 0) + e.dmg); return out }
/** A way that burns: heavier than anything else on the board, with a glow round it. */
const blaze = (low, way) => { const [a, b] = way.slice(-2), d = Math.atan2(b[1] - a[1], b[0] - a[0]); low.line(way, 22, HARM, 0.22, { y: 1.2 }); low.line(way, 9, HARM, 1, { y: 1.3 }); low.tip(b, d, 30, HARM, 1, 1.4) }
/** Three or more of one side that lie beside each other are a heap, and it says one number; whoever of it is pointed at says its own. (The phone player, 2026-12-23: at her bow the numbers lay over one another, and nobody could say which ship was whose.) */
function heaps(ships, focus) {
  const all = ships.filter((q) => q.cell && q.bay == null), of = new Map(), beside = (a, b) => (a.mine === false) === (b.mine === false) && Math.max(...[0, 1].map((i) => Math.abs(a.cell[i] - b.cell[i]))) === 1
  for (const q of all) if (!of.has(q.id)) { const heap = { ids: [], sums: new Map(), crushed: [], lost: [], idle: [], asked: false }, on = [q]; of.set(q.id, heap); while (on.length) { const p = on.pop(); heap.ids.push(p.id); for (const o of all) if (!of.has(o.id) && beside(p, o)) { of.set(o.id, heap); on.push(o) } } heap.asked = heap.ids.includes(focus) }
  return (q) => { const h = of.get(q.id); return h?.ids.length > 2 && q.id !== focus ? h : null }
}
/** A flight without fuel lies there as a block of rubble from the end of this turn on: its outline is there before it. (The lead, 2026-12-23: "one must see beforehand that it will".) */
const STONES = [[[-0.36, -0.06], [-0.2, -0.3], [0.04, -0.26], [0.1, -0.02], [-0.12, 0.14]], [[0.12, -0.2], [0.34, -0.12], [0.36, 0.12], [0.16, 0.14]], [[-0.18, 0.22], [0.06, 0.1], [0.24, 0.24], [0.06, 0.38], [-0.14, 0.36]]]
const stones = (sc, c) => { const [x, z] = sc.flat(c); for (const p of STONES) { const q = p.map(([u, w]) => [x + u * sc.S, z + w * sc.S]); sc.low.poly(q, '#8fa6bd', 0.34, 1); sc.low.line([...q, q[0]], 2, '#cfdeee', 0.9, { y: 1.1, dash: 6 }) } }
/** The hull it takes; and what is left of it with what is held or pointed at (left: a map by its id). */
const toll = (n, left) => `−${n}${left === undefined ? '' : `<i>${left ? `−${left}` : '0'}</i>`}`
/** Hers that are out and do nothing this turn, though there is somebody they could get to: said at the ship, or once for all of a heap, with the hull that comes through meanwhile. The number is the one that burns at the bay. (The lead's words, 2026-12-23: "idle", "idle, lets 2 through", "2 idle".) */
const lie = (all) => { const from = new Map(all.filter((q) => q.n).map((q) => [q.by, q.n])), n = [...from.values()].reduce((a, b) => a + b, 0); return `<strong>${all.length > 1 ? `${all.length} idle` : 'idle'}${n ? `, <i>${all.length > 1 ? 'let' : 'lets'} ${n} through</i>` : ''}</strong>` }
/** idle: hers that lie idle, by their ids: { n, by }, what comes through and whose blow it is. */
export function plan(t, f, left = new Map(), idle = new Map()) {
  const sc = t.scene, { low, high } = sc, v = f.seen, turn = f.turns[0]; if (!turn) return
  const at = (c) => sc.flat(c), ships = v.ships ?? [], hurts = burns(turn), heap = heaps(ships, t.focus), body = new Map(bodies(v).map((q) => [q.id, q])), after = new Map(bodies(turn.after).map((q) => [q.id, q]))
  const ghost = (kind, c, face, color, k, big) => { const [x, z] = at(c), a = sc.face(face), [n, m] = [Math.cos(a) * sc.S, Math.sin(a) * sc.S]; for (const p of mark(kind, big)) low.poly(p.map(([u, w]) => [x + u * n - w * m, z + u * m + w * n]), color, k, 0.95) }
  const short = (a, b, cut) => { const dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) || 1, k = Math.min(cut, d * 0.35); return [[a[0] + dx / d * k, a[1] + dz / d * k], [b[0] - dx / d * k, b[1] - dz / d * k]] }
  const arrow = (a, b, w, color, k, o = {}) => { const d = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 8 + w * 2.6, e = [b[0] - Math.cos(d) * s * 0.4, b[1] - Math.sin(d) * s * 0.4]; low.line([a, e], w, color, k, o); low.tip(b, d, s, color, Math.min(1, k * 1.15), (o.y ?? 0.6) + 0.1) }

  // where the foes go
  for (const q of v.foes) { const to = after.get(q.id); if (!to || same(q.at, to.at)) continue; low.line([at(q.at), at(to.at)], 1.8, THEIRS, 0.55, { dash: 8 }); ghost(q.kind, to.at, to.face, THEIRS, 0.42, q.cells.length > 1 ? 1.7 : 1); t.outline(low, to.cells, THEIRS, 0.4, { w: 1.4 }) }

  // where hers will lie, and what goes out. Whoever is only carried along with a great ship goes where that one goes, and its way is drawn when one points at it or at that ship: five dashed lines and five shadows beside his hull were "tiny, dark and tangled" (the lead, 2026-12-23, letter 35)
  const looks = (id) => id != null && [t.focus, t.held, t.near].includes(id), carried = (id, mine) => { const by = turn.events.filter((e) => e.id === id && ['shove', 'go'].includes(e.t)); return by.length > 0 && by.every((e) => e.t === 'shove' && ['me', 'him'].includes(e.by)) && !looks(id) && t.focus !== (mine ? 'me' : 'him') }
  for (const [id, to] of after) if (to.ship) {
    const q = body.get(id), from = q?.at ?? v.me.bays?.find((b) => b.holds === 'out' && b.card && to.kind === String(b.card).replace(/2$/, '') && !taken.has(b.bay) && taken.add(b.bay))?.at
    if (from && same(from, to.at) || (q ? carried(id, to.mine) : !to.mine && t.focus !== 'him')) continue
    const tone = to.mine ? HERS : THEIRS; ghost(to.kind, to.at, to.face, tone, 0.75); if (from) low.line(short(at(from), at(to.at), 14), 2.4, tone, 0.75, { dash: 7 })
  }
  taken.clear()

  // what each does to its foe. late: the match is over before she has it (the lead, 2026-12-23: what comes to nothing is seen beforehand)
  const late = (w) => w.how === 'board' && t.seen.left != null && w.of - w.n > t.seen.left - 1
  const told = new Set(), many = (h, key, n, at) => { const s = h.sums.get(key) ?? { n: 0, at: [] }; h.sums.set(key, s); s.n += n; s.at.push(at); told.add(h) }, among = (list) => [0, 1].map((i) => list.reduce((n, c) => n + c[i], 0) / list.length)
  const dealt = new Map(); for (const q of ships) if (q.cell) for (const w of [q.work ?? []].flat()) if (w.how === 'hit') dealt.set(w.to, (dealt.get(w.to) ?? 0) + w.n)
  for (const q of ships) {
    const works = []; for (const w of [q.work ?? []].flat()) { const was = works.find((o) => o.to === w.to && o.how === w.how && (o.n === w.n || w.how === 'board')); if (!was) works.push({ ...w, times: 1 }); else if (w.how === 'board') was.n = w.n /* it tells how far it is by now */; else was.times++ }
    if (q.cell) for (const w of works) { const foe = body.get(w.to); if (!foe) continue
    const near = foe.cells.map(at).sort((a, b) => Math.hypot(a[0] - at(q.cell)[0], a[1] - at(q.cell)[1]) - Math.hypot(b[0] - at(q.cell)[0], b[1] - at(q.cell)[1]))[0], [a, b] = short(at(q.cell), near, 10)
    const theirs = q.mine === false, burn = theirs && w.to === 'me' ? hurts.get(q.id) : 0, own = t.seen.ships?.find((p) => p.id === q.id), h = !own?.canTwice && heap(q) // one that can be told to work twice keeps its number, for the button is on it
    if (burn) { blaze(low, [a, b]); if (h) many(h, 'burns', burn, b); else t.tag(b, sc.UP, toll(burn, left.get(q.id)), 'burns'); continue }
    arrow(a, b, theirs && w.to === 'me' ? 1.8 : 4.5, theirs ? HARM : HERS, 0.95, { y: 1.1 }); if (h && w.n && w.how === 'hit') { many(h, `work${theirs ? ' theirs' : ''}`, w.n * w.times, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); continue }
    if (w.n || w.how === 'shove') t.tag([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 4, `${['shove', 'pull'].includes(w.how) ? w.n ? `${w.how === 'pull' ? 'pulls' : 'pushes'} ${w.n} ${w.n === 1 ? 'space' : 'spaces'}` /* spaces, and no damage (the phone player, 2026-12-23) */ : 'no room to push' : w.how === 'board' ? (late(w) ? 'too late' : `boards ${w.n} of ${w.of}`) : w.n /* a number alone is what it hits for (a stranger, 2026-12-23: a Pusher's 2 beside a Corvette's 2) */}${w.times > 1 && !(!theirs && w === works[0] && own?.canTwice) /* while the button is pointed at it says so itself: nothing grows or moves under the pointer */ ? ` ×2${!theirs && own?.twice ? '<i>then rests</i>' : ''}` : ''}${!theirs && w === works[0] && own?.canTwice ? `<button data-key="twice:${q.id}">×2</button>` : ''}`, `work${theirs ? ' theirs' : ''}${late(w) ? ' none' : ''}`) }
  }
  for (const q of v.foes) { const to = turn.events.filter((e) => e.t === 'shove' && e.id === q.id).at(-1)?.at; if (to && !same(to, q.at)) arrow(at(q.at), at(to), 3, HERS, 0.8, { dash: 9 }) }

  // what they shoot, at whom, and what stands in the way
  const lands = new Map(), add = (at, e) => { const c = e.bay >= 0 ? v.me.bays?.[e.bay]?.at ?? at : at, k = String(c); if (!lands.has(k)) lands.set(k, { c, all: [] }); lands.get(k).all.push(e) }
  for (const s of turn.shots) {
    if (s.guns) { for (const l of s.lines) if (l.cells.length) { const [a, b] = [at(l.from), at(l.cells.at(-1))]; low.line([a, b], 5, s.by === 'him' ? HARM : GOLD, 0.8, { y: 0.9 }) } for (const h of s.hits) if (h.cell && h.n) t.tag(at(h.cell), 6, h.n, `work ${s.by === 'him' ? 'theirs' : 'gun'}`); continue }
    if (s.mine) continue // the line of a ship of hers is there already
    const l = s.lines[0], from = body.get(s.by), hits = s.hits.filter((h) => h.to === 'me' || String(h.to)[0] === 's'), end = l.at ?? l.cells.at(-1); if (!from || !end) continue
    const met = hits[0] ? hits[0].to : turn.gone.find((g) => ships.some((q) => q.id === g.id) && same(body.get(g.id).at, end))?.id, on = met === 'me' ? high : low, k = met ? 0.95 : 0.35
    const a = at(from.at), b = at(end); arrow(short(a, b, 16)[0], b, met ? 5 : 2.5, HARM, k, { y: 1.2, dash: met ? 0 : 9 })
    if (met === 'me') { on.poly(sc.poly(end, 0.94), HARM, 0.25, sc.UP); on.hatch(sc.poly(end, 0.94), HARM, 0.9, sc.UP + 0.2) }
    else if (met) { const d = Math.atan2(b[1] - a[1], b[0] - a[0]), r = sc.S * 0.42, c = [b[0] - Math.cos(d) * r, b[1] - Math.sin(d) * r]; low.line([[c[0] - Math.sin(d) * r, c[1] + Math.cos(d) * r], [c[0] + Math.sin(d) * r, c[1] - Math.cos(d) * r]], 6, PALE, 1, { y: 1.3 }) } // it stands in the way
    for (const h of hits) if (h.to === 'me') add(h.cell ?? end, h)
  }
  for (const h of turn.bumps) if (h.to === 'me' && h.cell && !(hurts.has(h.by) && !h.stopped)) add(h.cell, hurts.has(h.by) ? { ...h, dmg: 0 } : h) // the hull it takes stands at the end of its way
  for (const { c, all } of lands.values()) { const n = all.reduce((k, h) => k + (h.dmg || 0), 0); if (n) t.tag(at(c), sc.UP, `−${n}`, 'hit') } // one number for a bay: what the hull loses there. What the thing in it takes for her is no hull, and is said by that thing (the lead, 2026-12-23, letter 41: "all three read one forecast")

  // hers: what hits it, whether it is gone, the fuel that is left
  for (const q of ships) if (q.cell) {
    const gone = q.ends === 'lost' || q.ends === 'fuel', seen = looks(q.id), pips = q.fuel != null && (q.fuel < 2 || seen) /* the last of it, and all of it where one points */ ? `<u class="${q.fuel < 2 ? 'low' : ''}">${'<s></s>'.repeat(Math.max(0, q.fuel))}</u>` : '', hurt = seen && q.hull < q.of && !gone ? `<b>hull ${q.hull} of ${q.of}</b>` /* "1 of 2" between the two bows, and nobody knew of what (a fresh player, 2026-12-23) */ : ''
    if (q.ends === 'crushed') { const his = q.mine === false; low.poly(sc.poly(q.cell), his ? HERPANE : HISPANE, 0.6, 0.7); t.outline(low, [q.cell], his ? EDGE : HARM, 1, { w: 4.5, y: 1.2 }) } // it lies in the way of a great ship, hers or his
    const end = q.ends === 'fuel' && turn.gone.find((e) => e.id === q.id)?.at, wreck = end && turn.after.rubble?.some((c) => same(c, end)); if (wreck) { stones(sc, end); if (!same(end, q.cell)) low.line([at(q.cell), at(end)], 2, '#cfdeee', 0.7, { y: 1, dash: 6 }) }
    const rests = q.rests && !q.ends ? '<em class="rests">rests</em>' : '' // it worked twice the turn before: said beside it, for it is seen to lie there dark (the lead, 2026-12-23)
    const lies = idle.get(q.id); if (lies) t.tag(at(q.cell), 0, '<s></s>', 'idling').dataset.at = q.cell
    const h = !/^decoy/.test(q.card) && heap(q) /* a hollow ship keeps its name in a heap */; if (h) { if (rests) t.tag(at(q.cell), 0, rests, `own${q.mine === false ? ' his' : ''}`); if (lies) h.idle.push({ ...lies, at: at(q.cell) }); if (q.ends === 'crushed') h.crushed.push(at(q.cell)); else if (gone) h.lost.push(at(q.cell)); told.add(h); continue }
    const html = `${/^decoy/.test(q.card) ? `<b>${q.name}</b>` : '' /* a hollow ship was taken for a real one (a player, 2026-12-23) */}${q.hit && !(q.hit <= (dealt.get(q.id) ?? 0)) /* the arrows to it have their numbers */ ? `<em>−${q.hit}</em>` : ''}${q.ends === 'fuel' ? `<em>no fuel${wreck && seen ? ': rubble' : ''}</em>` : ''}${q.ends === 'crushed' ? '<em class="crush">crushed</em>' : ''}${gone ? '<em class="x">✕</em>' : ''}${lies && (lies.n || !gone) /* its ring says that it lies there, and that it is lost comes first */ ? lie([lies]) : ''}${rests}${hurt}${gone ? '' /* whoever is lost needs no fuel */ : pips}`; if (html) t.tag(at(q.cell), 0, html, `own${lies ? ' idles' : ''}${gone ? ' gone' : ''}${q.mine === false ? ' his' : ''}`)
  }

  for (const h of told) if (!h.asked) { for (const [cls, { n, at }] of h.sums) t.tag(among(at), cls === 'burns' ? sc.UP : 4, cls === 'burns' ? `−${n}` : n, cls); if (h.crushed.length) t.tag(among(h.crushed), 0, `<em class="crush">crushed${h.crushed.length > 1 ? ` ×${h.crushed.length}` : ''}</em>`, 'own'); if (h.idle.length) t.tag(among(h.idle.map((q) => q.at)), 0, lie(h.idle), 'own idles'); if (h.lost.length) t.tag(among(h.lost), 0, `<em class="x">✕${h.lost.length > 1 ? ` ${h.lost.length}` : ''}</em>`, 'own gone') }

  // where each torpedo runs, and where it arrives
  // What reaches her at the END after this one has its number at the bay it comes to, dashed (soon, page.js): said once, and at the end of its way when one points at it or at her. Its way is always there
  const soon = new Set((f.turns[1]?.shots ?? []).flatMap((s) => s.hits).concat(f.turns[1]?.bumps ?? []).filter((h) => h.to === 'me').map((h) => h.by))
  for (const q of v.small ?? []) if (q.run?.length) track(t, q, hurts.get(q.id), left.get(q.id), soon.has(q.id) && !looks(q.id) && t.focus !== 'me')
}
/** One torpedo's way, turn by turn, and whom it meets: { at, face, mine, run }. */
export function track(t, q, burn = 0, left = undefined, told = false) {
  const open = q.open /* whatever it is, it meets nobody: a thin way that goes out into the dark, and no point at its end (the lead, 2026-12-23, letter 41: "the way ends open and says so by its look") */
  const sc = t.scene, { low } = sc, at = (c) => sc.flat(c), color = q.mine ? HERS : HARM; let from = q.at, met = null, face = q.face
  for (const leg of q.run) {
    const end = leg.cells.at(-1); if (!end) break
    const way = [at(from), ...(leg.turns ?? []).map((b) => at(b.at)), at(end)]; face = leg.turns?.at(-1).face ?? face // it bends where it turns
    if (burn && leg.in === 1) blaze(low, way); else if (open) low.line(way, 1.6, color, [0.6, 0.34, 0.14][leg.in - 1] ?? 0.14, { y: 0.9, dash: 5 }); else low.line(way, leg.in === 1 ? (q.mine ? 4 : 1.8) : q.mine ? 2.6 : 1.6, color, 0.95 - 0.2 * (leg.in - 1), { y: 0.9, dash: leg.in === 1 ? 0 : 8 }); from = end
    if (leg.meets) { met = leg; break }
    if (open) continue; const a = sc.face(face), [x, z] = at(end), r = 9; low.line([[x - Math.sin(a) * r, z + Math.cos(a) * r], [x + Math.sin(a) * r, z - Math.cos(a) * r]], 3, color, 0.8, { y: 0.9 }) // as far as it comes in that turn
  }
  const last = met ?? q.run.at(-1), n = last.in; if (!burn && !open) low.tip(at(from), sc.face(face), 17, color, 1, 1)
  if (!met?.n) return // two torpedoes take each other out: no number
  if (burn) return void t.tag(at(from), sc.UP, toll(burn, left), 'burns')
  // A great ship: this turn its armor says what becomes of it, there; for a later one the armor on the side it comes to stands beside the number, so that one sees when it comes to nothing. (The lead, 2026-12-23: "what is swallowed without a trace".)
  const great = met.meets === 'me' ? t.seen.me : met.meets === 'him' ? t.seen.him : null, stops = great?.armor?.[sideFrom(great, face, sc.g.dirs)].armor
  if (great?.armor && n === 1 || told) return
  t.tag(at(from), met.meets === 'me' ? sc.UP : 4, `${met.n}${stops ? `<s>${stops}</s>` : ''}${n > 1 ? `<i>in ${n}</i>` : ''}`, `runs${q.mine ? '' : ' theirs'}`)
}
/** Which side of a great ship something comes to that goes this way, as she lies now. */
const sideFrom = ({ facing: [a, b] }, face, dirs) => { const [u, v] = dirs[face], ahead = -(u * a + v * b); return ahead > 0.5 ? 'bow' : ahead < -0.5 ? 'stern' : u * b - v * a > 0 ? 'starboard' : 'port' }
const taken = new Set()
