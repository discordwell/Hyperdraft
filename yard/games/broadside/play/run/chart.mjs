// One seed, one chart. Lanes she can always go straight on in, and here and there a way across. What stands on it is dealt from the table and never rolled.
// `node chart.mjs [seed]` draws the three charts of a run; `node chart.mjs passes [seeds]` counts what one way through them can meet.
import { dice } from './dice.mjs'
import { ACTS, ALONE, BACK, KINDS, RUNNING } from './table.mjs'

const range = (n) => Array.from({ length: n }, (_, i) => i)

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
/** What stands on an act's stops. As many rows as every way has to pass captains are full of them, so that one chooses there whom to meet and not whether; the others are laid from the last one back, each row out of what is left and as the table allows it with those behind it, and where no row fits any more the one behind it is laid otherwise. Null where that comes to nothing in a hundred rows. */
function lay(cross, road, die) {
  const kinds = [], met = [], back = [], left = { ...road.holds, captain: road.holds.captain - road.captains.least * road.abreast }, last = road.rows - 1, { captains, fights } = road, full = die.shuffle(range(last).slice(captains.from - 1)).slice(0, captains.least) // from a stop to the last row: { run: how many captains one after another, least and most: how many in all, fights: the short ones at most }, and how many stops it is to the next one that mends
  const stands = (r) => {
    if (r + 1 < captains.from && kinds[r].includes('captain')) return false
    met[r] = []; back[r] = []
    return kinds[r].every((kind, l) => {
      const after = r === last ? [] : on({ cross }, r, l), next = after.map((n) => kinds[r + 1][n])
      const c = +(kind === 'captain'), to = after.length ? after.map((n) => met[r + 1][n]) : [{ run: 0, least: 0, most: 0, fights: 0 }], m = met[r][l] = { run: c && 1 + Math.max(...to.map((q) => q.run)), least: c + Math.min(...to.map((q) => q.least)), most: c + Math.max(...to.map((q) => q.most)), fights: +(kind === 'fight') + Math.max(...to.map((q) => q.fights)) }
      back[r][l] = next.length ? 1 + Math.min(...after.map((n) => (BACK.at.includes(kinds[r + 1][n]) ? 0 : back[r + 1][n]))) : 0
      return !(RUNNING.never.includes(kind) && next.includes(kind)) && m.run <= RUNNING.captains && m.most <= captains.most && (r || m.least >= captains.least) && m.fights <= fights - (r && road.first === 'fight') && back[r][l] <= BACK.within
    })
  }
  /** Every row that can be laid out of what is left, in an order by lot: what there is more of comes sooner. */
  const drawn = () => {
    const all = [], row = []
    const more = (many) => { if (row.length === road.abreast) return void all.push({ row: [...row], by: -Math.log(1 - die()) / many }); for (const kind in left) if (left[kind] > 0) { row.push(kind); left[kind]--; more(many * (left[kind] + 1)); left[kind]++; row.pop() } }
    more(1); return all.sort((a, b) => a.by - b.by).map((q) => q.row)
  }
  let tries = 100
  const from = (r) => {
    if (r < 0) return true
    const own = r === last ? road.last : r === 0 && road.first ? Array(road.abreast).fill(road.first) : full.includes(r) ? Array(road.abreast).fill('captain') : null
    if (own) { kinds[r] = own; return stands(r) && from(r - 1) }
    for (const row of drawn()) {
      if (!tries--) return false
      kinds[r] = row; if (!stands(r)) continue
      for (const kind of row) left[kind]--
      if (from(r - 1)) return true
      for (const kind of row) left[kind]++
      if (tries < 0) return false
    }
    return false
  }
  return from(last) ? kinds : null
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
/** Whose turn it is where: one of `who` for every stop of this kind, and nobody twice on one way or abreast, all of them about as often. Null where that cannot be. */
export function apart(chart, kind, who, die) {
  const at = chart.rows.flatMap((row, r) => row.flatMap((q, l) => (q.kind === kind ? [[r, l]] : [])))
  /** Can she come from the one to the other? */
  const leads = ([q, k], [r, l]) => { let now = [k]; for (let i = q; i < r; i++) now = [...new Set(now.flatMap((n) => on(chart, i, n)))]; return now.includes(l) }
  const near = at.map(([r, l], i) => at.flatMap(([q, k], j) => (j !== i && (q === r || (q < r ? leads([q, k], [r, l]) : leads([r, l], [q, k]))) ? [j] : [])))
  const got = at.map(() => null), often = who.map(() => 0); let steps = 100
  /** Where the fewest can stand is asked first, so that it is soon known when it cannot be. */
  const go = () => {
    const open = at.flatMap((_, i) => (got[i] === null ? [{ i, may: range(who.length).filter((w) => !near[i].some((j) => got[j] === w)) }] : [])); if (!open.length) return true
    const { i, may } = open.reduce((a, b) => (b.may.length < a.may.length ? b : a))
    return steps-- > 0 && die.shuffle(may).sort((a, b) => often[a] - often[b]).some((w) => { got[i] = w; often[w]++; if (go()) return true; got[i] = null; often[w]--; return false })
  }
  return go() ? got.map((w) => who[w]) : null
}
/** The chart of an act: { act, cross, rows: [[{ kind, trade }]] }. fits: what else it has to be, asked of the first hundred that come out. */
export function chart(seed, act, fits = () => true) {
  const R = ACTS[act], die = dice(seed, R.id); let asked = 100
  for (;;) {
    const cross = crossings(R, die)
    for (const _ of range(100)) { // the ways between them hold for a hundred deals of what stands on them
      const kinds = lay(cross, R, die); if (!kinds) continue
      if (asked-- > 0 && !fits({ act, cross, rows: kinds.map((row) => row.map((kind) => ({ kind }))) })) break
      const whose = trades(kinds, cross, die); return { act, cross, rows: kinds.map((row, r) => row.map((kind, l) => (kind === 'fight' ? { kind, trade: whose[`${r}.${l}`] } : { kind }))) }
    }
  }
}
/** What the foes carry, dealt like cards from a pile with as many of each kind: no two abreast are alike while there is another, and of a hundred such deals the one that mixes them best on every way. */
function trades(kinds, cross, die) {
  const lanes = kinds.map((row) => range(row.length).filter((l) => row[l] === 'fight')), all = lanes.flat().length
  const met = [...new Set([...ways({ rows: kinds, cross })].map((way) => way.map((l, r) => (kinds[r][l] === 'fight' ? `${r}.${l}` : '')).filter(Boolean).join()))].map((way) => way.split(','))
  let best = null, least = Infinity
  for (const _ of range(100)) {
    const from = die.of(range(KINDS)), left = range(KINDS).map((t) => range(all).filter((i) => (i + from) % KINDS === t).length), dealt = {}
    lanes.forEach((row, r) => {
      const abreast = range(KINDS).map(() => 0)
      for (const l of die.shuffle(row)) { const [t] = die.shuffle(range(KINDS)).sort((a, b) => abreast[a] - abreast[b] || left[b] - left[a]); abreast[t]++; left[t]--; dealt[`${r}.${l}`] = t }
    })
    const alike = met.map((way) => way.reduce((n, a, i) => n + way.filter((b, k) => k > i && dealt[b] === dealt[a]).length + (dealt[a] === dealt[way[i + 1]]), 0)), bad = Math.max(...alike) * met.length + alike.reduce((a, b) => a + b, 0)
    if (bad < least) { least = bad; best = dealt }
  }
  return best
}

const asked = globalThis.process?.argv?.[1]?.endsWith('/chart.mjs') // from the command line, and not by a page, which has this file too
if (asked && process.argv.includes('passes')) {
  const runs = +process.argv.at(-1) || 100, to = (n) => (n / runs).toFixed(1)
  for (const [act, R] of ACTS.entries()) {
    const got = {}
    for (const seed of range(runs)) for (const [kind, n] of Object.entries(passes(chart(seed, act)))) for (const k in n) { got[kind] ??= { least: 0, mean: 0, most: 0 }; got[kind][k] += n[k] }
    console.log(`${R.name}. The least, the mean and the most a way passes, over ${runs} charts: ${Object.entries(got).map(([kind, n]) => `${kind} ${to(n.least)}, ${to(n.mean)}, ${to(n.most)}`).join('; ')}`)
  }
} else if (asked) {
  const mark = { fight: 'fight', captain: 'CAPTAIN', signal: 'signal', wreck: 'wreck', quiet: 'quiet', yard: 'yard' }, wide = mark.captain.length + 1
  for (const act of range(ACTS.length)) {
    const c = chart(process.argv.at(-1), act), lines = [ACTS[act].end.toUpperCase()]
    c.rows.forEach((row, r) => {
      lines.push(row.map((s) => mark[s.kind].padEnd(wide)).join('   '))
      if (c.cross[r]) lines.push(row.map((_, l) => '  |  '.padEnd(wide) + ({ 1: ' / ', [-1]: ' \\ ', 0: '   ' }[c.cross[r][l] ?? 0])).join(''))
    })
    console.log(`\n${ACTS[act].name}, from the bottom up\n\n${[lines[0], ...lines.slice(1).reverse()].join('\n')}`)
  }
}
