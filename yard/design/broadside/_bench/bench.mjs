// The search player that judges a toy by count. node _bench/bench.mjs <toy> [--runs 8] [--beam 12] [--workers 2] [--seconds 60] [--fights a,b] [--decks a,b]
//    [--players best,still] [--full 1] [--json file]. It plays seed 1 of every line, then seed 2, and starts no new fight after
//    --seconds; the column n says how many fights each line rests on. For a verdict: --runs 16 --seconds 900 --workers 6, when the machine is free
//
// Four players meet the same fights on the same seeds:
//   best    may do anything
//   still   never takes an action with moves:true (its ships go where momentum or orders already take them)
//   adrift  takes its moves at random and then plays its cards as well as it can: what is CHOOSING the place worth?
//   greedy  a beam of one: a careless player
// and in every turn of `best` it also asks what the best plan without a move was worth, and how many good plans there were.
import { pathToFileURL } from 'node:url'
import { resolve, dirname, join } from 'node:path'
import { writeFileSync, appendFileSync, mkdirSync } from 'node:fs'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const argv = process.argv.slice(2)
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i < 0 ? d : argv[i + 1] }
const name = argv[0]
const RUNS = +flag('runs', 8), BEAM = +flag('beam', 12), DEPTH = +flag('depth', 12), LIMIT = +flag('turns', 20)
const GUESSES = +flag('guesses', 2), FINAL = +flag('final', 4), WORKERS = +flag('workers', 2), SECONDS = +flag('seconds', 60)

export function rng(seed) {
  let a = (seed >>> 0) || 1
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const END = (a) => a.kind === 'end'

// The best whole turns from here: lists of actions that finish with 'end', best first, each a different ending.
export function plans(T, state, { beam = BEAM, depth = DEPTH, allow = () => true, keep = 24 } = {}) {
  let front = [{ s: state, line: [], v: T.value(state) }]
  const ends = new Map(), seen = new Set([JSON.stringify(state)])
  for (let d = 0; d <= depth && front.length; d++) {
    const next = []
    for (const n of front) {
      for (const a of T.legal(n.s)) {
        if (!END(a) && (d === depth || !allow(a))) continue
        const r = T.step(n.s, a).state, line = [...n.line, a]
        if (END(a) || T.over(r)) {
          const o = T.over(r), v = o === 'won' ? 1e5 + T.health(r).you : o === 'lost' ? -1e5 : T.value(r)
          const k = JSON.stringify(r), had = ends.get(k)
          if (!had || had.line.length > line.length) ends.set(k, { line, v, s: r })
        } else {
          const k = JSON.stringify(r)
          if (seen.has(k)) continue
          seen.add(k)
          // Judge an unfinished turn by where it would end: the same forecast the player sees.
          const e = T.legal(r).find(END), f = T.step(r, e).state, fo = T.over(f)
          next.push({ s: r, line, v: fo === 'won' ? 1e5 : fo === 'lost' ? -1e5 : T.value(f) })
        }
      }
    }
    next.sort((x, y) => y.v - x.v)
    front = next.slice(0, beam)
  }
  return [...ends.values()].sort((x, y) => y.v - x.v).slice(0, keep)
}

// One turn deeper: the first few plans are judged by how well the next turn can go, with what is hidden dealt again.
function choose(T, state, opts, seed) {
  const p = plans(T, state, opts)
  if (!p.length) return null
  if (p[0].v >= 1e5 || opts.shallow) return { pick: p[0], all: p }
  for (const e of p.slice(0, FINAL)) {
    if (T.over(e.s)) { e.deep = e.v; continue }
    let sum = 0
    for (let g = 0; g < GUESSES; g++) {
      const q = plans(T, T.guess(e.s, seed * 31 + g), { ...opts, beam: Math.max(3, opts.beam >> 2), keep: 1 })
      sum += q.length ? Math.max(-1000, Math.min(1000, q[0].v)) : -1000
    }
    e.deep = sum / GUESSES
  }
  const top = p.slice(0, FINAL).sort((x, y) => y.deep - x.deep)
  return { pick: top[0], all: p }
}

export function play(T, { seed, fight, deck, player }) {
  let s = T.start({ seed, fight, deck: T.DECKS[deck] })
  const r = rng(seed * 7919 + 13), turns = [], h0 = T.health(s).you
  let last = null, cardsUsed = {}
  while (!T.over(s) && turns.length < LIMIT) {
    const t = { }
    if (player === 'adrift') {
      for (let i = 0; i < 2; i++) { const m = T.legal(s).filter((a) => a.moves && !END(a)); if (m.length) s = T.step(s, m[Math.floor(r() * m.length)]).state; if (T.over(s)) break }
      if (T.over(s)) break
    }
    const opts = player === 'greedy' ? { beam: 1, depth: DEPTH, shallow: true } : { beam: BEAM, depth: DEPTH, allow: player === 'still' || player === 'adrift' ? (a) => !a.moves : undefined }
    if (!opts.allow) delete opts.allow
    const c = choose(T, s, opts, seed * 101 + turns.length)
    if (!c) throw new Error('no plan: the fight locked up at seed ' + seed)
    const { pick, all } = c
    t.moved = pick.line.some((a) => a.moves && !END(a))
    t.actions = pick.line.length - 1
    t.shape = T.shape(s, pick.line)
    t.same = t.shape === last
    last = t.shape
    for (const a of pick.line) if (a.kind === 'card' || a.card) cardsUsed[a.card ?? a.key] = (cardsUsed[a.card ?? a.key] || 0) + 1
    if (player === 'best') {
      const clip = (v) => Math.max(-300, Math.min(300, v))
      const st = plans(T, s, { beam: BEAM, depth: DEPTH, allow: (a) => !a.moves, keep: 1 })
      t.moveWorth = clip(all[0].v) - clip(st.length ? st[0].v : -300)
      const near = all.filter((e) => clip(all[0].v) - clip(e.v) <= 3)
      t.near = new Set(near.map((e) => T.shape(s, e.line))).size
      t.options = T.legal(s).length
    }
    const before = T.health(s).you
    s = pick.s
    t.lost = before - T.health(s).you
    turns.push(t)
  }
  return { seed, fight, deck, player, end: T.over(s) || 'long', turns, lost: h0 - T.health(s).you, max: T.health(s).youMax, cardsUsed }
}

const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN
const pct = (a) => a.length ? Math.round(100 * mean(a.map(Number))) + '%' : '-'
const f1 = (x) => Number.isFinite(x) ? x.toFixed(1) : '-'

const load = async (n) => import(pathToFileURL(resolve(join(here, '..', n, 'rules.mjs'))).href)

// Every deck in the hard fight and the boss, the starter in all three; the lesser players only in the hard fight.
function jobs(T, fights, decks, players) {
  const out = []
  for (let i = 1; i <= RUNS; i++) for (const player of players) for (const fight of fights) for (const deck of decks) {
    if (!flag('full')) {
      if (fight === 'first' && (deck !== 'starter' || player !== 'best')) continue
      if (fight === 'boss' && player !== 'best') continue
    }
    out.push({ seed: i, fight, deck, player })
  }
  return out
}

async function main() {
  const T = await load(name)
  const fights = flag('fights', T.FIGHTS.map((f) => f.id).join(',')).split(','), decks = flag('decks', Object.keys(T.DECKS).join(',')).split(',')
  const players = flag('players', 'best,still,adrift,greedy').split(',')
  { let s = T.start({ seed: 1, fight: fights[0], deck: T.DECKS[decks[0]] }), n = 0; const r = rng(5), t0 = performance.now(); while (performance.now() - t0 < 700) { if (T.over(s)) s = T.start({ seed: n, fight: fights[0], deck: T.DECKS[decks[0]] }); const l = T.legal(s); s = T.step(s, l[Math.floor(r() * l.length)]).state; n++ } console.log(`${name}: ${T.meta.heart}\nspeed: ${Math.round(n / 0.7)} steps a second\n`) }
  const list = jobs(T, fights, decks, players), all = []
  const file = flag('json', join(here, 'out', name + '.jsonl'))
  mkdirSync(dirname(resolve(file)), { recursive: true }); writeFileSync(file, '')
  let at = 0
  const t0 = Date.now()
  await Promise.all(Array.from({ length: Math.min(WORKERS, list.length) }, () => new Promise((done, fail) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { name }, argv: process.argv.slice(2) })
    const next = () => { if (at >= list.length || (SECONDS && Date.now() - t0 > SECONDS * 1000)) { w.terminate(); done() } else w.postMessage(list[at++]) }
    w.on('message', (m) => { if (m.error) { console.log('BROKE', JSON.stringify(m.job), m.error) } else { all.push(m); appendFileSync(file, JSON.stringify(m) + '\n') } next() })
    w.on('error', fail); next()
  })))
  console.log(`${all.length} of ${list.length} fights in ${Math.round((Date.now() - t0) / 1000)} s\n`)
  console.log('fight / deck'.padEnd(26), 'player   n  won   lost health  turns | moved  move worth  same plan again  good plans  choices')
  for (const fight of fights) for (const deck of decks) for (const player of players) {
    const rs = all.filter((r) => r.fight === fight && r.deck === deck && r.player === player)
    if (!rs.length) continue
    const ts = rs.flatMap((r) => r.turns), later = rs.flatMap((r) => r.turns.slice(1))
    console.log(`${fight} / ${deck}`.padEnd(26), player.padEnd(7), String(rs.length).padStart(2), pct(rs.map((r) => r.end === 'won')).padEnd(5), f1(mean(rs.map((r) => r.lost))).padStart(5), `of ${rs[0].max}`.padEnd(7), f1(mean(rs.map((r) => r.turns.length))).padStart(4), '|',
      player === 'best' ? `${pct(ts.map((t) => t.moved)).padEnd(6)} ${f1(mean(ts.map((t) => t.moveWorth))).padStart(6)}      ${pct(later.map((t) => t.same)).padEnd(16)} ${f1(mean(ts.map((t) => t.near))).padEnd(11)} ${f1(mean(ts.map((t) => t.options)))}` : pct(ts.map((t) => t.moved)))
  }
  const b = all.filter((r) => r.player === 'best'), used = {}, shapes = {}
  for (const r of b) { for (const [k, v] of Object.entries(r.cardsUsed)) used[k] = (used[k] || 0) + v; for (const t of r.turns) shapes[t.shape] = (shapes[t.shape] || 0) + 1 }
  console.log('\nplayed by best:', Object.entries(used).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v}`).join(', '))
  console.log('its plans, most often first:', Object.entries(shapes).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, v]) => `${k} (${v})`).join('; '))
}

if (!isMainThread && workerData?.name) {
  const T = await load(workerData.name)
  parentPort.on('message', (job) => { try { parentPort.postMessage(play(T, job)) } catch (e) { parentPort.postMessage({ job, error: String(e && e.stack || e) }) } })
} else if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()
