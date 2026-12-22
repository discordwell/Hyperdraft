// Sails runs by the table with a stand-in for the fight, in three manners, and prints what a run pays beside Spire's: `node walk.mjs [runs]`.
// The stand-in knows no card. An order is good for the deck, or middling; good things make a fight cheaper, by how much is a guess (STAND_IN). So this tells what a run pays and how the risks lie to each other, never how hard it is.
import { fileURLToPath } from 'node:url'
import { chart, on, ways } from './chart.mjs'
import { dice } from './dice.mjs'
import { FIGHT, HARD, WALL, DISTRICTS, LUCK, PAGES, POOLS, QUIET, ROADS, SPIRE, STAND_IN as S, START, WORKS, WRECK } from './table.mjs'

const sum = (list) => list.reduce((a, b) => a + b, 0), mean = (list) => (list.length ? sum(list) / list.length : 0)
const LOST = { ...S.lost, hard: S.lost.wall.map((n) => n * S.hard) }, COST = Object.fromEntries(Object.entries(LOST).map(([rank, tenths]) => [rank, mean(tenths)]))
const PAYS = { fight: FIGHT, hard: HARD, wall: WALL }

/** What an order's rarity is rolled by, with the luck of the run on it. */
const odds = (s, base) => { const { raises, from } = LUCK.old; return { ...base, [raises]: base[raises] + s.luck, [from]: base[from] - s.luck } }
const add = (s, what, n = 1) => { s.log[what] = (s.log[what] ?? 0) + n }
const share = (s) => s.districts / s.max
const mend = (s, n, by) => { const got = Math.min(s.max - s.districts, n); s.districts += got; add(s, `districts: ${by}`, got) }
const strength = (s) => sum(Object.entries(s.has).map(([what, n]) => n * S.strength[what]))
const has = (s, what, n = 1) => { s.has[what] = (s.has[what] ?? 0) + n }

/** One order is laid before her. */
function shown(s, draw, trade, drilled) {
  const rarity = s.die.odds(draw.luck ? odds(s, draw.odds) : draw.odds), { raises, start, adds } = LUCK.old
  if (draw.luck) s.luck = rarity === raises ? start : s.luck + adds[rarity]
  add(s, `shown: ${rarity}`)
  return { rarity, good: s.die() < S.fits[trade === s.trade ? 'own' : 'other'], drilled: s.die() < drilled }
}
function takes(s, order) {
  has(s, order.good ? (order.rarity === 'old' ? 'old' : 'good') : 'middling'); s.deck++; add(s, `taken: ${order.rarity}`)
  if (order.drilled) { add(s, 'drilled'); if (order.good) has(s, 'drilled') } else if (order.good) s.raw++
}
const anyTrade = (s) => s.die.of([...Array(POOLS.trades).keys()])
/** One order, and no other to choose: she takes it or leaves it. */
function given(s, draw, drilled) { const order = shown(s, draw, anyTrade(s), drilled); add(s, 'given'); if (order.good || s.manner.takes === 'any') takes(s, order) }
function offer(s, trade, road) {
  const others = Array.from({ length: POOLS.trades }, (_, i) => i).filter((t) => t !== trade)
  const laid = FIGHT.offer.draws.flatMap((d) => Array.from({ length: d.times }, () => shown(s, d, d.pool === 'their trade' ? trade : s.die.of(others), FIGHT.offer.improved[road])))
  const worth = (o) => (o.good ? S.strength[o.rarity === 'old' ? 'old' : 'good'] : S.strength.middling) + (o.drilled ? S.strength.drilled : 0), best = laid.sort((a, b) => worth(b) - worth(a))[0]
  add(s, 'offers'); if (best.good || s.manner.takes === 'any') takes(s, best); else add(s, 'passed')
}
/** A machine of hers: into a free place, or where a small one stood. */
function machine(s, size) {
  if (s.machines.length < s.places) s.machines.push(size)
  else if (size === 'great' && s.machines.includes('small')) { s.machines[s.machines.indexOf('small')] = size; has(s, 'small', -1) } else return add(s, 'machines left')
  has(s, size); add(s, 'machines')
}
const size = (s) => s.die.odds(POOLS.machine)

/** Whether she is still under way after it. */
function fight(s, rank, asks, scale) {
  const x = s.die.of(LOST[rank]) * scale * S.halves ** ((strength(s) - asks) / S.half) * (s.harder ? S.harder : 1), lost = Math.min(s.districts, Math.floor(x + s.die()))
  s.harder = false; s.districts -= lost; add(s, 'districts lost', lost); add(s, rank); s.minutes += S.minutes.fight
  if (s.districts <= 0) return false
  const pay = PAYS[rank].goodwill * s.districts; s.goodwill += pay; add(s, 'goodwill earned', pay)
  if (rank !== 'wall') { if (share(s) <= FIGHT.petition.atMost) petition(s); mend(s, PAYS[rank].mended, 'the crew') }
  return true
}
const petition = (s) => { has(s, 'petition', FIGHT.petition.brings); add(s, 'petitions', FIGHT.petition.brings) }

const STOPS = {
  hail(s) {
    if ((s.has.ship ?? 0) < s.manner.ships) { has(s, 'ship'); s.deck++; s.harder = true; add(s, 'small ships') }
    else if (share(s) < s.manner.mendTo) mend(s, S.hail.districts, 'hails')
    else { s.goodwill += S.hail.goodwill; add(s, 'goodwill earned', S.hail.goodwill); petition(s) }
  },
  wreck(s, road) {
    for (const cost of WRECK.looks.slice(0, s.manner.looks)) {
      if (cost && (s.districts - cost) / s.max < Math.max(s.manner.floor, FIGHT.petition.atMost)) break
      s.districts -= cost; add(s, 'districts sent', cost); add(s, 'finds')
      const found = s.die.odds(WRECK.odds)
      if (found === 'spares') mend(s, WRECK.spares, 'spares')
      else if (found === 'machine') machine(s, size(s))
      else given(s, { odds: { old: 1 } }, FIGHT.offer.improved[road])
    }
  },
  quiet(s) {
    let left = QUIET.watches
    const mends = () => { left -= QUIET.mend.watches; mend(s, QUIET.mend.districts, 'quiet water') }
    while (left >= QUIET.mend.watches && share(s) < s.manner.mendTo) mends()
    while (left >= QUIET.drill.watches && s.raw > 0) { left -= QUIET.drill.watches; s.raw--; has(s, 'drilled'); add(s, 'drilled'); add(s, 'drilled in quiet water') }
    while (left >= QUIET.answer.watches && s.has.petition > 0) { left -= QUIET.answer.watches; has(s, 'petition', -1); add(s, 'petitions answered') }
    while (left >= QUIET.mend.watches && s.districts < s.max) mends()
  },
  works(s) {
    add(s, 'goodwill on entering the Works', s.goodwill)
    const buy = (price, on) => { if (s.goodwill < price) return false; s.goodwill -= price; add(s, 'goodwill spent', price); add(s, `spent: ${on}`, price); return true }
    const stock = Array.from({ length: WORKS.machines }, () => size(s)).sort((a, b) => WORKS.price[b] - WORKS.price[a])
    for (const m of stock) if (s.machines.length < s.places && buy(WORKS.price[m], 'machines')) machine(s, m)
    if ((s.has.page ?? 0) < PAGES.most && buy(WORKS.page, 'pages')) { has(s, 'page'); add(s, 'pages') }
    if (buy(WORKS.strike + WORKS.more * (s.log.struck ?? 0), 'orders struck')) { add(s, 'struck'); s.deck--; has(s, s.has.petition > 0 ? 'petition' : 'strike', s.has.petition > 0 ? -1 : 1) }
  },
}

/** How good a way looks from here, by what this manner wants and what a fight costs on the whole. */
function looks(s, c, from, lanes, scale) {
  let districts = s.districts, worth = 0
  lanes.forEach((lane, i) => {
    const stop = c.rows[from + i][lane], kind = stop.mark === 'flag' ? 'flag' : stop.kind, rank = COST[kind] && kind
    if (kind === 'hard' && districts / s.max < s.manner.floor) worth -= S.ruin
    worth += s.manner.wants[kind] + (kind === 'fight' && stop.trade === s.trade ? S.ownTrade : 0)
    if (rank) districts += FIGHT.mended - COST[rank] * scale
    if (kind === 'quiet') districts = Math.min(s.max, districts + QUIET.watches * QUIET.mend.districts)
    if (districts <= 0) worth -= S.ruin
  })
  return worth - (districts <= COST.wall * scale ? S.ruin : 0)
}
const best = (s, c, row, lane, scale) => [...ways(c, row, lane)].map((w) => [looks(s, c, row, w, scale), w]).sort((a, b) => b[0] - a[0])[0][1]

/** One run. `late`: the wheel answers one stop late on the chart, as it does in the game. */
export function sail(seed, manner, late = true) {
  const die = dice(seed, 'walk'), s = { die, manner: S.manners[manner], districts: DISTRICTS.hard[0], max: DISTRICTS.hard[0], goodwill: START.goodwill, deck: START.deck, raw: 0, has: {}, machines: [], places: 0, luck: LUCK.old.start, harder: false, minutes: 0, log: {} }
  s.trade = anyTrade(s); has(s, 'good'); has(s, 'drilled'); s.deck++; add(s, 'drilled') // the order from the desk
  const gone = []
  for (const [road, R] of ROADS.entries()) {
    const c = chart(seed, road, gone), scale = s.max / S.of, asks = (row) => S.asks[road] + (S.asks[road + 1] - S.asks[road]) * (row / R.rows)
    s.places = R.places; gone.push(...c.rows.flat().map((x) => x.machine).filter(Boolean)); s.minutes += S.minutes.stop
    let [lane, next] = best(s, c, 0, null, scale) // she lies still: two orders
    for (const [row, stops] of c.rows.entries()) {
      const stop = stops[lane], false_ = stop.true === false, kind = false_ ? 'fight' : stop.kind
      if (false_) { s.harder = true; add(s, 'false flags') }
      if (LOST[kind]) {
        if (!fight(s, kind, asks(row), scale)) return { ...s, end: `${R.name}, ${kind === 'hard' ? 'a hard fight' : 'a fight'}`, road }
        if (kind === 'hard') { machine(s, stop.machine.split(' ')[0]); given(s, HARD.captain.draws[0], HARD.captain.improved[road]) } else offer(s, stop.trade ?? anyTrade(s), road)
      } else { add(s, kind); s.minutes += S.minutes.stop; STOPS[kind](s, road) }
      if (row + 1 === c.rows.length) break
      if (!late) { lane = best(s, c, row, lane, scale)[1]; continue }
      lane = next; if (row + 1 + 1 < c.rows.length) next = best(s, c, row + 1, lane, scale)[1]
    }
    if (!fight(s, 'wall', asks(R.rows), scale)) return { ...s, end: `${R.name}, the last fight`, road }
    if (road + 1 === ROADS.length) return { ...s, end: 'home', road: ROADS.length }
    mend(s, Math.ceil((s.max - s.districts) * WALL.mends), 'the wall'); s.max += WALL.districts; s.districts += WALL.districts; has(s, 'hall')
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const runs = +(process.argv.at(-1)) || S.runs, all = Object.fromEntries(Object.keys(S.manners).map((m) => [m, Array.from({ length: runs }, (_, seed) => sail(seed, m))]))
  const to = (n, d = 1) => n.toFixed(d), pc = (a, b) => `${Math.round(100 * a / (b || 1))}`
  const last = (m) => all[m].filter((r) => (r.log.wall ?? 0) >= ROADS.length - 1 + (r.end === 'home' ? 1 : 0) && (r.end === 'home' || r.end.endsWith('last fight'))) // came to the last wall
  const row = (name, f, spire) => console.log(`| ${name} | ${Object.keys(all).map((m) => f(m)).join(' | ')} | ${spire ?? ''} |`)
  const log = (...keys) => (m) => keys.map((k) => to(mean(last(m).map((r) => r.log[k] ?? 0)))).join(', ')
  console.log(`${runs} runs in each manner on Hard. Means over those that came to the last wall.\n${Object.entries(S.manners).map(([m, x]) => `${m}: ${x.says}.`).join('\n')}\n`)
  row('', (m) => m, 'Spire'); row('---', () => '---', '---')
  row('Fights, hard fights, last fights', log('fight', 'hard', 'wall'), `${SPIRE.fights}, ${SPIRE.hard}, ${SPIRE.last}`)
  row('Quiet water, the Works, hails, wrecks', log('quiet', 'works', 'hail', 'wreck'), `${SPIRE.rests}, ${SPIRE.shops}, ${SPIRE.events}, ${SPIRE.treasure} chests`)
  row('False flags among the fights', log('false flags'))
  row('Minutes', (m) => to(mean(last(m).map((r) => r.minutes)), 0), SPIRE.minutes)
  row('Goodwill earned, and to start with', (m) => `${log('goodwill earned')(m)}, ${START.goodwill}`, SPIRE.money)
  row('Goodwill on entering the Works, and spent there', (m) => ['goodwill on entering the Works', 'goodwill spent'].map((k) => to(sum(last(m).map((r) => r.log[k] ?? 0)) / sum(last(m).map((r) => r.log.works ?? 0)), 0)).join(', '))
  row('Spent on machines, pages, orders struck', log('spent: machines', 'spent: pages', 'spent: orders struck'))
  row('Orders shown: plain, seldom, old', log('shown: plain', 'shown: seldom', 'shown: old'), `${SPIRE.shown} in all, ${SPIRE.old} rare`)
  row('A given order is shown, times a run: plain, seldom, old', (m) => Object.entries(POOLS.order).map(([r, n]) => to(mean(last(m).map((x) => x.log[`shown: ${r}`] ?? 0)) / n, 1)).join(', '), SPIRE.each)
  row('Offers of three, single orders shown, orders taken', (m) => `${log('offers', 'given')(m)}, ${to(mean(last(m).map((r) => sum(Object.keys(POOLS.order).map((k) => r.log[`taken: ${k}`] ?? 0)))))}`, SPIRE.offers)
  row('Deck at the end, and drilled of it', (m) => `${to(mean(last(m).map((r) => r.deck)))}, ${log('drilled')(m)}`, `${SPIRE.deck}, ${SPIRE.improved}`)
  row('Machines, pages, small ships', log('machines', 'pages', 'small ships'), `${SPIRE.machines} relics`)
  row('Orders struck, petitions come, answered', log('struck', 'petitions', 'petitions answered'))
  row('Districts lost in fights, and sent to wrecks', log('districts lost', 'districts sent'))
  row('Districts back: crew, quiet water, walls, spares and hails', (m) => `${log('districts: the crew', 'districts: quiet water', 'districts: the wall')(m)}, ${to(mean(last(m).map((r) => (r.log['districts: spares'] ?? 0) + (r.log['districts: hails'] ?? 0))))}`)
  console.log('\nOf 100 runs, with the stand-in:\n'); row('', (m) => m, 'Spire'); row('---', () => '---', '---')
  ROADS.forEach((R, i) => row(`Came past ${R.end}`, (m) => pc(all[m].filter((r) => r.road > i).length, runs), i + 1 === ROADS.length ? SPIRE.won : ''))
  row('Lost to a hard fight, of those lost', (m) => pc(all[m].filter((r) => r.end.endsWith('hard fight')).length, all[m].filter((r) => r.end !== 'home').length))
}
