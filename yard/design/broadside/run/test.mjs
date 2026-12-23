// node --test run/test.mjs, from yard/design/broadside. The chart's rules are checked here by sailing every way there is, not by asking the chart.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chart, on, ways } from './chart.mjs'
import * as T from './table.mjs'
import { WORDS } from './words.mjs'
import { sail } from './walk.mjs'

const HERE = new URL('.', import.meta.url), DOCS = new URL('../../../../docs/yard/broadside/world-ship/', HERE), read = (at, base = HERE) => readFileSync(new URL(at, base), 'utf8')
const SEEDS = 500

test(`the chart keeps every rule of the table on ${SEEDS} seeds`, () => {
  for (let seed = 0; seed < SEEDS; seed++) {
    const machines = []
    T.ROADS.forEach((R, road) => {
      const c = chart(seed, road, machines), at = `${R.name}, seed ${seed}`, free = c.rows.slice(R.first ? 1 : 0, -1), all = free.flat()
      assert.equal(c.rows.length, R.rows, at); assert.ok(c.rows.every((row) => row.length === R.abreast), at)
      for (const [kind, n] of Object.entries(R.holds)) assert.equal(all.filter((s) => s.kind === kind).length, n, `${at}: ${kind}`)
      assert.deepEqual(c.rows.at(-1).map((s) => s.kind), R.last, at)
      if (R.first) assert.ok(c.rows[0].every((s) => s.kind === R.first && s.soft), at)
      assert.equal(all.filter((s) => s.true === false).length, R.falseFlags, `${at}: false flags`)
      assert.equal(all.filter((s) => s.mark === 'flag').length, R.falseFlags ? R.holds.hail : 0, `${at}: only the Cracks hide what a mark is`)
      c.rows.forEach((row, r) => { if (r + 1 < R.hardFrom) assert.ok(row.every((s) => s.kind !== 'hard'), `${at}: a hard fight in row ${r + 1}`); assert.ok(row.filter((s) => s.kind === 'hard').length <= 1, `${at}: two hard fights abreast`) })
      const pages = c.rows.flat().filter((s) => s.kind === 'works').map((s) => s.page); assert.equal(new Set(pages).size, pages.length, `${at}: a page lies open twice`); assert.ok(pages.every((p) => R.pages.includes(p)), at)
      const whose = (row) => row.filter((s) => s.kind === 'fight').map((s) => s.trade), n = [0, 1, 2].map((t) => whose(c.rows.flat()).filter((q) => q === t).length)
      for (const row of c.rows) assert.equal(new Set(whose(row)).size, Math.min(T.POOLS.trades, whose(row).length), `${at}: two fights of one trade abreast`)
      assert.ok(Math.max(...n) - Math.min(...n) <= 1, `${at}: the trades stand ${n}`)
      machines.push(...all.map((s) => s.machine).filter(Boolean)); assert.equal(new Set(machines).size, machines.length, `${at}: a machine comes twice in a run`)
      c.rows.slice(0, -1).forEach((row, r) => row.forEach((_, lane) => {
        const next = on(c, r, lane); assert.ok(next.includes(lane), `${at}: straight on is shut`)
        assert.ok(next.some((l) => c.rows[r + 1][l].kind !== 'hard'), `${at}: a hard fight is the only way on`)
        if (lane) assert.ok(!(on(c, r, lane).includes(lane - 1) && on(c, r, lane - 1).includes(lane)), `${at}: two ways cross`)
      }))
      for (const way of ways(c)) {
        let run = 0; const alone = way.slice(0, -1).map((lane, r) => on(c, r, lane).length === 1); assert.ok(alone.filter(Boolean).length <= T.ALONE.most && !alone.some((one, r) => one && alone[r + 1]), `${at}: orders with one answer ${alone}`)
        way.forEach((lane, r) => {
          const kind = c.rows[r][lane].kind, before = r ? c.rows[r - 1][way[r - 1]].kind : null
          run = kind === 'fight' || kind === 'hard' ? run + 1 : 0
          if (run > T.RUNNING.fights || (kind === before && T.RUNNING.never.includes(kind))) assert.fail(`${at}: ${before}, ${kind}, ${run} fights running`)
        })
      }
    })
  }
})
test('one seed, one chart', () => assert.deepEqual(chart(7, 1), chart(7, 1)))

test('the table is the only place a number stands', () => {
  for (const file of ['chart.mjs', 'walk.mjs']) {
    const code = read(file).replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, ' ').replace(/'[^'\n]*'/g, "''").replace(/`[^`$]*`/g, '``')
    const found = [...code.matchAll(/(?<![\w$#.])\d+(?:\.\d+)?/g)].map((m) => m[0]).filter((n) => !['0', '1', '100'].includes(n))
    assert.deepEqual(found, [], `${file} has numbers of its own`)
  }
})
test('the document tells what the table says', () => {
  const doc = read('run.md', DOCS), row = (name) => doc.split('\n').find((l) => l.startsWith(`| ${name}`))?.split('|').slice(2, 5).map((c) => c.trim()) ?? assert.fail(`no row "${name}"`)
  const names = { 'Fight |': 'fight', 'Hard fight |': 'hard', 'Hail (': 'hail', 'Wreck |': 'wreck', 'Quiet water |': 'quiet', 'The Works |': 'works' }
  for (const [name, kind] of Object.entries(names)) T.ROADS.forEach((R, i) => {
    const more = (R.first === kind ? R.abreast : 0) + R.last.filter((k) => k === kind).length, told = [...row(name)[i].matchAll(/\d+/g)].reduce((a, m) => a + +m[0], 0)
    assert.equal(told, R.holds[kind] + more, `${kind} on ${R.name}`)
  })
  T.ROADS.forEach((R, i) => assert.equal(row('Abreast, and rows')[i], `${R.abreast}, ${R.rows}`))
  T.DISTRICTS.hard.forEach((n, i) => assert.ok(row('Her districts on Hard')[i].startsWith(`${n} (${T.DISTRICTS.regular[i]})`)))
  const { WORKS: W, QUIET: Q, WRECK: K, POOLS: P, HARD: H } = T, odds = T.FIGHT.offer.draws[0].odds
  for (const line of [
    `Three parts (${W.price.small} or ${W.price.great} goodwill), the page that lies open (${W.page}), a card struck out of the book (${W.strike}, and ${W.more} more each time)`,
    `an old card ${K.odds.old} in 100, a part ${K.odds.machine}, spares ${K.odds.spares} (${K.spares} districts)`, `${K.looks[1]} for a second thing, ${K.looks[2]} for a third`, `Mend ${Q.mend.districts} districts: one watch`,
    `${odds.plain}, ${odds.seldom} and ${odds.old} in 100`, `${P.order.plain + P.order.seldom + P.order.old} cards (${P.order.plain} plain, ${P.order.seldom} rare, ${P.order.old} old`,
    `${P.ship} small ships, ${P.machine.small + P.machine.great} parts, ${P.page} pages, ${P.hall} halls`, `rare (${H.captain.draws[0].odds.seldom} in 100) or old`, `${T.START.goodwill} goodwill`,
  ]) assert.ok(doc.includes(line), `run.md does not say "${line}"`)
})
test('every stop has its words, a choice that costs nothing, and its prices as the table has them', () => {
  const doc = read('first-stops.md', DOCS), parts = doc.split(/^## /m).slice(1), promised = []
  for (const [id, stop] of Object.entries(T.STOPS)) {
    const part = parts.find((p) => p.split('\n')[0].includes(stop.name)) ?? assert.fail(`no words for ${id}`), rows = part.split('\n').filter((l) => /^\| \*\*/.test(l)).map((l) => l.split('|').map((c) => c.trim()))
    assert.deepEqual(rows.map((r) => [r[2], r[3]]), Object.values(stop.choices).map((c) => { const t = T.told(c); return [t.costs, t.gives] }), stop.name)
    assert.ok(Object.values(stop.choices).some(([costs]) => !Object.keys(costs).length), `${stop.name}: nothing is free`)
    if (stop.at === 'hail') assert.ok(Object.values(stop.choices).some(([, gives]) => gives.ship === stop.ship), `${stop.name}: nobody comes along`)
    for (const [, gives] of Object.values(stop.choices)) if (gives.promise) promised.push([stop, gives.promise])
  }
  assert.deepEqual(promised.map(([, p]) => p).sort(), Object.keys(T.PROMISES).sort())
  const order = (road, at) => T.ROADS.findIndex((r) => r.id === road) * 3 + ['first', 'hail', 'last'].indexOf(at)
  for (const [id, stop] of Object.entries(T.STOPS)) { // and what the page says beside the choices is what the document says (the rest of words.mjs: road.test.mjs)
    const { kept = {}, won } = WORDS[id] ?? assert.fail(`words.mjs has no ${id}`); assert.equal(!!won, stop.at === 'last', `${id}: words for a wall`)
    for (const text of [...Object.values(kept).map((q) => q.slice(1)), ...(won ? [won.place, ...won.says.map((q) => `"${q[1]}"`)] : [])]) assert.ok(doc.includes(text), `${id}: ${text}`)
  }
  for (const [pid, p] of Object.entries(T.PROMISES)) assert.ok(Object.entries(T.STOPS).some(([id, q]) => q.road === p.road && q.at === p.at && WORDS[id].kept?.[pid]), `the page has no words for ${pid}`)
  for (const [stop, id] of promised) {
    const kept = T.PROMISES[id]; assert.ok(order(kept.road, kept.at) > order(stop.road, stop.at), `${id} is kept before it is made`)
    assert.ok(doc.includes(`*Gives: ${T.told([{}, kept.gives]).gives}*`), `${id} is not kept in words`)
  }
})
test('whatever has a drawback can be left, wherever it comes from', () => {
  const given = [...Object.values(T.STOPS).flatMap((s) => Object.values(s.choices).map(([, gives]) => gives)), ...Object.values(T.PROMISES).map((p) => p.gives)].flatMap(Object.keys)
  const drawn = [T.START, T.FIGHT, T.HARD, T.WALL].flatMap((q) => [q.offer, q.captain]).filter(Boolean).flatMap((o) => o.draws.map((d) => (d.pool.endsWith('trade') ? 'order' : d.pool)))
  const burdens = ['order', 'machine', 'ship', 'hall'].filter((k) => given.includes(k) || drawn.includes(k)); assert.equal(burdens.length, 4)
  for (const k of burdens) assert.ok(T.LEFT[k], `nothing says what stays as it is without the ${k}`)
  for (const h of Object.values(T.HALLS)) assert.ok(!h.must, `${h.name} leaves no way to say no`)
})
test('a run ends, and its districts add up', () => {
  for (const manner of Object.keys(T.STAND_IN.manners)) for (let seed = 0; seed < 40; seed++) {
    const r = sail(seed, manner), back = Object.entries(r.log).filter(([k]) => k.startsWith('districts: ')).reduce((a, [, n]) => a + n, 0)
    assert.ok(r.end === 'home' ? r.districts > 0 : r.districts === 0, `${manner} ${seed}: ${r.end} with ${r.districts}`)
    assert.equal(T.DISTRICTS.hard[0] + back + Math.min(r.road, 2) * T.WALL.districts - (r.log['districts lost'] ?? 0) - (r.log['districts sent'] ?? 0), r.districts, `${manner} ${seed}`)
    assert.ok(r.districts <= r.max && r.machines.length <= T.ROADS.at(-1).places)
  }
})
