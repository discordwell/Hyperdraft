// The pages of the road she sails (../../run/road.mjs) round the fights of this table: the chart, the stops, and the way from one to the next. table.js has one hook for it, `makeRoad`, and plays the fights.
// The sheet lies over the whole table while she is not fighting. Above is the chart, from her quay on the left to the lamp on the right; below, where the cards of a fight lie, is what this stop has, and where End turn stands is the one button that goes on.
// Every number and every price is read from the rules; what is said here is only words. Saved at every step, in the browser.
import { road } from '../../run/road.mjs'
import { FIGHT, HARD, LAMP, PROMISES, QUIET, REGULAR, STOPS, TAKEN_BACK, told, WORKS, WRECK } from '../../run/table.mjs'
import { WORDS as SAID } from '../../run/words.mjs'
import { mark } from './marks.js'
import CSS from './road.css'

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`
const RARE = { plain: '', seldom: 'rare', old: 'old' }, SAILS = 1500 // milliseconds she takes to the next stop
const thousands = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ')

/** Which words of a text are new against the old one: [[word, new]]. */
export function fresh(was, is) {
  const a = was.split(' '), b = is.split(' '), L = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
  const out = []; for (let i = 0, j = 0; j < b.length;) { if (i < a.length && a[i] === b[j]) { out.push([b[j++], false]); i++ } else if (i < a.length && L[i + 1][j] >= L[i][j + 1]) i++; else out.push([b[j++], true]) }
  return out
}

/** table: what mountTable gives. toy, words: the toy's. begin(fight): the table plays it. */
export function makeRoad(table, toy, words) {
  const R = road(toy), T = toy.ROAD, KEY = `broadside.road.${words.title ?? ''}`, { root } = table, phone = root.classList.contains('phone')
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }))
  const sheet = document.createElement('div'); sheet.className = 'road'; sheet.hidden = true; root.append(sheet)
  let s = null, on = false, begins = false, told1 = '' /* why a saved road could not be opened */, over = null /* what the pointer is on: 'at.lane' */, view = null /* a page over the chart: 'deck' */, sailing = null, side = 'stop' /* on a phone: the stop, or the chart */
  let past = { people: 0, drawer: null, captains: 0 }

  // ------------------------------------------------ kept in the browser
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ s, past, on })) } catch {} }
  try { const was = JSON.parse(localStorage.getItem(KEY)); if (was) { past = { ...past, ...was.past }; if (was.s) { const why = R.opens(was.s); if (why) told1 = { rules: 'its rules have changed', cards: 'a card in it is gone', parts: 'a part in it is gone', fights: 'a fight in it is gone' }[why]; else { s = was.s; on = !!was.on && !s.end } } } } catch {}

  // ------------------------------------------------ words
  const card = (id) => words.cards?.[id] ?? { name: id, text: '' }, part = (id) => words.parts?.[id] ?? words.cards?.[id] ?? { name: id, text: '' }, fight = (id) => { const l = R.lineup(id); return { name: l.name, about: (s?.hard === 'hard' && l.hard || l).about } }
  const plainOf = Object.fromEntries(Object.entries(T.drilled).map(([a, b]) => [b, a])), rarity = (id) => RARE[T.cards[plainOf[id] ?? id]?.[1]] ?? ''
  const trade = (i) => `<b class="t${i}">${esc(T.trades[i])}</b>`
  const text = (id) => (plainOf[id] ? fresh(card(plainOf[id]).text, card(id).text).map(([w, n]) => (n ? `<ins>${esc(w)}</ins>` : esc(w))).join(' ') : esc(card(id).text))
  const face = (id, more = '') => { const w = card(id); return `<div class="card${w.text.length > 66 ? ' long' : ''}${plainOf[id] ? ' drilled' : ''}" data-pic="${esc(w.pic ?? id)}" style="--tone:${w.tone ?? '#7f8ea8'}"><header>${esc(w.name)}</header><p>${text(id)}</p><footer>${esc(w.goes ?? '')}${more}</footer></div>` }
  const partFace = (id, more = 'On her deck') => { const w = part(id); return `<div class="card part" data-pic="${esc(w.pic ?? id)}"><header>${esc(w.name)}</header><p>${esc(w.text)}</p><footer>${more}</footer></div>` }
  const TITLE = { desk: 'The bridge', fight: 'Fight', hard: 'Hard fight', hail: 'Somebody hails her', wreck: 'A wreck', quiet: 'Quiet water', works: 'The Works', chain: 'The Chain', lamp: 'The first lamp' }
  const nameOf = (q) => (q.kind === 'fight' ? `Fight, ${T.trades[q.trade]}` : q.kind === 'hard' ? fight(q.id).name : q.kind === 'hail' ? STOPS[q.hail].name : TITLE[q.kind])

  /** What a stop gives, and how: chosen, given, answered, found, spent or bought. Nothing about what goes well with what. */
  function gives(q, near) {
    const row = (how, what) => `<p><i>${how}</i><span>${what}</span></p>`, mends = s.hard === 'hard' ? 0 : REGULAR.mended, pay = ({ goodwill, mended }) => row('Paid', `${goodwill} goodwill for each light still lit. ${many(mends || mended, 'light')} mended.`)
    if (q.kind === 'fight') return `<h3>Fight <span>${trade(q.trade)}</span></h3>${near ? `<p class="who">${esc(fight(q.id).name)}. ${esc(fight(q.id).about)}</p>` : ''}${row('Chosen', `one card of three, or none: two of ${trade(q.trade)}, one of another trade`)}${pay(FIGHT)}`
    if (q.kind === 'hard') return `<h3>Hard fight <span>${esc(fight(q.id).name)}</span></h3><p class="who">${esc(fight(q.id).about)}</p>${row('Given', q.part ? `<b>${esc(part(q.part).name)}</b>, a part. ${esc(part(q.part).text)}` : 'no part: its deck is empty')}${row('Given', 'one rare card, to take or to leave')}${pay(HARD)}`
    if (q.kind === 'hail') { const id = T.ships[STOPS[q.hail].ship]; return `<h3>Somebody hails her</h3>${row('Answered', `every answer says its price, and one costs nothing. With one of them ${esc(card(id).name)} come${/s$/.test(card(id).name) ? '' : 's'} along`)}<p class="who"><b>${esc(card(id).name)}</b>, a small ship for your deck. ${esc(card(id).text)}</p>` }
    if (q.kind === 'wreck') return `<h3>A wreck</h3>${row('Found', `one thing, unseen: an old card (${WRECK.odds.old} in 100), a part (${WRECK.odds.machine}), or lamp oil for ${WRECK.oil} lights (${WRECK.odds.oil})`)}${row('Further', `a second thing for ${many(WRECK.looks[1], 'light')}, a third for ${WRECK.looks[2]}`)}`
    if (q.kind === 'quiet') return `<h3>Quiet water</h3>${row('Spent', `${QUIET.watches} watches: mend ${QUIET.mend.lights} lights (${QUIET.mend.watches}), answer a petition (${QUIET.answer.watches})${Object.keys(T.drilled).length ? `, drill a card (${QUIET.drill.watches})` : ''}`)}`
    if (q.kind === 'works') return `<h3>The Works</h3>${row('Bought', `up to three parts (${WORKS.price.small} or ${WORKS.price.great} goodwill)`)}${q.way ? row('', `<b>${esc(part(q.way).name)}</b>, a new way to move (${WORKS.page}). ${esc(part(q.way).text)}`) : ''}${row('', `one card struck from the deck (${WORKS.strike + WORKS.more * s.struck})`)}`
    if (q.kind === 'chain') return `<h3>The Chain <span>the last fight of the Harbor</span></h3><p class="who">${esc(R.HARBOR.end)}. ${esc(fight(s.chart.last).about)}</p>${row('Then', 'the first lamp')}`
    if (q.kind === 'lamp') return `<h3>The first lamp</h3>${row('Given', `${s.hard === 'hard' ? 'half of her dark lights come back' : 'all her lights come back'}, and ${LAMP.lights} more than she ever had`)}`
    return '<h3>Her quay</h3>'
  }

  const picOf = (q) => { const id = q.part ?? q.way ?? (q.hail && T.ships[STOPS[q.hail].ship]), w = id && (q.hail ? card(id) : part(id)); return id && (w.pic ?? id) }
  // ------------------------------------------------ the chart
  const COLS = R.HARBOR.rows + 3 /* the quay, the rows, the chain, the lamp */
  /** Where a stop stands on the sheet, in hundredths of the chart. */
  const spot = (at, lane = 1) => [4.6 + (at / (COLS - 1)) * 90.6, at === 0 || at > R.HARBOR.rows ? 50 : 22 + lane * 28]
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
    const { course: c } = v, rows = R.HARBOR.rows, line = (a, b, cls) => { const [x, y] = spot(...a), [u, w] = spot(...b); return `<line class="${cls}" x1="${x}" y1="${y}" x2="${u}" y2="${w}"/>` }
    const here = [s.at, laneOf(s.at)], to = c.next === null ? null : [s.at + 1, c.next], then = c.after === null || !to ? null : [s.at + 2, c.after]
    const can = reach(then ? [then] : to ? (s.at + 1 >= rows ? [to] : c.afters.map((l) => [s.at + 2, l])) : c.nexts.map((l) => [s.at + 1, l]))
    let lines = ''
    for (let at = 0; at <= rows; at++) for (const l of at ? [0, 1, 2] : [1]) for (const n of at === rows ? [1] : next(at, l)) lines += line([at, l], [at + 1, n], `way${(at > s.at ? can.has(`${at}.${l}`) : false) && (at === rows || can.has(`${at + 1}.${n}`)) ? '' : ' far'}`)
    lines += line([rows + 1], [rows + 2], 'way')
    for (let at = 0; at < s.at; at++) lines += line([at, laneOf(at)], [at + 1, laneOf(at + 1)], 'way been')
    if (to) lines += line(here, to, `way under${c.back ? ' back' : ''}`); else if (s.at < rows) for (const l of c.nexts) lines += line(here, [s.at + 1, l], 'way may')
    if (s.at === rows && s.place === 'stop') lines += line(here, [rows + 1], 'way under')
    if (to && s.at + 1 < rows) for (const l of c.afters) lines += line(to, [s.at + 2, l], `way ${then?.[1] === l ? 'then' : 'may'}`)
    const stops = [`<div class="stop quay${s.at === 0 ? ' here' : ''}" style="left:${spot(0)[0]}%;top:50%">${mark({ kind: 'desk' })}<span>Her quay</span></div>`]
    s.chart.rows.forEach((row, r) => row.forEach((q, l) => {
      const at = r + 1, k = `${at}.${l}`, isNext = at === s.at + 1, isAfter = at === s.at + 2 && c.afters.includes(l) && c.next !== null, may = s.place === 'stop' && ((isNext && c.nexts.includes(l)) || isAfter), mine = to && isNext && c.next === l, chosen = then && at === s.at + 2 && c.after === l
      const cls = [q.kind, at === s.at && s.way[r] === l && 'here', at < s.at && s.way[r] === l && 'been', at <= s.at && s.way[r] !== l && 'past', mine && 'next', chosen && 'after', may && !mine && !chosen && (isNext && s.ordered !== null ? 'alter' : 'may'), at > s.at && !can.has(k) && !mine && !(isNext && !to) && !(isAfter) && 'far'].filter(Boolean).join(' '), [x, y] = spot(at, l)
      const under = q.kind === 'fight' ? T.trades[q.trade] : q.kind === 'hard' ? fight(q.id).name : q.kind === 'hail' ? card(T.ships[STOPS[q.hail].ship]).name : q.kind === 'works' ? (q.way ? part(q.way).name : '') : ''
      stops.push(`<button class="stop ${cls}" data-stop="${k}"${may ? ` data-road="${isNext ? 'next' : 'after'}:${l}"` : ''} style="left:${x}%;top:${y}%">${mark({ ...q, pic: picOf(q) })}<span class="${q.kind === 'fight' ? `t${q.trade}` : ''}">${{ fight: '', hard: '', hail: '', wreck: 'Wreck', quiet: 'Quiet water', works: 'The Works' }[q.kind]}${under ? `${q.kind === 'works' ? '<i>' : ''}${esc(under)}${q.kind === 'works' ? '</i>' : ''}` : ''}</span>${q.kind === 'hard' && q.part ? `<em>${esc(part(q.part).name)}</em>` : ''}</button>`)
    }))
    const [cx] = spot(rows + 1), [lx] = spot(rows + 2)
    stops.push(`<button class="stop chain${s.at === rows + 1 ? ' here' : ''}" data-stop="${rows + 1}.1" style="left:${cx}%;top:50%">${mark({ kind: 'chain' })}<span>${esc(R.HARBOR.end)}</span></button>`, `<button class="stop lamp" data-stop="${rows + 2}.1" style="left:${lx}%;top:50%">${mark({ kind: 'lamp' })}<span>The first lamp</span></button>`)
    const [hx, hy] = spot(...here)
    return `<div class="chart"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${stops.join('')}<div class="she" style="left:${hx}%;top:${hy}%">${mark({ kind: 'her' })}</div><div class="tip" hidden></div></div>`
  }

  // ------------------------------------------------ what she is, along the top
  function head(v) {
    const t = v.then, lamps = Array.from({ length: Math.max(s.of, t.of) }, (_, i) => `<i class="${i < Math.min(s.lights, t.lights) ? 'on' : i < s.lights ? 'goes' : i < t.lights ? 'comes' : ''}"></i>`).join(''), more = (a, b) => (a === b ? '' : `<em class="${b > a ? 'up' : 'down'}">${b}</em>`), letters = t.deck.filter((c) => c === 'petition').length
    return `<header class="rd-top"><button data-do="menu">Menu</button><div class="lamps" title="Her lights"><span>${lamps}</span><b>${s.lights}${more(s.lights, t.lights)}</b><small>of ${s.of} lights</small></div><div class="coin"><u></u><b>${s.goodwill}${more(s.goodwill, t.goodwill)}</b><small>goodwill</small></div><button data-road="view:deck" class="${view === 'deck' ? 'on' : ''}"><b>${t.deck.length}</b> cards${letters ? `<small>${many(letters, 'petition')}</small>` : ''}</button><div class="bolts">${[...t.parts, ...t.ways].map((id) => `<span data-part="${esc(id)}">${esc(part(id).name)}</span>`).join('') || '<small>no parts yet</small>'}</div>${t.promises.length ? `<div class="vows" title="Promised">${t.promises.map((p) => esc(PROMISES[p].name)).join(', ')}</div>` : ''}<div class="people"><b>${thousands(s.people)}</b> <small>people picked up</small></div></header>`
  }

  // ------------------------------------------------ what lies at this stop
  const pick = (key, html, is, cls = '') => `<button class="pick${is ? ' on' : ''} ${cls}" data-road="${esc(key)}"${R.legal(s).some((k) => k.key === key) ? '' : ' disabled'}>${html}</button>`
  const none = (title, line) => `<div class="card none"><header>${title}</header><p>${line}</p></div>`
  const people = (id) => `<p class="place">${esc(SAID[id].place)}</p>${SAID[id].says.map(([who, what]) => `<p class="says"><b>${esc(who)}</b> ${esc(what)}</p>`).join('')}`
  /** What the fight has brought, the lamps first: every one that is lit pays. */
  function won({ left, goodwill, mended, petition, people }) {
    const each = goodwill / Math.max(1, left)
    return `<div class="won"><h2>They are beaten</h2><div class="pays">${Array.from({ length: s.of }, (_, i) => `<i class="${i < left ? 'on' : ''}"><u>${i < left ? `+${each}` : ''}</u></i>`).join('')}</div><p><b>${left} ${left === 1 ? 'light is' : 'lights are'} lit, and ${left === 1 ? 'it pays' : 'they pay'} ${goodwill} goodwill.</b>${left < s.of ? ` ${s.of - left} dark, ${s.of - left === 1 ? 'which pays' : 'which pay'} nothing.` : ''}</p><p>${mended ? `${many(mended, 'light')} mended since. ` : ''}${thousands(people)} people picked up.</p>${petition ? '<p class="bad">Half her lights went dark, and somebody there has written: a petition is in your deck.</p>' : ''}</div>`
  }
  const offers = (list, more = '') => `<div class="picks">${list.map((id, i) => pick(`card:${i}`, face(id, rarity(id) ? `<b class="rare ${rarity(id)}">${rarity(id)}</b>` : ''), s.want.card === i)).join('')}${more}${pick('card:none', none('None', 'The deck stays as it is.'), s.want.card === null)}</div>`
  function price([costs, gives], { part: p, card: c } = {}) {
    const t = told([costs, gives]), ship = gives.ship && T.ships[gives.ship], what = ship ? `<b>${esc(card(ship).name)}</b> along. ${esc(card(ship).text)}` : gives.machine && p ? `<b>${esc(part(p).name)}</b>. ${esc(part(p).text)}` : gives.order && c ? `${esc(t.gives)} <b>${esc(card(c).name)}</b>: ${esc(card(c).text)}` : esc(t.gives)
    return `<p class="costs${Object.keys(costs).length ? '' : ' free'}"><i>Costs</i> ${esc(t.costs)}</p><p class="gives"><i>Gives</i> ${what}</p>`
  }
  /** Chips of the deck, one for each kind of card. */
  const chips = (key, ids, is, more = () => '') => `<div class="chips">${ids.map((id) => `<button data-road="${key}:${esc(id)}" class="${is(id) ? 'on' : ''}" style="--tone:${card(id).tone ?? '#7f8ea8'}"${R.legal(s).some((k) => k.key === `${key}:${id}`) ? '' : ' disabled'}>${esc(card(id).name)}${more(id)}</button>`).join('')}</div>`
  const crowd = (v) => (v.crowded ? `<div class="crowd"><p><b>There is no place for it.</b> Which one goes?</p>${chips('off', [...new Set([...s.parts, ...s.ways])], (id) => s.want.off?.includes(id)).replace(/>([^<>]+)<\/button>/g, (m, n) => m)}</div>` : '')
  const PAGES = {
    desk: () => [people('bell'), `<h3>One of the three, in your first hand, or none</h3>${offers(s.here.offer, s.here.drawer ? pick('card:drawer', face(s.here.drawer, '<b class="rare">the last captain\'s</b>'), s.want.card === 'drawer') : '')}${s.want.card !== undefined ? `<p class="then">${esc(SAID.bell.answers[s.want.card === null ? 'leave' : s.want.card === 'drawer' ? 'drawer' : 'desk'].then)}</p>` : ''}`],
    fight: () => [won(s.here.won), `<h3>One card for your deck, or none <small>It is in your first hand in the next fight.</small></h3>${offers(s.here.offer)}`],
    hard: (v) => [won(s.here.won), `<div class="two">${s.here.part ? `<div><h3>Its part is yours</h3><div class="picks">${pick('part:take', partFace(s.here.part), s.want.part)}${pick('part:leave', none('Leave it', 'It goes over the side.'), s.want.part === false)}</div></div>` : ''}<div><h3>What its captain knows best</h3>${offers(s.here.offer)}</div></div>${crowd(v)}`],
    hail: (v) => [`<h2>${esc(v.name)}</h2>${people(s.here.hail)}`, answered(v)],
    chain: (v) => [`<h2>${esc(v.name)}</h2>${people('chain')}`, answered(v)],
    wreck: (v) => [`<h2>A wreck</h2><p class="place">It is dark in there. One thing lies where a lamp from the door can reach it.</p><p>To look further in she has to send lights over, and they do not come back.</p>`, `<h3>Found</h3><div class="picks">${s.here.finds.slice(0, s.here.shown).map((f, i) => `<div class="find">${f.card ? face(f.card, `<b class="rare ${rarity(f.card)}">${rarity(f.card)}</b>`) : f.part ? partFace(f.part) : `<div class="card oil"><header>Lamp oil</header><p>${WRECK.oil} lights come back.</p></div>`}<div class="yes">${pick(`keep:${i}`, 'Keep it', s.want.keep?.[i] === true, 'small')}${pick(`leave:${i}`, 'Leave it', s.want.keep?.[i] === false, 'small')}</div></div>`).join('')}${v.further ? pick('further', none('Look further in', `Send ${many(v.further, 'light')} over, for one thing more.`), s.want.further) : ''}</div>${crowd(v)}`],
    quiet: (v) => {
      const does = s.want.does ?? [], say = (d) => { const [w, id] = d.split(':'); return w === 'mend' ? `Mend ${QUIET.mend.lights} lights` : w === 'answer' ? 'Answer a petition' : `Drill ${card(id).name}` }, letters = s.deck.filter((c) => c === 'petition').length
      return [`<h2>Quiet water</h2><p class="place">Nobody is out here. She can lie still for a day, and a day has ${QUIET.watches} watches.</p>`, `<h3>${v.watches.left ? `${many(v.watches.left, 'watch', 'watches')} to spend` : 'The day is full'}</h3><div class="watches">${does.map((d, i) => `<button data-road="not:${i}" class="done" style="--w:${QUIET[d.split(':')[0]].watches}" title="Take it back">${esc(say(d))}<u></u></button>`).join('')}${v.watches.left ? `<span style="--w:${v.watches.left}"></span>` : ''}</div><div class="picks">${pick('mend', none(`Mend ${QUIET.mend.lights} lights`, v.then.lights >= v.then.of ? 'All her lights are lit.' : `${many(QUIET.mend.watches, 'watch', 'watches')}. ${v.then.of - v.then.lights} are dark.`))}${pick('answer', none('Answer a petition', letters ? `${many(QUIET.answer.watches, 'watch', 'watches')}. It leaves your deck.` : 'Nobody has written.'))}${v.drills.length ? v.drills.map((id) => pick(`drill:${id}`, face(R.drilled(id), `<b class="rare">drill, ${QUIET.drill.watches} watches</b>`))).join('') : ''}</div>`]
    },
    works: (v) => {
      const { stock, way, strike } = s.here, buys = s.want.buys ?? [], cost = (n) => `<b class="cost">${n}</b>`
      return [`<h2>The Works</h2><p class="place">It is aboard. Somebody lives in every machine she has, and goodwill is what they will still let you do.</p>`, `<div class="two"><div><h3>Parts</h3><div class="picks">${stock.map((q) => pick(`buy:${q.id}`, partFace(q.id, cost(q.price)), buys.includes(q.id))).join('') || none('Nothing left', 'You have what there was.')}</div></div>${way ? `<div><h3>A new way to move</h3><div class="picks">${pick('way', partFace(way.id, [...s.ways, ...s.parts].includes(way.id) ? 'yours already' : cost(way.price)), s.want.way)}</div></div>` : ''}<div class="strike"><h3>Strike a card ${cost(strike)}</h3>${chips('strike', [...new Set(s.deck)], (id) => s.want.strike === id, (id) => ` <i>${s.deck.filter((c) => c === id).length}</i>`)}</div></div>${crowd(v)}`]
    },
  }
  function answered(v) {
    const w = s.want.answer, say = SAID[s.here.hail].answers
    return `<div class="answers">${v.answers.map((a) => pick(`answer:${a.id}`, `<h3>${esc(say[a.id].order)}</h3>${price([a.costs, a.gives], s.here)}${a.can ? '' : '<p class="bad">She has not enough.</p>'}`, w === a.id, 'answer')).join('')}</div>${w ? `<p class="then">${esc(say[w].then)}</p>` : ''}${w && STOPS[s.here.hail].choices[w][1].drill ? `<h3>Which one?</h3><div class="picks">${v.drills.map((id) => pick(`drill:${id}`, face(R.drilled(id)), s.want.drill === id)).join('')}</div>` : ''}${crowd(v)}`
  }

  /** The one button that goes on: it says what will happen. */
  function go(v) {
    const w = s.want, { course: c } = v, rows = R.HARBOR.rows, does = []
    if (w.further) return { key: 'look', big: `Send ${many(v.further, 'light')} over`, small: 'and look further in' }
    const ask = { card: 'Take a card, or none', answer: 'Give an answer', drill: 'Which card?', keep: 'Keep it, or leave it', off: 'Which one goes?', course: c.next === null ? 'Where does she go first?' : `And after ${nameOf(s.chart.rows[s.at][c.next])}?` }[v.asks]
    const t = v.then, got = t.deck.filter((id, i, all) => all.slice(0, i + 1).filter((q) => q === id).length > s.deck.filter((q) => q === id).length && id !== 'petition'), out = [...new Set(s.deck)].filter((id) => t.deck.filter((q) => q === id).length < s.deck.filter((q) => q === id).length && id !== 'petition')
    for (const id of got) does.push(plainOf[id] && out.includes(plainOf[id]) ? `drills ${card(id).name}` : `takes ${card(id).name}`)
    for (const id of out) if (!got.some((g) => plainOf[g] === id)) does.push(`strikes ${card(id).name}`)
    for (const id of [...t.parts, ...t.ways]) if (![...s.parts, ...s.ways].includes(id)) does.push(`takes the ${part(id).name}`)
    for (const id of [...s.parts, ...s.ways]) if (![...t.parts, ...t.ways].includes(id)) does.push(`gives up the ${part(id).name}`)
    if (t.goodwill < s.goodwill) does.push(`pays ${s.goodwill - t.goodwill} goodwill`)
    if (t.lights < s.lights) does.push(`gives ${many(s.lights - t.lights, 'light')}`)
    const letters = t.deck.filter((q) => q === 'petition').length - s.deck.filter((q) => q === 'petition').length; if (letters > 0) does.push(many(letters, 'petition'))
    if (v.watches?.left) does.push(`${many(v.watches.left, 'watch', 'watches')} unspent`)
    const to = s.at > rows ? 'The last fight' : s.at === rows ? 'The Chain' : c.next === null ? '' : nameOf(s.chart.rows[s.at][c.next])
    return { key: ask ? null : 'sail', big: s.at > rows ? 'Fight' : 'Sail', small: ask ?? `${to}${does.length ? `<br>${does.join(', ')}` : ''}` }
  }

  // ------------------------------------------------ the sheet
  function deck(v) {
    const n = new Map(); for (const id of v.then.deck) n.set(id, (n.get(id) ?? 0) + 1)
    return `<div class="over"><h2>Your deck, ${v.then.deck.length} cards</h2><ul class="deck">${[...n].map(([id, k]) => `<li style="--tone:${card(id).tone ?? '#7f8ea8'}"><b>${k}</b><span>${esc(card(id).name)}${plainOf[id] ? ' <small>drilled</small>' : ''}</span><i>${text(id)}</i></li>`).join('')}${[...v.then.parts, ...v.then.ways.filter((w) => !R.isCard(w))].map((id) => `<li class="part"><b></b><span>${esc(part(id).name)}</span><i>${esc(part(id).text)}</i></li>`).join('')}</ul><button data-road="view:" class="go">Back</button></div>`
  }
  function draw() {
    if (!on || s.place === 'fight') { sheet.hidden = true; return }
    const v = R.see(s), odd = s.at === 0 ? '<p class="odd">The wheel answers one stop late. Order two stops now. After that you order one at each stop: not the next one, the one after it.</p>' : v.course.back ? `<p class="odd">You take the order back. Forty million people had leaned the other way, and one of them writes: ${many(TAKEN_BACK.petitions, 'petition')}.</p>` : ''
    const [left, middle] = PAGES[v.stop.kind](v), g = go(v)
    sheet.className = `road at-${v.stop.kind} see-${side}`; sheet.innerHTML = `${head(v)}${chart(v)}${odd}<section class="here"><div class="tale">${left}</div><div class="has">${middle}</div><div class="on"><button class="sail" data-road="${g.key ?? ''}"${g.key ? '' : ' disabled'}><b>${g.big}</b><span>${g.small}</span></button></div></section>${phone ? `<nav><button data-road="side:stop" class="${side === 'stop' ? 'on' : ''}">This stop</button><button data-road="side:chart" class="${side === 'chart' ? 'on' : ''}">The chart</button></nav>` : ''}${view === 'deck' ? deck(v) : ''}`
    sheet.hidden = false; tip()
  }
  /** What the stop under the pointer is and gives. */
  function tip() {
    const e = sheet.querySelector('.tip'); if (!e) return; if (!over || sailing) { e.hidden = true; return }
    const [at, l] = over.split('.').map(Number), rows = R.HARBOR.rows, q = at > rows + 1 ? { kind: 'lamp' } : at > rows ? { kind: 'chain' } : s.chart.rows[at - 1][l], { course: c } = R.see(s), alter = at === s.at + 1 && s.ordered !== null && c.nexts.includes(l) && l !== s.ordered
    e.innerHTML = `${gives(q, at <= s.at + 1)}${alter ? `<p class="bad">She is under way to another. To go here instead takes the order back: ${many(TAKEN_BACK.petitions, 'petition')} for your deck.</p>` : ''}`
    const [x, y] = spot(at, l); e.hidden = false; e.style.left = `${Math.max(13, Math.min(87, x))}%`; e.classList.toggle('up', y > 60); e.style.top = y > 60 ? 'auto' : `${y + 13}%`; e.style.bottom = y > 60 ? `${100 - y + 13}%` : 'auto'
  }

  // ------------------------------------------------ going on
  function enter() { over = null; view = null; if (s.place === 'fight') { sheet.hidden = true; begins = true; table.begin(s.fight) } else if (s.end) ends(); else { side = 'stop'; draw() } }
  /** She goes along her lane to the next stop. Any press shows the end. */
  function sails(then) {
    const from = spot(s.at, laneOf(s.at)), was = s; s = then; keep()
    if (was.at === then.at) return enter() // at the chain she is there already
    const she = sheet.querySelector('.she'), to = spot(then.at, laneOf(then.at)), done = () => { if (!sailing) return; clearTimeout(sailing.t); sailing = null; sheet.classList.remove('sailing'); enter() }
    sheet.classList.add('sailing'); sailing = { t: setTimeout(done, SAILS), done }; sheet.querySelector('.tip').hidden = true
    she.animate([{ left: `${from[0]}%`, top: `${from[1]}%` }, { left: `${to[0]}%`, top: `${to[1]}%` }], { duration: SAILS, easing: 'cubic-bezier(.45,0,.4,1)', fill: 'forwards' })
  }
  function act(key) {
    const [what, arg] = key.split(':')
    if (what === 'view') { view = arg || null; return draw() }
    if (what === 'side') { side = arg; return draw() }
    if (!R.legal(s).some((k) => k.key === key)) return
    const then = R.step(s, key).state; if (key === 'sail') return sails(then)
    s = then; keep(); draw()
  }
  /** The road is over: the lamp and what she has become, or where she stopped. */
  async function ends() {
    sheet.hidden = true; const s1 = s, last = s.log.at(-1), list = `<h3>What she sailed with</h3>${deck({ then: s }).match(/<ul[\s\S]*<\/ul>/)[0]}`
    const fights = s.log.filter((q) => q.left > 0).length, buttons = '<div class="row last"><button data-road="new" class="go">New road</button><button data-road="same">The same road again</button><button data-do="menu">Menu</button></div>'
    if (s.end === 'won') { await table.dawn?.(); if (s !== s1) return; const w = s.here.won; return table.open(`<h2>The first lamp is lit</h2><p>${many(fights, 'fight')} won, ${thousands(s.people)} people picked up. ${many(w.left, 'light')} left when the chain fell, ${w.mended} came back with the morning, and ${w.more} more than she ever had: ${s.lights} of ${s.of}.</p><p><b>Here the road ends for now.</b> The Dark lies beyond, and it is not built yet.</p>${list}${buttons}`, 'voyage') }
    table.open(`<h2>She has stopped</h2><p>${esc(where())}. ${last ? `She came into that fight with ${many(last.before, 'light')}. ` : ''}${fights ? `${many(fights, 'fight')} won before it. ` : ''}Those who fought her bring her home, and it takes all of them.</p><p>${past.drawer ? `The last card you learned, ${esc(card(past.drawer).name)}, stays in the drawer for the next captain.` : ''}</p>${list}${buttons}`, 'voyage')
  }
  const where = () => { const q = R.stopAt(s); return `In the Harbor, at ${s.at > R.HARBOR.rows ? 'the Chain' : `stop ${s.at} of ${R.HARBOR.rows}`}: ${fight(s.fighting).name}` }
  /** hard: as the menu has it. seed: null for a new one. */
  function start(hard, seed = null) { s = R.start(seed ?? 1 + Math.floor(Math.random() * 1e6), hard, { drawer: past.drawer, people: past.people }); told1 = ''; on = true; keep(); root.querySelector('.tb-panel').hidden = true; enter() }
  /** What every road leaves behind: the people, and of a lost one the last card. */
  function leaves() { past = { people: s.people, captains: past.captains + (s.end === 'lost'), drawer: s.end === 'lost' ? s.learned : past.drawer } }

  root.addEventListener('click', (e) => {
    if (sailing) { e.stopPropagation(); e.preventDefault(); return }
    const b = e.target.closest('[data-road]'); if (!b || b.disabled) return
    const key = b.dataset.road
    if (key === 'new') return start(table.choice.hard); if (key === 'same') return start(s.hard, s.seed); if (key === 'on') { on = true; keep(); root.querySelector('.tb-panel').hidden = true; return enter() }
    if (key) act(key)
  })
  sheet.addEventListener('pointerdown', () => { if (sailing) { const { done } = sailing; setTimeout(done) } }, true)
  sheet.addEventListener('pointerover', (e) => { const k = e.target.closest('[data-stop]')?.dataset.stop ?? null; if (k !== over && e.pointerType !== 'touch') { over = k; tip() } })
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
    line: () => { const live = s && !s.end; return `<h3>The road</h3><div class="row">${live ? '<button data-road="on" class="go">Back to the road</button>' : ''}<button data-road="new"${live ? '' : ' class="go"'}>${live ? 'New road' : 'Sail the Harbor'}</button></div><p class="about">${told1 ? `Your saved road does not open any more: ${told1}. ` : ''}${live ? `She is at ${s.at > R.HARBOR.rows ? 'the Chain' : s.at ? `stop ${s.at} of ${R.HARBOR.rows}` : 'her quay'}, with ${s.lights} of ${s.of} lights. A new road ends this one.` : `A chart, ${R.HARBOR.rows} stops, a deck that grows, and the first lamp.`}</p>` },
    /** The table begins a fight: true if it is the road's. Any other one leaves the road as it stands. */
    begins: () => { const mine = begins; begins = false; if (!mine) { sheet.hidden = true; if (on) { on = false; keep() } } return mine },
    /** After every order. */
    keep: (fight) => { if (on && s.place === 'fight') { s = R.stands(s, fight); keep() } },
    title: () => (on && s.place === 'fight' ? `${s.at > R.HARBOR.rows ? 'The Chain' : `Stop ${s.at} of ${R.HARBOR.rows}`}, turn` : null),
    /** The end of a fight has been seen. */
    landed: () => { if (!on || s.place !== 'fight') return false; s = R.stands(s, table.state, true); if (s.end) leaves(); keep(); enter(); return true },
    /** Where he left off, when the page is opened again. */
    open: () => { if (!on) return; if (s.place === 'fight' && toy.over(s.fight)) { s = R.stands(s, s.fight, true); if (s.end) leaves(); keep() } enter() },
    get state() { return s }, set state(q) { s = q; on = true; keep(); enter() }, get on() { return on }, act, rules: R,
  }
}
