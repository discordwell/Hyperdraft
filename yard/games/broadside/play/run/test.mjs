// node --test run/test.mjs, from play/. The chart's rules are checked here by sailing every way there is, not by asking the chart.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chart, on, ways } from './chart.mjs'
import * as T from './table.mjs'

const SEEDS = 200
test(`the chart keeps every rule of the table on ${SEEDS} seeds`, () => {
  for (let seed = 0; seed < SEEDS; seed++) T.ACTS.forEach((R, act) => {
    const c = chart(seed, act), at = `${R.name}, seed ${seed}`, all = c.rows.slice(R.first ? 1 : 0, -1).flat()
    assert.equal(c.rows.length, R.rows, at); assert.ok(c.rows.every((row) => row.length === R.abreast), at)
    for (const [kind, n] of Object.entries(R.holds)) assert.equal(all.filter((s) => s.kind === kind).length, n, `${at}: ${kind}`)
    assert.deepEqual(c.rows.at(-1).map((s) => s.kind), R.last, at); if (R.first) assert.ok(c.rows[0].every((s) => s.kind === R.first), at)
    c.rows.forEach((row, r) => { if (r + 1 < R.captains.from) assert.ok(row.every((s) => s.kind !== 'captain'), `${at}: a captain in row ${r + 1}`) })
    const whose = (row) => row.filter((s) => s.kind === 'fight').map((s) => s.trade), n = [0, 1, 2].map((t) => whose(c.rows.flat()).filter((q) => q === t).length)
    for (const row of c.rows) assert.equal(new Set(whose(row)).size, Math.min(T.KINDS, whose(row).length), `${at}: two fights of one kind abreast`)
    assert.ok(Math.max(...n) - Math.min(...n) <= 1, `${at}: the kinds stand ${n}`)
    c.rows.slice(0, -1).forEach((row, r) => row.forEach((_, lane) => {
      const next = on(c, r, lane); assert.ok(next.includes(lane), `${at}: straight on is shut`)
      if (lane) assert.ok(!(on(c, r, lane).includes(lane - 1) && on(c, r, lane - 1).includes(lane)), `${at}: two ways cross`)
    }))
    const mends = (r, l, n) => on(c, r, l).some((m) => T.BACK.at.includes(c.rows[r + 1][m].kind) || (n > 1 && r + 2 < R.rows && mends(r + 1, m, n - 1))); c.rows.slice(0, -1).forEach((row, r) => row.forEach((_, l) => assert.ok(mends(r, l, T.BACK.within), `${at}: from stop ${r + 1} nothing mends her soon`)))
    for (const way of ways(c)) {
      const n = (kind) => way.filter((lane, r) => c.rows[r][lane].kind === kind).length; assert.ok(n('captain') >= R.captains.least && n('captain') <= R.captains.most && n('fight') <= R.fights, `${at}: ${n('captain')} captains and ${n('fight')} short fights on one way`)
      let run = 0; const alone = way.slice(0, -1).map((lane, r) => on(c, r, lane).length === 1); assert.ok(alone.filter(Boolean).length <= T.ALONE.most && !alone.some((one, r) => one && alone[r + 1]), `${at}: orders with one answer ${alone}`)
      way.forEach((lane, r) => {
        const kind = c.rows[r][lane].kind, before = r ? c.rows[r - 1][way[r - 1]].kind : null; run = kind === 'captain' ? run + 1 : 0
        if (run > T.RUNNING.captains || (kind === before && T.RUNNING.never.includes(kind))) assert.fail(`${at}: ${before}, ${kind}, ${run} captains running`)
      })
    }
  })
})
test('one seed, one chart', () => assert.deepEqual(chart(7, 1), chart(7, 1)))
test('the table is the only place a number of the chart stands', () => {
  const code = readFileSync(new URL('chart.mjs', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, ' ').replace(/'[^'\n]*'/g, "''").replace(/`[^`$]*`/g, '``')
  assert.deepEqual([...code.matchAll(/(?<![\w$#.])\d+(?:\.\d+)?/g)].map((m) => m[0]).filter((n) => !['0', '1', '100'].includes(n)), [])
})
test('every signal has a choice that costs nothing, stands in an act, and nothing in it is without a word', () => {
  for (const [id, { name, acts, choices }] of Object.entries(T.SIGNALS)) {
    const all = Object.values(choices); assert.ok(name && acts.length && acts.every((a) => T.ACTS[a]), id); assert.ok(all.length >= 2 && all.length <= 4, id)
    assert.ok(all.some(([, costs]) => !Object.keys(costs).length), `${id}: nothing is free`)
    for (const c of all) { const { costs, gives } = T.told(c, ['a', 'b', 'c']); assert.ok(c[0] && !/undefined|NaN/.test(costs + gives), `${id}: ${costs}, ${gives}`) }
  }
  assert.ok(T.ACTS[0].captains.from > 2, 'no run begins with a captain at its first two stops'); const [least, most] = ['least', 'most'].map((k) => T.ACTS.reduce((n, a) => n + a.captains[k] + 1, 0)); assert.ok(least >= 10 && most <= 14, `${least} to ${most} captains in a run`); for (const act of T.ACTS.keys()) assert.ok(Object.values(T.SIGNALS).filter((s) => s.acts.includes(act)).length >= 3, `act ${act + 1}`)
})
