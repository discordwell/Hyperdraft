// Her Shadow on the table: what the shared table does not know, drawn over it. The rules say everything; nothing is worked out here.
import { mountTable } from '../board/table.js'
import { bodies, future as coming } from '../board/future.js'
import { refresher } from '../board/refresher.js'
import { captaining } from '../players/captain.mjs'
import { lessons } from './lessons.mjs'
import * as rules from './rules.mjs'
import { AGAIN, CAPTAINS, HARDER } from './captains.mjs'
import { CARDS } from './cards.mjs'
import { NOTES, WORDS } from './words.mjs'
import { deeds, ends as runsOut, fall, track } from '../board/plan.js'
import { amount, away, boxOf, dated, dims, GONE, goings, hollow, lostBy, short as missed, SHIELD, signs, span, steps, taken, when } from '../board/signs.js'
import { sight } from '../board/sight.js'
import { pens } from '../board/glass.js'
import { aims, BERTHS, lanes, later, volley } from '../board/guns.js'
import { drawn, icon, ICONS, saysOf, small } from '../board/icons.js'
import { heard as aloud, named as plussed } from '../board/named.js'
import { clawAt, holdsHer } from '../board/grapple.js'
import { DARK, EDGE, HARM, HERS, PALE, THEIRS } from '../board/tones.js'
import { overboard } from '../board/overboard.js'
import { loose } from '../board/loose.js'
import { says } from '../board/called.js'
import { raid } from '../board/raid.js'
import { still } from '../board/still.js'
import { balls } from '../board/ball.js'
import { loot } from '../board/thief.js'
import { seams, tore } from '../board/seams.js'
import { INK } from '../pieces/palette.js'
import { sheet } from '../board/letters.js'
import CSS from './page.css?inline'

sheet(CSS)
const root = document.getElementById('table'), { cards, kinds } = WORDS
const same = (a, b) => String(a) === String(b), short = (id) => (/[.]$/.test(cards[id].short ?? '') ? null : cards[id].short) ?? cards[id].name /* the name on a chip */, has = (cells, c) => cells.some((q) => same(q, c))
let foes = new Map() // who stood on the board when the turn ended
let was = null // what stood there when the turn ended, for as long as it plays: { me, then, bays }

/** Once ever on this device, and for the whole of that turn: what a player is told when it is first seen. Afterwards it stands behind "?" (legend). (The owner, 2026-12-23: a page is made for the tenth hour; until then each stood there once in a run.) */
const TIPS = 'broadside.shadow.tips', said = new Map(), stamp = (t) => { const live = t.road?.on && t.road.state; return `${live ? `run ${live.seed} ${live.at}` : `${t.choice.lineup} ${t.choice.seed}`} ${t.seen.turn}` }
const heard = (() => { try { return new Set(JSON.parse(localStorage.getItem(TIPS)) ?? []) } catch { return new Set() } })()
const may = (t, what) => !heard.has(what) || said.get(what) === stamp(t), once = (t, what) => { if (!may(t, what)) return false; if (!heard.has(what)) { heard.add(what); said.set(what, stamp(t)); try { localStorage.setItem(TIPS, JSON.stringify([...heard])) } catch { /* it is told again when the page is opened again */ } } return true }
/** The line over the hand: a flight whose way home closes, then what is told once, then what the rules note. */
let home = null; const homeward = (t) => (home?.state === t.state ? home : home = { state: t.state, all: rules.homeward(t.state) }).all
const names = (all) => [...new Set(all.map((q) => cards[q.card].name))].join(' and ')
function note(t) {
  const all = homeward(t), now = all.filter((q) => q.bays.length), near = all.filter((q) => q.nearer.length), late = all.filter((q) => !q.bays.length && !q.nearer.length), at = now.length ? ['home', now] : near.length ? ['nearer', near] : late.length ? ['stay', late] : null
  return at && once(t, at[0]) ? NOTES[at[0]].replace('{}', names(at[1])) : flown(t) ? NOTES.flown /* the lead's words, 2026-12-23 */ : lazy(t).length && once(t, 'idle') ? NOTES.idle /* the lead's words, 2026-12-23 */ : (t.seen.me.armor?.bow.off || t.seen.him?.armor.bow.off) && once(t, 'plate') ? NOTES.plate : t.seen.foes.some((q) => q.again) && once(t, 'whole') ? NOTES.whole : !t.guided && t.seen.hand.length && (t.seen.turn > 1 || t.seen.crew?.[0] === 0) && once(t, 'spent') ? t.seen.piles.note : t.seen.note && once(t, 'last') ? t.seen.note : ''
}
/** The first torpedo that will come through while a flight of hers could take it out. */
const flown = (t) => {
  const { me, hand, ships = [], small = [] } = t.seen, runs = (id) => small.some((q) => q.id === id && !q.ship), flight = (d) => /^fighters/.test(d.card ? hand.find((c) => c.uid === d.card)?.id : ships.find((p) => p.id === d.ship)?.card)
  return may(t, 'flown') && Object.values(me.armor ?? {}).some((q) => q.hull && q.by.some((b) => runs(b.id))) && comes(t).some((q) => q.hurts > 0 && runs(q.id) && q.by.some((d) => !d.lost && flight(d))) && once(t, 'flown')
}
/** What stands behind "?": the signs that can be on this board now, by where one sees them, each in a line; and what was told once. */
function legend(t) {
  const v = t.seen, him = v?.him, line = (id, says = ICONS[id].says, n = null, how = {}) => [icon(id, n, { ...how, on: true }), says], pen = pens(true), pic = (html, w = 64) => `<svg class="key" viewBox="0 0 ${w} 32" width="${w}" height="32" fill="none">${html}</svg>`, plate = (text, cls) => `<i class="tag ${cls}">${text}</i>`
  return [
    { title: 'On the board', rows: [
      [pic(pen.beam([4, 24], [50, 10], { w: 22, star: 16 })), 'Solid red strikes her, or something of hers, when you press End turn.'], [plate('−4', 'less harm'), 'What that takes off her hull there.'],
      [pic(pen.rim([[8, 6], [54, 6], [54, 26], [8, 26]])), 'A red rim: it can strike later, and not with this End turn.'], [plate(dated(1, him ? 'up to −5' : '−2'), 'next'), him ? 'What the next turn can take there: at most so much, or from what is on its way already to the most he can do.' : 'What the next turn takes there.'],
      [plate(dated(2, '−2'), 'next'), 'One turn later still.'], [pic(pen.link([4, 24], [58, 8])), 'Who would do that.'], [`<i class="way pale"></i>`, 'See-through: where it lies when the turn is over. Whoever stays has an outline round itself.'], ...(v?.comes?.length ? [[pic(`<path d="M5 16l7-8h26l18 8-18 8H12z" stroke="${THEIRS}" stroke-width="2.2" stroke-linejoin="round"/>`), 'Only an outline: it comes next turn, and lies there then.']] : []),
      [`<i class="way turns"></i>`, 'Where she lies next turn. A swing is done one turn later than you order it.'], [pic(pen.cross([32, 16], true, 9) ), 'Gone when the turn is over: red is hers, white is his. Hollow: gone next turn.'],
      [pic(pen.line([4, 16], [26, 16], HERS) + pen.bar([28, 16], [1, 0], 2, { r: 11 }), 84), `Stopped there. Needs 2: two more, and ${him ? 'it goes through' : 'it breaks'}. With a shield: armor stops it.`], ...(him ? [[plate(`${SHIELD}−1`, 'less spent mine'), 'The armor of a bow stops it, and wears: one plate of it is gone.'], [pic(`<path d="M8 26A26 26 0 0 1 40 8" stroke="${THEIRS}" stroke-width="4"/><path d="M52 7L38 3L41 15Z" fill="${THEIRS}"/><text x="56" y="22" font-size="20" fill="${THEIRS}">?</text>`, 70), MAY]] : []), ...(him ? [[plate('−2', 'less'), 'What the turn takes off his hull.'], [pic(pen.shield([32, 15], 2, 22)), 'Armor: taken off all that hits this side in one turn. Point at a great ship to see it.']] : []),
      [pic(pen.badge([32, 16], 26, 'held', '#fff8ea', '#c3cddd')), 'Held: this great ship does not go and does not swing.'], [pic(pen.badge([32, 16], 26, 'fuel', '#ffd84d', '#ffd84d', '#1c1604')), 'Out of fuel: lost with this turn unless it comes home.'], [`<i class="way idle"></i>`, 'It has nothing to do this turn.'],
      [`<i class="tag work adds">${icon('hull', 2, { on: true })}</i>`, 'At each of hers that can get to the one you point at: what it takes off him when it is sent. Beside it stands what else comes of it.'],
      [`<i class="tag then">${icon('hull', 2, { on: true })}</i>`, 'While one of hers is held over a space: what it can take off this one from there next turn.'],
      ...(him?.later?.in ? [line('part', 'A part of his, and in how many turns it works.', null, { turns: him.later.in, pic: port(him.later.parts[0]) })] : []),
      ...(him?.bays.some((c) => typeof c.shut === 'number') ? [line('sleeps', ICONS.sleeps.says, null, { turns: 3 })] : []), ...(him?.signs ?? []).map(({ id, n = null, turns = null }) => line(id, ICONS[id].says, n, { turns, his: true })), ...(him?.easy ? [line('sinkable')] : []), ...(v?.rubble.length ? [line('rock')] : []),
    ] },
    { title: 'On a bay of hers', rows: [['<b class="word">blocked</b>', ICONS.blocked.says], line('waits', 'As many small ships are out as can be. It goes by itself when there is room.'), line('early'), line('shut'), line('sealed'), ...(v?.me.bays.some((c) => c.empty || c.load) ? [line('load')] : [])] },
    { title: 'Fire and End turn', rows: [[`<b class="left">9<small>/12</small></b>`, `On End turn: her hull when this turn is over. ${t.root.classList.contains('phone') ? 'Rest a finger on it' : 'Rest on it, or hold Space'}, and the turn plays once and goes back.`], [plate(dated(1, him ? 'up to −5' : '−2'), 'next paper'), 'And what the next turn can take of it.'], line('stops', 'Something of hers can still stop it.'), ...(him && t.lasts ? [line('beaten', 'He leaves in so many turns, and as things stand he is beaten.', null, { turns: 3 }), line('leaves', 'He gets away in so many turns, and nobody has won.', null, { turns: 3 })] : him ? [] : [line('leaves', 'Whoever is left leaves in so many turns, and she has won.', null, { turns: 3 })])] },
    { title: 'At the edge', rows: [line('hull', 'Hull: what is left, of what a whole ship has. At 0 she is lost. A red room goes with this End turn, one with a red foot can go next turn.', '9/12'), line('turn', 'This turn, and the last one.', '3/12'), ['<span class="pips"><i class="on"></i><i class="on"></i><i></i></span>', 'Orders: what she can still do this turn. A card costs its dots, a swing one, Fire one.'], line('out', ICONS.out.says, '3/5'), line('draw', 'Cards still to draw. When none is left, the used ones are mixed in again.', 9), line('used', 'Cards that were played, or not kept at End turn.', 4)] },
    { title: 'Told once', rows: [NOTES.idle, NOTES.thrown, NOTES.whole, NOTES.flown, ...(him ? [NOTES.plate] : [])].map((l) => ['', l]) },
  ]
}
/** The bays a flight can come home to now and next turn no more, and the places from where it still can: while one looks at that flight. That its tank is empty stands beside it unasked (tanks). */
function ways(t) {
  const sc = t.scene, v = t.seen
  for (const q of homeward(t)) { const p = v.ships.find((c) => c.id === q.id), to = q.bays.map((b) => v.me.bays[b]).sort((a, b) => far({ at: p.cell }, a.at) - far({ at: p.cell }, b.at)); if (!p || ![t.focus, t.held, t.near].includes(q.id)) continue
    for (const c of to) t.outline(sc.high, c.cells, HERS, 1, { w: 3.2 * sc.unit, y: sc.UP + 0.45, wash: 0.16 }); for (const c of q.nearer) t.outline(sc.low, [c], HERS, 0.9, { w: 2.4 * sc.unit, y: 0.9, wash: 0.1 }) }
}

/** A place in cells from her middle: t ahead, o to starboard. */
/** From its last row of spaces to its first, counted ahead of its middle: half of a great ship is shorter (ends/halves.mjs). */
const rowsOf = (g) => g.long ?? [-3, 3]
const from = (me, t, o) => { const [a, b] = me.facing; return [me.at[0] + t * a - o * b, me.at[1] + t * b + o * a] }

const far = (me, [x, y]) => Math.abs(x - me.at[0]) + Math.abs(y - me.at[1])

// ---------------------------------------------------------------- her shadow and her wake: under everything else
/** The ground of the turn: her rubble, what drifts, and where a swing puts her, for a turn that is ordered or pointed at. */
function ahead(t, f) {
  const next = f.turns[0], me = f.seen.me, after = next.after.me
  const way = f.seen.drift, back = (c) => (way ? [c[0] - way[0], c[1] - way[1]] : c) // left of it where it lies now: what comes through this turn
  was = { rubble: [f.seen.rubble, next.after.rubble.map(back), way], me, then: after, bays: f.seen.me.bays, falls: (f.seen.falls ?? []).filter((c) => c.in === 1) }
  ice(t, was.rubble, me)
  // where she lies one turn later still: always told, hollow like all that is not of this turn. Straight on it is her bow alone, for the rest of that hull lies over the pale one. (What she does after this turn stood nowhere: 15 times "straight on, always a guess"; and a swung outline beside a pale ship ahead was two futures at once. 24 December 2026)
  if ((t.over === 'arm' || t.focus === 'arm' || f.seen.me.arms?.out) && after.arms) { const all = f.seen.me.arms?.round ?? after.arms.round; for (const c of all) t.scene.low.poly(t.scene.poly(c, 0.9), HERS, 0.13, 0.7); t.outline(t.scene.low, all, HERS, 0.8, { w: 2.4 * t.scene.unit, y: 0.9 }); const e = next.events.find((q) => q.t === 'arm'); if (e?.hits && all.length) { const at = [0, 1].map((i) => all.reduce((n, c) => n + c[i], 0) / all.length); t.tag(t.scene.flat(at), 4, `−${e.n}${e.hits > 1 ? ' each' : ''}`, 'dates') } } // what the arm comes over when it is told to sweep
  const then = next.over ? null : f.turns[1]?.after.me; if (!then || String(then.at) === String(after.at) && then.face === after.face) return
  const arm = next.after.me.arms; if (arm && then.face !== after.face) for (const c of arm.sweeps) t.scene.low.poly(t.scene.poly(c, 0.9), EDGE, 0.11, 0.8) // what her arm comes over as she swings then: a swing is ordered a turn before, and it is the arm that one orders it for
  if (then.face !== after.face) { hull(t, then, EDGE, 1); hull(t, then, EDGE, 0.4, 2.4, t.scene.high) /* and faintly over the bodies: most of it lay hidden under her and under the rubble */; turns(t, after, then.face, EDGE) } else nose(t, then, after, EDGE)
  // no word stands there: two newcomers foretold her place 38 times of 38 without it, and one took "next turn" for the fuel can beside it (25 December 2026)
}
/** Her bow alone, as an outline, from the bow of the pale body to where it will be. */
function nose(t, g, pale, tone) {
  const { low, flat, unit } = t.scene, gone = (g.at[0] - pale.at[0]) * g.facing[0] + (g.at[1] - pale.at[1]) * g.facing[1], [, fore] = rowsOf(g), form = FORM.slice(2, 6).map(([a, o]) => [a + fore - 3, o]), back = Math.max(-2, fore - 1.3 - gone + 0.15); const all = [[Math.min(back, form[0][0]), -1.3], ...form, [Math.min(back, form[0][0]), 1.3]].map(([a, o]) => flat(from(g, a, o)))
  low.line(all, 5.4 * unit, DARK, 0.4, { y: 0.9 }); low.line(all, 2.6 * unit, tone, 0.85, { y: 1 })
}
/** Rubble that moves, and the ice he pushes in: where it comes to lie with this turn and does not lie now. It is a pale body there like everybody (scene.pale); what her orders keep open has none. */
const stones = ({ seen, turns: [next] }) => { const lies = new Set(seen.rubble.map(String)); return [...(seen.drift ? next.after.rubble : []), ...(seen.him?.end?.id === 'shuts' ? next.events.filter((e) => e.t === 'plates').flatMap((e) => e.at) : [])].filter((c) => !lies.has(String(c))) }
/** Where a great ship lies when a swing is done, as the outline of its hull and hollow, for that is the turn after: a player reads a ship sooner than an area. Under all bodies. */
const FORM = [[-3.45, -0.95], [-3.2, -1.3], [1.7, -1.3], [3.5, -0.16], [3.5, 0.16], [1.7, 1.3], [-3.2, 1.3], [-3.45, 0.95]]
function hull(t, g, tone, k, w = 3.6, on = t.scene.low) { const { flat, unit } = t.scene, y = 0.9, form = FORM.map(([a, o]) => flat(from(g, a, o))), all = [...form, form[0], form[1]]; on.line(all, (w + 3) * unit, DARK, 0.4 * k, { y }); on.line(all, w * unit, tone, k, { y: y + 0.1 }) }
/** And how it comes there: a hollow arc from its bow. */
function turns(t, g, to, tone, k = 1) {
  const { low, flat, S, unit } = t.scene, [x, z] = flat(g.at), f = Math.atan2(g.facing[1], g.facing[0]), by = Math.sign(((to - g.face + 6) % 4) - 2) || 1, r = 3.7 * S, at = (n) => [x + Math.cos(f + by * n) * r, z + Math.sin(f + by * n) * r], pts = Array.from({ length: 25 }, (_, i) => at(0.3 + 0.95 * i / 24)), w = Math.max(5.4 / 1.26, 4 * unit)
  low.line(pts, w + 3 * unit, DARK, 0.4 * k, { y: 0.9 }); low.line(pts, w, tone, k, { y: 1 }); low.line(pts, w * 0.42, INK.space, k, { y: 1.1 }); const e = at(1.31), a = f + by * (1.31 + Math.PI / 2); low.tip(e, a, 26, tone, k, 1.2); low.tip([e[0] - Math.cos(a) * 1.4, e[1] - Math.sin(a) * 1.4], a, 14, INK.space, k, 1.3)
}
/** The mass of act 3 and the spaces from which it pulls: their rim, and nothing in them, for ships go there. */
function pulls(t, m) {
  const { low, flat, S } = t.scene, all = new Set([...m.pulls, ...m.cells].map(String))
  for (const c of m.pulls) { const [x, z] = flat(c); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (!all.has(String([c[0] + a, c[1] + b]))) low.line(a ? [[x + a * S / 2, z - S / 2], [x + a * S / 2, z + S / 2]] : [[x - S / 2, z + b * S / 2], [x + S / 2, z + b * S / 2]], 1.6 * t.scene.unit, INK.hersToo, 0.75, { y: 1 }) }
}
function ice(t, rubble, me) {
  t.scene.mass(t.seen.mass?.at ?? null); if (t.seen.mass) pulls(t, t.seen.mass)
  t.scene.heaps(...rubble, t.seen.wrecks) // blocks of ice and rock, on these cells and nowhere else: ../pieces/ridges.js
}
// ---------------------------------------------------------------- her bays, the foes, who comes
/** THE TABLE OF THE TURN (../board/sight.js) for this future, and the one of the state without the order that is pointed at. later: what he can do in the turn after, as far as it has been thought out (rules.looming, in quiet moments: `rests`); until it has, the old hollow plate stands there, pale. */
const seeing = new WeakMap(), taking = new WeakMap(), thirds = new WeakMap()
const losses = (state) => { if (!taking.has(state)) taking.set(state, rules.over(state) || !rules.losses ? [] : rules.losses(state)); return taking.get(state) }
/** The state for which he is thought out: what is told to her knows nothing of the swing he has sealed, and neither does this. */
const known = (t, f) => (t.peeked ? f.state : t.state)
/** Without a captain nobody has to be thought out, and one turn more is looked at: who strikes in it. */
const third = (f) => { if (f.seen.him || f.turns.length !== 2 || f.turns[1].over) return f; if (!thirds.has(f)) thirds.set(f, { ...f, turns: [...f.turns, ...coming(rules, f.turns[1].state, 1).turns] }); return thirds.get(f) }
/** WHAT HE CAN DO IN THE TURN AFTER IS COUNTED, and until it is there is no figure for it: "…" stands in its place, on End turn and on her. (A player by hand, 28 December 2026: right after a card was laid End turn said "next turn −2", and three seconds later "can break her". Whoever ended the turn on the first had lost the ship. The owner's oldest rule for every game: the preview equals the fight.)
 *  Most of it is counted at once, in less time than a picture takes; the rest in quiet moments (rests), and at the latest when End turn is pressed (settles). */
const tallies = new WeakMap(), counting = (t, f) => !!f?.turns.length && !!f.seen.him && !t.guided && !f.over && rules.loomed(known(t, f)) === undefined, countingOf = (state) => { if (!tallies.has(state)) tallies.set(state, rules.looming(state)); return tallies.get(state) }
/** There is no figure yet: it is being counted, or he has not ordered. In a lesson nothing is counted, and what is on its way is all there is. */
const open1 = (t, f) => counting(t, f) || !t.guided && !!f?.turns.length && !!f.seen.him && !f.over && !!known(t, f).waits
/** Goes on counting for so many milliseconds. Whether it is whole. */
function counted(state, ms) { for (const g = countingOf(state), end = performance.now() + ms; rules.loomed(state) === undefined;) { if (performance.now() >= end) return false; g.next() } return true }
function look1(t, f, state) {
  if (counting(t, f) && !tallies.has(state)) counted(state, t.peeked ? 6 : 30)
  const later = f.seen.him ? rules.loomed(state) ?? null : null, had = seeing.get(f); if (had && had.later === later) return had.q
  const q = sight(third(f), later, losses(f.state)), claw = f.seen.him && clawAt(f.seen); if (claw && !q.heat.has(claw.id) && (q.blows.some((b) => b.how === 'ram' && b.hurts) || q.next.some((m) => m.by.includes('ram')))) q.heat.set(claw.id, 'later') // it lets him ram her
  seeing.set(f, { later, q }); return q
}
/** { q: what is drawn, was: the same without what is pointed at, old: the hollow plate is that of before } */
function sees(t, f) {
  const q = look1(t, f, known(t, f)); if (!t.peeked || !t.future?.turns.length) return { q, was: null, old: false }
  return { q, was: q.sure ? look1(t, t.future, t.state) : null, old: false }
}

/** What lies on the glass goes, softly, and the pale bodies with it. */
const wipes = (t) => { t.scene.pale([]); t.scene.heat(new Map()); t.glass.show(null); shown = new Set() }
let aimed = { turn: 0, ids: [], past: [] } // which of hers were to hit him as the page last had it, and which of those will not any more, since he has turned
/** A number that foretold a hit does not go without a word. ("In 2 turns −6" was gone a turn later, and "next turn −6" never came: a player by hand, 28 December 2026.) */
function turnsAway(turn, flies) { const ids = flies.filter((q) => q.mine && q.great && q.met && !q.held).map((q) => q.id); aimed = turn === aimed.turn + 1 ? { turn, ids, past: aimed.ids.filter((id) => !ids.includes(id)) } : turn === aimed.turn ? { ...aimed, ids } : { turn, ids, past: [] } }
let shown = new Set() // the plates that stand already: only a new one comes in softly
function marks(t, future) {
  const sc = t.scene, v = t.seen, struck = (t.stage ?? 'rest') === 'rest' ? raid(t, rules) : null // what Hit and Run does as it is laid: before anything else, for that card may end the match
  if (v.turn === 1 && v.waits) { was = null; wipes(t); sc.mass(v.mass?.at ?? null); return sc.heaps(v.rubble, v.rubble, v.drift, v.wrecks) } // a new fight, and he thinks: its own ground is there at once, and nothing of the last one
  if (t.fell) was = null // the blow that ends it has fallen
  if (!future?.turns.length) { if (was && t.busy) { ice(t, was.rubble, was.me); for (const c of was.falls) strip(t, c, 1) } wipes(t); if (t.begins || !t.busy) for (const id of ['me', 'him']) sc.aims(id, []) /* hers begins, or it is over: they lie down again. While a turn plays they stay as they are */; if (t.begins) fires(t, v) /* its button is as high as it will be from the first */; if (struck?.plates.length) { for (const p of struck.plates) plate(t, p); t.glass.show(struck.glass) } return }
  if (!t.over) foes = new Map(v.foes.map((q) => [q.id, { ...q, size: q.size ?? q.hull }]))
  const now = future.seen, turn = future.turns[0], stage = t.stage ?? 'rest', { q, was: before, old } = sees(t, future), dim = dims(q, t.held ? null : t.focus), glass = [], plates = [], lay = (d) => { glass.push(d.glass); plates.push(...d.plates) }
  const strikes = [...volley(turn, 'him')], hers = volley(turn, 'me'), over = stage !== 'rested'
  if (over) ahead(t, future); else ice(t, was.rubble, now.me); if (now.him?.end?.id === 'onecable') cable(t, now, turn)
  sc.pale(over ? [...q.pale.map((p) => ({ ...p, can: q.heat.get(p.id) === 'later' && !p.dead, guns: p.id === 'him' ? later(strikes, now.him, 'him') : null })), ...stayers(future, q), ...comers(future, q)] : [], over ? stones(future) : []); const round = new Set(q.blows.filter((b) => b.how === 'gun' && b.turned).map((b) => b.by)) /* they fire from the pale body, and on the one that lies there now they are at rest */; sc.heat(over ? new Map([...q.heat].filter(([k]) => !round.has(k))) : new Map([...q.heat].filter(([, w]) => w === 'later')))
  if (over) { goings(t, q, { seen: now, dim }); fall(t, future) }
  if (over && stage !== 'plays') for (const id of q.leaves) { const b = bodies(now).find((o) => o.id === id); if (b) plates.push({ key: `leaves ${id}`, at: away(b), h: 0, html: 'leaves', cls: 'dates gone', dim: dim(id) }) }
  if (struck) lay(struck)
  plates.push(...(stage === 'plays' ? [] : steps(t, q, { after: turn.after, dim, played: stage === 'rested' }))); lay(signs(t, q, { dim, seen: now, after: turn.after, was: before, stage, old, counts: open1(t, future), hush: !!t.held && !!t.over && v.ships.some((q) => q.id === t.held) }))
  if (stage === 'rest') {
    glass.push(...deeds(t, future, q, dim).map((d) => (pen) => [{ ...d, html: d.html(pen), layer: 1 }])); const flies = runs(t, now, q, dim); lay(runsOut(t, flies, dim)); if (!t.over && !t.held) turnsAway(v.turn, flies); const past = v.him ? aimed.past.filter((id) => !flies.find((o) => o.id === id)?.met && !turn.events.some((e) => e.t === 'hit' && e.by === id && e.to === 'him') /* it hits him now (a player by hand, 28 December 2026) */).map((id) => bodies(v).find((o) => o.id === id)).filter(Boolean).sort((a, b) => Math.hypot(...a.at.map((n, i) => n - v.him.at[i])) - Math.hypot(...b.at.map((n, i) => n - v.him.at[i]))) : []; const seals = now.him?.orders?.find((o) => o.seals)?.seals /* the shields at his sides said 6 where 3 had stood, and nothing said why (a player by hand, 28 December 2026) */; if (seals && !t.held && !t.over) plates.push({ key: 'seals', at: from(now.him, 0.9, 0), h: 4, html: `${cards.seal.name}: +${seals} armor`, cls: 'dates his', dim: dim('him') }); if (past.length) plates.push({ key: 'past', at: past[0].at, h: 4, html: past.length > 1 ? `${past.length} of these miss him now` : 'misses him now', cls: 'dates', dim: dim(past[0].id) }); /* said once, at the nearest to him */ glass.push((pen) => [...holds(t, future, q, pen), ...tanks(t, now, q, pen), ...barring(t, now, pen), ...shields(t, now, pen)])
    const own = senders(t, turn); stopping(t, own); could(t); weighs(t, own, now, turn); thence(t)
    const lost = new Set(q.now.flatMap((m) => (m.lost.length ? [m.part] : []))), first = early(t); for (const c of [...now.me.bays, now.me.tube]) bay(t, now.me, leaving(c, turn), lost.has(c.bay), HERS, first)
    if (now.him && t.focus === 'him') captain(t, now.him, turn, q); tries(t, now, turn); rounds(t, now, hers, strikes)
    says(t, now); still(t, rules, now); const no = now.me.orders?.find((o) => o.stopped && o.in === 1); if (no) t.tag(sc.flat(now.me.at), sc.UP, icon('swing', null, { says: `${no.text[0].toUpperCase()}${no.text.slice(1)}.` }), `halted${t.state.helm?.by < 0 ? ' port' : ''}`) /* the swing that was ordered does not come: a player waited for it in vain (2026-12-25) */; if (now.ships?.some((q) => q.gun)) loose(t, now, firing(t)); if (now.me.tube.holds === 'ball') balls(t, future); overboard(t, now.me, bodies(now), HERS); overboard(t, now.him, bodies(now), THEIRS, true); seams(t, now, [HERS, THEIRS])
    const nothing = idles(t, now); for (const p of now.ships ?? []) if (nothing.has(p.id) && !q.dry.includes(p.id) /* its tank says it */) t.tag(sc.flat(p.cell), 0, '<s></s>', 'idling').dataset.at = p.cell
    for (const side of ['port', 'starboard']) if (now.me.full?.[side] && (t.focus === 'me' || now.me.bays.some((c) => c.side === side && `bay:${c.bay}` === t.focus))) t.tag(sc.flat(from(now.me, -4.3, side === 'port' ? -1.5 : 1.5)), 0, '+1 each', 'fullside')
    if (now.him) { const all = !t.over && !t.held && (t.flank || now.him.easy) && !turn.over ? sums(t) : null; if (all) { if (t.flank) asked1(t, now.him, t.flank, all[t.flank], q.his.find((m) => m.part === t.flank)?.all ?? 0); sinkable(t, now.him, all) } }
    for (const p of now.foes) foe(t, p, turn); plates.push(...due(t, v, future)); falls(t, v, future, q, dim)
  } else if (over) falls(t, v, future, q, dim)
  fires(t, v); ways(t); for (const p of plates) plate(t, p); shown = new Set(plates.map((p) => p.key)); t.glass.show((pen) => glass.flatMap((make) => make(pen)), !!t.moves)
}
/** One number, on the part it belongs to. */
function plate(t, p) {
  const e = t.tag(t.scene.flat(p.at), p.h, p.html, p.cls); e.dataset.key = p.key; for (const [k, v] of [['of', p.of], ['at', p.place], ['n', p.n], ['all', p.all]]) if (v !== undefined) e.dataset[k] = v
  if (p.dim !== undefined && p.dim < 1) e.style.opacity = p.dim; if (p.off) aside(t, e, p.of)
  if (!shown.has(p.key) && !matchMedia('(prefers-reduced-motion: reduce)').matches) { e.animate([{ opacity: 0 }, {}], 120); if (p.pulse) e.animate([{ scale: 1 }, { scale: 1.22 }, { scale: 1 }], { duration: 420, delay: 120, easing: 'ease-out' }) }
}
/** The number of a small ship stands over it, and not on it; where somebody lies there, under it or beside it, on the side that is free. (Act 1 by hand, 2026-12-23: the "−1" of a Corvette stood past his Fighters at her bow, and End turn cost no hull.) */
function aside(t, e, id) {
  const all = bodies(t.seen), own = all.find((b) => b.id === id), { flat, px, S } = t.scene, b = t.scene.framed(id); if (!own || !b) return; const at = flat(own.at), [u, v] = px(at, 0), free = [[0, -1], [0, 1], [1, 0], [-1, 0]].map(([a, o]) => { const [x, y] = px([at[0] + a * S, at[1] + o * S], 0); return { x: x - u, y: y - v, taken: all.some((q) => q.id !== id && q.cells.some((c) => c[0] === own.at[0] + a && c[1] === own.at[1] + o)) } }).find((q) => !q.taken) ?? { x: 0, y: -1 }
  const r = e.getBoundingClientRect(); if (Math.abs(free.y) > Math.abs(free.x)) e.style.marginTop = `${Math.round(Math.sign(free.y) * ((b.bottom - b.top) / 2 + r.height / 2 - 2))}px`; else e.style.marginLeft = `${Math.round(Math.sign(free.x) * ((b.right - b.left) / 2 + r.width / 2 + 2))}px`
}
/** The ways of the torpedoes that are out, and of those that leave a bay or a tube with this End turn, from where they lie when it is over. */
function runs(t, now, q, dim) {
  const pale = new Map(q.pale.map((p) => [p.id, p])), out = []
  for (const p of now.small ?? []) if (p.run?.length > 1 && !p.run[0].meets) { const lies = pale.get(p.id) ?? p; out.push(track(t, { id: p.id, at: lies.at, face: lies.face, mine: p.mine, run: p.run.slice(1).map((l) => ({ ...l })) }, dim(p.id))) }
  for (const [g, mine] of [[now.me, true], [now.him, false]]) if (g) for (const c of [...g.bays, g.tube]) if (c?.runs) out.push(...courses(t, g, c, mine, false, dim))
  return out
}
/** Who does not go this turn has the clamp: she, or he. A Grapple holds, a ram, his hull, or the dark mass. */
const heldBy = (f, id) => { const turn = f.turns[0], s = id === 'me' ? f.state : f.state.him, g = f.seen[id], g2 = turn.after[id]; if (!g || !g2 || String(g.at) !== String(g2.at) || g.face !== g2.face) return null; return rules.gripped(s) ? 'grip' : s.still === 1 && !s.dash ? 'ram' : turn.events.find((e) => e.t === 'held' && e.id === id)?.by ?? null }
function holds(t, f, q, pen) {
  const { px, flat, UP } = t.scene; return ['me', 'him'].flatMap((id) => { if (!heldBy(f, id)) return []; const g = f.seen[id]; const [x, y] = px(flat(from(g, -1.4, 0)), UP + 1), s = pen.W(44, 25); return [{ key: `clamp ${id}`, html: pen.badge([x, y], s, 'held', '#fff8ea', '#c3cddd') + pen.word([x, y + s / 2 + pen.W(16, 11)], 'held', '#fff8ea') /* "what the two signs are": a player by hand on a phone, 28 December 2026 */, layer: 2 }] }).concat((f.seen.foes ?? []).filter((q) => q.held && !q.great).flatMap((q) => { const b = t.scene.framed(q.id), s = pen.W(26, 17); return b ? [{ key: `clamp ${q.id}`, html: pen.badge([b.right + s * 0.45, b.bottom + s * 0.2], s, 'held', '#fff8ea', '#c3cddd'), layer: 2 }] : [] }))
}
/** A flight whose tank is empty and that is lost with this turn, unless it comes home: a yellow tank beside it. */
const tanks = (t, now, q, pen) => q.dry.flatMap((id) => { const b = t.scene.framed(id); if (!b) return []; const s = pen.W(34, 20); return [{ key: `dry ${id}`, html: pen.badge([b.left - s * 0.62, (b.top + b.bottom) / 2], s, 'fuel', '#ffd84d', '#ffd84d', '#1c1604'), layer: 2 }] })
/** Her own ship before her loaded gun, once Fire is ordered, or while Fire, that gun or he is pointed at: the line of the gun ends at it. (A player who won act 1, 2026-12-23: they won by moving it by accident.) */
function barring(t, now, pen) {
  const { px, flat } = t.scene, out = []; for (const [b, by] of barred(t)) if (now.me.fires || atFire(t) || t.focus === 'him' || t.focus === `bay:${b}`) for (const id of by) { const p = now.ships.find((p) => p.id === id); if (!p) continue; const a = px(flat(from(now.me, BERTHS[b % 3], b < 3 ? -1.9 : 1.9)), 8), e = px(flat(p.cell), 4), d = [e[0] - a[0], e[1] - a[1]], k = 0.62; const at = [a[0] + d[0] * k, a[1] + d[1] * k]; out.push({ key: `barred ${b} ${id}`, html: pen.line(a, at, HERS) + pen.bar(at, d), layer: 1 }) }
  return out
}
/** The armor of a great ship that is pointed at: a shield with its number at each of its sides; and his, smaller and on his hull, while a card or a ship is in the hand, for then one asks where it would come through. ("That he had none", four times: 24 December 2026) */
function shields(t, now, pen) {
  if (t.held && now.him?.armor) { const { px, flat, UP } = t.scene, [, fore] = rowsOf(now.him); return Object.entries({ port: [-0.5, -0.95], starboard: [-0.5, 0.95], bow: [fore - 0.1, 0] }).filter(([side]) => now.him.armor[side].armor > 0).map(([side, [u, o]]) => ({ key: `shield ${side}`, html: pen.shield(px(flat(from(now.him, u, o)), UP), now.him.armor[side].armor, pen.W(25, 17)), layer: 2 })) }
  const g = t.focus === 'me' ? now.me : t.focus === 'him' || t.shields === 'him' ? now.him : null; if (!g?.armor || t.held) return []; const { px, flat, UP } = t.scene, [aft, fore] = rowsOf(g), at = { port: [-1.4, -1.95], starboard: [-1.4, 1.95], /* between the bays: what lies in them has its name beside it */ bow: [fore + 1.1, 0], stern: [aft - 1.1, 0] }
  return Object.entries(at).filter(([side]) => side !== t.flank).map(([side, [u, o]]) => ({ key: `shield ${side}`, html: pen.shield(px(flat(from(g, u, o)), UP * 0.5), g.armor[side].armor), layer: 2 }))
}
/** No two labels over each other: each stands on the first side of its foe where nothing else does. Whoever fires now chooses first. */
const SIDES = ['up', 'down', 'east', 'west']
function apart(t) {
  for (const e of t.root.querySelectorAll('.tag:not(.fly)')) e.style.left = e.style.top = ''
  const box = (e) => e.getBoundingClientRect(), over = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
  const mid = t.scene.px(t.scene.flat(t.seen.me.at), t.scene.UP)[1], still = [], up = (b) => (b.top + b.bottom) / 2 < mid
  for (const e of t.root.querySelectorAll('.tag.chip')) { e.style.translate = ''; const b = box(e), q = still.find((c) => over(b, c) && Math.min(b.right, c.right) - Math.max(b.left, c.left) > 8); if (q) e.style.translate = `0 ${(up(b) ? q.top - b.bottom - 2 : q.bottom - b.top + 2).toFixed(0)}px`; still.push(box(e)) } // two long ones on neighboring bays stand one under the other; two that only touch stay in their row
  for (const e of t.root.querySelectorAll('.tag.idling')) { const q = t.scene.poly(e.dataset.at.split(',').map(Number)).map((p) => t.scene.px(p, 0)), [w, h] = [0, 1].map((i) => (Math.max(...q.map((p) => p[i])) - Math.min(...q.map((p) => p[i]))) * 1.24), s = e.firstChild; s.style.cssText = `width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;margin:${(-h / 2).toFixed(0)}px 0 0 ${(-w / 2).toFixed(0)}px;animation-delay:${-Math.round(performance.now() % 1900)}ms` } // it breathes on where it was, however often the board is drawn anew
  { const walls = [...t.root.querySelectorAll('.crew,.tb-left section,.tb-right button,.tb-hand .card')].map(box).filter((b) => b.width); for (const e of t.root.querySelectorAll('.tag.may')) e.style.visibility = walls.some((b) => over(box(e), b) > 0) ? 'hidden' : '' } // its arrow says it too, and half a question mark under the box of her orders said nothing (pages.check, 28 December 2026)
  for (const e of t.root.querySelectorAll('.tag.fullside')) { e.style.translate = ''; const b = box(e), q = still.find((c) => over(b, c)); if (q) e.style.translate = `${(q.left - b.right - 4).toFixed(0)}px 0` } // beside the bays, not on them
  // what is written at a small ship or a torpedo stands outward of the bays, and nothing of it over anything else
  for (const e of [...t.root.querySelectorAll('.tag:is(.own,.work)')]) { e.style.marginTop = ''; if (e.classList.contains('own')) { e.classList.remove('up'); e.classList.toggle('up', up(box(e))) } const b = box(e), out = up(b); let by = 0; for (let k = 0; k < 6; k++) { const q = still.find((c) => over({ left: b.left, right: b.right, top: b.top + by, bottom: b.bottom + by }, c) > 6); if (!q) break; by = out ? q.top - b.bottom - 1 : q.bottom - b.top + 1 } if (by) e.style.marginTop = `${by.toFixed(0)}px`; still.push(box(e)) }
  const rims = []; for (const e of t.root.querySelectorAll('.tag.needs[data-rim]')) { e.classList.remove(...SIDES, 'tight', 'low'); e.style.marginTop = e.style.marginLeft = ''; const aside = innerWidth - 6 - box(e).right; if (aside < 0) e.style.marginLeft = `${aside.toFixed(0)}px`; const b = box(e), way = b.top < innerHeight / 2 ? 1 : -1; let by = 0; for (let k = 0; k < 6; k++) { const q = rims.find((c) => over({ left: b.left, right: b.right, top: b.top + by, bottom: b.bottom + by }, c)); if (!q) break; by = way > 0 ? q.bottom - b.top + 2 : q.top - b.bottom - 2 } if (by) e.style.marginTop = `${by.toFixed(0)}px`; rims.push(box(e)) } // who lies outside the picture: one name under the other
  const all = [...t.root.querySelectorAll('.tag.needs:not([data-rim],.quiet)')], taken = [...t.root.querySelectorAll('.tag:is(.less,.next,.chip,.line,.own,.work,.fullside,.needs[data-rim]), .tb-first:not(:empty)')].map(box), bar = [...t.root.querySelectorAll('.tb-top > *, .tb-left > *, .tb-right > *, .tb-hand .card, .tb-hand .card .thing, .tb-info:not([hidden])')].map(box)
  const ships = t.seen.foes.map((q) => { const [x, y] = t.scene.px(t.scene.flat(q.at), 4), r = q.cells.length > 1 ? 20 : 12; return { left: x - r, right: x + r, top: y - r, bottom: y + r } })
  for (const e of all) {
    const was = SIDES.find((c) => e.classList.contains(c)), at = was ? [was, ...SIDES.filter((c) => c !== was)] : [null, 'down', 'east', 'west'], h = e.offsetHeight + 3; let best = null
    const put = ([side, by, aside]) => { e.classList.remove(...SIDES, 'tight', 'low'); if (side) e.classList.add(side); e.style.marginTop = by ? `${by}px` : ''; e.style.marginLeft = aside ? `${aside}px` : '' }
    for (const spot of [...at.map((c) => [c, 0]), ...at.flatMap((c) => (c === 'down' ? [[c, h]] : c === 'east' || c === 'west' ? [[c, -h], [c, h]] : [[c, -h], [c, -h, 36], [c, -h, -36], [c, -2 * h]]))]) {
      put(spot); const b = box(e), bad = [...taken, ...ships].reduce((n, q) => n + over(b, q), 0) + bar.reduce((n, q) => n + over(b, q) * 5, 0) + (b.left < 4 || b.right > innerWidth - 4 || b.top < 4 ? 5000 : 0) + 5 * (Math.abs(spot[1]) + Math.abs(spot[2] ?? 0)) // a name that touches a ship's corner is better than one far off
      if (!best || bad < best.bad - 20) best = { spot, bad, b }; if (bad < 20) break
    }
    put(best.spot); taken.push(best.b)
  }
  clear(t); const { px, flat, UP } = t.scene, him = t.seen.him
  for (const e of all) { const q = t.seen.foes.find((f) => f.id === e.dataset.of); leads(e, box(e), q && px(flat(q.at), 4)) }
  const lies = hangs(t)?.match(/c(-?\d+),(-?\d+)$/); for (const e of t.root.querySelectorAll('.tag:is(.adds,.then,.does.signs)')) { if (lies && e.matches('.does')) Object.assign(e, { cells: [lies.slice(1).map(Number)], h: 0 }); if (!e.cells) continue; const b = box(e), [u, v] = [0, 1].map((i) => e.cells.flatMap((c) => t.scene.poly(c).map((q) => px(q, e.h)[i]))), to = (l, n) => Math.max(Math.min(...l), Math.min(Math.max(...l), n)); leads(e, b, [to(u, (b.left + b.right) / 2), to(v, (b.top + b.bottom) / 2)], e.matches('.does') ? undefined : 0) }
  if (him) for (const e of t.root.querySelectorAll('.tag.line')) { const c = e.dataset.of === 'bow' ? him.tube : him.bays[e.dataset.of]; leads(e, box(e), c && px(flat(c.at), UP), 0) }
}
/** Last of all: no words lie on other words, under a panel or outside the picture. Who comes later in this order gives way, by as little as it takes. (Letters 8 and 14, 2026-12-23: "labels of two things must not lie on each other"; "Chaser" stood half beyond the left edge.) */
const FIRST = ['less', 'next', 'chip', 'able', 'then', 'needs', 'work', 'own', 'line', 'armor', 'fullside'], rank = (e) => { if (e.matches('.spent')) return 1.7 /* after what is hollow */; const i = FIRST.findIndex((c) => e.classList.contains(c)); return i < 0 ? 99 : i || (/^(me|him)$/.test(e.dataset.of) ? 0 : 0.5) }, firm = (e) => e.matches('.less:not(.small,.spent)') // the number of a part of a great ship stands on that part and gives way to nothing; that of a small ship stands over it, and what is hollow gives way first
let stood = null // where each button on the board stood while nobody pointed at it: { state, at: key -> [x, y] }
/** Where the mouse is, and where it was when it came upon the one it points at. */
let mouse = null, came = null; addEventListener('pointermove', (e) => { mouse = e.pointerType === 'touch' ? null : [e.clientX, e.clientY] }, true)
function clear(t) {
  const phone = t.root.classList.contains('phone'), room = { left: 4, top: 4, right: innerWidth - 4, bottom: innerHeight - 4 }, plain = (b) => ({ left: b.left, right: b.right, top: b.top, bottom: b.bottom })
  const whole = (e) => [e, ...e.querySelectorAll('b,i,em,span,u,q')].map((q) => q.getBoundingClientRect()).filter((b) => b.width > 1 && b.height > 1).map(plain).reduce((a, b) => ({ left: Math.min(a.left, b.left), right: Math.max(a.right, b.right), top: Math.min(a.top, b.top), bottom: Math.max(a.bottom, b.bottom) }), { left: 1e9, right: -1e9, top: 1e9, bottom: -1e9 })
  const stand = [...t.root.querySelectorAll('.tb-top > *, .half.first q, .tb-left > section > *, .tb-right > *, .tb-hand .card, .tb-hand .card .thing /* what stands on a lift stands higher than the lift */, .tb-hand .piles, .tb-info:not([hidden]), .tb-first:not(:empty), .tb-guide')].map((e) => plain(e.getBoundingClientRect())).filter((b) => b.right > b.left)
  const { px, poly, UP } = t.scene, hulls = [t.seen.me, t.seen.him].filter(Boolean).map((g) => { const pts = g.cells.flatMap((c) => poly(c).flatMap((q) => [px(q, 0), px(q, UP)])), [u, v] = [0, 1].map((i) => pts.map((p) => p[i])); return { left: Math.min(...u), right: Math.max(...u), top: Math.min(...v), bottom: Math.max(...v) } }) // what he does stands on neither of them
  const all = [...t.root.querySelectorAll('.tag:not(.fly)')].filter((e) => e.style.visibility !== 'hidden' && !e.matches('.quiet:not([data-rim])') && (e.textContent.trim() || e.querySelector('.ic') /* a sign without a number is one as well: "way blocked" lay on her Fighters, that blocked it (act 2 by hand, 2026-12-23) */)).sort((a, b) => rank(a) - rank(b)), boxes = all.map(whole), moves = []
  /** The nearest free place for this box, not farther off than `far`: { x, y, bad: how much of it still lies on something }. */
  const seek = (r, far, more = [], only = null, cost = (x, y) => Math.hypot(x, y)) => { const there = only ?? (more.length ? [...stand, ...more] : stand)
    const wide = r.right - r.left, high = r.bottom - r.top, rail = 3, inside = ([x, y]) => [Math.max(room.left - r.left, Math.min(room.right - r.right, x)), Math.max(room.top - r.top, Math.min(room.bottom - r.bottom, y))]
    let [x, y] = inside([0, 0]), open = [], best = null; const been = new Set()
    for (let n = 0; n < 160; n++) {
      const on = there.filter((q) => Math.min(q.right, r.right + x) - Math.max(q.left, r.left + x) > rail && Math.min(q.bottom, r.bottom + y) - Math.max(q.top, r.top + y) > rail), bad = on.reduce((k, q) => k + (Math.min(q.right, r.right + x) - Math.max(q.left, r.left + x)) * (Math.min(q.bottom, r.bottom + y) - Math.max(q.top, r.top + y)), 0) / (wide * high)
      if (!best || bad < best.bad - 0.05) best = { bad, x, y }; if (!on.length) break; const q = on[0]
      for (const to of [[x, q.top - r.bottom - 1], [x, q.bottom - r.top + 1], [q.left - r.right - 1, y], [q.right - r.left + 1, y]].map(inside)) { const k = to.map(Math.round).join(); if (!been.has(k) && Math.hypot(...to) < far) { been.add(k); open.push(to) } }
      if (!open.length) break; open.sort((a, b) => cost(...a) - cost(...b)); [x, y] = open.shift()
    } return best
  }
  const small = bodies(t.seen).filter((q) => q.id !== 'me' && q.id !== 'him').map((q) => t.scene.framed(q.id)).filter(Boolean).concat([...t.glass.svg.querySelectorAll('[data-key^=gone],[data-key^=clamp],[data-key^=dry],[data-key^=blow] text,[data-key^=end] text')].map((e) => plain(e.getBoundingClientRect()))) // and no number and no button on a ship or on a cross (the lead, 2026-12-23, letter 42: "no sign covers a ship"), nor on the "4 short" beside a bar (25 December 2026: on a phone a ×2 left "4 sho" of it)
  if (t.focus !== came?.id) came = t.focus && mouse ? { id: t.focus, at: mouse } : null
  if (came && !t.over) { const [x, y] = came.at; small.push({ left: x - 12, right: x + 12, top: y - 22, bottom: y + 12 }) } // nothing comes up under the pointer: the ×2 of the Drones that were pointed at lay there, and the press that should take them up was an order (24 December 2026)
  // The button that is pointed at stays under the pointer, and all else gives way to it. (A stranger, 2026-12-23: the ×2 "slid from under my pointer, the press did nothing, I ended the turn: no win". What it showed took its place.)
  const button = (e) => e.querySelector('button[data-key]'), shut = [...t.glass.svg.querySelectorAll('[data-key^=shield]')].map((e) => plain(e.getBoundingClientRect())), mid = (e) => { const b = button(e).getBoundingClientRect(); return [(b.left + b.right) / 2, (b.top + b.bottom) / 2] }, on = all.findIndex((e) => button(e)?.dataset.key === t.over), at = on >= 0 && stood?.state === t.state && stood.at.get(t.over)
  if (at) { const [e] = all.splice(on, 1), [r] = boxes.splice(on, 1), [x, y] = mid(e).map((v, i) => at[i] - v); moves.push([e, x, y]); stand.push({ left: r.left + x, right: r.right + x, top: r.top + y, bottom: r.bottom + y }) }
  const me = t.seen.me, along = me.at && me.facing ? ((a, b) => { const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1; return [x / d, y / d] })(px(t.scene.flat(me.at)), px(t.scene.flat([me.at[0] + me.facing[0], me.at[1] + me.facing[1]]))) : [1, 0], hers = (x, y) => Math.hypot((x * along[0] + y * along[1]) * 0.6, (y * along[0] - x * along[1]) * 1.6) // a hollow number on her gives way along her, and does not come to stand at her other side
  const numbers = [...t.glass.svg.querySelectorAll('[data-key^=blow] text,[data-key^=end] text')].map((e) => plain(e.getBoundingClientRect())).filter((b) => b.right > b.left) /* and "needs 2" beside a bar is read as well (a player by hand, 28 December 2026: "only 'hort' can be read") */ // the solid ones give way to nothing but each other: two bays that lie across from one another were both hit, and one number stood on the other
  boxes.forEach((r, i) => {
    if (r.right < r.left) return; const solid = firm(all[i]), best = solid ? seek(r, phone ? 60 : 90, [], numbers) : seek(r, all[i].matches('.next') ? 130 : phone ? 110 : 170, all[i].classList.contains('line') ? [...hulls, ...shut] : all[i].matches('.less,.next,.work,.able,.then,.stuck') ? small : [], null, all[i].matches('.next') ? hers : undefined)
    if (best.x || best.y) moves.push([all[i], best.x, best.y]); const at = { left: r.left + best.x, right: r.right + best.x, top: r.top + best.y, bottom: r.bottom + best.y }; stand.push(at); if (solid) numbers.push(at)
  })
  for (const [e, x, y] of moves) { e.style.left = `${x.toFixed(0)}px`; e.style.top = `${y.toFixed(0)}px` }
  if (on < 0) stood = { state: t.state, at: new Map(all.filter(button).map((e) => [button(e).dataset.key, mid(e)])) }
}
/** A label that stands off from what it is told of, at `to` on the glass, is tied to it by a thin line. */
function leads(e, b, to, far = 26) {
  const i = e.querySelector('s.lead') ?? e.appendChild(Object.assign(document.createElement('s'), { className: 'lead' })), plate = e.matches('.line,.adds,.then,.does'), n = plate ? b : [...e.querySelectorAll('b,span')].map((c) => c.getBoundingClientRect()).find((c) => c.width) /* who is crushed shows no number, and its line ran to the corner of the page (a fresh player, 2026-12-23) */; if (!to || !n) return i.remove()
  const [x, y] = to, cx = (n.left + n.right) / 2, cy = (n.top + n.bottom) / 2, d = Math.hypot(x - cx, y - cy), r = n.height / 2, out = plate ? Math.min(b.width / 2 / Math.abs(x - cx || 1), b.height / 2 / Math.abs(y - cy || 1)) : 0 /* from the edge of a plate, and not over its words */; i.hidden = d * (1 - out) < 8 || d < r + far
  i.style.cssText = `left:${(cx + (x - cx) * out - b.left).toFixed(1)}px;top:${(cy + (y - cy) * out - b.top).toFixed(1)}px;width:${Math.max(0, d * (1 - out) - (plate ? 0 : 8)).toFixed(1)}px;rotate:${Math.atan2(y - cy, x - cx).toFixed(3)}rad`
}
/** The way of what lies in a bay or in the tube at a bow, from where it lies when the turn is over: with that turn it leaves, and its pale body says where it lies then. A Spread leaves as three, side by side, with one number where the first of them meets somebody. held: it is still in the hand, and where it goes is what one looks for. */
function courses(t, g, c, mine, held = false, dim = () => 1) {
  const hit = c.run.find((l) => l.meets), told = hit && c.runs.findIndex(({ run }) => run.some((l) => l.in === hit.in && l.meets)), face = ((g.then?.face ?? g.face) + { port: 3, bow: 0, starboard: 1 }[c.side]) % 4
  return c.runs.flatMap(({ at, run }, i) => { const [first, ...rest] = run; if (first?.meets) return []; const legs = rest.map((l) => (!l.meets ? l : i === told ? { ...l, n: hit.n } : { ...l, n: 0 })); return [track(t, { id: `${mine ? 'her' : 'his'}${c.bay}.${i}`, at: first?.cells.at(-1) ?? at, face: first?.turns?.at(-1).face ?? face, mine, held, run: legs }, dim(`${mine ? 'bay' : 'him'}:${c.bay}`))] })
}
/** A card over her that puts other things into her bays: what will lie in each, faintly, there where it will lie. (The order of 2026-12-24, Barrel Roll.) */
function moved(t, now) {
  const { flat, poly, high, UP } = t.scene, lies = (c) => c.card ?? c.id ?? c.empty ?? ''
  for (const c of now.me.bays) if (lies(c) !== lies(t.seen.me.bays[c.bay])) { for (const q of c.cells) high.poly(poly(q, 0.9), INK.space, 0.62, UP + 0.25); if (lies(c)) t.tag(flat(c.at), UP + 6, small(lies(c)), `cominto${c.empty ? ' spent' : ''}`) }
  t.smalls?.now(now.me.bays.filter(lies).map((c) => `her:${lies(c)}`)) // they are wanted now
}
/** A card over a bay, before it is laid. A torpedo: whom it hits, and for each way he can take the place where it meets him. A gun: the spaces it comes to this turn, and fainter next turn. (The lead, 2026-12-23.) */
function tries(t, now, turn) {
  const [what, , b] = (t.over ?? '').split(':'), c = what === 'card' ? b === 'bow' ? now.me.tube : now.me.bays[b] : null, { flat, low, poly, unit } = t.scene; if (b === 'me') moved(t, now); if (!c) return
  if (c.run) { const whom = bodies(now).find((q) => q.id === c.run.find((l) => l.meets)?.meets); if (whom && whom.id !== 'him') t.outline(low, whom.cells, HERS, 1, { w: 3.4 * unit, y: 1.2, wash: 0.12 }) } // whom it hits is marked itself, there where one sees it
  const sure = c.run?.find((l) => l.meets === 'him')?.in, there = new Set(); for (const w of c.windows ?? []) if (w.in && w.by && w.in !== sure) { // if he swings that way it is in him then
    const { cells } = now.him.cone.find((q) => q.by === w.by), g = placed(cells, turn.after.him, w.by), key = `${g.at} ${w.n} ${w.in}`; if (there.has(key)) continue; there.add(key); hull(t, g, HERS, 1); t.tag(flat(g.at), 4, `<small>if he turns, ${when(Math.max(1, w.in - 1))}</small><span>−${w.n}</span>` /* it stood there like a promise, and was gone once the card was let go (a player by hand on a phone, 28 December 2026) */, 'next hers') }
  for (const { in: n, cells } of (c.reach ?? []).toReversed()) { for (const q of cells) low.poly(poly(q, 0.94), HERS, n > 1 ? 0.06 : 0.16, 0.5); t.outline(low, cells, HERS, n > 1 ? 0.4 : 0.9, { w: (n > 1 ? 1.6 : 2.6) * unit, y: 1.1 }) }
}
/** Where he lies on one of the ways of his cone, as a body: { at, face, facing }. The rules tell the spaces of it. */
const placed = (cells, g, by) => { const at = [0, 1].map((i) => cells.reduce((n, c) => n + c[i], 0) / cells.length), face = (g.face + by + 4) % 4; return { at, face, facing: [[1, 0], [0, 1], [-1, 0], [0, -1]][face] } }
/** Fire is pointed at, before it is pressed or afterwards. */
const atFire = (t) => t.over === 'fire' || t.focus === 'fire'
/** Her guns that go off lie turned toward the one each hits: while Fire is pointed at, and as long as it is ordered. How far each comes, and those that have nobody, only while one points. His the same way: he needs no order for it that one could see, so whoever of his will hit somebody looks there. */
function rounds(t, now, hers, his) {
  t.scene.aims('me', now.me.fires ? aims(t, 'me', hers) : [], t.seen.me.fires); if (now.him) t.scene.aims('him', aims(t, 'him', his)); if (!atFire(t)) return
  if (now.me.fires) lanes(t, hers, HERS); stopped(t, now, new Set(hers.map((q) => q.bay)))
}
/** This gun has nobody to fire at: the spaces it looks over, and the rubble that ends them. */
function stopped(t, { me, rubble }, fired) {
  const { low, high, flat, poly, S, UP, unit } = t.scene, ice = new Set(rubble.map(String)), [a, b] = me.facing
  for (const c of me.bays) if (c.holds === 'gun' && !fired.has(c.bay)) {
    const o = c.side === 'port' ? -1 : 1, out = [-o * b, o * a], cells = c.reach?.[0]?.cells ?? [], own = new Set([...cells, ...me.cells].map(String))
    for (const q of cells) low.poly(poly(q, 0.94), HERS, 0.07, 0.5); t.outline(low, cells, HERS, 0.5, { w: 1.6 * unit, y: 1.1 })
    for (const q of [...new Set([...cells, ...c.cells].map(([x, y]) => [x + out[0], y + out[1]]).filter((q) => ice.has(String(q)) && !own.has(String(q))).map(String))].map((q) => q.split(',').map(Number))) { const [x, z] = flat(q), at = (k) => [x - out[0] * S * 0.5 + a * S * 0.42 * k, z - out[1] * S * 0.5 + b * S * 0.42 * k]; high.line([at(-1), at(1)], 5 * unit, PALE, 1, { y: UP }) }
  }
}
/** What keeps a thing in her bays from doing what it was laid there for, as the sign that says it. (As many are out as may be: it lies in its bay until there is room, and goes by itself then: the lead, 2026-12-23.) first: the bays whose gun is lost before it fires. */
const full = (t, c) => !t.seen.me.seals && c.waits && !c.next && c.holds === 'out' && (!t.seen.out || t.seen.out[0] >= t.seen.out[1]), lame = (t, c, first = early(t)) => (full(t, c) ? ['waits'] : c.out && !c.next && c.shut !== 'boarded' ? [t.seen.me.seals ? 'sealed' : 'blocked'] : first?.has(c.bay) ? ['early'] : c.shut === 'boarded' ? ['shut'] : [])
const leaving = (c, turn) => ({ ...c, out: !turn?.over && ['torpedo', 'mine', 'out'].includes(c.holds) })
/** The signs that stand on a bay of hers or on him, for the box of that thing. */
const tells = (t, id) => (id === gripped(t) ? holdsHer(t.state.grip) : null) /* what a thing says instead of its card's sentence */
const marked = (t, f, what) => { const [k, b] = what.split(':'), c = k === 'bay' && (b === 'bow' ? f.seen.me.tube : f.seen.me.bays[b]); return c ? lame(t, leaving(c, f.turns[0])).map((id) => ({ id })) : what === 'him' && t.root.querySelector('.tag.sinkable') ? [{ id: 'sinkable' }] : what === 'him' && t.seen.him?.bays.some((c) => typeof c.shut === 'number') ? [{ id: 'sleeps' }] : what === 'him' ? [] : ends(f, what) }
/** Of a ship or a torpedo of hers that this turn takes: by whom. */
const ends = (f, id) => { const by = (f.seen.ships?.some((q) => q.id === id && q.mine !== false) || f.seen.small?.some((q) => q.id === id && q.mine)) && lostBy(f, id, WORDS); return by ? [{ id: 'torn', says: `Gone when this turn is over: ${by}.`, harm: true }] : [] }
const BESIDE = [1.35, 2.1] // spaces from his bay to its line: past his rail, and past whoever lies along it
/** What one has to act on stands on the board; what is only good to know shows when one points at the thing. (The lead, 2026-12-23, letter 36.) So what lies in her bays is seen there and has its name when she or the bay is pointed at, and what cannot leave has a bar before it. What leaves with this turn lies out there already, pale.
 *  What lies in his bays has its name beside him while he is pointed at. shot: what lies in it goes with this turn. */
function bay(t, me, c, shot = false, tone = HERS, first = null) {
  const sc = t.scene, o = c.side === 'port' ? -1 : 1, id = c.card ?? c.id, holds = c.holds ?? (c.id ? 'gun' : null), his = tone === THEIRS, asked = t.focus === (his ? 'him' : 'me') || !his && t.focus === `bay:${c.bay}`
  if (asked && !his) t.outline(sc.high, c.cells, '#ffffff', 0.75, { w: 1.4 * sc.unit, y: sc.UP + 0.3 })
  const aside = () => { const at = (k) => [c.at[0] - o * me.facing[1] * k, c.at[1] + o * me.facing[0] * k], lane = c.cells.map(([x, y]) => String([x - o * me.facing[1], y + o * me.facing[0]])); return sc.flat(c.side === 'bow' ? c.at.map((n, i) => n + me.facing[i] * 2.2) : at(BESIDE[+bodies(t.seen).some((q) => q.id !== 'him' && q.cells.some((p) => lane.includes(String(p))))])) }
  if (c.shut && c.shut !== 'asleep' /* its lid lies over it */) for (const q of c.cells) sc.high.hatch(sc.poly(q, 0.92), '#0a0f18', 0.7, sc.UP + 0.2, { every: 11, w: 1.5 }) // its doors are shut: thin bars, and what is under them stays readable
  if (tone === HERS && t.seen.me.bays[c.bay]?.shut === 'asleep' /* as she lies now: while the button is pointed at the turn is shown with the bay awake, and the button stays. So it does while the bay is pointed at: the gun's name came up in its place, under the hand that was on its way to it (act 1 by hand, 28 December 2026) */) { if (t.held) return; const last = t.seen.me.asleep === 1, all = t.busy ? [] : woken(t, c.bay); t.tag(sc.flat(c.at), sc.UP + 6, `<button data-key="wake:${c.bay}" aria-label="Wake this bay"><span>Wake${last ? '<small>all fire</small>' : ''}</span>${all.slice(0, 2).map((q) => q.sign(q.n)).join('')}</button>`, `chip empty loads wakes${last ? ' last' : ''}`); return } // it costs no order, and so no dot stands there. What its gun does stands on it before it is pressed, as on Fire; the last one fires them all
  const lies = tone === HERS && t.seen.me.bays[c.bay]; if (c.empty || lies?.load && holds === 'gun') { if (!lies?.load && !asked) return // a gun that has fired. While the button is pointed at, the turn is shown as it goes with the gun loaded, and the button stays where it is
    if (tone === HERS && t.held && lies?.load) return // with a card in the hand nobody loads, and the bays are what one looks at (a player by hand on a phone, 28 December 2026)
    const gun = c.empty ?? id, tag = t.tag(...his ? [aside(), 0] : [sc.flat(c.at), sc.UP + 6], lies?.load ? `<button data-key="load:${c.bay}" aria-label="Load the ${t.esc(aloud(short(gun)))}">Load<i></i></button>` /* the word and the one order it costs, like ×2, and its box when one points at it (told). A round in a turning arrow was read as "it is loading by itself", and guns stood empty for turns (24 December 2026) */ : `<i>${plussed(short(gun))}<em>empty</em></i>`, `${his ? 'line' : 'chip'} empty${lies?.load ? ' loads' : ''}`); tag.style.setProperty('--tone', cards[gun]?.tone ?? '#3f6fa8'); if (his) tag.dataset.of = c.bay; return
  }
  const sleeps = typeof c.shut === 'number' || c.shut === 'asleep'; if (sleeps && c.shut !== 'asleep') t.tag(sc.flat(c.at), sc.UP + 6, icon('sleeps', null, { turns: c.shut, on: true }), 'chip sleeps') // the turns until it is awake
  if (!id || sleeps && !asked) return
  const waits = full(t, c), stuck = c.out && !sleeps && !c.next && c.shut !== 'boarded', early = first?.has(c.bay) // it would leave, and somebody is in the way; early: it is shot out of its bay before its turn to fire comes
  const at = sc.flat(c.at), out = c.side === 'bow' ? c.at.map((n, i) => n + me.facing[i] * 0.75) : [c.at[0] - o * me.facing[1] * 0.75, c.at[1] + o * me.facing[0] * 0.75]
  if (stuck && !waits) { const [x, z] = at, [u, w] = sc.flat(out), d = Math.atan2(w - z, u - x), r = sc.S * 0.34, u1 = sc.unit; sc.high.line([at, [u, w]], 3 * u1, his ? THEIRS : HERS, 0.9, { y: sc.UP + 0.4 }); for (const [w1, c1, y] of [[10, '#0a0f19', 0.5], [6, PALE, 0.6]]) sc.high.line([-1, 1].map((k) => [u - Math.sin(d) * r * k, w + Math.cos(d) * r * k]), w1 * u1, c1, 1, { y: sc.UP + y }) }
  if (tone === HERS && !stuck && !early && t.over?.startsWith('card:') && t.over.split(':')[2] === String(c.bay)) return // the card beside it has the name; when it is let go the thing goes in, and then its name
  if (!asked && tone === HERS && stuck && !waits) { const e = t.tag(at, sc.UP + 6, ((is) => icon(is, null, { on: true, ...(is === 'blocked' && { pic: '<b class="word">cannot leave</b>' }) /* "blocked" was read as "his hit is blocked" (a player by hand, 28 December 2026) */ /* the arrow and the bar were read as "out of reach", which they say elsewhere (24 December 2026) */ }))(lame(t, c, first)[0]), `chip stuck${shot ? ' struck' : ''}`); e.style.setProperty('--tone', '#3f6fa8'); e.dataset.bay = c.bay } // an order is spent, and nothing will go: that is said unasked (act 1 by hand, 2026-12-23: the torpedo lay a turn behind her own Corvette, and a thin white line was all there was)
  if (!asked) return // what goes for her there has its cross (signs.js), and its name where one points
  const tag = t.tag(...his ? [aside(), 0] : [at, sc.UP + 6], `<i><span>${short(id)}</span></i>${his ? '' : lame(t, c, first).map((q) => icon(q, null, { on: true })).join('')}${holds === 'gun' && c.n ? `<b>${c.n}</b>` : ''}`, `${his ? 'line' : 'chip'} ${holds}${shot ? ' struck gone' : ''}`), late = sc.until(tone === THEIRS ? 'him' : 'me', c.bay); tag.style.setProperty('--tone', cards[id]?.tone ?? '#3f6fa8'); if (his) tag.dataset.of = c.bay
  if (late) tag.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: late * 1000, fill: 'backwards' }) // the thing itself is seen going in, and then its name
}
/** A number on the board is pointed at, or a finger is on it: a box says what it is made of, one line for each that brings it and then who stops how much, so that it adds up (2026-12-23), and why a ram costs what it costs where that is not what the lessons taught. (The lead, 2026-12-23, letters 42 and 42b: "She is held and cannot give way: 5".) */
/** How many more hits break a small foe this turn: what stayed open of it counts (No Time to Weld, Hit and Run). */
const missing = (foe) => (foe.open ?? foe.size) - (foe.reached ?? 0)
const taps = (t, x, y) => { const room = t.root.classList.contains('phone') ? 12 : 1, e = [...t.root.querySelectorAll('.tag:is(.less,.next,.later,.stuck,.may)')].find((q) => { const b = q.getBoundingClientRect(); return b.width && x > b.left - room && x < b.right + room && y > b.top - room && y < b.bottom + room }); if (!e) { const c = [...t.glass.svg.querySelectorAll('[data-key^=clamp]')].find((g) => { const b = g.getBoundingClientRect(); return x > b.left && x < b.right && y > b.top && y < b.bottom }); return c ? c.dataset.key.replace(' ', ':') : null } return e.matches('.next') ? (/^(next|late)$/.test(e.dataset.of) ? `${e.dataset.of}:${e.dataset.at}` : null) : e.matches('.stuck') ? `bay:${e.dataset.bay}` /* it stands beside who blocks the way, and that bay is told */ : e.matches('.later') ? 'later:him' : e.matches('.may') ? 'may' : `less:${e.dataset.of}:${e.dataset.at}` }
/** What the two arrows with a question mark at his bow say, in the list of signs and when one points at them. */
const MAY = 'He may have ordered a swing, and this way.'
function told(t, f, what) {
  if (what.startsWith('twice:')) { const k = rules.legal(t.state).find((k) => k.key === what); return k ? `<h3>Twice</h3><p>The ${plussed(k.text)} this turn and ${/works twice$/.test(k.text) ? 'rests' : 'rest'} the next, for one order.</p>` : null } // pointed at, or a finger rests on it (2026-12-23: that it rests stood nowhere)
  if (what.startsWith('wake:')) { const id = t.state.bays[+what.slice(5)]?.card, last = t.seen.me.asleep === 1; return `<h3>Wake</h3><p>${last ? 'It is the last one: every loaded gun of hers fires this turn, on both sides and twice as far. ' : id ? `The ${plussed(cards[id].name)} in this bay fires this turn. ` : ''}The bay is open for the rest of the fight. This side, her bow and her stern have 1 armor less. It costs no order.</p>` }
  if (what.startsWith('load:')) { const at = what.slice(5), id = t.seen.ships?.find((q) => q.id === at)?.gun?.id ?? t.state.guns?.[at]; return id ? `<h3>Load</h3><p>The ${plussed(cards[id].name)} has fired. One order loads it again.</p>` : null }
  if (what === 'may') return `<h3>Swing?</h3><p>${MAY}</p>`
  if (what === 'later:him') return laters(t, t.seen.him?.later) || null
  if (what.startsWith('clamp:')) return clampBox(f, what.slice(6))
  if (what.startsWith('next:')) return what.slice(5).split('+').map((p) => nextBox(t, f, p) ?? '').join('') || null
  if (what.startsWith('late:')) return what.slice(5).split('+').map((p) => lateBox(t, f, p) ?? '').join('') || null
  if (/^less:(me|him):spent$/.test(what)) return `<h3>${what.includes('me') ? 'Bow' : 'His bow'}<span>−1</span></h3><p>The armor there stops it, and wears by it: one plate is gone for the rest of the fight, and it stops one less.</p>`
  const [kind, to, place] = what.split(':'), m = kind === 'less' && taken(f).marks.find((q) => q.to === to && String(q.place) === place); if (!m) return null
  const { title, lines, stops } = boxOf(f, m, WORDS, rules.gripped)
  return `<h3>${plussed(title)}<span>${m.of ? `${m.took} of ${m.of}` : amount(m)}</span></h3>${lines.map((l) => `<p class="does">${plussed(l)}</p>`).join('')}${stops ? `<p>${plussed(stops)}</p>` : ''}`
}
/** The box of the clamp: who holds that ship, and for how many turns, as things stand. A Grapple that closes while the ram holds her has two more to come (act 2 by hand, 2026-12-24: it said 2, and she lay there for three). */
function clampBox(f, id) {
  const by = heldBy(f, id); if (!by) return null; const s = id === 'me' ? f.state : f.state.him, grip = rules.gripped(s) ? s.grip : 0, next = f.turns[0].state, after = (id === 'me' ? next : next?.him)?.grip ?? 0, n = Math.max(1, grip, by === 'ram' ? 1 + (rules.gripped(id === 'me' ? next : next?.him ?? {}) ? after : 0) : 1), who = { grip: 'a Grapple', ram: 'the ram', mass: 'the dark mass', cable: 'the cable', him: f.seen.him?.name || 'the captain', me: 'her hull' }[by] ?? 'somebody'
  return `<h3>Held<span>${n}</span></h3><p>${id === 'me' ? 'She' : 'He'} does not go and does not swing, ${n > 1 ? `for ${n} turns` : 'this turn'}.</p><p class="does">By ${who}${by === 'ram' && n > 1 ? ', then by a Grapple' : ''}.</p>`
}
/** The box of a hollow number: what is on its way already, who brings the most he can do, and what it would be with a card that he may hold. */
function nextBox(t, f, place) {
  const { q } = sees(t, f), m = q.next.find((o) => String(o.part) === place); if (!m) return null; const later = f.seen.him && rules.loomed(known(t, f)), all = [...(m.card ? later?.laid?.who : later?.by) ?? []].filter((w) => (w.side ?? 'bow') === m.part && w.hull > 0), body = new Map(bodies(f.turns[0].after).map((b) => [b.id, b])), side = f.seen.me.bays[place]?.side ?? place
  const name = (id) => { const b = body.get(id); return id === 'guns' ? 'His guns' : id === 'ram' ? 'His bow' : id === 'arm' ? 'An arm' : b ? cards[b.card]?.name ?? kinds[b.kind]?.name ?? cards[b.kind]?.name ?? 'One that he sends' : 'One that he sends' }, sum = new Map(); for (const w of all) sum.set(name(w.id), (sum.get(name(w.id)) ?? 0) + w.hull)
  return `<h3>${side[0].toUpperCase()}${side.slice(1)}, next turn<span>${span(m)}</span></h3>${m.to > m.from ? `<p>${m.from ? `${m.from} is on its way already.` : 'Nothing is on its way yet.'} The most he can do${m.card ? ', with a card he may hold' : ''}:</p>` : '<p>It is on its way already.</p>'}${[...sum].map(([w, n]) => `<p class="does">${plussed(w)}: ${n}</p>`).join('')}${!m.card && later?.laid && q.next.length === 1 ? `<p>With a card he could lay: ${later.laid.n}.</p>` : ''}`
}
/** And of one that comes later still: who brings it, as things stand. */
function lateBox(t, f, place) {
  const { q } = sees(t, f), m = q.after.find((o) => String(o.part) === place); if (!m) return null; const all = bodies(f.seen), side = f.seen.me.bays[place]?.side ?? place, by = [...new Set(m.does.map((k) => { const b = all.find((o) => o.id === k); return b ? cards[b.card]?.name ?? kinds[b.kind]?.name : String(k).startsWith('him:') ? 'His guns' : null }).filter(Boolean))]
  return `<h3>${side[0].toUpperCase()}${side.slice(1)}, ${when(2)}<span>−${m.n}</span></h3>${by.map((n) => `<p class="does">${plussed(n)}</p>`).join('')}<p>That is not with this End turn and not with the next, but with the one after.</p>`
}
/** What stands in the box of a thing one points at, under its text. Of a foe with a shell: whether it is open. Of a torpedo that is on its way: whether it can still turn. (The lead, 2026-12-23, letter 42b: his words.) */
const flies = (t, id) => { if (t.future?.turns[0]?.gone?.some((e) => e.id === id && e.why === 'left')) return t.state.called ? 'Whoever called it is gone, and it leaves.' : 'The fight is over, and it leaves.' /* "leaves" stood there and no word said why (a player by hand, 28 December 2026) */; const f = t.seen.foes?.find((q) => q.id === id && q.shell); if (f) { const size = f.size ?? f.hull; return f.shell === 'shut' ? `Closed: ${size} break it. In the turn in which it strikes it is open, and ${size / 2} do.` : `It strikes this turn, so it is open: ${size} break it.` } const p = t.state.torps?.find((q) => `s${q.id}` === id && q.kind === 'torpedo'); return p ? (p.turns > 1 ? 'can still turn twice' : p.turns ? 'can still turn once' : 'goes straight on') : null }
/** The other great ship while he is pointed at: each place where he can lie the turn after, as the outline of his hull, hollow, with what can come from there, 0 too; and what lies in his bays. One of them is true. */
function captain(t, him, turn, q) {
  const after = turn.after.him, ways = rules.loomed(t.peeked ? null : t.state)?.ways ?? []; for (const c of [...him.bays, him.tube]) bay(t, him, leaving(c, turn), false, THEIRS); if (!after || turn.over) return
  const all = him.cone.filter((c) => !c.needs?.length), told = new Set(); for (const c of all) { const w = ways.find((w) => w.by === c.by && !w.needs?.length), g = placed(c.cells, after, c.by), key = `${g.at} ${g.face}`; if (told.has(key) || all.length < 2 && String(g.at) === String(after.at) && g.face === after.face) continue; told.add(key); hull(t, g, w?.most ? HARM : THEIRS, 1, 3); if (w && w.most !== null) t.tag(t.scene.flat(from(g, 2.2, 0)), 4, `<small>from here</small><span>${w.most ? `<em>up to</em>−${w.most}` : '0'}</span>`, `next${w.most ? '' : ' his'}`) }
}
/** The cable of One Cable, from the middle of the one to the middle of the other: as it hangs now, and once more, pale, as it hangs when this turn has ended. What is small and lies under it then is cut: it has its cross. */
function cable(t, now, turn) {
  const { high, low, flat, UP, unit } = t.scene, next = turn.after.him?.end; if (now.him.end.line) high.line([flat(now.me.at), flat(now.him.at)], 4 * unit, PALE, 0.95, { y: UP + 0.2 })
  if (next?.line && !turn.over) low.line([flat(turn.after.me.at), flat(turn.after.him.at)], 5 * unit, '#edd4e0', 0.6, { y: 0.9 })
}
/** What is on its way to her and what of hers can still stop it: `stops` of the rules, read once for a state, bit by bit in a quiet moment, and what is left of it at once when it is asked for. */
let come = null
const reads = (t) => { if (come?.state !== t.state) come = { state: t.state, it: rules.stopping(t.state), all: null }; if (!come.all) { const r = come.it.next(); if (r.done) come.all = r.value } return come.all }
const comes = (t) => { if (t.guided || t.busy) return []; while (!reads(t)); return come.all }
const mine = (d, uid) => d.ship === uid || d.card === uid
/** Hers that are out, do nothing as things stand and could get to somebody. (Letter 26, 2026-12-23: good players lost matches with ships lying there that could have stopped what came, and nothing on the board said so.) */
let takers = null
/** `idle` of the rules asks whom of his it could work on, and a torpedo is nobody: a flight that could take one out lies idle too. One that could only lie in its way does not. */
const saves = (t, q) => { if (q.mine === false || q.sent || q.work?.length || q.rests || t.busy || t.guided) return false; if (takers?.state !== t.state) takers = { state: t.state, ids: new Set(comes(t).flatMap((c) => c.by).filter((d) => d.ship && !d.card && !d.lost && rules.see(rules.step(t.state, d.keys[0]).state).ships.find((p) => p.id === d.ship)?.work.length).map((d) => d.ship)) }; return takers.ids.has(q.id) }
const lazy = (t, v = t.seen) => (v.ships ?? []).filter((q) => q.idle || saves(t, q))
/** What each blow takes of her hull at the END after this one, by whose it is: she taken to come through both. */
const blows = (s) => { const out = new Map(), { state } = rules.step(rules.afloat(s), 'end'); if (rules.over(state) !== null) return out; for (const e of rules.step(rules.see(state).waits ? rules.step(state, 'his:').state : state, 'end').events) if (e.t === 'hit' && e.to === 'me' && e.dmg) { const by = cards[e.by] ? 'guns' : e.by; out.set(by, (out.get(by) ?? 0) + e.dmg) } return out }
/** For each of them the largest blow it could stop, this turn or next: { n: the hull that comes through while it lies there, by }. Read once for a state. */
let lay = null
function idles(t, v) {
  const all = lazy(t, v); if (!all.length || t.busy) return new Map()
  if (lay?.state !== t.state) lay = { state: t.state, all: new Map(), next: t.guided ? new Map() : blows(t.state) }
  for (const q of all) if (!lay.all.has(q.id)) {
    const best = { n: 0, by: null, ends: new Map() /* what it stops that comes only next turn, by whose it is: { left: how much is left of it, of: how much it was, key: the order that does it } */ }, could = (n, by) => { if (n > best.n) Object.assign(best, { n, by }) }, was = t.seen.ships.find((p) => p.id === q.id); lay.all.set(q.id, best); if (!was || was.sent) continue
    for (const c of comes(t)) { const d = c.by.find((d) => d.ship === q.id && !d.card && !d.lost); if (d) could(c.hurts ? c.hurts - d.left : lay.next.get(c.id) ?? 0, c.id) }
    if (lay.next.size) for (const to of [...was.foes, ...was.him.map((n) => `him:${n}`)]) { const then = blows(rules.step(t.state, `send:${q.id}:${to}`).state); for (const [by, n] of lay.next) { const left = then.get(by) ?? 0, had = best.ends.get(by); could(n - left, by); if (left < (had?.left ?? n) || left === had?.left && to === by) best.ends.set(by, { left, of: n, key: `send:${q.id}:${to}` }) } }
  }
  return new Map(all.map((q) => [q.id, lay.all.get(q.id)]))
}
/** Which ship of hers is taken up or pointed at. */
const asked = (t) => { const id = t.held ?? t.near ?? t.focus, q = id && t.seen.ships?.find((p) => p.id === id); return q && q.mine !== false && (q.foes.length + q.him.length > 0 || saves(t, q)) ? q : null }
/** What this one of hers can stop by one order, by whose it is: { left: the hull it still takes then, of: how much it was, key: the order that does it }. */
const halts = (t, q) => new Map([...lay?.state === t.state && lay.all.get(q.id)?.ends || []].concat(comes(t).flatMap((c) => c.by.filter((d) => d.ship === q.id && !d.card && !d.lost).map((d) => [c.id, { left: d.left, of: c.hurts, key: d.keys[0] }]))))
/** What an order of hers does to that one of his. Both ends of the way are told from it: his while one of hers is taken up (could), hers while he is pointed at (senders). n: what comes to him of its blows, 0 where none does, null where it strikes none; a torpedo is taken out without a number. other: what else it does to him. breaks: he is gone for it, with what reaches him already. lost: hers is gone for it. */
const deed = (t, key, to) => ({ key, ...done(t, rules.does(t.state, key), to) })
function done(t, { work, ends, breaks }, to) {
  const there = work.filter((w) => w.to === to), blows = there.filter((w) => w.how === 'hit' || w.how === 'clear' && t.seen.ships.some((p) => p.id === to))
  return { n: blows.length ? blows.reduce((n, w) => n + w.lands, 0) : null, other: there.find((w) => HOWS[w.how]) ?? null, breaks: breaks.includes(to), lost: GONE.has(ends) }
}
/** That in signs: what it takes, what else it does, that he breaks, that it stops a blow at her (stop: the number there, 0 for none), and that she is lost for it. */
const inSigns = ({ n = null, other, breaks, stop = null, lost }) => { const on = { on: true }; return [
  n || !other && !breaks && stop === null ? icon('hull', n ?? 0, on) : '', other ? (other.how === 'rob' ? icon('steals', null, { ...on, pic: drawn('steals') + small(other.card, true) }) : icon(other.how === 'board' ? 'board' : 'push', other.of ? `${other.n}/${other.of}` : other.n, on)) : '',
  breaks ? icon('breaks', null, on) : '', stop !== null ? icon('stops', stop || null, on) : '', lost ? icon('torn', null, { ...on, harm: true }) : ''].join('') }
/** What it would do to each of his that it can get to, all at once: the number there, or in a word what it does, and "stops it" where that is what comes of it. */
const HOWS = { board: (w) => `boards ${w.n} of ${w.of}`, shove: (w) => (w.n ? `pushes ${w.n}` : 'no room to push'), pull: (w) => `pulls ${w.n}`, rob: (w) => loot(w.card) }
/** Where that one of his lies, or that part of the great one: { at, cells }. */
const bodyAt = (t, id, part) => (id !== 'him' ? bodies(t.seen).find((b) => b.id === id) : t.seen.him.bays[part] ?? { at: from(t.seen.him, part === 'bow' ? 3 : -3, 0), cells: [-1, 0, 1].map((o) => from(t.seen.him, part === 'bow' ? 3 : -3, o)) })
function could(t) {
  const q = asked(t); if (!q || t.busy) return
  const { low, high, flat, UP } = t.scene, stops = halts(t, q), all = [...q.foes.map((id) => [id, id]), ...q.him.map((n) => [`him:${n}`, 'him'])].map(([to, id]) => ({ id, part: to.slice(4), ...deed(t, `send:${q.id}:${to}`, id) }))
  if (q.loot) t.smalls?.now([...q.loot.him, ...q.loot.foes].map(([, card]) => `his:${card}`)) // they are wanted now
  const at = (c) => bodyAt(t, c.id, c.part), named = new Set()
  const tell = (g, up, text, key) => { if (g) Object.assign(t.tag(flat(g.at), up ? UP : 4, text, `able${/^\d+$/.test(text) ? '' : ' long'}`).dataset, { gives: key, ...(!up && { onto: g.id }) }) }, stopped = (is) => (!is ? '' : is.left ? `<i>leaves ${is.left}</i>` : '<i>stops it</i>')
  for (const c of all) { if (c.id === gripped(t)) { named.add(c.id); continue } /* its frame says it (../board/grapple.js) */ const g = at(c), up = c.id === 'him', sum = c.n, says = sum || c.other && HOWS[c.other.how](c.other) || (sum === 0 ? '0' : q.loot && c.lost ? icon('torn', null, { on: true, harm: true }) : ''); if (!g) continue; if (!t.held) t.outline(up ? high : low, g.cells, HERS, 0.95, { w: 3, y: up ? UP + 0.5 : 1.4, wash: 0.2 }); if (t.over === c.key) { named.add(c.id); continue } const ends = up ? '' : stopped(stops.get(c.id)), foe = t.seen.foes.find((f) => f.id === c.id), on = [q.work ?? []].flat().some((w) => w.to === c.id), text = `${sum && foe?.size && missing(foe) > sum ? missed(missing(foe) - sum) /* with what reaches it already */ : sum ? `−${sum}` : says}${says && ends ? ', ' : ''}${ends}`; if (text && !on /* what it does there stands there */) { tell(g, up, text, up ? c.key : straight(t, q.id, c.id) ?? c.key); if (!up) named.add(c.id) } }
  for (const [id, is] of stops) if (id !== 'guns' && !named.has(id)) tell(at({ id }), false, stopped(is), straight(t, q.id, id)) // what it stops by lying in its way
}
const called2 = (t, id) => { const b = bodies(t.seen).find((b) => b.id === id), n = id === 'guns' ? 'his guns' : id === 'ram' ? 'his ram' : b && (cards[b.card]?.name ?? kinds[b.kind]?.name ?? cards[b.kind]?.name); return !n ? 'it' : n.startsWith('his') ? n : `the ${n}` }
/** A card or a ship in hand, or under the pointer: what it can stop lights up, and the bays from which it does. That is what the card does, and no advice. (The lead, 2026-12-23: a run was lost to a torpedo with Fighters in hand.)
 *  And what comes, while one points at it: each of hers that can still stop it lights up, and nothing says which. */
function stopping(t, own) {
  const { low, high, flat, UP } = t.scene, uid = t.held ?? t.near ?? asked(t)?.id, bays = t.seen.me.bays, cards = new Map() /* true: it is lost for it */, bright = (cells, w = 4, lost = false) => t.outline(high, cells, HERS, lost ? 0.7 : 1, { w: lost ? 2 : w, y: UP + 0.5, dash: lost ? 7 : 0 })
  if (uid) {
    const ways = comes(t).flatMap((q) => q.by.filter((d) => mine(d, uid)).map((d) => ({ ...d, id: q.id }))), at = new Map()
    for (const id of new Set(ways.filter((d) => !d.lost).map((d) => d.id))) { const q = id === 'guns' ? { cells: t.seen.him.bays.filter((c) => c.holds === 'gun' && !c.shut).flatMap((c) => c.cells) } : bodies(t.seen).find((b) => b.id === id); if (!q) continue; if (t.held && !t.seen.ships.some((o) => o.id === t.held)) { t.outline(low, q.cells, HERS, 0.9, { w: 3, y: 1.6, dash: 7 }); continue } /* a card goes on a bay and never there: with the frame of a place round it his torpedo took the Fighters card, and nothing happened (a player by hand, 28 December 2026) */ t.outline(low, q.cells, HERS, 1, { w: 6, y: 1.6 }); for (const c of q.cells) low.poly(t.scene.poly(c, 0.94), HERS, 0.32, 1) }
    for (const d of ways) if (d.bay !== undefined && !(d.lost && d.keys.length > 1) && (at.get(d.bay)?.rank ?? 9) > (d.lost ? 5 : d.left)) at.set(d.bay, { rank: d.lost ? 5 : d.left, key: d.keys[0], says: d.lost ? 'takes the hit' : d.left ? `leaves ${d.left}` : `stops ${called2(t, d.id)}` /* "stops it" stood at both her sides, and nobody found what (a player by hand, 28 December 2026) */ })
    for (const side of [[0, 1, 2], [3, 4, 5]]) for (let i = 0; i < 3; i++) { // bays beside each other that do the same say it once
      const q = at.get(side[i]); if (!q) continue; let j = i; while (j < 2 && at.get(side[j + 1])?.says === q.says) j++
      const own = side.slice(i, j + 1).map((b) => bays[b]); if (q.rank < 5) for (const c of own) bright(c.cells); const o = side[0] ? 1 : -1, [u, v] = [0, 1].map((k) => own.reduce((n, c) => n + c.at[k], 0) / own.length), [a, b] = t.seen.me.facing
      t.tag(flat([u - o * b * 1.15, v + o * a * 1.15]), UP, q.says, `stopsit${q.rank < 5 ? '' : ' hit'}`).dataset.gives = side.slice(i, j + 1).map((b) => at.get(b).key).join(' '); i = j
    }
  } else if (t.could || t.focus || gripped(t)) {
    const ways = (t.could ? [{ by: t.could }] : comes(t).filter((q) => (q.id === 'guns' ? 'him' : q.id) === t.focus || gripped(t) && [gripped(t), 'ram'].includes(q.id) /* as long as a Grapple is at her, whoever could free her is lit without being asked (the lead, 2026-12-23, letter 46) */)).flatMap((q) => q.by).filter((d) => !(d.lost && d.keys.length > 1)).sort((a, b) => !!a.lost - !!b.lost), lit = new Set() // what stops it before what is lost for it: a bay and a card are lit once
    if (t.could) offers(t, ways)
    const told = new Set(own.filter((d) => d.stop !== null).map((d) => d.q.id)) // its sign says so
    for (const d of ways) { if (d.ship && !told.has(d.ship)) { const p = t.seen.ships.find((q) => q.id === d.ship); if (p) t.outline(low, [p.cell], HERS, d.lost ? 0.7 : 1, { w: d.lost ? 2 : 5, y: 1.6, dash: d.lost ? 7 : 0 }) /* where it lies, and not over it */ } const c = d.card ?? (d.keys[0] === 'fire' && 'fire'); if (c && !cards.has(c)) cards.set(c, d.lost); if (d.bay !== undefined && !lit.has(d.bay)) { lit.add(d.bay); bright(bays[d.bay].cells, 4, d.lost) } }
  }
  for (const e of t.root.querySelectorAll('.tb-hand .card[data-uid], .tb-orders [data-key="fire"]')) { const is = cards.get(e.dataset.uid ?? 'fire'); e.classList.toggle('stops', is === false); e.classList.toggle('takes', is === true) }
}
/** In a match that is looked back over her hand and her orders are not on the page: what could have answered it from there has its name at the bay it would have left, or beside her. (2026-12-23, letter 46) */
function offers(t, ways) {
  const { flat, UP } = t.scene, { me } = t.seen, said = new Set(), taken = new Set(), legal = rules.legal(t.state)
  for (const d of ways) {
    const wheel = legal.find((k) => k.key === d.keys[0])?.to?.wheel, id = t.seen.hand?.find((c) => c.uid === d.card)?.id, name = id ? cards[id].name : d.bay !== undefined ? cards[me.bays[d.bay].card]?.name : d.ship ? null : legal.find((k) => k.key === d.keys[0])?.text, spot = d.bay ?? (wheel ? `swing${wheel}` : 'bow')
    if (!name || said.has(name) || taken.has(spot)) continue; said.add(name); taken.add(spot); t.tag(flat(d.bay !== undefined ? me.bays[d.bay].at : wheel ? from(me, 2.6, wheel * 2.8) : from(me, -4.2, 0)), UP, plussed(name), 'stopsit')
  }
}
/** The table asks: does the board change when this card is pointed at; which ship is in the hand after this order; what does the finger find first. */
/** The Grapple that is at her, by its id. */
const gripped = (t) => (t.seen.him && clawAt(t.seen)?.id) ?? null
const near = (t, uid) => /^(wait|hitrun)/.test(t.seen.hand?.find((c) => c.uid === uid)?.id ?? '') /* they mark whom they are about: still.js, raid.js */ || comes(t).some((q) => q.by.some((d) => mine(d, uid)))
const takes = (t, key) => comes(t).flatMap((q) => q.by).find((d) => d.keys.length === 2 && d.keys[0] === key && !d.lost)?.keys[1].split(':')[1] ?? null
const finds = (t) => new Set(comes(t).flatMap((q) => q.by.filter((d) => d.ship === t.held && !d.lost).map((d) => d.keys[0])))
/** What each of hers could bring to each side of him this turn, all of it together: `brings` of the rules, read once for a state. */
let sum = null
const sums = (t) => (sum?.state === t.state ? sum : sum = { state: t.state, all: rules.brings(t.state) }).all
/** Where a ship of hers goes that is let go on something of his: from there it stops it, if any space lets it; and what it does there, in a word or a number, `on` before anything else. (The lead, 2026-12-23, letter 42.) */
const straight = (t, ship, id) => comes(t).find((c) => c.id === id)?.by.find((d) => d.ship === ship && !d.card && !d.lost)?.keys[0] ?? null
function sign(t, q, on, f) {
  const turn = f.turns[0], done = [q.work ?? []].flat(); if (gripped(t) && done.some((w) => w.to === gripped(t))) return '' /* it breaks the Grapple: the cross there says it, and the number at her */
  if (hangs(t)) return { html: onward(t) }
  const out = new Set(turn?.gone.map((e) => e.id)), stops = rules.stands(t.state, t.over).stops.filter((o) => o.id !== 'guns' && o.id !== 'ram' && o.id !== gripped(t) && (o.in !== 2 || out.has(o.id))).map((o) => [o.id, o.left]), says = (left) => (left ? `leaves ${left}` : 'stops it')
  const stop = stops.find(([id]) => id === on) ?? stops[0], work = done.filter((w) => w.to === (done.find((w) => w.to === on) ?? done[0])?.to), hits = work.filter((w) => w.how === 'hit').reduce((n, w) => n + w.n, 0)
  if (stop && (stop[0] === on || !hits)) return says(stop[1]); if (hits) { const foe = f.seen.foes.find((o) => o.id === work[0].to); return work[0].to === 'him' ? '' /* his side says how much of it goes through, with this one (signs.js): "−1" stood here where his armor takes it all */ : foe?.ends === 'destroyed' ? 'breaks' : foe?.size && !turn.events.some((e) => e.t === 'hit' && e.to === foe.id && e.dmg) ? missed(missing(foe)) : `−${hits}` } const [w] = work; return w ? w.how === 'clear' ? says(0) : w.how === 'rob' ? { html: loot(w.card) } : HOWS[w.how]?.(w) ?? null : null
}
/** One of hers is held over a free space: the key that sends it there. */
const hangs = (t) => (/^send:[^:]+:c/.test(t.over ?? '') && t.over.split(':')[1] === t.held ? t.over : null)
/** What it does from there, at itself: this turn, as if it were let go now, with the hull it keeps the blows of this turn from taking; and dashed, what it keeps those of the next turn from taking. What reaches a side of his stands at that side. (2026-12-24: so that nobody has to let it go, look and take it back.) */
function onward(t) {
  const key = hangs(t), { work, ends } = rules.does(t.state, key), { stops } = rules.stands(t.state, key), to = work.find((w) => w.to && w.how !== 'guard')?.to
  const saved = (on) => { const all = stops.filter(on); return all.length ? all.reduce((n, o) => n + (o.of ?? 0) - o.left, 0) : null }, is = to && to !== 'him' ? deed(t, key, to) : { lost: GONE.has(ends) }, then = saved((o) => o.in > 1), now = { ...is, stop: saved((o) => o.in === 1) }
  return `${now.n || now.other || now.breaks || now.lost || now.stop !== null ? inSigns(now) : ''}${then !== null ? `<i class="then">${inSigns({ stop: then })}</i>` : ''}`
}
/** And whom it can get to from there in the turn after, each marked at itself with what it would do to him then; a great ship at the side it comes to. Dashed, as all that belongs to the next turn is. */
function thence(t) {
  const key = hangs(t); if (!key || t.busy) return
  const { low, high, flat, UP } = t.scene, best = new Map()
  for (const d of rules.stands(t.state, key).next) {
    const [id, part] = d.to.split(':'), is = done(t, d, id), side = part && ({ bow: 'bow', stern: 'stern' }[part] ?? (part < 3 ? 'port' : 'starboard')), was = best.get(side ?? id), prey = d.work.some((w) => w.to === id && w.how === 'clear') && is.n === null
    if ((is.n || is.other?.n || is.breaks || prey) && !(was?.is.n >= is.n)) best.set(side ?? id, { id, part, is: prey ? { ...is, stop: 0 } : is })
  }
  for (const { id, part, is } of best.values()) { const up = id === 'him', g = bodyAt(t, id, part); if (!g) continue; t.outline(up ? high : low, g.cells, HERS, 0.75, { w: 2.4, dash: 7, y: up ? UP + 0.6 : 1.5 }); t.tag(flat(g.at), up ? UP : 4, inSigns(is), 'then').cells = g.cells }
}
/** The side of his hull under the pointer, or right beside it: the nearest edge. A finger gets as much room as it needs. */
function flank(t, x, y, id) {
  const him = t.seen.him; if (!him || t.held || t.busy || id && id !== 'him' || !sums(t)) return null
  const sc = t.scene, [a, b] = him.facing, [cx, cy] = sc.cellUnder(x, y), dx = cx - him.at[0], dy = cy - him.at[1], u = dx * a + dy * b, v = dy * a - dx * b, [p, q] = [sc.px(sc.flat(him.at), 0), sc.px(sc.flat(from(him, 1, 0)), 0)]
  const [aft, fore] = rowsOf(him), mid = (aft + fore) / 2, out = [Math.abs(u - mid) - (fore - aft + 1) / 2, Math.abs(v) - 1.5]; if (Math.max(...out) > Math.max(1.6, 24 / Math.hypot(p[0] - q[0], p[1] - q[1]))) return null
  return out[0] > out[1] ? (u > mid ? 'bow' : 'stern') : v > 0 ? 'starboard' : 'port'
}
/** One of his is pointed at and nothing is in the hand: each of hers that one order brings to him, or to that side of a great ship, and what it does there (deed). stop: what of his that order stops (halts). Who has its order already, or is at him as things stand, is not among them, and nobody is called the best. (2026-12-24: so that three ships are not three tries.) */
function senders(t, turn) {
  const id = t.focus, { ships, waits } = t.seen; if (!id || !ships || waits || t.held || t.over || t.busy || t.could) return []
  const side = id === 'him' && new Map((t.flank && !turn.over && sums(t)?.[t.flank].can || []).map((c) => [c.id, c.key]))
  return ships.filter((q) => q.mine !== false && !q.sent && (side || ![q.work ?? []].flat().some((w) => w.to === id))).flatMap((q) => {
    const key = side ? side.get(q.id) : q.foes.includes(id) ? `send:${q.id}:${id}` : straight(t, q.id, id); if (!key?.startsWith('send:')) return []
    const does = deed(t, key, id), stop = halts(t, q).get(id); return [{ q, ...does, stop: stop?.key === key ? stop.left && stop.of - stop.left /* all of it: no number */ : null }]
  }).filter((d) => d.n !== null || d.other || d.breaks || d.stop !== null || d.lost && CARDS[d.q.card].hits)
}
/** And all of that as one sign where she lies: what it takes, that he breaks of it, that it stops what he is about to do, or so much of it, and that she is lost for it. At a side of his her guns that would hit there stand beside them, if she fired. */
function weighs(t, all, now, turn) {
  const { low, high, flat, UP } = t.scene, up = t.focus === 'him'
  const sign = (cells, at, html, cls = '') => { t.outline(up ? high : low, cells, HERS, 1, { w: 3.6, y: up ? UP + 0.5 : 1.4, wash: 0.2 }); t.tag(flat(at), up ? UP : 4, html, `work adds${cls}`).cells = cells }
  for (const d of all) sign([d.q.cell], d.q.cell, inSigns(d))
  if (!up || !t.flank || t.held || t.over || turn.over || !sums(t)?.[t.flank].can.some((c) => c.id === 'fire')) return
  for (const { bay: b, met } of volley(firing(t), 'me')) { const n = met.flatMap((m) => m.hits).filter((e) => e.to === 'him' && e.side === t.flank).reduce((n, e) => n + e.n, 0); if (n) sign(now.me.bays[b].cells, now.me.bays[b].at, icon('hull', n, { on: true }), ' gun') }
}
/** On Regular one sign stands at his hull when all of it on one side would sink him. On Hard nothing says so: finding it is the game. (The lead, 2026-12-23.) */
function sinkable(t, him, all) {
  const lost = (side) => him.armor[side].hull ?? 0, sides = Object.keys(all), sum = sides.reduce((n, q) => n + lost(q), 0)
  if (him.easy && !(him.most < him.hull) && sides.some((q) => all[q].through + sum - lost(q) >= him.hull)) t.tag(t.scene.flat(him.at), 0, icon('sinkable', null, { on: true }), 'sinkable')
}
/** A side of him is pointed at: all of hers together less his armor, "10 − 3: 7" (the lead's words, 2026-12-23), as long as nobody has gone there with all of it. */
function asked1(t, g, side, q, there) {
  const { armor: n } = g.armor[side], [aft, fore] = rowsOf(g), [a, o] = { port: [0, -1], starboard: [0, 1], bow: [1, 0], stern: [-1, 0] }[side], end = a > 0 ? fore : aft, { high, flat, UP, unit } = t.scene, [l, r] = a ? [from(g, end + a * 0.7, -1.5), from(g, end + a * 0.7, 1.5)] : [from(g, aft - 0.5, o * 1.7), from(g, fore + 0.5, o * 1.7)]
  if (q.all) high.line([flat(l), flat(r)], 3 * unit, HERS, 1, { y: UP }); if (q.all && there === q.all) return // nobody can add to what goes there already, and that is drawn
  t.tag(flat(from(g, a && end + a * 2, o * 2.5)), 0, !q.all ? `<i>${n}</i>` : n ? `<b>${q.all}</b>−<i>${n}</i>:<small>up to</small><em>−${Math.min(q.through, g.most ?? 99)}</em>${q.through > g.most ? '<small>at most</small>' : ''}` : `<small>up to</small><em>−${Math.min(q.all, g.most ?? 99)}</em>${q.all > g.most ? '<small>at most</small>' : ''}`, `armor his asked${n ? '' : ' bare'}`)
}
/** Where a foe's words stand: away from her rail. */
const outer = (t, q) => { const { me } = t.seen, [a, b] = me.facing, dx = q.at[0] - me.at[0], dy = q.at[1] - me.at[1], ahead = dx * a + dy * b, abeam = dy * a - dx * b; return Math.abs(ahead) < 4.5 ? (abeam < 0 ? 'up' : 'down') : ahead < 0 ? 'west' : 'east' }
const ENDS = { destroyed: 'breaks', taken: 'taken', crushed: 'crushed', left: 'leaves' }
/** A part as it stands on the board: its own picture (../board/faces.js), small and round. */
const port = (id) => `<span class="port" data-pic="${WORDS.parts[id].pic ?? id}"></span>`
/** A foe that is pointed at, or that lies outside the picture: its name, its size, and how it ends. What it does and what comes to it is drawn (signs.js). */
function foe(t, q, turn) {
  const size = q.size ?? q.hull, got = (q.reached ?? 0) + (q.open ? size - q.open : 0) /* what was hit before and stays open counts with it (No Time to Weld) */, ends = q.ends ?? turn.gone.find((e) => e.id === q.id)?.why ?? null, fills = q.again && refilled(t) // what was hit and did not break fills up again, mark by mark, where one looks (a fresh player, 2026-12-23: "I hit the Chaser for 1 last turn, still 1 of 3")
  if (q.shell === 'shut' && ![t.focus, t.near].includes(q.id)) t.tag(t.scene.flat(q.at), 4, drawn('closed'), 'closed') // on the ship itself: that it is closed is seen before anybody points at it
  const looks = [t.focus, t.near].includes(q.id), e = t.tag(t.scene.flat(q.at), 4, `${fills !== false && fills ? `<q>${Array.from({ length: size }, (_, i) => `<s${i < q.again ? ` style="animation-delay:${Math.round(500 + (q.again - 1 - i) * 320 - fills)}ms"` : ''}></s>`).join('')}</q>` : ''}<b>${q.shell === 'shut' ? drawn('closed') : ''}${got && !q.great ? `${got} of ${size}` : size}</b><span class="${ends ? 'end' : ''}">${ends ? ENDS[ends] ?? ends : `${name(q)}${q.held ? '<em>held</em>' : ''}`}</span><u>${icon('comes', null, { pic: small(q.card ?? q.kind, true), name: name(q), says: 'It is out of the picture, where the arrow points.' })}${name(q)}</u>`, `needs ${outer(t, q)}${ends ? ` lost ${ends}` : got ? ' some' : ''}${looks ? '' : ' quiet'}`, true)
  e.style.setProperty('--got', `${q.great ? 0 : Math.min(100, (got / size) * 100)}%`); e.dataset.of = q.id
}
const name = (q) => kinds[q.kind]?.name ?? q.kind
/** How long ago this turn began to be thought about, in ms, while the marks still fill; then null. */
let begun = null; const refilled = (t) => { const now = performance.now(), key = `${t.choice.seed} ${t.road?.state?.at} ${t.seen.turn}`; if (begun?.key !== key) begun = { key, at: now }; const ms = Math.max(1, now - begun.at); return ms < 4200 ? ms : null }
/** What the other great ship is, where it is pointed at: what he asks of whoever meets him, his armor side by side, and what he has bolted on. */
const asks = new Map([...CAPTAINS.flat(), ...AGAIN, ...HARDER].map((c) => [c.id, c.asks])), askOf = (q) => asks.get(`${q.who ?? q.great /* a match begun before 24 December */}${q.form > 1 ? q.form : ''}`)
/** The part he has later, where one points at its sign: when it works, and what it does. */
const laters = (t, later) => (later?.parts ?? []).map((id) => [id, WORDS.parts[id]]).map(([id, w]) => `<h3>${t.esc(w.name)}<span>${icon('part', null, { turns: later.in, pic: port(id), on: true })}</span></h3><p>From turn ${later.from} on. ${t.esc(w.his ?? w.brief ?? w.text)}</p>`).join('')
function him(t) {
  const q = t.seen.him, n = q.armor, esc = t.esc
  const own = (q.parts ?? []).map((p) => WORDS.parts?.[p.id ?? p]).filter(Boolean)
  return `<h3>${esc(q.name || 'The captain')}<span>${q.hull}/${q.hullMax}</span></h3>${askOf(q) ? `<p class="does">${esc(askOf(q))}</p>` : ''}${saysOf(marked(t, t.future, 'him'))}${n ? `<p>${drawn('armor')} Bow ${n.bow.plates < n.bow.of ? `${n.bow.armor} of ${n.bow.of}` : n.bow.armor}, sides ${n.port.armor === n.starboard.armor ? n.port.armor : `${n.port.armor} and ${n.starboard.armor}`}, stern ${n.stern.armor}.</p>` : ''}${q.bays?.some((c) => c.card ?? c.id) && !q.parts?.some((p) => (p.id ?? p) === 'bunkers') ? '<p>What lies in a bay of his takes the whole hit there.</p>' /* it stopped 11 of the last blow, and only the wiki said that it would (a careful reader, 25 December 2026) */ : ''}${own.length ? `<p><b>${own.map((w) => esc(w.name)).join(', ')}.</b> Press his name.</p>` : ''}` /* the words of all his parts ran on behind the hand of cards, and a box holds a sentence or two (the lead, 2026-12-23) */
}
/** Who comes, and where. With this End turn it lies there already, pale; the turn after its place has a rim; later than that, and wherever its place is outside the picture, its small picture stands there with the number of turns. The words stand there while one points at it; is it outside the picture, who comes and when stands at the rim, with an arrow. (The captains' hand, 2026-12-23, letter 43c: "Railgun in 2" was a small red triangle and nothing else.) */
/** Whoever lies where it lies when the turn is over has its outline too, round itself: everybody has one, and a ship without any is one that goes. ("Stays, is held, or leaves the fight: it meant each of these once", 24 December 2026) */
const stayers = ({ seen }, q) => { const at = new Set(q.stays), now = new Set([...q.heat].filter(([, w]) => w === 'now').map(([k]) => k)); return bodies(seen).filter((b) => at.has(b.id) && !now.has(b.id) /* it is red all over */).map((b) => ({ ...b, guns: null, stays: true, can: q.heat.get(b.id) === 'later' })) }
/** Who comes with the End turn after this one, where it will then lie: its shape alone, hollow. (`due` has its name.) */
const comers = ({ turns: [, then] }, q) => { const come = new Set((then?.events ?? []).filter((e) => e.t === 'new' && e.due).map((e) => e.piece.id)); return come.size ? bodies(then.after).filter((b) => come.has(b.id)).map((b) => ({ ...b, guns: null, id: `then ${b.id}`, mine: false, then: true, can: q.heat.has(b.id) })) : [] }
function due(t, v, future) {
  const says = [], sc = t.scene, now = (future.turns[0].events ?? []).filter((e) => e.t === 'new' && e.due).map(({ piece: p }) => ({ kind: p.kind, in: 1, size: p.size ?? p.hull, cells: p.cells })), later = (v.comes ?? []).filter((q) => q.in > 1 || !now.length)
  for (const q of now) if (!v.comes.some((c) => c.in === 1 && c.kind === q.kind)) { const i = later.findIndex((c) => c.kind === q.kind); if (i >= 0) later.splice(i, 1) }
  const L = v.him?.later; if (L) t.faces?.now(L.parts.map((id) => WORDS.parts[id].pic ?? id)) /* drawn once and kept */; if (L?.told) for (const id of L.parts) t.tag(sc.flat(v.him.at), sc.UP, icon('part', null, { turns: L.in, pic: port(id), on: true }), 'later') // what he has from then on, told as long before as whoever comes (letter 36 of the lead, 23 December): the part and in how many turns, no words; those are in his box (the owner, 23 December: "an icon and its number, no sentence beside it")
  for (const q of [...now, ...later]) { const x = q.cells.reduce((a, c) => a + c[0], 0) / q.cells.length, y = q.cells.reduce((a, c) => a + c[1], 0) / q.cells.length, e = t.tag(sc.flat([x, y]), 0, `<b>${q.size}</b><span>${name(q)}<em>${when(q.in - 1)}</em></span><u>${icon('comes', null, { pic: small(q.kind, true), name: name(q), says: `It comes ${when(q.in - 1)}, where the arrow points. ${kinds[q.kind]?.text ?? ''}` })}<em>${when(q.in - 1)}</em></u>`, `needs comes over${t.focus === q.id ? '' : ' quiet'}${q.in > 2 ? ' far' : ''}`, true); if (q.in === 2 && !e.dataset.rim) says.push({ key: `when ${q.id}`, at: [x, y + 0.95], h: 0, html: when(1), cls: 'dates his', of: q.id }) /* its outline alone was taken for a rock, a cloud and the way of somebody else */ }
  return says
}
/** Does it hit her, as things stand? on: she lies there when it comes, at: on which space of hers. off: whoever sent it is gone by then. */
function strikes(c, { seen, turns }) {
  if (c.in === 1) return { on: !seen.me.dark && c.cells.some((q) => has(seen.me.cells, q)) }
  if (turns[0].over === 'won') return { on: false }
  const then = turns[c.in - 2]?.after, off = !!then && !then.falls.some((q) => q.by === c.by && same(q.at, c.at)); const met = then && !off ? c.cells.filter((q) => has(then.me.cells, q)) : []; return { off, on: met.length > 0, at: met[met.length >> 1] }
}
/** For End turn and the hulls at the edge (table.js): { left: her hull when this turn is over, has, next: { text, lost, card, off } or null, rooms: { now, can }: how many rooms go now and how many more can go in the turn after, saves: she is lost, and an order of hers can still save her }. */
let live = null
let told1 = { state: null, turn: 0, to: 0, was: 0, at: 0 } // the last whole figure that stood on End turn, since when, and the one before it in the same turn
/** End turn is pressed. True: she may go. False: what the next turn can take was not whole yet, or for less than a third of a second, and it is more than what one had seen: now it stands there, and is seen first. */
function settles(t) {
  const f = t.future, seen = told1.turn === t.seen.turn ? told1 : null; if (!f?.turns.length || !f.seen.him || t.guided || f.over) return true
  if (counting(t, f) && !t.peeked) { const had = seen?.to ?? 0; while (!counted(t.state, 50)); t.draw(); t.costs(); return worst(sees(t, t.future).q) <= had }
  return !seen || performance.now() - seen.at > 300 || seen.to <= seen.was
}
const worst = (q) => (q.top.lost ? 99 : q.top.to)
function forecast(t, f) {
  if (!f?.turns.length) return null; const { q, was } = sees(t, f), counts = open1(t, f); if (!counts && !t.peeked && told1.state !== t.state) told1 = { state: t.state, turn: t.seen.turn, to: worst(q), was: told1.turn === t.seen.turn ? told1.to : 0, at: performance.now() }
  if (counts) return { has: f.seen.me.hull, of: f.seen.me.hullMax, left: q.left, next: { html: dated(1, '…'), counts: true }, late: null, can: 0, saves: false }; const over = f.over, has = f.seen.me.hull, left = over === 'lost' ? 0 : q.left, show = (n, off = false) => ({ html: hollowed(n, off), from: n.from, to: n.to, lost: !!n.lost, off })
  return { has, of: f.seen.me.hullMax, left, next: over ? null : q.top.to > 0 ? show({ ...q.top, sure: q.top.from >= left }) : was?.top.to > 0 ? show(was.top, true) : null, late: !over && !(q.top.to > 0) && q.after.length ? { html: dated(2, `−${q.after.reduce((n, m) => n + m.n, 0)}`) } : null, can: over ? 0 : Math.min(left, q.top.to), saves: over === 'lost' && !t.peeked && live?.state === t.state && live.all.length > 0 }
}
const hollowed = (n, off) => (n.lost ? `<small>${when(1)}</small><span class="ends${off ? ' off' : ''}">${n.sure ? 'she breaks' : 'can break<i> her</i>'}</span>` : hollow(n, { off })) /* what would be her end is said in words: how much of it lands where stands on the board */
/** A shot that was told ahead, where it comes down: filled with this End turn where it meets her or hers; a rim the turn after, thinner and paler the later it comes; a thin line of his where she will not lie. (Letter 53.) */
function strip(t, c, k, meets = true) {
  const { low, poly, unit } = t.scene; if (!meets) return t.outline(low, c.cells, THEIRS, 0.55 * k, { w: 1.2 * unit, y: 0.82 }); const now = c.in === 1
  if (now) for (const q of c.cells) low.poly(poly(q), HARM, 0.45 * k, 0.66); t.outline(low, c.cells, HARM, (c.in > 2 ? 0.55 : 1) * k, { w: (now ? 3 : c.in === 2 ? 2.6 : 1.6) * unit, y: 0.82 })
}
/** What comes down where she would lie: where, when, for how much. */
function falls(t, v, future, q, dim) {
  const sc = t.scene, won = future.turns[0].over === 'won'
  for (const c of v.falls ?? []) {
    const { on, off, at } = strikes(c, future); if ((won || off) && !on) continue; const small = c.in === 1 && q.blows.some((b) => b.by === c.by && b.hurts); strip(t, c, dim(c.by), on || small)
    if ((c.in > 1 || !on) && t.stage !== 'plays' && (t.focus === c.by || on && c.in > 2)) t.tag(sc.flat(at ?? c.at) /* the middle of its lane can lie under End turn */, 0, dated(c.in - 1, `−${c.n}`), `next${on ? '' : ' his'}`)
  }
}
/** The turn as it goes with Fire: what the button says before it is pressed, how many guns and whom they break, and the bays whose gun is lost before it fires. (A stranger, 2026-12-23: "My middle gun breaks BEFORE I fire.") */
let read = null
function firing(t, v = t.seen) { if (!v.me.fires && !rules.legal(t.state).some((k) => k.key === 'fire')) return null; if (read?.state !== t.state) read = { state: t.state, turn: coming(rules, v.me.fires ? t.state : rules.step(t.state, 'fire').state, 1).turns[0] }; return read.turn }
/** The same turn without the order, where guns of hers go off by themselves in it, else null: what they do then is no work of Fire. (By hand, 2026-12-24: with a Gun Deck "−2" stood on Fire, which was told on the board already, and an order went for nothing.) */
let own = null
function unasked(t) { if (own?.state !== t.state) { const turn = coming(rules, t.state.fire ? { ...t.state, fire: 0 } : t.state, 1).turns[0]; own = { state: t.state, turn: went(turn).size ? turn : null } } return own.turn }
function early(t) { const turn = firing(t), out = new Set(), done = new Set(); for (const e of turn?.events ?? []) if (e.t === 'gun' && e.id === 'me') done.add(e.bay); else if (e.t === 'hit' && e.to === 'me' && e.lost && !done.has(e.bay) && t.seen.me.bays[e.bay]?.holds === 'gun') out.add(e.bay); return out }
/** Which of her guns fire in that turn; and whether any would, were there no rubble. */
const went = (turn) => new Set(turn.events.filter((e) => e.t === 'gun' && e.id === 'me').map((e) => e.bay))
function unblocked(t, v) { if (!v.rubble.length) return false; const s = { ...(v.me.fires ? t.state : rules.step(t.state, 'fire').state), rubble: [] }; return went(coming(rules, s, 1).turns[0]).size > 0 }
/** Which ships of hers keep which loaded gun from firing this turn: bay to their ids. With only that one of them there it still would not. */
let kept = null
function barred(t) {
  if (kept?.state === t.state) return kept.by; const v = t.seen, by = new Map(); kept = { state: t.state, by }
  const guns = v.me.bays.filter((c) => c.holds === 'gun' && !c.shut), hers = v.ships.filter((q) => q.mine !== false && !CARDS[q.card].fly); if (!guns.length || !hers.length || rules.over(t.state)) return by
  const s = !v.me.fires && rules.legal(t.state).some((k) => k.key === 'fire') ? rules.step(t.state, 'fire').state : t.state, fired = went(firing(t) ?? coming(rules, s, 1).turns[0]), quiet = guns.filter((c) => !fired.has(c.bay) && !early(t).has(c.bay)); if (!quiet.length) return by
  const left = (stay) => went(coming(rules, { ...s, ships: s.ships.filter((p) => CARDS[p.card].fly || stay === `s${p.id}`) }, 1).turns[0]), free = left(null)
  for (const c of quiet) if (free.has(c.bay)) by.set(c.bay, [])
  if (by.size) for (const q of hers) { const goes = hers.length > 1 ? left(q.id) : fired; for (const [b, ids] of by) if (!goes.has(b)) ids.push(q.id) }
  for (const [b, ids] of by) if (!ids.length) by.delete(b)
  return by
}
/** "Corvette is in the way": the lead's words (letter 31, 2026-12-23) */
const inWay = (all) => (all.length > 1 ? `${all.length} of your ships are in the way` : `${all[0].name} is in the way`)
/** The same for the box of that gun. */
const quiet = (t, b) => { const by = barred(t).get(b); return by ? inWay(t.seen.ships.filter((q) => by.includes(q.id))) : null }
/** Whom her guns meet in that turn, and with what: id to the hits. */
const metBy = (turn) => { const all = new Map(), out = new Set(turn.before.ships.filter((q) => q.mine !== false && q.gun?.waits).map((q) => q.id)) /* a gun that is out as a ship (Loose Cannon) */; for (const m of [...volley(turn, 'me').flatMap((g) => g.met), ...turn.events.filter((e) => e.t === 'hit' && out.has(e.by)).map((e) => ({ id: e.to, hits: [e] }))]) all.set(m.id, [...(all.get(m.id) ?? []), ...m.hits]); return all }
/** What comes of it, thing by thing, as Fire shows it: a small picture of whoever is hit, and what that does. What breaks goes first, then the captain. was: the turn without the order; what comes in it too is left out. */
function struck(turn, him, was = null) {
  const body = new Map(bodies(turn.before).map((q) => [q.id, q])), out = new Map(), had = was ? metBy(was) : new Map(), takes = (hits) => hits.reduce((n, e) => n + e.dmg, 0), comes = (of, id, hits) => JSON.stringify([takes(hits), hits.filter((e) => e.lost).map((e) => e.bay), of.events.findLast((e) => e.t === 'hit' && e.to === id)?.took, of.gone.some((e) => e.id === id && e.why === 'destroyed')])
  for (const [id, hits] of metBy(turn)) {
    const before = had.get(id); if (before && comes(was, id, before) === comes(turn, id, hits)) continue
    const q = body.get(id), dmg = takes(hits) - takes(before ?? []), foe = turn.before.foes.find((f) => f.id === id), lost = hits.filter((e) => e.lost).map((e) => e.card), last = turn.events.findLast((e) => e.t === 'hit' && e.to === id), good = turn.gone.some((e) => e.id === id && e.why === 'destroyed'), kind = q?.card ?? q?.kind, word = cards[kind]?.name ?? kinds[kind]?.name ?? 'Something'
    const [n, does, says] = id === 'him' ? (dmg ? [`−${dmg}`, '', `Takes ${dmg} off his hull.`] : lost.length ? ['', 'breaks', `Breaks the ${cards[lost[0]]?.name ?? lost[0]} in his bay.`] : ['', 'stops', 'His armor takes all of it.']) : good ? ['', 'breaks', 'It breaks.'] : foe && !foe.great ? [missed(last.size - last.took), '', `${last.took} of the ${last.size} that break it in one turn: ${last.size - last.took} more, and it breaks.`] : dmg ? [`−${dmg}`, '', `Takes ${dmg} off it.`] : ['', 'stops', 'It holds.']
    const thing = id === 'him' ? (lost.length && !dmg ? lost[0] : null) : kind, k = `${thing} ${n} ${does}`; const p = out.get(k) ?? { n: 0, good, rank: good ? 0 : id === 'him' ? 1 : 2, sign: (many) => icon(does || 'hull', n || null, { his: id === 'him' && !does, pic: `${many > 1 ? `<b>${many}</b>` : ''}${thing ? small(thing, true) : drawn('hull')}${does ? drawn(does) : ''}`, name: id === 'him' ? him?.name || 'The captain' : word, says: many > 1 ? says.replace(/^It breaks/, 'They break') : says }) }; p.n++; out.set(k, p)
  }
  return [...out.values()].sort((a, b) => a.rank - b.rank)
}
/** What comes of waking that bay, beyond what comes without it, as Fire tells it. Read once for a state. */
let wakings = null
function woken(t, b) { if (wakings?.state !== t.state) wakings = { state: t.state, was: coming(rules, t.state, 1).turns[0], by: new Map() }; if (!wakings.by.has(b)) wakings.by.set(b, struck(coming(rules, rules.step(t.state, `wake:${b}`).state, 1).turns[0], t.seen.him, wakings.was)); return wakings.by.get(b) }
/** The lever, with what comes of it as signs. With nobody in reach it is dark, and why stands under the pointer. (The owner, 2026-12-23: "an icon with numbers is all you need".) */
function fires(t, v) {
  const b = root.querySelector('[data-key="fire"]'); if (!b) return
  const say = (signs, cls, id, how = {}) => { const k = b.querySelector('kbd'); b.className = `fire ${cls}`; for (const q of ['icon', 'n', 'name', 'says', 'more']) delete b.dataset[q]; Object.assign(b.dataset, { icon: id, ...how }); b.replaceChildren(Object.assign(document.createElement('span'), { innerHTML: `Fire${signs ? `<small>${signs}</small>` : ''}` }), k) }
  const turn = firing(t, v), silent = v.me.silent && `${v.me.silent[0].toUpperCase()}${v.me.silent.slice(1)}.`; if (!turn) return say('', '', 'fire', silent ? { more: silent } : {})
  const was = v.me.broadside ? null /* all of them fire at once, and it tells of all */ : unasked(t), all = struck(turn, v.him, was), idle = was && !all.length && went(was).size === went(turn).size, ward = !idle && !all.length && turn.events.find((e) => e.t === 'work' && e.how === 'guard' && e.his && e.by === 'me') /* they go off, and his flight takes it: that is worth an order, for it stops one a turn. The button said that a ship of hers was in the way, and refused (act 1 by hand, 2026-12-23) */, by = new Set([...barred(t).values()].flat()), own = v.ships.filter((q) => by.has(q.id)), lost = !all.length && !ward && early(t).size, told = v.me.fires ? { more: 'It is ordered.' } : {}
  if (idle) return say('', v.me.fires ? 'told' : 'early', 'none', { name: 'They fire by themselves', says: 'Her loaded guns go off without an order this turn. Fire would add nothing.', ...told })
  /** Why nothing comes of it: [the sign, its picture, what it says]. The whole button says it, and not the sign alone: "Every loaded gun of hers goes off when the turn ends" stood there over two guns that are lost before (act 3 by hand, 2026-12-24). */
  const [no, pic, how] = all.length || ward ? [] : lost ? ['early', '', lost > 1 ? { n: lost } : {}] : own.length ? ['blocked', small(own[0].card) + drawn('blocked'), { says: `${inWay(own)}.` }] : unblocked(t, v) ? ['rock', '', { more: 'It lies before her loaded guns.' }] : ['none', null, {}]
  const signs = all.length ? all.slice(0, 3).map((q) => q.sign(q.n)).join('') : ward ? icon('stops', null, { pic: small('guard', true) + drawn('stops'), name: cards.guard.name, says: 'His flight takes it. It stops one each turn.' }) : pic === null ? '' : icon(no, how.n ?? null, { ...how, pic })
  say(signs, v.me.fires ? 'told' : all.some((q) => q.good) ? 'good' : no ? 'early' /* a press is a No and no order (press.js) */ : '', no ?? 'fire', { ...how, ...told, ...(how?.more && told.more && { more: `${how.more} ${told.more}` }) })
}

/** The turn is shown before it is ended (table.js, rehearse): each blow brings its number as it lands, and what falls on one part adds up. Nothing is heard but a soft tick at each. */
function shows(t, what, d) {
  if (what !== 'hit' && what !== 'ram') return; const add = (to, part, n, pos, h) => { if (!n) return; const key = `${to} ${part}`, e = t.root.querySelector(`.tag.pre[data-key="${key}"]`) ?? Object.assign(t.tag(pos, h, '', `fly pre less${to === 'me' || to === 'mine' ? ' harm' : ''}${to === 'me' || to === 'him' ? '' : ' small'}`), { n: 0 }); e.dataset.key = key; e.n += n; e.textContent = `−${e.n}`; e.animate([{ scale: 1.4 }, { scale: 1 }], { duration: 160, easing: 'cubic-bezier(.2,.8,.3,1)' }); t.scene.voice.tick() }
  if (what === 'ram') { const pos = t.scene.flat(d.at); add('me', 'ram', d.by === 'both' ? d.dmg : d.to === 'me' ? d.dmg : d.cost, pos, 25); add('him', 'ram', d.by === 'both' ? d.cost : d.to === 'him' ? d.dmg : d.cost, [pos[0], pos[1] - 60], 25); return }
  const great = d.to === 'me' || d.to === 'him'; if (great) add(d.to, d.bay >= 0 ? d.bay : d.side ?? 'end', d.dmg, d.hole?.pos ?? t.scene.flat(d.cell), d.hole?.h ?? 25)
}
/** And then his small ships go on, to where they could strike in the turn after: [{ id, at }] */
const hops = (t, f) => sees(t, f).q.steps.map(({ id, at }) => ({ id, at }))

// ---------------------------------------------------------------- while a turn plays
function land(what, d, t) {
  const clear = () => t.root.querySelectorAll('.tag.chip').forEach((e) => e.remove())
  if (what === 'act' && d.falls && was) { was.falls = was.falls.filter((c) => c.id !== d.falls); t.draw() } // it is there itself now, and not the word of it
  if (what === 'act') { if ((d.do === 'side' || ['move', 'turn'].includes(d.do) && d.id === 'me') && was?.bays.length) { was.bays = []; clear(); t.scene.high.clear(); t.scene.high.done() } return false }
  if (what === 'order' && d.id === 'bulkheads') t.scene.shuts()
  if (what === 'order' && d.what === 'part') t.fly(t.seen.him.at, port(d.id), 'has')
  if (what === 'hit') tore(t, d)
  if (what === 'hit' && d.plate !== undefined) sheds(t, d)
  if (what === 'hit' && d.to === 'me' && d.last && was) { was.bays = []; clear(); t.scene.low.clear(); t.scene.low.done(); t.scene.high.clear(); t.scene.high.done() } // what lay ready is nothing any more
  if (what === 'hit' && d.to === 'me' && d.card) { holed(t, d, d.dmg || d.stopped || 0, `<i>${plussed(short(d.card))}</i>`, d.lost || d.dmg ? 'harm' : 'held'); return true }
  if (what === 'hit' && d.to === 'me' && was?.falls.some((c) => c.by === d.by) && !(d.bay >= 0)) { t.scene.jolt(1); t.scene.sound('deep'); holed(t, d, d.dmg); return true }
  if (what === 'hit' && d.to === 'me' && d.hole) { if (d.dmg) holed(t, d, d.dmg); else if (d.stopped) holed(t, d, 0, `<i>${d.stopped} held</i>`, 'held'); return true }
  if (what === 'hit' && d.to === 'him') { if (d.dmg) holed(t, d, d.dmg); else holed(t, d, d.card ? d.stopped || d.n : 0, `<i>${d.card ? plussed(short(d.card)) : `${d.n} held`}</i>`, d.lost ? 'good' : 'weak'); return true } // what lay in the bay took it, or the armor did
  if (what === 'ram') { t.scene.jolt(1.3); t.scene.sound('deep'); const him = d.by === 'both' || d.to === 'him'; t.fly(d.at, `${d.by === 'both' && d.dmg !== d.cost ? '' : `−${d.dmg}`}<i>${d.by === 'both' ? 'bow to bow' : him ? 'rammed' : 'he rams you'}</i>`, `crush ${d.to === 'me' ? 'harm' : ''}`); return true }
  if (what === 'hit' && d.to !== 'me' && d.size) { climbs(t, d); return true }
  if (what === 'hit' && String(d.to)[0] === 's') { t.fly(d.cell, `−${d.dmg || d.n || 1}`, 'harm'); return true }
  if (what === 'gone' && (d.why === 'fuel' || d.why === 'destroyed') && String(d.id)[0] === 's') { const at = t.scene.cellOf(d.id) ?? d.at; if (d.why === 'fuel' && was?.rubble[1].some((c) => same(c, at)) && !was.rubble[2]) { was.rubble[0] = [...was.rubble[0], at]; t.scene.heaps(...was.rubble) } /* it is rubble in that moment, and not when the turn is over */ t.fly(at, d.why === 'fuel' ? 'no fuel' : '✕', 'harm'); return true }
  if (what === 'gone' && d.why === 'taken') return true // it turns to her colors and flies home: the picture says it (the lead, 2026-12-23, letter 42c)
  if (what === 'gone' && d.why === 'crushed') { const q = foes.get(d.id); t.scene.jolt(d.wide ? 1.3 : q?.size > 3 ? 1 : 0.7); t.scene.sound('deep'); t.fly(d.at, `crushed${q ? `<i>${name(q)}</i>` : ''}`, 'crush'); t.draw(); return true }
  return false
}

/** What strikes a small one in a turn is one number that stands at it and climbs: each step is larger, and a tone higher. (The Mac's list, 2026-12-23.) */
const climbing = new Map()
function climbs(t, d) {
  let e = climbing.get(d.to); if (!e?.isConnected || e.took >= d.took) { const at = t.scene.where(d.to) ?? t.scene.flat(d.cell); e = t.tag(at, 25, '<span></span>', 'fly sum'); e.steps = 0; climbing.set(d.to, e); e.firstChild.textContent = `${d.took} of ${d.size}`; const high = e.getBoundingClientRect(), top = Math.max(0, ...[...root.querySelectorAll('.tb-top > *, .tb-him, .piles')].map((q) => q.getBoundingClientRect()).filter((q) => q.width && q.top < 40 && q.left < high.right + high.width / 2 && q.right > high.left - high.width / 2).map((q) => q.bottom)), under = high.y - high.height / 2 < top /* at its largest it would lie under what stands at the top, or over the edge of the window: then it stands under the ship (the lead's letter 30, 2026-12-23) */; if (under) e.style.marginTop = `${-parseFloat(getComputedStyle(e).marginTop)}px`
    const me = e.getBoundingClientRect(), by = [...climbing.values()].map((o) => o !== e && o.isConnected && o.getBoundingClientRect()).find((r) => r && Math.abs(r.x - me.x) < me.width * 1.7 && Math.abs(r.y - me.y) < 40); if (by) e.style.marginTop = `${parseFloat(getComputedStyle(e).marginTop) + by.y - me.y + (under ? 40 : -40)}px`; /* two that lie side by side: the second stands beyond the first */ e.rise = under ? -14 : Math.max(0, Math.min(26, me.y - 60)) }
  e.took = d.took; const span = e.firstChild, over = d.took >= d.size, k = Math.min(1.9, (1 + 0.14 * e.steps++) * (over ? 1.25 : 1)); e.classList.toggle('good', over); e.classList.toggle('weak', !over); span.textContent = `${d.took} of ${d.size}`; for (const a of span.getAnimations()) a.cancel()
  t.scene.sound('counts', null, 0, e.steps); stamps(e, k)
}
/** A number comes down on its place, stands there for as long as one reads it, and rises out of the picture. k: how large; a next step begins it anew */
function stamps(e, k) {
  const span = e.firstChild; for (const a of span.getAnimations()) a.cancel()
  span.animate([{ scale: 1.45 * k, opacity: 1, easing: 'cubic-bezier(.2,.8,.3,1)' }, { scale: k, opacity: 1, offset: 0.15 }, { scale: k, opacity: 1, offset: 0.78, translate: '0 0', easing: 'ease-in' }, { scale: k, opacity: 0, translate: `0 ${-(e.rise ?? 26)}px` }], { duration: 1100, fill: 'both' }).finished.then(() => e.remove(), () => {})
}
/** What a great ship loses stands at the hole it was struck, the larger the more it cost, and what goes in there again adds to it. n: how much; more: what else is said with it. (The Mac's list, 2026-12-23: "The number stands at the hole, 40 px") */
let holes = []
function holed(t, d, n, more = '', cls = d.to === 'me' ? 'harm' : 'good') {
  const { pos, h } = d.hole ?? { pos: t.scene.flat(d.cell), h: 25 }; holes = holes.filter((e) => e.isConnected)
  let e = !more && holes.find((o) => o.adds && o.to === d.to && Math.hypot(o.pos[0] - pos[0], o.pos[1] - pos[1]) < 40)
  if (!e) { e = t.tag(pos, h, '<span></span>', `fly hole ${cls}`); Object.assign(e, { to: d.to, adds: !more, n: 0 }) }
  e.n += n; e.firstChild.innerHTML = `${e.n ? `−${e.n}` : ''}${more}`; const me = e.getBoundingClientRect(), by = holes.find((o) => { const r = o.getBoundingClientRect(); return o !== e && Math.abs(r.x + r.width / 2 - me.x - me.width / 2) < (r.width + me.width) / 2 && Math.abs(r.y - me.y) < me.height * 0.8 }); if (by && !holes.includes(e)) e.style.marginTop = `${by.getBoundingClientRect().y - me.y - me.height}px` // the next one stands over it
  if (!holes.includes(e)) holes.push(e); stamps(e, e.n && !(more && cls !== 'harm') ? Math.min(1.7, 0.8 + 0.1 * e.n) : 0.7)
}

/** A plate comes off a bow: the word stands there and goes with it, whatever else the blow did. The slab is the ship's own, and scene.js says it to her voice at the moment the slab begins to tear. */
function sheds(t, d) {
  const sc = t.scene, [x, y] = sc.cellOf(d.to) ?? d.cell, [u, v] = [d.cell[0] - x, d.cell[1] - y], ahead = Math.abs(u) > Math.abs(v) ? [Math.sign(u), 0] : [0, Math.sign(v)]
  t.fly([d.cell[0] + ahead[0] * 1.6, d.cell[1] + ahead[1] * 1.6], '−1<i>plate</i>', `shed ${d.to === 'me' ? 'harm' : 'good'}`)
}

// ---------------------------------------------------------------- the tutorial: from the title and from the menu, and never by itself
/** Whatever stood there stands there again, and from the title it is the title: there it is opened by itself, and no run stands under it. */
const led = (show) => (t, first) => { const alone = host?.tutorial?.(), stood = t.guided ? null : t.state, was = t.road?.on, out = () => { if (alone) return host.taught(); const last = t.scene.shot(); if (!t.road?.back(was, true)) t.begin(stood); if (!t.road?.on || t.road.state.place === 'fight') t.melts(last) /* onto the map the eye goes up from her (the list of 23 December, 9) */ }; if (first) return show(t, out); if (was && t.road.state.place !== 'fight') t.passes(); else t.melts(t.scene.shot()); show(t, out) }
/** What takes long is thought out a few milliseconds at a time, so that the picture does not stand still meanwhile. on(): whether anybody still waits for it; if not, it ends with nothing. */
const slowly = (it, on = () => true, most = 7) => new Promise((done, fails) => {
  const more = () => { const stop = performance.now() + most; try { while (on()) { const r = it.next(); if (r.done) return done(r.value); if (performance.now() > stop && !document.hidden) return void setTimeout(more, 4) } done() } catch (e) { fails(e) } }
  more()
})
/** The captain's orders. Who he is and how far he looks stands in the state: his own (captains.mjs), and one turn on Regular. */
const thinks = (s) => slowly(captaining(rules.veiled(rules.turned(s)))).then((keys) => `his:${keys.join(';')}`, (e) => { console.warn('the captain gave no orders this turn', e); return 'his:' })
/** In a quiet moment, first what he can do in the turn after, for the state that is shown (rules.looming): its hollow plate, its rims and arrows come when that is known. Then what could still stop what comes, and what would still save her. The next press drops it. */
function* weighing(t) { while (!reads(t)) yield; return yield* rules.saving(t.state) }
let loom = null
function rests(t) {
  if (t.busy) return; if (t.stage !== 'plays') apart(t); if (t.stage) return
  const f = t.shown, state = f?.turns.length ? known(t, f) : null
  if (state && f.seen.him && !t.guided && rules.loomed(state) === undefined && loom !== state) { loom = state; const still = () => loom === state && !t.busy && t.shown?.turns.length && known(t, t.shown) === state; return void slowly(countingOf(state), still, 10).then((later) => { if (loom === state) loom = null; if (later !== undefined && still0(t, state)) { t.draw(); t.costs() } else if (later === undefined && !t.busy) rests(t) }) }
  if (t.guided || t.peeked || live?.state === t.state) return; const now = live = { state: t.state, all: [] }, still = () => live === now && t.state === now.state && !t.busy
  void slowly(weighing(t), still).then((all) => { if (all?.length) { now.all = all; t.costs() } else if (!all && live === now) live = null })
}
const still0 = (t, state) => !t.busy && !!t.shown?.turns.length && known(t, t.shown) === state
const { host } = window, form = (id) => { const c = CARDS[id]; return !c || c.order ? 'plate' : c.torp || c.tube || /^(mine|decoy)/.test(id) ? 'tube' : c.ship ? 'ship' : 'mount' } /* what a lift of the hand looks like: ../board/lift.js */, options = { host, form, asks: askOf, marked, tells, legend, meets: straight, sign, front: !!host /* who holds the run, when this page stands in the shell: ../../../client/play.tsx */, marks, taps, flank, told, flies, near, takes, finds, forecast, shows, hops, quiet, rests, land, note, him, settles, strikes: struckBy, captain: thinks, holds: must, refresher: led((t, back) => refresher(t, lessons, back)) }
/** What strikes a bay of hers with this End turn, each with what it brings. */
function struckBy(f, bay) { return taken(f).marks.filter((m) => m.to === 'me' && String(m.place) === String(bay)).flatMap((m) => boxOf(f, m, WORDS, rules.gripped).lines) }
/** Who has to be in the picture, by the space it lies on now or then: whoever strikes her or can. (table.js, holds) */
function must(t, f) { if (!f?.turns.length) return () => false; const { heat } = sight(third(f) /* and who strikes in the turn after the next ("in 2 turns −8", and the Launcher that sends it lay in the dark under the bar: a player by hand on a phone, 28 December 2026) */, null, []), { him } = f.seen; const hers = new Set((f.seen.ships ?? []).filter((q) => q.mine !== false || Math.hypot(...q.cell.map((v, i) => v - f.seen.me.at[i])) < 7 /* and his that are near her: she has to answer them */).map((q) => q.id)); return (id) => heat.has(id) || hers.has(id) || id === 'him' && !!him }
const table = window.table = mountTable(root, rules, WORDS, options)
table.scene.cast(false)
/** The ship of the run that waits behind Continue, for the first page: what is left of her, and her parts where they sit. (The list of 23 December, 10.) */
const hers = (s) => (s && !s.end ? { deck: s.deck, parts: s.parts, sits: s.sits, lights: Math.max(1, s.fight ? rules.see(s.fight).me.hull : s.hull), of: s.of, ship: s.ship } : undefined)
/** In the shell the first page comes first, whatever was pressed on it meanwhile: the picture that stood there until now is this one, and she goes from it into the run. */
if (host) setTimeout(() => table.front(rules.start(2, 'match.other', 'hard', hers(host.saved?.())) /* The Other One stands near on the title page */, () => { table.goesOn = () => { delete table.goesOn /* once */; table.goes(host.tutorial() ? options.refresher : null) }; host.stands(); if (!host.front()) table.goesOn() }))
