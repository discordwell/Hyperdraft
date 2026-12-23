// The pages of the road she sails (../../run/road.mjs) round the fights of this table: the chart, the stops, and the way from one to the next. table.js has one hook for it, `makeRoad`, and plays the fights.
// The sheet lies over the whole table while she is not fighting. Above is the chart, from her quay on the left to the wall on the right: the water and she herself are chart.js, on the board's own stage, and the marks lie over it here.
// Below, where the cards of a fight lie, is what this stop has, and where End turn stands is the one button that goes on.
// Every number and every price is read from the rules; what is said here is only words. Saved at every step, in the browser.
// table.host: who holds the run when this page stands in the shell (../../../client/play.tsx). Then it is asked for every step and no run is written down here.
import { fresh, leaves as left, road } from '../../run/road.mjs'
import { choice, FIGHT, HARD, LEFT, PROMISES, QUIET, REGULAR, STOPS, TAKEN_BACK, told, WALL, WORKS, WRECK } from '../../run/table.mjs'
import { PLACES, WHO, WORDS as SAID, YOU } from '../../run/words.mjs'
import { CHAIN, chart as water } from './chart.js'
import { mark } from './marks.js'
import { along, heard, meets, met, says as tells, unread } from './voices.mjs'
import CSS from './road.css?inline'

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`
const RARE = { plain: '', seldom: 'uncommon', old: 'rare' }, SAILS = 2100, calm = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches // milliseconds she takes to the next stop
const thousands = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ')

/** table: what mountTable gives. toy, words: the toy's. begin(fight): the table plays it. */
export function makeRoad(table, toy, words) {
  const { host } = table
  const R = road(toy), T = toy.ROAD, KEY = `broadside.road.${words.title ?? ''}`, { root } = table, phone = root.classList.contains('phone')
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }))
  const sheet = document.createElement('div'); sheet.className = 'road'; sheet.hidden = true; root.append(sheet)
  let s = null, on = false, begins = false, told1 = '' /* why a saved road could not be opened */, over = null /* what the pointer is on: 'at.lane' */, view = null /* a page over the chart: 'deck' */, sailing = null, draws = false /* the eye has still to draw back from her quay */, side = 'stop' /* on a phone: the stop, or the chart */
  let past = { people: 0, drawer: null, captains: 0, stoves: 0 /* the most goodwill that a road has left at the wall */, told: {} /* how far the lines said under way have come */ }

  // ------------------------------------------------ kept in the browser
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...(host ? {} : { s, on }), past, met: [...met], heard: [...heard] })) } catch {} }
  try { const was = JSON.parse(localStorage.getItem(KEY)); if (was) { past = { ...past, ...was.past }; for (const [m, q] of [[met, was.met], [heard, was.heard]]) for (const [k, v] of q ?? []) m.set(k, v); if (was.s && !host) { const why = R.opens(was.s); if (why) told1 = { rules: 'its rules have changed', cards: 'a card in it is gone', parts: 'a part in it is gone', fights: 'a fight in it is gone' }[why]; else { s = was.s; on = !!was.on && !s.end } } } } catch {}

  const held = () => { s = host.run(); past = { ...past, ...host.past() }; on = true; draws = s.at === 0 && !Object.keys(s.want).length }; if (host) held()

  // ------------------------------------------------ words
  const card = (id) => words.cards?.[id] ?? { name: id, text: '' }, part = (id) => words.parts?.[id] ?? words.cards?.[id] ?? { name: id, text: '' }, fight = (id) => { const l = R.lineup(id); return { name: l.name, about: (s?.hard === 'hard' && l.hard || l).about } }
  const plainOf = Object.fromEntries(Object.entries(T.drilled).map(([a, b]) => [b, a])), rarity = (id) => RARE[T.cards[plainOf[id] ?? id]?.[1]] ?? ''
  const trade = (i) => `<b class="t${i}">${esc(T.trades[i])}</b>`
  /** The words of a card. Of a drilled one what is new is marked; where nothing is new, something that held it back is gone, and that is struck out. */
  function text(id) {
    if (!plainOf[id]) return esc(card(id).text)
    const all = fresh(card(plainOf[id]).text, card(id).text), mark = all.some(([, how]) => how > 0) ? 1 : -1, tag = mark > 0 ? 'ins' : 'del', words = all.filter(([, how]) => how >= 0 || mark < 0)
    return words.map(([w, how], i) => `${how === mark && words[i - 1]?.[1] !== mark ? `<${tag}>` : ''}${esc(w)}${how === mark && words[i + 1]?.[1] !== mark ? `</${tag}>` : ''}`).join(' ')
  }
  const face = (id, more = '') => { const w = card(id); return `<div class="card${w.text.length > 66 ? ' long' : ''}${plainOf[id] ? ' drilled' : ''}" data-pic="${esc(w.pic ?? id)}" style="--tone:${w.tone ?? '#7f8ea8'}"><header>${esc(w.name)}</header><p>${text(id)}</p><footer>${esc(w.goes ?? '')}${more}</footer></div>` }
  const partFace = (id, more = 'On her deck') => { const w = part(id); return `<div class="card part" data-pic="${esc(w.pic ?? id)}"><header>${esc(w.name)}</header><p>${esc(w.text)}</p><footer>${more}</footer></div>` }
  const nameOf = (q) => (q.kind === 'fight' ? `the fight, ${T.trades[q.trade].replaceAll(' ', '\u00a0')}` : q.kind === 'hard' ? `the hard fight, ${fight(q.id).name}` : { hail: 'whoever hails her', wreck: 'the wreck', quiet: 'quiet water', works: 'the Works' }[q.kind])

  /** What a stop gives, and how: chosen, given, answered, found, spent or bought. Nothing about what goes well with what. First who is there, then one column for each thing. */
  function gives(q, near) {
    const row = (how, what) => `<p><i>${how}</i>${what}</p>`, is = (name, more = '', who = '') => `<div><h3>${name}${more ? ` <span>${more}</span>` : ''}</h3>${who ? `<p class="who">${who}</p>` : ''}</div>`
    const mends = s.hard === 'hard' ? 0 : REGULAR.mended, pay = ({ goodwill, mended }) => row('Paid', `${goodwill} goodwill for each district still at work. ${many(mends || mended, 'district')} mended.`), says = (id) => `${esc(fight(id).name)}. ${esc(fight(id).about)}`
    if (q.kind === 'fight') return `${is('Fight', trade(q.trade), near ? says(q.id) : '')}${row('Chosen', `One card of three, or none: two of ${trade(q.trade)}, one of another trade. Three others for ${FIGHT.again.price} goodwill.`)}${pay(FIGHT)}`
    if (q.kind === 'hard') return `${is('Hard fight', '', says(q.id))}${row('Given', q.part ? `<b>${esc(part(q.part).name)}</b>, a part, or none. ${esc(part(q.part).text)}` : 'No part: its deck is empty.')}${row('Given', 'One card, uncommon or rare, or none.')}${pay(HARD)}`
    if (q.kind === 'hail') { const id = T.ships[STOPS[q.hail].ship]; return `${is('Somebody hails her')}${row('Answered', `Every answer says its price, and one costs nothing. With one of them ${esc(card(id).name)} come${/s$/.test(card(id).name) ? '' : 's'} along.`)}${row(esc(card(id).name), `A small ship for your deck. ${esc(card(id).text)}`)}` }
    if (q.kind === 'wreck') return `${is('A wreck')}${row('Found', `One thing, unseen: a rare card (${WRECK.odds.old} in 100), a part (${WRECK.odds.machine}), or spares, which mend ${many(WRECK.spares, 'district')} (${WRECK.odds.spares}).`)}${row('Further in', `A second thing for ${many(WRECK.looks[1], 'district')}, a third for ${WRECK.looks[2]}.`)}`
    if (q.kind === 'quiet') return `${is('Quiet water')}${row('Spent', `${QUIET.watches} watches: mend ${many(QUIET.mend.districts, 'district')} (${QUIET.mend.watches})${s.deck.includes('petition') ? `, answer a petition (${QUIET.answer.watches})` : ''}${Object.keys(T.drilled).length ? `, drill a card (${QUIET.drill.watches})` : ''}, let them out on the ice for ${QUIET.ice.goodwill} goodwill (${QUIET.ice.watches}).`)}`
    if (q.kind === 'works') return `${is('The Works')}${row('Bought', `Up to three parts, ${WORKS.price.small} or ${WORKS.price.great} goodwill each. One card struck from the deck, ${WORKS.strike + WORKS.more * s.struck}.`)}${q.way ? row('Bought', `<b>${esc(part(q.way).name)}</b>, a new way to move, ${WORKS.page} goodwill. ${esc(part(q.way).text)}`) : ''}`
    if (q.kind === 'chain') return `${is('The Chain', '', `The last fight of the Harbor: ${esc(R.HARBOR.end)}. ${esc(fight(s.chart.last).about)}`)}${row('Then', 'The first wall.')}`
    return `${is('The first wall')}${row('Given', `${s.hard === 'hard' ? 'Half of what she has lost comes back' : 'Every district she has lost comes back'}, and ${WALL.districts} more than she ever had.`)}`
  }

  const picOf = (q) => { const id = q.part ?? q.way ?? (q.hail && T.ships[STOPS[q.hail].ship]), w = id && (q.hail ? card(id) : part(id)); return id && (w.pic ?? id) }
  // ------------------------------------------------ the chart
  let W = null // the water, while it has the stage
  /** The part of the page the chart has: left, top, right, bottom. */
  const room = () => (phone ? [4, 40, innerWidth - 4, innerHeight - 124] : [10, 98, innerWidth - 10, innerHeight - 336])
  /** The water has the stage. True when it has just come there. */
  function floats() { if (W && !W.gone) return false; table.scene.lend((stage) => (W = water(stage, { rows: R.HARBOR.rows, calm, phone, shows: () => sheet.classList.remove('unseen') }))); W.fit(room()); return true }
  /** Where a stop stands on the page, in pixels. */
  const spot = (at, lane = 1) => W.px(at, at === 0 || at > R.HARBOR.rows ? 1 : lane).map(Math.round)
  const laneOf = (at) => (at > R.HARBOR.rows ? 1 : at ? s.way[at - 1] ?? 1 : 1)
  /** Every stop she can still come to: 'at.lane'. With `from` the ones she can come to from there. */
  function reach(from) {
    const out = new Set(), rows = R.HARBOR.rows, go = (at, l) => { const k = `${at}.${l}`; if (out.has(k)) return; out.add(k); if (at < rows) for (const n of next(at, l)) go(at + 1, n) }
    for (const [at, l] of from) go(at, l)
    return out
  }
  /** The lanes from a stop to the row after it. */
  const next = (at, l) => (at === 0 ? s.chart.rows[0].map((_, i) => i) : at >= R.HARBOR.rows ? [] : s.chart.rows[at].map((_, i) => i).filter((n) => n === l || (n === l + 1 && s.chart.cross[at - 1][l] === 1) || (n === l - 1 && s.chart.cross[at - 1][l - 1] === -1)))
  function chart(v) {
    const { course: c } = v, rows = R.HARBOR.rows, here = [s.at, laneOf(s.at)], line = (a, b, cls) => { const d = W.way(a, b, a === here).map((p) => p.map(Math.round).join(' ')).join('L'); return `<path class="case" d="M${d}"/><path class="${cls}" d="M${d}"/>` }
    const to = c.next === null ? null : [s.at + 1, c.next], then = c.after === null || !to ? null : [s.at + 2, c.after]
    const can = reach(then ? [then] : to ? (s.at + 1 >= rows ? [to] : c.afters.map((l) => [s.at + 2, l])) : c.nexts.map((l) => [s.at + 1, l]))
    let lines = ''; const lanes = [], lane = (from, to, how = 0.8) => lanes.push({ from, to, plain: how })
    for (let at = 0; at <= rows; at++) for (const l of at ? [0, 1, 2] : [1]) for (const n of at === rows ? [1] : next(at, l)) lane([at, l], [at + 1, n], (at > s.at ? can.has(`${at}.${l}`) : at === s.at && l === laneOf(at)) && (at === rows || can.has(`${at + 1}.${n}`) || at === s.at) ? 1 : 0.12)
    lane([rows + 1, 1], [rows + 2, 1], 1)
    if (to) lines += line(here, to, `way under${c.back ? ' back' : ''}`); else if (s.at < rows) for (const l of c.nexts) lines += line(here, [s.at + 1, l], 'way may')
    if (s.at === rows && s.place === 'stop') lines += line(here, [rows + 1, 1], 'way under')
    if (to && s.at + 1 < rows) for (const l of c.afters) lines += line(to, [s.at + 2, l], `way ${then?.[1] === l ? 'then' : 'may'}`)
    const stops = [`<div class="stop quay${s.at === 0 ? ' here' : ''}" style="left:${spot(0)[0]}px;top:${spot(0)[1]}px"><span>Her quay</span></div>`]
    s.chart.rows.forEach((row, r) => row.forEach((q, l) => {
      const at = r + 1, k = `${at}.${l}`, isNext = at === s.at + 1, isAfter = at === s.at + 2 && c.afters.includes(l) && c.next !== null, may = s.place === 'stop' && ((isNext && c.nexts.includes(l)) || isAfter), mine = to && isNext && c.next === l, dear = may && isNext && s.ordered !== null && l !== s.ordered, chosen = then && at === s.at + 2 && c.after === l
      const cls = [q.kind, at === s.at && s.way[r] === l && 'here', at < s.at && s.way[r] === l && 'been', at <= s.at && s.way[r] !== l && 'past', mine && 'next', chosen && 'after', may && !mine && !chosen && (dear ? 'alter' : 'may'), at > s.at && !can.has(k) && !mine && !(isNext && !to) && !isAfter && !may && 'far'].filter(Boolean).join(' '), [x, y] = spot(at, l)
      const carries = q.kind === 'fight' ? T.trades[q.trade] : q.kind === 'hail' ? card(T.ships[STOPS[q.hail].ship]).name : q.part ? part(q.part).name : q.way ? part(q.way).name : ''
      stops.push(`<button class="stop ${cls}" data-stop="${k}"${may ? ` data-road="${isNext ? 'next' : 'after'}:${l}"` : ''} style="left:${x}px;top:${y}px">${mark({ ...q, pic: picOf(q) })}<span>${{ fight: 'Fight', hard: 'Hard fight', hail: 'A hail', wreck: 'Wreck', quiet: 'Quiet water', works: 'The Works' }[q.kind]}</span>${carries ? `<em class="${q.kind === 'fight' ? `t${q.trade}` : ''}">${esc(carries)}</em>` : ''}${dear && !mine ? `<em class="dear">${phone ? '' : 'Instead: '}${many(TAKEN_BACK.petitions, 'petition')}</em>` : ''}</button>`)
    }))
    const [cx, cy] = W.px(rows + 1, 1, CHAIN).map(Math.round), [lx, ly] = W.px(rows + 2, 1, 160).map(Math.round)
    stops.push(`<button class="stop chain${s.at === rows + 1 ? ' here' : ''}" data-stop="${rows + 1}.1" style="left:${cx}px;top:${cy}px"><span>${esc(R.HARBOR.end)}</span></button>`, `<button class="stop wall" data-stop="${rows + 2}.1" style="left:${lx}px;top:${ly}px"><span>The first wall</span></button>`)
    W.paint(lanes, Array.from({ length: s.at + 1 }, (_, at) => [at, laneOf(at)])); W.lies(...here, to ?? (s.at === rows ? [rows + 1, 1] : null))
    return `<div class="chart"><svg>${lines}</svg>${stops.join('')}<div class="tip" hidden></div></div>`
  }

  // ------------------------------------------------ what she is, along the top
  function head(v) {
    const t = v.then, homes = Array.from({ length: Math.max(s.of, t.of) }, (_, i) => `<i class="${i < Math.min(s.districts, t.districts) ? 'on' : i < s.districts ? 'goes' : i < t.districts ? 'comes' : ''}"></i>`).join(''), more = (a, b) => (a === b ? '' : `<em class="${b > a ? 'up' : 'down'}">${b}</em>`), letters = t.deck.filter((c) => c === 'petition').length
    return `<header class="rd-top"><button data-do="menu">Menu</button><div class="homes" title="Her districts"><span>${homes}</span><b>${s.districts}${more(s.districts, t.districts)}</b><small>of ${s.of} districts</small></div><div class="coin"><u></u><b>${s.goodwill}${more(s.goodwill, t.goodwill)}</b><small>goodwill</small></div><button data-road="view:deck" class="${view === 'deck' ? 'on' : ''}"><b>${t.deck.length}</b> cards${letters ? `<small>${many(letters, 'petition')}</small>` : ''}</button><div class="bolts">${[...t.parts, ...t.ways].map((id) => `<span data-part="${esc(id)}">${esc(part(id).name)}</span>`).join('') || '<small>no parts yet</small>'}</div>${t.promises.length ? `<div class="vows">Promised: ${t.promises.map((p) => esc(PROMISES[p].name)).join(', ')}</div>` : ''}${phone ? `<nav>${[['stop', 'This stop'], ['chart', 'The chart']].map(([k, t]) => `<button data-road="side:${k}" class="${side === k ? 'on' : ''}">${t}</button>`).join('')}</nav>` : s.people ? `<div class="people"><b>${thousands(s.people)}</b> <small>people picked up</small></div>` : ''}</header>`
  }

  // ------------------------------------------------ what lies at this stop
  const pick = (key, html, is, cls = '') => `<button class="pick${is ? ' on' : ''} ${cls}" data-road="${esc(key)}"${R.legal(s).some((k) => k.key === key) ? '' : ' disabled'}>${html}</button>`
  const none = (title, line) => `<div class="card none"><header>${title}</header><p>${line}</p></div>`
  const here = () => [s.seed, s.at, s.place].join()
  const spoken = (says) => says.map(([who, what, when], i) => { const is = says.findIndex((q) => q[0] === who) === i && meets(who, here()); return `<p class="says"><b>${esc(who)}</b>${is ? `<i>, ${esc(is)}:</i>` : ''} ${when ? `<i>${esc(when)}</i> ` : ''}${esc(what)}</p>` }).join('')
  let overheard = null // what somebody had just said in the fight when this page came up over it
  /** What is said to an answer. Somebody in it who has not spoken before, at this stop either, is named there too. */
  const answer = (id, what) => { const { says, answers } = SAID[id]; return `<p class="then">${esc(answers[what].then).replace(/\b(Una|Teo|Sabine|Kit)(?=: &quot;)/, (n) => { const who = Object.keys(WHO).find((k) => k.startsWith(n)), is = !says.some((q) => q[0] === who) && meets(who, here()); return is ? `${n}, ${is}` : n })}</p>` }
  const people = (id) => `<p class="place">${esc(SAID[id].place)}</p>${spoken(SAID[id].says)}`
  /** What the fight has brought, her districts first: every one still at work pays. */
  function won({ left, goodwill, mended, petition, people }) {
    const each = goodwill / Math.max(1, left)
    return `<div class="won"><h2>They are beaten</h2><div class="pays">${Array.from({ length: s.of }, (_, i) => `<i class="${i < left ? 'on' : ''}"><u>${i < left ? `+${each}` : ''}</u></i>`).join('')}</div><p><b>${left} ${left === 1 ? 'district is still at work, and it pays' : 'districts are still at work, and they pay'} ${goodwill} goodwill.</b>${left < s.of ? ` ${s.of - left} ${s.of - left === 1 ? 'is lost and pays' : 'are lost and pay'} nothing.` : ''}</p><p>${mended ? `${many(mended, 'district')} mended since. ` : ''}${thousands(people)} people picked up.${s.log.filter((q) => q.left > 0).length === 1 ? ' They move in, and they stay aboard for every captain after you. They buy nothing.' : ''}</p>${overheard ? `<p class="says">${overheard.html}</p>` : ''}${petition ? '<p class="bad">Half of her is out of work, and somebody there has written: a petition is in your deck. It does nothing there, until quiet water answers it.</p>' : ''}</div>`
  }
  /** Under a card its trade, as the chart has promised it, and whether it is rare. */
  const ofTrade = (id) => { const [i] = T.cards[plainOf[id] ?? id] ?? []; return i === undefined ? '' : `<span class="of">${trade(i)}${rarity(id) ? `, <b class="rare ${rarity(id)}">${rarity(id)}</b>` : ''}</span>` }
  const offers = (list, more = '') => `<div class="picks">${list.map((id, i) => pick(`card:${i}`, face(id) + ofTrade(id), s.want.card === i)).join('')}${more}${pick('card:none', none('None', LEFT.order), s.want.card === null)}</div>`
  function price([costs, gives], { part: p, card: c } = {}, early = null) {
    const t = told([costs, gives]), first = costs.now === 'first' && early ? ` ${early.at ? `That costs ${many(early.at, 'district')} before your first order.` : early.end ? `Whoever is there already fires at the end of your first turn: ${many(early.end, 'district')}, if you stop nothing.` : 'They are a turn further on before your first order.'}` : '', ship = gives.ship && T.ships[gives.ship], what = ship ? `<b>${esc(card(ship).name)}</b> along. ${esc(card(ship).text)}` : gives.machine && p ? `<b>${esc(part(p).name)}</b>. ${esc(part(p).text)}` : gives.order && c ? `${esc(t.gives)} <b>${esc(card(c).name)}</b>${plainOf[c] ? ', drilled' : ''}, in your first hand. ${text(c)}` : esc(t.gives)
    return `<p class="costs${Object.keys(costs).length ? '' : ' free'}"><i>Costs</i> ${esc(t.costs)}${first}</p><p class="gives"><i>Gives</i> ${what}</p>`
  }
  /** Chips of the deck, one for each kind of card. */
  const chips = (key, ids, is, more = () => '') => `<div class="chips">${ids.map((id) => `<button data-road="${key}:${esc(id)}" class="${is(id) ? 'on' : ''}" style="--tone:${card(id).tone ?? '#7f8ea8'}"${R.legal(s).some((k) => k.key === `${key}:${id}`) ? '' : ' disabled'}>${esc(card(id).name)}${plainOf[id] ? ' <small>drilled</small>' : ''}${more(id)}</button>`).join('')}</div>`
  const crowd = (v) => (v.crowded ? `<div class="crowd"><p><b>There is no place for it.</b> Which one goes?</p>${chips('off', [...new Set([...s.parts, ...s.ways])], (id) => s.want.off?.includes(id))}</div>` : '')
  const said = (id) => { const [name, place, ...more] = PLACES[id]; return `<h2>${esc(name)}</h2><p class="place">${esc(place)}</p>${more.map((q) => `<p>${esc(q)}</p>`).join('')}` }
  const PAGES = {
    desk: () => [`<p>${esc(YOU(past.captains)).replace(/^.*? captain/, '<b>$&</b>')}${past.people ? ` The ${thousands(past.people)} people picked up before you are still aboard.` : ''}</p>${people('bell')}`, `<h3>One of the three, in your first hand, or none${s.here.offer.some((id) => plainOf[id]) ? ' <small>All three are drilled. <ins>Marked words</ins> are what is better for it.</small>' : ''}</h3>${offers(s.here.offer, s.here.drawer ? pick('card:drawer', `${face(s.here.drawer)}<span class="of">The last captain's</span>`, s.want.card === 'drawer') : '')}${s.want.card !== undefined ? answer('bell', s.want.card === null ? 'leave' : s.want.card === 'drawer' ? 'drawer' : 'desk') : ''}`],
    fight: (v) => [won(s.here.won), `<h3>One card for your deck, or none <small>It is in your first hand in the next fight.</small></h3>${offers(s.here.offer)}${pick('again', `<b>Three others</b>${v.again} goodwill`, s.want.again, 'small again')}`],
    hard: (v) => [won(s.here.won), `<div class="two">${s.here.part ? `<div><h3>Its part is yours</h3><div class="picks">${pick('part:take', partFace(s.here.part), s.want.part)}${pick('part:leave', none('None', LEFT.machine), s.want.part === false)}</div></div>` : ''}<div><h3>What its captain knows best</h3>${offers(s.here.offer)}</div></div>${crowd(v)}`],
    hail: (v) => [`<h2>${esc(v.name)}</h2>${people(s.here.hail)}`, answered(v)],
    chain: (v) => { const came = s.here.kept ?? []; return [`<h2>The Chain</h2>${came.map((q) => `<p>${esc(SAID.chain.kept[q.id])}${q.districts ? ` <b>${many(q.districts, 'district')} back.</b>` : ''}</p>`).join('')}${people('chain')}`, `${came.length ? `<div class="so"><p class="then">${came.map((q) => `<b>${esc(card(q.ship).name)}</b>, in your first hand. ${esc(card(q.ship).text)}`).join(' ')}</p><div class="gift">${pick('kept:take', '<b>Come along</b>', s.want.kept !== false, 'small')}${pick('kept:leave', `<b>None</b>${esc(LEFT.ship)}`, s.want.kept === false, 'small')}</div></div>` : ''}${answered(v)}`] },
    wreck: (v) => [said('wreck'), `<h3>Found</h3><div class="picks">${s.here.finds.slice(0, s.here.shown).map((f, i) => `<div class="find">${f.card ? face(f.card) + ofTrade(f.card) : f.part ? partFace(f.part) : `<div class="card oil"><header>Spares</header><div class="homes"><span>${'<i class="comes"></i>'.repeat(WRECK.spares)}</span></div><p>${many(WRECK.spares, 'district')} mended.</p><footer>${v.then.of - s.districts ? `${s.of - s.districts} lost` : 'None is lost'}</footer></div>`}<div class="yes">${pick(`keep:${i}`, 'Keep it', s.want.keep?.[i] === true, 'small')}${pick(`leave:${i}`, 'Leave it', s.want.keep?.[i] === false, 'small')}</div></div>`).join('')}${v.further ? pick('further', none('Look further in', `Costs ${many(v.further, 'district')}, for one thing more.`), s.want.further) : ''}</div>${crowd(v)}`],
    quiet: (v) => {
      const does = s.want.does ?? [], say = (d) => { const [w, id] = d.split(':'); return w === 'mend' ? `Mend ${many(QUIET.mend.districts, 'district')}` : w === 'answer' ? 'Answer a petition' : w === 'ice' ? 'Out on the ice' : `Drill ${card(id).name}` }, letters = s.deck.filter((c) => c === 'petition').length
      const day = `<h3>${v.watches.left ? `${many(v.watches.left, 'watch', 'watches')} to spend` : 'The day is full'}</h3><div class="watches">${does.map((d, i) => `<button data-road="not:${i}" class="done" style="--w:${QUIET[d.split(':')[0]].watches}" title="Take it back">${esc(say(d))}</button>`).join('')}${v.watches.left ? `<span style="--w:${v.watches.left}"></span>` : ''}</div>`
      const lost = v.then.of - v.then.districts, two = [['mend', `Mend ${many(QUIET.mend.districts, 'district')}`, lost ? `${many(QUIET.mend.watches, 'watch', 'watches')}. ${lost} lost.` : 'None is lost.'], ...(letters ? [['answer', 'Answer a petition', `${many(QUIET.answer.watches, 'watch', 'watches')}. It leaves your deck.`]] : []), ['ice', 'Let them out on the ice', `${many(QUIET.ice.watches, 'watch', 'watches')}. ${QUIET.ice.goodwill} goodwill.`]]
      if (!v.drills.length) return [said('quiet'), `${day}<div class="picks">${two.map(([k, t, l]) => pick(k, none(t, l))).join('')}</div>`]
      return [`${said('quiet')}${day}<div class="gift">${two.map(([k, t, l]) => pick(k, `<b>${t}</b>${l}`, false, 'small')).join('')}</div>`, `<h3>Drill a card <small>${many(QUIET.drill.watches, 'watch', 'watches')} each. It becomes the one you see.</small></h3><div class="picks drills">${v.drills.map((id) => pick(`drill:${id}`, face(R.drilled(id)))).join('')}</div>`]
    },
    works: (v) => {
      const { stock, way, strike } = s.here, buys = s.want.buys ?? [], cost = (n) => `<b class="cost">${n}</b>`
      return [`${said('works')}<div class="strike"><h3>Strike a card ${cost(strike)}</h3>${chips('strike', [...new Set(s.deck)], (id) => s.want.strike === id, (id) => ` <i>${s.deck.filter((c) => c === id).length}</i>`)}</div>`, `<div class="two"><div><h3>Parts</h3><div class="picks">${stock.map((q) => pick(`buy:${q.id}`, `${partFace(q.id)}<span class="of">${cost(q.price)} goodwill</span>`, buys.includes(q.id))).join('') || none('Nothing left', Object.keys(T.parts).every((id) => s.parts.includes(id)) ? 'You have what there was.' : 'What there is stands on the hard fights ahead.')}</div></div>${way ? `<div><h3>A new way to move</h3><div class="picks">${pick('way', `${partFace(way.id)}<span class="of">${[...s.ways, ...s.parts].includes(way.id) ? 'Yours already' : `${cost(way.price)} goodwill`}</span>`, s.want.way)}</div></div>` : ''}</div>${crowd(v)}`]
    },
  }
  function answered(v) {
    const w = s.want.answer, say = SAID[s.here.hail].answers, which = w && choice(s.here.hail, w)[1].drill
    const gift = v.gift ? `<div class="gift">${pick('gift:take', `<b>${esc((v.gift.card ? card(v.gift.card) : part(v.gift.part)).name)}</b>${v.gift.card ? (v.stop.kind === 'chain' ? 'In your first hand.' : 'Into your deck.') : 'On her deck.'}`, s.want.gift !== false, 'small')}${pick('gift:leave', `<b>None</b>${esc(LEFT[v.gift.what])}`, s.want.gift === false, 'small')}</div>` : ''
    return `<div class="answers${v.answers.length > 3 || (phone && v.stop.kind === 'chain') ? ' four' : ''}${which ? ' short' : ''}">${v.answers.map((a) => pick(`answer:${a.id}`, `<h3>${esc(say[a.id].order)}</h3>${price([a.costs, a.gives], s.here, v.early)}${a.can ? '' : '<p class="bad">She has not enough.</p>'}`, w === a.id, 'answer')).join('')}</div>${w ? `<div class="so">${answer(s.here.hail, w)}${gift}</div>` : ''}${which ? `<h3>Which one? <small>It becomes the one you see.</small></h3><div class="picks drills">${v.drills.map((id) => pick(`drill:${id}`, face(R.drilled(id)), s.want.drill === id)).join('')}</div>` : ''}${crowd(v)}`
  }

  /** The one button that goes on: it says what will happen. */
  function go(v) {
    const w = s.want, { course: c } = v, rows = R.HARBOR.rows, does = []
    if (w.further) return { key: 'look', big: 'Look further in', small: `costs ${many(v.further, 'district')}, at once` }
    if (w.again) return { key: 'ask', big: 'Three others', small: `costs ${v.again} goodwill, at once.<br>These three do not come back soon` }
    const ask = { card: 'Take a card, or none', answer: 'Give an answer', drill: 'Which card?', keep: 'Keep it, or leave it', off: 'Which one goes?', course: c.next === null ? 'Where does she go first?' : `And after ${nameOf(s.chart.rows[s.at][c.next])}?` }[v.asks]
    const t = v.then, got = t.deck.filter((id, i, all) => all.slice(0, i + 1).filter((q) => q === id).length > s.deck.filter((q) => q === id).length && id !== 'petition'), out = [...new Set(s.deck)].filter((id) => t.deck.filter((q) => q === id).length < s.deck.filter((q) => q === id).length && id !== 'petition')
    for (const id of got) does.push(plainOf[id] && out.includes(plainOf[id]) ? `drills ${card(id).name}` : `takes ${card(id).name}`)
    for (const id of out) if (!got.some((g) => plainOf[g] === id)) does.push(`strikes ${card(id).name}`)
    for (const id of [...t.parts, ...t.ways]) if (![...s.parts, ...s.ways].includes(id)) does.push(`takes the ${part(id).name}`)
    for (const id of [...s.parts, ...s.ways]) if (![...t.parts, ...t.ways].includes(id)) does.push(`gives up the ${part(id).name}`)
    if (t.goodwill < s.goodwill) does.push(`pays ${s.goodwill - t.goodwill} goodwill`)
    if (t.districts < s.districts) does.push(`costs ${many(s.districts - t.districts, 'district')}`)
    const letters = t.deck.filter((q) => q === 'petition').length - s.deck.filter((q) => q === 'petition').length; if (letters > 0) does.push(many(letters, 'petition'))
    if (v.stop.kind === 'works' && !does.length) does.push('buys nothing')
    if (v.watches?.left) does.push(`${many(v.watches.left, 'watch', 'watches')} unspent`)
    const to = s.at >= rows ? 'the Chain' : c.next === null ? '' : nameOf(s.chart.rows[s.at][c.next])
    return { key: ask ? null : 'sail', big: s.at > rows ? 'Fight' : 'Sail', small: ask ?? `${s.at > rows ? 'The last fight' : `to ${to}`}${does.length ? `<br>${does.join(', ')}` : ''}` }
  }

  // ------------------------------------------------ the sheet
  function deck(v) {
    const n = new Map(); for (const id of v.then.deck) n.set(id, (n.get(id) ?? 0) + 1)
    return `<div class="over"><h2>Your deck, ${v.then.deck.length} cards</h2><ul class="deck">${[...n].map(([id, k]) => `<li style="--tone:${card(id).tone ?? '#7f8ea8'}"><b>${k}</b><span>${esc(card(id).name)}${plainOf[id] ? ' <small>drilled</small>' : ''}</span><i>${text(id)}</i></li>`).join('')}${[...v.then.parts, ...v.then.ways.filter((w) => !R.isCard(w))].map((id) => `<li class="part"><b></b><span>${esc(part(id).name)}</span><i>${esc(part(id).text)}</i></li>`).join('')}</ul><button data-road="view:" class="go">Back</button></div>`
  }
  const hide = () => { sheet.hidden = true; root.classList.remove('on-road') }
  function draw() {
    if (!on || s.place === 'fight') return hide()
    const comes = floats(), v = R.see(s), odd = s.at === 0 ? '<p class="odd">The wheel answers one stop late. Order two stops now. After that you order one at each stop: not the next one, the one after it.</p>' : v.course.back ? `<p class="odd">You take the order back. Forty million people had leaned the other way, and ${TAKEN_BACK.petitions === 1 ? 'one of them writes' : `${['two', 'three', 'four'][TAKEN_BACK.petitions - 2]} of them write`}: ${many(TAKEN_BACK.petitions, 'petition')}.${s.deck.includes('petition') ? '' : ' They lie in your deck and do nothing, until quiet water answers them.'}</p>` : ''
    const place = here(), was = sheet.dataset.place === place ? [...sheet.querySelectorAll('.tale,.has')].map((e) => e.scrollTop) : [] // a list stays where he has scrolled it
    const [left, middle] = PAGES[v.stop.kind](v), g = go(v), there = phone && !g.key && v.asks && (v.asks === 'course') !== (side === 'chart') && (v.asks === 'course' ? 'chart' : 'stop'); if (there) { g.key = `side:${there}`; g.big = there === 'chart' ? 'The chart' : 'This stop' } // a phone shows one of the two at a time, and the button leads to the one where something is still to be said
    sheet.style.setProperty('--fit', phone ? 1 : Math.min(1, Math.max(0.7, innerWidth / 1728))); sheet.className = `road at-${v.stop.kind} see-${side}${W.seen ? '' : ' unseen'}`; sheet.innerHTML = `${head(v)}${chart(v)}${odd}<section class="here"><div class="tale">${left}</div><div class="has">${middle}</div><div class="on"><button class="sail" data-road="${g.key ?? ''}"${g.key ? '' : ' disabled'}><b>${g.big}</b><span>${g.small}</span></button></div></section>${view === 'deck' ? deck(v) : ''}`
    sheet.hidden = false; root.classList.add('on-road'); sheet.dataset.place = place; for (const [i, e] of sheet.querySelectorAll('.tale,.has').entries()) if (was[i]) e.scrollTop = was[i]; if (v.asks !== asked) { asked = v.asks; const e = sheet.querySelector({ drill: '.has .drills', off: '.has .crowd', keep: '.has .yes:not(:has(.on))' }[asked] ?? 'none'); if (e) brings(e) } more(); tip(); if (comes && s.at === 0 && !s.want.next && draws) { draws = false; W.draws(); if (!calm) comesIn() }
  }
  let asked = null // what was asked for when the page was drawn last
  /** What is asked for now is never out of sight: its list comes up, with the line above it. */
  const brings = (e) => { const has = e.closest('.has'), h = e.previousElementSibling?.matches('h3') ? e.previousElementSibling : e, top = h.getBoundingClientRect().top - has.getBoundingClientRect().top, over = e.getBoundingClientRect().bottom - has.getBoundingClientRect().bottom; if (over > 0) has.scrollTop += Math.min(top, over) / (sheet.querySelector('.here').currentCSSZoom ?? 1) }
  /** A text that is longer than its place shows that it goes on. */
  const more = () => { for (const e of sheet.querySelectorAll('.tale,.has')) e.classList.toggle('more', e.scrollTop + e.clientHeight < e.scrollHeight - 2) }
  /** What the stop under the pointer is and gives. */
  function tip() {
    const e = sheet.querySelector('.tip'); if (!e) return; if (!over || sailing) { e.hidden = true; return }
    const [at, l] = over.split('.').map(Number), rows = R.HARBOR.rows, q = at > rows + 1 ? { kind: 'wall' } : at > rows ? { kind: 'chain' } : s.chart.rows[at - 1][l], { course: c } = R.see(s), alter = at === s.at + 1 && s.ordered !== null && c.nexts.includes(l) && l !== s.ordered
    e.innerHTML = `${gives(q, at <= s.at + 1)}${alter ? `<p class="bad"><i>Taken back</i>She is under way to another. To go here instead brings ${many(TAKEN_BACK.petitions, 'petition')} into your deck.</p>` : ''}`; e.hidden = false
  }

  // ------------------------------------------------ going on
  function enter() { over = null; view = null; const film = phone && draws && !calm; if (s.place === 'fight') { hide(); begins = true; table.begin(s.fight) } else if (s.end) ends(); else { side = film ? 'chart' : 'stop'; draw() } }
  /** She goes along her lane to the next stop. Any press shows the end. */
  function sails(then) {
    if (phone && side !== 'chart') { side = 'chart'; draw() }
    const was = s; s = then; keep()
    if (was.at === then.at) return enter() // at the chain she is there already
    const line = along(Array.from({ length: then.at }, (_, at) => R.stopAt(then, at).kind), past.told); const html = spoken([line]); sheet.insertAdjacentHTML('beforeend', `<div class="along">${html}</div>`); tells(html.replace(/^<p[^>]*>|<\/p>$/g, ''), line[1]); overheard = null; keep()
    goes(() => W.sails([then.at, laneOf(then.at)], SAILS / 1000, 0), Math.max(SAILS, 900 + 38 * line[1].length), 'sailing')
  }
  /** Something is seen for so many milliseconds; then, or at any press, she is there. */
  function goes(begin, ms, how) { const done = () => { if (!sailing) return; clearTimeout(sailing.t); sailing = null; sheet.classList.remove(how); W.now(); enter() }; begin(); sheet.classList.add(how); sailing = { t: setTimeout(done, ms), done }; sheet.querySelector('.tip').hidden = true }
  const comesIn = () => goes(() => {}, 1800, 'coming')
  function act(key) {
    const [what, arg] = key.split(':')
    if (what === 'view') { view = arg || null; return draw() }
    if (what === 'side') { side = arg; return draw() }
    if (!R.legal(s).some((k) => k.key === key)) return
    const then = host ? host.step(key) : R.step(s, key).state; if (!then) return; if (key === 'sail') return sails(then)
    s = then; keep(); draw()
  }
  /** The road is over: the wall and what she has become, or where she stopped. */
  async function ends() {
    hide(); const s1 = s, last = s.log.at(-1), list = `<div class="sailed"><h3>What she sailed with</h3>${deck({ then: s }).match(/<ul[\s\S]*<\/ul>/)[0]}</div>`
    const fights = s.log.filter((q) => q.left > 0).length, buttons = '<div class="row last"><button data-road="new" class="go">New road</button>' + (host ? '' : '<button data-road="same">The same road again</button>') + '<button data-do="menu">Menu</button></div>'
    if (s.end === 'won') { const before = past.before; await table.dawn?.(); if (s !== s1) return; const w = s.here.won; const { place, says } = SAID.chain.won; return table.open(`<h2>The first wall is open</h2><p class="place">${esc(place)}</p>${spoken(says)}<p>${many(fights, 'fight')} won, ${thousands(s.people)} people picked up. She came to it with ${many(w.left, 'district')} at work. ${w.mended ? `${w.mended} ${w.mended === 1 ? 'is' : 'are'} back, and` : 'She has'} ${w.more} more than she ever had: ${s.districts} of ${s.of}.</p><p>${s.goodwill ? `<b>${s.goodwill} goodwill is left, and it goes to the Harbormaster:</b> ${many(s.goodwill * WALL.stoves, 'stove')} ashore ${s.goodwill === 1 ? 'is' : 'are'} lit again tonight.` : 'No goodwill is left for the stoves ashore.'}${before ? ` The most so far: ${before}.` : ''}</p><p><b>Here the road ends for now.</b> Beyond the wall are the Cracks, and that road is not built yet.</p>${buttons}${list}`, 'voyage ends') }
    table.open(`<h2>She has stopped</h2><p>${esc(where())}. ${last ? `She came into that fight with ${many(last.before, 'district')} at work. ` : ''}${fights ? `${many(fights, 'fight')} won before it. ` : ''}Those who fought her bring her home, and it takes all of them.</p><p>${past.drawer ? `The last card you learned, ${esc(card(past.drawer).name)}, stays in the drawer for the next captain.` : ''}</p>${buttons}${list}`, 'voyage ends')
  }
  const where = () => { const q = R.stopAt(s); return `In the Harbor, at ${s.at > R.HARBOR.rows ? 'the Chain' : `stop ${s.at} of ${R.HARBOR.rows}`}: ${fight(s.fighting).name}` }
  /** hard: as the menu has it. seed: null for a new one. */
  function start(hard, seed = null) { if (host) return host.again(); met.clear(); heard.clear(); past.told = { ...past.told, road: (past.told.road ?? -1) + 1 }; s = R.start(seed ?? 1 + Math.floor(Math.random() * 1e6), hard, { drawer: past.drawer, people: past.people }); told1 = ''; on = true; draws = true; keep(); root.querySelector('.tb-panel').hidden = true; if (W && !W.gone) table.scene.home(); enter() }
  const leaves = () => { past = left(past, s) }

  root.addEventListener('click', (e) => {
    if (sailing) { e.stopPropagation(); e.preventDefault(); return }
    const at = phone && e.target.closest('[data-stop]')?.dataset.stop; if (at) { over = at; tip() } // a tap says what it is, and orders it where it can be ordered
    const b = e.target.closest('[data-road]'); if (!b || b.disabled) return
    const key = b.dataset.road
    if (key === 'new') return start(table.choice.hard); if (key === 'same') return start(s.hard, s.seed); if (key === 'on') { on = true; keep(); root.querySelector('.tb-panel').hidden = true; return enter() }
    if (key) act(key)
  })
  addEventListener('resize', () => { if (!sheet.hidden && W && !W.gone) { sailing?.done(); W.fit(room()); draw() } })
  sheet.addEventListener('pointerdown', () => { if (sailing) { const { done } = sailing; setTimeout(done) } }, true)
  sheet.addEventListener('scroll', more, true)
  sheet.addEventListener('pointerover', (e) => { if (phone || e.target === sheet) return /* a finger does not hover, and the pages were just drawn anew under a pointer that rests */; const k = e.target.closest('[data-stop]')?.dataset.stop ?? null; if (k !== over && e.pointerType !== 'touch') { over = k; tip() } })
  addEventListener('keydown', (e) => {
    if (sheet.hidden || !root.querySelector('.tb-panel').hidden || e.metaKey || e.ctrlKey || e.altKey) return
    e.stopImmediatePropagation()
    if (sailing) return sailing.done()
    if (e.key === 'Escape') { if (view) { view = null; return draw() } return table.menu() }
    if (e.key === 'Enter') { e.preventDefault(); const b = sheet.querySelector('.sail'); if (!b.disabled) act(b.dataset.road); return }
    const n = Number(e.key), all = [...sheet.querySelectorAll('.has .pick')]; if (n >= 1 && all[n - 1] && !all[n - 1].disabled) act(all[n - 1].dataset.road)
  }, true)

  return {
    /** The line in the menu, above the voyage. */
    line: () => { const live = s && !s.end; return `<h3>The road</h3><div class="row">${live ? '<button data-road="on" class="go">Back to the road</button>' : ''}<button data-road="new"${live ? '' : ' class="go"'}>${live ? 'New road' : 'Sail the Harbor'}</button></div><p class="about">${told1 ? `Your saved road does not open any more: ${told1}. ` : ''}${live ? `She is at ${s.at > R.HARBOR.rows ? 'the Chain' : s.at ? `stop ${s.at} of ${R.HARBOR.rows}` : 'her quay'}, with ${s.districts} of ${s.of} districts. A new road ends this one.` : `A chart, ${R.HARBOR.rows} stops, a deck that grows, and the first wall.`}</p>` },
    /** The table begins a fight: true if it is the road's. Any other one leaves the road as it stands. */
    begins: () => { const mine = begins; begins = false; if (!mine) { hide(); if (on) { on = false; keep() } } return mine },
    /** After every order. */
    /** One order of a fight for who holds the run: false where it was refused, and then it is not played here either. */
    plays: (key) => !host || !on || s.place !== 'fight' || !!host.step(key),
    /** Whether an order may be taken back: who holds the run takes it back first. */
    undoes: () => !host || !on || s.place !== 'fight' || host.undo(),
    /** The run as its holder has it now: another one was begun, or the lesson is over. */
    back: () => { if (!host) return false; met.clear(); held(); root.querySelector('.tb-panel').hidden = true; if (W && !W.gone && s.at === 0) table.scene.home(); enter(); return true },
    keep: (fight) => { if (on && s.place === 'fight') { s = R.stands(s, fight); keep() } },
    /** The pictures that are wanted first, while the chart is up: what lies at this stop, then what the stops ahead carry. */
    pics: () => (sheet.hidden ? null : [...[...sheet.querySelectorAll('.has [data-pic]')], ...[...sheet.querySelectorAll('.stop:not(.past) [data-pic]')]].map((e) => e.dataset.pic)),
    title: () => (on && s.place === 'fight' ? `${s.at > R.HARBOR.rows ? 'The Chain' : `Stop ${s.at} of ${R.HARBOR.rows}`}, turn` : null),
    /** The end of a fight has been seen. */
    landed: () => { if (!on || s.place !== 'fight') return false; overheard = unread(); if (host) { s = host.run(); past = { ...past, ...host.past() } } else { s = R.stands(s, table.state, true); if (s.end) leaves() } keep(); enter(); return true },
    /** Where he left off, when the page is opened again. */
    open: () => { if (!on) return; if (s.place === 'fight' && toy.over(s.fight)) { s = R.stands(s, s.fight, true); if (s.end) leaves(); keep() } enter() },
    get state() { return s }, set state(q) { met.clear(); s = q; on = true; keep(); enter() }, get on() { return on }, act, rules: R,
  }
}
