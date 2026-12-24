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
import { burns, ghosted, plan, track } from '../board/plan.js'
import { amount, boxOf, called, dims, GONE, lostBy, signs, taken } from '../board/signs.js'
import { aims, BERTHS, later, lines, volley } from '../board/guns.js'
import { drawn, icon, ICONS, saysOf, small } from '../board/icons.js'
import { heard as aloud, named as plussed } from '../board/named.js'
import { clawAt, grapples, holdsHer } from '../board/grapple.js'
import { EDGE, GOLD, HARM, HERPANE, HERS, HISPANE, IDLE, PALE, PLATE, THEIRS, THEN } from '../board/tones.js'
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
  const v = t.seen, him = v?.him, less = (text, cls = '') => `<i class="tag less${cls}">${text}</i>`, line = (id, says = ICONS[id].says, n = null, how = {}) => [icon(id, n, { ...how, on: true }), says], ring = (cls) => `<i class="way ${cls}"></i>`
  return [
    { title: 'On the board', rows: [
      [ring('hers'), 'Where she goes this turn; pale, where a swing would take her. What is still there is crushed.'], ...(him ? [[ring('his'), 'Where he goes, and pale, where he may lie the turn after.']] : []), [ring('place'), 'Somebody comes there.'],
      [less('−4', ' harm'), 'What this turn takes off that side of her, or off a ship of hers.'], [less('−4'), him ? 'What it takes off him, or off a ship of his.' : 'What it takes off a ship of theirs.'], [less('3 of 5'), `So much of what breaks it in one turn${him ? ', or of what a side of his takes off' : ''}. Less than all of it does nothing.`],
      ...(him ? [[`<i class="tag ramnext">${icon('ram', null, { on: true })}<b class="hers">−1</b><b>−5</b></i>`, 'A ram next turn, where they will meet: in red what it takes off her, and pale what it takes off him.']] : []),
      [icon('breaks', null, { on: true }), 'One of theirs, gone when this turn is over.'], line('torn', ICONS.torn.says, null, { harm: true }), [`<i class="tag work adds">${icon('hull', 2, { on: true })}</i>`, 'At each of hers that can get to the one you point at: what it takes off him when it is sent. Beside it stands what else comes of it: he breaks, it stops what he is about to do, it is lost.'],
      [`<i class="tag then">${icon('hull', 2, { on: true })}</i>`, 'While one of hers is held over a space: what it can take off this one from there next turn. Dashed in its own sign stands what it stops next turn.'],
      ...(him ? [[`<i class="tag grips">${icon('hull', 1, { on: true })}</i>`, 'A Grapple at her: one hit breaks it. It is red when nobody can.']] : []), ...(him?.later?.in ? [line('part', 'A part of his, and in how many turns it works.', null, { turns: him.later.in, pic: port(him.later.parts[0]) })] : []),
      ...(him?.bays.some((c) => typeof c.shut === 'number') ? [line('sleeps', ICONS.sleeps.says, null, { turns: 3 })] : []), ...(him?.signs ?? []).map(({ id, n = null, turns = null }) => line(id, ICONS[id].says, n, { turns, his: true })), ...(him?.easy ? [line('sinkable')] : []), ...(v?.rubble.length ? [line('rock')] : []),
    ] },
    { title: 'On a bay of hers', rows: [line('blocked'), line('waits', 'As many small ships are out as can be. It goes by itself when there is room.'), line('early'), line('shut'), line('sealed'), ...(v?.me.bays.some((c) => c.empty || c.load) ? [line('load')] : [])] },
    { title: 'Fire and End turn', rows: [line('hull', 'What her hull loses with this End turn.', '−4', { harm: true }), line('coming', ICONS.coming.says, '−3', { harm: true }), line('stops'), ...(him || v?.mass ? [line('held', 'She does not go and does not swing, now or in so many turns.')] : []), ...(him && t.lasts ? [line('beaten', 'He breaks off in so many turns, and as things stand he is beaten.', null, { turns: 3 }), line('leaves', 'He gets away in so many turns, and nobody has won.', null, { turns: 3 })] : him ? [] : [line('leaves', 'Whoever is left breaks off in so many turns, and she has won.', null, { turns: 3 })])] },
    { title: 'At the edge', rows: [line('hull', 'Hull: what is left, of what a whole ship has. At 0 she is lost.', '9/12'), line('turn', 'This turn, and the last one.', '3/12'), ['<span class="pips"><i class="on"></i><i class="on"></i><i></i></span>', 'Orders: what she can still do this turn. A card costs its dots, a swing one, Fire one.'], line('out', ICONS.out.says, '3/5'), line('draw', 'Cards still to draw. When none is left, the used ones are mixed in again.', 9), line('used', 'Cards that were played, or not kept at End turn.', 4)] },
    { title: 'Told once', rows: [NOTES.idle, NOTES.thrown, NOTES.whole, NOTES.flown, ...(him ? [NOTES.plate] : []), 'A bay with a dashed frame: a flight can come home there this turn, and not later.'].map((l) => ['', l]) },
  ]
}
/** The bays a flight can come home to now and next turn no more, and the places from where it still can. */
function ways(t) {
  const sc = t.scene, v = t.seen
  for (const q of homeward(t)) { const p = v.ships.find((c) => c.id === q.id), to = q.bays.map((b) => v.me.bays[b]).sort((a, b) => far({ at: p.cell }, a.at) - far({ at: p.cell }, b.at)); if (!p) continue
    for (const c of to) t.outline(sc.high, c.cells, HERS, 1, { w: 3.2, dash: 9, y: sc.UP + 0.45 }); for (const c of q.nearer) t.outline(sc.low, [c], HERS, 0.9, { w: 2.4, dash: 7, y: 0.9 })
    if (to[0]) sc.high.line([sc.flat(p.cell), sc.flat(to[0].at)], 3, HERS, 0.95, { y: sc.UP + 0.45, dash: 8 }) }
}

/** A place in cells from her middle: t ahead, o to starboard. */
/** From its last row of spaces to its first, counted ahead of its middle: half of a great ship is shorter (ends/halves.mjs). */
const rowsOf = (g) => g.long ?? [-3, 3]
const from = (me, t, o) => { const [a, b] = me.facing; return [me.at[0] + t * a - o * b, me.at[1] + t * b + o * a] }

const far = (me, [x, y]) => Math.abs(x - me.at[0]) + Math.abs(y - me.at[1])

// ---------------------------------------------------------------- her shadow and her wake: under everything else
/** What the two dark places are is said on turn one; after that they need no word. */
function ahead(t, f) {
  const next = f.turns[0], me = f.seen.me, after = next.after.me
  const way = f.seen.drift, back = (c) => (way ? [c[0] - way[0], c[1] - way[1]] : c) // left of it where it lies now: what comes through this turn
  was = { rubble: [f.seen.rubble, next.after.rubble.map(back), way], me, then: after, bays: f.seen.me.bays, falls: (f.seen.falls ?? []).filter((c) => c.in === 1) }
  ice(t, was.rubble, me); if (way) drifting(t, next.after.rubble, way); if (f.seen.him?.end?.id === 'shuts') plates(t, next)
  const { low } = t.scene, arrow = (q, size, color, text, cls, past) => { const [x, z] = t.scene.flat(from(q, 3.45, 0)), a = t.scene.face(q.face); low.tip([x, z], a, size, color, 1); if (f.seen.turn === 1 && t.focus === 'me') t.tag(t.scene.flat(from(q, past ? 4.5 : 2.4, 0)), 0, text, `${cls}${past ? ' past' : ''}`) }
  const swung = f.turns.findIndex((q, i) => q.after.me.face !== (i ? f.turns[i - 1].after.me : me).face); if (swung >= 0) hull(t, f.turns[swung].after.me, /^wheel/.test(t.over ?? '') || !!t.held && t.over ? 1 : 0.62, EDGE, me.fires && !swung ? later(volley(next, 'me'), me, 'me') : [])
  const aside = same(me.at, after.at) ? 0 : me.orders.find((o) => o.slide)?.slide ?? 0
  if (aside) { hull(t, after, /^go-?1/.test(t.over ?? '') || !!t.held && t.over ? 1 : 0.62, EDGE); low.tip(t.scene.flat(from(after, 0, aside * 1.75)), t.scene.face((me.face + aside + 4) % 4), 30, EDGE, 1) } // to the side: her bow points where she does not go
  else if (!same(me.at, after.at) || me.face !== after.face) arrow(after, 30, EDGE, 'next turn', 'when', me.face !== after.face)
  const last = f.turns[1]?.after.me; if (last && (!same(last.at, after.at) || last.face !== after.face) && f.turns[1].events.some((e) => e.id === 'me' && ['go', 'turn'].includes(e.t)) /* held, she is only pushed there, and an arrow stood beyond the bar that says so */) arrow(last, 22, THEN, 'the turn after', 'when two', root.classList.contains('phone') || last.face !== after.face) // in its own strip where there is room for the words
}
/** Rubble that moves: where it lies after this turn, its outline alone, and which way it goes. */
function drifting(t, cells, [dx, dy]) {
  const { low, flat, S } = t.scene, all = new Set(cells.map(String)), face = [[1, 0], [0, 1], [-1, 0], [0, -1]]
  for (const c of cells) { const [x, z] = flat(c); for (const [a, b] of face) if (!all.has(String([c[0] + a, c[1] + b]))) low.line(a ? [[x + a * S / 2, z - S / 2], [x + a * S / 2, z + S / 2]] : [[x - S / 2, z + b * S / 2], [x + S / 2, z + b * S / 2]], 1.6, THEN, 0.8, { y: 1, dash: 7 })
    if (!all.has(String([c[0] + dx, c[1] + dy]))) low.tip([x + dx * S * 0.72, z + dy * S * 0.72], t.scene.face(face.findIndex(([a, b]) => a === dx && b === dy)), 13, THEN, 0.9) }
}
/** The ice he pushes in this turn, where it comes to lie as things stand: what her orders keep open has no outline. */
function plates(t, { events }) { const at = events.filter((e) => e.t === 'plates').flatMap((e) => e.at); for (const c of at) t.scene.low.poly(t.scene.poly(c), INK.ice, 0.3, 0.6); rims(t, at, PALE, 2.4, 0.9) }
/** The rim of all these cells together, in dashes. */
function rims(t, cells, color, w, k) {
  const { low, flat, S } = t.scene, all = new Set(cells.map(String))
  for (const c of cells) { const [x, z] = flat(c); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (!all.has(String([c[0] + a, c[1] + b]))) low.line(a ? [[x + a * S / 2, z - S / 2], [x + a * S / 2, z + S / 2]] : [[x - S / 2, z + b * S / 2], [x + S / 2, z + b * S / 2]], w, color, k, { y: 1, dash: 7 }) }
}
/** Where a great ship lies when it has swung, as a drawn hull: a player reads a ship sooner than an area. (The lead, 2026-12-23; his as hers, 2026-12-24: two frames of the ground that he sweeps stood there, and nobody saw where he would lie.) k: how much of it there is: all while the order is pointed at. fire: the bays whose guns go off from there. */
function hull(t, g, k, tone, fire = []) {
  const { low, flat } = t.scene, at = (list) => list.map(([a, o]) => flat(from(g, a, o))), form = at([[-3.45, -0.95], [-3.2, -1.3], [1.7, -1.3], [3.5, -0.16], [3.5, 0.16], [1.7, 1.3], [-3.2, 1.3], [-3.45, 0.95]])
  low.poly(form, tone, 0.2 * k, 1.3); low.line([...form, form[0]], 2.6, tone, k, { y: 1.5 }); low.line(at([[-3, 0], [3.1, 0]]), 1.3, tone, 0.55 * k, { y: 1.5 })
  for (const o of [-1, 1]) for (const [i, a] of BERTHS.entries()) { const bay = at([[a - 0.5, o * 1.3], [a - 0.5, o * 0.72], [a + 0.5, o * 0.72], [a + 0.5, o * 1.3]]); low.line(bay, 1.5, tone, 0.75 * k, { y: 1.5 }); if (fire.includes(i + (o > 0 ? 3 : 0))) low.poly(bay, tone === EDGE ? GOLD : HARM, 0.85, 1.4) }
}
/** The mass of act 3 and the spaces from which it pulls: their rim, and nothing in them, for ships go there. */
function pulls(t, m) {
  const { low, flat, S } = t.scene, all = new Set([...m.pulls, ...m.cells].map(String))
  for (const c of m.pulls) { const [x, z] = flat(c); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (!all.has(String([c[0] + a, c[1] + b]))) low.line(a ? [[x + a * S / 2, z - S / 2], [x + a * S / 2, z + S / 2]] : [[x - S / 2, z + b * S / 2], [x + S / 2, z + b * S / 2]], 1.6, THEN, 0.75, { y: 1 }) }
}
function ice(t, rubble, me) {
  const { low } = t.scene; t.scene.mass(t.seen.mass?.at ?? null); if (t.seen.mass) pulls(t, t.seen.mass)
  t.scene.heaps(...rubble, t.seen.wrecks) // blocks of ice and rock, on these cells and nowhere else: ../pieces/ridges.js
  pane(t, me, EDGE, HERPANE, 1)
}
/** Where a great ship can be in the next two turns, as one pane that starts before its bow and widens (the lead, 2026-12-23: "the picture of the game"). Full where it goes for certain with End turn, faint where a swing decides it; a swing that is ordered leaves
 *  one way, and the pane turns with it. A third of a space lies between a ship and its pane, so that the pane is not read as more of the ship. */
/** rests: nobody asks for it, and only the rim of where it goes for certain is there, on the black board. (The lead, 2026-12-23, letter 46: "Red crosses on red ships over red ground: his dead or mine?") */
const GAP = 0.34, RIM = 0.05
function pane(t, g, edge, fill, k, rests = false) {
  const { low, flat, S } = t.scene, own = new Set(g.cells.map(String)), sure = new Set(g.shadow.map(String).filter((c) => !own.has(c))), cone = g.cone ?? [], [a, b] = g.facing, [x, y] = g.then?.at ?? g.at
  const fore = ([u, v]) => cone.length < 2 || (u - x) * a + (v - y) * b >= -1 // while a swing is only possible, the pane is what lies before her: where her stern would come round is told when it is ordered
  const all = new Map([...g.shadow, ...(rests ? [] : cone.flatMap((q) => q.sweeps.filter(fore)))].filter((c) => !own.has(String(c))).map((c) => [String(c), c]))
  for (const [key, c] of all) {
    const [cx, cz] = flat(c), into = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([dx, dy]) => { const n = String([c[0] + dx, c[1] + dy]); return own.has(n) ? GAP : all.has(n) ? 0 : RIM })
    const r = cx + S * (0.5 - into[0]), d = cz + S * (0.5 - into[1]), l = cx - S * (0.5 - into[2]), u = cz - S * (0.5 - into[3]), is = sure.has(key), sides = [[[r, u], [r, d]], [[l, d], [r, d]], [[l, u], [l, d]], [[l, u], [r, u]]]
    if (!rests) low.poly([[l, u], [r, u], [r, d], [l, d]], fill, (is ? 0.36 : 0.16) * k, 0.35)
    for (const [i, line] of sides.entries()) if (into[i]) low.line(line, is ? 2.2 : 1.5, edge, is ? 1 : 0.62, { y: 1.1 }); else if (is) { const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][i]; if (!sure.has(String([c[0] + dx, c[1] + dy]))) low.line(line, 1.2, edge, 0.45, { y: 1 }) }
  }
}

// ---------------------------------------------------------------- her bays, the foes, who comes
let crossed = [] // where a cross lies on the board as it is drawn (signs.js)
function marks(t, future) {
  const sc = t.scene, v = t.seen, struck = raid(t, rules) // before anything else, for that card may end the match
  if (v.turn === 1 && v.waits) { was = null; sc.mass(v.mass?.at ?? null); return sc.heaps(v.rubble, v.rubble, v.drift, v.wrecks) } // a new fight, and he thinks: its own ground is there at once, and nothing of the last one
  if (t.fell) was = null // the blow that ends it has fallen
  if (!future?.turns.length) { if (was && t.busy) { ice(t, was.rubble, was.me); for (const c of was.falls) band(t, c, 1); for (const c of was.bays) bay(t, was.me, c) } sc.doomed(new Set()); if (t.begins || !t.busy) for (const id of ['me', 'him']) sc.aims(id, []) /* hers begins, or it is over: they lie down again. While a turn plays they stay as they are */; if (t.begins) fires(t, v) /* its button is as high as it will be from the first */; return }
  if (!t.over) foes = new Map(v.foes.map((q) => [q.id, { ...q, size: q.size ?? q.hull }]))
  const now = future.seen, turn = future.turns[0], dim = dims(turn, t.held ? null : t.focus)
  if (now.him) captain(t, now.him, turn); says(t, now); still(t, rules, now); if (now.him?.end?.id === 'onecable') cable(t, now, turn)
  ahead(t, future); plan(t, future, idles(t, now), dim); crossed = [...struck, ...signs(t, future, t.seen.ships?.some((q) => q.id === t.held) ? undefined /* it says itself what it does, where it is held */ : remains(t), dim)]; const own = senders(t, turn); stopping(t, future, own); could(t); weighs(t, own, now, turn); thence(t); meets(t, now, turn); if (now.him) grapples(t, future, breaks(t), { me: !rules.gripped(t.state), him: !rules.gripped(t.state.him) })
  const shot = new Map(); for (const h of turn.shots.flatMap((s) => s.hits).concat(turn.bumps)) if (h.to === 'me' && h.bay >= 0 && (h.dmg || h.lost)) shot.set(h.bay, { lost: h.lost || shot.get(h.bay)?.lost })
  const leaves = (c) => leaving(c, turn)
  const first = early(t); for (const c of [...now.me.bays, now.me.tube]) bay(t, now.me, leaves(c), shot.get(c.bay), HERS, first)
  if (turn.over !== 'lost') { soon(t, now.me, future.turns[1], !t.atEnd, shot, !!ramming(future)); rams(t, future) }
  if (now.ships?.some((q) => q.gun)) loose(t, now, firing(t)); if (now.me.tube.holds === 'ball') balls(t, future)
  tries(t, now); overboard(t, now.me, bodies(now), HERS); overboard(t, now.him, bodies(now), THEIRS, true); seams(t, now, [HERS, THEIRS]); rounds(t, now, turn, dim); bars(t, now)
  for (const [side, o] of [['port', -1], ['starboard', 1]]) if (now.me.full?.[side]) { for (let k = -3; k <= 3; k++) sc.high.line([sc.flat(from(now.me, k - 0.5, o * 1.52)), sc.flat(from(now.me, k + 0.5, o * 1.52))], now.me.fires ? 10 : 6, GOLD, now.me.fires ? 1 : 0.7, { y: sc.UP + 0.4 }); if (t.focus === 'me' || now.me.bays.some((c) => c.side === side && `bay:${c.bay}` === t.focus)) t.tag(sc.flat(from(now.me, -4.3, o * 1.5)), 0, '+1 each', 'fullside') }
  if (now.him) { const all = !t.over && !t.held && (t.flank || now.him.easy) && !turn.over ? sums(t) : null; armor(t, now.him, false, all && t.flank, all); armor(t, now.me, true, null, null, turn); if (all) sinkable(t, now.him, all) }
  // whom she comes down on is marked even when she is lost before she goes
  const goes = future.turns.at(-1).over === 'lost' && rules.afloat ? coming(rules, rules.afloat(future.state), 2) : future
  for (const q of now.foes) foe(t, q, turn, goes)
  due(t, v, future); falls(t, v, future); fires(t, v); ways(t)
}
/** No two labels over each other: each stands on the first side of its foe where nothing else does. Whoever fires now chooses first. */
const SIDES = ['up', 'down', 'east', 'west']
function apart(t) {
  for (const e of t.root.querySelectorAll('.tag:not(.fly)')) e.style.left = e.style.top = ''
  const box = (e) => e.getBoundingClientRect(), over = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
  { const [one, two] = t.root.querySelectorAll('.tag.when'); if (two) { const a = box(one), b = box(two); two.style.visibility = over({ left: a.left - 6, right: a.right + 6, top: a.top, bottom: a.bottom }, b) || b.left < 4 || b.right > innerWidth - 4 || b.top < 4 || b.bottom > innerHeight - 4 ? 'hidden' : '' } } // the second one only where it has room (the lead, 2026-12-23: they covered each other's ends)
  const mid = t.scene.px(t.scene.flat(t.seen.me.at), t.scene.UP)[1], still = [], up = (b) => (b.top + b.bottom) / 2 < mid
  for (const e of t.root.querySelectorAll('.tag.chip')) { e.style.translate = ''; const b = box(e), q = still.find((c) => over(b, c) && Math.min(b.right, c.right) - Math.max(b.left, c.left) > 8); if (q) e.style.translate = `0 ${(up(b) ? q.top - b.bottom - 2 : q.bottom - b.top + 2).toFixed(0)}px`; still.push(box(e)) } // two long ones on neighboring bays stand one under the other; two that only touch stay in their row
  for (const e of t.root.querySelectorAll('.tag:is(.hit,.ns,.soon)')) e.style.translate = ''
  for (const e of t.root.querySelectorAll('.tag.idling')) { const q = t.scene.poly(e.dataset.at.split(',').map(Number)).map((p) => t.scene.px(p, 0)), [w, h] = [0, 1].map((i) => (Math.max(...q.map((p) => p[i])) - Math.min(...q.map((p) => p[i]))) * 1.08), s = e.firstChild; s.style.cssText = `width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;margin:${(-h / 2).toFixed(0)}px 0 0 ${(-w / 2).toFixed(0)}px;animation-delay:${-Math.round(performance.now() % 1900)}ms` } // it breathes on where it was, however often the board is drawn anew
  for (const e of t.root.querySelectorAll('.tag.fullside')) { e.style.translate = ''; const b = box(e), q = still.find((c) => over(b, c)); if (q) e.style.translate = `${(q.left - b.right - 4).toFixed(0)}px 0` } // beside the bays, not on them
  // What she loses gives way to nothing: on a bay with somebody at her rail the chip stands on her deck, and the number moves inward from it (a fresh player, 2026-12-22: a -4 under the label of a Tug)
  for (const e of [...t.root.querySelectorAll('.tag:is(.hit,.soon)')].sort((a, b) => box(a).top - box(b).top)) { const b = box(e), way = up(b) ? 1 : -1; let by = 0; for (let k = 0; k < 6; k++) { const q = still.find((c) => over({ left: b.left, right: b.right, top: b.top + by, bottom: b.bottom + by }, c)); if (!q) break; by = way > 0 ? q.bottom - b.top + 1 : q.top - b.bottom - 1 } if (by) e.style.translate = `0 ${by.toFixed(0)}px`; still.push(box(e)) }
  for (const e of t.root.querySelectorAll('.tag.ns')) { const b = box(e); let by = 0; for (const q of still) if (over({ left: b.left, right: b.right, top: b.top + by, bottom: b.bottom + by }, q)) by = up(b) ? q.top - b.bottom - 1 : q.bottom - b.top + 1; e.style.translate = by ? `0 ${by.toFixed(0)}px` : '' } // the numbers of the shots give way outward
  // what is written at a small ship or a torpedo stands outward of the bays, and nothing of it over anything else
  for (const e of [...t.root.querySelectorAll('.tag:is(.runs,.own,.work)')]) { e.style.marginTop = ''; if (e.classList.contains('own')) { e.classList.remove('up'); e.classList.toggle('up', up(box(e))) } const b = box(e), out = up(b); let by = 0; for (let k = 0; k < 6; k++) { const q = still.find((c) => over({ left: b.left, right: b.right, top: b.top + by, bottom: b.bottom + by }, c) > 6); if (!q) break; by = out ? q.top - b.bottom - 1 : q.bottom - b.top + 1 } if (by) e.style.marginTop = `${by.toFixed(0)}px`; still.push(box(e)) }
  const rims = []; for (const e of t.root.querySelectorAll('.tag.needs[data-rim]')) { e.classList.remove(...SIDES, 'tight', 'low'); e.style.marginTop = e.style.marginLeft = ''; const aside = innerWidth - 6 - box(e).right; if (aside < 0) e.style.marginLeft = `${aside.toFixed(0)}px`; const b = box(e), way = b.top < innerHeight / 2 ? 1 : -1; let by = 0; for (let k = 0; k < 6; k++) { const q = rims.find((c) => over({ left: b.left, right: b.right, top: b.top + by, bottom: b.bottom + by }, c)); if (!q) break; by = way > 0 ? q.bottom - b.top + 2 : q.top - b.bottom - 2 } if (by) e.style.marginTop = `${by.toFixed(0)}px`; rims.push(box(e)) } // who lies outside the picture: one name under the other
  const all = [...t.root.querySelectorAll('.tag.needs:not([data-rim])')], taken = [...t.root.querySelectorAll('.tag:is(.hit,.ns,.soon,.ramnext,.chip,.line,.runs,.own,.work,.armor,.when,.fullside,.needs[data-rim]), .tb-first:not(:empty)')].map(box), bar = [...t.root.querySelectorAll('.tb-top > *, .tb-left > *, .tb-right > *, .tb-hand .card, .tb-hand .card .thing, .tb-info:not([hidden])')].map(box)
  const ships = t.seen.foes.map((q) => { const [x, y] = t.scene.px(t.scene.flat(q.at), 4), r = q.cells.length > 1 ? 20 : 12; return { left: x - r, right: x + r, top: y - r, bottom: y + r } })
  for (const e of all.sort((a, b) => !!b.querySelector('.now') - !!a.querySelector('.now'))) {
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
const FIRST = ['less', 'ramnext', 'chip', 'able', 'then', 'when', 'needs', 'work', 'runs', 'own', 'line', 'soon', 'ns', 'armor', 'fullside'], rank = (e) => { const i = FIRST.findIndex((c) => e.classList.contains(c)); return i < 0 ? 99 : i || (/^(me|him)$/.test(e.dataset.of) ? 0.5 : 0) } // the number of a small ship stands at it, and that of a great one gives way along her or him (act 2 by hand, 2026-12-23: his "2 of 4" pushed the −1 of her Corvette onto her bow, and End turn cost no hull)
let stood = null // where each button on the board stood while nobody pointed at it: { state, at: key -> [x, y] }
function clear(t) {
  const phone = t.root.classList.contains('phone'), room = { left: 4, top: 4, right: innerWidth - 4, bottom: innerHeight - 4 }, plain = (b) => ({ left: b.left, right: b.right, top: b.top, bottom: b.bottom })
  const whole = (e) => [e, ...e.querySelectorAll('b,i,em,span,u,q')].map((q) => q.getBoundingClientRect()).filter((b) => b.width > 1 && b.height > 1).map(plain).reduce((a, b) => ({ left: Math.min(a.left, b.left), right: Math.max(a.right, b.right), top: Math.min(a.top, b.top), bottom: Math.max(a.bottom, b.bottom) }), { left: 1e9, right: -1e9, top: 1e9, bottom: -1e9 })
  const stand = [...t.root.querySelectorAll('.tb-top > *, .half.first q, .tb-left > section > *, .tb-right > *, .tb-hand .card, .tb-hand .card .thing /* what stands on a lift stands higher than the lift */, .tb-hand .piles, .tb-info:not([hidden]), .tb-first:not(:empty), .tb-guide')].map((e) => plain(e.getBoundingClientRect())).filter((b) => b.right > b.left)
  const { px, poly, UP } = t.scene, hulls = [t.seen.me, t.seen.him].filter(Boolean).map((g) => { const pts = g.cells.flatMap((c) => poly(c).flatMap((q) => [px(q, 0), px(q, UP)])), [u, v] = [0, 1].map((i) => pts.map((p) => p[i])); return { left: Math.min(...u), right: Math.max(...u), top: Math.min(...v), bottom: Math.max(...v) } }) // what he does stands on neither of them
  const all = [...t.root.querySelectorAll('.tag:not(.fly)')].filter((e) => e.style.visibility !== 'hidden' && !e.matches('.quiet:not([data-rim])') && (e.textContent.trim() || e.querySelector('.ic') /* a sign without a number is one as well: "way blocked" lay on her Fighters, that blocked it (act 2 by hand, 2026-12-23) */)).sort((a, b) => rank(a) - rank(b)), boxes = all.map(whole), moves = []
  /** The nearest free place for this box, not farther off than `far`: { x, y, bad: how much of it still lies on something }. */
  const seek = (r, far, more = []) => { const there = more.length ? [...stand, ...more] : stand
    const wide = r.right - r.left, high = r.bottom - r.top, rail = 3, inside = ([x, y]) => [Math.max(room.left - r.left, Math.min(room.right - r.right, x)), Math.max(room.top - r.top, Math.min(room.bottom - r.bottom, y))]
    let [x, y] = inside([0, 0]), open = [], best = null; const been = new Set()
    for (let n = 0; n < 60; n++) {
      const on = there.filter((q) => Math.min(q.right, r.right + x) - Math.max(q.left, r.left + x) > rail && Math.min(q.bottom, r.bottom + y) - Math.max(q.top, r.top + y) > rail), bad = on.reduce((k, q) => k + (Math.min(q.right, r.right + x) - Math.max(q.left, r.left + x)) * (Math.min(q.bottom, r.bottom + y) - Math.max(q.top, r.top + y)), 0) / (wide * high)
      if (!best || bad < best.bad - 0.05) best = { bad, x, y }; if (!on.length) break; const q = on[0]
      for (const to of [[x, q.top - r.bottom - 1], [x, q.bottom - r.top + 1], [q.left - r.right - 1, y], [q.right - r.left + 1, y]].map(inside)) { const k = to.map(Math.round).join(); if (!been.has(k) && Math.hypot(...to) < far) { been.add(k); open.push(to) } }
      if (!open.length) break; open.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); [x, y] = open.shift()
    } return best
  }
  const small = bodies(t.seen).filter((q) => q.id !== 'me' && q.id !== 'him').map((q) => t.scene.framed(q.id)).filter(Boolean).concat(crossed.map(([[x, z], up, r]) => { const [a, b] = [px([x - r, z - r], up), px([x + r, z + r], up)]; return { left: Math.min(a[0], b[0]), right: Math.max(a[0], b[0]), top: Math.min(a[1], b[1]), bottom: Math.max(a[1], b[1]) } })) // and no number and no button on a ship or on a cross (the lead, 2026-12-23, letter 42: "no sign covers a ship")
  // The button that is pointed at stays under the pointer, and all else gives way to it. (A stranger, 2026-12-23: the ×2 "slid from under my pointer, the press did nothing, I ended the turn: no win". What it showed took its place.)
  const button = (e) => e.querySelector('button[data-key]'), mid = (e) => { const b = button(e).getBoundingClientRect(); return [(b.left + b.right) / 2, (b.top + b.bottom) / 2] }, on = all.findIndex((e) => button(e)?.dataset.key === t.over), at = on >= 0 && stood?.state === t.state && stood.at.get(t.over)
  if (at) { const [e] = all.splice(on, 1), [r] = boxes.splice(on, 1), [x, y] = mid(e).map((v, i) => at[i] - v); moves.push([e, x, y]); stand.push({ left: r.left + x, right: r.right + x, top: r.top + y, bottom: r.bottom + y }) }
  boxes.forEach((r, i) => {
    if (r.right < r.left) return; const late = all[i].classList.contains('soon'); let best = seek(r, late ? 40 : phone ? 110 : 170, all[i].classList.contains('line') ? hulls : all[i].matches('.less,.ramnext,.work,.runs,.able,.then,.stuck') ? small : [])
    // what comes next turn stays at its bay: first without the name, which a tap and the rows still give, and then the dashes alone
    if (late && best.bad > 0.1) { all[i].classList.add('bare'); r = whole(all[i]); best = seek(r, 40); if (best.bad > 0.1) { all[i].style.visibility = 'hidden'; return } }
    if (all[i].matches('.when ~ .when') && Math.hypot(best.x, best.y) > 14) { all[i].style.visibility = 'hidden'; return } // off its arrow it says nothing
    if (best.x || best.y) moves.push([all[i], best.x, best.y]); stand.push({ left: r.left + best.x, right: r.right + best.x, top: r.top + best.y, bottom: r.bottom + best.y })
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
/** The way of what lies in a bay or in the tube at a bow. It leaves from where that ship lies when the turn is over, and the way itself says which way that is. A Spread leaves as three, side by side: three lines, and one number where the first of them meets somebody. */
function courses(t, g, c, mine, held = false) { // held: it is still in the hand, and where it goes is what one looks for
  const hit = c.run.find((l) => l.meets), told = hit && c.runs.findIndex(({ run }) => run.some((l) => l.in === hit.in && l.meets)), face = ((g.then?.face ?? g.face) + { port: 3, bow: 0, starboard: 1 }[c.side]) % 4
  c.runs.forEach(({ at, run }, i) => track(t, { at, face, mine, open: mine && !hit && !c.windows?.some((w) => w.in), held, run: run.map((l) => (!l.meets ? l : i === told ? { ...l, n: hit.n } : { ...l, meets: null })) }))
}
/** Where a space of a great ship lies when the turn is over. */
const goes = (t, { at, facing: [a, b], then }, [x, y]) => { const [p, q] = t.scene.g.dirs[then.face], u = (x - at[0]) * a + (y - at[1]) * b, o = (y - at[1]) * a - (x - at[0]) * b; return [then.at[0] + u * p - o * q, then.at[1] + u * q + o * p] }
/** A card over her that puts other things into her bays: what will lie in each, faintly, there where it will lie. (The order of 2026-12-24, Barrel Roll.) */
function moved(t, now) {
  const { flat, poly, high, UP } = t.scene, lies = (c) => c.card ?? c.id ?? c.empty ?? ''
  for (const c of now.me.bays) if (lies(c) !== lies(t.seen.me.bays[c.bay])) { for (const q of c.cells) high.poly(poly(q, 0.9), INK.space, 0.62, UP + 0.25); if (lies(c)) t.tag(flat(c.at), UP + 6, small(lies(c)), `cominto${c.empty ? ' spent' : ''}`) }
  t.smalls?.now(now.me.bays.filter(lies).map((c) => `her:${lies(c)}`)) // they are wanted now
}
/** A card over a bay, before it is laid. A torpedo: its way for three turns, and which of the ways he can take lead him into it. A gun: the spaces it comes to this turn, and fainter next turn. (The lead, 2026-12-23.) */
function tries(t, now) {
  const [what, , b] = (t.over ?? '').split(':'), c = what === 'card' ? b === 'bow' ? now.me.tube : now.me.bays[b] : null, { flat, low, high, poly, UP } = t.scene; if (b === 'me') moved(t, now); if (!c) return
  if (c.run) { // it leaves from where she lies then and not from where she lies now, and whom it hits is marked itself, there where one sees it (the lead, 2026-12-23, letter 41: a stranger laid it by the mark of where the Chaser goes, and she had gone two on)
    const { me } = now, { then } = me, next = c.cells.map((q) => goes(t, me, q)), whom = bodies(now).find((q) => q.id === c.run.find((l) => l.meets)?.meets)
    if (String(then.at) !== String(me.at) || then.face !== me.face) { t.outline(low, then.cells, HERS, 0.55, { w: 1.6, dash: 7, y: 1.1 }); t.outline(low, next, HERS, 0.9, { w: 2.6, y: 1.2, wash: 0.16 }) }
    if (whom) t.outline(whom.great || whom.id === 'him' ? high : low, whom.cells, HERS, 1, { w: 3.4, y: whom.id === 'him' ? UP + 0.6 : 1.2, wash: 0.12 }); courses(t, me, c, true, true)
  }
  const there = new Set() // to port and to starboard he comes to lie on the same spaces: said once
  const sure = c.run?.find((l) => l.meets === 'him')?.in; if (c.windows?.some((w) => w.in !== sure)) /* it is in him in that turn whatever he does: its way says so */ for (const w of c.windows) if (w.in && w.by) { const { cells } = now.him.cone.find((q) => q.by === w.by), key = `${cells.map(String).sort()} ${w.n} ${w.in}`; if (there.has(key)) continue; there.add(key); t.outline(low, cells, HERS, 1, { w: 3.4, y: 1.2, wash: 0.14 }); t.tag(flat(cells[Math.floor(cells.length / 2)]), 4, `${w.n}<i>in ${w.in}</i>`, 'runs') }
  for (const { in: n, cells } of (c.reach ?? []).toReversed()) { for (const q of cells) low.poly(poly(q, 0.94), GOLD, n > 1 ? 0.08 : 0.2, 0.5); t.outline(low, cells, GOLD, n > 1 ? 0.45 : 0.95, { w: n > 1 ? 1.6 : 2.6, dash: n > 1 ? 7 : 0, y: 1.1 }) }
}
/** Fire is pointed at, before it is pressed or afterwards. */
const atFire = (t) => t.over === 'fire' || t.focus === 'fire'
/** Her guns that go off, each with its line to the one it hits, and turned toward it: while Fire is pointed at, and as long as it is ordered. How far each comes, and those that have nobody, only while one points. His the same way: he needs no order for it that one could see, so whoever of his will hit somebody looks there. */
function rounds(t, now, turn, dim) {
  const hers = now.me.fires ? volley(turn, 'me') : [], his = now.him ? volley(turn, 'him') : []
  lines(t, hers, 'me', turn.after.me, atFire(t), dim); lines(t, his, 'him', turn.after.him, t.focus === 'him', dim); t.scene.aims('me', aims(t, 'me', hers), t.seen.me.fires); if (now.him) t.scene.aims('him', aims(t, 'him', his)); if (atFire(t)) stopped(t, now, turn)
}
/** This gun has nobody to fire at: the spaces it looks over, and the rubble that ends them. */
function stopped(t, { me, rubble }, turn) {
  const { low, high, flat, poly, S, UP } = t.scene, fired = went(turn), ice = new Set(rubble.map(String)), [a, b] = me.facing
  for (const c of me.bays) if (c.holds === 'gun' && !fired.has(c.bay)) {
    const o = c.side === 'port' ? -1 : 1, out = [-o * b, o * a], cells = c.reach?.[0]?.cells ?? [], own = new Set([...cells, ...me.cells].map(String))
    for (const q of cells) low.poly(poly(q, 0.94), GOLD, 0.07, 0.5); t.outline(low, cells, GOLD, 0.5, { w: 1.6, dash: 7, y: 1.1 })
    for (const q of [...new Set([...cells, ...c.cells].map(([x, y]) => [x + out[0], y + out[1]]).filter((q) => ice.has(String(q)) && !own.has(String(q))).map(String))].map((q) => q.split(',').map(Number))) { const [x, z] = flat(q), at = (k) => [x - out[0] * S * 0.5 + a * S * 0.42 * k, z - out[1] * S * 0.5 + b * S * 0.42 * k]; high.line([at(-1), at(1)], 5, PALE, 1, { y: UP }) }
  }
}
/** Her own ship before her loaded gun, while Fire, that gun or he is pointed at: the line of the gun ends at it, and it says so. (A player who won act 1, 2026-12-23: they won by moving it by accident.) */
function bars(t, now) {
  const { high, flat, S, UP } = t.scene, told = new Set()
  for (const [b, by] of barred(t)) if (atFire(t) || t.focus === 'him' || t.focus === `bay:${b}`) for (const id of by) {
    const q = now.ships.find((p) => p.id === id); if (!q) continue; const [x, z] = flat(now.me.bays[b].at), [u, w] = flat(q.cell), d = Math.atan2(w - z, u - x), r = S * 0.42, end = [u - Math.cos(d) * r, w - Math.sin(d) * r]
    high.line([[x, z], end], 5, GOLD, 0.9, { y: UP }); high.line([-1, 1].map((k) => [end[0] - Math.sin(d) * r * k, end[1] + Math.cos(d) * r * k]), 6, PALE, 1, { y: UP })
    if (!told.has(id)) { told.add(id); t.tag([u, w], 6, inWay([q]), `inway${t.scene.px([u, w], 6)[1] < t.scene.px([x, z], UP)[1] ? ' above' : ''}`) } // beyond the ship, so that the line is seen
  }
}
/** What keeps a thing in her bays from doing what it was laid there for, as the sign that says it. (As many are out as may be: it lies in its bay until there is room, and goes by itself then: the lead, 2026-12-23.) first: the bays whose gun is lost before it fires. */
const full = (t, c) => !t.seen.me.seals && c.waits && !c.next && c.holds === 'out' && (!t.seen.out || t.seen.out[0] >= t.seen.out[1]), lame = (t, c, first = early(t)) => (full(t, c) ? ['waits'] : c.out && !c.next && c.shut !== 'boarded' ? [t.seen.me.seals ? 'sealed' : 'blocked'] : first?.has(c.bay) ? ['early'] : c.shut === 'boarded' ? ['shut'] : [])
const leaving = (c, turn) => ({ ...c, out: !turn?.over && ['torpedo', 'mine', 'out'].includes(c.holds) })
/** The signs that stand on a bay of hers or on him, for the box of that thing. */
const tells = (t, id) => (id === gripped(t) ? holdsHer(t.state.grip) : null) /* what a thing says instead of its card's sentence */
const marked = (t, f, what) => { const [k, b] = what.split(':'), c = k === 'bay' && (b === 'bow' ? f.seen.me.tube : f.seen.me.bays[b]); return c ? lame(t, leaving(c, f.turns[0])).map((id) => ({ id })) : what === 'him' && t.root.querySelector('.tag.sinkable') ? [{ id: 'sinkable' }] : what === 'him' && t.seen.him?.bays.some((c) => typeof c.shut === 'number') ? [{ id: 'sleeps' }] : what === 'him' ? [] : ends(f, what) }
/** Of a ship of hers that this turn takes: by whom. */
const ends = (f, id) => { const by = f.seen.ships?.some((q) => q.id === id && q.mine !== false) && lostBy(f, id, WORDS); return by ? [{ id: 'torn', says: `Gone when this turn is over: ${by}.`, harm: true }] : [] }
const BESIDE = [1.35, 2.1] // spaces from his bay to its line: past his rail, and past whoever lies along it
/** What one has to act on stands on the board; what is only good to know shows when one points at the thing. (The lead, 2026-12-23, letter 36.) So what lies in her bays is seen there and has its name when she or the bay is pointed at, and what cannot leave has a bar before it.
 *  What he does this turn stands beside him and never on him, one line for each: a gun that is loaded, whatever comes out. (The lead, 2026-12-23, letter 35: "who does what, next to him and not on him, one line each".) shot: what comes at the bay this turn. */
function bay(t, me, c, shot = null, tone = HERS, first = null) {
  const sc = t.scene, o = c.side === 'port' ? -1 : 1, id = c.card ?? c.id, holds = c.holds ?? (c.id ? 'gun' : null)
  const his = tone === THEIRS, asked = t.focus === (his ? 'him' : 'me') || !his && t.focus === `bay:${c.bay}`
  if (shot && (his || !shot.lost) /* what lies in it will be lost: its frame is broken (signs.js, torn) */ || asked && !his) t.outline(sc.high, c.cells, !shot || his ? '#ffffff' /* what is done to him is white, as its number is: a red frame on his bay beside the red −1 over her own Corvette read as one thing (act 1 by hand, 2026-12-23) */ : HARM, shot ? 1 : 0.75, { w: shot ? 3.4 : 1.4, y: sc.UP + 0.3 })
  const aside = () => { const at = (k) => [c.at[0] - o * me.facing[1] * k, c.at[1] + o * me.facing[0] * k], lane = c.cells.map(([x, y]) => String([x - o * me.facing[1], y + o * me.facing[0]])); return sc.flat(c.side === 'bow' ? c.at.map((n, i) => n + me.facing[i] * 2.2) : at(BESIDE[+bodies(t.seen).some((q) => q.id !== 'him' && q.cells.some((p) => lane.includes(String(p))))])) }
  if (c.shut) for (const q of c.cells) sc.high.hatch(sc.poly(q, 0.92), '#0a0f18', 0.7, sc.UP + 0.2, { every: 11, w: 1.5 }) // its doors are shut: thin bars, and what is under them stays readable
  const lies = tone === HERS && t.seen.me.bays[c.bay]; if (c.empty || lies?.load && holds === 'gun') { if (!lies?.load && !asked) return // a gun that has fired. While the button is pointed at, the turn is shown as it goes with the gun loaded, and the button stays where it is
    const gun = c.empty ?? id, tag = t.tag(...his ? [aside(), 0] : [sc.flat(c.at), sc.UP + 6], lies?.load ? `<button data-key="load:${c.bay}" aria-label="Load the ${t.esc(aloud(short(gun)))}">${icon('load', null, { on: true })}</button>` /* a sign, and its box when one points at it (told): "Load Gun" stood over her hull in words, and nothing was said there (act 2 by hand, 2026-12-24) */ : `<i>${plussed(short(gun))}<em>empty</em></i>`, `${his ? 'line' : 'chip'} empty${lies?.load ? ' loads' : ''}`); tag.style.setProperty('--tone', cards[gun]?.tone ?? '#3f6fa8'); if (his) tag.dataset.of = c.bay; return
  }
  const sleeps = typeof c.shut === 'number'; if (sleeps) t.tag(sc.flat(c.at), sc.UP + 6, icon('sleeps', null, { turns: c.shut, on: true }), 'chip sleeps') // the turns until it is awake
  if (!id || sleeps && !asked) return
  const waits = full(t, c), stuck = c.out && !sleeps && !c.next && c.shut !== 'boarded', early = first?.has(c.bay) // it would leave, and somebody is in the way; early: it is shot out of its bay before its turn to fire comes
  const at = sc.flat(c.at), out = c.side === 'bow' ? c.at.map((n, i) => n + me.facing[i] * 0.75) : [c.at[0] - o * me.facing[1] * 0.75, c.at[1] + o * me.facing[0] * 0.75], swings = me.then && me.then.face !== me.face && !stuck /* what goes out in the turn she swings leaves from where that bay is then (a fresh player, 2026-12-23: the arrow pointed away from him, and the torpedo hit) */, dir = swings ? [c.at, out].map((q) => sc.flat(goes(t, me, q))) : [at, sc.flat(out)], moves = c.run && me.then && !swings && !stuck && String(me.then.at) !== String(me.at) /* a torpedo goes on with her before it leaves, and its way is one line from the bay on: the arrow stood straight out of the bay and the way began two spaces ahead of it (a stranger in the lesson, 2026-12-23: "I aimed at the red box and missed: she moves on and the box does not") */
  if (stuck && !waits) { const [[x, z], [u, w]] = dir, d = Math.atan2(w - z, u - x), r = sc.S * 0.34; sc.high.line(dir, 3, PALE, 0.9, { y: sc.UP + 0.4 }); sc.high.line([-1, 1].map((k) => [u - Math.sin(d) * r * k, w + Math.cos(d) * r * k]), 6, PALE, 1, { y: sc.UP + 0.5 }) }
  if (holds === 'mine' && c.lies) { // she chose how far out it lies: it stands there as it will, and the arrow goes from the bay as far as that (the lead, 2026-12-23, letter 44)
    const to = sc.flat(c.lies), f = sc.face(me.face), [u] = sc.seat(c.bay), w = o * 0.9, [mx, mz] = sc.flat(me.at), [x, z] = swings ? dir[0] : sc.flat(sc.cellUnder(...sc.px([mx + (Math.cos(f) * u - Math.sin(f) * w) * sc.S, mz + (Math.sin(f) * u + Math.cos(f) * w) * sc.S], sc.UP))) /* it is seen to begin at the mine in its bay, which stands high */, d = Math.atan2(to[1] - z, to[0] - x), on = (k) => [to[0] - Math.cos(d) * sc.S * k, to[1] - Math.sin(d) * sc.S * k]; ghosted(sc, 'mine', c.lies, me.face, tone, 0.8); const over = swings ? sc.low : sc.high; over.line([[x, z], on(0.52)], 3, tone, 0.9, { y: 1.3 }); over.tip(on(0.36), d, 17, tone, 1, 1.4)
  } else if (holds !== 'gun' && holds !== 'ball' && !stuck && !sleeps) { const y = swings ? 1.3 : sc.UP + 0.4; const way = moves ? [at, ...[c.at, out].map((q) => { const [x, y] = goes(t, me, q), [p, q2] = sc.g.dirs[me.then.face], from = c.runs[c.runs.length >> 1].at, k = (from[0] - x) * p + (from[1] - y) * q2 /* out of the middle of its bay or half a space beside it: there where its way begins */; return sc.flat(sc.cellUnder(...sc.px(sc.flat([x + p * k, y + q2 * k]), 1), sc.UP)) })] /* from the deck down to where its way begins, as one sees it */ : dir, [a, b] = way.slice(-2); sc.high.line(way, moves ? 4 : 3, tone, 0.9, { y }); sc.high.tip(b, Math.atan2(b[1] - a[1], b[0] - a[0]), 17, tone, 1, y + 0.1) }
  if (tone === HERS && !stuck && !early && t.over?.startsWith('card:') && t.over.split(':')[2] === String(c.bay)) return // the card beside it has the name; when it is let go the thing goes in, and then its name
  if (!asked && tone === HERS && stuck && !waits) { const e = t.tag(at, sc.UP + 6, icon(lame(t, c, first)[0], null, { on: true }), `chip stuck${shot?.lost ? ' struck' : ''}`); e.style.setProperty('--tone', '#3f6fa8'); e.dataset.bay = c.bay } // an order is spent, and nothing will go: that is said unasked (act 1 by hand, 2026-12-23: the torpedo lay a turn behind her own Corvette, and a thin white line was all there was)
  if (!asked) return // what goes for her there has its cross (signs.js), and its name where one points
  const tag = t.tag(...his ? [aside(), 0] : [at, sc.UP + 6], `<i><span>${short(id)}</span></i>${his ? '' : lame(t, c, first).map((q) => icon(q, null, { on: true })).join('')}${holds === 'gun' && c.n ? `<b>${c.n}</b>` : ''}`, `${his ? 'line' : 'chip'} ${holds}${shot ? ' struck' : ''}${shot?.lost ? ' gone' : ''}`), late = sc.until(tone === THEIRS ? 'him' : 'me', c.bay); tag.style.setProperty('--tone', cards[id]?.tone ?? '#3f6fa8'); if (his) tag.dataset.of = c.bay
  if (late) tag.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: late * 1000, fill: 'backwards' }) // the thing itself is seen going in, and then its name
}
/** Which of her bays is hit in the turn after this one, as things stand: the rows at the left say the side and no more (a stranger, 2026-12-23). Dashed and pale beside what is hit now.
 *  bare: the frames stand there unasked, and for how much is told at End turn; a bay that is hit now has its own already (the lead, 2026-12-24, letter 53: "What will hit her should be seen on HER"). */
function soon(t, me, turn, bare = false, now = new Map(), ram = false) {
  const sc = t.scene, hits = new Map(), ends = new Map(), body = new Map(turn ? bodies(turn.before).map((q) => [q.id, q]) : []), named = (h) => { const q = body.get(h.by); return h.by === 'him' ? 'gun' : q ? cards[q.card]?.name ?? called(q.kind, WORDS) : called(h.by, WORDS) }, by = (l) => ` <i>${plussed([...new Set(l)].join(', '))}</i>`
  for (const h of (turn?.shots ?? []).flatMap((s) => s.hits).concat(turn?.bumps ?? [])) if (h.to === 'me' && h.bay >= 0) { const q = hits.get(h.bay) ?? [0, null, []]; hits.set(h.bay, [q[0] + (h.dmg || 0), h.lost ? cards[h.card]?.name ?? h.card : q[1], [...q[2], named(h)]]) } else if (h.to === 'me' && h.dmg && h.cell && turn.before.me) { const m = turn.before.me, side = (h.cell[0] - m.at[0]) * m.facing[0] + (h.cell[1] - m.at[1]) * m.facing[1] > 0 ? 'bow' : 'stern', q = ends.get(side) ?? [0, []]; ends.set(side, [q[0] + h.dmg, [...q[1], named(h)]]) }
  if (!ram /* it has its own sign, where they meet */) for (const e of turn?.events ?? []) if (e.t === 'ram') { const n = e.by === 'both' || e.to === 'me' ? e.dmg : e.cost, side = e.by === 'both' || e.to === 'him' ? 'bow' : e.side, q = ends.get(side) ?? [0, []]; if (n) ends.set(side, [q[0] + n, [...q[1], 'ram']]) }
  const all = (turn?.shots ?? []).flatMap((s) => s.hits).concat(turn?.bumps ?? []), cls = `soon${t.focus && (/^(me$|him$|bay:)/.test(t.focus) || all.some((h) => h.to === 'me' && h.by === t.focus)) ? '' : ' bare'}` // the number stands on her; whose it is stands in the rows at the left, and there when one points at her or at who brings it (letter 36)
  // her ends, and a side that is rammed: the whole of that edge, dashed (a stranger on a phone, 2026-12-23: "next turn -7" said how much and not from where)
  const EDGE4 = { bow: [[3.6, -1.4], [3.6, 1.4]], stern: [[-3.6, -1.4], [-3.6, 1.4]], port: [[-3.4, -1.6], [3.4, -1.6]], starboard: [[-3.4, 1.6], [3.4, 1.6]] }, mid = { bow: [2.8, 0], stern: [-2.8, 0], port: [0.9, -0.5], starboard: [0.9, 0.5] }
  for (const [side, [n, who]] of ends) { sc.high.line(EDGE4[side].map(([a, o]) => sc.flat(from(me, a, o))), bare ? 3 : 4, HARM, 0.9, { dash: 9, y: sc.UP + 0.45 }); if (!bare) t.tag(sc.flat(from(me, ...mid[side])), sc.UP + 6, `next <b>−${n}</b>${by(who)}`, cls) }
  for (const [b, [n, lost, who]] of hits) { const c = me.bays[b], o = c.side === 'port' ? 1 : -1; if (!n && !lost || bare && now.has(b)) continue; t.outline(sc.high, c.cells, HARM, 0.75, { w: 2, dash: 7, y: sc.UP + 0.35 }); if (bare) continue; const k = c.id || c.card ? 0.8 : 0; t.tag(sc.flat([c.at[0] - o * me.facing[1] * k, c.at[1] + o * me.facing[0] * k]), sc.UP + 6, `next <b>${n ? `−${n}` : `${plussed(lost)} lost`}</b>${by(who)}`, cls) } // a number is what the hull loses, as in the list and under End turn; what takes it for her has its name (the lead, 2026-12-23, letter 41)
}
/** The ram of the turn after this one, as long as an order of this turn still changes it, or it costs her nothing; what else it takes off her stands in its dashes at her end (soon). */
const ramming = (f) => { const r = f.turns[0]?.over || !rules.ramNext ? null : rules.ramNext(f.state); return r && (r.open || !r.her) ? r : null }
const ramSays = (r) => { const off = [[r.her, 'her'], [r.his, 'his']].filter(([n]) => n).map(([n, whose]) => `${n} off ${whose} hull`).join(', '), goes = r.by === 'both' ? 'they meet bow to bow' : r.by === 'me' ? `she goes into his ${END_OF[r.side]}` : `he goes into her ${END_OF[r.side]}`; return { says: `${r.sure ? 'Next turn' : 'Unless he swings,'} ${goes}${r.sure ? '' : ' next turn'}${off ? `: ${off}` : ''}.`, more: r.open ? 'It can still be changed this turn.' : '' } }
const END_OF = { port: 'port side', starboard: 'starboard side', bow: 'bow', stern: 'stern' }
/** It stands where they will meet, dashed like all that comes next turn: what it takes off her in red, and off him pale. Nothing in it is red where it costs her nothing. Where both will lie then shows while End turn is pointed at. (The lead, 2026-12-24.) */
function rams(t, f) {
  const r = ramming(f), { me, him } = f.turns[1]?.after ?? {}; if (!r || !him) return
  const { high, flat, UP } = t.scene, far = ([a, b]) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), pairs = me.cells.flatMap((a) => him.cells.map((b) => [a, b])), least = Math.min(...pairs.map(far)), near = pairs.filter((p) => far(p) === least), at = [0, 1].map((i) => near.reduce((n, [a, b]) => n + (a[i] + b[i]) / 2, 0) / near.length)
  const n = (k, cls) => (k ? `<b class="${cls}">−${k}</b>` : ''), e = t.tag(flat(at), UP + 6, `${icon('ram', null, { on: true })}${n(r.her, 'hers')}${n(r.his, 'theirs')}`, `ramnext${r.her ? '' : ' good'}`); Object.assign(e.dataset, { icon: 'ram', name: 'Ram, next turn', ...ramSays(r) }) // its numbers open its box too
  if (t.atEnd) for (const g of [me, him]) t.outline(high, g.cells, g === me ? HERS : THEIRS, 0.5, { w: 1.6, dash: 7, y: UP + 0.3 })
}
/** A number on the board is pointed at, or a finger is on it: a box says what it is made of, one line for each that brings it and then who stops how much, so that it adds up (2026-12-23), and why a ram costs what it costs where that is not what the lessons taught. (The lead, 2026-12-23, letters 42 and 42b: "She is held and cannot give way: 5".) */
const taps = (t, x, y) => { const room = t.root.classList.contains('phone') ? 12 : 1, e = [...t.root.querySelectorAll('.tag:is(.less,.later,.stuck,.grips,.ramnext)')].find((q) => { const b = q.getBoundingClientRect(); return b.width && x > b.left - room && x < b.right + room && y > b.top - room && y < b.bottom + room }); return !e ? null : e.matches('.ramnext') ? 'ramnext' /* its own box, and not that of whoever lies under it as well */ : e.matches('.stuck') ? `bay:${e.dataset.bay}` /* it stands beside who blocks the way, and that bay is told */ : e.matches('.grips') ? e.dataset.of : e.matches('.later') ? 'later:him' : `less:${e.dataset.of}:${e.dataset.at}` }
function told(t, f, what) {
  if (what.startsWith('twice:')) { const k = rules.legal(t.state).find((k) => k.key === what); return k ? `<h3>×2</h3><p>The ${plussed(k.text)} this turn and ${/works twice$/.test(k.text) ? 'rests' : 'rest'} the next, for one order.</p>` : null } // pointed at, or a finger rests on it (2026-12-23: that it rests stood nowhere)
  if (what.startsWith('load:')) { const at = what.slice(5), id = t.seen.ships?.find((q) => q.id === at)?.gun?.id ?? t.state.guns?.[at]; return id ? `<h3>Load</h3><p>The ${plussed(cards[id].name)} has fired. One order loads it again.</p>` : null }
  if (what === 'later:him') return laters(t, t.seen.him?.later) || null
  const [kind, to, place] = what.split(':'), m = kind === 'less' && taken(f).marks.find((q) => q.to === to && String(q.place) === place); if (!m) return null
  const { title, lines, stops } = boxOf(f, m, WORDS, rules.gripped)
  return `<h3>${plussed(title)}<span>${amount(m)}</span></h3>${lines.map((l) => `<p class="does">${plussed(l)}</p>`).join('')}${stops ? `<p>${plussed(stops)}</p>` : ''}${to === 'me' && t.root.classList.contains('phone') ? t.account() : ''}`
}
/** What stands in the box of a thing one points at, under its text. Of a foe with a shell: whether it is open. Of a torpedo that is on its way: whether it can still turn. (The lead, 2026-12-23, letter 42b: his words.) */
const flies = (t, id) => { const f = t.seen.foes?.find((q) => q.id === id && q.shell); if (f) { const size = f.size ?? f.hull; return f.shell === 'shut' ? `Closed: ${size} break it. In the turn in which it strikes it is open, and ${size / 2} do.` : `It strikes this turn, so it is open: ${size} break it.` } const p = t.state.torps?.find((q) => `s${q.id}` === id && q.kind === 'torpedo'); return p ? (p.turns > 1 ? 'can still turn twice' : p.turns ? 'can still turn once' : 'goes straight on') : null }
/** The other great ship: his way as certain as hers and never like it, where he can lie the turn after (one of them is true), what lies in his bays, and his armor. */
function captain(t, him, turn) {
  const { high, UP } = t.scene, rests = !t.held && !t.guided && !['me', 'him'].includes(t.focus) && !t.atEnd, after = turn.after.him, swings = after && after.face !== him.face
  if (!swings) pane(t, him, PLATE, HISPANE, 1.25, rests); else { if (!rests) pane(t, { ...him, cells: [...him.cells, ...after.cells], shadow: [] }, PLATE, HISPANE, 1.25); hull(t, after, 1, PLATE, later(volley(turn, 'him'), him, 'him')) } // what he sweeps as he swings is told on whoever lies there and is crushed, and nowhere else
  const shot = new Map(); for (const h of turn.shots.flatMap((s) => s.hits).concat(turn.bumps)) if (h.to === 'him' && h.bay >= 0 && (h.dmg || h.lost)) shot.set(h.bay, { lost: h.lost || shot.get(h.bay)?.lost }) // what his armor stops marks no bay
  if (t.focus === 'him') for (const c of [...him.bays, him.tube]) if (c.run) courses(t, him, c, false)
  for (const c of [...him.bays, him.tube]) bay(t, him, { ...c, out: !turn.over && ['torpedo', 'mine', 'out'].includes(c.holds) }, shot.get(c.bay), THEIRS)
  for (const [side, o] of [['port', -1], ['starboard', 1]]) if (him.full?.[side]) for (let [k, fore] = rowsOf(him); k <= fore; k++) high.line([t.scene.flat(from(him, k - 0.5, o * 1.52)), t.scene.flat(from(him, k + 0.5, o * 1.52))], 6, THEIRS, him.fires ? 1 : 0.7, { y: UP + 0.4 }) /* a full side, as hers has its bar in gold. Whom a gun hits is told by its line: a red bar stood along every side that fires, whether it hit somebody or nobody (2026-12-24) */
}
/** Where to the cable draws each of the two when this turn ends, or, paler and where they lie then, when the next one does: two arrowheads before it. */
function draws(t, v, dim) {
  const { high, flat, UP } = t.scene
  for (const [q, k] of [[v.me, 1], [v.him, -1]]) { const [x, y] = v.him.end.way.map((n) => n * k), edge = q.facing[0] * x + q.facing[1] * y ? 3.5 : 1.5; for (const far of [0.65, 1.05]) high.line([[-0.28, -0.5], [0, 0], [-0.28, 0.5]].map(([a, b]) => flat([q.at[0] + x * (edge + far + a) - y * b, q.at[1] + y * (edge + far + a) + x * b])), 4, PALE, dim, { y: UP + 0.3 }) }
}
/** The cable of One Cable, from the middle of the one to the middle of the other: as it hangs now, and dashed as it hangs when this turn has ended. The spaces it lies over then are red, for what is small and lies there is cut; in the first turn it does not cut yet. */
function cable(t, now, turn) {
  const { high, low, flat, poly, UP } = t.scene, end = now.him.end, next = turn.after.him?.end; if (end.line) high.line([flat(now.me.at), flat(now.him.at)], 4, PALE, 0.95, { y: UP + 0.2 })
  if (end.way || next?.way && !turn.over) draws(t, end.way ? now : turn.after, end.way ? 0.95 : 0.55)
  if (!next?.line || turn.over) return; high.line([flat(turn.after.me.at), flat(turn.after.him.at)], 3, PALE, 0.8, { y: UP + 0.2, dash: 10 }); if (end.line) for (const c of next.line) low.poly(poly(c, 0.92), HARM, 0.3, 1)
}
/** What stands between a great ship and whatever comes: one plate for each point of armor, along the side it lies on, and none behind. Bright are those that stop something this turn, and only what is lost has a color.
 */
/** What is on its way to her and what of hers can still stop it: `stops` of the rules, read once for a state, bit by bit in a quiet moment, and what is left of it at once when it is asked for. */
let come = null
const reads = (t) => { if (come?.state !== t.state) come = { state: t.state, it: rules.stopping(t.state), all: null }; if (!come.all) { const r = come.it.next(); if (r.done) come.all = r.value } return come.all }
const comes = (t) => { if (t.guided || t.busy) return []; while (!reads(t)); return come.all }
const mine = (d, uid) => d.ship === uid || d.card === uid
/** What would be left of each with the ship or the card that is held or pointed at, in the bay under the pointer or in its best. */
const remains = (t) => { const uid = t.held ?? t.near ?? t.focus, out = new Map(); if (uid) for (const q of comes(t)) { const d = q.by.find((d) => mine(d, uid) && (!t.over?.startsWith('card:') || d.keys[0] === t.over)); if (d) out.set(q.id, d.left) } return out }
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
  for (const c of all) { if (c.id === gripped(t)) { named.add(c.id); continue } /* its frame says it (../board/grapple.js) */ const g = at(c), up = c.id === 'him', sum = c.n, says = sum || c.other && HOWS[c.other.how](c.other) || (sum === 0 ? '0' : q.loot && c.lost ? icon('torn', null, { on: true, harm: true }) : ''); if (!g) continue; if (!t.held) t.outline(up ? high : low, g.cells, HERS, 0.95, { w: 3, y: up ? UP + 0.5 : 1.4, wash: 0.2 }); if (t.over === c.key) { named.add(c.id); continue } const ends = up ? '' : stopped(stops.get(c.id)), foe = t.seen.foes.find((f) => f.id === c.id), on = [q.work ?? []].flat().some((w) => w.to === c.id), text = `${sum && foe?.size ? `${Math.min(foe.size, (foe.reached ?? 0) + sum)} of ${foe.size}` /* with what reaches it already */ : says}${says && ends ? ', ' : ''}${ends}`; if (text && !on /* what it does there stands there */) { tell(g, up, text, up ? c.key : straight(t, q.id, c.id) ?? c.key); if (!up) named.add(c.id) } }
  for (const [id, is] of stops) if (id !== 'guns' && !named.has(id)) tell(at({ id }), false, stopped(is), straight(t, q.id, id)) // what it stops by lying in its way
}
/** A card or a ship in hand, or under the pointer: what it can stop lights up, and the bays from which it does. That is what the card does, and no advice. (The lead, 2026-12-23: a run was lost to a torpedo with Fighters in hand.)
 *  And what comes, or End turn when it costs hull: each of hers that can still stop it lights up, and nothing says which. */
function stopping(t, future, own) {
  const { low, high, flat, UP } = t.scene, uid = t.held ?? t.near ?? asked(t)?.id, bays = t.seen.me.bays, cards = new Map() /* true: it is lost for it */, bright = (cells, w = 4, lost = false) => t.outline(high, cells, HERS, lost ? 0.7 : 1, { w: lost ? 2 : w, y: UP + 0.5, dash: lost ? 7 : 0 })
  if (uid) {
    const ways = comes(t).flatMap((q) => q.by.filter((d) => mine(d, uid)).map((d) => ({ ...d, id: q.id }))), at = new Map()
    for (const id of new Set(ways.filter((d) => !d.lost).map((d) => d.id))) { const q = id === 'guns' ? { cells: t.seen.him.bays.filter((c) => c.holds === 'gun' && !c.shut).flatMap((c) => c.cells) } : bodies(t.seen).find((b) => b.id === id); if (q) { t.outline(low, q.cells, HERS, 1, { w: 6, y: 1.6 }); for (const c of q.cells) low.poly(t.scene.poly(c, 0.94), HERS, 0.32, 1) } }
    for (const d of ways) if (d.bay !== undefined && !(d.lost && d.keys.length > 1) && (at.get(d.bay)?.rank ?? 9) > (d.lost ? 5 : d.left)) at.set(d.bay, { rank: d.lost ? 5 : d.left, key: d.keys[0], says: d.lost ? 'takes the hit' : d.left ? `leaves ${d.left}` : 'stops it' /* the lead's words, 2026-12-23 */ })
    for (const side of [[0, 1, 2], [3, 4, 5]]) for (let i = 0; i < 3; i++) { // bays beside each other that do the same say it once
      const q = at.get(side[i]); if (!q) continue; let j = i; while (j < 2 && at.get(side[j + 1])?.says === q.says) j++
      const own = side.slice(i, j + 1).map((b) => bays[b]); if (q.rank < 5) for (const c of own) bright(c.cells); const o = side[0] ? 1 : -1, [u, v] = [0, 1].map((k) => own.reduce((n, c) => n + c.at[k], 0) / own.length), [a, b] = t.seen.me.facing
      t.tag(flat([u - o * b * 1.15, v + o * a * 1.15]), UP, q.says, `stopsit${q.rank < 5 ? '' : ' hit'}`).dataset.gives = side.slice(i, j + 1).map((b) => at.get(b).key).join(' '); i = j
    }
  } else if (t.could || t.focus || t.atEnd || gripped(t)) {
    if (t.atEnd) for (const q of lazy(t)) t.outline(low, [q.cell], HERS, 1, { w: 6, y: 1.6, wash: 0.3 })
    // who of his could bring more next turn, and how much each (the lead's letters 29 and 42, 2026-12-23)
    const sure = new Set((future.turns[1]?.events ?? []).filter((e) => e.t === 'hit' && e.to === 'me').map((e) => (cards[e.by] ? 'guns' : e.by)).concat(future.turns[1]?.events.some((e) => e.t === 'ram') ? 'ram' : [])) /* it is on its way already, and is told as that */
    if (t.atEnd && t.seen.him) for (const [id, n] of (rules.loomed(t.state)?.by ?? []).reduce((m, q) => m.set(q.id, (m.get(q.id) ?? 0) + q.hull), new Map())) if (n && !sure.has(id)) /* what comes through to her hull, so that all of them add up to `most` */ { const him = t.seen.him, guns = id === 'guns' && him.bays.filter((c) => c.holds === 'gun' && !c.shut), q = guns ? { at: him.at, cells: guns.flatMap((c) => c.cells) } : id === 'ram' ? { at: from(him, 3, 0), cells: [-1, 0, 1].map((o) => from(him, 3, o)) } : bodies(t.seen).find((b) => b.id === id); if (!q?.cells?.length) continue; const up = guns || id === 'ram'; t.outline(up ? high : low, q.cells, HARM, 0.75, { w: 2, dash: 7, y: up ? UP + 0.5 : 1.6 }) /* in dashes, as all that comes next turn: full, it looked like a blow of this one (2026-12-24) */; t.tag(flat(q.at), up ? UP + 6 : 4, `could bring <b>${n}</b>`, 'most', true) }
    const ways = (t.could ? [{ by: t.could }] : comes(t).filter((q) => (q.id === 'guns' ? 'him' : q.id) === t.focus || t.atEnd && q.hurts > 0 || gripped(t) && [gripped(t), 'ram'].includes(q.id) /* as long as a Grapple is at her, whoever could free her is lit without being asked (the lead, 2026-12-23, letter 46) */)).flatMap((q) => q.by).filter((d) => !(d.lost && d.keys.length > 1)).sort((a, b) => !!a.lost - !!b.lost), lit = new Set() // what stops it before what is lost for it: a bay and a card are lit once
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
/** At her bow, where she is pointed at: that a swing does not happen. What a ram costs is a number like every other (signs.js). */
function meets(t, now, turn) {
  const { flat, UP } = t.scene, swing = now.me.orders.some((o) => o.in === 1 && o.by === 0 && /swing$/.test(o.text)) && t.state.helm?.by
  if (swing && t.focus === 'me') t.tag(flat(from(now.me, 2.2, swing * 2.6)), UP, 'no swing', 'ram both')
}
/** The table asks: does the board change when this card is pointed at; which ship is in the hand after this order; what does the finger find first. */
/** The Grapple that is at her, by its id; and whether what is held or pointed at can break it, or anybody while nothing is. */
const gripped = (t) => (t.seen.him && clawAt(t.seen)?.id) ?? null
let broke = null; const breaks = (t) => { if (t.could) { if (broke?.could !== t.could) broke = { could: t.could, is: t.could.some((d) => coming(rules, d.keys.reduce((s, k) => rules.step(s, k).state, t.state), 1).turns[0].gone.some((e) => e.id === gripped(t) && e.why !== 'spent')) }; return broke.is }
  const uid = t.held ?? t.near ?? asked(t)?.id, q = comes(t).find((q) => q.id === gripped(t)); return !!q?.by.some((d) => !uid || mine(d, uid)) }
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
  if (stop && (stop[0] === on || !hits)) return says(stop[1]); if (hits) { const foe = f.seen.foes.find((o) => o.id === work[0].to); return work[0].to === 'him' ? '' /* his side says how much of it goes through, with this one (signs.js): "−1" stood here where his armor takes it all */ : foe?.ends === 'destroyed' ? 'breaks' : foe?.size && !turn.events.some((e) => e.t === 'hit' && e.to === foe.id && e.dmg) ? `${foe.reached} of ${foe.size}` : `−${hits}` } const [w] = work; return w ? w.how === 'clear' ? says(0) : HOWS[w.how]?.(w) ?? null : null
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
function armor(t, g, mine, points = null, all = null, turn = null) {
  if (!g.armor) return
  const { high, flat, UP } = t.scene, [aft, fore] = rowsOf(g), last = (a) => (a > 0 ? fore : aft), tone = mine ? EDGE : PLATE, at = { port: [0, -1], starboard: [0, 1], bow: [1, 0], stern: [-1, 0] }
  for (const [side, [a, o]] of Object.entries(at)) {
    const { armor: n, plates = 0, reached, through, hull, takes, off = 0 } = g.armor[side], used = Math.min(n, reached), gap = side === 'bow' ? space(t, g) : 9, deck = side === 'bow' && (gap < 2 || fronted(t, g)), out = side === 'bow' ? (!deck ? BOW + (g.armor.bow.of ?? 0) * THICK : 3.4 - (g.armor.bow.of ?? 0) * THICK - (n - plates) * 0.11) - 3.5 : 0.12, says = flat(gap < 5 ? from(g, 1.7, 0) : from(g, a && last(a) + a * 2, o * 2.5)) // where the bows are near each other the sum stands on the deck of whoever it is about, and so do the plates where there is no room for both, or somebody small stands before the bow: his lay over hers and was read as hers for turns (a fresh player, 2026-12-23), and one space apart they covered a Corvette, Fighters and his torpedo
    if (side === 'bow') bow(t, g, g.armor.bow, tone, mine, deck)
    const lain = !a && beside(t, g, o) // somebody lies along that side: her ships lay under six white strokes (the lead, 2026-12-23, letter 48). The lines stand on the hull itself then, inside its edge, as the plates of a bow do
    for (let i = plates; i < n; i++) { const d = lain ? -0.1 - (i - plates) * 0.1 : out + (i - plates) * 0.11, on = i >= n - used; high.line(a ? [flat(from(g, last(a) + a * (0.5 + d), -1.3)), flat(from(g, last(a) + a * (0.5 + d), 1.3))] : [flat(from(g, aft - 0.3, o * (1.5 + d))), flat(from(g, fore + 0.1, o * (1.5 + d)))], on ? 2.8 : 1.5, on ? PALE : tone, on ? 1 : 0.6, { y: lain ? UP + 0.4 : UP * 0.6 }) }
    if (side === points) { // '10 - 3: 7', all of hers together less his plates: the lead's words, 2026-12-23
      const q = all[side], [l, r] = a ? [from(g, last(a) + a * 0.7, -1.5), from(g, last(a) + a * 0.7, 1.5)] : [from(g, aft - 0.5, o * 1.7), from(g, fore + 0.5, o * 1.7)]; high.line([flat(l), flat(r)], 5, q.all ? HERS : PALE, 1, { y: UP })
      if (q.all && Number(t.root.querySelector(`.tag.less[data-of=him][data-at=${side}]`)?.dataset.all) === q.all) continue // nobody can add to what goes there already, and its number stands there: "1 of 2" and "1 − 2: 0" were two signs for one thing (act 2 by hand, 2026-12-23)
      t.tag(says, 0, !q.all ? `<i>${n}</i>` : n ? `<b>${q.all}</b>−<i>${n}</i>:<em>${Math.min(q.through, g.most ?? 99)}</em>${q.through > g.most ? '<small>at most</small>' : ''}` : `<em>${Math.min(q.all, g.most ?? 99)}</em>${q.all > g.most ? '<small>at most</small>' : ''}`, `armor his asked${n ? '' : ' bare'}`); continue
    }
    if (!mine || !reached || t.focus !== 'me') continue // the sum in words, where one points at her. At his sides the number stands unasked, and its box has the sum (signs.js; letter 46)
    // what comes, what the armor takes off it, and what is lost: hull, what lies in a bay, a plate. Nothing of all that: "held"
    const burnt = (turn?.events ?? []).reduce((q, e) => q + (e.t === 'hit' && e.to === 'me' && e.side === side && burns(turn).has(e.by) ? e.dmg : 0), 0), rest = hull - burnt // what a way that burns takes stands at its own end (plan.js), and here only what else does
    const lost = `${rest > 0 ? `<em>−${rest}</em>` : ''}${takes.length ? `<u>${takes.map(short).join(', ')} lost</u>` : ''}${off ? `<em class="plate">−${off}<small>plate</small></em>` : ''}`
    t.tag(says, 0, `<b>${reached}</b><i>${n}</i>${lost || (n && !hull ? '<u class="none">held</u>' : '')}`, `armor hers${through ? ' through' : ''}${n ? '' : ' bare'}`)
  }
}
/** The plates of a bow, as many places as it began with. The outermost goes first: with this turn, then it is broken in two; one that is gone has left its place empty. (The owner, 2026-12-23: "successive damage to the front should strip armor.") */
const BOW = 3.6, THICK = 0.21
/** How many spaces lie free before the bow of a great ship until the other one. */
function space(t, g) { const them = [t.seen.me, t.seen.him].filter((q) => q && q.at !== g.at).flatMap((q) => q.cells); const n = rowsOf(g)[1] + 1; for (let d = 0; d < 8; d++) if ([-1, 0, 1].some((o) => them.some((c) => same(c, from(g, n + d, o))))) return d; return 9 }
/** Somebody small stands in the first space before that bow; or beside it, along the side that o is on. */
const stand = (t, cells) => { const { ships = [], small = [], foes = [] } = t.seen; return [...ships.map((q) => q.cell), ...small.filter((q) => !q.ship).flatMap((q) => q.cells ?? [q.at]), ...foes.flatMap((q) => q.cells)].some((c) => c && cells.some((d) => same(c, d))) }
const fronted = (t, g) => stand(t, [-1, 0, 1].map((o) => from(g, rowsOf(g)[1] + 1, o))), beside = (t, g, o) => stand(t, [-3, -2, -1, 0, 1, 2, 3].filter((a) => a >= rowsOf(g)[0] && a <= rowsOf(g)[1]).map((a) => from(g, a, o * 2)))
function bow(t, g, { armor, of = 0, plates = 0, off = 0, reached }, tone, mine, touch = false) {
  const { high, flat, UP } = t.scene, y = touch ? UP + 0.4 : UP * 0.6, back = touch ? 3.4 - of * THICK - BOW : 0, form = (d, list) => list.map(([u, o]) => flat(from(g, d + u + rowsOf(g)[1] - 3, o)))
  for (let i = 0; i < of; i++) {
    const d = BOW + back + i * THICK, whole = form(d, [[0.14, -1.32], [0.14, 1.32], [0, 1.32], [0, -1.32]]) /* wound as a line is: of two that lie on each other the later one is over the other only then */
    if (i >= plates) high.line([...whole, whole[0]], 1.2, tone, 0.55, { y })
    else if (i < plates - off) high.poly(whole, reached ? PALE : tone, i < armor ? 0.92 : 0.28 /* used up in the last turn, and not back yet: No Time to Weld */, y)
    else for (const s of [-1, 1]) { const half = form(d, [[0.14, 1.32 * s], [0.40 + 0.06 * s, 0.16 * s], [0.24 + 0.06 * s, 0.30 * s], [0, 1.32 * s]]); high.poly(half, mine ? HARM : PALE, 1, y + 0.2) } // this turn breaks it in two, and the halves stand out
  }
}
/** Where a foe's words stand: away from her rail. */
const outer = (t, q) => { const { me } = t.seen, [a, b] = me.facing, dx = q.at[0] - me.at[0], dy = q.at[1] - me.at[1], ahead = dx * a + dy * b, abeam = dy * a - dx * b; return Math.abs(ahead) < 4.5 ? (abeam < 0 ? 'up' : 'down') : ahead < 0 ? 'west' : 'east' }
const ENDS = { destroyed: 'breaks', taken: 'taken', crushed: 'crushed', left: 'leaves' }
/** A part as it stands on the board: its own picture (../board/faces.js), small and round. */
const port = (id) => `<span class="port" data-pic="${WORDS.parts[id].pic ?? id}"></span>`
/** A foe: how much of its size reaches it this turn, and how it ends. */
function foe(t, q, turn, { turns: [come, later] }) {
  const size = q.size ?? q.hull, hit = turn.events.filter((e) => e.t === 'hit' && e.to === q.id).at(-1), got = q.reached == null ? hit?.took ?? 0 : q.reached + (q.open ? size - q.open : 0) /* all of it, also what is more than its size: the blows add up to the same number when they fall */
  const ends = q.ends ?? (turn.gone.find((e) => e.id === q.id) ?? come.gone.find((e) => e.id === q.id && e.why === 'crushed'))?.why ?? null, soon = !ends && later?.gone.some((e) => e.id === q.id && e.why === 'crushed')
  if (ends === 'crushed' || soon) { if (!soon) for (const c of q.cells) t.scene.low.poly(t.scene.poly(c), HERPANE, 0.5, 0.7); t.outline(t.scene.low, q.cells, EDGE, 1, { w: soon ? 3 : 4.5, dash: soon ? 8 : 0, y: 1.2 }) } // the ship itself is seen first, on the brightest pane there is
 
  else if (ends === 'destroyed' || ends === 'taken') t.outline(t.scene.low, q.cells, HERS, 1, { w: 4, y: 0.8 })
  const fills = q.again && refilled(t) // what was hit and did not break fills up again, mark by mark, where one looks (a fresh player, 2026-12-23: "I hit the Chaser for 1 last turn, still 1 of 3")
  const looks = [t.focus, t.near].includes(q.id), e = t.tag(t.scene.flat(q.at), 4, `${fills !== false && fills ? `<q>${Array.from({ length: size }, (_, i) => `<s${i < q.again ? ` style="animation-delay:${Math.round(500 + (q.again - 1 - i) * 320 - fills)}ms"` : ''}></s>`).join('')}</q>` : ''}<b>${q.shell === 'shut' ? drawn('armor') : ''}${got && !q.great ? `${got} of ${size}` : size}</b><span class="${ends ? 'end' : ''}">${ends ? `${ENDS[ends] ?? ends}${turn.events.some((e) => e.t === 'hit' && e.to === 'me' && e.by === q.id && e.dmg) ? '<em>it still shoots</em>' /* the lead's words, 2026-12-23: "5 of 5 breaks", and End turn said that it costs 4 */ : ''}` : soon ? `${name(q)}<em>crushed in 2</em>` : `${name(q)}${q.held ? '<em>held</em>' : ''}`}</span><u>${name(q)}</u>`, `needs ${outer(t, q)}${ends ? ` lost ${ends}` : soon ? ' soon' : got ? ' some' : ''}${looks ? '' : ' quiet'}`, true)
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
  return `<h3>${esc(q.name || 'The captain')}<span>${q.hull}/${q.hullMax}</span></h3>${askOf(q) ? `<p class="does">${esc(askOf(q))}</p>` : ''}${saysOf(marked(t, t.future, 'him'))}${n ? `<p>${drawn('armor')} Bow ${n.bow.plates < n.bow.of ? `${n.bow.armor} of ${n.bow.of}` : n.bow.armor}, sides ${n.port.armor === n.starboard.armor ? n.port.armor : `${n.port.armor} and ${n.starboard.armor}`}, stern ${n.stern.armor}.</p>` : ''}${own.length ? `<p><b>${own.map((w) => esc(w.name)).join(', ')}.</b> Press his name.</p>` : ''}` /* the words of all his parts ran on behind the hand of cards, and a box holds a sentence or two (the lead, 2026-12-23) */
}
/** Who comes, and where. In the picture the dashed place is enough, and the words stand there while one points at it; is it outside the picture, who comes and when stands at the rim, with an arrow. (The captains' hand, 2026-12-23, letter 43c: "Railgun in 2" was a small red triangle and nothing else.) */
function due(t, v, future) {
  const sc = t.scene, now = (future.turns[0].events ?? []).filter((e) => e.t === 'new' && e.due).map(({ piece: p }) => ({ kind: p.kind, in: 1, size: p.size ?? p.hull, cells: p.cells })), later = (v.comes ?? []).filter((q) => q.in > 1 || !now.length)
  for (const q of now) if (!v.comes.some((c) => c.in === 1 && c.kind === q.kind)) { const i = later.findIndex((c) => c.kind === q.kind); if (i >= 0) later.splice(i, 1) }
  const L = v.him?.later; if (L) t.faces?.now(L.parts.map((id) => WORDS.parts[id].pic ?? id)) /* drawn once and kept */; if (L?.told) for (const id of L.parts) t.tag(sc.flat(v.him.at), sc.UP, icon('part', null, { turns: L.in, pic: port(id), on: true }), 'later') // what he has from then on, told as long before as whoever comes (letter 36 of the lead, 23 December): the part and in how many turns, no words; those are in his box (the owner, 23 December: "an icon and its number, no sentence beside it")
  for (const q of [...now, ...later]) { const x = q.cells.reduce((a, c) => a + c[0], 0) / q.cells.length, y = q.cells.reduce((a, c) => a + c[1], 0) / q.cells.length; t.outline(sc.low, q.cells, THEIRS, q.in === 1 ? 0.95 : 0.5, { w: 2, dash: 7 }); t.tag(sc.flat([x, y]), 0, `<b>${q.size}</b><span>${name(q)}<em>in ${q.in}</em></span><u>${icon('comes', null, { turns: q.in, pic: small(q.kind, true), name: name(q), says: `It comes ${q.in === 1 ? 'at the end of this turn' : 'when these turns are over'}, where the arrow points. ${kinds[q.kind]?.text ?? ''}` })}</u>`, `needs comes over${t.focus === q.id ? '' : ' quiet'}`, true) }
}
/** Does it hit her, as things stand? on: she lies there when it comes. off: whoever sent it is gone by then. */
function strikes(c, { seen, turns }) {
  if (c.in === 1) return { on: !seen.me.dark && c.cells.some((q) => has(seen.me.cells, q)) }
  if (turns[0].over === 'won') return { on: false }
  const then = turns[c.in - 2]?.after, off = !!then && !then.falls.some((q) => q.by === c.by && same(q.at, c.at)); return { off, on: !!then && !off && c.cells.some((q) => has(then.me.cells, q)) }
}
/** The rows at the left: what each END does to her as things stand, summed for each side. */
let known = null
const losses = (f) => (known?.state === f.state ? known : known = { state: f.state, all: rules.over(f.state) || !rules.losses ? [] : rules.losses(f.state) }).all
const crowd = (ids) => [...new Set(ids)].map((k) => { const n = ids.filter((q) => q === k).length; return `${kinds[k]?.name ?? k}${n > 1 ? ` ×${n}` : ''}` }).join(', ')
const way = (f) => losses(f).flatMap(({ sides, lost }, i) => [
  ...sides.flatMap((q) => (q.side.startsWith('falls') ? [{ text: `${kinds[q.side.slice(6)]?.falls ?? kinds[q.side.slice(6)]?.name}: −${q.n}`, harm: true }] : [q.n && { text: `${q.side} −${q.n}: ${crowd(q.by)}`, harm: true }, q.out.length && { text: `${q.side}: ${q.out.map((c) => cards[c]?.name ?? c).join(', ')} lost` }])),
  lost && { text: 'She is lost', harm: true },
].filter(Boolean).map((q) => ({ in: i + 1, ...q })))
/** On End turn when it is the end of her: the cross with whoever does it, and whether anything of hers can still stop it; which, one finds by pointing. (The lead, 2026-12-23.) */
let live = null
const many = (word) => `${word.replace(/o$/, 'oe').replace(/s$/, '')}s`
const some = (all) => { const [k] = all, n = all.length, name = (kinds[k]?.name ?? k).toLowerCase(); return k === 'gun' ? 'his guns' : k === 'ram' ? 'the ram' : k === 'rubble' ? 'rubble' : n > 1 ? `${n} ${many(name)}` : /s$/.test(name) ? name : `${/^[aeiou]/.test(name) ? 'an' : 'a'} ${name}` }
function undone(t, f, now) {
  const [q] = losses(f), who = new Set()
  let hull = f.seen.me.hull; const out = []; for (const s of (q?.lost ? q.sides : []).filter((s) => s.n).sort((a, b) => b.n - a.n)) { if (hull <= 0) break; hull -= s.n; for (const k of s.side.startsWith('falls') ? [s.side.slice(6)] : s.by) who.add(k); out.push(s.side.startsWith('falls') ? (kinds[s.side.slice(6)]?.falls ?? kinds[s.side.slice(6)]?.name) : `${[...new Set(s.by)].map((k) => some(s.by.filter((b) => b === k))).join(' and ')} at ${/^(port|star)/.test(s.side) ? s.side : `her ${s.side}`}`) }
  return [icon('breaks', null, { harm: true, pic: drawn('breaks') + [...who].slice(0, 2).map((k) => drawn({ ram: 'ram', rubble: 'rock', arm: 'arm' }[k]) || small(k, true)).join(''), name: 'She is lost', says: `Her hull is gone when this turn is over${out.length ? `: ${out.join(', ')}` : ''}.` }), now && live?.state === t.state && live.all.length && icon('stops', null, { name: 'Not yet', says: 'Something of hers can still stop it.' })].filter(Boolean)
}
/** Under End turn, on the second line: what is on its way already and will strike at the END after this one if nobody gives another order; nothing where nothing is. What he COULD bring is no number there: no guess at that came true, and it stands on whoever could bring it (stopping). (The lead's words, 2026-12-23, letter 42: "already coming: −6", "already coming: her end".) */
const then = (f) => { const q = losses(f)[1], r = ramming(f), rest = Math.max(0, (q?.n ?? 0) - (r?.her ?? 0)) /* a ram has a number of its own, and 0 where it costs her nothing: its sign lay before the −4 of Frigates and a Corvette (acts 2 and 3 by hand, 2026-12-24, three times) */; return q?.lost ? icon('coming', null, { harm: true, pic: drawn('coming') + drawn('breaks') /* one sign, in its red: the cross stood beside it in the color of the board, cream on white (act 2 by hand, 2026-12-24) */, name: 'She is lost next turn', says: 'What is on its way already takes all of her hull next turn, if nothing is done about it.' }) : `${rest ? icon('coming', `−${rest}`, { harm: true }) : ''}${r ? icon('ram', r.her ? `−${r.her}` : 0, { harm: r.her > 0, pic: rest ? '' : drawn('coming') + drawn('ram'), name: 'Ram, next turn', ...ramSays(r) }) : ''}` }
/** Who keeps her from going or from swinging, at this END and at the one after: [now, next]. Rammed, she lies still a turn; his hull or the dark mass can lie where hers would come. */
const held = (f) => { if (!f.seen.him && !f.seen.mass) return []; const by = [0, 1].map((i) => { const was = i ? f.turns[0]?.state : f.state, by = was && rules.gripped(was) && !f.turns[i]?.events.some((e) => e.id === 'me' && (e.t === 'go' || e.t === 'turn')) ? 'the Grapple' /* two turns are one sign with a 2, as it stands at the Grapple */ : was?.still === 1 && !was.dash ? 'the ram' : f.turns[i]?.events.find((e) => e.t === 'held' && e.id === 'me')?.by; return by === 'him' ? f.seen.him.name || 'the captain' : by === 'mass' ? 'the dark mass' : by }); return [...by, 1 + (by[1] === 'the Grapple' ? f.turns[0].state.grip : 1) /* how many turns that is in all: a Grapple that closes while the ram holds her has two more to come (act 2 by hand, 2026-12-24: it said 2, and she lay there for three) */] }
const band = (t, c, k) => { const { low } = t.scene; if (k < 1) return t.outline(low, c.cells, IDLE, 0.7, { w: 1.2, dash: 9, y: 0.82 }) /* it comes down where she does not lie: nothing to fear, and no red (letter 53) */; for (const q of c.cells) low.hatch(t.scene.poly(q), HARM, (c.in === 1 ? 0.8 : 0.55) * k, 0.66); t.outline(low, c.cells, HARM, k, { w: k === 1 ? 3.6 : 2, dash: c.in === 1 ? 0 : 9, y: 0.82 }) }
/** What comes down where she would lie: where, when, for how much. Pale where she will not lie. */
function falls(t, v, future) {
  const sc = t.scene, won = future.turns[0].over === 'won'
  for (const c of v.falls ?? []) {
    const { on, off } = strikes(c, future); if ((won || off) && !on) continue
    const k = on ? 1 : 0.4, by = v.foes.find((q) => q.id === c.by); band(t, c, k)
    if (by) sc.low.line([sc.flat(by.at), sc.flat(c.at)], 1.6, on ? HARM : IDLE, 0.5, { y: 0.8, dash: 5 })
    if ((c.in > 1 || !on) && (t.focus === c.by || t.focus === 'me')) t.tag(sc.flat(c.at), 0, `<b>${c.n}</b><span>${c.in > 1 ? `<em>in ${c.in}</em>` : ''}</span><u></u>`, `needs comes falls${on ? ' there' : ''} ${on ? outer(t, { at: c.at }) : 'over'}`, true)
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
    const [n, does, says] = id === 'him' ? (dmg ? [`−${dmg}`, '', `Takes ${dmg} off his hull.`] : lost.length ? ['', 'breaks', `Breaks the ${cards[lost[0]]?.name ?? lost[0]} in his bay.`] : ['', 'stops', 'His armor takes all of it.']) : good ? ['', 'breaks', 'It breaks.'] : foe && !foe.great ? [`${last.took} of ${last.size}`, '', `${last.took} of the ${last.size} that break it in one turn.`] : dmg ? [`−${dmg}`, '', `Takes ${dmg} off it.`] : ['', 'stops', 'It holds.']
    const thing = id === 'him' ? (lost.length && !dmg ? lost[0] : null) : kind, k = `${thing} ${n} ${does}`; const p = out.get(k) ?? { n: 0, good, rank: good ? 0 : id === 'him' ? 1 : 2, sign: (many) => icon(does || 'hull', n || null, { his: id === 'him' && !does, pic: `${many > 1 ? `<b>${many}</b>` : ''}${thing ? small(thing, true) : drawn('hull')}${does ? drawn(does) : ''}`, name: id === 'him' ? him?.name || 'The captain' : word, says: many > 1 ? says.replace(/^It breaks/, 'They break') : says }) }; p.n++; out.set(k, p)
  }
  return [...out.values()].sort((a, b) => a.rank - b.rank)
}
/** The lever, with what comes of it as signs. With nobody in reach it is dark, and why stands under the pointer. (The owner, 2026-12-23: "an icon with numbers is all you need".) */
function fires(t, v) {
  const b = root.querySelector('[data-key="fire"]'); if (!b) return
  const say = (signs, cls, id, how = {}) => { const k = b.querySelector('kbd'); b.className = `fire ${cls}`; for (const q of ['icon', 'n', 'name', 'says', 'more']) delete b.dataset[q]; Object.assign(b.dataset, { icon: id, ...how }); b.replaceChildren(Object.assign(document.createElement('span'), { innerHTML: `Fire${signs ? `<small>${signs}</small>` : ''}` }), k) }
  const turn = firing(t, v), silent = v.me.silent && `${v.me.silent[0].toUpperCase()}${v.me.silent.slice(1)}.`; if (!turn) return say('', '', 'fire', silent ? { more: silent } : {})
  const was = unasked(t), all = struck(turn, v.him, was), idle = was && !all.length && went(was).size === went(turn).size, ward = !idle && !all.length && turn.events.find((e) => e.t === 'work' && e.how === 'guard' && e.his && e.by === 'me') /* they go off, and his flight takes it: that is worth an order, for it stops one a turn. The button said that a ship of hers was in the way, and refused (act 1 by hand, 2026-12-23) */, by = new Set([...barred(t).values()].flat()), own = v.ships.filter((q) => by.has(q.id)), lost = !all.length && !ward && early(t).size, told = v.me.fires ? { more: 'It is ordered.' } : {}
  if (idle) return say('', v.me.fires ? 'told' : 'early', 'none', { name: 'They fire by themselves', says: 'Her loaded guns go off without an order this turn. Fire would add nothing.', ...told })
  /** Why nothing comes of it: [the sign, its picture, what it says]. The whole button says it, and not the sign alone: "Every loaded gun of hers goes off when the turn ends" stood there over two guns that are lost before (act 3 by hand, 2026-12-24). */
  const [no, pic, how] = all.length || ward ? [] : lost ? ['early', '', lost > 1 ? { n: lost } : {}] : own.length ? ['blocked', small(own[0].card) + drawn('blocked'), { says: `${inWay(own)}.` }] : unblocked(t, v) ? ['rock', '', { more: 'It lies before her loaded guns.' }] : ['none', null, {}]
  const signs = all.length ? all.slice(0, 3).map((q) => q.sign(q.n)).join('') : ward ? icon('stops', null, { pic: small('guard', true) + drawn('stops'), name: cards.guard.name, says: 'His flight takes it. It stops one each turn.' }) : pic === null ? '' : icon(no, how.n ?? null, { ...how, pic })
  say(signs, v.me.fires ? 'told' : all.some((q) => q.good) ? 'good' : no ? 'early' /* a press is a No and no order (press.js) */ : '', no ?? 'fire', { ...how, ...told, ...(how?.more && told.more && { more: `${how.more} ${told.more}` }) })
}

// ---------------------------------------------------------------- while a turn plays
function land(what, d, t) {
  const clear = () => t.root.querySelectorAll('.tag.chip').forEach((e) => e.remove()), redraw = () => { clear(); t.scene.high.clear(); for (const c of was.bays) bay(t, was.me, c); t.scene.high.done() }
  if (what === 'act' && d.falls && was) { was.falls = was.falls.filter((c) => c.id !== d.falls); t.draw() } // it is there itself now, and not the word of it
  if (what === 'act') { if ((d.do === 'side' || ['move', 'turn'].includes(d.do) && d.id === 'me') && was?.bays.length) { was.bays = []; clear(); t.scene.high.clear(); t.scene.high.done() } return false }
  if (what === 'order' && d.id === 'bulkheads') t.scene.shuts()
  if (what === 'order' && d.what === 'part') t.fly(t.seen.him.at, port(d.id), 'has')
  if (what === 'hit') tore(t, d)
  if (what === 'hit' && d.plate !== undefined) sheds(t, d)
  if (what === 'hit' && d.to === 'me' && d.last && was) { was.bays = []; clear(); t.scene.low.clear(); t.scene.low.done(); t.scene.high.clear(); t.scene.high.done() } // what lay ready is nothing any more
  if (what === 'hit' && d.to === 'me' && d.card) { holed(t, d, d.dmg || d.stopped || 0, `<i>${plussed(short(d.card))}</i>`, d.lost || d.dmg ? 'harm' : 'held'); if (was && d.lost) { was.bays = was.bays.map((c) => (c.bay === d.bay ? { ...c, id: null, card: null, holds: null } : c)); redraw() } return true }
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
const slowly = (it, on = () => true) => new Promise((done, fails) => {
  const more = () => { const stop = performance.now() + 7; try { while (on()) { const r = it.next(); if (r.done) return done(r.value); if (performance.now() > stop && !document.hidden) return void setTimeout(more, 4) } done() } catch (e) { fails(e) } }
  more()
})
/** The captain's orders. Who he is and how far he looks stands in the state: his own (captains.mjs), and one turn on Regular. */
const thinks = (s) => slowly(captaining(rules.veiled(rules.turned(s)))).then((keys) => `his:${keys.join(';')}`, (e) => { console.warn('the captain gave no orders this turn', e); return 'his:' })
/** In a quiet moment: what could still stop what comes, and what would still save her; and after that what he can bring next turn (rules.loomed). The next press drops it. */
function* weighing(t) { while (!reads(t)) yield; return yield* rules.saving(t.state) }
const { host } = window, form = (id) => { const c = CARDS[id]; return !c || c.order ? 'plate' : c.torp || c.tube || /^(mine|decoy)/.test(id) ? 'tube' : c.ship ? 'ship' : 'mount' } /* what a lift of the hand looks like: ../board/lift.js */, options = { host, form, marked, tells, legend, meets: straight, sign, front: !!host /* who holds the run, when this page stands in the shell: ../../../client/play.tsx */, marks, then, held, taps, flank, told, flies, near, takes, finds, undone, quiet, rests: (t) => { if (t.busy) return; apart(t); if (t.guided || live?.state === t.state) return; const now = live = { state: t.state, all: [] }, still = () => live === now && t.state === now.state && !t.busy; void slowly(weighing(t), still).then((all) => { if (all?.length) { now.all = all; t.costs() } else if (!all && live === now) live = null; if (all && t.seen.him) return slowly(rules.looming(t.state), still).then((later) => { if (later && t.atEnd) t.draw(); else if (later === undefined && live === now) live = null }) }) }, land, way, note, him, captain: thinks, refresher: led((t, back) => refresher(t, lessons, back)) }
const table = window.table = mountTable(root, rules, WORDS, options)
table.scene.cast(false)
/** The ship of the run that waits behind Continue, for the first page: what is left of her, and her parts where they sit. (The list of 23 December, 10.) */
const hers = (s) => (s && !s.end ? { deck: s.deck, parts: s.parts, sits: s.sits, lights: Math.max(1, s.fight ? rules.see(s.fight).me.hull : s.hull), of: s.of } : undefined)
/** In the shell the first page comes first, whatever was pressed on it meanwhile: the picture that stood there until now is this one, and she goes from it into the run. */
if (host) setTimeout(() => table.front(rules.start(2, 'match.other', 'hard', hers(host.saved?.())) /* The Other One stands near on the title page */, () => { table.goesOn = () => { delete table.goesOn /* once */; table.goes(host.tutorial() ? options.refresher : null) }; host.stands(); if (!host.front()) table.goesOn() }))
