// The pages of a run (../../run/road.mjs) round the fights of this table: the map, the stops, and the way from one to the next. table.js has one hook for it, `makeRoad`, and plays the fights.
// The sheet lies over the whole table while she is not fighting. Above is the map, from the left to the end of the act on the right: space, the ways through it, the captains and she herself are chart.js, on the board's own stage, and the marks lie over it here.
// Below, where the cards of a fight lie, is what this stop has, and where End turn stands is the one button that goes on.
// Every number and every price is read from the rules. The page says names, rules, costs and what one gets, and nothing else (own.md: no line whose only work is to sound). What everything is called is in names.md, and nothing is at sea; the code still says chart, yard, quiet, watch and sail. Saved at every step, in the browser.
// table.host: who holds the run when this page stands in the shell (../../../client/play.tsx). Then it is asked for every step and no run is written down here.
import { road } from '../../run/road.mjs'
import { ACTS, CAPTAIN, END, FIGHT, QUIET, REGULAR, SIGNALS, TAKEN, told, TURNED, WRECK, YARD } from '../../run/table.mjs'
import { INK, tokens } from '../pieces/palette.js'
import { after, lays } from './after.js'
import { brief, cardFace, counted } from './card.js'
import { hung, plate, plates, said, stand } from './hangs.js'
import { cards, page } from './list.js'
import { WELD } from './weld.js'
import { SWINGS } from './alongside.js'
import { TAKES } from './there.js'
import { chart as space, OPENS as STANDS, RISES } from './chart.js'
import { mark } from './marks.js'
import { take } from './take.js'
import { notches, ship as cutOpen } from './frame.js'
import CSS from './road.css?inline'

/** What a finger hits is larger than what one sees, where there is no room for more: 44 high. (The lead, 2026-12-23.) */
const HIT = '<i class="hit"></i>', esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`, times = (list, one) => list.filter((q) => q === one).length
const RARE = { plain: '', seldom: 'uncommon', old: 'rare' }, STOPS = { fight: 'Fight', captain: 'Captain', signal: 'Signal', wreck: 'Wreck', quiet: 'Cover', yard: 'Foundry' }
const HOLD = 500, SAILS = 1.5, COMES = 0.6, INTO = 2, MEETS = 1.8, OUT = 1.2, OPENS = 1.7, calm = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches // milliseconds a finger is held on a card before it says all it has; seconds she takes to the next stop, how long one sees which it is, into a fight, where the eye comes down on her, and to somebody who comes before her then (entrance.js); seconds the eye draws back from her after one, and when an act begins

/** table: what mountTable gives. toy, words: the toy's. begin(fight): the table plays it. */
export function makeRoad(table, toy, words) {
  const { host } = table
  const R = road(toy), T = toy.ROAD, KEY = `broadside.run.${words.title ?? ''}`, { root } = table, phone = root.classList.contains('phone')
  document.head.append(Object.assign(document.createElement('style'), { textContent: tokens().replace(':root', ':is(.road,.ends,.spreads)') + CSS }))
  const hit = phone ? HIT : '', sheet = document.createElement('div'); sheet.className = 'road'; sheet.hidden = true; root.append(sheet)
  let s = null, on = false, begins = false, shut = false /* a saved run could not be opened */, over = null /* what the pointer is on: 'at.lane' */, view = null /* a page over the chart: 'deck' */, sailing = null, draws = false /* the act begins: the eye has still to draw back from her */, fought = false /* a fight is still on the stage, and the map comes out of it */, side = 'stop' /* on a phone: the stop, or the chart */

  // ------------------------------------------------ kept in the browser
  const keep = () => { if (!host) try { localStorage.setItem(KEY, JSON.stringify({ s, on })) } catch {} }
  const held = () => { s = host.run(); on = true; draws = s.at === 0 && !Object.keys(s.want).length }; if (host) held()
  else try { const was = JSON.parse(localStorage.getItem(KEY)); if (was?.s) { s = R.migrate(was.s); shut = !s; on = !!s && !!was.on && !s.end } } catch {}

  /** What each captain has cost her when they met last, in any run on this machine: { id: { cost, beaten } }. */
  const MET = `${KEY}.met`; let costs = null
  const met = () => { if (!costs) try { costs = JSON.parse(localStorage.getItem(MET)) ?? {} } catch { costs = {} } return { ...costs, ...Object.fromEntries((s?.log ?? []).filter((q) => q.id && q.kind !== 'fight').map((q) => [q.id, { cost: Math.max(0, q.before - q.left), beaten: !q.left }])) } }
  const meets = () => { costs = met(); try { localStorage.setItem(MET, JSON.stringify(costs)) } catch {} }

  // ------------------------------------------------ words
  const card = (id) => words.cards?.[id] ?? { name: id, text: '' }, part = (id) => words.parts?.[id] ?? words.cards?.[id] ?? { name: id, text: '' }, fight = (id) => { const l = R.lineup(id); return { name: l.name, about: (s?.hard === 'hard' && l.hard || l).about ?? '' } }
  const plainOf = Object.fromEntries(Object.entries(R.REFITTED).map(([a, b]) => [b, a])), rarity = (id) => RARE[T.cards[plainOf[id] ?? id]?.[1]] ?? ''
  const trade = (i) => `<b class="t${i}">${esc(T.trades[i])}</b>`, actOf = (n) => `Act ${n + 1}, ${ACTS[n].name}`
  const text = (id) => esc(card(id).text)
  const line = (id) => esc(brief(card(id)))
  const face = (id, more = '') => cardFace(id, card(id), { foot: `${esc(card(id).goes ?? '')}${more}` })
  const partFace = (id, more = 'On her hull') => cardFace(id, { tone: 'var(--bay)', ...part(id) }, { cls: ' part', foot: more })
  /** A captain as he is in this run: the last one has what she left lying, and more of it with every stop. */
  const who = (id) => R.captain(id, s.left)
  /** Whoever holds the end of the act she is in. */
  const endName = (q) => who(q.chart.end).name
  const nameOf = (q) => ({ fight: () => `the fight, ${T.trades[q.trade]}`, captain: () => who(q.id).name, signal: () => 'the signal', wreck: () => 'the wreck', quiet: () => 'cover', yard: () => 'the foundry' })[q.kind]().replaceAll(' ', '\u00a0').replace('\u00a0', ' ')

  /** What a stop gives, and how. First who is there, then one column for each thing. */
  function gives(q) {
    const row = (how, what, cls = '') => `<p${cls && ` class="${cls}"`}><i>${how}</i>${what}</p>`, is = (name, more = '', who = '') => `<div><h3>${name}${more ? ` <span>${more}</span>` : ''}</h3>${who ? `<p class="who">${who}</p>` : ''}</div>`, says = (id) => esc(fight(id).about)
    const pay = ({ steel, mended }) => ((n) => row('Out of the wrecks', `${steel} steel${n ? `, and ${n} hull mended` : ''}`))(s.hard === 'hard' ? mended : REGULAR.mended)
    /** What the last meeting with him has cost, in whichever run on this machine it was. (The lead, 2026-12-23.) */
    const last = (id) => { const q = met()[id]; return q ? row('Last time', q.beaten ? 'She was beaten' : q.cost ? `${q.cost} hull` : 'nothing') : '' }
    /** A card of his, and besides that his part or his yard crew; at an end his part or one of two more. */
    const leaves = (p, crew, holds) => { const hands = `His yard crew mends ${crew} hull`, more = holds > 1; return `${row('One of three, or none', 'Cards of his, uncommon, rare or refitted')}${p ? row('And', `<b>${esc(part(p).name)}</b>. ${esc(part(p).text)}`, 'off') : ''}${more ? row(p ? 'Or' : 'And', `One of ${p ? holds - 1 : holds} parts you do not have, unseen`) : ''}${crew ? row(p ? 'Or' : 'And', hands) : ''}` }
    /** A captain before he is met: what he does, his ship, his parts, his deck, what he has cost her when they met last, and what he leaves. What he will cost is not said: that was what a player of ours loses, and whoever plays loses more. (The lead, 2026-12-23: "it must not be said as if it were theirs".) */
    const him = (id, how, { steel, crew, parts: holds }) => { const c = who(id); return `${is(esc(c.name), how)}<p class="ship"><em>${esc(c.does ?? c.about)}</em><b>${c.hull}</b> hull${c.parts.map((p) => `<span>${esc(part(p).name)}</span>`).join('')}</p>${decked(c.deck, c.carries ? 'What she left' : '' /* the lead's words, 2026-12-23: these and no more */)}${last(id)}${steel ? row('Out of the wrecks', `${steel} steel`) + leaves(R.partOf(s, id), s.hard === 'hard' || !crew ? crew : REGULAR.crew, holds) : ''}` }
    if (q.kind === 'fight') return `${is('Short fight', trade(q.trade), says(q.id))}${row('One of three, or none', `Cards, all ${trade(q.trade)}`)}${pay(FIGHT)}`
    if (q.kind === 'captain') return him(q.id, 'Captain', CAPTAIN)
    if (q.kind === 'signal') return `${is(esc(SIGNALS[q.signal].name))}${Object.values(SIGNALS[q.signal].choices).map((c) => { const t = told(c, T.trades, (id) => card(id).name); return row(esc(c[0]), `${Object.keys(c[1]).length ? `${esc(t.costs)}. ` : ''}${esc(t.gives)}.`) }).join('')}`
    if (q.kind === 'wreck') { const { part: p, card: c, steel } = R.lies(s, q), [first, ...further] = WRECK.looks; return `${is('Wreck')}${steel ? row('In it', `${steel} steel`) : row('In it', p ? `<b>${esc(part(p).name)}</b>. ${esc(part(p).text)}` : `<b>${esc(card(c).name)}</b>${plainOf[c] ? ', refitted' : ''}. ${text(c)}`, 'off') + row('To get at it', `${first} hull, or leave it there`)}${row('Further in', `A second thing for ${further[0]} hull, a third for ${further[1]}, unseen`)}` }
    if (q.kind === 'quiet') return `${is('Cover')}${row(`${many(QUIET.watches, 'hour')}, one for each`, `Mend ${QUIET.mend.hull} hull. Refit a card. Clear a Jammed card. Break up a ship of yours: ${QUIET.strip.hull} hull, and the card is out of the deck.`)}`
    if (q.kind === 'yard') { const more = s.parts.some((p) => T.dearer?.includes(p)) ? YARD.dearer : 0; return `${is('Foundry')}${row('Parts', `Up to three, ${YARD.price.small + more} or ${YARD.price.great + more} steel each`)}${row('Cards', `One of each kind, refitted, ${YARD.cards.price.plain + more} to ${YARD.cards.price.old + more} steel`)}${row('Plates', `${YARD.plates.hull} hull for ${YARD.plates.price + more} steel, as often as you like`)}${row('Struck off', `One card out of the deck, ${YARD.strike + YARD.more * s.struck + more} steel`)}${row('Built again', `A ship that is lost for good, ${YARD.rebuild + more} steel`)}` }
    return s.act + 1 < ACTS.length ? him(q.id, 'Holds the way out', END) + row('Then', `She is whole again, and ${ACTS[s.act + 1].name} lies open`) : him(q.id, 'Holds the way out', {}) + row('Then', 'The run is won')
  }

  /** A deck as a list one can count: the greatest names first come as they stand in it. */
  const decked = (ids, head = '') => `<p class="decked">${head && `<em>${head}</em>`}${[...new Set(ids)].map((id) => `<span style="--tone:${card(id).tone ?? '#7f8ea8'}"><b>${times(ids, id)}</b>${esc(card(id).name)}${plainOf[id] ? '<small>refitted</small>' : ''}</span>`).join('')}</p>`

  const drawn = new Set(table.scene.cards?.ids?.() ?? []) // the pictures there are. Without one a part stands on the map by its name in the captain's tip alone
  const picOf = (q) => { const lies = q.kind === 'wreck' ? R.lies(s, q) : {}, p = q.kind === 'captain' ? R.partOf(s, q.id) : lies.part, pic = p ? part(p).pic ?? p : lies.card && (card(lies.card).pic ?? lies.card); return drawn.has(pic) ? pic : null }
  // ------------------------------------------------ the chart
  /** Where each captain was struck when he broke up, by his stop: so he lies there, also when the page is opened again. The rules do not know it, so it is kept beside the run and not in it, on this machine and of the last run only. (The lead, 2026-12-23: "the wreck on the map broken as it broke in the fight".) */
  const STRUCK = `${KEY}.struck`; let struck = {}; try { struck = JSON.parse(localStorage.getItem(STRUCK)) ?? {} } catch {}
  const lain = ({ act, at }, end) => { const run = `${s.seed}.`; struck = { ...Object.fromEntries(Object.entries(struck).filter(([k]) => k.startsWith(run))), [`${run}${act}.${at}`]: end }; try { localStorage.setItem(STRUCK, JSON.stringify(struck)) } catch {} }
  let W = null, of = null // the space of the map, while it has the stage, and whose it is
  const rows = () => R.rows(s), abreast = () => s.chart.rows[0].length, lanes = () => [...Array(abreast()).keys()]
  /** The part of the page the chart has: left, top, right, bottom. */
  const room = () => (phone ? [4, 47, innerWidth - 4, innerHeight - 124] : [10, 98, innerWidth - 10, innerHeight - 24 - 300 * fit()])
  /** How large the lower page is: a window smaller than it was made for shows all of it smaller, and leaves the map the room. */
  const fit = () => (phone ? 1 : Math.min(1, Math.max(0.7, Math.min(innerWidth / 1728, innerHeight / 880))))
  /** The map has the stage. True when it has just come there. */
  function floats() { const own = `${s.seed}.${s.act}`; if (W && !W.gone && of === own) return false; of = own; table.scene.voice.world(s.act); table.scene.lend((stage) => (W = space(stage, { rows: rows(), abreast: abreast(), act: s.act, calm, phone, shows: () => sheet.classList.remove('unseen') }))); W.fit(room()); return true }
  /** The picture that was there melts into the one that is there now. */
  function melts(shot, seconds = 0.4) { shot.style.pointerEvents = 'none'; root.querySelector('canvas').after(shot); shot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: seconds * 1000, easing: 'ease-in-out', fill: 'forwards' }).finished.finally(() => shot.remove()) }
  /** How the fight that waits will show her, and him from her: there the eye comes down to (chart.js, sails). Where on the page a fight has her is not known before it stands, and the eye makes that up when it is there. */
  const waits = (fight, last) => { const v = toy.see(fight); return { ...(phone ? { x: innerWidth * 0.46, y: innerHeight * 0.28, far: 2000 } : { x: innerWidth * 0.46, y: innerHeight * 0.27, far: 2100 }), ...table.scene.lies(v.me, v.him), ...(v.him && table.scene.first(v.me, v.him, last)) } }
  /** The eye is as close to her as a fight has it. The fight begins, and the eye goes the last of the way there. */
  function into() { const from = W.near, shot = table.scene.shot(), q = R.stopAt(s), last = q.kind !== 'captain'; enter(); const comes = table.seen.him && table.enters(last); melts(shot, comes ? 0.15 : 0.4); if (!comes) table.scene.arrive(from, 0.9) }
  const laneOf = (at) => (at < 1 || at > rows() ? null : s.way[at - 1])
  /** Where a stop stands on the page, in pixels. */
  const spot = (at, lane = null) => W.px(at, at < 1 || at > rows() ? null : lane).map(Math.round)
  /** The lanes from a stop to the row after it. */
  const next = (at, l) => (at === 0 ? lanes() : at >= rows() ? [] : lanes().filter((n) => n === l || (n === l + 1 && s.chart.cross[at - 1][l] === 1) || (n === l - 1 && s.chart.cross[at - 1][l - 1] === -1)))
  /** Every stop she can still come to from these: 'at.lane'. */
  function reach(from) { const out = new Set(), go = (at, l) => { const k = `${at}.${l}`; if (out.has(k)) return; out.add(k); if (at < rows()) for (const n of next(at, l)) go(at + 1, n) }; for (const [at, l] of from) go(at, l); return out }
  /** The way between two stops on the page. It ends at the ring around a captain, who is longer than any other stop. */
  function way(a, b) {
    const own = ([at, l]) => at > rows() || (at > s.at && s.chart.rows[at - 1][l].kind === 'captain'), wide = W.him * 0.58 + 3, high = phone ? 28 : 42
    const outside = (stop) => { if (!own(stop)) return () => true; const [x, y] = W.px(...stop), w = stop[0] > rows() ? wide * 1.4 : wide; return ([a, b]) => ((a - x) / w) ** 2 + ((b - y) / high) ** 2 > 1 }
    return W.way(a, b, a[0] === s.at).filter(outside(a)).filter(outside(b)).map((p) => p.map((q) => q.toFixed(1)).join(' ')).join('L')
  }
  function chart(v) {
    const { course: c } = v, n = rows(), here = [s.at, laneOf(s.at)], line = (a, b, cls) => { const d = way(a, b); return `<path class="case" d="M${d}"/><path class="${cls}" d="M${d}"/>` }, wake = (a, b) => `<path class="wake" d="M${way(a, b)}"/>`
    const to = c.next === null ? null : [s.at + 1, c.next], then = c.after === null || !to ? null : [s.at + 2, c.after]
    const can = reach(then ? [then] : to ? (s.at + 1 >= n ? [to] : c.afters.map((l) => [s.at + 2, l])) : c.nexts.map((l) => [s.at + 1, l]))
    let lines = ''; const courses = []
    for (let at = 0; at <= n; at++) for (const l of at ? lanes() : [null]) for (const m of at === n ? [null] : next(at, l)) courses.push({ from: [at, l], to: [at + 1, m], plain: (at > s.at ? can.has(`${at}.${l}`) : at === s.at && l === here[1]) && (at === n || can.has(`${at + 1}.${m}`) || at === s.at) ? 1 : 0.12 })
    if (to) lines += wake(here, to) + (then ? wake(to, then) : '') + line(here, to, `way under${c.back ? ' back' : ''}`); else if (s.at < n) for (const l of c.nexts) lines += line(here, [s.at + 1, l], 'way may')
    if (s.at === n && s.place === 'stop') lines += line(here, [n + 1, null], 'way under')
    if (to && s.at + 1 < n) for (const l of c.afters) lines += line(to, [s.at + 2, l], `way ${then?.[1] === l ? 'then' : 'may'}`)
    const stops = []
    s.chart.rows.forEach((row, r) => row.forEach((q, l) => {
      const at = r + 1, k = `${at}.${l}`, isNext = at === s.at + 1, isAfter = at === s.at + 2 && c.afters.includes(l) && c.next !== null, may = s.place === 'stop' && ((isNext && c.nexts.includes(l)) || isAfter), mine = to && isNext && c.next === l, dear = may && isNext && s.ordered !== null && l !== s.ordered, chosen = then && at === s.at + 2 && c.after === l
      const cls = [q.kind, (may || mine || chosen) && 'named' /* a name stands only where she can be sent, and under the pointer (tip): the others say by their picture what they are. (The lead, 2026-12-23.) */, at === s.at && s.way[r] === l && 'here', at < s.at && s.way[r] === l && 'been', at <= s.at && s.way[r] !== l && 'past', mine && 'next', chosen && 'after', may && !mine && !chosen && (dear ? 'alter' : 'may'), at > s.at && !can.has(k) && !mine && !(isNext && !to) && !isAfter && !may && 'far'].filter(Boolean).join(' '), [x, y] = spot(at, l)
      const him = q.kind === 'captain' && who(q.id), sunk = q.kind === 'wreck' && at > s.at && R.lies(s, q), carries = q.kind === 'fight' ? T.trades[q.trade] : sunk ? (sunk.steel ? `${sunk.steel} steel` : `${sunk.part ? part(sunk.part).name : card(sunk.card).name}, ${WRECK.looks[0]} hull`) /* what it costs to get at it (the lead, letter 22: "a wreck on the map costs hull") */ : him ? `${him.hull} hull` : '', key = `${isNext ? 'next' : 'after'}:${l}`
      stops.push(`<button class="stop ${cls}" data-stop="${k}"${mine || (may && !dear && isNext) ? ' data-n="1"' : chosen || isAfter ? ' data-n="2"' : ''}${may && R.legal(s).some((q) => q.key === key) ? ` data-road="${key}"` : ''} style="left:${x}px;top:${y}px">${mark({ ...q, pic: at > s.at && picOf(q) })}<span>${him ? `${esc(him.name)}${phone ? ` <i>${him.hull}</i>` : ''}` : `${STOPS[q.kind]}${phone && sunk && !sunk.steel ? ` <i>\u2212${WRECK.looks[0]}</i>` : ''}`}</span>${carries ? `<em class="${q.kind === 'fight' ? `t${q.trade}` : ''}">${esc(carries)}</em>` : ''}${dear && !mine ? `<em class="dear"><i>Instead: </i>${TURNED.hull} hull</em>` : ''}${hit}</button>`)
    }))
    const [x, y] = spot(n + 1); stops.push(`<button class="stop end" data-stop="${n + 1}.0" style="left:${x}px;top:${y}px">${mark({ kind: 'end', act: s.act })}<span>${esc(who(s.chart.end).name)}${phone ? ` <i>${who(s.chart.end).hull}</i>` : ''}</span><em>${who(s.chart.end).hull} hull</em>${hit}</button>`)
    const lies = (act, at) => s.log.some((q) => q.act === act && q.at === at && q.broke) && (struck[`${s.seed}.${act}.${at}`] ??= { x: [55, -70, -10][(act + at) % 3], z: at % 2 ? 30 : -30 }) // whom she has broken lies at his stop, and at the beginning of an act he who held the end of the last one
    const old = s.act && lies(s.act - 1, R.rows({ ...s, act: s.act - 1 }) + 1)
    W.paint(courses, [[-8, null], ...Array.from({ length: s.at + 1 }, (_, at) => [at, laneOf(at)])], [...s.chart.rows.flatMap((row, r) => row.map((q, l) => q.kind === 'captain' && (!(r + 1 === s.at && s.way[r] === l) || lies(s.act, r + 1)) && { at: r + 1, lane: l, ship: who(q.id).great, end: s.way[r] === l && lies(s.act, r + 1) || undefined, plain: r + 1 > s.at ? (can.has(`${r + 1}.${l}`) || (r === s.at && c.nexts.includes(l)) ? 1 : 0.4) : s.way[r] === l ? 0.5 : 0.22 })).filter(Boolean), ...(old ? [{ at: 0, lane: null, ship: who(s.log.findLast((q) => q.act === s.act - 1 && q.kind === 'end').id).great, end: old, plain: 0.5 }] : []), { at: n + 1, lane: null, ship: who(s.chart.end).great, plain: 1, last: 1 }]); W.lies(...here)
    return `<div class="chart" style="--him:${Math.round(W.him)}px"><svg>${lines}</svg>${stops.join('')}<div class="tip" hidden></div></div>`
  }

  // ------------------------------------------------ what she is, along the top
  /** Her hull cut open, as it lies over the fights: a room for each mark. */
  const hull = (is, wide = innerWidth < 1300 ? 'narrow' : '') => cutOpen(table.scene.solid('me'), s.of, { size: phone ? 'phone' : wide, is })
  function head(v) {
    const t = v.then, more = (a, b) => (a === b ? '' : `<em class="${b > a ? 'up' : 'down'}">${b}</em>`), jammed = times(t.deck, 'jammed')
    return `<header class="rd-top"><button data-do="menu">Menu${hit}</button><div class="homes" title="Her hull">${hull((i) => (i < Math.min(s.hull, t.hull) ? 'on' : i < s.hull ? 'on dims' : i < t.hull ? 'heals' : ''))}<p><b>${s.hull}${more(s.hull, t.hull)}</b> <small>of ${s.of}${phone ? '' : ' hull'}</small></p></div><div class="coin"><u></u><b>${s.steel}${more(s.steel, t.steel)}</b><small>steel</small></div><button data-road="view:deck" class="${view === 'deck' ? 'on' : ''}"><b>${s.deck.length}${more(s.deck.length, t.deck.length)}</b> cards${jammed ? `<small data-shows="card:jammed">${jammed} Jammed</small>` : ''}${hit}</button><div class="act">${notches(s.at, rows())}<p>${phone ? `Act ${s.act + 1}` : esc(actOf(s.act))}${s.at ? `, <em>stop ${s.at}${phone ? '' : ` of ${rows()}`}</em>` : ''}</p></div>${phone || near() ? `<nav>${[['stop', near() ? lies() : 'This stop'], ['chart', 'The map']].map(([k, t]) => `<button data-road="side:${k}" class="${side === k ? 'on' : ''}">${t}${hit}</button>`).join('')}</nav>` : ''}</header>`
  }

  /** Her hull from above, and what sits at each of her six bays: her bow to the right as on the map, on a phone up. A part that is taken here hangs there until Go, and a press on another bay hangs it there; with all six full he says which one it comes for, and then both can be read, what comes and what goes. (The lead, 2026-12-23: "the six places drawn on her hull in the offer, full ones with their part".) */
  function berths({ seats: { come, places, sits, open } }) {
    return `<div class="berths${open ? ' asks' : ''}"><span class="hers"></span>${s.sits.map((was, b) => { const id = sits[b], isNew = places.includes(b); return `<button data-bay="${b}" ${come.length ? `data-road="place:${b}"` : 'aria-disabled="true"'} class="${[id ? 'full' : '', isNew && 'new', open && !isNew && 'may'].filter(Boolean).join(' ')}" data-shows="${id ? `part:${esc(id)}` : 'free'}" aria-label="${esc(`${T.bays?.[b] ?? ''}: ${id ? part(id).name : 'free'}`)}">${id ? `<b>${esc(part(id).name)}</b>` : ''}${isNew && was ? `<s>${esc(part(was).name)}</s>` : ''}</button>` }).join('')}${sits.some(Boolean) || come.length ? '' : '<small>Places for parts</small>' /* the lead's words, 2026-12-23: until the first part sits there */}</div>`
  }

  const hulls = new Map() // her pictures, by what sits on her
  /** She herself on her page, with what sits at her bays, and every bay's name and press where the bay lies. */
  function herself(sits) {
    const has = sits.flatMap((id, bay) => (id ? [{ id, bay }] : [])); W?.wears(has, s.hull, s.of)
    const box = sheet.querySelector('.berths .hers'), w = box?.clientWidth, h = box?.clientHeight; if (!w) return
    const key = [w, h, ...sits].join(), k = (box.currentCSSZoom ?? 1) * devicePixelRatio; const cv = hulls.get(key) ?? table.scene.cards.above(has, Math.round(w * k), Math.round(h * k), phone); if (hulls.size > 40) hulls.clear(); if (!cv.none) hulls.set(key, cv)
    box.replaceChildren(cv); for (const e of box.parentElement.querySelectorAll('[data-bay]')) { const [x, y] = cv.bays[e.dataset.bay]; e.style.left = `${box.offsetLeft + x * w}px`; e.style.top = `${box.offsetTop + y * h}px` }
  }

  // ------------------------------------------------ what lies at this stop
  const pick = (key, html, is, cls = '') => `<button class="pick${is ? ' on' : ''} ${cls}" data-road="${esc(key)}"${R.legal(s).some((k) => k.key === key) ? '' : ' disabled'}>${html}</button>`
  const none = (title, line = '') => `<div class="card none"><header>${title}</header><p>${line}</p></div>`
  /** What the fight has left of her, and what it has brought. */
  const won = ({ left, steel, mended, jammed, lost, away, his }, title) => `<div class="won"><h2>${esc(title)}</h2>${hull((i) => (i < left ? 'on' : i < left + mended ? 'heals' : ''), 'column')}<p>${left} of ${s.of} hull left${mended ? `, ${mended} mended` : ''}.</p>${his?.[0] ? `<p>He ${away ? 'has' : 'gave up with'} ${his[0]} of ${his[1]} hull${away ? ' left' : ''}.</p>` : ''}<p><b>${steel} steel</b>${away ? ', nothing else' : ' cut out of the wrecks'}.</p>${jammed ? `<p class="bad">${many(jammed, 'Jammed card')} in your deck: she is down to half her hull.</p>` : ''}${lost.length ? `<p class="bad">Lost for good: ${lost.map((id) => esc(card(id).name)).join(', ')}. A foundry can build ${lost.length === 1 ? 'it' : 'them'} again.</p>` : ''}</div>`
  /** Under a card what kind it is, as the chart has shown it, and whether it is rare. */
  const ofTrade = (id) => { const [i] = T.cards[plainOf[id] ?? id] ?? []; return i === undefined ? '' : `<span class="of">${trade(i)}${rarity(id) ? `, <b class="rare ${rarity(id)}">${rarity(id)}</b>` : ''}</span>` }
  /** What takes nothing says what one keeps by it. (The lead, 2026-12-23: it "must be a real choice and never look like a page that forgot something".) */
  const thin = () => none('None', `Your deck stays at <b>${s.deck.length}</b> cards.`), neither = (title) => { const free = s.sits.filter((id) => !id).length; return none(title, free ? `<b>${free}</b> of her bays ${free === 1 ? 'stays' : 'stay'} free.` : 'All her parts stay.') }
  const offers = () => `<div class="picks">${s.here.offer.map((id, i) => pick(`card:${i}`, face(id) + ofTrade(id), s.want.card === i)).join('')}${pick('card:none', thin(), s.want.card === null)}</div>`
  const own = () => [...new Set(s.deck)]
  /** For a list (list.js): a card with how many of it there are, and one that a refit makes better. Those of one color lie together, and a refitted one beside what it was. */
  const entry = (id, more = {}) => ({ id, w: card(id), kind: kindOf(id), ...more }), better = (id, more = {}) => ({ id, was: { ...card(id), ...card(R.refitted(id)).was }, w: card(R.refitted(id)), kind: kindOf(id), ...more })
  const kinds = [INK.craft, INK.escort, INK.ordnance, INK.order], rank = (id) => { const at = kinds.indexOf(card(id).tone); return at < 0 ? 9 : at }, order = (ids) => { const plain = ids.map((id) => plainOf[id] ?? id); return ids.toSorted((a, b) => rank(a) - rank(b) || plain.indexOf(plainOf[a] ?? a) - plain.indexOf(plainOf[b] ?? b) || (a in plainOf) - (b in plainOf)) }
  /** The card that has just been refitted is cut and welded: from the first picture its page is whole, and what is seen ends at the next press, wherever it falls. */
  function welds() {
    const e = sheet.querySelector('.cards .now'); if (!e) return
    const { voice } = table.scene, hush = voice.welds(WELD), over = () => { clearTimeout(ends); removeEventListener('pointerdown', stops, true); removeEventListener('keydown', stops, true); e.classList.replace('now', 'done') }, stops = () => { over(); hush() }, ends = setTimeout(over, WELD.done * 1000 + 10)
    addEventListener('pointerdown', stops, true); addEventListener('keydown', stops, true)
  }
  let welding = null // the card that is being refitted as the page is drawn: one sees it done
  /** Things side by side under a line of their own, as many such lots beside each other as there are. */
  const lotsOf = (...all) => `<div class="lots">${all.filter(Boolean).map(([title, html, small]) => `<div><h3>${title}${small ? ` <small>${small}</small>` : ''}</h3><div class="picks">${html}</div></div>`).join('')}</div>`
  /** What lies about in the fights of the act that opens here, in the rules' own words. */
  const ground = () => { const t = R.act(s.act).ground; return t ? `<p>${esc(t)}</p>` : '' }
  const first = '<h3>One card for your deck, or none'
  /** What a choice at a signal costs, and what it gives. */
  const price = ({ text: does, costs, gives }) => { const { card: c, part: p } = s.here, t = told([does, costs, gives], T.trades), what = gives.card ? `<b>${esc(card(c).name)}</b>${plainOf[c] ? ', refitted' : ''}. ${line(c) || text(c)}` : gives.part ? `<b>${esc(part(p).name)}</b>. ${esc(brief(part(p)) || part(p).text)}` : null, led = (l) => esc(l).replace(/^(Costs|Gives|Takes) /, '<i>$1</i> '); return `<p class="costs${Object.keys(costs).length ? '' : ' free'}">${led(t.costs)}</p><p class="gives">${what ? `<i>Gives</i> ${what}` : led(t.gives)}</p>` }
  /** The cards of her deck, where what is chosen at a signal wants one of them named. */
  const which = () => {
    const gives = s.want.pick ? SIGNALS[s.here.signal].choices[s.want.pick][2] : {}
    if (gives.refit) return cards('refit', [{ all: order(R.see(s).refits).map((id) => better(id, { key: `refit:${id}`, n: times(s.deck, id), on: s.want.refit === id, now: s.want.refit === id && id === welding })) }], { takes: phone && ((q) => (q.on ? 'Refitted' : 'Refit')) })
    return gives.strike ? strikes(phone && ((q) => (q.on ? 'Struck off' : 'Strike off'))) : ''
  }
  /** Every card of her deck, and one of them goes. */
  const strikes = (takes) => cards('strike', [{ all: order(own()).map((id) => { const on = s.want.strike === id; return entry(id, { key: `strike:${id}`, may: R.legal(s).some((k) => k.key === `strike:${id}`), n: times(s.deck, id), on, tag: on && 'Struck off' }) }) }], { takes })
  /** Her hours at Cover: what each has gone to, and a press takes that back; the cards that can be refitted, where the second of two alike comes at the end, when the first is done; and what else an hour can be spent on. */
  function hours(v) {
    const does = s.want.does ?? [], t = v.then, { left } = v.watches, say = (d) => { const [w, id] = d.split(':'); return w === 'mend' ? `Mend ${QUIET.mend.hull} hull` : w === 'clear' ? 'Clear a Jammed card' : w === 'strip' ? `Break up ${card(id).name}` : `Refit ${card(id).name}` }
    const done = (id) => does.flatMap((d, i) => (d === `refit:${id}` ? [`not:${i}`] : [])), of = (id) => [...done(id).map((key) => ({ key, on: true, n: 1 })), ...(t.deck.includes(id) ? [{ key: `refit:${id}`, n: times(t.deck, id), may: left > 0 }] : [])].map((q, nth) => better(id, { ...q, nth, now: q.on && id === welding && nth === done(id).length - 1 })), refits = order(v.refits).map(of)
    return {
      bar: `<div class="watches">${does.map((d, i) => `<button data-road="not:${i}" class="done" title="Take it back">${esc(say(d))}</button>`).join('')}${'<span>1 hour</span>'.repeat(left)}</div>`,
      refits: [...v.refits.length ? refits.map(([q], i) => q ?? entry(order(v.refits)[i], { gone: true })) : [], ...refits.flatMap((q) => q.slice(1))], // each keeps its place while she is here (a fresh player, 2026-12-23: they moved up, and the next press fell on another one)
      ships: order(own().filter(R.isShip)).map((id) => { const n = times(t.deck, id), i = does.indexOf(`strip:${id}`); return entry(id, n ? { key: `strip:${id}`, n, may: left > 0 } : i < 0 ? { gone: true } : { key: `not:${i}`, on: true, tag: 'Broken up' }) }),
      whole: t.hull >= t.of, jams: s.deck.includes('jammed'),
    }
  }
  /** Each kind of stop: what is said of it, and what can be done there. What a fight has left to be taken hangs over the wreck, and what can be done at a signal stands at the place itself: along(). */
  const PAGES = {
    start: () => [`<h2>${esc(ACTS[s.act].name)}</h2><p>${rows()} stops, then ${esc(who(s.chart.end).name)}.</p>${ground()}`, `${first} <small>It is in your first hand.</small></h3>${offers()}`],
    gap: () => [`${won(s.here.won, `${ACTS[s.act - 1].name} lies behind her`)}<p><b>${esc(ACTS[s.act].name)}</b>: ${rows()} stops, then ${esc(who(s.chart.end).name)}.</p>${ground()}`, ''],
    fight: () => [won(s.here.won, beat()), ''],
    captain: () => [won(s.here.won, beat()), ''],
    signal: (v) => {
      return [`<h2>${esc(SIGNALS[s.here.signal].name)}</h2><div class="answers">${v.choices.map((a) => pick(`pick:${a.id}`, `<h3>${esc(a.text)}</h3>${price(a)}`, s.want.pick === a.id, 'answer')).join('')}</div>`, '']
    },
    wreck: () => { const [{ title, all }] = lots(); return ['<h2>Wreck</h2>', lotsOf([title, all.map((q) => (q.key ? pick(q.key, q.face, q.on, q.slim ? 'slim' : '') : `<div class="pick">${q.face}</div>`)).join('')])] },
    quiet: (v) => [`<h2>Cover</h2>${hours(v).bar}`, ''],
    yard: () => { const has = lots().flatMap((l) => l.all).filter((q) => q.on); return ['<h2>Foundry</h2>', has.length ? lotsOf(['Bought', has.map((q) => `<button class="pick on" data-road="side:stop">${q.face}</button>`).join('')]) : ''] },
  }

  /** The one button that goes on: it says what will happen. */
  function go(v) {
    const w = s.want, { course: c } = v, does = [], t = v.then
    if (w.further) return { key: 'look', big: 'Look further in', small: `costs ${v.further} hull, at once` }
    const { parts: [his, more] = [], crew } = s.here.one ?? {}, also = more ? 'a part' : [his && 'his part', crew && 'his crew'].filter(Boolean).join(' or '), left = phone && wrecked() && also && w.one === undefined // the second choice hangs further along the beam there (a stranger, 2026-12-23: "I can't tell whether it leads to the second choice or skips it")
    const ask = { card: `Take a card, or none${left ? `. Then ${also}` : ''}`, one: `${phone && wrecked() ? 'Now' : 'Take'} ${also}, or n${his && crew ? 'either' : 'one'}`, pick: 'Choose one', refit: 'Which card?', strike: 'Which card?', place: v.seats.open && `All six bays are full. What comes off for ${esc(part(v.seats.open).name)}?`, course: c.next === null ? 'Choose the first stop' : `Choose the stop after ${nameOf(s.chart.rows[s.at][c.next])}` /* the lead, 2026-12-23: "And after the wreck?" was not understood */ }[v.asks]
    const kinds = [...new Set([...s.deck, ...t.deck])], got = kinds.filter((id) => times(t.deck, id) > times(s.deck, id) && id !== 'jammed'), gone = kinds.filter((id) => times(t.deck, id) < times(s.deck, id)), jams = times(t.deck, 'jammed') - times(s.deck, 'jammed')
    for (const id of got) does.push(plainOf[id] && gone.includes(plainOf[id]) ? `refits ${card(id).name}` : t.wrecked.length < s.wrecked.length && s.wrecked.includes(id) ? `builds ${card(id).name}` : `takes ${card(id).name}`)
    for (const id of gone) if (!got.some((g) => plainOf[g] === id)) does.push(id === 'jammed' ? `clears ${many(-jams, 'Jammed card')}` : `${v.stop.kind === 'quiet' ? 'breaks up' : 'strikes off'} ${card(id).name}`)
    const bays = t.sits.flatMap((id, b) => (id && id !== s.sits[b] ? [b] : [])); if (bays.length > 1) does.push(`takes ${bays.length} parts`) /* each stands above, at its bay */; else for (const b of bays) does.push(`takes ${part(t.sits[b]).name}${s.sits[b] ? ` for ${part(s.sits[b]).name}` : ''}`)
    if (t.steel < s.steel) does.push(`pays ${s.steel - t.steel} steel`)
    if (t.hull < s.hull) does.push(`costs ${s.hull - t.hull} hull`)
    if (t.hull > s.hull) does.push(`mends ${t.hull - s.hull} hull`)
    if (jams > 0) does.push(`${jams} Jammed`)
    if (v.stop.kind === 'yard' && !does.length) does.push('buys nothing')
    if (delves() && waiting().length) does.push(`leaves ${stays()}`)
    if (v.watches?.left) does.push(`${many(v.watches.left, 'hour')} unspent`)
    return { key: ask ? null : 'sail', big: 'Go', small: ask ?? `${does.length ? `${esc(does.join(', ').replace(/^./, (c) => c.toUpperCase()))}<i>then ` : ''}to ${s.at >= rows() ? esc(endName(s)) : c.next === null ? '' : nameOf(s.chart.rows[s.at][c.next])}${does.length ? '</i>' : ''}` } // two lines, first what she takes, then where she goes (the lead, 2026-12-23, after a fresh player on a phone: "to the fight, Escorts takes Slow Torpedo")
  }

  // ------------------------------------------------ the sheet
  /** All she has, or a captain: the parts first. */
  const listed = ({ parts, deck, wrecked: gone = [] }, his = false) => { const whose = his ? 'his' : 'her', all = { all: order([...new Set(deck)]).map((id) => entry(id, { n: times(deck, id) })) }; return parts.length || gone.length ? [...(parts.length ? [{ title: `On ${whose} hull`, all: parts.map((id) => ({ id, w: { tone: 'var(--bay)', ...part(id) } })) }] : []), { title: `In ${whose} deck`, ...all }, ...(gone.length ? [{ title: 'Lost for good', note: `A foundry can build ${gone.length > 1 ? 'them' : 'it'} again`, all: counted(gone).map(([id, n]) => entry(id, { n })) }] : [])] : [all] }
  /** Her deck, or a captain's: every card with its words. */
  const deck = (v) => { const c = view.startsWith('him.') && who(view.slice(4)); return `<div class="over spreads">${c ? page(`${esc(c.name)}: ${c.hull} hull, ${many(c.deck.length, 'card')}`, 'data-road="view:"', view, listed({ parts: c.parts, deck: c.deck }, true)) : page(`Your deck: ${many(v.then.deck.length, 'card')}`, 'data-road="view:"', 'deck', listed(v.then))}</div>` }
  /** The road lets go of the page, and what it had begun there is over with it: its end moves the eye and goes on with the run, and by then a lesson or a fight has both. */
  const hide = () => { W?.stops(); swings = dips = false; sailing = null; sheet.hidden = true; root.classList.remove('on-road') }
  function draw() {
    if (!on || s.place === 'fight') return hide()
    const last = fought && { near: table.scene.seen(), shot: table.scene.shot() }, q = s.log.at(-1); if (fought === 'lesson') last.near.him = null; if (last && last.near.him) lain(q, last.near.him.end)
    const comes = floats(), v = R.see(s), { course: c } = v; table.scene.voice.plays(v.stop.kind === 'yard' ? 'yard' : 'map')
    // That she swings one stop late no sentence says: the two next stops lie in her wake ahead with 1 and 2 on them, the one she can no longer change is solid, the one that is being chosen blinks, and at most four words stand under it. (The lead, 2026-12-23.)
    const odd = s.place === 'stop' && c.next === null && c.nexts.length ? '<p class="odd">Order the first stop</p>' : s.place === 'stop' && c.after === null && c.afters.length ? '<p class="odd">Order the stop after</p>' : c.back ? `<p class="odd">She is turned off her way: ${TURNED.hull} hull.</p>` : ''
    const place = [s.seed, s.act, s.at].join(), named = (e) => e.closest('.cards')?.dataset.list ?? e.className, was = sheet.dataset.place === place ? Object.fromEntries([...sheet.querySelectorAll('.tale,.has')].map((e) => [named(e), e.scrollTop])) : {} // a list stays where he has scrolled it
    const own = near(), [left, middle] = PAGES[v.stop.kind](v), g = go(v), there = !phone && !own ? null : own && side === 'stop' && !open(v) ? 'chart' /* she goes on from the map */ : !g.key && v.asks && (v.asks === 'course') !== (side === 'chart') && (v.asks === 'course' ? 'chart' : 'stop'); if (there) { g.key = `side:${there}`; g.big = there === 'chart' ? 'The map' : own ? lies() : 'This stop'; if (hides() && open(v)) g.small = `${many(v.watches.left, 'hour')} unspent`; if (delves() && open(v)) g.small = `Leaves ${stays()}` } if (forge() && list && side === 'stop') { const w = s.want; g.key = 'list:'; g.big = 'Back'; g.small = list === 'strike' ? (w.strike ? `Strikes off ${esc(card(w.strike).name)}` : 'Strikes nothing off') : w.builds?.length ? `Builds ${w.builds.map((i) => esc(card(s.wrecked[i]).name)).join(', ')}` : 'Builds nothing' } // a phone shows one of the two at a time, and so does a stop that has the whole page, and the button leads to the one where something is still to be said
    sheet.style.setProperty('--fit', fit()); sheet.className = `road at-${v.stop.kind} see-${side} wide${abreast()}${W.seen || last ? '' : ' unseen'}`; const drawn = chart(v), came = !!W.by /* the eye has come down to it on the way */, hangs = along(v, last ? last.near : comes ? null : 'map'), fresh = hangs && sheet.dataset.seen !== place ? last || comes || came ? ' fresh' : ' fresh late' : ''; sheet.dataset.seen = hangs ? place : ''
    sheet.classList.toggle('along', !!hangs); sheet.classList.toggle('lit', !!hangs && (swings || !!v.seats.open)); sheet.innerHTML = `${head(v)}${hangs ? hangs.replace('class="hangs', `class="hangs${fresh}`) : drawn + odd}<section class="here">${hangs ? '' : `<div class="tale">${left}</div><div class="has">${wrecked() ? had() : middle}</div>`}<div class="on">${hangs ? '' : berths(v)}<button class="sail${g.key && !((hides() || (delves() && !s.want.further)) && open(v)) /* it waits, for hours are left, or something hangs there */ ? '' : ' early'}" data-road="${g.key ?? 'early'}"${g.key ? '' : ' aria-disabled="true"'}><b>${g.big}</b><span>${g.small}</span></button></div></section><div class="beside" hidden></div>${view ? deck(v) : ''}`; if (!W.whole && !hangs) sheet.classList.add('backs')
    table.faces?.now([...[...sheet.querySelectorAll('.has [data-pic]')].map((e) => e.dataset.pic), ...[s.here.part && part(s.here.part), s.here.card && card(s.here.card)].flatMap((q, i) => (q ? [q.pic ?? s.here[['part', 'card'][i]]] : [])) /* what a signal has, when it comes out */]) // no offer opens before the pictures of all its cards are there (the lead, 2026-12-23)
    would = null; sheet.hidden = false; root.classList.add('on-road'); if (hangs && hooks()) tightens(); under(); sheet.dataset.place = place; herself(hangs && swings ? s.sits : v.seats.sits); for (const e of sheet.querySelectorAll('.tale,.has')) if (was[named(e)]) e.scrollTop = was[named(e)]; more(); tip(); beside(); fought = false; if (last) melts(last.shot)
    const opens = comes && s.at === 0 && !s.want.next && draws, news = place !== stood; stood = place; if (calm) return; if (news && !opens && !hangs) rises(last); if (fresh && !calm && (last || !comes)) return goes(last || came ? STANDS : RISES, 'lands', {}, () => {}, () => sheet.querySelector('.hangs')?.classList.remove('fresh')) /* a press that was meant for the way there ends it, and takes nothing of what then lies under it (the lead, 2026-12-23) */; if (!comes || hangs) return
    if (opens) { draws = false; if (!table.scene.flying) table.scene.voice.sails(OPENS, 'first') /* else the one way of the eye that led here has been heard */; W.draws(0, null, OPENS, last?.near ?? { x: innerWidth * 0.4, y: innerHeight * 0.4, far: 1300 }); goes(OPENS, 'coming', {}, () => { W.now(); if (phone) { enter(); rises() } }) } else if (last) { W.draws(s.at, laneOf(s.at), OUT, last.near, () => sheet.classList.remove('backs')); sheet.classList.add('backs') }
  }
  // ------------------------------------------------ his wreck, and what can be had of it
  /** After a won fight there is no page of reward: his wreck lies alongside her and what can be had hangs over it (alongside.js, hangs.js). Not where he got away, for then nothing of him is there. */
  const wrecked = () => s.place === 'stop' && !!s.here?.won && !!s.here.offer && !s.here.won.away
  /** She lies at a wreck that nobody has opened. */
  const delves = () => s.place === 'stop' && !!s.here?.finds
  /** She lies in a foundry. */
  const forge = () => s.place === 'stop' && !!s.here?.stock
  /** What can be had here hangs in cranes. */
  const hooks = () => wrecked() || delves() || forge()
  /** She lies at a signal. */
  const calls = () => s.place === 'stop' && !!s.here?.signal
  /** She lies at a Cover. */
  const hides = () => s.place === 'stop' && !!s.here && R.stopAt(s).kind === 'quiet'
  /** The stop has the whole page, with the place itself in it, and the map is one press away. (The lead, 2026-12-23: "every stop is one page with the place in it, and each choice is a plate at the thing it is about".) */
  const near = () => hooks() || calls() || hides()
  /** Something there is still to be said, besides where she goes, or something hangs there that was neither taken nor left, or an hour or steel is left that could be spent here. */
  const open = (v = R.see(s)) => (!!v.asks && v.asks !== 'course') || (delves() && (!!s.want.further || waiting().length > 0)) || (forge() && R.legal(s).some(({ key }) => /^(buy|plates:more|build|strike)/.test(key) && !bought(key))) || (hides() && R.legal(s).some((k) => /^(mend|clear|strip|refit)\b/.test(k.key)))
  /** This is bought already, and the same press gives it back. */
  const bought = (key) => { const [what, id] = key.split(':'), { buys = [], builds = [], strike } = s.want; return what === 'buy' ? buys.includes(id) : what === 'build' ? builds.includes(+id) : what === 'strike' && strike === id }
  /** What hangs there of a wreck and is neither taken nor left. */
  const waiting = () => s.here.finds.slice(0, s.here.shown).filter((f, i) => !f.steel && s.want.keep?.[i] === undefined)
  const stays = () => waiting().map((f) => esc(f.card ? card(f.card).name : part(f.part).name)).join(', ')
  const beaten = () => s.log.findLast((q) => q.id), small = () => beaten().kind === 'fight', lies = () => (hides() ? 'Cover' : delves() ? 'The wreck' : forge() ? 'The foundry' : calls() ? 'The signal' : small() ? 'The wrecks' : 'His wreck')
  let lot = 0 /* which of the two one sees on a phone, where the beam is shorter than what hangs on it */, again = false /* and there he looks once more at what hangs, before he has said what comes off her for his part */, swings = false /* something is on its way aboard, or back */, dips = false /* and on a phone the eye goes down to her with a part, so one sees where it is set down */
  /** Where a card belongs on her: a ship to an open bay, what flies by itself to her tubes, an order to her bridge. */
  const aboard = (id) => (R.isShip(id) ? Math.max(0, s.sits.findIndex((q) => !q)) : T.cards[plainOf[id] ?? id]?.[0] === 2 ? 'tube' : 'bridge')
  /** Of which kind a card is, and how rare. */
  const kindOf = (id) => { const [i] = T.cards[plainOf[id] ?? id] ?? []; return i === undefined ? '' : `<b>${esc(T.trades[i])}${rarity(id) ? `, ${rarity(id)}` : ''}</b>` }
  /** In lots, each under a line of its own: [{ asks, title, all: [{ key, on, pic, to, said, slim, face }] }]. pic null: an empty claw, and nothing is taken with it. face: the same as a card, for the page of the map. */
  function lots() {
    if (delves()) return [finds()]; if (forge()) return goods(); const { offer, one: { parts = [], crew } = {} } = s.here, both = parts.length && crew, { come, places } = R.see(s).seats, more = parts.length > 1, free = s.sits.filter((id) => !id).length
    const comes = free ? 'On her hull' : 'One of hers comes off', no = (key, name, line, html, on) => ({ key, on, pic: null, to: 'bridge', slim: true, said: { name, line }, face: html })
    return [{ asks: 'card', title: 'One card, or none', all: [...offer.map((id, i) => ({ key: `card:${i}`, on: s.want.card === i, pic: card(id).pic ?? plainOf[id] ?? id, to: aboard(id), said: said(card(id), kindOf(id)), face: face(id) + ofTrade(id) })), no('card:none', 'None', `Your deck stays at <b>${s.deck.length}</b> cards.`, thin(), s.want.card === null)] },
      ...(parts.length || crew ? [{ asks: 'one', title: `${more ? 'One part' : [parts.length && 'His part', crew && 'his yard crew'].filter(Boolean).join(' or ').replace(/^h/, 'H')}, or ${both ? 'neither' : 'none'}`, all: [
        ...parts.map((id, i) => ({ key: `part:${i}`, on: s.want.one === `part:${i}`, pic: part(id).pic ?? id, to: places[come.indexOf(id)] ?? null /* it stays in the claw until he has said which one comes off for it */, hides: true, said: { ...said({ tone: 'var(--bay)', ...part(id), goes: comes }, more && R.captain(beaten().id).parts.includes(id) ? '<b>Off his ship</b>' : ''), line: esc(brief(part(id)) || part(id).text) }, face: partFace(id) })),
        ...(crew ? [{ key: 'crew', on: s.want.one === 'crew', pic: 'hisCrew', to: 'bridge', said: { name: 'His crew', tone: 'var(--bay)', line: `Mends <b>${crew}</b> hull, to ${s.hull + crew} of ${s.of}.` }, face: none('Crew', `Mends <b>${crew}</b> hull, to ${s.hull + crew} of ${s.of}.`) }] : []),
        no('none', both ? 'Neither' : 'None', free ? `<b>${free}</b> of her bays ${free === 1 ? 'stays' : 'stay'} free.` : 'All her parts stay.', neither(both ? 'Neither' : 'None'), s.want.one === 'none')] }] : [])]
  }
  /** What was found in a wreck so far, and that one can look further in. row: which claw has it (alongside.js): what lies deeper in has one too, and the last of them goes in for it. */
  function finds() {
    const { finds: all, shown } = s.here, { further, seats: { come, places } } = R.see(s), free = s.sits.some((id) => !id), looks = further && `Costs <b>${further} hull</b>, at once, for one thing more.`
    return { asks: 'keep', title: 'Any of it, or nothing', all: [...all.slice(0, shown).map(({ card: c, part: p, steel, hull }, row) => {
      const on = s.want.keep?.[row] === true, key = `${on ? 'leave' : 'keep'}:${row}`, costs = hull ? `<b class="costs">Costs ${hull} hull</b>` : ''
      if (steel) return { row, key: null, on: false, pic: 'steel', to: 'bridge', said: { name: 'Steel', line: `<b>${steel} steel</b>, hers already.` }, face: `<div class="card steel"><header>Steel</header><p><b>${steel}</b></p><footer>Hers already</footer></div>` }
      if (c) return { row, key, on, pic: card(c).pic ?? plainOf[c] ?? c, to: aboard(c), said: said(card(c), kindOf(c) + costs), face: face(c) + ofTrade(c) }
      return { row, key, on, pic: part(p).pic ?? p, to: places[come.indexOf(p)] ?? null, hides: true, said: { ...said({ tone: 'var(--bay)', ...part(p), goes: free || on ? 'On her hull' : 'One of hers comes off' }, costs), line: esc(brief(part(p)) || part(p).text) }, face: partFace(p) }
    }), ...(further ? [{ row: all.length, key: 'further', on: !!s.want.further, pic: null, to: 'bridge', slim: true, said: { name: 'Look further in', line: looks }, face: none('Look further in', `Costs <b>${further}</b> hull, at once.`) }] : [])] }
  }
  /** What is for sale, parts and cards, each with its price; and what she cannot pay now says by how much. */
  function goods() {
    const { stock, goods: cards = [] } = s.here, { then, seats: { come, places } } = R.see(s), free = s.sits.some((id) => !id), of = ({ id, price }) => {
      const key = `buy:${id}`, on = bought(key), short = on ? 0 : price - then.steel, costs = `<b class="${short > 0 ? 'costs' : 'pays'}">${price} steel${short > 0 ? `, ${short} short` : ''}</b>`
      return R.PARTS[id] ? { key, on, pic: part(id).pic ?? id, to: places[come.indexOf(id)] ?? null, hides: true, said: { ...said({ tone: 'var(--bay)', ...part(id), goes: free || on ? 'On her hull' : 'One of hers comes off' }, costs), line: esc(brief(part(id)) || part(id).text) }, face: partFace(id) }
        : { key, on, pic: card(id).pic ?? plainOf[id] ?? id, to: aboard(id), said: said(card(id), kindOf(id) + costs), face: face(id) + ofTrade(id) }
    }
    return [stock.length && { asks: 'buy', title: many(stock.length, 'part'), small: stock.length < YARD.parts ? 'She has the others' : '', all: stock.map(of) }, cards.length && { asks: 'goods', title: many(cards.length, 'card'), small: 'In your first hand in the next fight', all: cards.map(of) }].filter(Boolean)
  }
  /** And what is done there to her and to her deck: plates for her hull, a ship that was lost, a card that goes. Which one is said in a list of its own (decks), for nobody chooses a card by its name alone (the lead, 2026-12-23). */
  function wares(v, top) {
    const { rebuild, strike, plates } = s.here, { plates: n = 0, builds = [], strike: out } = s.want, can = (key) => R.legal(s).some((k) => k.key.startsWith(key)), step = (key, sign) => `<button data-road="plates:${key}" aria-label="${key}"${can(`plates:${key}`) ? '' : ' disabled'}>${sign}</button>`, short = (price) => (price > v.then.steel ? `, ${price - v.then.steel} short` : '')
    const lists = (key, name, price, got) => `<button class="hang slim ware${got.length ? ' on' : ''}" data-road="list:${key}"${can(key) ? '' : ' disabled'}><header><span>${name}</span></header><p>${got.length ? `${got.map((id) => esc(card(id).name)).join(', ')}, <b>${price * got.length} steel</b>` : `<b>${price} steel</b>${short(price)}`}</p></button>`
    return `<div class="wares" style="top:${top}px">${s.hull < s.of ? `<div class="hang slim ware"><header><span>Plates</span></header><p><b>${plates} steel</b> for ${YARD.plates.hull} hull${n ? '' : short(plates)}</p><div class="steps">${step('less', '\u2212')}<b>${n}</b>${step('more', '+')}</div></div>` : ''}${s.wrecked.length ? lists('build', 'Build a lost ship again', rebuild, builds.map((i) => s.wrecked[i])) : ''}${lists('strike', 'Strike one card off', strike, out ? [out] : [])}</div>`
  }
  let list = null // which of them has its list open; at Cover what the list below the plates is of
  /** The list hangs on the beam in place of what is for sale, which has run on along it. */
  function decks(v) {
    const box = hooked(lots()), m = W.moored, away = (x) => x - innerWidth * 1.3, build = list === 'build', price = s.here[build ? 'rebuild' : 'strike']; m.fit({ ...box, xs: box.xs.map(away), backs: box.backs.map(([x, ...q]) => [away(x), ...q]) }); m.shows()
    const takes = phone && ((q) => (q.on ? 'Take it back' : `${build ? 'Build' : 'Strike off'}, ${price} steel`)), html = build ? cards('build', [{ all: s.wrecked.map((id, i) => entry(id, { nth: i, key: `build:${i}`, may: R.legal(s).some((k) => k.key === `build:${i}`), on: bought(`build:${i}`), tag: bought(`build:${i}`) && 'Built again' })) }], { takes }) : strikes(takes)
    return `<div class="hangs lists" style="--beam:${Math.round(box.beam)}px;--how:${phone ? 38 : Math.round(box.top)}px;--from:${Math.round(box.top)}px"><h3 class="title">${build ? 'Build a lost ship again' : 'Strike one card off'}<small>${price} steel${build ? ' each' : ''}</small></h3>${html}</div>`
  }
  /** Whom she has met here, and that it is over. (The lead, 2026-12-23, after a stranger took "Closing In: broken" for a fault on her: "Say 'Closing In is beaten.'") */
  const beat = () => { const q = R.stopAt(s); return s.here.won.away ? `${who(q.id).name} got away` : q.kind === 'fight' ? `${T.trades[q.trade]} ${q.trade < 2 ? 'are' : 'is'} beaten` : `${who(q.id).name} is beaten` }
  /** A ship of theirs by its name: a small foe, or one that a captain has sent out. */
  const called = (id) => (words.kinds?.[id] ?? card(id)).name
  const HAND = 'A card you take is in your first hand in the next fight'
  /** What the fight has left, in one line under the strip. */
  const brought = () => { if (delves() || forge()) return '' /* the page's own button names it (the lead, 2026-12-23) */; const { steel, mended, lost, jammed, prizes = [] } = s.here.won, end = beaten(); return `<p class="how"><b>${esc(end.kind === 'end' ? `${ACTS[end.act].name} lies behind her` : beat())}.</b> <b>${steel} steel</b>${prizes.length ? `, <b>${TAKEN.steel * prizes.length}</b> of it for ${prizes.length > 1 ? `${prizes.length} ships` : `the ${esc(called(prizes[0]))}`} she has taken` : ' cut out of the wrecks'}${mended ? `, ${mended} hull mended` : ''}.${lost.length ? ` <em>Lost for good: ${lost.map((id) => esc(card(id).name)).join(', ')}. ${phone ? '' : `A foundry can build ${lost.length === 1 ? 'it' : 'them'} again.`}</em>` : ''}${jammed ? ` <em>${many(jammed, 'Jammed card')}${phone ? '' : ' in your deck'}: she is down to half her hull.</em>` : ''}${phone && !lost.length && !jammed && !prizes.length ? ` ${HAND}.` : '' /* one line, and never on the beam */}</p>` }
  /** One of her six places: what sits there as she is told in v, and what that would take the place of. */
  function seat({ seats: { sits, places, open } }, b, would = false) {
    const id = sits[b], was = s.sits[b], isNew = would ? id && id !== was : places.includes(b); return { is: [id ? 'full' : '', isNew && (would ? 'would' : 'new'), open && !isNew && 'may'].filter(Boolean).join(' '), shows: would && isNew ? (was ? `part:${esc(was)}` : 'free') : id ? `part:${esc(id)}` : 'free', name: id ? part(id).name : 'free', html: `${id ? `<b>${esc(part(id).name)}</b>` : '<i>Free</i>'}${isNew && was ? `<s>${esc(part(was).name)}</s>` : ''}` }
  }
  let dives = null // on a phone, for as long as a finger lies on a part: the eye goes down to her
  /** Each of her six places, on herself: what sits there, and what comes there now. m: whoever knows where on the page they are. */
  const bays = (v, m) => `<div class="bays${v.seats.open ? ' asks' : ''}">${s.sits.map((_, b) => { const q = seat(v, b), [x, y] = m.bay(b); return `<button data-bay="${b}" ${v.seats.come.length ? `data-road="place:${b}"` : 'aria-disabled="true"'} class="${q.is}" data-shows="${q.shows}" aria-label="${esc(`${T.bays?.[b] ?? ''}: ${q.name}`)}" style="left:${Math.round(x)}px;top:${Math.round(y)}px">${q.html}</button>` }).join('')}</div>`
  /** What this stop has lies beyond her and the eye is with it, or goes there, or goes up from it to the map. from: how the fight has shown both, 'map', or null. Gives the page that lies over it, or null where the map is up. */
  function along(v, from) {
    if (!near()) { W.moors(null); return null } if (side === 'chart') { if (W.by) W.rises(true, () => sheet.classList.remove('backs')); return null }
    const page = (hooks() ? wreckage : hides() ? cover : signals)(v, from); if (!W.by) W.rises(false); return page
  }
  /** The place of the stop she is at, or is on her way to, as the map wants it (chart.js, moors). */
  const stops = () => { const { signal, card: c, part: p } = s.here; if (hides()) { const ship = own().find(R.isShip); return { key: [s.seed, s.act, s.at].join(), place: 'cover', here: { pic: ship && picOfCard(ship), jammed: s.deck.includes('jammed') } } } return { key: [s.seed, s.act, s.at].join(), place: signal, here: { pic: c && (card(c).pic ?? c), part: p } } }
  const idle = (a) => ![a.costs, a.gives].some((q) => Object.keys(q).length) // it costs nothing and gives nothing
  /** Where all of it stands on the page. */
  const laid = (v) => stand(hides() ? ways().map(() => (phone ? 118 : 262)) : v.choices.map(idle), { W: innerWidth, H: innerHeight, k: fit(), phone, under: hides(), list: hides() || listing() || (phone && !!v.seats.open), side: hides() || listing() ? (phone ? 326 : 586 * fit()) : 0 })
  /** What an hour at Cover can go to, in the order of the plates. */
  const ways = () => ['mend', ...(s.deck.includes('jammed') ? ['clear'] : []), ...(R.see(s).refits.length ? ['refit'] : []), ...(own().some(R.isShip) ? ['strip'] : [])]
  /** What is chosen at a signal wants a card of her deck named. */
  const listing = () => { const gives = calls() && s.want.pick ? SIGNALS[s.here.signal].choices[s.want.pick][2] : {}; return !!(gives.refit || gives.strike) }
  /** From each plate a thin line up to what it is about. on: what is chosen. */
  const leads = (m, box, ids, on) => ids.map((id, i) => { const to = m.about(id), { x, w } = box.cols[i]; return to ? `<g class="${on.includes(id) ? 'on' : ''}"><path d="M${Math.round(x + w / 2)} ${Math.round(box.top)}L${Math.round(to[0])} ${Math.round(to[1])}"/><circle cx="${Math.round(to[0])}" cy="${Math.round(to[1])}" r="${phone ? 4 : 6}"/></g>` : '' }).join('')
  const picOfCard = (id) => card(id).pic ?? id
  /** The place she has come to (there.js), and under it a plate for each thing one can do there: what it costs and what it gives, and a line up to what it is about. A card that has to be named for it is named over her own deck. */
  function signals(v, from) {
    const { signal } = s.here, w = s.want.pick, cards = which(), strikes = w && SIGNALS[signal].choices[w][2].strike, there = stops(), m = W.moors(there.key, s.at, laneOf(s.at), there, from), all = v.choices.map((a) => ({ ...a, slim: idle(a) })), box = laid(v), px = (q) => `${Math.round(q)}px`; m.fit(box); m.shows()
    m.choose(!w || (strikes && !s.want.strike) ? [] : [w], s.want.strike && (card(s.want.strike).pic ?? s.want.strike))
    return `<div class="hangs stand${cards ? ' lists' : ''}${v.seats.open ? ' places' : ''}" style="--how:${px(box.how)}"><h2>${esc(SIGNALS[signal].name)}</h2><svg>${leads(m, box, all.map((a) => a.id), [w])}</svg><div class="rack" style="left:${px(box.cols[0].x)};top:${px(box.top)};column-gap:${box.gap}px;grid-template-columns:${box.cols.map((q) => px(q.w)).join(' ')}">${all.map((a) => `<button class="hang${a.slim ? ' slim' : ''}${w === a.id ? ' on' : ''}" data-road="pick:${a.id}"${R.legal(s).some((k) => k.key === `pick:${a.id}`) ? '' : ' disabled'}><header><span>${esc(a.text)}</span></header>${price(a)}</button>`).join('')}</div>${s.here.part && (!phone || v.seats.open) ? bays(v, m) : ''}${cards}</div>`
  }
  /** Cover: the same, and all that her hours can go to is on this one page: a plate for each, and under them the cards of the one that wants a card named: which can be refitted, or, at a press on its plate, which ship is broken up. */
  function cover(v, from) {
    const { bar, refits, ships, whole } = hours(v), does = (s.want.does ?? []).map((d) => d.split(':')), there = stops(), m = W.moors(there.key, s.at, laneOf(s.at), there, from), box = laid(v), px = (q) => `${Math.round(q)}px`, hour = (q) => many(QUIET[q].watches, 'hour'), may = (key) => (R.legal(s).some((k) => k.key === key) ? '' : ' disabled'), all = ways(), of = all.includes(list) ? list : all.find((id) => id === 'refit' || id === 'strip')
    m.fit(box); m.shows(); m.choose(does.map(([w]) => w), does.filter(([w]) => w === 'strip').map(([, id]) => picOfCard(id)).at(-1), v.then.deck.filter(R.isShip).map(picOfCard)[0])
    const costs = (q, gives, more = '') => `<p class="costs free${gives ? '' : ' only'}"><i>Costs</i> ${hour(q)}${more}</p>${gives ? `<p class="gives"><i>Gives</i> ${gives}</p>` : ''}`, one = (id, key, name, html) => `<button class="hang slim${of === id ? ' hung' : ''}" data-road="${key}"${key.startsWith('list') ? '' : may(key)}><header><span>${name}</span></header>${html}</button>`
    const plates = { mend: () => one('mend', 'mend', 'Mend', whole ? '<p class="gives only">She is whole.</p>' : costs('mend', `${QUIET.mend.hull} hull`)), clear: () => one('clear', 'clear', 'Clear a Jammed card', costs('clear', !phone && 'one Jammed fewer' /* its name says so */)), refit: () => one('refit', 'list:refit', 'Refit a card', `<p class="costs free only"><i>Costs</i> ${hour('refit')}</p>`), strip: () => one('strip', 'list:strip', 'Break up a ship', costs('strip', `${QUIET.strip.hull} hull`, ', and the card')) }
    const takes = phone && ((q) => (q.on ? 'Take it back' : `${of === 'strip' ? 'Break up' : 'Refit'}, ${hour(of)}`))
    return `<div class="hangs stand lists" style="--how:${px(box.how)}"><div class="hours" style="right:${phone ? 326 : Math.round(586 * fit())}px"><h2>Cover</h2>${bar}</div>${phone ? '' : `<svg>${leads(m, box, all, does.map(([w]) => w))}</svg>`}<div class="rack" style="left:${px(box.cols[0].x)};top:${px(box.top)};column-gap:${box.gap}px;grid-template-columns:${box.cols.map((q) => px(q.w)).join(' ')}">${all.map((id) => plates[id]()).join('')}</div>${of ? cards(of, [{ all: of === 'strip' ? ships : refits }], { takes }) : ''}</div>`
  }
  /** The wreck she has come to, as the map wants it (chart.js, moors): one of theirs that was broken long ago, and what lies in it, seen or not. */
  const old = () => ({ key: [s.seed, s.act, s.at].join(), him: { kind: table.scene.shipOf(), met: { x: [50, -64, -8][s.at % 3], z: s.at % 2 ? 30 : -30 } }, hangs: [...s.here.finds.map((f, i) => ({ deep: i >= s.here.shown, pic: f.steel ? 'steel' : f.card ? card(f.card).pic ?? plainOf[f.card] ?? f.card : part(f.part).pic ?? f.part })), { pic: null }], heard: (what, ...how) => table.scene.voice[what](...how) })
  /** The foundry, as the map wants it: its walls beyond her, and all that is for sale. */
  const works = () => ({ key: [s.seed, s.act, s.at].join(), foundry: true, hangs: lots().flatMap((l) => l.all), heard: (what, ...how) => table.scene.voice[what](...how) })
  /** Where all that hangs has its place. low: on a phone the eye has gone down to her. */
  const hooked = (all, low = false) => hung([...all.map((l) => l.all.map((q) => !!q.slim)), ...(phone && forge() ? [[]] : [])], { W: innerWidth, H: innerHeight, k: fit(), phone, at: phone ? lot : null, low, less: tight + (forge() && !phone ? 52 * fit() : 0) /* what is done to her stands under it */, prizes: s.here.won?.prizes?.length ?? 0 })
  /** In a wreck she has come to a claw is where its plate is; what nobody has seen yet hangs in the one that goes in for it. */
  const rowed = (box, all) => { if (!delves()) return box; const cols = all.flatMap((l) => l.all), of = [...s.here.finds, null].map((_, row) => { const i = cols.findIndex((q) => q.row === row); return i < 0 ? cols.length - 1 : i }); return { ...box, xs: of.map((i) => box.xs[i]), backs: of.map((i) => box.backs[i]) } }
  /** What hangs over the wreck, and who lies there. */
  function wreckage(v, from) {
    const all = lots(), yard = forge(); if (lot >= all.length + (yard ? 1 : 0)) lot = 0; const asks = all[lot]?.asks, end = s.here.won && beaten(), taken = s.here.won?.prizes ?? [], new_ = !W.moored, m = W.moors([s.seed, s.act, s.at].join(), s.at, laneOf(s.at), delves() ? old() : yard ? works() : { him: small() ? null : { kind: table.scene.shipOf(who(end.id).great), met: struck[`${s.seed}.${end.act}.${end.at}`] ?? { x: -14, z: -30 } }, hulks: small() ? taken.reduce((all, id) => (all.includes(id) ? all.toSpliced(all.indexOf(id), 1) : all), (toy.FOES_OF?.[end.id] ?? []).map((q) => q[1])) : [], prizes: taken.map((id) => words.cards?.[id]?.piece ?? id), hangs: all.flatMap((l) => l.all), heard: (what, ...how) => table.scene.voice[what](...how) }, from)
    if (yard && list) return decks(v)
    const what = all.flatMap((l) => l.all), down = phone && ['one', 'keep', 'buy'].includes(asks) && (dips || (!!v.seats.open && !again)) /* a phone has no room for the plates and for all six of her places: the eye goes down to her */, over = (low) => hooked(all, low), box = over(down), fits = (low) => m.fit(rowed(over(low), all)); fits(down); m.shows(); if (delves()) for (let i = 0; i <= s.here.finds.length; i++) m.finds(i, what.some((q) => q.row === i), new_)
    for (const [i, q] of what.entries()) m.takes(q.row ?? i, q.on && !!q.pic && q.to !== null, { to: q.to, hides: q.hides, now: new_ })
    const px = (q) => `${Math.round(q)}px`, press = (q, more) => (q.key === null ? `<div class="hang" ${more}>${plate(q.said)}</div>` : `<button class="hang${q.slim ? ' slim' : ''}${q.on ? ' on' : ''}${q.pic && q.to === null ? ' yet' : ''}${q.said.weld ? ' welded' : ''}" data-road="${esc(q.key)}"${q.hides ? ' data-part' : ''} ${more}${R.legal(s).some((k) => k.key === q.key) ? '' : ' disabled'}>${plate(q.said)}</button>`)
    const prizes = box.won.map((q, i) => { const all = box.won.length < taken.length ? taken : [taken[i]]; return `<div class="hang slim prize" style="left:${px(q.x)};top:${px(box.top)};width:${px(q.w)};--head:${px(box.head)};--thing:${px(box.thing)}"><header><span>${all.length > 1 ? `${all.length} ships` : esc(called(all[0]))}</span></header><i></i><p>Taken: <b>${TAKEN.steel * all.length} steel</b></p></div>` }).join('')
    const titles = all.map((l, i) => { const [a, b] = box.spans[i], on = l.all.find((q) => q.on), text = `${l.title}${phone && on ? `<small>${on.pic ? esc(on.said.name) : 'left'}</small>` : !phone && (l.small || l.asks === 'card') ? `<small>${l.small ?? HAND}</small>` : ''}`; return phone ? `<button data-road="lot:${i}" class="title${i === lot ? ' on' : ''}">${text}</button>` : `<h3 class="title" style="left:${px((a + b) / 2)};top:${px(box.beam)}">${text}</h3>` }).join('') + (phone && yard ? `<button data-road="lot:${all.length}" class="title${lot === all.length ? ' on' : ''}">Her hull and deck</button>` : '')
    tightens = () => { const a = phone && sheet.querySelector('.rack:not(.seats *)')?.getBoundingClientRect(), b = sheet.querySelector('.sail').getBoundingClientRect(), by = a && a.right > b.left ? Math.ceil(a.bottom + 4 - b.top) : 0; if (by <= 0) return; tight = Math.min(40, tight + by); fits(down); sheet.querySelector('.rack').style.setProperty('--thing', `${over(down).thing}px`) }
    dives = () => { fits(true); for (const e of sheet.querySelectorAll('.bays button')) { const [x, y] = m.bay(+e.dataset.bay); e.style.left = px(x); e.style.top = px(y) } sheet.querySelector('.hangs').classList.add('seats') }
    return `<div class="hangs${phone ? ` lot-${lot}` : ''}${down ? ' seats' : ''}" style="--beam:${px(box.beam)};--how:${px(box.how)}">${brought()}${phone ? `<nav class="titles">${titles}</nav>` : titles}${prizes}${plates(box, what.map((q, i) => ({ ...q, tone: q.said.tone, i: q.row ?? i })), press)}${yard && (!phone || lot === all.length) ? wares(v, Math.round(box.top)) : ''}${(delves() ? s.here.finds.slice(0, s.here.shown).some((f) => f.part) : yard ? s.here.stock.length : s.here.one?.parts.length) && (!phone || ['one', 'keep', 'buy'].includes(asks)) ? bays(v, m) : ''}</div>`
  }
  /** On a phone no plate ends under the button: where the sentences are long, what hangs there is smaller, and not the words. */
  let tight = 0, tightens = null
  /** No name of a place on her lies on a plate: where the page is low and the sentences are long it stands just under them. */
  const under = () => {
    const w = sheet.querySelector('.wares'), rack = sheet.querySelector('.hangs .rack'), all = sheet.querySelector('.hangs .cards'), go = sheet.querySelector('.sail'), own = sheet.currentCSSZoom ?? 1; if (w && !phone && rack) w.style.top = `${rack.offsetTop + rack.offsetHeight + 14}px`
    const e = w ?? rack, low = e ? e.offsetTop + e.offsetHeight : 0; if (all) { const { style } = all.parentNode; if (rack) { style.setProperty('--low', `${low}px`); style.setProperty('--from', `${low + (phone ? 4 : 12)}px`) } style.setProperty('--go', `${Math.round((sheet.getBoundingClientRect().bottom - go.getBoundingClientRect().top) / own) + 10}px`) } // the list begins under the plates, and what it shows large ends over Go
    if (e) for (const b of sheet.querySelectorAll('.bays button')) b.style.top = `${Math.max(b.offsetTop, low + b.offsetHeight / 2 + 6)}px`
  }
  /** On the page of the map: what has been taken stays to be read, and a press leads back to the wreck. What is still open can be taken there as well. */
  const had = () => { const h = (l) => { const on = l.all.find((q) => q.on); return on ? [on.pic ? 'Taken' : 'Nothing taken', `<button class="pick on" data-road="side:stop">${on.face}</button>`] : [l.title, l.all.map((q) => pick(q.key, q.face, false, q.slim ? 'slim' : '')).join('')] }; return lotsOf(...lots().map(h)) }
  /** Something of the wreck was taken or left: it swings aboard, and when nothing is open any more the eye goes up to the map by itself. Nobody waits for it: any press meanwhile counts as ever. */
  function swung(what, arg) {
    const v = R.see(s), next = !open(v) && what !== 'leave' && arg !== 'less' && !(forge() && !bought(`${what}:${arg}`) && what !== 'plates') /* who puts back is not done */, l = phone && wrecked() && ['one', 'place'].includes(v.asks) ? 1 : lot, over = () => { swings = dips = false; if (sheet.hidden || !near()) return; if (next) side = 'chart'; lot = l; if (next || phone) draw(); else herself(v.seats.sits) }
    if (calls() || hides()) { if (next) { if (calm) return void setTimeout(over); swings = true; W.plays(TAKES, null, over) } return } // it is seen being done
    if (arg === 'none') table.scene.voice.empties(what === 'card' ? 0 : 0.7); if (calm) return void setTimeout(over); swings = true; dips = phone && (what === 'part' || what === 'place' || (what === 'keep' && !!s.here.finds[arg].part) || (what === 'buy' && !!R.PARTS[arg])); W.plays(SWINGS, null, over)
  }
  /** What was cut out of the wrecks goes to her steel from where they lie, a splinter for each step of the number, and it runs up as they land. A press, and all of it is there. (The Mac's list, 2026-12-23: "20 runs to 30, clanking".) */
  function gathers(lie, n) {
    const coin = sheet.querySelector('.rd-top .coin'), num = coin?.querySelector('b')?.firstChild, mark = coin?.querySelector('u'); if (!num || !lie.length || sheet.hidden) return
    const to = mark.getBoundingClientRect(), o = sheet.getBoundingClientRect(), k = sheet.currentCSSZoom ?? 1, many = Math.min(n, 10), r = (i, j) => (Math.sin(i * 127.1 + j * 311.7) * 43758.5453 % 1 + 1) % 1, all = []; let came = 0, is = (q) => { num.data = String(s.steel - n + Math.round(n * q / many)) }; is(0)
    for (let i = 0; i < many; i++) {
      const [x, y] = lie[i % lie.length], a = [x + (r(i, 1) - 0.5) * 70, y + (r(i, 2) - 0.5) * 50], b = [to.left + to.width / 2, to.top + to.height / 2], e = document.createElement('i'), turn = r(i, 3) * 360, at = (q, up) => `translate(${((a[0] + (b[0] - a[0]) * q - o.left) + up * (r(i, 4) - 0.5) * 160) / k}px,${((a[1] + (b[1] - a[1]) * q - o.top) - up * 50) / k}px) rotate(${turn + 300 * q * (r(i, 5) - 0.5)}deg)`; e.className = 'cut'; e.style.setProperty('--n', i % 3); sheet.append(e)
      const f = e.animate([{ transform: `${at(0, 0)} scale(.6)`, opacity: 0 }, { transform: `${at(0.03, 0.1)} scale(1.5)`, opacity: 1, backgroundColor: 'var(--foe)', offset: 0.14, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: `${at(0.45, 1)} scale(1.15)`, backgroundColor: 'var(--foe-mark)', offset: 0.62, easing: 'linear' }, { transform: `${at(1, 0)} scale(.55)`, opacity: 1, backgroundColor: 'var(--her-edge)' }], { duration: 560 + 90 * r(i, 6), delay: 60 + 62 * i, fill: 'both' }); all.push(f)
      f.finished.then(() => { e.remove(); is(++came); if (came === many || came % 2) table.scene.sound('clank', null, 0, came / many); mark.animate([{ scale: '1.55', filter: 'brightness(1.8)' }, { scale: '1', filter: 'none' }], { duration: 180, easing: 'ease-out' }) }, () => {})
    }
    addEventListener('pointerdown', () => { for (const f of all) f.finish() }, { once: true, capture: true })
  }
  /** What is at a new stop comes up. On a phone it lies over the whole map: out of a fight it waits there until one has seen her go. */
  function rises(waits = false) { sheet.querySelector('section.here').animate(phone ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: '0 28px' }, { opacity: 1, translate: '0 0' }], { duration: 380, delay: phone && waits ? 600 : 0, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.3,1)' }) }
  let stood = null // the stop the page showed last
  /** A text that is longer than its place shows that it goes on. */
  const more = () => { for (const e of sheet.querySelectorAll('.tale,.has')) e.classList.toggle('more', e.scrollTop + e.clientHeight < e.scrollHeight - 2) }
  /** What the stop under the pointer is and gives. */
  function tip() {
    const { course: c } = R.see(s), picked = !phone || s.place !== 'stop' ? null : c.after !== null ? `${s.at + 2}.${c.after}` : c.next !== null ? `${s.at + 1}.${c.next}` : s.at === rows() ? `${s.at + 1}.0` : null // a phone has the room for it under the map: the stop that was picked last, until another is touched (the lead, 2026-12-23)
    const e = sheet.querySelector('.tip'), here = over ?? picked; if (!e) return; for (const q of sheet.querySelectorAll('.stop.told')) if (q.dataset.stop !== here) q.classList.remove('told'); if (!here || sailing) { e.hidden = true; return } sheet.querySelector(`[data-stop="${here}"]`)?.classList.add('told')
    const [at, l] = here.split('.').map(Number), q = R.stopAt(s, at, l), alter = at === s.at + 1 && s.ordered !== null && c.nexts.includes(l) && l !== s.ordered
    e.classList.toggle('calls', q.kind === 'signal'); e.innerHTML = `${gives(q)}${q.id && q.kind !== 'fight' ? (phone ? `<button data-road="view:him.${esc(q.id)}">His cards</button>` : `<p class="hint">${sheet.querySelector(`[data-stop="${here}"][data-road]`) ? 'Press C' : 'Click him'} to read his cards</p>`) : ''}${alter ? `<p class="bad"><i>Instead</i>She is on her way to another stop. To turn her here costs ${TURNED.hull} hull.</p>` : ''}`; const his = e.querySelector(':scope>button'); if (his) e.querySelector('div').append(his) /* under his name, where a phone never cuts it off */; e.hidden = false
  }

  let looks = null // the name or the bay the pointer is on, or that was tapped last: 'card:id', 'part:id' or 'free'
  /** What a name in a list or a bay of her hull stands for, whole, beside it. (The lead, 2026-12-23.) */
  function beside(e = looks && sheet.querySelector(`[data-shows="${looks}"]`)) {
    const on = sheet.querySelector('.beside'); looks = e?.dataset.shows ?? null; if (!on) return; on.hidden = !e || !!sailing; if (on.hidden) return
    const [what, id] = looks.split(':'), { come, open } = R.see(s).seats, hung = e.matches(':is(.berths,.bays) [data-road]:not(.new)') && (open ?? come.at(-1)); if (what !== 'free') table.faces?.now([(what === 'part' ? part(id) : card(id)).pic ?? id])
    on.classList.toggle('plain', id === 'jammed'); on.innerHTML = what === 'free' ? `<p>${hung ? `${esc(part(hung).name)} can hang here. The bay works as before.` : 'Free'}</p>` : `${what === 'part' ? partFace(id) : face(id)}${hung ? `<p>Comes off for ${esc(part(hung).name)}, and is gone</p>` : ''}` // what a place takes, said on the place: a free one nothing at all (a fresh player, 2026-12-23: "Side Plates costs me the port stern bay for good. I only understood that now")
    const a = e.getBoundingClientRect(), b = on.getBoundingClientRect(), over = e.closest('.berths,.strike')?.getBoundingClientRect().top ?? a.top, under = e.matches('.rd-top *'), rack = !phone && e.matches('.bays *') && sheet.querySelector('.rack') /* beside what stands pale at her seat, and under the plates */, side = 240 * fit(), left = phone ? (a.left > innerWidth / 2 ? a.left - b.width - 10 : a.right + 10) : rack ? (a.left + a.width / 2 + side + b.width < innerWidth - 260 ? a.left + a.width / 2 + side : a.left + a.width / 2 - side - b.width) : a.left + a.width / 2 - b.width / 2, top = under ? a.bottom + 10 : phone ? a.top + a.height / 2 - b.height / 2 : rack ? Math.max(rack.getBoundingClientRect().bottom + 14, a.top + a.height / 2 - b.height / 2) : over - b.height - 10 /* over her whole hull or the whole list: nothing one could press next lies under it */
    on.style.left = `${Math.max(8, Math.min(innerWidth - b.width - 8, left))}px`; on.style.top = `${Math.max(phone ? 44 : 8, Math.min(innerHeight - b.height - 8, top))}px`
  }

  let would = null // what the pointer is on, where a press on it would hang a part on her
  /** What the pointer is on hangs at her hull already, where it would go: a part that lies here at its bay with its name, and at a bay whatever would hang there. Nothing is taken by it. (The lead, 2026-12-23: "hangs at her hull where it would go when it is pointed at".) */
  function hangs(q) {
    const key = q && !q.matches('.on,.new,:disabled') && R.legal(s).some((k) => k.key === q.dataset.road) ? q.dataset.road : null; if (key === would || sailing) return; const was = would; would = key
    const now = R.see(s), v = key ? R.see(R.step(s, key).state) : now; if (W?.by) return seated(v, now, !!key); const box = sheet.querySelector('.berths'), bay = (k) => k?.startsWith('place:'); if (!now.seats || !box || (key && String(v.seats.sits) === String(now.seats.sits) && !was)) return
    if (!bay(key) || (was && !bay(was))) { box.outerHTML = berths(bay(key) ? now : v); } herself(v.seats.sits) // under the pointer no bay is made anew
  }

  /** The same over his wreck: a part that is pointed at stands pale on her own deck, at the seat it would have there, and its name says so, with the name of whatever comes off for it; where all six are taken, each of them may be the one. (The lead, 2026-12-23: "the one question this page can answer that a list never could".) */
  function seated(v, now, would) {
    const comes = would ? v.seats.sits.flatMap((id, bay) => (id && id !== now.seats.sits[bay] ? [{ id, bay }] : [])) : []; W.moored.shows(comes); herself(v.seats.sits.map((id, b) => (comes.some((q) => q.bay === b) ? null : id)))
    for (const e of sheet.querySelectorAll('.bays button')) { const q = seat(would ? v : now, +e.dataset.bay, comes.some((c) => c.bay === +e.dataset.bay)); e.className = q.is; e.dataset.shows = q.shows; if (e.innerHTML !== q.html) e.innerHTML = q.html } sheet.querySelector('.bays')?.classList.toggle('asks', !!(would ? v : now).seats.open); sheet.classList.toggle('lit', comes.length > 0 || !!(would ? v : now).seats.open); under()
  }

  // ------------------------------------------------ going on
  function enter() { over = null; view = null; ended(); const film = phone && draws && !calm; if (s.place === 'fight') { hide(); begins = true; table.begin(s.fight) } else if (s.end) ends(); else { lot = tight = 0; again = false; list = null; if (swings) W.stops(); swings = dips = false; side = film || (near() && !open() && !(delves() && R.see(s).further) && !forge()) ? 'chart' : 'stop'; draw() } }
  /** A fight that is over has its page before anything else, wherever he comes from. */
  function ended() { if (s.place === 'fight' && toy.over(s.fight)) { s = host ? host.run() : R.stands(s, s.fight, true); keep(); meets(); const n = s.here?.won?.mended; if (n) table.scene.voice.mends(n) } }
  /** Go: what he has taken goes where it belongs (take.js), then she goes along her lane to the next stop. The run stands at the next stop from the press on, and any press shows the end of both. */
  function sails(then) {
    const was = s, off = () => {
      if (phone && side !== 'chart') { const top = sheet.querySelector('.rd-top'); s = was; side = 'chart'; draw(); s = then; sheet.querySelector('.rd-top').replaceWith(top) }
      const place = !calm && near() && !wrecked() ? (delves() ? old() : forge() ? works() : stops()) : null, fights = !calm && then.place === 'fight', q = R.stopAt(then), meets = fights && q.kind !== 'fight', seconds = meets ? MEETS : fights ? INTO : SAILS
      W.sails([then.at - 1, laneOf(then.at - 1)], [then.at, laneOf(then.at)], seconds, fights ? waits(then.fight, q.kind !== 'captain') : null, place)?.fit(hooks() ? rowed(hooked(lots()), lots()) : laid(R.see(s))) /* she comes to a place, and the eye comes down to it while she goes */; if (!fights) table.scene.voice.plays('map') /* what was heard at the stop stays behind */; table.scene.voice.sails(seconds, meets ? 'meets' : fights ? 'into' : 'on'); if (fights) goes(seconds + 0.02 /* the last picture of it is drawn */, `sailing dives${meets ? ' meets' : ''}`, {}, into); else { const next = then.place === 'fight' ? enter : comes; goes(seconds, `sailing${place ? ' dives' : ''}`, next === comes ? { at: (q) => { if (q > 0.7 && !near()) says() } } : {}, next, next) }
    }
    const took = calm ? null : takes(); s = then; keep(); if (took) goes(took.len, 'taking', took, off, then.place === 'fight' ? enter : () => { off(); W.now(); sailing.done() }); else off()
  }
  /** She has come to a stop. For a breath one sees her there and which it is, and only then its page is there: no press that was meant for the way counts for what lies there. (The lead, 2026-12-23: on a phone two hours went at a Cover before it was seen as one.) */
  function comes() { if (near()) return enter(); says(); goes(COMES, 'sailing', { end: () => sheet.querySelector('.come')?.remove() }, enter, enter, 300) }
  function says() {
    if (sheet.querySelector('.come')) return
    const q = R.stopAt(s), e = document.createElement('div'); e.className = 'come'; e.innerHTML = `<b>${STOPS[q.kind]}</b><span>${{ quiet: `${many(QUIET.watches, 'hour')} to spend`, yard: `${s.steel} steel to spend`, signal: esc(SIGNALS[q.signal]?.name) }[q.kind] ?? ''}</span>`; sheet.append(e); table.scene.voice.lands(q.kind)
  }
  /** What there is to see of what was taken, or null. */
  function takes() {
    const all = (sel) => [...sheet.querySelectorAll(sel)], one = (sel) => sheet.querySelector(sel), w = s.want, h = s.here, { come, places } = R.see(s).seats, deck = one('[data-road="view:deck"]'), sits = [...s.sits], [hull, steel, cards] = [one('.homes b').firstChild, one('.coin b').firstChild, deck.querySelector('b').firstChild]
    const lies = (key) => one(`.has [data-road="${key}"]`), kept = (id) => { const i = (h.finds ?? []).findIndex((f, k) => (f.card ?? f.part) === id && w.keep?.[k]); return i < 0 ? null : one(`.find:has([data-road="keep:${i}"])`) }, made = (html) => { const e = document.createElement('div'); e.className = 'pick'; e.innerHTML = html; const g = W.by && W.moored?.gets; return { from: e, at: g ? { getBoundingClientRect: () => ({ left: g[0], top: g[1], width: 0, height: 0 }) } : one('.answer.on') } } /* out of the place, where it stands there (places.js) */
    const lifted = (e) => { const from = document.createElement('div'), all = document.createElement('div'), own = sheet.currentCSSZoom ?? 1; from.className = 'pick'; all.className = 'cards'; all.style.display = 'block'; all.style.zoom = (e.currentCSSZoom ?? 1) / own; from.style.width = `${e.getBoundingClientRect().width / own}px`; all.append(e.cloneNode(true)); from.append(all); e.style.visibility = 'hidden'; return { from, at: e, refit: true } } // out of its list, which ends where the page does
    const hung = hooks() /* it has swung aboard already */, goes = come.filter((id) => !hung && !w.buys?.includes(id)).map((id) => { const i = come.indexOf(id), from = lies(`part:${h.one?.parts.indexOf(id)}`) ?? kept(id), to = one(`.berths [data-bay="${places[i]}"]`); to.classList.add('waits'); return { ...(from ? { from } : made(partFace(id))), to, how: 'bay', lands: () => { to.classList.remove('waits'); sits[places[i]] = id; herself(sits) } } })
    const got = [!hung && h.offer?.[w.card] && lies(`card:${w.card}`), ...(h.finds ?? []).map((f, i) => w.keep?.[i] && f.card && kept(f.card)), w.pick && SIGNALS[h.signal].choices[w.pick][2].card && made(face(h.card)), ...(R.stopAt(s).kind === 'quiet' ? all('.watches .done') : []), ...(calls() ? all('.cards .one.on').map(lifted) : [])].filter(Boolean)
    const is = R.see(s).then; let n = s.deck.length; for (const q of got) { const hands = q.dataset?.road?.startsWith('not:') && /^mend/.test(w.does[+q.dataset.road.slice(4)]); goes.push({ ...(q.at ? q : { from: q }), to: hands ? one('.homes .rooms') : deck, how: hands ? 'hull' : 'deck', lands: hands || q.refit || q.dataset?.road?.startsWith('not:') ? undefined : () => { cards.nodeValue = String(++n) } }) }
    if (w.one === 'crew' && !hung) goes.push({ from: lies('crew'), to: one('.homes .rooms'), how: 'hull' });
    let lights = s.hull; const up = is.hull > s.hull, marks = (up ? all('.homes i.heals') : all('.homes i.dims').reverse()).map((e) => ({ e, is: up ? 'on shuts' : '', n: () => { hull.nodeValue = String(lights += up ? 1 : -1) } }))
    const flies = new Set(goes.map((g) => g.from)), falls = (hung ? [] : all('.has .picks>*,.has .answer')).filter((e) => !flies.has(e) && !e.matches('.on'))
    if (!goes.length && !marks.length && !falls.length && is.steel === s.steel) return null
    herself(sits); all('.rd-top em').forEach((e) => e.remove()); return take(sheet, { goes, falls, marks, counts: is.steel === s.steel ? [] : [{ e: steel, from: s.steel, to: is.steel }], heard: table.scene.sound })
  }
  /** Something is seen for so many seconds by the clock of the map; then, or at any press, the end of it stands there. how: 'taking' goes on to `next`, and a press leaves that out as well. */
  let pressed = null // the press that is being answered: the one that sends her on is not one that ends her way
  function goes(seconds, how, { at, end } = {}, next = enter, skip = enter, least = 0) {
    const from = performance.now(), over = (then) => { sailing = null; W.stops(); end?.(); sheet.classList.remove(...cls); then() }, cls = how === 'taking' ? ['sailing', how] : how.split(' ')
    sheet.classList.add(...cls); for (const e of sheet.querySelectorAll('.tip,.beside')) e.hidden = true; sailing = { by: pressed, done: () => { if (performance.now() - from >= least) { table.scene.voice.cut(); over(() => { W.now(); skip() }) } } }; W.plays(seconds, at, () => over(next === enter ? () => { W.now(); enter() } : next))
  }
  function act(key) {
    const [what, arg] = key.split(':')
    if (what === 'view') { view = arg || null; return draw() }
    if (what === 'side') { if (swings) W.stops(); swings = dips = false; side = arg; return draw() }
    if (what === 'list') { list = arg || null; return draw() }
    if (what === 'lot') { again = lot === +arg && !again; lot = +arg; return draw() }
    if (key === 'early') return early()
    if (!R.legal(s).some((k) => k.key === key)) return; again = false
    const then = host ? host.step(key) : R.step(s, key).state; if (!then) return; if (key === 'sail') return sails(then)
    if (then.hull > s.hull) table.scene.voice.mends(then.hull - s.hull)
    if (what === 'refit' && !calm) welding = arg
    s = then; keep(); if (over && ![null, undefined, 'course'].includes(R.see(s).asks)) { hush = over; over = null } const hangs = near() && side === 'stop' && ['card', 'part', 'crew', 'none', 'place', 'pick', 'refit', 'strike', 'mend', 'clear', 'strip', 'keep', 'leave', 'buy', 'build', 'plates'].includes(what); if (what === 'look') side = 'stop'; if (forge() && (what === 'strike' || (what === 'build' && !R.legal(s).some((k) => k.key.startsWith('build') && !bought(k.key))))) list = null /* and what is for sale comes back */; if (hangs) swung(what, what === 'none' ? 'none' : arg); draw(); if (welding) welds(); welding = null
  }
  /** The stop that was ordered last, with the pointer still on it: it says nothing more while something on the page waits for an answer. (A fresh player, 2026-12-23: what is told of the captain lay over "Which card?", for which Go waits.) */
  let hush = null
  /** Go is pressed and something is still to be said: Go is heavy and stops (press.js), and what is asked for lights up once. (The lead, 2026-12-23: "let the thing that is asked for stir once when Go is pressed too early", and "Here nothing shakes".) */
  function early() {
    if (pressed?.type === 'keydown') table.balks(sheet.querySelector('.sail'))
    const at = wrecked() && phone && side === 'stop' ? { card: 0, one: 1, place: 1 }[R.see(s).asks] : lot; if (at !== undefined && (at !== lot || again)) { lot = at; again = false; draw() } // what is asked for hangs further along the beam
    const e = sheet.querySelector({ card: ':is(.has .picks,.hangs .rack)', one: ':is(.has .picks,.hangs .rack)', pick: ':is(.answers,.stand .rack)', refit: '.cards .all', strike: '.cards .all', place: '.berths,.bays', course: '.odd' }[R.see(s).asks]); if (!e) return
    e.classList.remove('stirs'); void e.offsetWidth; e.classList.add('stirs')
  }
  const taped = () => { const m = s?.log.at(-1)?.match; return m?.keys?.length ? R.replay(m) : null }
  /** Every wound of the run (../shadow/wounds.mjs), the last one last, and at which stop. What an older build has not kept by whom is a wound somewhere on her, without a word. */
  const wounds = () => s.log.flatMap((q) => (q.hurt ?? (q.id && q.before > q.left ? [{ n: q.before - q.left, at: [((q.act * 5 + q.at * 3) % 7) - 3, q.at % 2 ? 1 : -1] }] : [])).map((h) => ({ ...h, stop: q })))
  /** Who did it, as he reads it at the hole: what it was, and of a captain's whose. */
  const did = ({ by, stop: q }) => { const it = { gun: 'guns', ram: 'ram', rubble: 'rubble' }[by] ?? words.kinds?.[by]?.name ?? by; return by === 'rubble' ? 'Rubble' : q.kind === 'fight' ? it : `${who(q.id).name}, his ${it}` }
  const stopOf = (q) => `Act ${q.act + 1}, ${q.kind === 'end' ? 'the end' : `stop ${q.at}`}`
  /** Which of them have a word: the last one, then the hardest, and nobody twice at one stop. */
  function named(all, lost) { const burns = lost ? all.length - 1 : -1, had = new Set(); return [burns, ...all.keys()].filter((i, k) => i >= 0 && (!k || i !== burns)).sort((a, b) => (b === burns) - (a === burns) || all[b].n - all[a].n || b - a).filter((i) => { const { by, stop: q } = all[i], key = `${by} ${q.act} ${q.at}`; return by && !had.has(key) && had.add(key) }).slice(0, phone ? 6 : 8) } // of a phone's six the three that have the best places (after.js, lays)
  let holes = null // where each hole is in the window, and where she is
  const lay = () => { const box = root.querySelector('.ends .holes'); if (box && holes) lays(box, ...holes, phone) }
  /** The run is over: she herself as it has left her, every wound at its place (after.js). How far she came, what killed her, and how to begin again. What she had with her is one press away. */
  function ends() {
    hide(); const past = toy.over(table.state) ? null : taped(); if (past) { begins = true; table.begin(past.at(-1).state) } // the page was opened again since: she lies as that match left her
    table.scene.voice.plays(s.end === 'won' ? 'title' : 'wreck')
    const him = toy.over(table.state) && table.seen.him, fights = s.log.filter((q) => q.id && q.left && !q.away).length, small = s.fighting && s.at <= rows() && !him ? `: ${esc(fight(s.fighting).name)}` : '', lost = s.end === 'lost', all = wounds()
    table.ends(`<h2>${lost ? 'She is beaten.' : 'She is through.' /* the lead, 23 December: "All three gaps are open" named something no player had read of */}</h2>${lost ? `<p class="fell">${esc(table.felled())}</p>` : ''}<p>${lost ? `${him && s.at > rows() ? actOf(s.act) : esc(where(s))}${small}.${him ? ` ${esc(him.name)} had ${him.hull} of ${him.hullMax} hull left.` : ''}` : `${esc(ACTS.at(-1).name)} lies behind her. ${s.hull} of ${s.of} hull left.`} ${many(fights, 'fight')} won.</p>
      <div class="holes" data-over="${phone ? 0.15 : 0.27}" data-under="${phone ? (lost ? 0.68 : 0.86) : 0.79}" data-most="${phone ? 3 : 8}"><svg></svg>${named(all, lost).map((i) => `<p data-hole="${i}" class="${lost && i === all.length - 1 ? 'burns' : ''}"><small>${stopOf(all[i].stop)}</small><b>${esc(did(all[i]))}</b></p>`).join('')}</div>
      <div class="row last"><button data-road="new" class="go">New run<small>${s.hard === 'hard' ? 'Hard' : 'Regular'}</small></button>${host ? '' : '<button data-road="same">The same run again</button>'}${table.review ? '<button data-do="review">Look back<small>The last match</small></button>' : ''}<button data-road="had">What she had<small>${many(s.deck.length, 'card')}, ${many(s.parts.length, 'part')}</small></button></div>`,
    { after: s.end, opens: lay, stage: (stage, leaves) => after(stage, { wounds: all, missing: s.of - s.hull, lost, leaves: () => { holes = null; leaves() }, tells: (...at) => { holes = at; lay() } }) })
  }
  const where = (q) => `${actOf(q.act)}, ${q.at > ACTS[q.act].rows ? endName(q) : q.at ? `stop ${q.at} of ${ACTS[q.act].rows}` : 'before the first stop'}`
  /** hard: as the menu has it. seed: null for a new one. */
  function start(hard, seed = null) { if (host) return host.again(); table.skip(); if (root.matches('.last')) table.passes(); s = R.start(seed ?? 1 + Math.floor(Math.random() * 1e6), hard); shut = false; on = true; draws = true; keep(); root.querySelector('.tb-panel').hidden = true; if (W && !W.gone) table.scene.home(); enter() }

  // What a card says in full: a pointer over it (road.css), or a finger that is held on it as long as phones have it, and then the press chooses nothing.
  let holds = null
  const lets = () => { if (!holds) return; clearTimeout(holds.t); holds.card.classList.remove('up'); holds.card.parentElement.style.height = ''; holds = null }
  /** A finger that was let go where it lay leaves the card open, so one sees why nothing was chosen; the next press on it chooses it, and one anywhere else puts it back. (The lead, 2026-12-23, after a fight by finger.) */
  let spoke = false // this press has opened a card, and is no other press besides
  sheet.addEventListener('pointerdown', (e) => {
    const card = e.pointerType !== 'mouse' && e.target.closest('.card:has(.all)'); spoke = false; if (card && holds?.card === card) return; lets()
    const part = e.pointerType !== 'mouse' && !sailing && e.target.closest('.hang[data-part]:not(:disabled,.on)'); if (part) sinks = setTimeout(() => { spoke = true; dives?.(); hangs(part) }, HOLD) // for as long as the finger lies on it one sees where it would stand, and nothing is taken by that
    if (card) holds = { card, x: e.clientX, y: e.clientY, t: setTimeout(() => { spoke = true; const at = card.parentElement; at.style.height = `${at.offsetHeight}px`; card.classList.add('up') }, HOLD) }
  })
  let sinks = 0; for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { if (!sinks) return; clearTimeout(sinks); sinks = 0; if (sheet.querySelector('.hangs.seats') && would) { would = null; draw() } })
  sheet.addEventListener('pointerup', (e) => { if (holds && !(spoke ? Math.hypot(e.clientX - holds.x, e.clientY - holds.y) < 12 : holds.card.matches('.up'))) lets() }); sheet.addEventListener('pointercancel', lets)
  sheet.addEventListener('contextmenu', (e) => { if (holds || sinks) e.preventDefault() })
  for (const k of ['click', 'keydown']) addEventListener(k, (e) => (pressed = e), true)
  let passes = false /* the finger came down while she was still on her way: what it lies on when it is lifted is not taken, even if she has arrived by then */; addEventListener('pointerdown', () => { passes = !!sailing }, true); addEventListener('keydown', () => { passes = false }, true)
  root.addEventListener('click', (e) => {
    if (sailing?.by === e) return
    if (spoke) { spoke = false; e.stopPropagation(); return }
    if (sailing) { e.stopPropagation(); e.preventDefault(); return sailing.done() } // any press shows the end, and does nothing else
    if (passes) { passes = false; e.stopPropagation(); return }
    if (e.looked) return // a finger's first tap on a card of a list shows it (list.js)
    if (phone && !sheet.hidden) { const q = e.target.closest('[data-shows]'); beside(q); if (q?.matches('.rd-top *')) return } // the first tap on a name shows it, and Go decides
    const at = phone && e.target.closest('[data-stop]')?.dataset.stop; if (at) { over = at; tip() } // a tap says what it is, and orders it where it can be ordered
    const who = !phone && e.target.closest('.stop:is(.captain,.end):not([data-road])')?.dataset.stop; if (who) { view = `him.${R.stopAt(s, ...who.split('.').map(Number)).id}`; return draw() }
    const b = e.target.closest('[data-road]'); if (!b || b.disabled) return
    const key = b.dataset.road
    if (key === 'ends') return ends(); if (key === 'had') return table.open(page(`What she had: ${many(s.deck.length, 'card')}`, 'data-road="ends"', 'deck', listed(s)), 'spreads'); if (key === 'new') return start(table.choice.hard); if (key === 'same') return start(s.hard, s.seed); if (key === 'on') { on = true; keep(); root.querySelector('.tb-panel').hidden = true; return enter() }
    if (key) act(key)
  })
  addEventListener('resize', () => { sailing?.done(); if (sheet.hidden || !W || W.gone) return; W.fit(room()); draw() })
  sheet.addEventListener('scroll', more, true)
  sheet.addEventListener('pointerover', (e) => { if (phone || e.target === sheet) return /* a finger does not hover, and the pages were just drawn anew under a pointer that rests */; const k = e.target.closest('[data-stop]')?.dataset.stop ?? null; if (k && k === hush) return; hush = null; if (k !== over && e.pointerType !== 'touch') { over = k; tip() } })
  sheet.addEventListener('pointerover', (e) => { if (phone || e.pointerType === 'touch') return; const q = e.target.closest('[data-shows]'); if ((q?.dataset.shows ?? null) !== looks || q) beside(q) })
  sheet.addEventListener('pointerover', (e) => { if (!phone && e.pointerType !== 'touch' && s.place === 'stop') hangs(e.target.closest(':is(.has,.berths,.hangs) [data-road]')) })
  sheet.addEventListener('pointerover', (e) => { if (!phone && e.pointerType !== 'touch') W?.moored?.points(+(e.target.closest('.hang')?.dataset.i ?? -1)) })
  addEventListener('keydown', (e) => {
    if (sheet.hidden || !root.querySelector('.tb-panel').hidden || e.metaKey || e.ctrlKey || e.altKey) return
    e.stopImmediatePropagation()
    if (sailing) return e.repeat || sailing.by === e ? undefined : sailing.done()
    if (e.key === 'Escape') { if (view) { view = null; return draw() } if (forge() && list) return act('list:'); return table.menu() }
    if (/^c$/i.test(e.key) && over && !view) { const q = R.stopAt(s, ...over.split('.').map(Number)); if (q.id && q.kind !== 'fight') { view = `him.${q.id}`; return draw() } }
    if (e.key === 'Enter') { e.preventDefault(); if (e.repeat) return /* a key held down goes on once */; const b = sheet.querySelector('.sail'); if (!b.disabled) act(b.dataset.road); return }
    const n = Number(e.key), all = [...sheet.querySelectorAll('.has .pick,.hang,.cards .one[data-road]')]; if (n >= 1 && all[n - 1] && !all[n - 1].disabled) act(all[n - 1].dataset.road)
  }, true)

  return {
    /** The line in the menu. */
    line: () => { const live = s && !s.end; return `<h3>The run</h3><div class="row">${live ? '<button data-road="on" class="go">Back to the run</button>' : ''}<button data-road="new"${live ? '' : ' class="go"'}>New run</button></div><p class="about">${shut ? 'The saved run is from an older version and does not open any more. ' : ''}${live ? `${esc(where(s))}, ${s.hull} of ${s.of} hull. A new run ends this one.` : 'Three acts, each with a map of its own and an end.'}</p>` },
    /** The table begins a fight: true if it is the run's. Any other one leaves the run as it stands. */
    begins: () => { const mine = begins; begins = false; if (!mine) { hide(); if (on) { on = false; keep() } } return mine },
    /** One order of a fight for who holds the run: false where it was refused, and then it is not played here either. */
    plays: (key) => !host || !on || s.place !== 'fight' || !!host.step(key),
    /** Whether an order may be taken back: who holds the run takes it back first. */
    undoes: () => !host || !on || s.place !== 'fight' || host.undo(),
    /** The run as its holder has it now: another one was begun, or the lesson is over. was: the run had the table before the lesson. */
    /** learned: out of the lesson, so the eye goes up from her there. */
    back: (was = false, learned = false) => { if (root.matches('.last') && !table.scene.flying) table.passes(); if (host) held(); else if (was) { on = true; keep() } else return false; root.querySelector('.tb-panel').hidden = true; if (W && !W.gone && s.at === 0) table.scene.home(); if (learned && !calm && s.place !== 'fight') fought = 'lesson'; enter(); return true },
    /** After every order. Who holds the run is past a fight as soon as it is over; here its end has still to be seen (`landed`). */
    keep: (fight, events) => { if (!on || s.place !== 'fight') return; if (!host) { s = R.stands(s, fight, false, events); return keep() } const is = host.run(); if (is.place === 'fight') s = is },
    /** The pictures that are wanted first, while the chart is up: what lies at this stop, then what the stops ahead carry. */
    pics: () => { const of = (q) => [...sheet.querySelectorAll(q)].map((e) => e.dataset.pic); return sheet.hidden ? null : [...of('.has [data-pic]'), ...of('.stop:not(.past) [data-pic]'), ...s.deck.map((id) => words.cards?.[id]?.pic ?? id)] }, // and her deck, before it is dealt
    title: () => (on && s.place === 'fight' ? `${s.at > rows() ? endName(s) : `Act ${s.act + 1}, stop ${s.at} of ${rows()}`}, turn` : null),
    /** The fight she is in, order by order, as far as the run has kept it: nothing where that does not come to what stands there now, for these rules may be other ones. */
    had: () => { const all = s.match?.keys?.length ? R.replay(s.match) : []; return all.length && JSON.stringify(all.at(-1).state) === JSON.stringify(s.fight) ? all : [] },
    /** The last match as the run has kept it, order by order: for looking back when the page was opened again since. */
    tape: taped,
    /** The match that is on the table was the last of the run. */
    ended: () => on && !!(host ? host.run() : s.place === 'fight' ? R.stands(s, table.state, true) : s).end,
    /** The end of a fight has been seen. */
    landed: () => { if (!on) return false; if (s.place !== 'fight') { if (s.end) ends(); return true } // the menu was closed at a stop, or after the last page
      const lie = calm ? [] : table.scene.wrecks(); s = host ? host.run() : R.stands(s, table.state, true); meets(); draws = s.at === 0; fought = !calm && !s.end; keep(); enter(); if (!s.end && s.here.won?.steel) gathers(lie, s.here.won.steel); return true },
    /** Where he left off, when the page is opened again. */
    open: () => { if (on) enter() },
    /** She is on her way, or what was taken is. */
    get moves() { return !!sailing },
    get state() { return s }, set state(q) { s = q; on = true; keep(); enter() }, get on() { return on }, act, rules: R,
  }
}
