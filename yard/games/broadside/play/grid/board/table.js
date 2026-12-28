// The table a toy is played on: the board, what will happen painted on it, the orders, the hand, the end of the turn, undo and the menu.
// mountTable(root, rules, words, options) needs nothing of a toy but its rules (../players/README.md and ./README.md) and its words.
// Everything shown of the future is END played on a copy (future.js); everything seen of the past is the event log (acts.js, scene.js).
import { answered, lookBack, turnsOf } from './back.js'
import { css, HARM, HERS as YOU, THEIRS as THEM } from './tones.js'
import { makeGlass } from './glass.js'
import SIGHT from './sight.css?inline'
import { ending, escaped, fatal, felled, taken as lostTo, worst } from './worst.js'
import { acts } from './acts.js'
import { step as walk } from './cells.js'
import { faces } from './faces.js'
import { bodies, future, rowsOf, sides } from './future.js'
import { BAYS as HOLDS } from '../her/line.js'
import { makeScene } from './scene.js'
import { makeSix, taken, struck } from './six.js'
import { pulse } from './pulse.js'
import { speed } from './speed.js'
import * as Voyage from './voyage.js'
import { makeRoad } from './road.js'
import { brief, cardFace, counted, hisOwn } from './card.js'
import { listens, LISTS, page } from './list.js'
import { named as plussed, takesBack } from './named.js'
import { dealer, lifter } from './hand.js'
import { longer, raised, rowOf as laidOut } from './row.js'
import { deck as strip, FORMS, lift, LIFTS, slot } from './lift.js'
import { title } from './title.js'
import { presses } from './press.js'
import { reach } from './reach.js'
import { hauling, ring, sets } from './haul.js'
import { foot, plate } from '../pieces/plate.js'
import { bursts, FRAME, notches, ship as opened } from './frame.js'
import { hullOf } from '../pieces/models.js'
import { explains } from './explains.js'
import { icon, saysOf, told as tells } from './icons.js'
import { corner, CORNER } from './corner.js'
import { larger, letters, sheet } from './letters.js'
import LETTERS from './letters.css?inline'

const WHITE = '#ffffff' // never orange on black (the owner, 2026-12-23)
const el = (tag, cls, html = '', to) => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; to?.append(e); return e }
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const same = (a, b) => String(a) === String(b)
/** Where ice comes to lie this turn that is not there yet: whoever shuts tells it (../shadow/ends/shuts.mjs). */
const plated = (v) => (v.him?.end?.id === 'shuts' ? v.him.end.cells : [])

/** Who is a plate; what color it is stands with the rest of it in the css. Labels on the board are small ones: only their corners are cut. */
const PLATES = plate(':where(.tb button,.box:not(.ends,.spreads),.tb-info,.tb-guide,.tb-say:not(.opens),.tb-him,.piles,.beside>p)') + foot(':where(.box:not(.ends,.spreads)>.last)') + '.tag:is(.hit,.dealt,.when,.on,.brings,.short,.shut,.takes,.does,.chip,.armor,.less,.next,.stopsit,.sinkable,.part,.waits),.tag.own em.rests,.tag.fly.why span,.tb-ghost::before,.tb-orders button::after{corner-shape:bevel}'

export function mountTable(root, toy, words = {}, given = {}) {
  letters(given.host?.tuned?.().text) // before anything is laid out
  const options = { ...given } // dawn(table): what a won voyage ends with, a promise. first(table): what one begins with, over the board that stands already
  let rules = toy // a toy that gives make('square' | 'hex') can be played on both, and the menu says so
  const phone = options.phone ?? Math.min(innerWidth, innerHeight) < 500, kinds = words.kinds ?? {}, cards = words.cards ?? {}, decks = Object.keys(rules.DECKS ?? {})
  root.className = `tb${phone ? ' phone' : ''}`; root.innerHTML = ''; sheet(PLATES + LIFTS + FRAME + LISTS + CORNER + SIGHT); queueMicrotask(() => sheet(LETTERS)) /* the last of all */
  listens(root); const wide = !!(rules.OPEN && rules.deals); root.classList.toggle('open', wide) // the futures of the wheel in rows, on the left
  for (const [k, v] of Object.entries(css)) root.style.setProperty(k, v)
  const canvas = el('canvas', '', '', root), shade = el('div', 'tb-shade', '', root), tags = el('div', 'tb-tags', '', root), top = el('div', 'tb-top', '', root), left = el('div', 'tb-left', '', root), info = el('div', 'tb-info', '', root), right = el('div', 'tb-right', '', root), deckB = el('div', 'tb-deck', '', root), hand = el('div', 'tb-hand', '', root), deckF = el('div', 'tb-lip', '', root), below = el('div', 'tb-below', '', root), ghost = el('div', 'tb-ghost', '', root), say = el('div', 'tb-say', '', root), first = el('p', 'tb-first', '', root), panel = el('div', 'tb-panel', '', root)
  const glass = makeGlass(root, tags, phone), sc = makeScene(canvas, { kinds, phone }), her = words.hull ?? 'hull', some = (n) => `${n} ${n === 1 ? words.hullOne ?? her.replace(/s$/, '') : her}`
  const fights = [...rules.LINEUPS, ...(rules.MATCHES ?? [])], choice = { lineup: fights.find((l) => l.id === location.hash.split('=')[1])?.id ?? rules.LINEUPS[0].id, deck: decks[0], hard: 'hard', seed: options.seed ?? 1, grid: options.grid ?? toy.GRID }
  let S = null, V = null, F = null, now = {}, past = [], legal = [], standing = [] // the state, what is seen of it, what will come, what the sides would do, what can be undone
  let swings = false // while she swings nothing is shown of what comes after, nor what the pointer rests on
  const pages = rules.VOYAGE && Voyage.pages(rules, words); let trip = null, wants = {} // the voyage he is on, and what he has chosen between two fights: a draft until he goes on
  let road = null // the road he sails, if the toy brings ROAD: road.js. It has its own sheet over the table, and its fights are played here
  let fronts = false // the first page stands: nobody holds a run yet
  let film = 0, busy = false, hull = 0, drag = null, lifted = null, focus = null, flank = null /* the side of his hull that is pointed at, while he is */, peek = null, loud = false, woken = false, guide = null, during = 1 // during: the turn in which the last thing was done
  let D = [], base = [], held = null, gaze = null, hot = null, loads = null // on a board with six sides: the futures the wheel can choose from, the one looked at, the side pointed at, and what lies on her deck while a turn plays

  // ------------------------------------------------ the fight
  /** guide: { only(key), changed(shown), his(state) } while somebody leads through a position: refresher.js. */
  let since = null // what the last order brought: the run keeps what it took from her hull
  let tape = [] // the fight as it began and as it stood after every order, his too: what a match is looked back over from (back.js)
  let losses = [] // what each END of this fight took from her: the last page names the worst
  let away = [] // who gets away when the time is up, and how near it was
  const faced = () => (V.hand ?? []).map((c) => cards[c.id]?.pic ?? c.id)
  const deals = () => [...faced(), ...Object.values(V.piles?.of ?? {}).flat().map((id) => cards[id]?.pic ?? id)] // the hand, and then what will be dealt after it
  function begin(state = null, grid = choice.grid, by = null, still = false /* it was taken back to: all of it is there at once */) {
    his = null // what the state says: a fight taken up again after he had given his orders stood with "0" at his name (23 December)
    const ran = road?.begins() ? road.had() : null; if (ran) trip = null
    losses = []; away = []; least = 0
    choice.grid = grid; guide = by; root.classList.toggle('guided', !!by); lifted = drag = closing = lastly = null; unrest(0); trails = null; tried = false; cardsOf.anew(); line = {}; root.classList.remove('ended', 'alone', 'leads', 'enters'); root.querySelectorAll('.tb-holds,.tb-over').forEach((q) => q.remove())
    if (toy.make && rules.GRID !== choice.grid) rules = toy.make(choice.grid)
    rowOf = null /* another fight has its own places in the hand: the one card of the first lesson stood in the second of five */; lane = null; S = state ?? rules.start(choice.seed, choice.lineup, choice.hard, choice.deck); past = []; standing = []; panel.hidden = true; film++; busy = false; root.classList.remove('playing'); ahead = guide || rules.see(S).turn > 1 ? null : rules.dread?.(S)
    if (!guide) tape = [{ key: null, state: S }]; if (!guide && ran?.length) recall(ran)
    V = rules.see(S); hull = V.me.hull; his = V.him?.hull; sc.world(road?.on ? road.state.act : 0); const [w, h] = V.size ?? [14, 10]; gaze = hot = null; if (rules.OPEN) sc.open(rules.GRID, wide ? [...rules.OPEN.slice(0, 2), LOW] : rules.OPEN, !wide); else sc.field(rules.GRID, w, h, rules.TURNS); const starts = !still && !by && V.turn === 1 && !past.length && !rules.over(S) && !!V.hand?.length; if (starts) cardsOf.holds(() => root.classList.remove('enters')); refresh(); layout() /* it draws: before that, what was ahead in the last fight was drawn into this one, and its rubble broke there, seen and heard */; frame(V, F); sc.settle(bodies(V)); const mine = film, thought = fronts ? null : thinks(); if (thought) { busy = true; void thought.then(() => { if (film === mine) finish(true) }) } draw(); if (starts) void begins(thought); for (const id of sunk()) void sc.dies(id, true); if (!by && V.him && rules.over(S)) root.classList.add('ended'); against = 0; sings()
  }
  /** A fight begins: the board, then the names and the orders, then the cards out of their pile, one by one. A press shows all of it. (The list of 2026-12-23, 12.) */
  let entering = null; async function begins(thought) {
    const on = entering = {}, live = () => entering === on && root.classList.contains('enters'), wait = (ms) => new Promise((go) => setTimeout(go, ms)); root.classList.add('enters'); await wait(0); let flown = false; while (live() && (sc.flying || root.matches('.flies,.leads'))) { flown = true; await wait(16) }
    if (live()) await sc.arrived(); if (thought) await Promise.race([thought, wait(1500)]); if (!live()) return; root.classList.remove('enters'); draw() /* where a name stands is reckoned from where the eye has come to */; await wait(flown ? 60 : 240); if (entering === on) cardsOf.deal()
  }
  /** What she sings here (../her/sings.js): on the first page, in a fight, or against him, nearer as he comes. How it ends is said by ending(). */
  let against = 0 // how many stood against her a turn ago
  function sings() { if (fronts) return sc.voice.plays('title'); if (rules.over(S)) return sc.voice.plays(null); const { him, me } = V, cost = F?.cost ?? 0, n = V.foes.length, fewer = n < against; against = n; const tight = cost * 3 >= me.hullMax || (V.left ?? 99) <= 4 ? 1 : fewer && !cost ? 0 : 0.5 /* a third of her goes, or it ends soon; the last turn has made room; neither */
    if (!him) return sc.voice.plays('fight', 0, '', 0, tight); sc.voice.plays(him.great === 'carrier' ? 'carrier' : 'captain', Math.min(1, Math.max(0, 1 - (Math.hypot(him.at[0] - me.at[0], him.at[1] - me.at[1]) - 2) / 9)), him.name || 'The captain' /* with no name he had no strokes, and "Look back" stopped there */, 0, tight) }
  /** A fight of the run that is taken up again: its orders so far, and those of this turn can be taken back as before. */
  function recall(all) {
    tape = all.map(({ key, state }) => ({ key, state })); const now = S
    for (const [i, { key, events }] of all.entries()) {
      if (!key) continue; if (key === 'end' || key.startsWith('his') || events.some((e) => e.t === 'draw')) { past = []; continue }
      S = all[i - 1].state; V = rules.see(S); const a = rules.legal(S).find((k) => k.key === key) ?? sending(key, true); if (a) past.push({ S, row: (V.hand ?? []).map(({ id, uid }) => ({ id, uid })), text: name(a), ship: a.ship })
    }
    S = now
  }
  let mind = null // the captain on the other side orders first: his orders, while he thinks. `options.captain(state)` gives their key, or the rules have one of their own
  function thinks() {
    mind = null // and what he said stays here until he is asked again: he answers while the turn still plays, and show() plays it after the turn
    if (rules.over(S) || !V.waits) return null
    const at = S, ask = async () => guide?.his?.(at) ?? options.captain?.(at) ?? 'his', orders = (key) => { if (S !== at) return null; const { state, events } = rules.step(S, key); if (road && !road.plays(key)) return null; const before = bodies(V); S = state; since = events; if (!guide) tape.push({ key, state }); refresh(); return { before, events } }
    return mind = ask().then(orders).catch((e) => { wrong(e); return orders('his') }).catch(() => orders('his:')) // whatever goes wrong in his head, he answers: then with the orders the rules have for him, and at worst with none
  }
  /** With six sides the camera stands as near to her as whoever sails against her lets it: at the beginning of a turn the picture holds every one of them, where each goes next, and her own course for two turns. It
   *  moves while a turn plays, and stands while somebody thinks. (Asked for on 2026-12-22: "she is small there … make her as large as the game allows".) */
  const LOW = phone ? 0.6 : 0.66
  function frame(v, f, s = 0, plays = false) {
    if (rules.OPEN && !wide) return holds(v, f, s, plays)
    if (!wide) return
    const t = f?.turns[0], [a, b] = sc.g.dirs[v.me.face], on = (n) => [v.me.at[0] + a * n, v.me.at[1] + b * n], them = [...v.foes, ...v.small.filter((q) => !q.mine && !q.still)]
    const goes = [on(8), ...(t?.after.me.cells ?? []), ...them.map((q) => t?.paths.get(q.id)?.at(-1)).filter(Boolean)]
    sc.hold(v.me, [...them.map((q) => ({ at: q.at, pad: phone ? [16, 28, 16, 28] : [28, 40, 84, 46] })), ...goes.map((at) => ({ at, pad: phone ? [8, 8, 8, 8] : [16, 14, 16, 14] }))], s) // under a foe or over it stands its number, with its name to the right
  }
  /** How far whoever holds the end of an act reaches: he is drawn larger than the rest, and those with a rule of their own have something on their hulls that reaches over his cells (claws, arms). */
  const tips = ({ at, face, long: [aft, fore] = [-3, 3] }, [a, b] = sc.g.dirs[face]) => [[fore + 1.8, 2.6], [fore + 1.8, -2.6], [aft - 1.8, 2.6], [aft - 1.8, -2.6]].map(([t, o]) => [at[0] + a * t - b * o, at[1] + b * t + a * o])
  /** The outer corners of the arms a ship has that one has set out in: they are hers, and lie under no bar. */
  const armed = (me, on) => (me.arms?.has ?? []).flatMap((has, i) => (has ? [[3.6, i ? 4.4 : -4.4], [-1.4, i ? 4.4 : -4.4]].map(([n, m]) => on(n, m)) : []))
  /** What the picture has to hold here: her and the spaces round her, him as he lies now and when this turn is over, and everything that is out or comes, now and then: a pale body lies under no button either. Who strikes her or can must be seen (options.holds); for the others the picture does not go so far off that a space gets small, and they have their small picture at the rim (scene.js, hold).
   *  It changes between two turns and never while one plays or somebody gives orders. */
  function holds(v, f, s, plays) {
    const [a, b] = sc.g.dirs[v.me.face], on = (n, m = 0) => [v.me.at[0] + a * n - b * m, v.me.at[1] + b * n + a * m], after = f?.turns[0]?.after, small = phone ? [11, 9, 11, 9] : [28, 24, 28, 24] /* half of a small ship as it is drawn */, named = phone ? [11, 20, 11, 9] : [48, 40, 60, 42] /* at the left half of a ship as it is drawn: there stand Swing and Fire */, must = options.holds?.(api, f) ?? (() => false), near = (c) => Math.hypot(c[0] - v.me.at[0], c[1] - v.me.at[1]) < 7
    const great = [v.him, after?.him, ...(v.foes ?? []).filter((q) => q.great), ...(after?.foes ?? []).filter((q) => q.great)].filter(Boolean).flatMap((q) => [...[...q.cells, ...(v.him?.end ? tips(q) : [])].map((at) => ({ at, pad: phone ? [12, 32 /* his far bays stand higher than their spaces, and no finger got at them under the bar */, 12, 8] : [40, 56, 40, 24], must: true, him: true, clear: phone })), ...sc.corners(q).flatMap((at) => [{ at, pad: phone ? [6, 6, 6, 6] : [12, 12, 12, 12], must: true }, { at, h: sc.tall(q), pad: phone ? [6, 4, 6, 6] : [12, 8, 12, 12], must: true }])]) /* his hull is wider than its cells and stands higher: whoever holds the last end stands half as high again, and his towers lay under the bar (the Mac, 2026-12-25); and the bar at the top lies over nobody (the phone player, 2026-12-23: Full Side to port ran under it) */
    const now = [...(v.ships ?? []).map((q) => ({ id: q.id, at: q.cell })), ...(v.small ?? []).filter((q) => !q.ship && (near(q.at) || q.run?.some((r) => r.meets))).map((q) => ({ id: q.id, at: q.at }))], there = [...(after?.ships ?? []).map((q) => ({ id: q.id, at: q.cell })), ...(after?.small ?? []).filter((q) => !q.ship && near(q.at)).map((q) => ({ id: q.id, at: q.at })), ...(after?.foes ?? []).map((q) => ({ id: q.id, at: q.at }))].filter((q) => q.at)
    const far = [...(v.small ?? []), ...(after?.small ?? [])].filter((q) => !q.ship && Math.hypot(q.at[0] - v.me.at[0], q.at[1] - v.me.at[1]) < 13 && !near(q.at) && !now.some((o) => o.at === q.at)) /* a torpedo that lies farther off is in the picture where it has room, and not half behind the hand (24 December 2026) */
    /** Her bow after next, which is drawn there with its word: in the picture, where whoever must be seen leaves room for it. */
    const next = f?.turns[1]?.after?.me, ahead = next && !f.turns[0].over ? [0, 1].map((i) => next.at[i] + next.facing[i] * 4) : null, bows = ahead ? [{ at: ahead, pad: phone ? [10, 14, 40, 14] : [18, 26, 74, 26] }] : []
    sc.hold(v.me, [...bows, ...[...(phone ? [on(5), on(-4.8)] : [on(6.5), on(-5)]), on(1, phone ? 2.4 : 3.6), on(1, phone ? -2.4 : -3.6), ...(after?.me.cells ?? [])].map((at) => ({ at, pad: small, must: true, own: true })), ...[...armed(v.me, on), ...(after?.me.arms ? armed(after.me, (n, m) => { const { at, facing: [c, d] } = after.me; return [at[0] + c * n - d * m, at[1] + d * n + c * m] }) : [])].map((at) => ({ at, h: 1.2, pad: phone ? [4, 14, 4, 4] : [8, 8, 8, 8], must: true, own: true })), ...great, ...[...now, ...there].filter((q) => q.at).map((q) => ({ at: q.at, pad: small, clear: true, must: must(q.id), here: now.includes(q), foe: now.includes(q) ? 2 : 0 })), ...far.map((q) => ({ at: q.at, pad: small, clear: true, must: false })) /* whoever lies there does not lie behind a lift of her hand (a stranger's board on the phone, 2026-12-23: a torpedo boat and a flight stood wholly behind the Torpedo) */, ...[...v.foes, ...(v.comes ?? []).filter((q) => q.at && q.in < 3)].map((q) => ({ at: q.at, pad: named, clear: true, must: must(q.id), here: !q.in, foe: !q.in ? 2 : 1 }))], s, plays && 'plays')
  }
  /** Nobody lies under the cards or the buttons: when the picture has come to rest it moves over as far as her own place in it allows. (A fresh player, 2026-12-22: the Depot Ship behind Undo and End turn.) */
  function aside() {
    if (!rules.OPEN || wide || busy) return
    if (first.classList.contains('high')) { const r = first.getBoundingClientRect(); first.classList.toggle('yields', [...V.foes, ...(V.ships ?? [])].some((q) => { const b = sc.framed(q.id); return b && b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top })) } else first.classList.remove('yields') // the line below the bar gives way to whoever lies there
    const [x, y] = sc.aside, pad = phone ? 8 : 12, box = (cells, h) => { const p = cells.map((c) => sc.px(sc.flat(c), h)); return { left: Math.min(...p.map((q) => q[0])) - x - pad, right: Math.max(...p.map((q) => q[0])) - x + pad, top: Math.min(...p.map((q) => q[1])) - y - pad, bottom: Math.max(...p.map((q) => q[1])) - y + pad } }
    const rect = (q) => [...root.querySelectorAll(q)].map((e) => e.getBoundingClientRect()).filter((r) => r.width), on = (b, r) => b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top, right = rect('.tb-left > *'), up = rect('.tb-right > *, .tb-hand .card'); let dx = 0, dy = 0
    for (const q of [...V.foes, ...(V.small ?? []).filter((q) => !q.mine)]) { const b = box(q.cells, 0); for (const r of up) if (on(b, r)) dy = Math.min(dy, r.top - b.bottom); for (const r of right) if (on(b, r)) dx = Math.max(dx, r.right - b.left) }
    const me = box(V.me.cells, sc.UP), over = Math.max(0, ...rect('.tb-top > *').map((r) => r.bottom)); sc.lean([Math.min(dx, innerWidth * 0.12), Math.max(dy, Math.min(0, over - me.top + 2 * pad))])
  }
  /** What stands now: read once after every change. */
  const dealt = (state) => rowsOf(rules, state)
  function refresh() {
    V = rules.see(S); legal = rules.over(S) ? [] : rules.legal(S).filter((k) => !guide || guide.only(k.key)); F = rules.over(S) ? null : future(rules, (guide?.open ? null : rules.veiled?.(S)) ?? S); now = rules.over(S) || V.me.sides ? {} : sides(rules, S); peek = null; gaze = null; held = null; no = nay = null; going = true
    D = base = rules.over(S) || !rules.deals ? [] : dealt(S)
    if (rules.standing && !guide) standing = rules.over(S) && !V.me ? [] : rules.standing(S); else for (const k of legal) if (!k.card && !/^(send:|load:|twice:|his)/.test(k.key) && k.kind !== 'end' && k.kind !== 'take' && !(V.me.sides && k.to?.side)) { const i = standing.findIndex((q) => q.key === k.key); if (i < 0) standing.push(k); else standing[i] = k }
    standing.sort((a, b) => ORDER.indexOf(keyOf(a)) - ORDER.indexOf(keyOf(b)))
    sc.parts?.(V.me.parts ?? []); if (V.him?.end?.arms) sc.arms(V.him.end.arms, V.turn === 1 || wide); if (V.me.arms) sc.arms(V.me.arms.has, V.turn === 1 || wide, 'me')
    if (!busy) { hull = V.me.hull; if (wide) frame(V, F, 0.6) }
    road?.keep(S, since, guide ? null : tape.slice(1).map((q) => q.key)); since = null
    if (!busy || !rules.over(S)) dress() // how a fight ends is not told before it is seen
  }
  let ahead = null // what a toy says of the fight as a whole, on its first turn
  let laid = null // the card of the last order, until the hand is drawn
  let tried = false // what is carried or chosen lies already where it will lie when it is let go, and the hand is empty (draw)
  let carried = null // where the thing on a card was let go, as a rectangle on the glass: from there it goes to its place
  function press(key, led = false) {
    const a = (led ? rules.legal(S) : legal).find((k) => k.key === key) ?? sending(key, led); if (!a) return
    const shown = a.kind === 'end' ? pre : null; if (!shown) unrest(0.12); trails = null
    if (gaze !== null) { look3(null); cool = true }
    during = V.turn; sc.drops(a.kind === 'send'); sc.sound(a.kind === 'end' ? 'turn' : 'laid')
    if (road && !road.plays(key)) return // who holds the run plays it first
    if (a.card) { const t = spots(a.card).find((q) => q.key === key); cardsOf.goes(a.card, { from: carried, to: t?.cells?.length && !tried /* it is there */ ? sc.px(mid(t.cells), t.own ? sc.UP : 0) : null }) } else if (tried) tries(null); carried = null
    const end = a.kind === 'end', before = bodies(V), { state, events } = rules.step(S, key); if (end) least = events.some((e) => e.t === 'holds' && e.id === 'me') ? 1 : 0; if (least) sc.voice.holds() // it waits for his end
    if (end) { sc.falls(V.falls); past = []; losses.push(...lostTo(events, before, V.turn)); away = rules.why?.(state) === 'late' ? escaped(rules.see(state).foes, events) : [] } else past.push({ S, row, text: name(a), ship: a.ship })
    for (const c of a.card ? S.hand : []) if (c.uid !== a.card && !state.hand.some((q) => q.uid === c.uid)) cardsOf.goes(c.uid, { to: sc.px(sc.flat(a.to.cells?.[0] ?? V.me.at)) }) // the rest of the hand goes with it (Jettison)
    if (events.some((e) => e.t === 'draw')) past = [] // what has been seen cannot be unseen
    const next = !end && !led && options.takes?.(api, key) // a ship that went out in the same moment and has something to do there is in the hand at once
    sc.hastens(); if (events.some((e) => e.t === 'roll')) sc.rolls() // before she is told what lies in her bays now: each shows it when it has come round
    S = state; since = events; lifted = null; focus = null; ends = false; laid = a.card ?? null; if (!guide) tape.push({ key, state })
    if (end) { root.classList.add('playing'); busy = true; swings = false; cardsOf.sink(); hull = V.me.hull; his = V.him?.hull; loads = V.me.sides?.map((q) => ({ ...q, on: [...q.on] })) }
    refresh(); if (end) thinks(); if (!busy && !events.some((e) => e.t === 'gun')) sc.arm(V.me) // what is laid in a gun is seen at once; what fires is open when it has fired
    if (next && sendable(ship(next))) { lifted = next; about() }
    const played = show(events, before, end, shown); draw(); guide?.changed?.(played); return end ? played.then(() => mind) : played
  }
  // ------------------------------------------------ her ships that are out: `see` says where each can be sent, and the key is made of it (../shadow/README.md)
  const ship = (id) => V.ships?.find((q) => q.id === id), shipName = (q) => cards[q.card]?.name ?? kinds[q.kind]?.name ?? q.kind
  const sendable = (q) => !!q && !busy && !guide?.open && !rules.over(S) && !!(q.cells?.length || q.foes?.length || q.bays?.length)
  const berths = ['port bow', 'port middle', 'port stern', 'starboard bow', 'starboard middle', 'starboard stern']
  /** The key of a ship that is sent, with what Undo says of it. */
  function sending(key, led = false) {
    const [what, id, to] = key.split(':'), q = what === 'send' && ship(id); if (!q || (guide && !led && !guide.only(key))) return null
    const foe = bodies(V).find((b) => b.id === to); return { key, kind: 'send', ship: id, undo: `${shipName(q)}, ${foe ? `to ${foe.id === 'him' && V.him.name ? V.him.name /* a captain goes by his name */ : `the ${shipName(foe)}`}` : to[0] === 'b' ? `home, ${berths[to.slice(1)]}` : 'to its place'}` }
  }
  /** An end of him: his bow or his stern, as far as it is drawn as one. */
  const third = (n) => ((l = V.him.long ?? [-3, 3], end = l[+(n === 'bow')]) => (Math.abs(end) < 3 ? [end] /* half of a ship is short: its last row */ : [end - Math.sign(end), end]))().flatMap((s) => [-1, 0, 1].map((o) => { const [a, b] = V.him.facing; return [V.him.at[0] + a * s - o * b, V.him.at[1] + b * s + o * a] }))
  /** An end of him and the bays that lie in it have the same points. The end goes before them, until the ship has been sent there this turn: taken up again it finds the bays there, and after that the end. Which part goes before part n for ship q, or undefined.
   *  (The lead, 2026-12-24: "Every order the rules allow must be possible by hand". With his bow in reach no press gave his foremost bays.) */
  const SHARE = { bow: [0, 3], stern: [2, 5] }
  function before(q, n) { const end = Object.keys(SHARE).find((k) => k === n || SHARE[k].includes(n)), again = q.sent && q.on === 'him' && q.with === end; return !q.him.includes(end) ? undefined : n !== end ? (again ? undefined : end) : again ? SHARE[end].find((b) => q.him.includes(b)) : undefined }
  /** Where a ship can be sent: [{ key, cells, pts, who | bay | place, below: the key that goes before it at the same points }]. */
  function sends(q) {
    const at = (c) => sc.px(sc.flat(c)), may = (t) => !guide || guide.only(t.key), K = `send:${q.id}:`
    return [
      // an end of him is his whole last third, as onHim has it, and of the end and the bays that lie there only those are lit that a press there gives
      ...(q.him ?? []).map((n) => { const c = V.him.bays[n]?.cells ?? third(n), over = before(q, n); return { key: `${K}him:${n}`, him: n, cells: c, ...(over !== undefined && { below: `${K}him:${over}` }), pts: c.map((q) => sc.px(sc.flat(q), sc.UP)) } }),
      ...[...(q.foes ?? []), ...legal.filter((k) => k.ship === q.id && k.key === `${K}${k.to?.id}` && !q.foes?.includes(k.to.id)).map((k) => k.to.id) /* a torpedo that Fighters can take out is no foe in `see`, and one could not let them go on it (a stranger, 2026-12-23) */].filter((id) => id !== 'him').map((id) => bodies(V).find((b) => b.id === id)).filter(Boolean).map((b) => ({ key: K + b.id, who: b, cells: b.cells, pts: [...b.cells.map(at), at(b.at)] })),
      ...(q.bays ?? []).map((n) => ({ key: `${K}b${n}`, own: true, bay: n, cells: V.me.bays[n].cells, pts: [sc.px(holdOf(n), sc.UP), ...V.me.bays[n].cells.map((c) => sc.px(sc.flat(c), sc.UP))] })),
      ...sets(q, at), ...(q.cells ?? []).map((c) => ({ key: `${K}c${c[0]},${c[1]}`, place: true, cells: [c], pts: [at(c)] })),
    ].filter(may)
  }
  /** Something went wrong that the match can go on without: it is told where faults are told. */
  const wrong = (e) => (globalThis.reportError ?? console.error)(e)
  /** Plays what happened. A new END cuts short what is still playing; anything else waits its turn behind it. */
  let last = Promise.resolve(), plays = 0, gives = null // the film in which he gives his orders: her turn has begun by then, and only the marks wait until his ships are out
  const giving = () => gives === film
  function show(events, before, end, shown = null) {
    const mine = end ? ++film : film, live = () => mine === film, on = shown && shown.told === JSON.stringify(acts(events, before)) ? shown : null // the turn is being shown already, and goes on from there as the turn itself
    if (end) { if (on) takesUp(on, mine); else { if (shown) { pre = null; tags.querySelectorAll('.pre').forEach((e) => e.remove()); sc.backs(before, 0.12) } else sc.settle(before) } sc.stays(true); last = Promise.resolve() }
    const won = end && !V.him && rules.over(S) === 'won', told = async (events, before, sent, own) => { try { await sc.run(acts(events, before).map((a) => (sent ? { ...a, sent } : a)), land, live, won, !sent, own) } catch (e) { wrong(e); if (live()) sc.stands() } } // a fault in the picture cuts it short and never holds the match up (a player on the phone sat before a picture that stood still, 2026-12-23)
    plays++; last = last.then(async () => { if (shown && !on) await wait1(130); return !live() ? null : !on ? told(events, before, !end) : on.stage === 'rested' ? on.last.length ? sc.run(on.last, land, live) : wait1(160) : on.done }).then(async () => { const said = end ? await mind : null; plays--; if (!live()) return; if (won) { await sc.rests(); if (!live()) return }
      if (!end) return busy ? undefined : finish(false)
      if (rules.over(S)) { sc.stays(false) /* the turn has played: the eye may go where the end is seen, or whoever waits for it waits for good */; frame(V, F, 0.9, true); await sc.arrived(); return live() ? finish(true) : undefined }
      // The turn is over and hers begins: her lifts rise while the picture moves over and he gives his orders, and a card can be taken meanwhile. What she lays plays after them. (The lead, 2026-12-23: "The turn is no longer than it was", and what he orders is seen.)
      gives = film; plays++; finish(true, said?.before ?? bodies(V)); await sc.arrived(); if (live() && said?.events.length) { await told(said.events, said.before, true, true); if (live()) leavesTrails(said.before) } plays--; if (live() && !plays) await sc.arrived()
      if (!live()) return; gives = null; if (plays) draw(); else finish(false) })
    return last
  }
  const SLIDE = 0.6 // seconds: the picture moves over by what she has gone, once, when all have arrived
  /** What he has just ordered leaves a thin line of his from where each lay, so that one sees them go on: until her first order, or for two and a half seconds. */
  let trails = null
  function leavesTrails(before) { const was = new Map(before.map((b) => [b.id, b.at])), all = bodies(V).filter((b) => !b.mine && was.has(b.id) && String(was.get(b.id)) !== String(b.at)).map((b) => [was.get(b.id), b.at]); if (!all.length) return; const mine = trails = all; setTimeout(() => { if (trails === mine) { trails = null; if (!busy) draw() } }, 2500) }
  /** begins: how all lie as her turn begins, where he still gives his orders. */
  function finish(end, begins = null) { if (end) { busy = swings = false; loads = null; root.classList.remove('playing') } if (busy) return; if (wide) frame(V, F, 1); else if (end && !rules.over(S) /* how a match ends has a way of its own there: ending() */) { sc.slides(begins ? SLIDE : 0); frame(V, F, begins ? SLIDE : 0, true) } sc.settle(begins ?? bodies(V)); hull = V.me.hull; his = V.him?.hull; if (end || rules.over(S)) dress(); gauge(); draw(); if (end && V.chase && V.turn === V.chase && !rules.over(S)) sc.voice.comes(V.him.name, (V.him.at[0] - V.me.at[0]) / 9); if (!rules.over(S)) return void (end && sings()); void ending() }
  /** The great ships that are no more. */
  const sunk = () => (rules.over(S) ? [V.me.hull <= 0 && 'me', V.him && V.him.hull <= 0 && 'him'].filter(Boolean) : [])
  /** How a match ends is what was played for: the picture holds on it before anything lies over it, and it moves over for the box. Any press goes on. (The lead, 2026-12-23.) */
  /** and what she sings ends with it: it comes to rest when he has broken up, or at once where nobody great was; with her it runs down */
  const stills = (dead) => sc.voice.plays(dead.includes('me') ? 'lost' : rules.over(S) === 'won' ? 'won' : null, 0, '', dead.length ? 1.6 : 0)
  let closing = null; async function ending() {
    const dead = sunk(); stills(dead); if (guide) { for (const id of dead) void sc.dies(id); return } if (!V.him && !dead.length) return result()
    root.classList.add('ended'); layout(); frame(V, null, 0.9, true); const came = road?.ended() ? cameTo() : null; let on = null; const seen = new Promise((go) => { on = closing = go }); void Promise.all([...dead.map((id) => sc.dies(id)), least ? sc.arrived() : new Promise((go) => setTimeout(go, dead.length ? 2000 : 900)), came?.stands(2400)]).then(() => (least && closing === on ? together() : null)).then(() => on()); await seen; if (closing === on) await came?.stands(900, true); if (closing !== on) return; closing = null; if (least) void together(true); result()
  }
  /** Both fell in one turn, and she stands: the best end a match can have. His end first; then her bar comes down to her, what she has lost goes out of it, and her last room is lit alone. It flickers for as long as she creaks (../her/voice.js, stays) and stands when she has settled, and then it is said. now: a press went on, so all of it is there at once.
   *  (The lead, 2026-12-23: "his end first, then her last mark of hull stays lit alone and three words, 'She holds together'". The three words are the lead's.) */
  let least = 0 // so many marks of her hull are left whatever hits her in this turn
  function together(now = false) {
    let e = root.querySelector('.tb-holds'); const has = !!e; if (!has) {
      e = el('div', 'tb-holds', `${opened(sc.solid('me'), V.me.hullMax, { size: phone ? 'phone' : '', is: (i) => (i ? '' : 'on') })}<b>She holds together</b>`); root.append(e); root.classList.add('alone')
      const pts = bodies(V).flatMap((b) => b.cells).map((c) => sc.px(sc.flat(c), sc.UP)), hers = V.me.cells.map((c) => sc.px(sc.flat(c), sc.UP)), [x, y] = [0, 1].map((k) => hers.reduce((n, p) => n + p[k], 0) / hers.length), half = e.offsetHeight / 2 + (phone ? 26 : 44), wide = e.offsetWidth / 2, high = [Math.max(...hers.map((p) => p[1])) + half, Math.min(...hers.map((p) => p[1])) - half], low = (v) => v + half > innerHeight - 8 || v - half < (phone ? 30 : 60)
      const under = (v) => pts.filter((p) => Math.abs(p[0] - x) < wide + 40 && Math.abs(p[1] - v) < half - 6).length + (low(v) ? 99 : 0); e.style.left = `${x}px`; e.style.top = `${under(high[0]) <= under(high[1]) ? high[0] : high[1]}px`
      const row = e.querySelector('.rooms'), last = row.querySelector('i'), rest = [...row.children].filter((q) => q !== last), a = top.querySelector('.tb-hull .rooms').getBoundingClientRect(), b = row.getBoundingClientRect(), k = a.width / b.width, mid = b.left + b.width / 2 - (last.getBoundingClientRect().left + last.offsetWidth / 2), opt = (duration, delay = 0, easing = 'ease-out') => ({ duration, delay, easing, fill: 'both' })
      row.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${k})` }, { transformOrigin: '0 0', transform: 'none' }], opt(450, 0, 'cubic-bezier(.5,0,.2,1)'))
      rest.forEach((q, i) => q.animate([{}, { opacity: 0, translate: '0 14px' }], opt(260, 480 + 45 * (rest.length - 1 - i), 'ease-in'))); last.animate([{}, { translate: `${mid}px 0` }], opt(420, 560 + 45 * rest.length, 'ease-in-out'))
      last.animate([1, 0.35, 0.95, 0.25, 0.8, 0.15, 0.6, 0.12, 0.5, 1].map((opacity) => ({ opacity })), opt(1500, 1500, 'linear')) // louder and faster, and it does not go out
      last.animate([{ scale: '1' }, { scale: '1.9', filter: 'brightness(1.5)', offset: 0.2 }, { scale: '1.45' }], opt(420, 3000)); e.querySelector('b').animate([{ opacity: 0, scale: '1.25' }, { opacity: 1, scale: '1' }], opt(240, 3000))
    }
    const all = e.getAnimations({ subtree: true }); if (now) { all.forEach((a) => a.finish()); root.classList.remove('alone'); return null } return Promise.all(all.map((a) => a.finished)).then(() => new Promise((go) => setTimeout(go, 1300)), () => {})
  }
  /** What the last match of a run came to, large beside the two ships and before any other page opens: his wreck alone did not say it (2026-12-27). A match in the middle of a run says it on its own page (matched).
   *  stands(ms, now): it has stood for so long. now: somebody pressed, and it is there at once. */
  function cameTo() {
    const won = rules.over(S) === 'won', e = el('div', `tb-over${won ? '' : ' hers'}`, `<b>${won ? `${esc(V.him?.name || 'He')} is beaten.` : 'She is beaten.'}</b>`, root), comes = e.animate([{ opacity: 0, scale: '1.25' }, { opacity: 1, scale: '1' }], { duration: 240, delay: 300, easing: 'ease-out', fill: 'backwards' }); let there = 0; const is = comes.finished.then(() => (there = performance.now()))
    return { stands: async (ms, now = false) => { if (now) comes.finish(); await is; await wait1(ms - (performance.now() - there)) } }
  }
  /** The last page of a lost run is headed with the same words (road.js, ends): they stand while the picture changes and go up to there, so they are read once. */
  function goesUp() {
    const e = root.querySelector('.tb-over.hers'), h = e && panel.querySelector('.ends h2'); if (!h) return; const a = e.getBoundingClientRect(), b = h.getBoundingClientRect(), [from, to] = [e, h].map((q) => parseFloat(getComputedStyle(q).fontSize)); h.style.visibility = 'hidden'; if (!sc.calm) for (const q of panel.querySelectorAll('.ends>p')) q.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, {}], 650) // the lines under it come when it is past them
    e.animate([{}, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${to / from})` }], { duration: sc.calm ? 0 : 450, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).finished.catch(() => {}).then(() => { e.remove(); h.style.visibility = '' })
  }
  /** One press shows the end of whatever is happening. */
  /** The same for an order within the turn, which holds nobody up. */
  function hurry() { if (busy || !plays) return; film++; last = Promise.resolve(); sc.stands(); finish(false) }
  let lastly = null, asked = false // the words of the last page while they are not there yet, and that somebody has pressed for them
  function skip() { if (lastly) { lastly(); return true } if (sc.flying) { sc.voice.cut(); sc.lands(); cardsOf.rest(); return true } if (closing) { asked = true; closing(); return true } if (!busy) return false; film++; last = Promise.resolve(); tags.querySelectorAll('.fly').forEach((e) => e.remove()); sc.stands(); if (mind) { sc.settle(bodies(V)); void mind.then(() => { if (busy) finish(true) }) } else finish(true); return true } // his answer is waited for, however often one presses
  /** What Undo takes back, by its name, or null: an order of this turn, or whatever else the one who holds the run has kept. (On Regular that is "all the way up to the last act boss": the owner, 2026-12-24; the words are in road.js.) */
  const wait1 = (ms) => new Promise((go) => setTimeout(go, ms)), F0 = (id) => bodies(V).find((b) => b.id === id)?.at
  const undoes = () => past.at(-1)?.text ?? (busy || guide ? null : road?.takes() ?? null)
  function undo() {
    if (undoes() === null || road && !road.undoes(past.at(-1)?.S)) return
    sc.sound('taken'); const p = past.pop(); S = p.S; if (!guide) tape.pop(); row = p.row; if (!busy) film++; last = busy ? last : Promise.resolve(); lifted = null; sc.hastens(); refresh(); if (!busy) sc.settle(bodies(V), p.ship ? 0.35 : 0); draw()
    guide?.changed?.(); const q = p.ship && ship(p.ship); if (q) fly(q.cell, 'taken back', 'held')
  }
  /** The blow that ends a match: there is no next turn, and what speaks of one goes out, his and hers. (The lead, 2026-12-23: "so that nothing but things is in the picture".) */
  const fell = () => !guide && !!rules.over(S) && (hull <= 0 || V.him && his <= 0), falls = () => { if (fell() && !root.matches('.fell')) draw() }
  function land(what, d) {
    if (what === 'hit' && d.to === 'him' || what === 'ram') { for (const [who, n] of what === 'hit' ? [['him', d.dmg]] : d.by === 'both' ? [['me', d.dmg], ['him', d.cost]] : [[d.to, d.dmg], [d.by, d.cost]]) if (who === 'him') his -= n; else if (who === 'me') hull -= n; gauge(); falls() } // whoever rams may also be the half of him that broke off
    if (what === 'act' && d.do === 'dies' && !d.then && !d.half) { if (d.id === 'him') { his = 0; gauge() } /* at the wall in his hull he breaks with some of it left */ frame(V, null, 0.9, true) } // nobody goes on from here: the panes go with the ship
    if (what === 'act') { const was = swings; swings = d.do === 'turn' && d.id === 'me'; if (swings !== was) draw() }
    if (what === 'gone' && d.lights) { hull += d.lights; gauge(); sc.voice.mends(d.lights) } // what comes back with it
    if (what === 'hit' && d.to === 'me') { hull -= d.dmg || 0; gauge(); falls() } // her bar loses it in the moment of the blow, whatever the page says about it
    if (options.land?.(what, d, api)) return // a toy that shows it in its own way
    if (what === 'act') return
    if (what === 'side' && loads) { const q = loads.find((l) => l.side === d.side); if (q) q.on = q.on.filter((c) => c.fresh || c.mute); deck() }
    if (what === 'hit' && loads && d.to === 'me') { const q = loads.find((l) => l.side === d.side); if (q && !d.guard) q.on.splice(Math.max(0, q.on.length - (d.out ?? d.stopped))); deck() }
    if (what === 'hit' && words.hit) { if (d.by !== 'hull') fly(d.cell, words.hit(d), d.to === 'me' ? 'harm' : 'good') }
    else if (what === 'hit') { fly(d.cell, `${d.dmg ? `−${d.dmg}` : ''}${d.stopped ? `<i>${d.stopped} held</i>` : ''}`, d.to === 'me' ? 'harm' : 'good') }
  }
  // ------------------------------------------------ what is painted on the cells
  const mid = (cells) => { let x = 0, z = 0; for (const c of cells) { const [a, b] = sc.flat(c); x += a; z += b } return [x / cells.length, z / cells.length] }
  const mid2 = (cells) => [0, 1].map((i) => cells.reduce((n, c) => n + c[i], 0) / cells.length)
  const bow = (b) => { const f = sc.face(b.face), [cx, cz] = sc.flat(b.at), far = Math.max(...b.cells.map((c) => { const [x, z] = sc.flat(c); return (x - cx) * Math.cos(f) + (z - cz) * Math.sin(f) })); return [cx + Math.cos(f) * far, cz + Math.sin(f) * far, f] }
  const astern = (x, z, t) => { const a = rules.TURNS ? sc.face(V.me.face) + Math.PI : t, d = rules.TURNS ? 1.05 : 0.85; return [x - Math.cos(a) * sc.S * d, z - Math.sin(a) * sc.S * d] } // where the picture turns with her, beside the arrow: behind it stand the marks of her guns
  const outline = (p, cells, color, k, { w = 2.4, dash = 0, wash = 0, y, but } = {}) => { if (wash) for (const c of cells) p.poly(sc.poly(c), color, wash, y); for (const { cell, face } of sc.rim(cells)) if (!but?.has(String(cell))) p.line(sc.edge(cell, face), w, color, k, { dash, y }) }
  const tag = (pos, h, html, cls, rim = false) => { const e = el('div', `tag ${cls}`, html, tags); e.pos = pos; e.h = h; e.rim = rim; place(e); return e }
  /** A label with `rim` never leaves the picture: when its place does, it stands at the rim (data-rim: which one) and --to says which way. */
  const rimmed = (e, [x, y]) => {
    const half = phone ? 13 : 22, over = /\bover\b/.test(e.className) ? half * 1.8 : 0, [top, low] = free(x), l = phone ? 14 : 24, r = innerWidth - l, out = x < l || x > r || y - over < top + half || y > low - half, down = y < innerHeight / 2 ? 1 : -1
    if (out && /\bneeds\b/.test(e.className) && x > 0 && x < innerWidth && y > top && y < low) { e.stands = null; e.classList.remove('tight', 'low'); if (/\bquiet\b/.test(e.className)) { delete e.dataset.rim; return [x, y] } e.dataset.rim = 'beside'; return [Math.max(l + 40, Math.min(r - 40, x)), y + down * half * 2.2] } // whoever is in the picture is seen: no arrow lies on a ship, and the name of one that is pointed at stands beside it (the lead, 2026-12-23, letter 43b: the Chaser)
    let side = null; e.wide ??= e.offsetWidth; let u = Math.max(l, Math.min(r, x)); if (out && !e.broad) { e.dataset.rim ??= 'top'; e.broad = e.offsetWidth } const broad = (e.broad ?? 0) / 2; if (out && x >= l && x <= r) for (const q of cover) if ((q.top + q.bottom < innerHeight) === down > 0 && (u < q.left - 8 || u > q.right + 8) && u + broad > q.left - 8 && u - broad < q.right + 8) u = u < q.left ? q.left - 9 - broad : q.right + 9 + broad /* half of its name would lie under the buttons beside it: a little to the side, and it stays at the rim. "Chaser in 2" stood in the middle of the board (act 1 by hand, 2026-12-23) */
    let [t, b] = out ? free(x > r ? u - broad : x < l ? u + broad : u, broad) : [top, low]
    if (out && b - t < half * 5) { const q = cover.filter((c) => u > c.left - 8 && u < c.right + 8 && c.height > half * 6); if (q.length) { side = u < innerWidth / 2 ? 'left' : 'right'; u = side === 'left' ? Math.max(...q.map((c) => c.right)) + 12 : Math.min(...q.map((c) => c.left)) - 12 } [t, b] = free(u) } // a whole column of buttons lies there: beside it
    let v = Math.max(t + half, Math.min(b - half, y)); if (out) for (const q of tags.children) { if (q === e) break; if (q.stands && Math.abs(q.stands[1] - v) < half * 1.7 && Math.abs(q.stands[0] - u) < (q.wide + e.wide) / 2 + 8) v = q.stands[1] + down * half * 1.8 } // one under the other
    e.stands = out ? [u, v] : null
    const way = /west/.test(e.className) ? -1 : /east/.test(e.className) ? 1 : 0, a = x + way * 30, z = a + way * e.wide; e.classList.toggle('tight', !out && !!way && cover.some((q) => q.left < Math.max(a, z) && q.right > Math.min(a, z) && q.top < y + 12 && q.bottom > y - 12)) // a button lies where its words would stand
    e.classList.toggle('low', !out && y > low - (phone ? 44 : 64)) // no room under it for its words
    if (out) { e.dataset.rim = side ?? (x > r ? 'right' : x < l ? 'left' : y > v ? 'bottom' : 'top'); e.style.setProperty('--to', `${Math.atan2(y - v, x - u).toFixed(3)}rad`) } else delete e.dataset.rim
    return out ? [u, v] : [x, y]
  }
  /** What lies over the board: the cards, the line over them, the buttons. free(x): from where to where the board is seen there, `wide` to each side. */
  let cover = []; const grounded = () => { cover = [...root.querySelectorAll('.tb-hand .card, .tb-first:not(:empty), .tb-right, .tb-top, .tb-left, .tb-guide')].map((e) => e.getBoundingClientRect()).filter((q) => q.height && q.width) }
  const free = (x, wide = 0) => { let t = 0, b = innerHeight; for (const q of cover) if (x + wide > q.left - 8 && x - wide < q.right + 8) { if (q.top + q.bottom < innerHeight) t = Math.max(t, q.bottom); else b = Math.min(b, q.top) } return [t, b] }
  const place = (e) => { const at = sc.px(e.pos, e.h), [x, y] = e.rim ? rimmed(e, at) : at; e.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` }
  const hers = (c) => V.me.cells.some((q) => same(q, c))
  function fly(cell, html, cls) { if (!html) return; const e = tag(sc.flat(cell), hers(cell) ? sc.UP + 20 : 25, `<span>${html}</span>`, `fly ${cls}`); setTimeout(() => e.remove(), cls === 'why' ? 1700 : 1100) }

  const six = makeSix({ sc, tag, outline, words, cards, phone })
  /** No words lie on other words: who comes later in this list gives way, to whichever side, by as little as it takes. (A player, 2026-12-22: "3 on starboard st..." under another one, and a ship's number under "safe".) */
  const FIRST = ['size', 'brings', 'hit', 'strikes', 'doom', 'takes', 'waits', 'fresh', 'short', 'when'], rank = (e) => { const i = FIRST.findIndex((c) => e.classList.contains(c)); return i < 0 ? 99 : i }
  function apart() {
    const all = [...tags.children].filter((e) => e.classList.contains('tag') && !e.classList.contains('fly') && !e.classList.contains('whole')).sort((a, b) => rank(a) - rank(b)); for (const e of all) e.style.translate = ''
    const boxes = all.map((e) => e.getBoundingClientRect()), stand = []
    if (say.offsetHeight) stand.push(say.getBoundingClientRect()) // and none on the line that says which turn is shown
    boxes.forEach((r, i) => {
      if (!r.width) return; let [x, y] = [0, 0], open = []; const been = new Set()
      // the nearest free place: past whoever stands there, to each of the four sides of it, and on from there
      for (let n = 0; n < 200; n++) {
        const q = stand.find((q) => Math.min(q.right, r.right + x) - Math.max(q.left, r.left + x) > 4 && Math.min(q.bottom, r.bottom + y) - Math.max(q.top, r.top + y) > 3); if (!q) break
        for (const to of [[x, q.top - r.bottom - 1], [x, q.bottom - r.top + 1], [q.left - r.right - 1, y], [q.right - r.left + 1, y]]) { const k = to.map(Math.round).join(); if (!been.has(k)) { been.add(k); open.push(to) } }
        open.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); [x, y] = open.shift()
      }
      if (x || y) all[i].style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
      stand.push({ left: r.left + x, right: r.right + x, top: r.top + y, bottom: r.bottom + y })
    })
  }
  document.fonts?.addEventListener('loadingdone', () => { fit(); if (V?.me.sides && !busy) apart() }) // words are wider in their own letters
  /** Her deck while a turn plays: what each side has left. */
  const deck = () => { if (loads) six.slots(V.me, loads, { quiet: true }) }
  function drawSix() {
    const d = gaze === null ? null : D[gaze], v = d?.V ?? V, f = d ? d.F : peek?.F ?? F, seen = d ? v : f?.seen ?? v, held = drag?.uid ?? lifted, places = held ? spots() : []
    for (const q of places) if ((q.wheel || q.cells) && !d) lit(q, peek?.key === q.key)
    const over = places.find((q) => q.key === peek?.key)?.side ?? null
    // Whoever sails against her stands in a cell of his own colour, so that he is counted at first glance: the ships are as small as they are.
    for (const b of seen.foes) { sc.low.poly(sc.poly(b.at, 0.93), THEM, 0.1, 0.36); outline(sc.low, b.cells, THEM, focus && focus !== b.id ? 0.4 : 1, { w: 2.8, y: 0.6 }); const [u, v] = sc.g.spin([b.at[0] - seen.me.at[0], b.at[1] - seen.me.at[1]], -seen.me.face); if (v < 0 && v > -4 && Math.abs(u + v / 2) < 5) outline(sc.high, b.cells, THEM, 0.6, { w: 2, dash: 7, y: 0.6 }) } // behind her it is seen through her
    six.paint({ V: seen, F: f, still: !!d, hot: over ?? hot, focus, before: d?.before })
    for (const [k, is] of [['now', 'brings'], ['next', 'waits name']]) if (seen.me[k]) tag(sc.flat(seen.me.at), sc.UP, k === 'now' ? esc(cards[seen.me[k]].name) : `<i>${esc(cards[seen.me[k]].name)}</i>`, `${is} whole`)
    six.slots(seen.me, seen.me.sides, { lost: taken(f?.turns[0]), still: still(f), hits: struck(f?.turns[0]), hot, open: held ? new Set(places.map((q) => q.side).filter(Boolean)) : null, over })
    // a side that cannot hurt who stands before it says so while a card is held over it (it fires next turn), or while it is pointed at
    const side = over ?? hot, then = over ? D[0] : null, who = side && !d && !(then?.over) ? Object.entries((then ? then.shut : rules.shut?.(S)) ?? {}).find(([, on]) => on.includes(side))?.[0] : null
    if (who) { const all = then ? then.V : V, at = V.me.sides.find((q) => q.side === side).cells[1] ?? V.me.sides.find((q) => q.side === side).cells[0]; tag(sc.flat(at), sc.UP, `${then ? 'Next turn it c' : 'C'}annot hurt the ${esc(kinds[all.foes.find((q) => q.id === who).kind].name)}`, 'shut') }
    say.innerHTML = d ? `<b>${d.wheel === null ? 'Next turn' : ['The turn after, if she swings to port', 'The turn after, if she goes straight on', 'The turn after, if she swings to starboard'][d.wheel + 1]}</b>${phone ? `<ul>${six.says(d, 99, D)}</ul>` : ''}` : V.last && !held ? words.last ?? '' : V.turn === 1 && !held && !guide && words.first ? [!trip?.leg && words.first, !trip?.leg && !F?.turns[0]?.shots.some((s) => !s.mine) && words.calm, ahead && words.dread?.(ahead)].filter(Boolean).join(' ') : ''
    say.classList.toggle('future', !!d); const opens = !d && V.turn === 1, ask = (opens || d && !phone) && top.querySelector('[data-do=how]')?.getBoundingClientRect(); say.classList.toggle('opens', opens); say.style.left = ask ? `${Math.round(ask.right + (phone ? 6 : 20))}px` : ''; root.classList.toggle('gazing', !!d); root.classList.remove('plays')
  }
  /** What a card that is held over its place would put on the board lies there already: in a bay of hers, in her tube, or out there. seen: what one sees when it is let go there; null: it is over nothing. */
  function tries(seen) {
    const real = new Set(bodies(V).map((b) => b.id)), out = seen ? bodies(seen).filter((b) => !real.has(b.id)) : [], bays = (v) => [...v.me.bays ?? [], v.me.tube]
    sc.tries((seen ?? V).me, out, real); tried = !!seen && (out.length > 0 || bays(seen).some((c, i) => c?.holds && !bays(V)[i]?.holds)); ghost.classList.toggle('lies', tried)
  }
  /** Shows a whole future on the board; null brings the present back. */
  let cool = false // a card was just put to the wheel from its row: the present stands until the pointer has left the rows
  function look3(i) { if (i === gaze || busy || (cool && i !== null)) return; gaze = i; focus = null; frame(i === null ? V : D[i].V, i === null ? F : D[i].F, 0.3); sc.settle(bodies(i === null ? V : D[i].V), 0.3); left.querySelectorAll('.deal').forEach((e) => e.classList.toggle('seen', e.dataset.deal === String(i))); about(); draw() }

  /** The board as it will be. With a card in the hand over a place, as it would be. */
  /** A card may change what its own swing does: with it in the hand the rows show the futures with that very card at the wheel. */
  function hold() {
    const uid = drag?.moved ? drag.uid : lifted; if (uid === held || busy || base.length < 2) return
    held = uid; D = base.map((d, i) => { const k = uid && d.wheel !== null && legal.find((q) => q.card === uid && q.to?.wheel === d.wheel); return k ? dealt(rules.step(S, k.key).state)[i] : d })
    const e = left.querySelector('.deals'); if (e) e.outerHTML = rows()
  }
  const rows = () => six.rows(D, { chosen: chosen(), gaze, helm: V.me.orders.find((o) => o.in === 1)?.text, card: V.me.ordered && cards[V.me.ordered]?.name })
  function draw() {
    root.classList.toggle('fell', fell()); root.classList.toggle('his', fell() && !!V.him && his <= 0); beat.stir(); hold(); grounded(); if (!busy) sc.falls(V.falls)
    { const uid = drag?.uid ?? lifted; if (uid !== handles.uid) handles = { uid, all: uid ? signed(uid) : [] } }
    const { low, high } = sc; low.clear(); high.clear(); tags.querySelectorAll('.tag:not(.fly)').forEach((e) => e.remove()); root.classList.toggle('carrying', !!(drag || lifted)); root.classList.toggle('sending', !!ship(drag?.uid ?? lifted))
    if (!drag && !lifted) sc.lift(null); const lay = !busy && peek && !ship(drag?.uid ?? lifted) && legal.some((k) => k.key === peek.key && k.card && !k.key.endsWith(':me') /* that goes on her and lies in no place: a Barrel Roll starts from what her bays hold now */) ? peek.F.seen : null; if (lay || tried) tries(lay)
    if (V.me.sides) { if (busy) { say.innerHTML = ''; root.classList.add('plays'); deck() } else { drawSix(); apart() } low.done(); high.done(); return }
    if ((busy || giving()) && !drag && !lifted && (!peek || swings)) { options.marks?.(api, null); low.done(); high.done(); return }
    const f = peek?.F ?? F
    if (trails && !pre) for (const [a, b] of trails) low.line([sc.flat(a), sc.flat(b)], 2 * sc.unit, THEM, 0.75, { y: 0.7 })
    options.marks?.(api, f) // what will happen is drawn from sight.js, by signs.js and the page
    if (ship(drag?.uid ?? lifted)) for (const e of [...tags.children]) if (!e.matches('.fly,.less,.next,.then')) e.remove() // while one of hers is in the hand ONE sign stands: at the place it will go to, what it does there. Over a free space, dashed, also whom it could get to from there next turn (the lead, 2026-12-24: "each lit at itself with the number it would take"). And what it costs her as things would be then (the lead, 2026-12-23, letter 42), and what goes through at his sides with it (letter 46: "so that one sees the fourth ship change it")
    aims.clear(); const places = drag || lifted ? spots() : [], sea = places.filter((t) => t.place).map((t) => t.cells[0]); if (sea.length) { const black = new Set([...(f?.seen.me.shadow ?? []), ...(f?.turns[0]?.after.me.shadow ?? [])].map(String)); for (const c of sea) low.poly(sc.poly(c, 0.92), YOU, black.has(String(c)) ? 0.05 : 0.13, 0.7); outline(low, sea, YOU, 0.7, { w: 2, y: 0.75 }) }
    const gives = legal.find((k) => k.key === peek?.key)?.part, stood = gives && V.me.parts?.find((q) => q.id === gives); if (stood) { const [x, z] = partAt(stood), r = sc.S * 0.62, a = sc.face(V.me.face), c = Math.cos(a) * r, n = Math.sin(a) * r, form = [[1.35, 1], [1.35, -1], [-1.35, -1], [-1.35, 1]].map(([u, o]) => [x + u * c - o * n, z + u * n + o * c]); high.poly(form, WHITE, 0.22, sc.UP + 0.4); high.line([...form, form[0]], 3, WHITE, 1, { y: sc.UP + 0.5 }); tag([x, z], sc.UP + 26, `<span>${esc(words.parts?.[gives]?.name ?? '')}</span>`, 'part') } // whose order it is, on her (the lead, 2026-12-23)
    const out = ship(drag?.uid ?? lifted); sc.over(places.find((t) => t.own && t.key && t.key === peek?.key)?.cells ?? null); const had = out && out.hauls?.find((q) => q.id === whom(out.id)) /* what a Hauler has hold of */; sc.lift(had ? null : out?.id ?? null); let kept = null /* whoever lies beside the one it is sent to and keeps it, his Corvette: its work ends at that one, and so do the line, the rim and the number (a newcomer, 23 December: "his Corvette pulls my Fighters off him, only his card list says so") */; if (out && peek) { const t = places.find((b) => b.key === peek.key), q = f.seen.ships?.find((b) => b.id === (t?.of && ship(t.of) ? t.of /* what one of hers does where it is set down */ : out.id)); if (q && t) { const text = t.bay != null ? 'home' : options.sign?.(api, q, onto, f) ?? q.does, to = t.him != null ? 'him' : t.who?.id, works = to ? [q.work ?? []].flat() : []; kept = works.some((w) => w.to === to) ? null : bodies(f.seen).find((b) => b.id === works[0]?.to) ?? null; low.line([sc.flat(out.cell), t.of ? sc.flat(t.from) : t.bay != null ? sc.flat(mid2(t.cells)) : sc.flat(q.cell), ...(kept ? [sc.flat(kept.at)] : [])], 5, WHITE, 0.95, { y: 1 }); if (kept) { const [a, b] = [q.cell, kept.at].map(sc.flat); low.tip(b, Math.atan2(b[1] - a[1], b[0] - a[0]), 22, WHITE, 1); outline(low, kept.cells, WHITE, 1, { w: 4, y: 1.2, wash: 0.3 }) } if (text.html ?? text) Object.assign(tag(kept ? sc.flat(kept.at) : t.who ? mid(t.cells) : sc.flat(q.cell), t.bay != null ? sc.UP : 4, text.html ?? esc(text), `does${kept ? ' kept' : ''}${text.html ? ' signs' : ''}`).dataset, { gives: t.key, ...(onto && { onto }) }) } }
    const shotAt = (turn, is = () => true) => new Set((turn?.shots ?? []).flatMap((s) => s.hits).filter((h) => h.to === 'me' && h.bay >= 0 && is(h)).flatMap((h) => V.me.bays?.[h.bay]?.cells ?? []).map(String)), shot = shotAt(f?.turns[0]), soon = out ? new Set() : shotAt(f?.turns[1], (h) => h.dmg || h.lost)
    for (const t of places) { const on = !!t.key && peek?.key === t.key; if (!t.place || on) lit(t, on && !kept); if (t.own) { const b = bayOf(t); if (b >= 0) { if (t.cells.some((c) => shot.has(String(c)))) high.poly(frameOf(b), HARM, 0.5, sc.UP + 0.9) } else for (const c of t.cells) if (shot.has(String(c))) high.poly(sc.poly(c, 0.94), HARM, 0.5, sc.UP + 0.9) } /* it can go there, and it will be shot there: filled, over the green of the bay */ if (t.own && t.cells.every((c) => soon.has(String(c)) && !shot.has(String(c)))) { const b = bayOf(t), form = b >= 0 && frameOf(b); form ? high.line([...form, form[0]], 3 * sc.unit, HARM, 1, { y: sc.UP + 1 }) : outline(high, t.cells, HARM, 1, { w: 3 * sc.unit, y: sc.UP + 1 }) } /* and there next turn: the same red rim as on her when nothing is held, for the light of the bay lay over it. (The owner, 2026-12-24, of HOLD FAST and meant for every game: "we should show highlights of the acceptable positions"; and where a place matters more just now, its mark looks different) */ if (t.who) { const e = tag(mid(t.cells), 4, `<span>${plussed(cards[t.who.card]?.name ?? kinds[t.who.kind]?.name ?? '')}</span>`, 'aim', true); if (e.dataset.rim) aims.set(t.key, e); else e.remove() } }
    if (no?.why) { if (!no.here) outline(no.cell ? low : high, [no.cell ?? no.at], HARM, 1, { w: 4, y: no.cell ? 1 : sc.UP + 0.8, wash: 0.25 }); if (!drag) tag(sc.flat(no.at), no.here ? 0 : sc.UP + 20, `<span>${esc(no.why)}</span>`, `whynot${no.here ? ' here' : ''}`) }
    // One of hers that is held over what it can go to lies there already, and one that does not go there says so by a sign at the thing it is held over, before it is let go and for a moment after, and by no word. (The lead's letter 53, 2026-12-24: "WHILE it is held one sees where it will be when the turn ends (its body there, not only a line), and the target answers yes or no before the finger lets go. After letting go what was shown stands there. If it cannot do it at all, it flies back visibly, and at the thing it was dropped on the reason stands for a moment as a sign [...] nothing else.")
    const goes = had && peek && places.find((t) => t.of && t.key === peek.key); if (had) sc.tows(out.id, had.id, had.cell, out.cell, goes?.cells[0], goes && f.seen.ships.find((b) => b.id === out.id)?.cell); else sc.tows()
    if (out && !had) { const q = peek && f.seen.ships?.find((b) => b.id === out.id), t = q && places.find((b) => b.key === peek.key), home = t?.bay != null; sc.lays(out.id, out.cell, t ? (home ? mid2(t.cells) : q.cell) : null, t && !home ? q.face : null) }
    if (nay) { const at = nay.cells ?? [nay.at], deck = !nay.cell, on = deck ? high : low, y = deck ? sc.UP + 0.8 : 1; outline(on, at, HARM, 1, { w: 5, y, wash: 0.3 }); const e = tag(mid(at), deck ? sc.UP : 0, icon(nay.is, null, { pic: `<b class="word">${nay.is === 'far' && nay.n ? `${nay.n} too far` /* "→| 5" was read as the distance (24 December 2026) */ : `${nay.why[0].toUpperCase()}${nay.why.slice(1)}` /* a box with an arrow in it told nobody that a Corvette held the one space there (a player by hand, 28 December 2026) */}</b>` }), 'whynot sign'); e.dataset.why = nay.why; e.setAttribute('aria-label', nay.why) }
    low.done(); high.done(); if (left.offsetHeight !== reckoned) fit(); grounded(); for (const e of tags.children) if (e.rim) place(e) // a toy's marks may have written on a button and made it higher: what stands under it makes room
    if (!info.hidden && info.classList.contains('column')) column() // a button over it may have become higher
    options.rests?.(api)
  }

  // ------------------------------------------------ the places a card can go
  /** A sign that is seen is a handle of the order it names, whatever great ship or space lies under it. The page writes the keys on it (`data-gives`), and at whom small it stands (`data-onto`). (By hand, 2026-12-24: "1, stops it" stood over a Boarding Pod at her bay, and a press there sent the Fighters to his bow.)
   *  Where one stood that has gone, the place under the pointer decides, for that is what is lit then. But the sign of somebody small stood beside them, over whoever lies behind, and means them still; and where the place takes nothing, the sign that stood there is taken. (The lead, 2026-12-24.) */
  const signed = (uid) => [...tags.querySelectorAll('[data-gives]')].filter((e) => e.dataset.gives.split(':')[1] === uid && e.style.visibility !== 'hidden').map((e) => { const r = e.getBoundingClientRect(), [u, v] = sc.px(e.pos, e.h); return { keys: e.dataset.gives.split(' '), onto: e.dataset.onto, pos: e.pos, h: e.h, left: r.left - u, right: r.right - u, top: r.top - v, bottom: r.bottom - v } })
  let handles = { uid: null, all: [] } // the signs of what is in the hand as they stood when it was taken up: while a ship is held one alone stands, and one goes to where one has read them
  /** The place that one of these signs names, if it stands or stood there: at somebody small that one, at any point of it. */
  function onSign(x, y, signs) {
    const s = signs.find((s) => { const [u, v] = sc.px(s.pos, s.h); return x >= u + s.left && x <= u + s.right && y >= v + s.top && y <= v + s.bottom }); if (!s) return null
    const uid = drag?.uid ?? lifted, out = ship(uid), all = spots(); if (s.onto && out) return onThing(out, x, y, rules.refuses?.(S, uid) ?? [], all, s.onto)
    const far = (t) => Math.min(...t.pts.map((p) => Math.hypot(p[0] - x, p[1] - y))), [t] = all.filter((t) => s.keys.includes(t.key)).sort((a, b) => far(a) - far(b)); return t ?? null
  }
  const sideOf = (face) => { const T = sc.g.turns, r = (face - V.me.face + T) % T; return r === 0 ? 'bow' : r === T / 2 ? 'stern' : r < T / 2 ? 'starboard' : 'port' }
  /** A card that moves a foe to a space names whom (`of`). Then the foe is a place as well: pressed first, only its own spaces are lit. A space that two could come to is for the one the rules name first.
   *  (A player, 2026-12-22: "I choose the square, the game chooses the boat, and it took the wrong one twice", and dropped on the foe itself the card did nothing.) */
  let whose = null; const whom = (uid = drag?.uid ?? lifted) => (whose?.uid === uid ? whose.id : null)
  function spots(uid = drag?.uid ?? lifted) {
    const all = ways(uid), who = whom(uid), out = ship(uid); if (out?.hauls?.length) return hauling(out, all, who, V, (c) => sc.px(sc.flat(c))); if (!all.some((q) => q.of)) return all
    if (who) return all.filter((q) => q.of === who)
    return [...all.filter((q, i) => all.findIndex((o) => same(o.cells[0], q.cells[0])) === i), ...[...new Set(all.map((q) => q.of))].map((id) => { const b = bodies(V).find((o) => o.id === id); return { pick: id, who: b, cells: b.cells, pts: b.cells.map((c) => sc.px(sc.flat(c))) } })]
  }
  function choose(id, uid) { lifted = uid; whose = { uid, id }; const all = spots(uid); if (all.length === 1 && !ship(uid)) return press(all[0].key); hand.querySelectorAll('.card').forEach((c) => c.classList.toggle('up', c.dataset.uid === lifted)); look(null); draw() }
  function ways(uid) {
    const out = ship(uid); if (out) return sends(out)
    return legal.filter((k) => k.card === uid).map((k) => {
      const t = k.to ?? {}
      if (t.cell) return { key: k.key, of: t.of, cells: [t.cell], pts: [sc.px(sc.flat(t.cell))] }
      if (t.cells) return { key: k.key, cells: t.cells, pts: t.cells.map((c) => sc.px(sc.flat(c))) } // several spaces are one place: whoever stands in them is meant with them
      if (t.own) { const cells = Array.isArray(t.own[0]) ? t.own : [t.own]; const b = t.tube ? -1 : bayOf({ own: true, cells }); return { key: k.key, own: true, cells, ...(t.tube && { ahead: t.beside }), pts: [...(b < 0 ? [] : [sc.px(holdOf(b), sc.UP)]), ...cells.map((c) => sc.px(sc.flat(c), sc.UP)), ...(t.beside ?? []).map((c) => sc.px(sc.flat(c)))] } }
      if (t.id) { const q = bodies(V).find((b) => b.id === t.id); return { key: k.key, who: q.id === 'me' ? null : q, cells: q.cells, own: q.id === 'me', pts: q.cells.map((c) => sc.px(sc.flat(c))) } }
      if (t.side && V.me.sides) { const q = V.me.sides.find((s) => s.side === t.side), i = V.me.sides.indexOf(q), [a, b] = sc.g.dirs[(((V.me.face - i) % 6) + 6) % 6], mine = q.cells[i % 3 ? 1 : 0]; return { key: k.key, side: t.side, pts: [...q.cells.map((c) => sc.px(sc.flat(c), sc.UP)), ...[1, 2].map((n) => sc.px(sc.flat([mine[0] + a * n, mine[1] + b * n])))] } }
      if (t.side) { const cells = sc.rim(V.me.cells).filter((e) => sideOf(e.face) === t.side).flatMap(({ cell, face }) => [1, 2].map((n) => walk(sc.g, cell, face, n))).filter((c, i, all) => all.findIndex((d) => same(c, d)) === i && !hers(c)); return { key: k.key, cells, side: t.side, pts: cells.map((c) => sc.px(sc.flat(c))) } }
      if (t.wheel !== undefined) { const [x, z, f] = bow(V.me), pts = [0.3, 0.6, 0.9].map((u) => { const [cx, cz] = sc.flat(V.me.at), r = Math.hypot(x - cx, z - cz) + sc.S * (t.wheel ? 0.9 : 2.9 + 2 * u), q = f + t.wheel * u; return [cx + Math.cos(q) * r, cz + Math.sin(q) * r] }), b = left.querySelector(`[data-wheel="${t.wheel}"]`)?.getBoundingClientRect(); if (gaze === null || !arrows.has(t.wheel)) arrows.set(t.wheel, pts.map((p) => sc.px(p))); return { key: k.key, wheel: pts, box: b, deal: D.findIndex((d) => d.wheel === t.wheel), pts: [...arrows.get(t.wheel), ...(b ? [[b.x + b.width / 2, b.y + b.height / 2]] : [])] } }
      return { key: k.key, board: true, pts: [] }
    })
  }
  function lit(t, on) {
    if (t.below && !on) return
    const up = t.own || t.him != null, k = on ? (t.own ? 0.1 : 0.6) : up ? 0.3 : 0.2 /* the light in the bay is seen through it */, p = up ? sc.high : sc.low, y = up ? sc.UP + 0.5 : 0.8
    if (t.pick && ship(drag?.uid ?? lifted)) return ring(sc, t.cells[0], YOU, on); const b = t.of && (on || whom()) && (t.from ?? bodies(V).find((q) => q.id === t.of)?.at); if (b) { const at = [b, t.cells[0]].map(sc.flat); sc.low.line(at, on ? 5 : 2, on ? WHITE : YOU, 0.9); sc.low.tip(at[1], Math.atan2(at[1][1] - at[0][1], at[1][0] - at[0][0]), on ? 22 : 13, on ? WHITE : YOU, 1) }
    const bay = bayOf(t); if (bay >= 0) { const form = frameOf(bay); p.poly(form, YOU, k, y); p.line([...form, form[0]], on ? 4.6 : 2, on ? WHITE : YOU, 0.95, { y: y + 0.3 }) }
    else if (t.cells) { for (const c of t.cells) p.poly(sc.poly(c, 0.9), YOU, k, y); outline(p, t.cells, on ? WHITE : YOU, 0.95, { w: on ? (t.own ? 4.6 : 3.4) : 2, y: y + 0.3 }) }
    if (t.ahead) { const row = t.ahead.slice(0, 3).filter((c) => !bodies(V).some((b) => b.cells.some((q) => same(q, c)))); for (const c of row) sc.low.poly(sc.poly(c, 0.9), YOU, on ? 0.45 : 0.2, 1.2); if (row.length) outline(sc.low, row, on ? WHITE : YOU, 0.95, { w: on ? 4 : 2.4, y: 1.5 }) } // a Torpedo goes into the tube at her bow, and the spaces before it say so (the lead, 2026-12-23)
    if (t.wheel) { sc.low.line(t.wheel, on ? 12 : 7, on ? WHITE : YOU, 0.9); const [a, b] = t.wheel.slice(-2); sc.low.tip(b, Math.atan2(b[1] - a[1], b[0] - a[0]), on ? 40 : 30, on ? WHITE : YOU, 1) }
  }
  let onto = null // the small thing a ship in the hand is held over
  const aims = new Map() // whom the card in hand can go to and who lies outside the picture: named at the rim, and the name takes the card (a fresh player, 2026-12-22: Fighters were lit and nobody was seen for them)
  const arrows = new Map() // where the wheel's places are on the glass: they stay under the pointer while the picture moves to the future it points at
  /** Where on a great ship a space lies, counted from its middle: so many ahead, so many to starboard. */
  const along = (q, [x, y]) => { const [a, b] = q.facing, dx = x - q.at[0], dy = y - q.at[1]; return [dx * a + dy * b, dy * a - dx * b] }
  /** Where one bay of hers ends and the next begins, along her, in spaces: halfway between the two holds one sees. The rules count a hit at a bay by its spaces, and by those a third of her bow hold lay in the bay behind it: a card let go on the hold at her bow went into the middle one (by hand, 27 December 2026). */
  const SILLS = [0, 1].map((i) => (HOLDS[i].x + HOLDS[i + 1].x) / 2 / sc.S), bayUnder = (at) => { const [t, o] = along(V.me, at); return (o < 0 ? 0 : 3) + (t > SILLS[0] ? 0 : t < SILLS[1] ? 2 : 1) }
  /** Which bay of hers a lit place is, or -1: the tube is none, and neither is she as a whole. */
  const bayOf = (t) => (t.own && !t.ahead && t.cells.length < 4 ? V.me.bays?.findIndex((b) => b.cells.some((c) => same(c, t.cells[0]))) ?? -1 : -1)
  /** The outline of such a bay on her, as far as a press on it goes: four corners, in the measure of the board. */
  const frameOf = (b) => { const [a, c] = V.me.facing, r = b % 3, [from, to] = r === 0 ? [SILLS[0], 3.5] : r === 1 ? [SILLS[1], SILLS[0]] : [-3.5, SILLS[1]], side = b < 3 ? -1 : 1; return [[from, 0.5], [to, 0.5], [to, 1.5], [from, 1.5]].map(([t, o]) => sc.flat([V.me.at[0] + t * a - o * side * c, V.me.at[1] + t * c + o * side * a])) }, holdOf = (b) => { const [a, c] = V.me.facing, t = HOLDS[b].x / sc.S, o = b < 3 ? -1 : 1; return sc.flat([V.me.at[0] + t * a - o * c, V.me.at[1] + t * c + o * a]) }
  /** Whether a lit bay or end of a great ship is drawn there, at the height of its frame. */
  const framed = (x, y, id) => { const at = sc.cellUnder(x, y, sc.UP), b = id !== 'him' && Math.abs(Math.abs(along(V.me, at)[1]) - 1) <= 0.5 && Math.abs(along(V.me, at)[0]) <= 3.5 ? bayUnder(at) : -1; return spots().some((t) => ((id !== 'him' && t.own) || (id !== 'me' && t.him != null)) && (bayOf(t) >= 0 ? bayOf(t) === b : t.cells?.some((c) => [0, 1].every((i) => Math.abs(c[i] - at[i]) <= 0.5)))) }
  /** The point of a great ship that one sees there: in a lit frame the point of the frame, else of its hull as it is drawn, and beside it at the height of its deck. (The floor of a bay lies lower than its frame: the upper third of a lit bay went to the next one, or was "way blocked". The net of points of held.check, 23 December.) */
  const seen = (id, x, y, drawn) => (drawn?.id === id && !framed(x, y, id) ? drawn.cell : sc.cellUnder(x, y, sc.UP))
  /** Which part of him is meant, as he is seen: his first third is his bow, his last one with the engines his stern, and between them it is the side that lies nearer. Where that end cannot be reached, its outer rows are the bay that lies there; whatever cannot be reached says why.
   *  (The lead, 2026-12-23, letter 41: Bombers let go on his engines went to his starboard side, 2 hull for 4.) */
  function onHim(x, y, no, drawn) {
    const all = V.him && ship(drag?.uid ?? lifted) ? spots() : null; if (!all || (drawn && drawn.id !== 'him')) return null
    const [t, o] = along(V.him, seen('him', x, y, drawn)); const [aft, fore] = V.him.long ?? [-3, 3]; if (!drawn && (t > fore + 0.6 || t < aft - 0.6 || Math.abs(o) > 1.6)) return null
    const end = t > (fore < 3 ? fore - 0.5 : 1.5) ? 'bow' : t < (aft > -3 ? aft + 0.5 : -1.5) ? 'stern' : null, bay = (o < 0 ? 0 : 3) + (t > 1.5 ? 0 : t < -1.5 ? 2 : 1), to = (n) => all.find((q) => q.him === n)
    const c = [0, 1].map((i) => V.him.at[i] + (end ? (end === 'bow' ? fore : aft) * V.him.facing[i] : (o < 0 ? -1 : 1) * [-V.him.facing[1], V.him.facing[0]][i])), r = no.find((r) => r.to.cell && same(r.to.cell, c)), first = to(end ?? bay); return (first?.below && to(bay)) ?? first ?? (end && (!r /* a Pod: it goes to no end */ || Math.abs(o) > 0.5) ? to(bay) : null) ?? (r ? { why: r.why, is: r.is, n: r.n, at: c, cells: end ? third(end) : V.him.bays[bay]?.cells } : null)
  }
  /** Whoever holds that bay of hers shut, as the place for what is held, if it can go to him: his arms lie over the bay, and nothing else there takes anything. (By hand, 2026-12-24: Fighters let go on the Boarding Pod in her bay were told "held shut", three times.) */
  function keeper(x, y, no, at) { const by = V.me.bays?.find((c) => c.by && c.cells.some((q) => same(q, at)))?.by, out = ship(drag?.uid ?? lifted), t = by && (out ? onThing(out, x, y, no, spots(), by) : spots().find((q) => q.who?.id === by)); return t?.key ? t : null }
  /** There is no dead gap on her: every point of her hull, and up to half a space beside it for a card, belongs to the nearest bay that takes what is held. A bay that does not take it says why when it is pressed itself.
   *  (A fresh player, 2026-12-23: a press on the dark crack between her two halves dropped the card without a word, three times.) */
  function onHer(x, y, no, drawn) {
    const bays = spots().filter((t) => t.own), shut = no.filter((r) => r.to.own); if (!bays.length && !shut.length) return null
    const at = seen('me', x, y, drawn), off = (c) => Math.hypot(...[0, 1].map((i) => Math.max(0, Math.abs(c[i] - at[i]) - 0.5))), says = (r) => ({ why: r.why, is: r.is, n: r.n, at: r.to.own, cell: r.cell })
    if (Math.min(...V.me.cells.map(off)) > (ship(drag?.uid ?? lifted) ? 0 : 0.6)) return null
    const under = sc.cellUnder(x, y), tube = bays.find((t) => t.ahead), closed = !tube && shut.find((r) => same(r.to.own, V.me.tube?.cells?.[0] ?? [])); if (tube?.ahead.some((c) => [0, 1].every((i) => Math.abs(c[i] - under[i]) <= 0.5)) && !bays.some((t) => t.cells.some((c) => !off(c)))) return tube // the spaces before her bow belong to the tube in it, and not to the bays beside it
    const [t1, o1] = along(V.me, at); if ((tube || closed) && (t1 > 3.5 ? Math.abs(o1) < 2.2 : t1 > 1.5 && Math.abs(o1) < (phone && t1 > 1.9 ? 0.75 : 0.5) /* between two side bays the finger had 18 dots for it, and has as many as for each of them (a player by hand, 28 December 2026) */ + Math.max(0, t1 - 2.5) * 0.4)) return tube ?? says(closed) // her nose, as wide as it is drawn, and all that is before her (the lead, 2026-12-23, letter 41: a Spread let go near her nose went to the port bow bay)
    const lit = !bays.length && spots().find((t) => t.cells?.some((c) => [0, 1].every((i) => Math.abs(c[i] - under[i]) <= 0.5))); if (lit) return lit // no bay takes it, and what lies beside her is lit: the press is meant for that (2026-12-23, by the walk of the first lessons with a finger: half of a foe at her bow refused the Grapple)
    const mine = V.me.cells.some((c) => !off(c)) && Math.abs(along(V.me, at)[1]) > 0.5 ? bays.find((t) => bayOf(t) === bayUnder(at)) : null; if (mine) return mine // the hold one sees there is the one that is meant
    const itself = shut.find((r) => !off(r.to.own)); if (itself && !bays.some((t) => t.cells.some((c) => !off(c)))) return keeper(x, y, no, itself.to.own) ?? says(itself)
    const near = (list, cells) => list.map((q) => [Math.min(...cells(q).map(off)), q]).sort((a, b) => a[0] - b[0])[0]?.[1]
    return near(bays, (t) => t.cells) ?? says(near(shut, (r) => [r.to.own]))
  }
  /** What missed is put down: it is no longer chosen, and the next press begins anew. (The owner's helper, 2026-12-23: "a Corvette missed, and the next press, meant for the Fighters, sent the Corvette […] A press never spends what one did not mean." Until then it was held still.) */
  function puts() { lifted = whose = null; byKey = false; hand.querySelectorAll('.up').forEach((c) => c.classList.remove('up')); if (gaze !== null) look3(null); look(null); cost(); draw(); raise() }
  /** Why a ship in hand cannot go to this empty place: '' where it lies itself. */
  function shutTo(out, x, y) { const at = sc.cellUnder(x, y).map(Math.round), o = out.hauls?.find((t) => t.id === whom(out.id))?.cell ?? out.from ?? out.cell, far = Math.abs(at[0] - o[0]) + Math.abs(at[1] - o[1]), no = (why, is, n) => ({ why, is, n, at, cell: at }); return !far || same(out.cell, at) ? null : out.held ? no('it is held', 'held') : far > out.move ? no(`Out of reach: goes ${out.move}`, 'far', far - out.move) : [...bodies(V), ...(V.rubble ?? []).map((c) => ({ cells: [c] }))].some((b) => b.cells.some((c) => same(c, at))) ? no('no room', 'full') : ((d) => (d ? no(d.why, d.is, d.n) : no('way blocked', 'blocked')))(rules.dear?.(S, out.id, at)) } // two words, there where it was let go (the lead's words, 2026-12-23)
  /** A press that does nothing says why where it was made. */
  /** A card that is held over somebody it cannot go on says so there, before it is let go: { why, at }, or null over free space. (His torpedo with a green frame, and the card back in the hand without a word: a player by hand, 28 December 2026.) */
  function notThere(x, y) { const uid = drag?.uid ?? lifted; if (!uid || ship(uid) || drag && y >= drag.top) return null; const b = sc.bodyUnder(x, y), q = b && b.id !== 'me' && bodies(V).find((o) => o.id === b.id); if (!q) return null; const id = V.hand.find((c) => c.uid === uid)?.id, why = spots(uid).length ? cards[id]?.goes : rules.refuses?.(S, uid)?.[0]?.why ?? cards[id]?.goes; return why ? { why, at: q.at } : null }
  function nowhere(x, y, uid) { const out = ship(uid), id = [...V.hand, ...(V.fleet ?? [])].find((c) => c.uid === uid)?.id; if (out) return stays(shutTo(out, x, y) ?? { why: 'way blocked', is: 'blocked', at: sc.cellUnder(x, y).map(Math.round) }); stays({ here: true, why: spots(uid).length ? cards[id]?.goes : rules.refuses?.(S, uid)?.[0]?.why ?? cards[id]?.goes, at: sc.cellUnder(x, y) }) }
  /** A ship of hers let go ON a small thing does its work to that thing, at whatever point of its picture or of its space that was; if there is no space from which it could, it says why. Where nothing of the kind lies: undefined.
   *  (A stranger, 2026-12-23: Fighters dropped right on a torpedo, one label said "stops it" and another "no room", and a finger's breadth lower it worked. The lead's letter 42: "whatever I let go on is what I mean".) */
  function onThing(out, x, y, no, all, drawn, flat) {
    const small = bodies(V).filter((b) => b.id !== 'me' && b.id !== 'him' && b.id !== out.id && b.id !== whom()), at = sc.cellUnder(x, y), b = small.find((b) => b.id === drawn) ?? (drawn ? null : small.find((b) => sc.outside(b.id, x, y) <= 0) ?? (framed(x, y) ? null : small.find((b) => b.cells.some((c) => [0, 1].every((i) => Math.abs(c[i] - at[i]) <= 0.5)))) /* its space, but not where a lit bay stands over that */); if (!b) return undefined
    const key = options.meets?.(api, out.id, b.id), t = (key && all.find((t) => t.key === key)) ?? all.find((t) => t.who?.id === b.id); if (t) return { ...t, on: b.id }
    if (b.mine && flat) return flat /* there is nothing it could do to one of hers, and the space beside that one is lit */; const r = no.find((r) => r.to.cell && b.cells.some((c) => same(c, r.to.cell))), [u, v] = sc.px(sc.flat(b.at)), { why, is, n } = r ?? shutTo(out, u, v) ?? { why: 'no room', is: 'full' }; return { why, is, n, at: b.at, cell: r?.cell ?? b.at, cells: b.cells }
  }
  /** Whoever small is seen there: neither of the great ships, and not the one that is held. */
  const smallAt = (x, y, but, body = sc.bodyUnder(x, y, but)) => bodies(V).find((b) => !['me', 'him', but, whom()].includes(b.id) && (b.id === body?.id || sc.outside(b.id, x, y) <= 0))
  /** The place under the finger, if there is one near enough. Where the toy `refuses` the card and that is nearer, it is no place but says why: { why, at }. */
  function under(x, y, reach = phone ? 46 : 44) {
    const uid = drag?.uid ?? lifted, out = ship(uid), drawn = sc.bodyUnder(x, y, out?.id), body = out && drawn?.id === whom() ? null : drawn /* what a Hauler has hold of lies over the place that is meant */, small = !!smallAt(x, y, out?.id, body) // whoever small is seen there is meant before the sign of another one
    const sign = small ? null : onSign(x, y, [...signed(uid), ...handles.all.filter((s) => s.onto)]); if (sign) return sign
    const t = placeAt(x, y, reach, out, body); return small || (t && !t.why) ? t : onSign(x, y, handles.all) ?? t
  }
  /** The same by the board alone, without its signs. */
  function placeAt(x, y, reach, out, body) {
    const no = rules.refuses?.(S, drag?.uid ?? lifted, whom() ?? undefined) ?? [], all = spots(), within = (t, on) => t.cells?.some((c) => [0, 1].every((i) => Math.abs(c[i] - on[i]) <= 0.5)), flat = all.find((t) => !t.own && t.him == null && within(t, sc.cellUnder(x, y))) ?? all.find((t) => t.ahead && within({ cells: t.ahead }, sc.cellUnder(x, y))) /* what lies before her bow is the tube's */ /* the lit space that the pointer is in */, drawn = body?.id, away = (pts) => Math.min(...pts.map((p) => Math.hypot(p[0] - x, p[1] - y))), hers = onHer(x, y, no, body)
    const thing = out && onThing(out, x, y, no, all, drawn, flat); if (thing) return thing
    const stands = !out /* a ship in the hand is not thrown: on his hull his middle bay took every one of them */ && !flat && drawn && bodies(V).find((b) => b.id === drawn)?.cells, lane = stands && all.find((t) => !t.own && t.cells?.length > 2 && t.cells.some((c) => stands.some((q) => same(c, q)))); if (lane) return lane // whoever stands in the spaces a thing flies through is what it is thrown at
    const foe = all.find((t) => t.who && t.who.id === drawn); if (foe) return foe // a foe that is drawn there is meant, at her side and between the four spaces of a Gunship too, where nothing took the Grapple (the list of 2026-12-23, 2)
    if (hers) return flat && (hers.why || drawn !== 'me' && !within(hers, sc.cellUnder(x, y, sc.UP)) || away([sc.px(sc.flat(flat.cells.length > 1 ? mid(flat.cells) : flat.cells[0]))]) < away([...(hers.cells ?? [hers.at]).map(sc.flat), ...(hers.cells ? [mid(hers.cells)] : [])].map((q) => sc.px(q, sc.UP)))) ? flat : hers // she stands high, and a lit space right behind her lies half under her: where her hull is drawn the nearer of the two is meant, beside it the space (a fresh player, 2026-12-23: "the label ate my press", an order was spent)
    const his = onHim(x, y, no, body); if (his && (drawn === 'him' || !flat)) return his
    const other = drawn && !['me', 'him'].includes(drawn) && drawn !== whoIs(drag?.uid ?? lifted) && bodies(V).find((b) => b.id === drawn); if (other && (!flat || flat.cells.length < 3 && away(other.cells.map((c) => sc.px(sc.flat(c)))) < away([sc.px(sc.flat(mid(flat.cells)))]))) { const r = no.find((r) => r.to.cell && other.cells.some((c) => same(c, r.to.cell))); return r ? { why: r.why, is: r.is, n: r.n, at: r.to.cell, cell: r.cell ?? r.to.cell } : null } // somebody else lies there who is no place for it, and it says why: the lit space beside or behind them is not what was meant (the lead, 2026-12-23, letter 41)
    let best = null, d = reach; const first = options.finds?.(api), eases = (t, p) => (first?.has(t.key) ? Math.min(16, ...all.filter((o) => o !== t).flatMap((o) => o.pts).map((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) / 2)) : 0) // what can stop what comes is what the finger finds first, and never where another lit place has its middle
    if (!flat) for (const r of no) { const at = r.to.own ?? r.to.cell, p = sc.px(sc.flat(at), r.to.own ? sc.UP : 0), k = Math.hypot(p[0] - x, p[1] - y); if (k < d) { d = k; best = { why: r.why, is: r.is, n: r.n, at, cell: r.cell ?? r.to.cell } } }
    const row = all.find((t) => t.box && x >= t.box.x && x <= t.box.right && y >= t.box.y && y <= t.box.bottom); if (row) return row
    if (!flat) for (const [key, e] of aims) { const q = e.getBoundingClientRect(); if (x > q.left - 10 && x < q.right + 10 && y > q.top - 10 && y < q.bottom + 10) return all.find((t) => t.key === key) }
    if (flat) return flat // what is lit takes it, at any point of it: the middles lie askew, and at a corner the next one's was nearer (the same)
    for (const t of all) { if (t.below) continue; if (t.board && y < hand.getBoundingClientRect().top - 10) return t; for (const p of t.pts) { const far = Math.hypot(p[0] - x, p[1] - y), k = far - eases(t, p); if (k < d) { d = k; best = t } } }
    return best
  }
  /** Why the card in hand cannot go where it is held: said while it is there, and who lies in the way is marked. (A fresh player, 2026-12-22: a Torpedo that is dragged and cannot go says nothing.) */
  let going = false // the picture moves, or something new stands in it
  let nay = null // the same of one of hers, as a sign: { why, is: which sign (icons.js), n, at, cells }
  let no = null; function tell(t) { const r = t?.why ? t : null; if (r?.is || nay) { if (nay?.why === r?.why && String(nay?.at) === String(r?.at)) return; nay = r?.is ? r : null; if (nay) no = null; if (nay || !r) return draw() } if (no?.here && !t) return; if (no?.why === r?.why && String(no?.at) === String(r?.at)) return; no = r; ghost.dataset.why = r?.why ?? ''; draw() }
  /** After the card went back it stands there a while longer. (A fresh player, 2026-12-22, saw no word of it while it rose and went in a second.) */
  const stays = (t, dead = true) => { if (dead) sc.sound('dead'); if (t.is) { nay = t; setTimeout(() => { if (nay === t) { nay = null; draw() } }, 2000); return } no = t; setTimeout(() => { if (no === t) { no = null; draw() } }, 2600) }
  function look(key) {
    if ((peek?.key ?? null) === (key ?? null)) return
    const t = key && D.length > 1 && spots().find((q) => q.key === key && q.deal > 0)
    if (t) { peek = { key }; look3(t.deal); return } if (gaze !== null) look3(null)
    peek = key ? { key, F: future(rules, rules.step(S, key).state) } : null; cost(); draw(); raise()
  }

  // ------------------------------------------------ the words around it
  const name = (k) => k.undo ?? (k.card ? cards[V.hand.find((c) => c.uid === k.card)?.id]?.name : null) ?? k.text
  let his = null // what is left of him, while a turn plays; null: what the state says
  /** When he breaks off, and what then counts: only in a match, and not in a lesson. */
  const lasts = () => (guide || rules.over(S) ? null : words.lasts?.(V) ?? null)
  /** Both bars. While a turn is shown they are counted down from blow to blow; at rest each is what the state says, whichever way the turn was left (a stranger, 2026-12-23: "0" here and 1 in his box). */
  function gauge() {
    if (V.him) bar(root.querySelector('.tb-him'), busy ? his ?? V.him.hull : V.him.hull); bar(top.querySelector('.tb-hull'), busy ? Math.max(least, hull) : V.me.hull)
  }
  /** A bar goes to n. In a turn its rooms burst open one after the other, the foremost first, and the number counts along; what is mended is closed the same way. Room i of the row stands for the hull i + 1. (Polish 2, 2026-12-23: "loses its marks one by one at the moment of the blow, not all at once".) */
  function bar(e, n) {
    if (!e) return; n = Math.max(0, n); const all = e.querySelectorAll('i'), b = e.querySelector('b'), was = e.shown ?? n, less = n < was; e.shown = n
    if (!busy || was === n && !e.runs) { if (e.runs) for (const q of [b, ...all]) for (const a of q.getAnimations()) a.cancel(); e.runs = 0; all.forEach((q, k) => { q.classList.toggle('on', k < n); q.classList.remove('shuts') }); b.textContent = n; return }
    for (let k = 0; k < Math.abs(n - was); k++) {
      const i = less ? was - 1 - k : was + k, q = all[i]; if (!q) continue; const wait = (e.runs = (e.runs ?? 0) + 1) * 75 - 75, says = less ? i : i + 1
      q.animate(null, wait).onfinish = () => { q.classList.remove('dims', 'heals'); q.classList.toggle('on', !less); q.classList.toggle('shuts', !less); if (less) { bursts(q); q.animate([{ backgroundColor: '#fff' }, { backgroundColor: '#fff', offset: 0.3 }, {}], { duration: 240, pseudoElement: '::before' }) } }
      b.animate(null, wait + 30).onfinish = () => { b.textContent = says; e.runs-- }
    }
    if (less) e.animate([{}, { translate: '-5px 0' }, { translate: '4px 1px' }, { translate: '-2px 0' }, {}], { duration: 240 })
  }
  const ORDER = ['A', 'D', 'W', 'S', 'F', 'R', 'Q', 'E', ''], HOT = { wheel: { '-1': 'A', 1: 'D' }, side: { port: 'Q', starboard: 'E' } }
  const PAIRS = ['A', 'D', 'Q', 'E', 'S', 'W', 'F', 'R', ''] // on the phone, with a part that brings more orders: two beside each other, port and starboard, less and more, and Fire below them. ("Swing to starboard now" lay outside the screen: a player on the phone, 2026-12-23)
  const chosen = () => { const o = legal.some((k) => k.to?.wheel) ? null : S.wheel; return o ? -o : 0 }
  /** Under the name of an order that a part of hers gives beside the plain one: that part, and that it comes once. (Act 3 by hand, 2026-12-24: two buttons beside each other, both "Swing to port now", and which of them spends the Bow Thrusters stood nowhere on them.) */
  const fromPart = (k) => { const w = k.part && k.to ? words.parts?.[k.part] : null; if (!w) return ''; const pic = w.pic ?? k.part; api.faces?.now([pic]); return `<small>${icon('part', 'once', { pic: `<span class="port" data-pic="${esc(pic)}"></span>`, name: w.name, says: w.text })}</small>` }
  const keyOf = (k) => k.hot ?? (k.to?.wheel ? HOT.wheel[k.to.wheel] : k.to?.side && k.kind === 'fire' ? HOT.side[k.to.side] : /ahead/i.test(k.text) ? 'W' : '')
  let row = [], rowOf = null // the places of the hand: [{ id, uid }], uid null when that card is laid
  /** A card that is laid leaves its place empty until the next turn, and the others stay where they are. (Asked for on 2026-12-22: "the hand closes up after each card, so the next press took the wrong one". It still closed
   *  when the pointer had left it, and a player's second card stayed in the hand without a word.) Cards that are alike are counted anew by the rules (charge#2 becomes charge#1), so which place is empty is said by `gone`, the card that was laid. */
  function places(gone = null) {
    const cards = V.hand ?? []; if (rowOf !== V.turn) { row = cards.map((c) => ({ id: c.id, uid: c.uid })); rowOf = V.turn; return cards.slice() }
    const next = cards.slice(); row = row.map((q) => { const i = q.uid && q.uid !== gone ? next.findIndex((c) => c.id === q.id) : -1; return { ...q, uid: i < 0 ? null : next.splice(i, 1)[0].uid } })
    for (const c of next) { const free = row.find((q) => !q.uid); if (free) Object.assign(free, { id: c.id, uid: c.uid }); else row.push({ id: c.id, uid: c.uid }) } // what comes home or is drawn takes the first empty lift, or stands at the right end: nothing that lies there moves, and the keys 1 to 9 stay with their cards (the lead, 2026-12-23, letter 42b: "twice the wrong card laid" when a flight came home)
    return row.map((q) => cards.find((c) => c.uid === q.uid) ?? null)
  }
  /** No card is cut: its words are as small as they must be. Again when the letters have come, and when the hand has another width: the shell shows this page only after it was drawn. */
  /** The hand as it fits: the words as large as they can be, and the lifts from side to side where they need it. Her orders are never under a lift: on a phone with that many of both they lie side by side below the bar, until the turn is over. (The lead, 2026-12-23: with six cards a finger on Fire took up the Slow Torpedo.) */
  let reckoned = 0 // how high her orders were when that was last reckoned
  let lap = { at: null } // where the lifts stand (fit)
  let lane = null // the turn in which they do
  let line = {} // how they lie: row.js, and in which turn, and how much of their words they leave to the one that is raised (less: 1 where they go, 2 all)
  let lifts = { high: 0 } // how high the lifts stand, all of them, until the turn is over: none goes down because the longest one was laid
  const pointed = () => [...hand.children].findIndex((e) => over && e.querySelector('.card')?.dataset.uid === over) // which place the pointer is at
  function fit() {
    if (!V) return // the letters have come, and there is no match yet
    const pays = below.querySelector('.crew'); let beside = 0; const paid = (over) => { pays?.classList.toggle('over', over); beside = pays && !over ? pays.offsetWidth + (phone ? 4 : 10) : 0; root.style.setProperty('--pays', `${beside}px`) }
    const all = [...hand.querySelectorAll('.lift')], w = innerWidth, side = phone ? 124 : 244, lip = phone ? 14 : 24, n = hand.children.length, gap = phone ? 4 : 10, big = 1 + larger(), most = Math.round((phone ? 118 : 196) * big), slight = (phone ? 100 : 150) * big, full = (w - 2 * side + gap) / n - gap < slight, of = `${V.turn} ${w} ${innerHeight} ${big}`
    // All as wide as each other, and all say as much. What goes first when there is no room is where a card goes, then the size of the words (never under `least`), then the words, all of them: then a lift has its picture, its name and its cost, and the words are on the one that is raised. (The lead, 2026-12-23, letter 43: "Never three dots, never half a sentence")
    const words = (broad) => { hand.classList.toggle('broad', broad); paid(false); if (!phone /* there they never leave their corner: "Swing, Fire and the dots change their places when the hand grows" (a player by hand, 28 December 2026) */ && broad && hand.clientWidth / n < 175 * big /* their words need the width */) paid(true)
      const room = hand.clientWidth, same = line.of === of && line.broad === broad && line.room === room && n >= line.n; line = { less: phone ? 1 : 0, ...(same ? n > line.n ? longer(line, n, most, pointed()) : line : laidOut(n, room, most, gap, legal.some((q) => /^send:.*:b\d$/.test(q.key)) ? 1 : 0 /* one of hers can come home */, slight)), of, broad, ...(same && { less: line.less }) }
      const each = line.w, high = (!phone ? 218 : w < 760 && each < 92 ? 138 : 130 /* what a hand of eight may have: at 118 one card with a line more took the words from all of them, in a third of the hands of five (the board, 2026-12-25) */) * big, px = phone ? 12 : 16, least = phone ? (larger() ? 11 /* and so more than 12 as they are drawn */ : 12) : w < 1400 ? 13.5 : 16; hand.style.setProperty('--each', `${each}px`); hand.style.paddingLeft = `${line.x}px`; hand.classList.toggle('tight', each < (phone ? 92 : 150) * big); hand.classList.toggle('slim', each < (phone ? 74 : 118) * big); hand.classList.toggle('slimmest', each < 56 * big); hand.style.setProperty('--near', each < 50 ? '-.06em' : '-.02em') /* the longest name is whole, also while two points of its lift are covered (letter 43c) */; hand.classList.add('fits'); hand.classList.remove('narrow')
      const whole = (into = 0) => all.every((c) => { const e = c.querySelector('header span'); return e.scrollWidth <= e.clientWidth + into }); if (!whole(larger() ? 0 : phone ? 3 : 7 /* most of the gap between the two */)) hand.classList.add('slim') // what a card costs stands under its name when it would lie on it
      if (phone && larger()) for (let q = 15; ; q -= 0.5) { hand.style.setProperty('--named', `${q}px`); if (q <= 12 || whole()) break } // larger letters: the names are as large as the longest word of them has room for
      const reach = () => { hand.classList.toggle('terse', line.less > 0); hand.classList.toggle('bare', line.less > 1); let far = 0; for (let q = px; ; q -= 0.5) { hand.style.setProperty('--words', `${q}px`); far = Math.max(0, ...all.map((c) => c.offsetHeight)); if (far <= high || line.less !== 1 || q <= least) return far } }
      let far = reach(); while (far > high && line.less < 2) { if (line.less && larger() && !phone && !hand.classList.contains('narrow')) hand.classList.add('narrow') /* narrow letters before no words at all */; else line.less++; far = reach() }
      const over1 = Math.max(0, ...all.map((c) => -c.querySelector('.thing').offsetTop)), is = `${of} ${each} ${line.less}`; if (lifts.of !== is) lifts = { of: is, high: 0 }; lifts.high = Math.max(lifts.high, far); lifts.over = over1; hand.classList.remove('fits'); root.style.setProperty('--row', `${lifts.high}px`); return lifts.high + over1 }
    const ends = () => Math.max(0, ...[...left.querySelectorAll('button')].map((b) => b.getBoundingClientRect().bottom)); const was = lane; if (lane !== V.turn) { lane = null; left.classList.remove('strip') }
    let tall = words(full); if (full && ends() > innerHeight - tall - lip - (pays?.classList.contains('over') ? pays.offsetHeight + 4 : 0)) { if (phone && (w - 2 * side) / n < 92 /* beside her orders the words would be too small */) { lane = V.turn; left.classList.add('strip') } else tall = words(false) }
    root.style.setProperty('--tall', `${tall + (phone ? 6 : 4)}px`)
    // the line that tells something stands under her orders, where nothing can be pressed; is there no room, below the bar (the lead, 2026-12-23: over the hand it lay on a space she could move to)
    const from = phone ? 4 : hand.offsetLeft + (hand.firstElementChild?.offsetLeft ?? 0) - beside, high = (pays?.offsetHeight ?? 0) + lip, over = pays?.classList.contains('over'), up = tall + (phone ? 10 : 17), low = over ? up + pays.offsetHeight + 2 : hand.classList.contains('broad') ? up : pays && from < first.offsetLeft + first.offsetWidth ? high : phone ? 34 : 68; if (pays) pays.style.cssText = over ? `left:${phone ? 8 : 20}px;bottom:${up + 2}px` : `left:${Math.round(from)}px`
     first.style.bottom = `${low + (phone ? 6 : 14)}px`; first.classList.remove('high'); first.classList.toggle('high', !lane && !!first.textContent && innerHeight - low - first.offsetHeight - (phone ? 10 : 24) < Math.max(ends(), left.getBoundingClientRect().bottom)); reckoned = left.offsetHeight
    // where the lifts of her hand stand over the board: [left, their top, right]. The picture holds everybody clear of them. It is reckoned before the first order of a turn and stays: while somebody gives orders the picture does not move
    if (lap.of === of && past.length && !lane === !was) return; const cards = wide ? [] : [...hand.children].filter((c) => c.querySelector('.thing')), x = (c) => hand.offsetLeft + c.offsetLeft, now = cards.length ? [Math.min(...cards.map(x)), hand.offsetTop + Math.min(...cards.map((c) => c.offsetTop + Math.min(0, c.querySelector('.thing').offsetTop))), Math.max(...cards.map((c) => x(c) + c.offsetWidth)), ...(phone ? [cards.map((c) => [x(c) + c.offsetWidth * 0.2, hand.offsetTop + c.offsetTop + Math.min(0, c.querySelector('.thing').offsetTop), x(c) + c.offsetWidth * 0.8]), hand.offsetTop + Math.min(...cards.map((c) => c.offsetTop))] /* between two things there is room down to the cards */ : [])] : null, other = String(now) !== String(lap.at); lap = { of, at: now }
    if (!lane !== !was || other) sc.frees(room(), root.classList.contains('enters') ? 0 : 0.4)
  }
  { const seen = new ResizeObserver(fit); seen.observe(hand); seen.observe(left) }
  /** Why a grey card cannot be played, for the card as a whole. (A fresh player, 2026-12-23: Corvette and Guard Flight were grey and nobody said why.) */
  function grey(uid) { const all = rules.refuses?.(S, uid) ?? [], why = new Set(all.map((r) => r.why)); return why.size === 1 ? all[0].why : !all.length ? '' : all.every((r) => r.to.own) ? 'No bay is open for it this turn' : all[0].why }
  /** A small arrow on a wheel order: from where her bow points on the glass now to where it will. (The lead, 2026-12-23.) */
  function comes(by) {
    const to = (f) => { const [a, b] = [V.me.at, V.me.at.map((n, i) => n + sc.g.dirs[(f + sc.g.dirs.length) % sc.g.dirs.length][i])].map((c) => sc.px(sc.flat(c))), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d] }, [a, b] = [to(V.me.face), to(V.me.face + by)], p = (k, m) => `${(13 - b[0] * 4 + a[0] * k + b[0] * m).toFixed(1)} ${(13 - b[1] * 4 + a[1] * k + b[1] * m).toFixed(1)}`, tip = (k, m) => `${p(4 + k, m)}`
    return `<svg class="comes" viewBox="0 0 26 26" aria-hidden="true"><path d="M${p(-9, 0)}Q${p(4, 0)} ${p(4, 9)}"/><path class="tip" d="M${tip(-4.6, 7.5)}L${tip(4.6, 7.5)}L${tip(0, 14)}Z"/></svg>`
  }
  const hit = presses(root, sc), boxes = explains(root)
  const cardsOf = dealer(hand, { below, over: root, voice: sc.voice, her: () => sc.px(sc.flat(V.me.at)) }); addEventListener('keydown', () => cardsOf.rest(), true)
  // A press while cards are on their way ends that, and falls on what then lies under it: nobody waits for a card, and no press goes by.
  addEventListener('pointerdown', (e) => { if (!cardsOf.moves) return; cardsOf.rest(); const on = document.elementFromPoint(e.clientX, e.clientY); if (!on || on === e.target || (e.target.closest?.('.card') && !on.closest('button'))) return; /* a card caught on its way is the card that was meant, but over a button it was the button: 23 December, End turn went by */ e.stopImmediatePropagation(); on.dispatchEvent(new PointerEvent(e.type, e)) }, true)
  /** The one card that stands large: the one that is pressed, or lies under the pointer, or was picked up with a finger or by its number. Once it is carried, or a place is looked at, it is small again and out of the way. */
  const large = lifter(root), LARGE = () => Math.round((phone ? 150 : 236) * (1 + larger())), GIVES = () => (!phone ? (larger() ? 6 : 10) : line.w < 46 ? 2 : 5) /* bare steel at the right end of a lift, in points */; let over = null, home = null /* the card that was let go over nothing: it goes to its place, and is one card until it is pressed again */, byKey = false, asks = false, ends = false // asks: the card that is pointed at changes the board (options.near). ends: End turn is pointed at
  function raise() {
    const uid = busy || gaze !== null || !panel.hidden || drag?.moved ? null : drag && !drag.ship ? drag.uid : over ?? (lifted && lifted !== home && !peek && (phone || byKey) ? lifted : null), c = uid && !cardsOf.moves ? hand.querySelector(`.card[data-uid="${uid}"]`) : null
    // it comes up larger, and the others move aside for it: nobody lies under it
    const k = c ? [...hand.children].indexOf(c.parentElement) : -1, [x, by, w] = c && line.n ? raised(line, k, LARGE(), GIVES()) : [0, []]; for (const [i, e] of [...hand.children].entries()) { e.style.setProperty('--aside', `${Math.round(by[i] ?? 0)}px`); e.classList.toggle('raised', i === k) }
    large.show(c, { x: hand.offsetLeft + x, w }); root.classList.toggle('reads', !!c); { const pays = below.querySelector('.crew.over'), box = large.card && root.querySelector('.tb-lift'), high = box && pays && box.offsetLeft < pays.offsetLeft + pays.offsetWidth ? box.offsetHeight - (box.querySelector('.thing')?.offsetTop ?? 0) - lifts.high - lifts.over : 0; root.style.setProperty('--gives', `${-Math.max(0, Math.round(high))}px`) } // what she has to give goes up before it, and never lies on it
    { const n = c && !c.classList.contains('off') ? V.hand.find((q) => q.uid === uid)?.cost ?? 0 : 0, on = [...below.querySelectorAll('.pips i.on')]; for (const [i, e] of on.entries()) e.classList.toggle('takes', i >= on.length - n) } /* the orders it takes go out */ if (uid && cardsOf.moves) setTimeout(raise, 60)
  }
  hand.addEventListener('pointerover', (e) => { if (e.pointerType === 'touch') return; over = e.target.closest('.card')?.dataset.uid ?? null; if (over) byKey = false; raise(); near() }); hand.addEventListener('pointerleave', () => { over = null; raise(); near() })
  let nears = null; const near = () => { if (over === nears || busy) return; nears = over; const is = !!over && !!options.near?.(api, over); if (is || asks) draw(); asks = is }
  // ------------------------------------------------ resting on End turn: the turn is played once on a picture that stands still, and goes back
  /** Pointed at, the ships that have nothing to do get bright. It has rested there for a quarter of a second, or Space is held, or a finger has lain on it a little longer: the game's own film of this turn, quicker, each blow bringing its number as it lands and End turn counting down; then his small ships go on to where they could strike in the turn after, and what that can take stands there, hollow, as long as one rests. It ends, and everybody glides back.
   *  Pressed while it plays, it goes on as the turn itself. No state is touched by it: what is shown is END played on a copy, as every sign is (24 December 2026: "The real forecast opens only on End turn", eight times by three strangers.) */
  const RESTS = 250, TOUCH = 300, LASTS = 2.7, BACK = 0.3
  let pre = null, waits = null, spaced = false // the film that is shown before the turn is ended; what waits to begin it; Space is down
  const may = () => !pre && !busy && !plays && !gives && !guide?.open && !!F?.turns.length && !drag && !lifted && panel.hidden && !fronts && !wide && !sc.flying && !root.matches('.enters,.flies,.leads,.ended') && !road?.atlas && !!right.querySelector('.tb-end:enabled')
  /** About how many seconds this turn plays: how much quicker it is shown is told by it. */
  const secs = (list) => list.reduce((n, a) => n + (a.do === 'turn' && sc.great(a.id) ? 2.6 : a.do === 'move' && sc.great(a.id) ? 0.6 + 0.4 * a.n : a.do === 'side' ? 1.3 : a.do === 'ram' ? 1.1 : a.do === 'shot' ? 0.75 : a.do === 'work' || a.do === 'strike' ? 0.4 : a.do === 'move' ? 0.12 : 0.15), 0.6)
  const rest = (ms) => { clearTimeout(waits); waits = setTimeout(rehearse, ms) }, points1 = (is) => { if (is === ends) return; ends = is; root.classList.toggle('ending', is); right.querySelector('.tb-end')?.classList.toggle('waits', is); if (is) rest(RESTS); else if (!spaced) unrest() }
  function rehearse() {
    clearTimeout(waits); if (!may() || !(ends || spaced)) return; const turn = F.turns[0], list = acts(turn.events, bodies(V)), last = list.filter((a) => a.do === 'dies' || a.do === 'parts'), mine = pre = { told: JSON.stringify(list), stage: 'plays', booked: [], hull: V.me.hull, his: V.him?.hull ?? 0, rate: Math.max(1.6, secs(list) * 1.35 / LASTS), seconds: 0, last }
    focus = flank = null; peek = null; about(); mine.all = Math.min(LASTS, secs(list) * 1.35 / mine.rate); sc.rehearses(true); draw(); cost(); const live = () => (mine.film !== undefined ? mine.film === film : pre === mine)
    const say = (what, d) => { if (mine.film !== undefined) return land(what, d); mine.booked.push([what, d]); books(mine, what, d); options.shows?.(api, what, d) }
    mine.done = (sc.calm ? Promise.resolve(sc.settle(bodies(turn.after), 0, true)) : sc.run(JSON.parse(mine.told).filter((a) => !['dies', 'parts'].includes(a.do)), say, live, false, true)).catch(wrong).then(async () => {
      if (mine.film !== undefined) { if (last.length && live()) await sc.run(last, land, live); return } if (pre !== mine) return
      mine.hull = turn.after.me.hull; mine.stage = 'rested'; for (const e of tags.querySelectorAll('.pre')) e.animate([{}, { opacity: 0 }], { duration: 160, fill: 'forwards' }).onfinish = () => e.remove(); right.querySelector('.tb-end s')?.style.setProperty('--gone', 1); mine.hops = options.hops?.(api, F) ?? []; sc.hops(mine.hops, sc.calm ? 0.01 : 0.5); right.querySelector('.tb-end')?.classList.add('shown'); draw(); cost()
    })
  }
  /** What has fallen, on her bar and on End turn. */
  function books(mine, what, d) { const [me, him] = what === 'ram' ? (d.by === 'both' ? [d.dmg, d.cost] : [d.to === 'me' ? d.dmg : d.by === 'me' ? d.cost : 0, d.to === 'him' ? d.dmg : d.by === 'him' ? d.cost : 0]) : what === 'hit' ? [d.to === 'me' ? d.dmg || 0 : 0, d.to === 'him' ? d.dmg || 0 : 0] : [0, 0]; if (!me && !him && !(what === 'gone' && d.lights)) return; mine.hull = Math.max(0, mine.hull - me + (what === 'gone' ? d.lights ?? 0 : 0)); mine.his -= him; if (!mine.film) cost() }
  /** It ends: everybody goes back to where they lay. */
  function unrest(s = BACK) { clearTimeout(waits); const mine = pre; if (!mine) return; pre = null; right.querySelector('.tb-end')?.classList.remove('shown'); tags.querySelectorAll('.pre').forEach((e) => e.remove()); sc.backs(bodies(V), s); if (!busy) { draw(); cost() } }
  /** End turn is pressed while it is shown: from now on it is the turn. What has fallen already is booked at once, and at its own pace it goes on from there. */
  function takesUp(on, mine) { on.film = mine; pre = null; ends = spaced = false; root.classList.remove('ending'); sc.rehearses(false); tags.querySelectorAll('.pre').forEach((e) => e.remove()); if (on.stage === 'rested') sc.hops(on.hops.map(({ id }) => ({ id, at: F0(id) })).filter((q) => q.at), 0.15); for (const [e, n] of [[top.querySelector('.tb-hull'), on.hull], [root.querySelector('.tb-him'), on.his]]) if (e) { e.shown = n; e.querySelectorAll('i').forEach((q, i) => { q.classList.toggle('on', i < n) }); e.querySelector('b').textContent = Math.max(0, n) } hull = on.hull; his = on.his }
  right.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') points1(!busy && !!e.target.closest('.tb-end:enabled') && (ends || !!(e.movementX || e.movementY))) }); right.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') points1(false) }) // it is asked by a hand that moves there, and not by one that has rested on it since the turn before
  let laid1 = null; right.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch' || busy || !e.target.closest('.tb-end:enabled')) return; laid1 = { x: e.clientX, y: e.clientY, at: e.timeStamp }; ends = true; root.classList.add('ending'); rest(TOUCH) }); for (const what of ['pointerup', 'pointercancel']) addEventListener(what, (e) => { if (e.pointerType !== 'touch' || !laid1) return; const long = e.timeStamp - laid1.at >= TOUCH; /* by the finger's own clock: on a machine that was busy a tap came late, was taken for a rest and ended nothing (a player by hand, 28 December 2026) */ laid1 = null; root.classList.remove('ending'); if (long) ended = true /* a finger that has rested has looked, and ends nothing when it is lifted */; if (ends) { ends = false; unrest() } }, true)
  addEventListener('keyup', (e) => { if (e.key !== ' ' || !spaced) return; e.preventDefault(); spaced = false; if (!ends) unrest() }); addEventListener('blur', () => { spaced = false; points1(false); unrest() })
  /** Where that ends which stands before it in the bar. */
  const till = (e) => { const q = e.previousElementSibling; return q.offsetLeft + q.offsetWidth }
  /** On the phone her piles stand beside what stands in the bar, however long that is; where he leaves them no room there, over her orders at the hand. */
  const beside = () => {
    const pile = phone && below.querySelector('button.piles'); if (!pile) return; pile.classList.remove('tall')
    const him = top.querySelector('.tb-him'), x = till(him ?? top.querySelector('.corner')) + 8, pays = him && x + pile.offsetWidth + 4 > him.offsetLeft && below.querySelector('.crew')?.getBoundingClientRect()
    if (pays) pile.classList.toggle('tall', pile.offsetWidth > pays.right - 6) // wider than her orders it lay on the first card, with the largest letters: then one stands over the other
    pile.style.cssText = pays ? `left:${Math.round(Math.max(6, pays.right - pile.offsetWidth))}px;top:${Math.round(pays.top) - pile.offsetHeight - 2}px` : `left:${top.offsetLeft + x}px`
  }
  /** How large the hulls in the upper edge are (frame.js, SIZES), before anything has to give way. */
  const sizeNow = () => (phone ? (innerWidth < 760 ? 'small' : 'phone') : innerWidth < 1200 ? 'phone' : innerWidth < 1500 ? 'narrow' : ''), LESS = { '': 'narrow', narrow: 'phone', phone: 'small' }
  /** Whether the bar has room for what stands in it: the corner is whole, and he stands clear of what is before him, on the phone of her piles too. */
  const roomy = () => { const him = top.querySelector('.tb-him'), last = top.lastElementChild; return !top.clientWidth || last.offsetLeft + last.offsetWidth <= top.clientWidth && (!him || him.offsetLeft - till(him) >= (phone && V.piles?.of ? 112 : 8)) }
  /** In the last three turns the sign how it will end stands beside the count of them, and not on End turn. */
  const ending1 = (end) => { const after = F?.turns[0]?.after.him?.hull ?? V.him?.hull, soon = end?.soon?.(after); return soon ? icon(soon.id, null, { turns: soon.in, cls: 'soon', ...(soon.says && { says: soon.says, name: soon.name }) }) : '' }
  /** While a turn plays the old one stands, and what was not played goes down (press); what comes is written when the turn is over (finish). (Polish 4, 2026-12-23.) */
  function dress() {
    if (busy) { raise(); return about() }
    let size = sizeNow(); const end = lasts(), stop = (phone ? road?.title()?.replace(/ of \d+/, '') : road?.title()) ?? (trip && !guide ? `Fight ${trip.leg + 1} of ${Voyage.legs(rules)}, turn` : 'Turn'), [, before, turn] = stop.match(/^(.*?)(turn)$/i)
    const cut = (great, q, lines = [], kept = 0) => opened(sc.solid(great), q.hullMax, { size, is: (i) => (i < kept ? 'on kept' : 'on'), lines: [...lines, ...(q.most && q.most < q.hull ? [[q.hull - q.most, 'most']] : [])] })
    const write = () => { top.innerHTML = `<div class="tb-hull" tabindex="0" ${tells('hull', { n: `${V.me.hull}/${V.me.hullMax}`, more: V.me.most ? words.most?.(V.me.most) ?? '' : '' })}>${cut('me', V.me)}<p><b>${V.me.hull}</b><small>/${V.me.hullMax}</small></p></div>${options.legend ? '<button data-do="how" aria-label="What the signs mean">?</button>' : ''}<div class="tb-turn${end?.near ? ' near' : ''}" tabindex="0" ${tells('turn', { n: `${V.turn}${end ? `/${end.of}` : ''}`, says: words.turns?.(V) ?? '', more: before.replace(/,\s*$/, '.').trim() })}>${notches(V.turn, end?.of)}<p>Turn <em>${V.turn}${end ? `/${end.of}` : ''}</em>${ending1(end)}${V.twice ? icon('double', '×2', { cls: 'soon', ...(S.again && { says: 'Theirs and hers go, strike and fire twice this turn.' }) }) : '' /* nothing said that it was this turn (a fresh player, 2026-12-24) */}</p></div>${V.clock ? `<span class="tb-clock${V.clock.left < 4 ? ' near' : ''}">${esc(words.clock?.(V.clock.left) ?? `${V.clock.left} to go`)}</span>` : ''}${V.him ? `<div class="tb-him${end?.near || end?.alone ? ' near' : ''}${V.him.signs.some((q) => q.id === 'alone' && !q.turns) ? ' lone' : ''}" data-do="him"><p><small class="who">${esc(V.him.name ?? '')}</small> <span ${tells('hull', { n: `${V.him.hull}/${V.him.hullMax}`, more: V.him.most ? words.most?.(V.him.most) ?? '' : '' })}><b>${V.him.hull}</b><small>/${V.him.hullMax}</small></span>${V.him.signs.filter((q) => q.id !== 'alone' /* the wall in his hull says it, and his box */).map(({ id, n = null, turns = null, more }) => ` ${icon(id, n, { turns, his: true, more })}`).join('') /* the one rule that only he has: ../shadow/ends/, and that none of his ships is out */}</p>${cut(V.him.half ? `${V.him.great}.${V.him.half}` : V.him.great, V.him, end ? [[end.half, 'half', esc(end.here)]] : [], end?.half)}${V.him.most ? `<q>${esc(words.most?.(V.him.most) ?? '')}</q>` : ''}</div>` : ''}${road?.corner() ?? corner({ deck: { n: owned().length, key: 'C', does: 'data-do="deck"' }, map: null })}` }
    // a long name, his sign, both numbers of two digits and a jammed card are more than some windows hold: his name goes over his number first, then both hulls are a size smaller, and the turns stay as they are (2026-12-24)
    const less = () => { if (!roomy() && LESS[size]) { size = LESS[size]; write() } }; top.classList.remove('lean'); write(); if (larger()) less() /* whoever wants larger letters reads his name: there the hulls give way first */; if (!roomy()) { top.classList.add('lean'); less() } gauge()
    first.textContent = options.note?.(api) ?? V.note ?? ''
    const two = phone && standing.some((k) => /^(tugs|ring):/.test(k.key)), list = two ? standing.toSorted((a, b) => PAIRS.indexOf(keyOf(a)) - PAIRS.indexOf(keyOf(b))) : standing
    left.innerHTML = `<section class="tb-orders${two ? ' two' : ''}">${list.map((k) => `<button data-key="${esc(k.key)}"${two ? ` aria-label="${esc(k.text)}"` : ''} ${k.to?.wheel ? `data-wheel="${k.to.wheel}"` : ''} ${legal.some((q) => q.key === k.key) ? '' : k.key === 'fire' && V.me.fires && !V.me.broadside || k.key === 'arm' && V.me.arms?.out ? 'aria-pressed="true"' /* a second press takes it back, whatever has been laid since (a player by hand, 28 December 2026: Barrel Roll had taken the guns to the other side, and the order was gone) */ : `disabled${k.key === 'fire' ? '' /* it says so itself */ : ` data-why="${esc(rules.closed?.(S, k.key) ?? '')}"`}`}>${two && k.brief || fromPart(k) ? `<span>${two && k.to?.wheel ? /^tugs/.test(k.key) ? 'Now' : 'Swing' /* the arrow beside it says which way: "starboard" was wider than its button (a player by hand on a phone, 28 December 2026) */ : esc(two && k.brief || k.text)}${fromPart(k)}</span>` : esc(k.text)}${k.to?.wheel && rules.OPEN && !wide ? comes(k.to.wheel) : ''}${k.to?.wheel && V.idle?.wheel ? `<small>${esc(V.idle.wheel)}</small>` : ''}<kbd>${keyOf(k)}</kbd></button>`).join('')}</section>${rules.deals ? D.length && rows() || '' : ''}`
    const back = undoes(), can = legal.some((k) => k.kind === 'end')
    right.innerHTML = `<button data-do="undo" data-control="undo" ${back === null ? 'disabled' : ''}>${back === null ? 'Undo' : takesBack(back, phone)}</button><button class="tb-end" data-do="end" data-control="end-turn" ${can ? '' : 'disabled'}><b>End turn</b><q aria-hidden="true">${phone ? '<svg viewBox="0 0 11 14"><path d="M0 0L11 7L0 14Z"/></svg>' : '<kbd>Enter</kbd>' /* the key that presses it, as on every other button. Space stood there, which only shows the turn while it is held: both newcomers of 25 December 2026 pressed it, and nothing happened */}</q><span></span><s></s></button>`; cost()
    const slots = rules.over(S) ? [] : places(laid) /* a match that is over deals no hand (the sound hand, 2026-12-23: five lifts were called up after his end) */, n = slots.length; laid = null; hand.style.setProperty('--n', n)
    cardsOf.lay(V.piles, () => {
      if (!fronts && road?.state?.place !== 'stop') api.things?.now(faced()) // no hand is dealt without its pictures, and not the first one only (the lead, 2026-12-23)
      hand.innerHTML = (slots.length ? slots : Array(guide && phone ? 1 : 5).fill(null) /* an empty hand has its places, beside the box of a lesson only one */).map((c, i) => { if (!c) return slot(row[i] ? formed(row[i].id) : 'mount'); const now = words.tuned?.(cards[c.id], c.id, V.me.parts) ?? cards[c.id] ?? { name: c.id, text: '' }, w = { ...now, ...(c.cost != null && c.cost !== now.cost && { cost: c.cost, ...(now.was && { was: { ...now.was, cost: c.cost } }) } /* what a part of hers takes off is no weld */), ...(c.far && { far: c.far }) /* and what one adds */, ...c.as }, can = legal.some((k) => k.card === c.uid); return lift(c.id, w, formed(c.id), { cls: `${c.as ? ' as' : ''}${w.was ? ' welded' : ''}${can ? '' : ' off'}${lifted === c.uid ? ' up' : ''}`, uid: c.uid, key: i + 1, why: can ? '' : grey(c.uid) }) }).join('')
      // the orders she has stand at the left end of her deck, beside the hand they pay for, in the dots that stand on every card (the lead, 2026-12-23: over the Swing buttons a stranger took them for those)
      below.innerHTML = `${V.crew ? `<div class="crew"><span class="pips" tabindex="0" ${tells('order', { n: V.crew[0], ...(V.last && { more: 'The small ones are left from last turn, and gone after this one.' }) })}>${Array.from({ length: Math.max(V.crew[0], V.crew[1] + (V.crew[2] ?? 0)) /* the third number: how many orders may be kept for the next turn, a hollow dot each until one is (the lead, 2026-12-23) */ }, (_, i) => `<i class="${i < V.crew[0] ? i >= V.crew[0] - (V.last ?? 0) ? 'on last' : 'on' : ''}"></i>`).join('')}</span>${V.out?.[0] > 2 ? icon('out', `${V.out[0]}/${V.out[1]}`, { cls: 'outs' }) : ''}</div>` : ''}${V.piles ? `<${V.piles.of ? 'button data-do="piles"' : 'div'} class="piles">${icon('draw', V.piles.draw, { cls: 'draw' })}${icon('used', V.piles.spent, { cls: 'spent' })}</${V.piles.of ? 'button' : 'div'}>` : ''}`; hit.pips(V.turn, V.crew?.[0])
      fit(); beside()
    })
    const take = legal.filter((k) => k.kind === 'take'); if (take.length) ask(take)
    raise()
    about()
  }
  const ran = (gone) => gone.some((e) => e.why === 'left')
  /** What the sides that are shot at still shoot, in that future. Played once for each. */
  const known = new WeakMap(), still = (f) => { if (!f || !rules.shoots) return {}; if (!known.has(f)) known.set(f, rules.shoots(f.state)); return known.get(f) }
  /** The rooms of both hulls. `goes`: this turn takes it, `can`: the turn after can. While the turn is shown before it is ended they fill as the blows fall. */
  function dims(f, told) {
    if (busy) return; const after = f?.turns[0]?.after, mine = pre?.stage === 'plays' ? pre.hull : told ? told.left : V.me.hull - (f?.cost ?? 0), his = (f?.over === 'won' && after?.him == null) || (V.him?.half && after?.him && after.him.half !== V.him.half) /* this half of him breaks, and he is the other one from then on */ ? 0 : after?.him?.hull ?? V.him?.hull
    top.querySelectorAll('.tb-hull i').forEach((m, i) => { m.classList.toggle('goes', i >= mine && i < V.me.hull); m.classList.toggle('can', pre?.stage !== 'plays' && !!told && i < told.left && i >= told.left - told.can); m.classList.toggle('heals', i >= V.me.hull && i < mine) })
    if (V.him) top.querySelectorAll('.tb-him i').forEach((m, i) => m.classList.toggle('goes', i >= (pre?.stage === 'plays' ? pre.his : his) && i < V.him.hull))
  }
  /** End turn: her hull when this turn is over, as large as it can be and written as at the top left, and at its right what the turn after can take of it, the same plate as on the board. Nothing else stands there: how it comes about is seen on the board, and when one rests here. (24 December 2026: its bars, its two crosses and its "/2" were read as five different things.) */
  function cost() {
    const e = right.querySelector('.tb-end span'), f = peek?.F ?? F, told = options.forecast?.(api, f) ?? (f?.turns.length ? { has: V.me.hull, of: V.me.hullMax, left: f.over === 'lost' ? 0 : f.turns[0].after.me.hull, next: null, can: 0 } : null); dims(f, told); if (!e || !told) return
    /** How the match ends with this turn, in two words: a picture of two bars and three shards stood there, and nobody could read it (ten times, 24 December 2026). */
    const word = (id, text, how) => icon(id, null, { ...how, pic: `<b class="word">${text}</b>` })
    const left = pre?.stage === 'plays' ? pre.hull : told.left, breaks = f.over === 'won', gone = f.over === 'away' || f.why === 'late', lost = f.over === 'lost' && !gone, holds = f.turns.at(-1)?.events.some((e) => e.t === 'holds' && e.id === 'me') /* both fall, and he first: her ram's "−5" and "1/12" with 3 left were two numbers, and the rule stood behind "?" alone (a player by hand, 28 December 2026) */, wins = breaks && holds ? word('beaten', 'He falls<br>first', { name: 'He falls first', says: 'Both would break in this turn. He breaks first, and 1 hull is left to her, whatever strikes her.' }) : breaks ? word('beaten', V.him ? 'He is<br>beaten' : 'Fight<br>won', { name: V.him ? 'He is beaten' : 'She has won', says: V.him ? 'With this End turn he is beaten.' : ran(f.turns.at(-1).gone) ? 'Whoever is left leaves when this turn is over, and she has won.' : 'The last of them breaks this turn: she has won.' }) : gone ? word('leaves', V.him ? 'He gets<br>away' : 'They get<br>away', { name: V.him ? 'He gets away' : 'They get away', says: V.him ? 'He leaves when this turn is over, and nobody has won.' : words.away?.(f.turns[0].after.foes.map((b) => kinds[b.kind].name), phone) ?? '' }) : ''
    const plate = wins ? `<i class="next paper wins">${wins}</i>` : lost ? `<i class="next paper wins lost"><b class="word">She<br>breaks</b></i>${told.saves ? icon('stops', null, { name: 'Not yet', says: 'Something of hers can still stop it.' }) : ''}` : told.next ? `<i class="next paper${told.next.off ? ' off' : ''}">${told.next.html}</i>` : told.late ? `<i class="next paper">${told.late.html}</i>` : ''
    const html = `<b class="left">${left}<small>/${told.of}</small></b>${pre?.stage === 'plays' ? '' : plate}`; const other = e.dataset.is !== html; if (other) { e.innerHTML = html; e.dataset.is = html } e.className = left > told.has ? 'more' : left < told.has ? 'less' : ''; if (other) { delete e.dataset.full; if (e.scrollWidth > e.clientWidth + 1) e.dataset.full = 1 /* a card, two numbers and a broken hull: then the "/12", which stands at her hull too, makes room ("0–2" and half a sign stood there on a phone) */ } e.parentElement.classList.toggle('fatal', lost); e.parentElement.setAttribute('aria-label', `End turn: ${told.left} of ${told.of} hull left${told.next?.counts ? ', and what the next turn can take is still being counted' : told.next ? `, and the next turn can take ${told.next.from === told.next.to ? told.next.to : `${told.next.from} to ${told.next.to}`}` : ''}`)
  }
  /** What is said of a ship lies neither on it nor on a great ship, where there is a place that does not. */
  const bare = (e = info) => { e.classList.remove('column'); e.style.left = e.style.top = e.style.right = e.style.bottom = '' }
  /** His page stands in the free column at the left, under her orders, and never on the board. On the phone it opens from his name, over the column. */
  const column = () => { bare(); const b = left.querySelector('.tb-orders')?.getBoundingClientRect(); info.classList.add('column'); Object.assign(info.style, { left: phone ? '8px' : '20px', top: `${Math.round(phone ? 34 : (b?.bottom ?? 80) + 14)}px`, right: 'auto', bottom: 'auto' }) }
  /** Beside whom it is about, on the side where it hides least; where all of them are full it stands at the edge of the page. (The list, 2: "its box, beside it".) */
  function aways(q, box = info) {
    bare(box); const w = box.offsetWidth, h = box.offsetHeight, gap = phone ? 10 : 20, great = ['me', 'him'].includes(q.id), W = innerWidth, H = innerHeight; if (!w || !q?.cells?.length) return
    const pts = [...bodies(V).flatMap((b) => (['me', 'him'].includes(b.id) ? b.cells : [...b.cells, ...b.cells])) /* nobody small lies under it: what comes at her least of all (the phone player, 2026-12-23) */].map((c) => sc.px(sc.flat(c), sc.UP)).concat(sc.hull('me'), sc.hull('him') /* his bow plates lie before the cells he has */), on = q.cells.flatMap((c) => sc.poly(c, 1).flatMap((p) => (great ? [sc.px(p, 0), sc.px(p, sc.UP)] : [sc.px(p, 0), sc.px(p, 14)]))), r = { left: Math.min(...on.map((p) => p[0])), right: Math.max(...on.map((p) => p[0])), top: Math.min(...on.map((p) => p[1])), bottom: Math.max(...on.map((p) => p[1])) }, x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2
    const walls = [...root.querySelectorAll('.tb-top > *, .tb-left > section, .tb-right > *, .tb-deck, .tb-lip, .tb-hand .card, .tb-hand .piles, .tb-first:not(:empty)'), ...(larger() ? root.querySelectorAll('.crew') : [])].map((e) => e.getBoundingClientRect()).filter((c) => c.width) /* the deck is a wall too: where a card has been laid the hand has a gap, and the box went down through it (act 2 by hand, 2026-12-24) */, over = (l, t, c) => Math.max(0, Math.min(l + w, c.right) - Math.max(l, c.left)) * Math.max(0, Math.min(t + h, c.bottom) - Math.max(t, c.top))
    const free = [...[r.right + gap, r.left - gap - w].flatMap((l) => [0.5, 0.15, 0.85].map((k) => [l, y - h * k])), ...[r.top - gap - h, r.bottom + gap].flatMap((t) => [0.5, 0.1, 0.9].map((k) => [x - w * k, t])), [W - w - 20, phone ? 34 : 78], [(phone ? 128 : 250) + 120 * larger(), phone ? 34 : 78]].map(([l, t]) => [Math.max(8, Math.min(W - w - 8, l)), Math.max(phone ? 34 : 66, Math.min(H - h - 8, t))])
    const bad = ([l, t]) => over(l, t, r) / 400 + walls.reduce((n, c) => n + over(l, t, c), 0) / (larger() ? 100 : 300) /* a larger box covers her orders last of all */ + pts.filter(([u, v]) => u > l - 14 && u < l + w + 14 && v > t - 14 && v < t + h + 14).length * 3 + Math.hypot(l + w / 2 - x, t + h / 2 - y) / 150, [l, t] = free.map((c) => [bad(c), c]).sort((a, b) => a[0] - b[0])[0][1]
    Object.assign(box.style, { left: `${l.toFixed(0)}px`, top: `${t.toFixed(0)}px`, right: 'auto', bottom: 'auto' })
  }
  function about() {
    bare()
    if (hot && !busy && gaze === null) {
      const q = V.me.sides.find((s) => s.side === hot), i = V.me.sides.indexOf(q), who = V.foes.filter((b) => rules.before(S)[b.id]?.includes(hot)), fresh = q.on.filter((c) => c.fresh).length, n = q.on.length - fresh
      info.hidden = false; info.innerHTML = `<h3>${esc(hot[0].toUpperCase() + hot.slice(1))}<span>${q.brings || ''}</span></h3><p>${n ? `${n} ready${fresh ? `, ${fresh} from next turn (dashed)` : ''}.` : fresh ? `${fresh} from next turn (dashed).` : 'Empty.'} ${who.length ? `Before it: ${who.map((b) => `${esc(kinds[b.kind]?.name ?? b.kind)} ${b.hull}`).join(', ')}.` : 'Nobody before it now.'}${i % 3 ? '' : ' Hits here count double.'}</p>${n ? `<p class="does">${q.fires ? 'Press to hold.' : `Press to fire: ${q.brings} to each in its lane.`}</p>` : ''}`; return
    }
    const bolted = words.parts ? V.me.parts ?? [] : [], shown = focus?.startsWith('part:') ? [bolted[Number(focus.slice(5))]] : [] // nothing of the run lies over the board when a fight begins (a fresh player, 2026-12-23: the box of a part covered his ship)
    if (shown.length) { info.hidden = false; info.innerHTML = shown.map((q) => `<h3>${esc(words.parts[q.id].name)}${q.row ? `<span>row ${q.row}</span>` : ''}</h3><p>${esc((words.hung?.(q.id, q.works ?? q.bay) ?? words.parts[q.id]).text)}</p>`).join(''); aways({ cells: shown.flatMap((q) => V.me.bays?.[q.bay]?.cells ?? []) }); return }
    const told = focus && options.told?.(api, peek?.F ?? F, focus); if (told) { info.hidden = false; info.innerHTML = told; aways(/^(less|clamp):him/.test(focus) ? V.him : bodies(V).find((b) => b.id === focus.split(':')[1]) ?? V.me); return }
    const laid = focus?.startsWith('bay:') && [...V.me.bays ?? [], V.me.tube].find((c) => c && `bay:${c.bay}` === focus), what = laid && laid.id && cards[laid.id], on = what && F?.turns.length && options.marked?.(api, F, focus) || [] /* the sign that stands on it, and what it means */, by = what && F?.turns.length && options.strikes?.(F, laid.bay) || []; if (what) { info.hidden = false; info.innerHTML = `<h3>${plussed(what.name)}${laid.of ? `<span>${laid.hull} of ${laid.of}</span>` : ''}</h3><p>${esc(what.text)}</p>${on.length ? saysOf(on) : `<p class="does">${esc(stands(laid))}</p>`}${by.length ? `<p class="does">Strikes it this turn: ${by.map(plussed).join(', ')}</p>` /* a red cross stood on a Gun+, and nothing named what takes it (a player by hand, 28 December 2026) */ : ''}`; aways({ cells: laid.cells }); return } // the card that is laid there, and not the great ship it lies in (letter 29)
    const due = focus && V.comes?.find((b) => b.id === focus) // told, and not here yet: a foe with a name and no box (a fresh player, 2026-12-22)
    if (due) { const w = kinds[due.kind]; info.hidden = false; info.innerHTML = `<h3>${esc(w.name)}<span>${due.size}</span></h3><p>${esc(w.text)}</p><p class="does">It comes ${due.in === 1 ? 'this turn' : due.in === 2 ? 'next turn' : `in ${due.in - 1} turns`}.</p>`; aways(due); return }
    // What the ground does and what he asks wait until one points at them (the owner's group, 2026-12-23: two boxes said eight lines while nothing was pointed at yet: "let them wait for the pointer")
    if (focus === 'mass' && words.mass && V.mass) { info.hidden = false; info.innerHTML = `<h3>${esc(words.mass.name)}</h3>${words.mass.text.map((l) => `<p>${esc(l)}</p>`).join('')}`; aways({ cells: V.mass.cells }); return }
    if (focus === 'rubble' && words.rubble && stones) { info.hidden = false; const lies = V.rubble.some((c) => c[0] === stones[0] && c[1] === stones[1]), of = lies ? V.rubble : plated(V); info.innerHTML = `<h3>${esc(words.rubble.name)}</h3>${[...(lies ? words.rubble.text : [words.rubble.comes]), ...(V.drift ? [words.rubble.drifts] : [])].map((l) => `<p>${esc(l)}</p>`).join('')}`; const all = [stones]; for (const c of all) all.push(...of.filter((q) => !all.includes(q) && Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) === 1)); aways({ cells: all }); return } // the whole block it is part of
    const q = focus && bodies(V).find((b) => b.id === focus); info.hidden = !q; if (!q) return; if (q.id === 'him' && options.him) { info.hidden = phone && !!flank /* a finger on a side of his asks for the numbers there; his whole page opens from his name in the bar */; info.innerHTML = options.him(api); column(); return }
    const out = ship(q.id), w = (q.kind === 'mine' && !q.mine && !q.card ? words.theirMine : q.kind === 'torpedo' && q.mine ? cards[q.card] /* hers was told with the words of theirs */ : null) ?? (q.id === 'me' ? words.ships?.[V.me.great] : null) ?? kinds[q.id === 'me' ? 'her' : q.kind] ?? cards[out?.card ?? q.kind] ?? { name: q.kind, text: '' }, size = q.size ?? q.hull
    const more = out ? [out.twice && /^\d/.test(out.does ?? '') ? `Twice this turn: ${out.does}` /* "2 a turn", and then "4 to her bow" (a player by hand, 28 December 2026) */ : out.does, out.dry ?? (out.fuel != null && `Fuel left: ${out.fuel}`) /* its text says how much it has when it goes out: "Fuel 3." and under it "fuel 2" was read twice (act 2 by hand, 2026-12-23) */, out.sent && 'sent this turn'] : q.id === 'me' ? [] : [q.great ? words.most?.(q.most) : q.reached ? `${q.reached} of ${size} this turn` : '', q.held ? `held ${q.held}` : q.hook && 'held from the next turn', options.flies?.(api, q.id), q.fires > 1 && !q.aims && `fires ${q.fires === 2 ? 'next turn' : `in ${q.fires - 1} turns`}` /* the same words as on every plate of the board (signs.js, when) */]
    const marks = F?.turns.length && options.marked?.(api, F, q.id) || []
    info.innerHTML = `<h3>${plussed(out ? cards[out.card]?.name ?? w.name : w.name)}<span>${out || q.id === 'me' ? `${q.hull} of ${q.hullMax}` : q.great ? `${q.hull}/${q.hullMax}` : `size ${size}`}</span></h3><p>${esc(options.tells?.(api, q.id) ?? (out && cards[out.card]?.text) ?? w.text)}</p>${more.filter(Boolean).map((l) => `<p class="does">${plussed(l)}</p>`).join('')}${saysOf(marks)}`; if (q.id === 'me' && !phone) column(); else aways(q) // the shields and the names of what she has stand round her
  }

  // ------------------------------------------------ menu, a choice, the end of a fight
  function open(html, cls = '') { panel.innerHTML = `<div class="box ${cls}">${html}</div>`; panel.hidden = false }
  function menu() {
    if (options.host) return options.host.menu() // the shell's drawer: sound, and the way back to its title
    const list = (title, key, items) => `<h3>${title}</h3><div class="row">${items.map(([id, n]) => `<button data-set="${key}:${id}" class="${choice[key] === id ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>${items.some((q) => q[2]) ? `<p class="about">${esc(items.find(([id]) => id === choice[key])?.[2] ?? '')}</p>` : ''}`
    open(`<h2>${esc(words.title ?? 'A fight')}</h2>${road?.line() ?? ''}${pages ? pages.line(trip) : ''}${list('Fight', 'lineup', fights.map((l) => [l.id, l.name, (choice.hard === 'hard' && l.hard || l).about]))}${decks.length ? list('Deck', 'deck', decks.map((d) => [d, words.decks?.[d] ?? d, words.about?.[d]])) : ''}${toy.make ? list('Board', 'grid', [['square', 'Squares'], ['hex', 'Hexes']]) : ''}${list('Foes', 'hard', [['regular', 'Regular', words.hard?.regular], ['hard', 'Hard', words.hard?.hard]])}<div class="row last"><button data-do="new">New fight</button><button data-do="again">The same again</button>${options.refresher ? '<button data-do="refresher">Tutorial</button>' : ''}${options.legend ? '<button data-do="how">Signs</button>' : ''}<button data-do="sound">Sound is ${loud ? 'on' : 'off'}</button><button data-do="close">Back</button></div>`, 'menu')
  }
  /** Behind "?": the signs that can stand on this board now, each with what it says in a line. No rules: the wiki has those. (The lead, 2026-12-23.) */
  function how(from = !panel.hidden) { open(`<h2>Signs</h2><div class="both">${(options.legend?.(api) ?? []).map(({ title, rows }) => `<section><h3>${esc(title)}</h3><ul>${rows.map(([sign, says]) => `<li><span class="sign">${sign}</span><p>${esc(says)}</p></li>`).join('')}</ul></section>`).join('')}</div><div class="row last"><button data-do="${from ? 'menu' : 'close'}">Back</button></div>`, 'how'); const e = panel.firstElementChild, more = () => e.classList.toggle('more', e.scrollTop + e.clientHeight < e.scrollHeight - 4); e.addEventListener('scroll', more); more() }
  const lies = (id, n = 1) => ({ id, n, w: cards[id] ?? { name: id, text: '' } }), partly = (id) => ({ id, w: { tone: 'var(--bay)', name: id, text: '', ...words.parts?.[id] } })
  /** What is left to draw and what is used, in no order. (A player pressed "11 to draw" and nothing came, 2026-12-22.) */
  function piles() {
    const { draw, spent } = V.piles.of, named = (ids) => counted(ids).sort(([a], [b]) => (cards[a]?.name ?? a).localeCompare(cards[b]?.name ?? b)).map(([id, n]) => lies(id, n))
    open(page(`${draw.length} to draw, ${spent.length} used`, 'data-do="close"', 'piles', [{ title: 'To draw', note: draw.length ? 'By name, not as they lie' : 'None is left', all: named(draw) }, { title: 'Used', note: `${V.piles.note ? `${esc(V.piles.note)} ` : ''}They come back when there is nothing left to draw`, all: named(spent) }]), 'spreads')
  }
  /** The captain against her: what is bolted to his ship and what his deck holds. */
  function captain() {
    const q = V.him, n = q?.cards ?? 0; if (!q) return
    const parts = (q.parts ?? []).map((p) => partly(p.id ?? p)).map((p) => ({ ...p, w: hisOwn(p.w) })), deck = counted(q.deck ?? []).map(([id, n]) => lies(id, n)); open(page(`${esc(q.name ?? '')}: ${q.hull} of ${q.hullMax} ${esc(her)}`, 'data-do="close"', 'him', [...(parts.length ? [{ title: 'On his hull', all: parts }] : []), ...(q.later ? [{ title: `From turn ${q.later.from} on`, all: q.later.parts.map((id) => partly(id)).map((p) => ({ ...p, w: hisOwn(p.w) })) }] : []), { title: 'In his deck', note: `${n} ${n === 1 ? 'card' : 'cards'} in hand`, all: deck }], `${options.asks?.(q) ? `<p>${esc(options.asks(q))}</p>` : ''}<p>${esc(lasts() ? `${lasts().when} ${lasts().beaten}` : 'He does not leave: he is beaten when his hull is at 0.')}</p>` /* what he does stood only where one pointed at him, and of one who holds an end not a word said that he stays (a fresh player, 2026-12-25) */), 'spreads')
  }
  /** Every card of hers in a fight that is no part of a run, wherever it is now. */
  const owned = () => [...(V.piles?.of?.draw ?? []), ...(V.piles?.of?.spent ?? []), ...(V.hand ?? []).map((c) => c.id), ...[...(V.me.bays ?? []), V.me.tube].flatMap((c) => (c?.id ? [c.id] : [])), ...(V.ships ?? []).filter((q) => q.card && q.mine !== false).map((q) => q.card)]
  /** Her deck, from the corner. A run knows it whole, and the parts that belong to her. */
  function herDeck() { if (road?.lists()) return; const parts = (V.me.parts ?? []).map((q) => partly(q.id ?? q)), all = owned(); open(page(`Your deck${icon('card', all.length)}`, 'data-do="close"', 'deck', [...(parts.length ? [{ title: 'On her hull', all: parts }] : []), { ...(parts.length && { title: 'In her deck' }), all: counted(all).map(([id, n]) => lies(id, n)) }]), 'spreads') }
  function ask(keys) { open(`<h2>Choose one</h2><div class="row take">${keys.map((k) => `<button data-key="${esc(k.key)}"><b>${plussed(cards[k.id]?.name ?? k.text)}</b><span>${esc(cards[k.id]?.text ?? '')}</span></button>`).join('')}</div>`) }
  const why = () => (V.me.hull <= 0 ? worst(losses, kinds, some) : away.length && words.left ? words.left(away.map((q) => ({ ...q, name: kinds[q.kind].name }))) : '')
  const lasted = () => `${during} turn${during === 1 ? '' : 's'}`
  // ------------------------------------------------ between two fights of a voyage: voyage.js has its rules and its pages
  let looked = false; const opening = (voyage) => { if (voyage || !looked) options.first?.(api); looked = true } // before every voyage, and before the first single fight that is begun from the menu
  function embark(v) { trip = v; wants = {}; begin(Voyage.fight(rules, trip)) }
  /** The box is as high from the start as its highest choice makes it, so that the button stays where it is when one is chosen. (A player, 2026-12-22: "the box grew when I chose, the button moved, and my click missed it".) */
  const ashore = () => {
    const at = panel.querySelector('.voyage')?.scrollTop ?? 0, show = (to) => { open(pages.choice(trip, to), 'voyage'); return panel.querySelector('.box') }, { cards: some, parts } = trip.offer
    const high = Math.max(...[undefined, null, ...some].flatMap((card) => (parts ? [null, ...parts] : [null]).map((part) => show({ card, part }).offsetHeight))), box = show(wants); box.style.minHeight = `${high}px`; box.scrollTop = at
  }
  async function landed(won) {
    if (trip.offer) return ashore()
    if (!won || trip.done) return open(pages.end(trip, won, won ? '' : why(), rules.why?.(S) === 'late' ? words.ends?.late[0] : undefined), 'voyage')
    trip = Voyage.beaten(rules, trip, S); wants = {}; if (trip.offer) return ashore()
    const v = trip; await options.dawn?.(api); if (trip === v) open(pages.end(trip, true), 'voyage') // a toy may show what the end of the voyage is: worker 3 builds it
  }
  function pick(what, id) { wants = { ...wants, [what]: id || null }; ashore() }
  const took = () => embark(Voyage.take(trip, wants.card, wants.part))
  /** The match that has just been seen to its end, from the table or, when the page was opened again since, from what the run has kept of it. */
  const whole = (all) => (all?.[0]?.state.him && all[0].state.turn === 1 && rules.over(all.at(-1).state) && all.some((q) => q.key === 'end') ? all : null), match = () => (guide ? null : whole(tape) ?? whole(road?.tape?.()))
  /** What killed her, from the last turn itself (worst.js). */
  const killed = () => { const end = (all) => all?.findIndex((q) => rules.over(q.state) === 'lost') ?? -1, all = [tape, match()].find((q) => end(q) > 0); if (!all || !rules.losses) return { line: '', by: [] }; const { state } = all[end(all) - 1], sides = rules.losses(state, 1)[0]?.sides ?? [], { me, him } = rules.see(state); return { line: felled(sides, me.hull, kinds, him?.name), by: fatal(sides, me.hull) } }
  /** Turn by turn, his orders open; then whatever stood here stands here again. */
  function review() {
    const all = match(); if (!all) return; const was = road?.on, page = was && panel.querySelector('.end') ? '' : panel.innerHTML /* the run goes on from here by itself */, end = S, kept = [tape, losses, away]; panel.hidden = true
    const turns = turnsOf(rules, words, all); lookBack(api, turns, answered(rules, turns), () => { begin(end); [tape, losses, away] = kept; if (was) { road.back(was); dress() /* her deck in the corner is the run's again */ } if (page) { panel.innerHTML = page; panel.hidden = false } })
  }
  const again = () => (match() ? '<button data-do="review">Look back</button>' : '')
  /** The last page of a match, beside the two ships. The words are the lead's (2026-12-23): "Headlong is beaten." / "She is beaten." / "He got away." After a loss Look back is offered as strongly as going on, for the owner wants to go back over the match. */
  function matched() {
    const over = rules.over(S), who = V.him.name || 'The captain', left = (q) => `<b>${Math.max(0, q.hull)}</b> of ${q.hullMax}`, lost = over === 'lost', back = match() ? `<button data-do="review"${lost ? ' class="go"' : ''}>Look back</button>` : ''
    open(`<h2>${over === 'won' ? `${esc(who)} is beaten.` : lost ? 'She is beaten.' : 'He got away.'}</h2>${lost ? `<p>${esc(killed().line)}</p>` : ''}<dl><dt>${esc(who)}</dt><dd>${left(V.him)}</dd><dt>She</dt><dd>${left(V.me)}</dd><dt>Turns</dt><dd><b>${during}</b></dd></dl><div class="row last">${road?.on ? `<button data-do="on" class="go">Go on</button>${back}` : `<button data-do="new" class="go">New fight</button>${back}<button data-do="again">The same again</button><button data-do="menu">Menu</button>`}</div>`, 'end')
  }
  function result() { const won = rules.over(S) === 'won'; if (V.him && !(road?.on && road.state.place !== 'fight') /* the run is past him */ && !road?.ended()) return matched(); if (road?.landed()) return; if (trip) return void landed(won); const w = words.ends?.[won ? 'won' : rules.why?.(S)]; if (w) return open(`<h2>${esc(w[0])}</h2><p>${esc(w[1])}</p>${won || !why() ? '' : `<p>${esc(why())}</p>`}<p>${lasted()}, ${V.me.hull} of ${V.me.hullMax} ${esc(words.hull ?? 'hull')} left.</p><div class="row last"><button data-do="new">New fight</button><button data-do="again">The same again</button>${again()}<button data-do="menu">Menu</button></div>`)
    open(`<h2>${won ? 'They are beaten' : 'She has stopped'}</h2><p>${won ? `${lasted()}, and ${V.me.hull} of ${V.me.hullMax} ${esc(her)} left.` : `It took them ${lasted()}. ${esc(why())}`}</p><div class="row last"><button data-do="new">New fight</button><button data-do="again">The same again</button>${again()}<button data-do="menu">Menu</button></div>`) }


  // ------------------------------------------------ the finger and the keys
  const does = {
    menu, close: () => { if (legal.some((k) => k.kind === 'take')) return; panel.hidden = true; if ((rules.over(S) || road?.ended()) && !busy && !guide) result() }, undo, review, on: () => { panel.hidden = true; root.classList.remove('ended'); root.querySelector('.tb-holds')?.remove(); road.landed() }, end: () => { if (!panel.hidden) return; const k = legal.find((k) => k.kind === 'end')?.key; if (!k) return; if (options.settles && !options.settles(api)) return void hit.balks(right.querySelector('.tb-end')) /* what it can cost had not stood there yet: one sees it first, and the next press ends the turn */; press(k) },
    new: () => { trip = null; choice.seed = 1 + Math.floor(Math.random() * 1e6); begin(); opening() }, again: () => { trip = null; begin(); opening() },
    voyage: () => { embark(Voyage.sail(rules, 1 + Math.floor(Math.random() * 1e6), choice.hard)); opening(true) }, resail: () => { embark(Voyage.sail(rules, trip.seed, trip.hard)); opening(true) }, took, sound: () => { loud = !loud; sc.hear(loud); options.host?.sound(loud); says(); if (!panel.hidden) menu() }, refresher: () => options.refresher(api), how, piles, him: captain, deck: herDeck, map: () => road?.maps(), wiki: () => (options.host?.wiki ? options.host.wiki() : how(false)), // the page alone has no wiki, and tells its signs
  }
  let ended = false // this press ended a turn that played: the click that belongs to it orders nothing, however late it comes
  // Menu opens at any moment, also while she breaks up or the eye is on its way (the lead, 2026-12-23); what else lies on the page answers as soon as it is seen, and every other press is the end of what goes on
  root.addEventListener('pointerdown', (e) => { ended = false; if (e.target.closest(`[data-do=menu]${root.matches('.flies') ? '' : ', .tb-top, .road.flat, .tb-panel:not(:has(.ends)), .tb-panel button'}`) || !skip()) return; ended = true; e.stopPropagation(); e.preventDefault() }, true)
  root.addEventListener('click', (e) => { if (ended && e.detail /* not one of the keyboard */) { ended = false; e.stopPropagation(); e.preventDefault() } }, true)
  /** The first press: from now on she may be heard. A browser that wants a press of its own for it, inside this page, has the next one. */
  /** The page says whether anything is heard: the corner has its sign by that (corner.js). */
  const says = () => document.documentElement.toggleAttribute('data-muted', woken ? !loud : options.sound === false || options.host?.loud() === false); says()
  const wakes = () => { if (woken) { if (loud) sc.hear(true); return } woken = true; if (options.sound !== false && options.host?.loud() !== false) { loud = true; sc.hear(true) } }
  let began = null, rested = null; root.addEventListener('pointerdown', (e) => { const b = e.target.closest?.('button:enabled'); began = b && { b, x: e.clientX, y: e.clientY }; clearTimeout(rested?.wait); rested = null; const k = e.pointerType === 'touch' && !busy && b?.closest('.tag,.tb-left') && b.dataset.key; if (k) { const r = rested = { since: e.timeStamp, wait: setTimeout(() => { r.told = true; if (b.closest('.tag')) { focus = k; about() } }, 450) } } }, true)
  for (const how of ['pointerup', 'pointercancel']) root.addEventListener(how, (e) => { clearTimeout(rested?.wait); if (rested && e.timeStamp - rested.since < 400) rested.told = false }, true)
  root.addEventListener('click', (e) => {
    wakes(); if (rested?.told) { rested = null; return } // a finger that rested on a button of the board, or on one of her orders, has read what it does, and gives no order (2026-12-23; some phones send a click after a long press and some do not, and one swing in the lessons was ordered and one was not, 2026-12-27)
    if (e.detail /* not one of the keyboard */ && !began && e.target.closest('button')) return // a finger's click goes to what lies under it by now: a tap that began on the board has sent somebody, and the ×2 that came up there was not meant (found on a phone's page, 2026-12-25)
    if (e.target === panel) return does.close() // a press beside a box closes it
    const b = e.target.closest('button, [data-do]') ?? (began && document.elementFromPoint(e.clientX, e.clientY)?.closest('.tag button')) /* pointing at it draws the marks anew, and a quick press begins on one and ends on the next; one that began on the board has sent somebody there, and the ×2 that came under it was not meant */ ?? (began && Math.hypot(began.x - e.clientX, began.y - e.clientY) < 12 ? began.b : null) /* and a button that is pressed is a little smaller, so a press at its edge ends beside it */; if (!b) return // his name and his bar open what he has, and are no button
    if (b.dataset.do) does[b.dataset.do]()
    else if (b.dataset.set) { const [k, v] = b.dataset.set.split(':'); choice[k] = v; if (k === 'lineup') choice.deck = fights.find((l) => l.id === v).deck ?? choice.deck; menu() }
    else if (b.dataset.pick) pick(...b.dataset.pick.split(':'))
    else if (b.dataset.key && !b.matches('.early')) { panel.hidden = true; press(b.dataset.key) }
  })
  // The rows: pointing shows that future, a press with a card in the hand puts it to the wheel, and a tap looks.
  left.addEventListener('click', (e) => {
    const r = e.target.closest('.deal'); if (!r) return; if (busy) skip()
    const i = Number(r.dataset.deal), w = D[i]?.wheel, k = lifted && w !== null && legal.find((q) => q.card === lifted && q.to?.wheel === w)
    if (k) press(k.key); else if (touched) look3(gaze === i ? null : i)
  })
  let touched = false; root.addEventListener('pointerdown', (e) => { touched = e.pointerType === 'touch'; if (touched && gaze !== null && !e.target.closest('.deal')) look3(null) }, true)
  const sideAt = (x, y) => { let best = null, d = phone ? 24 : 36; for (const s of V.me.sides ?? []) for (const c of s.cells) { const [u, v] = sc.px(sc.flat(c), sc.UP), k = Math.hypot(u - x, v - y); if (k < d) { d = k; best = s.side } } return best }
  /** row: the one the pointer is in. The others are other futures, where that side means other foes. */
  let litRow = null; const warm = (side, row = null) => { if (side === hot && row === litRow) return; hot = side; litRow = row; left.querySelectorAll('[data-side]').forEach((e) => e.classList.toggle('lit', !!side && (!row || row.contains(e)) && e.dataset.side.split(',').some((n) => side.split(',').includes(n)))); about(); draw() }
  left.addEventListener('pointerover', (e) => { if (drag || e.pointerType === 'touch') return; const r = e.target.closest('.deal'), i = r && Number(r.dataset.deal), k = r && lifted && D[i] && D[i].wheel !== null && legal.find((q) => q.card === lifted && q.to?.wheel === D[i].wheel); if (k) look(k.key); else if (r || gaze !== null) { look(null); look3(i) } if (V.me.sides) warm(e.target.closest('[data-side]')?.dataset.side ?? null, r); if (r) return; const b = e.target.closest('[data-key]:not(:disabled)'); look(b?.dataset.key ?? null) })
  // While a finger rests on an order the board shows what it does, and lifted again it has given none; a tap gives it.
  let rests = null; left.addEventListener('pointerdown', (e) => { const b = e.pointerType === 'touch' && !busy && e.target.closest('[data-key]:not(:disabled)'); if (b) { rests = b; look(b.dataset.key) } })
  for (const what of ['pointerup', 'pointercancel']) addEventListener(what, () => { if (rests) { rests = null; look(null) } })
  left.addEventListener('pointerleave', (e) => { if (drag || e.pointerType === 'touch') return; cool = false; warm(null); look(null); look3(null) })
  /** A finger comes down on what it sees: while one is raised, on that one, or on the others where they lie now. A pointer has come over their places and has raised the one it is at. */
  const touches = (x) => { if (!large.card) return null; const on = [...hand.children].map((e) => [e.querySelector('.card'), e.classList.contains('raised') ? root.querySelector('.tb-lift').getBoundingClientRect() : e.querySelector('.wall')?.getBoundingClientRect()]).filter(([c, r]) => c && r && x >= r.left - 3 && x <= r.right + 3); return on.find(([c]) => c.dataset.uid === large.card)?.[0] ?? on.at(-1)?.[0] ?? null }
  hand.addEventListener('pointerdown', (e) => {
    const c = e.pointerType === 'touch' ? touches(e.clientX) ?? e.target.closest('.card') : e.target.closest('.card'); if (c && e.pointerType === 'touch' && !lifted && e.clientY < (c.querySelector('.wall') ?? c).getBoundingClientRect().top && ((r) => Math.abs(e.clientX - r.x - r.width / 2) > r.width * 0.2)(c.getBoundingClientRect()) /* in the middle stands the thing itself, and that is the card */ && ready(e.clientX, e.clientY).some((q) => sc.outside(q.id, e.clientX, e.clientY) < 6)) { canvas.dispatchEvent(new PointerEvent('pointerdown', e)); return } /* a ship of hers flies there, and what stands on the lift covers it (a player by hand, 28 December 2026: the finger on the Fighters took up a Torpedo+) */
    if (!c || c.classList.contains('fixed') || e.button > 0) return
    e.preventDefault(); whose = home = null; if (gaze !== null) look3(null); if (e.pointerType === 'touch') point(null)
    const r = c.getBoundingClientRect(); drag = { uid: c.dataset.uid, el: c, x: e.clientX, y: e.clientY, dx: Math.max(0, Math.min(r.width, e.clientX - r.x)), dy: Math.max(0, Math.min(r.height, e.clientY - r.y)), w: r.width, top: (c.querySelector('.wall') ?? c).getBoundingClientRect().top, moved: false, was: lifted === c.dataset.uid, id: e.pointerId }; root.setPointerCapture(e.pointerId); raise()
  })
  let dwell = 0
  root.addEventListener('pointermove', (e) => {
    clearTimeout(dwell); if (road?.atlas && !drag) return // the map lies over the board, and what was picked stays as it is
    if (drag && e.pointerId === drag.id) {
      if (!drag.moved) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; drag.moved = true; lifted = null; if (!drag.ship) { drag.el.classList.remove('up'); { const of = drag.el.querySelector('.thing'), box = of.getBoundingClientRect() /* what is carried is the thing itself, or the sign of an order, and its lift stays */; ghost.innerHTML = `<div class="card lift ${drag.el.className.match(/ship|tube|mount|plate/)?.[0]}" data-thing="${drag.el.dataset.thing}">${of.outerHTML}</div>`; drag.w = box.width; drag.dx = box.width / 2; drag.dy = box.height * 0.62 } ghost.style.width = `${drag.w}px`; for (const [k, v] of [['gx', drag.dx], ['gy', drag.dy]]) ghost.style.setProperty(`--${k}`, `${v}px`); leans(0); ghost.classList.add('on'); drag.el.classList.add('away') } raise(); draw() }
      const [x, y] = hung = hangs(e), t = placeOf(e); if (drag.ship) { sc.leads(drag.uid, [e.clientX, e.clientY], ship(drag.uid).cell); onto = t?.on ?? null; look(t?.key ?? null); return tell(t?.key || t?.pick || putBack(e) ? null : t?.why ? t : shutTo(ship(drag.uid), e.clientX, e.clientY)) }
      ghost.style.transform = `translate(${x - drag.dx}px,${y - drag.dy}px)`; ghost.classList.toggle('over', !!(t?.key || t?.pick)); leans(e.movementX, t); look(t?.key ?? null); tell(t ?? notThere(x, y)); return onGlass()
    }
    if (lifted && !busy && e.pointerType !== 'touch') { if (!e.target.closest('.tb-left')) { const t = under(e.clientX, e.clientY); onto = t?.on ?? null; look(t?.key ?? null); tell(t ?? notThere(e.clientX, e.clientY)) } return }
    if (!busy && e.pointerType !== 'touch') { const k = e.target.closest?.('.tag [data-key]:not(:disabled)')?.dataset.key ?? null; if (k) { if (focus !== k) { focus = k; about() /* the box of whom one pointed at before stood on beside the button of another (act 1 by hand, 2026-12-23) */ } look(k); return } if (peek && !e.target.closest('.tb-left')) look(null) }
    if (V.ships?.length && !busy && e.pointerType !== 'touch') root.style.cursor = e.target === canvas && sendable(ship(whoAt(e.clientX, e.clientY))) ? 'grab' : ''
    if (V.me.sides && !busy && e.pointerType !== 'touch') { const on = e.target === canvas ? sideAt(e.clientX, e.clientY) : null; if (on) focus = null; warm(on); root.style.cursor = on && legal.some((k) => k.to?.side === on && !k.card) ? 'pointer' : ''; if (on) return }
    if (e.pointerType === 'touch' || busy || (e.target !== canvas && !e.target.closest('.tag'))) { const told = e.pointerType !== 'touch' && !busy && !drag && e.target.closest('[data-key="fire"]:disabled') /* ordered: pointed at, it shows what it showed before */; if (told) point('fire'); else if (focus && !busy && e.target !== canvas) point(null); return }
    points(e.clientX, e.clientY)
  })
  const partAt = (q) => { const [x, z] = sc.flat(V.me.at), f = sc.face(V.me.face), [a, c] = sc.seat(q.bay); return [x + (Math.cos(f) * a - Math.sin(f) * c) * sc.S, z + (Math.sin(f) * a + Math.cos(f) * c) * sc.S] }
  const whoIs = (uid) => (ship(uid) ? uid : null)
  /** Her ships that can be given an order there, the nearest first: under a finger they win over whatever can only be read, her card in the bay beside them, a part, a foe. (The phone player, 2026-12-23: five tries for one Corvette beside her hull.) */
  /** Whether a ship of hers is drawn where it lies: while a place is looked at it is drawn there. */
  const atHome = (q) => { const at = sc.where(q.id), [x, z] = sc.flat(q.cell); return !at || Math.hypot(at[0] - x, at[1] - z) < sc.S * 0.6 }
  const ready = (x, y) => (V.ships ?? []).filter(sendable).map((q) => { const [u, v] = sc.px(sc.flat(q.cell), 0); return [Math.min(Math.hypot(u - x, v - y), sc.outside(q.id, x, y) + (phone ? 16 : 15)) /* as it is drawn, with a rim (the lead, 2026-12-23, letter 42: "her ship as DRAWN, with a rim, is the handle") */, q] }).filter(([d]) => d < (phone ? 34 : 26)).sort((a, b) => a[0] - b[0]).map(([, q]) => q)
  let grip = null // who was taken up last and where: a second tap there takes the other one that lies under the finger
  /** Two of hers whose pictures touch: whoever is in front is taken first, and the next grab at the same spot takes the other one, after the first was put back or its way undone. (The lead, 2026-12-23, letter 41: "make both reachable") */
  const behind = (x, y) => { if (grip?.turn !== V.turn || Math.hypot(grip.x - x, grip.y - y) > 26) return null; const [u, v] = sc.cellUnder(x, y), both = (V.ships ?? []).filter((q) => sendable(q) && Math.hypot(q.cell[0] - u, q.cell[1] - v) < 0.65), i = both.findIndex((q) => q.id === grip.id); return i >= 0 && both.length > 1 ? both[(i + 1) % both.length] : null }
  /** One of hers is seen there and no other: it is drawn there, or the point lies in its outline alone. (2026-12-23: a flight never lies still, and beside one of its craft the second grab took the Corvette next to it.) */
  const oneOf = (x, y) => sendable(ship(sc.bodyUnder(x, y, null, true)?.id)) || (V.ships ?? []).filter((q) => sendable(q) && sc.outside(q.id, x, y) <= 0).length === 1
  let stones = null // the block of rubble the pointer came on first: the box stands at it
  const bayAt = (x, y) => { const at = sc.cellUnder(x, y, sc.UP); return [...V.me.bays ?? [], ...(V.me.tube ? [V.me.tube] : [])].find((c) => c.cells.some((q) => Math.abs(q[0] - at[0]) <= 0.5 && Math.abs(q[1] - at[1]) <= 0.5)) }
  /** Why a ship of hers will not do what one wants of it, or what lies in a bay will not leave it: in one or two words. (Letter 29, 2026-12-23: a Corvette was pressed and dragged six times, "nothing lit, no word".) */
  const bars = (q) => (q.hauled ? 'a Hauler has it' : q.held ? 'it is held' : q.rests ? 'rests this turn' : q.load === 0 ? 'must load' : !q.foes?.length && !q.him?.length && !q.hauls?.length ? 'nobody in reach' : '')
  const stands = (c) => (c.shut === 'boarded' ? 'held shut' : c.shut === 'asleep' ? 'asleep' : c.waits && c.bay !== 'bow' && V.out && V.out[0] >= V.out[1] ? `waits: ${V.out[0]} are out` : c.holds === 'gun' ? options.quiet?.(api, c.bay) ?? 'waits for Fire' : c.holds === 'ball' ? 'comes round with her' : c.next ? 'leaves at End turn' : V.me.seals ? 'sealed this turn' : 'way blocked' /* a torpedo behind her own Corvette was said to leave, and the name beside the box said it would not (act 1 by hand, 2026-12-23) */)
  const whoAt = (x, y) => { const drawn = sc.bodyUnder(x, y, null, true)?.id, before = drawn === 'him' && smallAt(x, y, null, null); if (before) return before.id /* his hull is seen between the craft of a flight, and beside one that goes up and down: within its outline the flight is meant, as when something is let go there (2026-12-24: every so often a press on Fighters at his bow took nobody up) */; if (drawn && drawn !== 'me' && !['part', 'over'].includes(drawn)) return drawn /* what is drawn there is what is meant */; const [first] = ready(x, y); if (first) return first.id
    const on = words.parts ? (V.me.parts ?? []).findIndex((q) => { const [u, v] = sc.px(partAt(q), sc.UP); return Math.hypot(u - x, v - y) < (phone ? 22 : 26) }) : -1; if (on >= 0) return `part:${on}`
    let best = null, d = phone ? 40 : 34; for (const b of [...bodies(V), ...(V.comes ?? []).filter((q) => q.id)]) for (const c of b.cells) { const [u, v] = sc.px(sc.flat(c), b.id === 'me' ? sc.UP : 0), k = Math.hypot(u - x, v - y) - (b.id === 'me' ? 0 : 6); if (k < d) { d = k; best = b.id } }
    if ((!best || best === 'me') && (!drawn || drawn === 'me')) { const c = bayAt(x, y); if (c && c.holds) return `bay:${c.bay}` } if (best) return best; if (drawn) return drawn; const [u, v] = sc.cellUnder(x, y, 8), rock = [...(V.rubble ?? []), ...plated(V)].find((c) => Math.abs(c[0] - u) <= 0.5 && Math.abs(c[1] - v) <= 0.5); if (!rock) return V.mass?.cells.some((c) => Math.abs(c[0] - u) <= 0.5 && Math.abs(c[1] - v) <= 0.5) ? 'mass' : null; if (focus !== 'rubble') stones = rock; return 'rubble' }
  let upright = null; /** The card leans the way it is moved and stands up again when the hand rests. Over a place it is small and beside it, on the inner side of a bay, so that one sees what the place does before it is let go. */
  function leans(by, t = null) {
    const set = (k, v) => ghost.style.setProperty(`--${k}`, v), on = !!(t?.key || t?.pick); clearTimeout(upright); set('lean', `${Math.max(-13, Math.min(13, by * 1.1)).toFixed(1)}deg`); upright = setTimeout(() => set('lean', '0deg'), 70); set('small', on ? 0.5 : 1)
    if (!on || !drag) { set('sx', '0px'); set('sy', '0px'); return } const [, y] = t.cells ? sc.px(mid(t.cells), t.own ? sc.UP : 0) : [0, 0], h = ghost.offsetHeight, below = !phone && t.own && y < sc.px(sc.flat(V.me.at), sc.UP)[1] - 4
    set('sy', `${(below ? drag.dy * 0.5 + 34 : -((h - drag.dy) * 0.5 + (phone ? 16 : 30))).toFixed(0)}px`); set('sx', '0px')
  }
  /** The word at what is carried can be read wherever it is carried: it ends where the glass ends, and where it would lie over the bar it hangs below. It lies on no sign: what a place does is read beside its name (the phone, 2026-12-23: "to the Captain, stern" lay on the −4). */
  function onGlass() {
    if (!ghost.dataset.why) return; const r = ghost.getBoundingClientRect(), w = getComputedStyle(ghost, '::before'), high = parseFloat(w.height) + 2 * parseFloat(w.paddingTop) + 6, half = (parseFloat(w.width) + 2 * parseFloat(w.paddingLeft)) / 2 + 6, x = r.x + r.width / 2, low = r.y - high < top.offsetHeight, y = low ? r.bottom : r.y - high, glass = (u) => Math.max(half, Math.min(innerWidth - half, u))
    let at = glass(x); const signs = [...tags.children].filter((e) => !e.matches('.fly, .aim')).map((e) => e.getBoundingClientRect()).filter((q) => q.width && q.top < y + high && q.bottom > y), on = (u) => signs.filter((q) => q.left < u + half - 4 && q.right > u - half + 4)
    if (on(at).length) { const free = on(at).flatMap((q) => [q.right + half - 2, q.left - half + 2]).filter((u) => glass(u) === u && !on(u).length).sort((a, b) => Math.abs(a - x) - Math.abs(b - x)); at = free[0] ?? at }
    ghost.style.setProperty('--in', `${Math.round(at - x)}px`); ghost.classList.toggle('low', low)
  }
  function point(id, side = null) { if (id === focus && side === flank) return; focus = id; flank = side; about(); draw() }
  /** Whom it is pointed at, and of him which side: `options.flank`. */
  /** On the way from the ship that is pointed at to its ×2, which may stand past his hull or past nothing: that ship stays the one that is pointed at, or the button would be gone before the hand is there. */
  const reaches2 = (x, y, id) => { const e = focus && id !== focus && tags.querySelector(`[data-key="twice:${focus}"]`), b = e && sc.framed(focus); if (!b) return false; const r = e.getBoundingClientRect(), mid = (b.left + b.right) / 2; return x > Math.min(r.left, mid - 12) && x < Math.max(r.right, mid + 12) && y > Math.min(r.top, b.top) && y < Math.max(r.bottom, b.bottom) }
  function points(x, y) { const id = !(phone ? ready(x, y).length : oneOf(x, y)) /* with the mouse a sign that is seen there is what is told, also a hair beside a ship (act 2 by hand, 2026-12-23) */ && options.taps?.(api, x, y) || whoAt(x, y); if (reaches2(x, y, id)) { if (ship(id)?.mine) dwell = setTimeout(() => point(id), 250) /* another of hers on that way is the one that is meant once the pointer rests on her: crossed only, she put her own ×2 under the press (act 1 by hand, 28 December 2026) */; return } const side = options.flank?.(api, x, y, id) ?? null; point(side ? 'him' : id, side) }
  /** A card is taken up or put down again; a grey one is taken up too, for its words, and says that it does not go. */
  const picked = (c) => { if (lifted && c?.classList.contains('off')) hit.balks(c); else sc.sound(lifted ? 'lifted' : 'pressed') }
  /** Where the middle of what is carried is, and that decides the place. A finger has a card over itself, so that it hides neither the card nor the place: it rises as the finger leaves the hand. (2026-12-24, the order "What is picked up shows every place that takes it": "The thing's own middle decides the place". It hung over a foe, and the finger laid it in a bay.) */
  let hung = null; const RISES = 70, hangs = (e) => [e.clientX, e.clientY - (e.pointerType === 'touch' && !drag.ship ? Math.max(0, Math.min(RISES, drag.top - e.clientY, rises(e.clientX, e.clientY))) : 0)]
  /** So far a card may hang above a finger there: over a lit bay it comes down to the finger, and below her it hangs no higher than her nearest bay. So the hold under the finger is the hold that takes it, and between two holds nothing jumps. (A stranger on a phone, 27 December 2026: the finger lay on the hold on the near side, and the Corvette went into the far one.) */
  function rises(x, y) {
    if (sc.bodyUnder(x, y)?.id === 'me' && spots().some((t) => t.own && bayOf(t) < 0)) return 0 /* an order that is laid on her: the finger is on her, and the sign hung over free space (a player by hand, 28 December 2026: Barrel Roll+ let go on her did nothing) */
    let low = -Infinity; for (const t of spots()) { const b = bayOf(t); if (b < 0) continue; const all = frameOf(b).map((p) => sc.px(p, sc.UP)), u = Math.max(Math.min(...all.map((p) => p[0])), Math.min(Math.max(...all.map((p) => p[0])), x)); if (Math.abs(u - x) > 24) continue
      all.forEach(([a, c], i) => { const [d, f] = all[(i + 1) % 4]; if (Math.min(a, d) <= u && Math.max(a, d) >= u) low = Math.max(low, a === d ? Math.max(c, f) : c + (f - c) * (u - a) / (d - a)) }) }
    return low === -Infinity ? RISES : Math.max(0, y - low)
  }
  /** The place it is over. Within the hand there is none: some lie under the cards, and a slip there is no order. */
  const putBack = (e) => drag.ship && (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < (phone ? 20 : 15) || same(ship(drag.uid)?.cell ?? [], sc.cellUnder(e.clientX, e.clientY).map(Math.round)) && !sc.bodyUnder(e.clientX, e.clientY, drag.uid)) /* it is where it was taken up, or still in its own space: her own bay lies under that place, and a Corvette that was only looked at went home for an order (two players by hand, 28 December 2026) */
  const placeOf = (e) => (e.clientY >= drag.top || putBack(e) ? null : under(...hangs(e)))
  const drop = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const d = drag, held = d.moved && e.type === 'pointerup', on = held ? placeOf(e) : null, back = d.ship && (putBack(e) || same(ship(d.uid)?.cell ?? [], sc.cellUnder(e.clientX, e.clientY).map(Math.round))), lost = held && !on && !back && e.clientY < hand.getBoundingClientRect().top - 10 // dropped where no place is
    if (d.ship) { nay = null; drag = null; sc.drops(!!on?.key); if (on?.pick) return choose(on.pick, d.uid); if (on?.key) { peek = null; press(on.key); return } peek = null; lifted = d.was || d.moved ? null : d.uid; if (!on?.why && !lost) sc.sound(lifted ? 'lifted' : 'pressed'); if (lost) nowhere(e.clientX, e.clientY, d.uid); else if (on?.why) stays(on); cost(); draw(); return }
    const hung = (ghost.querySelector('.thing') ?? ghost).getBoundingClientRect(), t = on; no = null; drag = null; ghost.classList.remove('on', 'over'); d.el.classList.remove('away')
    if (t?.why) stays(t)
    else if (t?.pick) return choose(t.pick, d.uid)
    else if (t?.key) { peek = null; gaze = null; carried = hung.width ? hung : null; press(t.key); return }
    if (gaze !== null) look3(null)
    peek = null; lifted = d.was || d.moved ? null : d.uid; if (!t?.why && !lost) picked(d.el); if (d.moved) { over = null; home = d.uid; hit.back(d.el, hung) } if (lost) nowhere(e.clientX, e.clientY, d.uid); hand.querySelectorAll('.card').forEach((c) => c.classList.toggle('up', c.dataset.uid === lifted)); byKey = false; cost(); draw(); raise()
  }
  root.addEventListener('pointerup', drop); root.addEventListener('pointercancel', drop)
  /** What is held is put down again: a card goes home. Escape does it, and the other button of the mouse, while it is carried too. (The list of 2026-12-23, 7: "Escape does nothing.") */
  function lets() {
    const d = drag; if (!d && !lifted) return false; sc.drops(); if (d) { if (root.hasPointerCapture(d.id)) root.releasePointerCapture(d.id); const hung = (ghost.querySelector('.thing') ?? ghost).getBoundingClientRect(); ghost.dataset.why = ''; ghost.classList.remove('on', 'over'); d.el?.classList.remove('away'); if (d.moved && d.el) { over = null; home = d.uid; hit.back(d.el, hung) } }
    drag = no = nay = null; puts(); sc.sound('pressed'); return true
  }
  // While the left button carries a card the page gets no mousedown of the other one: the press shows in a pointermove that has it down, and in the contextmenu, which a finger that rests on a card gives as well. (A film of 2026-12-23: "Right click while a card is carried does nothing.")
  let finger = false; addEventListener('pointerdown', (e) => { finger = e.pointerType === 'touch' }, true); addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && e.buttons & 2) lets() }, true)
  root.addEventListener('mousedown', (e) => { if (e.button === 2) lets() }); root.addEventListener('contextmenu', (e) => { e.preventDefault(); if (!finger) lets() })
  /** What a finger wants, about 44 points of ground, for the buttons that have not the room to look so large: the nearest one, and one of her ships that lies nearer goes before it, and one of his (2026-12-24: a finger on his ship pressed the ×2 beside it and gave an order). (The lead, 2026-12-23, letter 36: "make what the finger hits larger, not what one sees".) */
  const nearly = (x, y) => { const [first] = [...root.querySelectorAll('.tb-top button, .tb-below button, .tag.work button')].filter((b) => !b.disabled && b.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((b) => { const r = b.getBoundingClientRect(), [u, v] = [r.x + r.width / 2, r.y + r.height / 2]; return { b, on: Math.abs(x - u) <= Math.max(22, r.width / 2) && Math.abs(y - v) <= Math.max(22, r.height / 2) + (b.closest('.tag') ? 0 : 6) /* they lie at the edge of the glass */, d: Math.hypot(Math.max(0, Math.abs(x - u) - r.width / 2), Math.max(0, Math.abs(y - v) - r.height / 2)) } }).filter((q) => q.on).sort((a, c) => a.d - c.d); if (!first) return null
    const under = first.b.closest('.tag') ? [ready(x, y)[0]?.cell, bodies(V).find((q) => q.id === whoAt(x, y))?.at].filter(Boolean).map((c) => sc.px(sc.flat(c), 0)) : []; return under.some((at) => Math.hypot(at[0] - x, at[1] - y) < first.d + 8) ? null : first.b }
  // A browser gives a finger that comes down in a gap to whatever lies nearest and can be pointed at, and since the hull and the turn have a box that was they and not the button (Chrome on a phone, 2026-12-23): the gap is the board's
  root.addEventListener('pointerdown', (e) => { if (busy || e.pointerType !== 'touch' || e.target === canvas) return; if (!lifted && e.target.closest('.tb-him,.tb-hull,.tb-turn') && ready(e.clientX, e.clientY).some((q) => sc.outside(q.id, e.clientX, e.clientY) < 5)) { e.stopPropagation(); e.preventDefault(); ended = true; canvas.dispatchEvent(new PointerEvent('pointerdown', e)); return } /* one of hers that is seen under the bar is taken up there too: in one board of eight she has one there, and no finger got at it (28 December 2026) */ if (document.elementFromPoint(e.clientX, e.clientY) !== canvas) return; const meant = lifted || sc.bodyUnder(e.clientX, e.clientY) ? null /* the board itself is meant: a press on him close under the bar opened the list of her cards (held.check, a finger: 28 December 2026) */ : nearly(e.clientX, e.clientY); if (meant) meant.click(); else if (e.target.closest('.tag button, .tb-top button, .tb-below button')) { e.stopPropagation(); canvas.dispatchEvent(new PointerEvent('pointerdown', e)) } /* it lies on a ship, and the button only near */ else return; ended = true; e.preventDefault() }, true)
  canvas.addEventListener('pointerdown', (e) => {
    if (skip()) return
    const meant = e.pointerType === 'touch' && !lifted && !sc.bodyUnder(e.clientX, e.clientY) && nearly(e.clientX, e.clientY); if (meant) { meant.click(); ended = true; e.preventDefault(); return } // the click that comes of this press is no second one
    if (!lifted) hurry()
    // The second press is the place of a lifted card. With none lifted, a press on a side that is ready tells it to fire, and the next one to hold.
    // A press on a ship of hers picks it up and sends nothing: it goes when it is let go over a place, or with a second press.
    const tapped = e.pointerType === 'touch' && !lifted && !ready(e.clientX, e.clientY).length /* no sign ever lies over a ship of hers for the finger (the lead, 2026-12-23, letter 42) */ && options.taps?.(api, e.clientX, e.clientY)
    if (tapped) { const his = smallAt(e.clientX, e.clientY); return point(his && focus !== his.id ? his.id : tapped) } // a number that says more when it is pressed. A small ship that is seen under the finger goes before it, and the next press there goes on to the number (2026-12-24: one finger in ten on a ship of his got the number of the great ship beside it)
    const all = ready(e.clientX, e.clientY), i = all.findIndex((q) => q.id === lifted), other = e.pointerType !== 'touch' && oneOf(e.clientX, e.clientY) ? null /* what one sees under the pointer is what one takes, also the second time; only a finger lies on both (the lead, 2026-12-23, letter 42) */ : i >= 0 ? all.length > 1 && grip && Math.hypot(grip.x - e.clientX, grip.y - e.clientY) < 26 ? all[(i + 1) % all.length] : null : lifted ? null : behind(e.clientX, e.clientY), mine = other ?? ship(whoAt(e.clientX, e.clientY)); const goes = lifted && under(e.clientX, e.clientY), there = whoIs(lifted) && goes?.who?.id !== mine?.id && sc.bodyUnder(e.clientX, e.clientY)?.id === mine?.id /* one of hers is in the hand and another one is pressed: that one is meant, and not the space it lies in */; if (whoIs(lifted) && !other && mine?.id === lifted && sendable(mine) && sc.outside(lifted, e.clientX, e.clientY) < (phone ? 10 : 4) && (!goes?.key || same(sc.cellUnder(e.clientX, e.clientY).map(Math.round), mine.cell) || atHome(mine) && (goes.own || sc.bodyUnder(e.clientX, e.clientY)?.id === lifted)) /* where it lies, and not where it is shown while a place is looked at: a press on a lit space, or on a foe right beside it, put it down and did not send it (act 1 by hand, 28 December 2026) */) { drag = { uid: lifted, ship: true, x: e.clientX, y: e.clientY, moved: false, was: true, id: e.pointerId }; lifted = null; root.setPointerCapture(e.pointerId); draw(); return } /* the one that is in the hand is pressed itself: it is taken hold of, and let go there it is put down. Her own bay lies under it (a player by hand on a phone, 28 December 2026: Fighters laid a moment ago went home at the touch, for an order) */; if (sendable(mine) && mine.id !== whoIs(lifted) && mine.id !== whom() && (other || there || !(goes?.key || goes?.pick))) { grip = { id: mine.id, turn: V.turn, x: e.clientX, y: e.clientY }; whose = null; hand.querySelectorAll('.up').forEach((c) => c.classList.remove('up')); lifted = null; drag = { uid: mine.id, ship: true, x: e.clientX, y: e.clientY, moved: false, was: false, id: e.pointerId }; { const why = bars(mine); if (why) stays({ here: true, why, at: mine.cell }, false) } focus = mine.id; root.setPointerCapture(e.pointerId); about(); draw(); return }
    if (lifted) { if (goes?.pick) return choose(goes.pick, lifted); if (goes?.key) return void press(goes.key); if (goes) stays(goes); else nowhere(e.clientX, e.clientY, lifted); return puts() }
    else if (V.me.sides) { const on = sideAt(e.clientX, e.clientY), k = on && legal.find((q) => q.to?.side === on && !q.card); if (e.pointerType === 'touch') { hot = on; about() } if (k) { press(k.key); return } if (on) { draw(); return } }
    if (mine?.mine && !lifted && !busy) { const why = bars(mine) /* of hers alone: his Grapple said "nobody in reach" (act 1 by hand, 2026-12-23) */; if (why) { stays({ here: true, why, at: mine.cell }); draw() } } // said where it lies
    else if (!lifted && !busy && !guide) { const c = whoAt(e.clientX, e.clientY)?.startsWith('bay:') && bayAt(e.clientX, e.clientY); if (c && (c.waits || c.shut && c.shut !== 'asleep' /* its button lies there */)) { stays({ here: true, why: stands(c), at: c.at }); draw() } }
    if (e.pointerType === 'touch') { points(e.clientX, e.clientY); if (focus) sc.sound('pressed') }
  })
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toUpperCase()
    if (e.repeat && !/^ARROW|^TAB$/.test(k)) { e.preventDefault(); return } // a key held down is one press: Enter held on Sail ended turn after turn of the fight that came (a reader, 23 December)
    if (k === 'ESCAPE') { if (!panel.hidden) does.close(); else lets(); return } // one step back, and it never opens anything (a stranger, 23 December)
    if (!panel.hidden) return void (k === 'C' && panel.querySelector('.spreads [data-list=deck]') && does.close()) // the key that opened her deck shuts it
    if (skip()) { e.preventDefault(); return }
    if (k === ' ') { e.preventDefault(); if (plays) return hurry(); if (e.target.closest?.('button:not(.tb-end)')) e.target.blur(); spaced = true; rehearse(); return } if (pre && k !== 'ENTER') { spaced = false; if (!ends) unrest(0.12) } if (k === 'Z' || k === 'BACKSPACE') { const b = right.querySelector('[data-do=undo]'); if (b?.disabled) hit.balks(b); else { undo(); hit.gives(b) } return } if (k === 'M') return does.map(); if (k === 'C') return does.deck()
    const n = Number(k); if (n >= 1 && n <= row.length) { const uid = row[n - 1].uid; if (!V.hand.some((c) => c.uid === uid)) return hit.balks(null); lifted = lifted === uid ? null : uid; peek = null; byKey = true; dress(); draw(); picked(hand.querySelector(`.card[data-uid="${uid}"]`)); return }
    if (lifted && ['ARROWLEFT', 'ARROWRIGHT', 'TAB'].includes(k)) { e.preventDefault(); const all = spots().filter((t) => t.key), i = all.findIndex((t) => t.key === peek?.key); if (all.length) look(all[(i + (k === 'ARROWLEFT' ? all.length - 1 : 1) + (i < 0 && k === 'ARROWLEFT' ? 1 : 0)) % all.length].key); return }
    if (k === 'ENTER') { e.preventDefault(); if (lifted) { if (peek) press(peek.key); return } hit.gives(right.querySelector('.tb-end')); return does.end() }
    const o = standing.find((q) => keyOf(q) === k); if (!o) return; const b = left.querySelector(`[data-key="${o.key}"]`), early = b?.matches('.early'); if (legal.some((q) => q.key === o.key) && !early) press(o.key); else { hit.balks(b); if (early) boxes.opens(b); return } hit.gives(left.querySelector(`[data-key="${o.key}"]`))
  })

  const formed = (id) => options.form?.(id) ?? 'mount'
  /** The room the page leaves the picture. */
  const room = (w = innerWidth, h = innerHeight) => (wide ? (phone ? [126, 36, w, h - 106] : [476, 62, w, h - 168]) : root.classList.contains('ended') ? (phone ? [300, 34, w - 14, h - 14] : [450, 80, w - 40, h - 40]) : rules.OPEN ? (phone ? [guide ? 158 : 124 /* the box of a lesson lies there at the bottom, and she swings over it */, lane ? 56 : 22, w - 10, h - 104, lap.at] : [236, 40, w - 24, h - 176, lap.at]) : phone ? [118, lane ? 74 : 30, w - 118, h - 92] : [236, 58, w - 236, h - 178])
  function layout() { const w = innerWidth, h = innerHeight; { const { back, edge } = strip(w, phone); deckB.innerHTML = back; deckF.innerHTML = edge } sc.resize(w, h, room()); for (const e of tags.children) place(e); if (S) draw() }
  addEventListener('resize', () => { layout(); requestAnimationFrame(() => { if (S && !busy) { dress(); draw() } else beside() }) /* the rules for the new width hold only after this event; the upper edge kept the hulls of the old one until the next order, and her piles lay on his hull (2026-12-24) */ })
  let quick = false; const QUICK = 1.7 // so much quicker a turn plays where one has asked for it: all of it alike, so what is wound up, what strikes and what comes of it stay
  const beat = pulse(); for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, beat.stir, true)
  const tick = async (t) => {
    const moves = busy || plays > 0 || !!pre || !sc.still; requestAnimationFrame(tick); const steps = beat.steps(t, moves || going || !!meter).map((dt) => (pre && pre.stage === 'plays' ? dt * pre.rate * (pre.seconds > LASTS ? 1.6 : 1) /* no turn is shown for much longer than that */ : quick && moves ? dt * QUICK : dt)); if (pre?.stage === 'plays') { pre.seconds += steps.reduce((n, dt) => n + dt, 0) / pre.rate; right.querySelector('.tb-end s')?.style.setProperty('--gone', Math.min(1, pre.seconds / pre.all).toFixed(3)) } if (!steps.length) return
    let moved = false; meter?.before(t); for (const [i, dt] of steps.entries()) { if (i) for (let k = 0; k < 9; k++) await null /* whoever waited for that step begins the next thing now, and not a picture later */; if (S && sc.tick(dt, i === steps.length - 1)) moved = true }
    shown = true
    if (moved) { for (const e of tags.children) place(e); glass.moved(); if (V.me.sides && !busy) apart() /* with the picture, and not when it has come to rest */; going = true } else if (going) { going = false; options.rests?.(api); aside() } meter?.after()
  }
  /** For the shell this page may stand in: who holds the run, the two pages its drawer opens, its switch for the sound. */
  const shell = { host: options.host ?? null, how: () => how(false), lesson: options.refresher ? () => options.refresher(api) : null, hear: (is) => { if (woken && is !== loud) { loud = is; sc.hear(is) } says() },
    /** What whoever plays has set: how loud she is and how loud the room, 0 to 1, and whether a turn plays quicker. */
    tune: (is) => { sc.loud(is.ship, is.room); quick = is.quick; if (letters(is.text)) dispatchEvent(new Event('resize')) /* it is all laid out anew, as for another window */; sc.voice.paces(quick ? QUICK : 1) }, /** Something beside this page was pressed: it answers as every button here. */ pressed: () => { wakes(); sc.voice.pressed() }, /** Or no button was: that makes no sound of its own, but from now on she may be heard. */ wakes, /** Or it was only pointed at: a soft tick, once anything is heard at all. */ pointed: () => { if (woken) sc.voice.tick() } }
  if (options.host?.tuned) shell.tune(options.host.tuned())
  const api = { esc, glass, /** what will happen as things stand; the same with the order that is pointed at; whether one is; and whether the turn is being shown before it is ended: 'plays', then 'rested' */ get future() { return F }, get shown() { return peek?.F ?? F }, get peeked() { return !!peek?.F }, get stage() { return pre?.stage ?? null }, get moves() { return going && !sc.still }, balks: hit.balks, gives: hit.gives, get review() { return match() ? review : null }, felled: killed, ...shell, nameOf: (id) => plussed((brief(cards[id]) ? null : cards[id]?.short) ?? cards[id]?.name ?? id), draw, look: look3, begin, press, keys: () => (rules.over(S) ? [] : rules.legal(S).map((k) => k.key)), undo, skip, menu, open, get state() { return S }, get seen() { return V }, get sides() { return now }, get over() { return peek?.key ?? null }, get flank() { return focus === 'him' && !busy ? flank : null }, get held() { return drag?.uid ?? lifted }, /** Where the middle of what is carried is. */ get hangs() { return drag ? hung : null }, get near() { return busy ? null : over }, get focus() { return busy ? null : focus }, get lasts() { return lasts() }, get begins() { return giving() }, costs: cost, get busy() { return busy }, get fell() { return fell() }, get swings() { return swings }, get guided() { return !!guide }, /** whose armor stands there unasked, in a lesson */ get shields() { return guide?.shields ?? null }, /** what could have answered it, in a match that is looked back over (back.js) */ get could() { return guide?.could ?? null }, get loud() { return loud }, get voyage() { return trip }, embark, opening, dawn: () => options.dawn?.(api), get road() { return road }, choice, scene: sc, spots, under, whoAt, root, tag, fly, outline }
  /** Where a hand goes next for an order, for whoever plays this page from outside (reach.js). */
  api.hand = reach({ points: (id) => point(id), root, canvas, scene: sc, under, ways, ship, who: whoAt, takes: (x, y) => ((lifted || oneOf(x, y) ? null : behind(x, y)) ?? ship(whoAt(x, y)))?.id, get held() { return lifted }, get guided() { return !!guide }, get road() { return road }, get asks() { return !panel.hidden },
    get moves() { return fronts || sc.flying || !!lastly || !!closing || root.matches('.enters,.flies,.leads') || (road?.on && road.state.place !== 'fight' ? road.moves : busy || plays > 0 || !!gives || !sc.still || cardsOf.moves || (panel.hidden && !!rules.over(S))) } })
  const meter = /speed/.test(location.hash) ? speed(root, canvas, sc, api) : null
  /** The first page (title.js), for a shell that writes the name and the buttons over it. Nobody orders anything there, and nothing of the table is seen. shows(): it is drawn. */
  api.front = async (state, shows) => {
    fronts = true; root.classList.add('front'); const step = () => new Promise((go) => setTimeout(go)) // it is made in steps, and between two of them the page answers
    for (const great of ['me', rules.see(state).him.great]) { sc.shapes(great); await step() }
    begin(state); sc.lend((stage) => title(stage, { shows: () => { shows(); void sc.cards.ready().finally(() => { pictured = true; setTimeout(sc.ready, 500) }) } }))
  }
  /** From what stands here into what is set next, with the same ship. What she is seen from goes round her to where that has it; what else stood here goes out over the first pictures of it, and the page comes when the eye has come. Any press is the end of it.
   *  words(): puts there what is to be read. That does not wait for the eye: it is there half a second after the way has begun, or at a press, and Menu stays in the bar until then. heard: she goes there under her engines; not when she is lost. */
  api.passes = (words = null, heard = true) => {
    if (heard) sc.voice.sails(1.7, 'first')
    if (words) { const mine = lastly = () => { lastly = null; root.classList.remove('leads'); words() }; root.classList.add('leads'); setTimeout(() => { if (lastly === mine) mine() }, asked ? 0 : 500); asked = false } else root.classList.add('flies')
    const last = sc.flies(1.7, () => last.classList.add('leaves'), () => { if (words) return lastly?.(); root.classList.remove('flies'); for (const e of root.children) if (e.tagName !== 'CANVAS') e.animate([{ opacity: 0 }, {}], 350) })
    last.className = 'tb-last'; last.addEventListener('animationend', () => last.remove()); canvas.after(last)
  }
  /** Whoever waits in this fight comes before her (entrance.js), and nothing is written over him: his name stands in his bar when the board has come (the lead, 2026-12-23: "The coming of the body is enough"). The page and the hand come when the eye has come up to where the board has it. Any press is the end of it. last: he holds the end of an act, and takes longer. */
  api.enters = (last) => {
    const pace = sc.meets(last, () => { root.classList.remove('flies'); for (const q of root.children) if (q.tagName !== 'CANVAS' && !q.contains(hand)) q.animate([{ opacity: 0 }, {}], 350); dress(); draw() }); if (!pace) return false
    root.classList.add('flies'); sc.voice.enters(V.him.name || 'The captain', pace.seconds); return true
  }
  /** The picture that was there goes out over the one that is there now. */
  api.melts = (last) => { last.className = 'tb-last'; canvas.after(last); last.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease-out', fill: 'forwards' }).finished.finally(() => last.remove()) }
  /** The next position while somebody learns: what stood there goes out over it, and whoever sails against her flies in. (The list of 23 December, 9: "One foe goes, the next flies in, 400 ms.") */
  api.follows = (state, by) => {
    const last = sc.shot(); begin(state, undefined, by); api.melts(last); sc.enters(0.4); tags.animate([{ opacity: 0 }, { opacity: 0, offset: 0.75 }, {}], 550); hand.animate([{ opacity: 0 }, {}], 300)
  }
  /** From the first page into the run its holder has now. lessons: they come before it. */
  api.goes = (lessons = null) => { fronts = false; root.classList.remove('front'); api.passes(); const made = road ??= makeRoad(api, rules, words); if (lessons) lessons(api, true); else made.back() }
  /** The last page of a run. after: 'won' or 'lost'; stage: what is behind it (after.js), told by `leaves` that somebody else has the stage; opens(): it can be read. */
  let stood = null
  api.ends = (html, { after, stage, opens }) => {
    const words = () => { root.classList.add('last'); open(html, 'ends'); opens(); goesUp() }; if (stood && !stood.gone) return words()
    if (sc.flying) words(); else api.passes(words, after !== 'lost')
    stood = sc.lend((has) => stage(has, () => root.classList.remove('last')), { dead: after === 'lost' })
  }
  if (!options.front) { begin(options.state); if (rules.ROAD && !options.state) { road = makeRoad(api, rules, words); road.open() } if (rules.over(S) && !road?.on && panel.hidden) result() } requestAnimationFrame(tick)
  const pic = ([id, w]) => w.pic ?? id, fine = Math.min(2, Math.max(1.5, devicePixelRatio)); let shown = false, pictured = !options.front // pictured: the shaders of the cards are there
  api.faces = faces({ draw: (id, later) => sc.cards.draw(id, Math.round(232 * fine), Math.round(145 * fine), later), says: (id, url) => `[data-pic="${id}"]{--pic:${url};--there:1}`, all: [...Object.entries(cards), ...Object.entries(words.parts ?? {})].map(pic), first: () => [...[...root.querySelectorAll(':is(.cards,.tip) [data-pic]')].map((e) => e.dataset.pic), ...(road?.pics() ?? deals())], may: () => S && shown && pictured && !busy && !plays && sc.still }); 
  // Whoever is hit or comes, beside a number: small and from above (icons.js, small)
  const plan = (key, later) => { const [whose, id, large] = key.split(':'), name = cards[id]?.pic ?? id, hull = hullOf(kinds[name]?.piece ?? name, whose === 'his' ? 'them' : 'you'), [w, h] = [40, 25].map((n) => Math.round(n * fine * (large ? (phone ? 1.7 : 3.8) : 1))); return hull ? sc.cards.small(hull, whose === 'his', w, h, later) : sc.cards.draw(name, w, h, later) }
  api.smalls = faces({ draw: plan, says: (key, url) => `[data-small="${key}"]{--small:${url}}`, all: [...new Set([...Object.keys(kinds).filter((k) => k !== 'her').map((k) => `his:${k}`), ...Object.keys(cards).flatMap((id) => [`his:${id}`, `her:${id}`]), ...new Set(Object.values(rules.FOES_OF ?? {}).flat().map(([, k]) => `his:${k}:large`)), ...Object.keys(words.parts ?? {}).map((id) => `his:${id}`)])], first: () => [...[...root.querySelectorAll('[data-small]')].map((e) => e.dataset.small), ...(V?.foes ?? []).map((q) => `his:${q.kind}`)], may: () => S && shown && pictured && !busy && !plays && sc.still }); api.smalls.now([...root.querySelectorAll('.road .tip [data-small]')].map((e) => e.dataset.small)) // a run that is opened on its map has drawn it before this
  // The things that stand on her lifts, in the same way: a picture of the thing alone. Those of the hand are there before it is dealt
  const forms = new Map(Object.entries(cards).map(([id, w]) => [pic([id, w]), formed(id)]))
  api.things = faces({ draw: (id, later) => { const f = FORMS[forms.get(id)]; return f && sc.cards.stand(id, ...f.size.map((n) => Math.round(n * fine)), f.how, later) }, says: (id, url) => `[data-thing="${id}"]{--thing:${url}}`, all: [...forms.keys()], first: deals, may: () => S && shown && pictured && !busy && !plays && sc.still }); if (S && road?.state?.place !== 'stop') api.things.now(faced())
  /** A card's or a part's picture, `card/<id>`, or a small foe from above, `enemy/<kind>`: its address, or null. */
  api.pic = (key) => { const [what, id] = key.split('/'), w = cards[id] ?? words.parts?.[id]; return what === 'enemy' ? (kinds[id] ? api.smalls.of(`his:${id}:large`) : null) : w ? api.faces.of(pic([id, w])) : null }
  return api
}
