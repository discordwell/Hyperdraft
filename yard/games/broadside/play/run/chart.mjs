// One seed, one chart. Lanes she can always go straight on in, and water to cross over by. What stands on it is dealt from the table and never rolled.
// `node chart.mjs [seed]` draws the three charts of a run; `node chart.mjs passes [seeds]` counts what one way through them can meet.
import { dice } from './dice.mjs'
import { ALONE, POOLS, ROADS, RUNNING } from './table.mjs'

const range = (n) => Array.from({ length: n }, (_, i) => i)
export const FIGHTS = ['fight', 'hard']

/** The lanes open from `lane` between a row and the one after it. */
export const on = (chart, row, lane) => {
  const cross = chart.cross[row]
  return [lane, ...(cross[lane] === 1 ? [lane + 1] : []), ...(lane > 0 && cross[lane - 1] === -1 ? [lane - 1] : [])].sort()
}
/** Every way from a stop to the last row, as lanes. */
export function* ways(chart, row = 0, lane = null) {
  for (const l of lane === null ? range(chart.rows[row].length) : [lane]) {
    if (row === chart.rows.length - 1) yield [l]
    else for (const next of on(chart, row, l)) for (const rest of ways(chart, row + 1, next)) yield [l, ...rest]
  }
}
/** How many of each kind one way through it passes: the least, the mean and the most of all its ways (`Act.passes` of the wiki's plan). */
export function passes(chart) {
  const all = [...ways(chart)].map((way) => way.map((lane, row) => chart.rows[row][lane].kind)), kinds = [...new Set(chart.rows.flat().map((s) => s.kind))]
  return Object.fromEntries(kinds.map((kind) => { const n = all.map((way) => way.filter((k) => k === kind).length); return [kind, { least: Math.min(...n), mean: n.reduce((a, b) => a + b, 0) / n.length, most: Math.max(...n) }] }))
}
/** Whether the kinds may stand so: looked at stop by stop, from the last row back. */
function stands(kinds, chart, road) {
  const fights = kinds.map((r) => r.map(() => 0)) // how many fights run on from here at most
  for (let r = kinds.length - 1; r >= 0; r--) {
    if (kinds[r].filter((k) => k === 'hard').length > 1 || (r + 1 < road.hardFrom && kinds[r].includes('hard'))) return false
    for (const l of range(road.abreast)) {
      const kind = kinds[r][l], after = r === kinds.length - 1 ? [] : on(chart, r, l), next = after.map((n) => kinds[r + 1][n])
      if (RUNNING.never.includes(kind) && next.includes(kind)) return false
      if (next.length && next.every((k) => k === 'hard')) return false
      if (FIGHTS.includes(kind)) fights[r][l] = 1 + Math.max(0, ...after.map((n) => fights[r + 1][n]))
      if (fights[r][l] > RUNNING.fights) return false
    }
  }
  return true
}
/** The water between the rows: straight on always, and here and there one way across, so that hardly an order has only one answer (`ALONE`). */
function crossings(R, die) {
  const lanes = range(R.abreast), alone = (cross, r, l) => on({ cross }, r, l).length === 1
  for (;;) {
    const cross = []; let met = lanes.map(() => 0) // how many such orders lie behind her at most when she comes to each lane
    for (const r of range(R.rows - 1)) {
      do cross[r] = range(R.abreast - 1).map(() => (die() < R.crossings ? die.of([1, -1]) : 0)); while (lanes.every((l) => alone(cross, r, l)) || (r && lanes.some((l) => alone(cross, r - 1, l) && alone(cross, r, l))))
      met = lanes.map((to) => Math.max(...lanes.filter((l) => on({ cross }, r, l).includes(to)).map((l) => met[l] + alone(cross, r, l))))
    }
    if (Math.max(...met) <= ALONE.most) return cross
  }
}
/** `road`: 0, 1 or 2. `gone`: the machines this run has shown, which do not come again. */
export function chart(seed, road, gone = []) {
  const R = ROADS[road], die = dice(seed, R.id), rows = range(R.rows), free = rows.filter((r) => !(r === 0 && R.first) && r !== R.rows - 1)
  const bag = Object.entries(R.holds).flatMap(([kind, n]) => Array(n).fill(kind))
  for (;;) {
    const cross = crossings(R, die)
    for (const _ of range(100)) { // the water holds for a hundred deals of what stands on it
      const dealt = die.shuffle(bag), kinds = rows.map((r) => (free.includes(r) ? dealt.splice(0, R.abreast) : r === 0 ? Array(R.abreast).fill(R.first) : [...R.last]))
      if (stands(kinds, { cross, rows: kinds }, R)) return { road: R.id, name: R.name, cross, rows: filled(kinds, cross, R, die, gone), end: R.end }
    }
  }
}
/** Whose fights they are, dealt like cards from a pile with as many of each trade: no two abreast are alike while there is another, and of a hundred such deals the one that mixes them best on every way. */
function trades(kinds, cross, die) {
  const lanes = kinds.map((row) => range(row.length).filter((l) => row[l] === 'fight')), all = lanes.flat().length
  const met = [...new Set([...ways({ rows: kinds, cross })].map((way) => way.map((l, r) => (kinds[r][l] === 'fight' ? `${r}.${l}` : '')).filter(Boolean).join()))].map((way) => way.split(','))
  let best = null, least = Infinity
  for (const _ of range(100)) {
    const from = die.of(range(POOLS.trades)), left = range(POOLS.trades).map((t) => range(all).filter((i) => (i + from) % POOLS.trades === t).length), dealt = {}
    lanes.forEach((row, r) => {
      const abreast = range(POOLS.trades).map(() => 0)
      for (const l of die.shuffle(row)) { const [t] = die.shuffle(range(POOLS.trades)).sort((a, b) => abreast[a] - abreast[b] || left[b] - left[a]); abreast[t]++; left[t]--; dealt[`${r}.${l}`] = t }
    })
    const alike = met.map((way) => way.reduce((n, a, i) => n + way.filter((b, k) => k > i && dealt[b] === dealt[a]).length + (dealt[a] === dealt[way[i + 1]]), 0)), bad = Math.max(...alike) * met.length + alike.reduce((a, b) => a + b, 0)
    if (bad < least) { least = bad; best = dealt }
  }
  return best
}
/** What each mark says besides its kind. */
function filled(kinds, cross, R, die, gone) {
  const whose = trades(kinds, cross, die), machines = [...range(POOLS.machine.small).map((i) => `small ${i}`), ...range(POOLS.machine.great).map((i) => `great ${i}`)].filter((m) => !gone.includes(m))
  const deal = { hard: die.shuffle(range(POOLS.hard[R.id])), machine: die.shuffle(machines), page: die.shuffle(R.pages), truth: die.shuffle(range(R.holds.hail).map((i) => i >= R.falseFlags)) }
  return kinds.map((row, r) => row.map((kind, l) => {
    if (kind === 'fight') return { kind, trade: whose[`${r}.${l}`], ...(r === 0 && R.first && { soft: true }) }
    if (kind === 'hard') return { kind, who: deal.hard.pop(), machine: deal.machine.pop() }
    if (kind === 'works') return { kind, page: deal.page.pop() }
    if (kind === 'hail') return { kind, ship: die.of(range(POOLS.ship)), ...(R.falseFlags && { mark: 'flag', true: deal.truth.pop() }) }
    return { kind }
  }))
}

const asked = globalThis.process?.argv?.[1]?.endsWith('/chart.mjs') // from the command line, and not by a page, which has this file too
if (asked && process.argv.includes('passes')) {
  const runs = +process.argv.at(-1) || 100, to = (n) => (n / runs).toFixed(1)
  for (const [road, R] of ROADS.entries()) {
    const got = {}
    for (const seed of range(runs)) for (const [kind, n] of Object.entries(passes(chart(seed, road)))) for (const k in n) { got[kind] ??= { least: 0, mean: 0, most: 0 }; got[kind][k] += n[k] }
    console.log(`${R.name}. The least, the mean and the most a way passes, over ${runs} charts: ${Object.entries(got).map(([kind, n]) => `${kind} ${to(n.least)}, ${to(n.mean)}, ${to(n.most)}`).join('; ')}`)
  }
} else if (asked) {
  const mark = { fight: 'fight', hard: 'HARD', hail: 'hail', wreck: 'wreck', quiet: 'quiet', works: 'Works' }, wide = mark.fight.length + 1
  for (const road of range(ROADS.length)) {
    const c = chart(process.argv.at(-1), road), lines = [`${c.end.toUpperCase()}`]
    c.rows.forEach((row, r) => {
      lines.push(row.map((s) => (s.mark ?? mark[s.kind]).padEnd(wide)).join('   '))
      if (c.cross[r]) lines.push(row.map((_, l) => '  |  '.padEnd(wide) + ({ 1: ' / ', [-1]: ' \\ ', 0: '   ' }[c.cross[r][l] ?? 0])).join(''))
    })
    console.log(`\n${c.name}, from the bottom up\n\n${[lines[0], ...lines.slice(1).reverse()].join('\n')}`)
  }
}
