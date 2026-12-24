// What End turn will do, drawn on the ice before it is pressed: where every ship will lie, what each does to whom and for how much, what is shot at and what stands in its way, where torpedoes arrive.
// Everything is read from `see` and from END played on a copy (future.js). Numbers and names, no sentences: ../shadow/README.md has the door. Her black is drawn by the page, after this, and stays the loudest.
import { bodies } from './future.js'
import { robs } from './thief.js'

import { EDGE, GOLD, HARM, HERPANE, HERS, HISPANE, IDLE, PALE, THEIRS } from './tones.js'

const same = (a, b) => String(a) === String(b), TAU = Math.PI * 2

/** How a ship looks as a mark, in cells, its bow to the right. Three darts are a flight; the others are as long and broad as they are heavy. */
const dart = (x, z, s) => [[x + 0.16 * s, z], [x - 0.12 * s, z + 0.12 * s], [x - 0.05 * s, z], [x - 0.12 * s, z - 0.12 * s]], hull = (l, w) => [[l / 2, 0], [l * 0.22, w / 2], [-l / 2, w * 0.42], [-l / 2, -w * 0.42], [l * 0.22, -w / 2]]
const FLIGHT = [dart(0.16, 0, 1.2), dart(-0.14, 0.2, 1.2), dart(-0.14, -0.2, 1.2)], LONG = { corvette: [0.6, 0.26], tug: [0.42, 0.3], boat: [0.46, 0.2], burglar: [0.66, 0.2], hauler: [0.62, 0.5], frigate: [0.8, 0.34], cannon: [0.84, 0.24], destroyer: [0.8, 0.24], tender: [0.66, 0.36], decoy: [0.44, 0.26], minelayer: [0.6, 0.3], layer: [0.6, 0.3], torpedo: [0.44, 0.1], slowTorpedo: [0.5, 0.16], smallTorpedo: [0.3, 0.08] }
const FLIES = new Set(['fighters', 'bombers', 'drones', 'lead', 'guard', 'flight']) // by their kind: a Lead Flight was drawn as a hull with a ridge, like a house (2026-12-24)
/** A mine: a ball with its horns, as it lies there afterwards. */
const MINE = [Array.from({ length: 12 }, (_, i) => [Math.cos(i * TAU / 12) * 0.18, Math.sin(i * TAU / 12) * 0.18]), ...Array.from({ length: 8 }, (_, i) => [[-0.035, 0.16], [-0.03, 0.31], [0.03, 0.31], [0.035, 0.16]].map(([u, w]) => { const a = i * TAU / 8, c = Math.cos(a), n = Math.sin(a); return [u * c - w * n, u * n + w * c] }))]
export const mark = (kind, big = 1) => (kind === 'mine' ? MINE : FLIES.has(kind) ? FLIGHT : [hull(...(LONG[kind] ?? [0.7, 0.24]).map((n) => n * big))])

/** What will lie on that space at the end of the turn, as a mark in the colour of whose it is. */
export const ghosted = (sc, kind, c, face, color, k, big) => { const [x, z] = sc.flat(c), a = sc.face(face), [n, m] = [Math.cos(a) * sc.S, Math.sin(a) * sc.S]; for (const p of mark(kind, big)) sc.low.poly(p.map(([u, w]) => [x + u * n - w * m, z + u * m + w * n]), color, k, 0.95) }

/** What each of his takes of her hull when this turn ends, by its id: that burns, and what comes to nothing is thin. (The lead, 2026-12-23: on a full board it is what one must see first.) */
export const burns = (turn) => { const out = new Map(); for (const e of turn?.events ?? []) if (e.t === 'hit' && e.to === 'me' && e.his && e.dmg > 0 && /^[sf]\d/.test(e.by)) out.set(e.by, (out.get(e.by) ?? 0) + e.dmg); return out }
/** Who takes something from her at the END after this one, as things stand, by its id, and where on her: [along, abeam], as she lies now. She has gone on by then, and it is another bay than the one beside which his mark lies now.
 *  (The lead's letter 53, 2026-12-24: "Red squares are places in space, and my ship leaves two columns a turn." "What will hit her should be seen on HER … and what she leaves behind her should look like what it is: nothing to fear (thin, without red).") */
export function hitsNext(turn) {
  const out = new Map(), g = turn?.before.me
  for (const e of turn?.events ?? []) if (e.t === 'hit' && e.to === 'me' && (e.dmg > 0 || e.lost) && e.cell && /^[sf]\d/.test(e.by)) { const [x, y] = [e.cell[0] - g.at[0], e.cell[1] - g.at[1]], [a, b] = g.facing, all = out.get(e.by) ?? []; out.set(e.by, [...all, [x * a + y * b, y * a - x * b]]) }
  return new Map([...out].map(([id, all]) => [id, [0, 1].map((i) => all.reduce((n, c) => n + c[i], 0) / all.length)]))
}
/** A way that burns: heavier than anything else on the board, with a glow round it. */
const blaze = (low, way) => { const [a, b] = way.slice(-2), d = Math.atan2(b[1] - a[1], b[0] - a[0]); low.line(way, 22, HARM, 0.22, { y: 1.2 }); low.line(way, 9, HARM, 1, { y: 1.3 }); low.tip(b, d, 30, HARM, 1, 1.4) }
/** A flight without fuel lies there as a block of rubble from the end of this turn on: its outline is there before it. (The lead, 2026-12-23: "one must see beforehand that it will".) */
const STONES = [[[-0.36, -0.06], [-0.2, -0.3], [0.04, -0.26], [0.1, -0.02], [-0.12, 0.14]], [[0.12, -0.2], [0.34, -0.12], [0.36, 0.12], [0.16, 0.14]], [[-0.18, 0.22], [0.06, 0.1], [0.24, 0.24], [0.06, 0.38], [-0.14, 0.36]]]
const stones = (sc, c) => { const [x, z] = sc.flat(c); for (const p of STONES) { const q = p.map(([u, w]) => [x + u * sc.S, z + w * sc.S]); sc.low.poly(q, '#8fa6bd', 0.34, 1); sc.low.line([...q, q[0]], 2, '#cfdeee', 0.9, { y: 1.1, dash: 6 }) } }
/** dim: how bright a blow of his is between these two (signs.js, dims). idle: hers that lie idle, by their ids. What a turn takes is told by signs.js; what stands here in words and numbers stands where one points at the ship. (The lead, 2026-12-23, letter 42.) */
export function plan(t, f, idle = new Map(), dim = () => 1) {
  const sc = t.scene, { low, high } = sc, v = f.seen, turn = f.turns[0]; if (!turn) return
  const at = (c) => sc.flat(c), ships = v.ships ?? [], hurts = burns(turn), body = new Map(bodies(v).map((q) => [q.id, q])), after = new Map(bodies(turn.after).map((q) => [q.id, q]))
  const ghost = (...of) => ghosted(sc, ...of)
  const short = (a, b, cut) => { const dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) || 1, k = Math.min(cut, d * 0.35); return [[a[0] + dx / d * k, a[1] + dz / d * k], [b[0] - dx / d * k, b[1] - dz / d * k]] }
  const arrow = (a, b, w, color, k, o = {}) => { const d = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 8 + w * 2.6, e = [b[0] - Math.cos(d) * s * 0.4, b[1] - Math.sin(d) * s * 0.4]; low.line([a, e], w, color, k, o); low.tip(b, d, s, color, Math.min(1, k * 1.15), (o.y ?? 0.6) + 0.1) }

  // where the foes go
  const next = hitsNext(f.turns[1]), falls = new Set((v.falls ?? []).map((c) => c.by)), [fore, side] = v.me.facing
  for (const q of v.foes) {
    const to = after.get(q.id), hit = next.get(q.id), tone = hit ? THEIRS : IDLE; if (!to) continue
    if (!same(q.at, to.at)) { low.line([at(q.at), at(to.at)], 1.8, tone, 0.55, { dash: 8 }); ghost(q.kind, to.at, to.face, tone, 0.42, q.cells.length > 1 ? 1.7 : 1); t.outline(low, to.cells, tone, hit ? 0.8 : 0.4, { w: hit ? 2 : 1.2 }) }
    if (!hit || falls.has(q.id)) continue; const [k, o] = Math.abs(hit[0]) > 2.5 && Math.abs(hit[1]) < 1 ? [Math.sign(hit[0]) * 3.7, hit[1]] : [hit[0], Math.sign(hit[1]) * 1.7] // at her rail, or at her bow and her stern
    arrow(...short(at(to.at), at([v.me.at[0] + fore * k - side * o, v.me.at[1] + side * k + fore * o]), 16), 1.6, HARM, 0.85, { y: 1.1, dash: 6 })
  }

  // where hers will lie, and what goes out. Whoever is only carried along with a great ship goes where that one goes, and its way is drawn when one points at it or at that ship: five dashed lines and five shadows beside his hull were "tiny, dark and tangled" (the lead, 2026-12-23, letter 35)
  const looks = (id) => id != null && [t.focus, t.held, t.near].includes(id), carried = (id, mine) => { const by = turn.events.filter((e) => e.id === id && ['shove', 'go'].includes(e.t)); return by.length > 0 && by.every((e) => e.t === 'shove' && ['me', 'him'].includes(e.by)) && !looks(id) && id !== t.went && t.focus !== (mine ? 'me' : 'him') }
  for (const [id, to] of after) if (to.ship) {
    const q = body.get(id), from = q?.at ?? v.me.bays?.find((b) => b.holds === 'out' && b.card && to.kind === String(b.card).replace(/2$/, '') && !taken.has(b.bay) && taken.add(b.bay))?.at
    if (from && same(from, to.at) || (q ? carried(id, to.mine) : !to.mine && t.focus !== 'him')) continue
    const tone = to.mine ? HERS : THEIRS, sent = id === t.held || id === t.went /* its body, as large as it is */; ghost(to.kind, to.at, to.face, tone, sent ? 0.95 : 0.75, sent ? 1.5 : 1); if (from) low.line(short(at(from), at(to.at), 14), 2.4, tone, 0.75, { dash: 7 })
  }
  taken.clear()

  // what each does to its foe. late: the match is over before she has it (the lead, 2026-12-23: what comes to nothing is seen beforehand)
  /** A Guard Flight stops a hit on the one it is with: a pale bar lies across that blow where it would land, as before whoever stands in the way of a shot, and a thin line says whose bar it is. It was an arrow like that of a blow, red, at his own ship, and nobody saw why two blows of a Corvette did nothing. (Act 1 by hand, 2026-12-23.) */
  const wards = (q, w, ward) => {
    const near = (a) => ward.cells.map(at).sort((b, c) => Math.hypot(b[0] - a[0], b[1] - a[1]) - Math.hypot(c[0] - a[0], c[1] - a[1]))[0], by = [...new Set(turn.events.filter((e) => e.t === 'work' && e.how === 'guard' && e.id === q.id).map((e) => e.by))].map((id) => ships.find((p) => p.id === id)?.cell ?? (['me', 'him'].includes(id) ? null : body.get(id)?.at)).filter(Boolean)
    for (const c of by.length ? by : [q.cell]) { const a = at(c), b = near(a), d = Math.atan2(b[1] - a[1], b[0] - a[0]), r = sc.S * 0.4, big = ['me', 'him'].includes(w.to), k = sc.S * (big ? -0.06 : 0.28) /* at the edge of the hull, past the button that lies on the blow */, m = [b[0] - Math.cos(d) * k, b[1] - Math.sin(d) * k], g = at(q.cell), y = big ? sc.UP + 0.6 : 1.6; high.line([[m[0] - Math.sin(d) * r, m[1] + Math.cos(d) * r], [m[0] + Math.sin(d) * r, m[1] - Math.cos(d) * r]], 7, PALE, 1, { y }); if (c !== q.cell) (big ? high : low).line([short(g, m, 12)[0], big ? sc.flat(sc.cellUnder(...sc.px(m, sc.UP))) : m], 2.2, q.mine === false ? THEIRS : HERS, 0.9, { dash: 5, y: 1.1 }); if (looks(q.id)) t.tag(m, big ? sc.UP + 14 : 4, `stops ${w.n}`, 'work over stops') }
  }
  const late = (w) => w.how === 'board' && t.seen.left != null && w.of - w.n > t.seen.left - 1
  for (const q of ships) {
    const works = []; for (const w of [q.work ?? []].flat()) { const was = works.find((o) => o.to === w.to && o.how === w.how && (o.n === w.n || w.how === 'board')); if (!was) works.push({ ...w, times: 1 }); else if (w.how === 'board') was.n = w.n /* it tells how far it is by now */; else was.times++ }
    if (q.cell) for (const w of works) { const foe = body.get(w.to); if (!foe) continue; if (w.how === 'guard') { wards(q, w, foe); continue }
    const near = foe.cells.map(at).sort((a, b) => Math.hypot(a[0] - at(q.cell)[0], a[1] - at(q.cell)[1]) - Math.hypot(b[0] - at(q.cell)[0], b[1] - at(q.cell)[1]))[0], [a, b] = short(at(q.cell), near, 10)
    const theirs = q.mine === false, burn = theirs && w.to === 'me' ? hurts.get(q.id) : 0, own = t.seen.ships?.find((p) => p.id === q.id), twice = !theirs && w === works[0] && own?.canTwice, asked = looks(q.id) || t.focus === w.to && w.to !== 'him' && w.to !== 'me', half = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    if (burn) { blaze(low, [a, b]); continue }
    if (w.how === 'rob') { robs(t, q, w, b, arrow); continue }
    arrow(a, b, theirs && w.to === 'me' ? 1.8 : 4.5, theirs ? HARM : HERS, 0.95 * (theirs ? dim(q.id, w.to) : 1), { y: 1.1 }); if (twice) t.tag(half, 4, `<button data-key="twice:${q.id}">×2</button>`, 'work twice')
    if (asked && (w.n || w.how === 'shove')) t.tag(half, 4, `${['shove', 'pull'].includes(w.how) ? w.n ? `${w.how === 'pull' ? 'pulls' : 'pushes'} ${w.n} ${w.n === 1 ? 'space' : 'spaces'}` /* spaces, and no damage (the phone player, 2026-12-23) */ : 'no room to push' : w.how === 'board' ? (late(w) ? 'too late' : `boards ${w.n} of ${w.of}`) : w.n /* a number alone is what it hits for (a stranger, 2026-12-23: a Pusher's 2 beside a Corvette's 2) */}${w.times > 1 && !twice /* while the button is pointed at it says so itself: nothing grows or moves under the pointer */ ? ` ×2${!theirs && own?.twice ? '<i>then rests</i>' : ''}` : ''}`, `work${twice ? ' over' : ''}${theirs ? ' theirs' : ''}${late(w) ? ' none' : ''}`) }
  }
  for (const q of v.foes) { const to = turn.events.filter((e) => e.t === 'shove' && e.id === q.id).at(-1)?.at; if (to && !same(to, q.at)) arrow(at(q.at), at(to), 3, HERS, 0.8, { dash: 9 }) }

  // every space his arms pass over this turn (../shadow/ends/rake.mjs)
  if (v.him?.end?.sweeps?.length) { const cells = v.him.end.sweeps; for (const c of cells) low.hatch(sc.poly(c), THEIRS, 0.34, 0.5); t.outline(low, cells, THEIRS, 0.7, { w: 1.8, y: 0.6 }) }
  for (const q of v.foes ?? []) if (q.great && q.next && !turn?.over && String(q.next) !== String(q.cells)) t.outline(low, q.next, THEIRS, 0.9, { w: 2.4, dash: 7, y: 0.7, wash: 0.1 }) // where the half that broke off lies when this turn is over
  // what falls toward him when the turn ends (../shadow/ends/fall.mjs): where she comes to lie by herself, and from there, bow, middle and stern, how far she falls. Her torpedoes fall at the end of their own ways
  const fell = turn.events.filter((e) => e.t === 'shove' && e.id === 'me' && e.by === 'fall'), lies = fell.length ? turn.events.slice(0, turn.events.indexOf(fell[0])).filter((e) => e.id === 'me' && ['go', 'turn', 'shove'].includes(e.t)).at(-1)?.at ?? v.me.at : null
  if (lies) { const d = fell.at(-1).at.map((n, i) => n - lies[i]); for (const c of turn.after.me.cells.filter((c) => !turn.after.me.cells.some((o) => same(o, c.map((n, i) => n + Math.sign(d[i])))))) arrow(at(c.map((n, i) => n - d[i])), at(c), 2.4, THEIRS, 0.8, { dash: 7 }) }

  // what they shoot, at whom, and what stands in the way
  for (const s of turn.shots) {
    if (s.guns || s.mine) continue // a great gun has its own line (guns.js), and that of a ship of hers is there already
    const l = s.lines[0], from = body.get(s.by), hits = s.hits.filter((h) => h.to === 'me' || String(h.to)[0] === 's'), end = l.at ?? l.cells.at(-1); if (!from || !end) continue
    const met = hits[0] ? hits[0].to : turn.gone.find((g) => ships.some((q) => q.id === g.id) && same(body.get(g.id).at, end))?.id, on = met === 'me' ? high : low, k = met ? 0.95 * dim(s.by, met) : 0.35
    const a = at(from.at), b = at(end); arrow(short(a, b, 16)[0], b, met ? 5 : 2.5, HARM, k, { y: 1.2, dash: met ? 0 : 9 })
    if (met === 'me') { on.poly(sc.poly(end, 0.94), HARM, 0.25, sc.UP); on.hatch(sc.poly(end, 0.94), HARM, 0.9, sc.UP + 0.2) }
    else if (met) { const d = Math.atan2(b[1] - a[1], b[0] - a[0]), r = sc.S * 0.42, c = [b[0] - Math.cos(d) * r, b[1] - Math.sin(d) * r]; low.line([[c[0] - Math.sin(d) * r, c[1] + Math.cos(d) * r], [c[0] + Math.sin(d) * r, c[1] - Math.cos(d) * r]], 6, PALE, 1, { y: 1.3 }) } // it stands in the way
  }

  // hers: what hits it, whether it is gone, the fuel that is left
  for (const q of ships) if (q.cell) {
    const gone = q.ends === 'lost' || q.ends === 'fuel', seen = looks(q.id), pips = q.fuel != null ? `<u class="${q.fuel < 2 ? 'low' : ''}">${'<s></s>'.repeat(Math.max(0, q.fuel))}</u>` : '', hurt = seen && q.hull < q.of && !gone ? `<b>hull ${q.hull} of ${q.of}</b>` /* "1 of 2" between the two bows, and nobody knew of what (a fresh player, 2026-12-23) */ : ''
    if (q.ends === 'crushed' || q.ends === 'cut') { const his = q.mine === false; low.poly(sc.poly(q.cell), his ? HERPANE : HISPANE, 0.6, 0.7); t.outline(low, [q.cell], his ? EDGE : HARM, 1, { w: 4.5, y: 1.2 }) } // it lies in the way of a great ship, hers or his
    const end = q.ends === 'fuel' && turn.gone.find((e) => e.id === q.id)?.at, wreck = end && turn.after.rubble?.some((c) => same(c, end)); if (wreck) { stones(sc, end); if (!same(end, q.cell)) low.line([at(q.cell), at(end)], 2, '#cfdeee', 0.7, { y: 1, dash: 6 }) }
    if (idle.has(q.id)) t.tag(at(q.cell), 0, '<s></s>', 'idling').dataset.at = q.cell; if (!seen) continue // the ring says that it lies there, End turn how many do
    const html = `${/^decoy/.test(q.card) ? `<b>${q.name}</b>` : '' /* a hollow ship was taken for a real one (a player, 2026-12-23) */}${q.ends === 'fuel' ? `<em>no fuel${wreck ? ': rubble' : ''}</em>` : ''}${q.ends === 'crushed' || q.ends === 'cut' ? `<em class="crush">${q.ends}</em>` : ''}${q.rests && !q.ends ? '<em class="rests">rests</em>' : ''}${hurt}${gone ? '' /* whoever is lost needs no fuel */ : pips}`; if (html) t.tag(at(q.cell), 0, html, `own${gone ? ' gone' : ''}${q.mine === false ? ' his' : ''}`)
  }

  // where each torpedo runs. What it takes this turn is a sign (signs.js); when it is there and what it takes then, where one points at it
  for (const q of v.small ?? []) if (q.run?.length) track(t, { ...q, open: !q.run.some((l) => l.meets) } /* nobody lies in its way as things stand */, hurts.get(q.id), !looks(q.id))
}
/** One torpedo's way, turn by turn, and whom it meets: { at, face, mine, run }. */
export function track(t, q, burn = 0, quiet = false) {
  const open = q.open /* whatever it is, it meets nobody: a thin way that goes out into the dark, and no point at its end (the lead, 2026-12-23, letter 41: "the way ends open and says so by its look") */
  const own = q.mine && t.seen.ships?.some((p) => p.mine !== false && q.run.some((l) => l.meets === p.id)) /* one of hers lies in its way: that end of it is a loss like one by his, and red (act 2 by hand, 2026-12-24: her Torpedo went green into her own Fighters) */
  const sc = t.scene, { low } = sc, at = (c) => sc.flat(c), color = q.mine && !own ? HERS : HARM; let from = q.at, met = null, face = q.face
  for (const leg of q.run) {
    const end = leg.cells.at(-1); if (!end) break
    const way = [at(from), ...(leg.turns ?? []).map((b) => at(b.at)), at(end)]; face = leg.turns?.at(-1).face ?? face // it bends where it turns
    if (burn && leg.in === 1) blaze(low, way); else if (open) low.line(way, q.held ? 3 : 1.6, color, (q.held ? [0.95, 0.7, 0.4] : [0.6, 0.34, 0.14])[leg.in - 1] ?? 0.14, { y: 0.9, dash: q.held ? 7 : 5 }); else low.line(way, leg.in === 1 ? (q.mine ? 4 : 1.8) : q.mine ? 2.6 : 1.6, color, 0.95 - 0.2 * (leg.in - 1), { y: 0.9, dash: leg.in === 1 ? 0 : 8 }); from = end
    if (leg.meets) { met = leg; break }
    if (open) continue; const a = sc.face(face), [x, z] = at(end), r = 9; low.line([[x - Math.sin(a) * r, z + Math.cos(a) * r], [x + Math.sin(a) * r, z - Math.cos(a) * r]], 3, color, 0.8, { y: 0.9 }) // as far as it comes in that turn
  }
  const last = met ?? q.run.at(-1), n = last.in; if (!burn && !open) low.tip(at(from), sc.face(face), 17, color, 1, 1)
  if (!met?.n || burn || quiet) return // two torpedoes take each other out: no number
  // A great ship: this turn its armor says what becomes of it, there; for a later one the armor on the side it comes to stands beside the number, so that one sees when it comes to nothing. (The lead, 2026-12-23: "what is swallowed without a trace".)
  const great = met.meets === 'me' ? t.seen.me : met.meets === 'him' ? t.seen.him : null, stops = great?.armor?.[sideFrom(great, face, sc.g.dirs)].armor
  t.tag(at(from), met.meets === 'me' ? sc.UP : 4, `${met.n}${stops ? `<s>${stops}</s>` : ''}${n > 1 ? `<i>in ${n}</i>` : ''}`, `runs${q.mine && !own ? '' : ' theirs'}`)
}
/** Which side of a great ship something comes to that goes this way, as she lies now. */
const sideFrom = ({ facing: [a, b] }, face, dirs) => { const [u, v] = dirs[face], ahead = -(u * a + v * b); return ahead > 0.5 ? 'bow' : ahead < -0.5 ? 'stern' : u * b - v * a > 0 ? 'starboard' : 'port' }
const taken = new Set()
