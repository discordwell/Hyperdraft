// Counts Six Sides on Hard, with the players of players.mjs. How long each takes and how far off it can be: ../README.md.
//   node sixsides/count/count.mjs voyages [NOW,NEXT,THREE] [100]      whole voyages, a card of one plan taken of each offer, a third of them for each plan
//   node sixsides/count/count.mjs gives [none,drill,crew,...] [48]     what a card or a part gives in a whole voyage, and how often it does something in the fight right after
//   node sixsides/count/count.mjs middle [back,two,crowd] [192]        half way through a run: what the middle card of an offer costs, and what the best one gives
// CORES: how many run at once, 3. FROM: the first seed, 0. WIDE: how many boards THREE keeps in `middle`, 8.
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import * as R from '../rules.mjs'
import { beaten, fight, sail, take, where } from '../../board/voyage.js'
import { PLAYERS } from './players.mjs'

const HERE = fileURLToPath(import.meta.url), PLANS = ['back', 'two', 'crowd'], POOLS = R.VOYAGE.cards, CARDS = POOLS.flat(), PARTS = R.VOYAGE.parts.map((p) => p.id), FROM = +(process.env.FROM ?? 0), WIDE = +(process.env.WIDE ?? 8)
const round = (x, n = 0) => x.toFixed(n), sum = (a) => a.reduce((x, y) => x + y, 0), avg = (a) => (a.length ? sum(a) / a.length : 0), pc = (a, b) => round(100 * a / (b || 1)), off = (a, b) => round(100 * Math.sqrt(a / b * (1 - a / b) / b))

/** Whether `id` did something in this turn: s is the board before END, `keys` the turn. A card that was only laid, or knocked out, did nothing. */
function did(id, s, keys, events) {
  const fired = events.filter((e) => e.t === 'side' && e.hits).map((e) => R.SIDES.indexOf(e.side))
  if (R.CARDS[id]?.now) return keys.some((k) => k.startsWith(`play:${id}#`))
  if (id === 'longSwing') return s.helmBy === id
  if (id === 'returnFire') return events.some((e) => e.by === id)
  if (id === 'over') return keys.some((k) => k.startsWith('over'))
  if (id === 'crew') return fired.length > 0
  if (id === 'duet') return fired.some((i) => { const all = s.side[i].filter((c) => !c.fresh && !R.CARDS[c.id].mute); return all.length > 1 && all.some((c) => c.id === id) })
  return events.some((e) => e.t === 'use' && e.id === id)
}
/** One fight to its end. */
function play(s, who, id, wide) {
  let uses = 0, wheel = 0
  while (!R.over(s)) { const keys = PLAYERS[who](s, wide); s = keys.reduce((q, k) => R.step(q, k).state, s); if (keys.some((k) => k.startsWith('wheel'))) wheel++; const r = R.step(s, 'end'); if (id && did(id, s, keys, r.events)) uses++; s = r.state }
  return { s, won: R.over(s) === 'won', uses, wheel }
}
/** A voyage from where it is to its end: `choose` says what is taken of an offer. */
function voyage(v, who, choose, id) {
  const legs = []
  for (;;) {
    const { s, won, uses, wheel } = play(fight(R, v), who, id); legs.push({ leg: v.leg, at: where(R, v), won, lights: s.hull, turns: s.turn - 1, why: won ? null : R.why(s), uses, wheel }); if (!won) return { home: false, legs }
    v = beaten(R, v, s); if (v.done) return { home: true, legs }
    v = take(v, ...choose(v.offer))
  }
}
const JOBS = {
  voyages: (who, seed) => { const plan = PLANS[seed % 3], mine = POOLS[PLANS.indexOf(plan)]; return { plan, ...voyage(sail(R, seed), who, ({ cards, parts }) => [cards.find((c) => mine.includes(c)) ?? null, parts?.[seed % parts.length] ?? null]) } },
  // The first fight is the same for all, so it is left out: the second begins with all her lights, as it does on average. After that only this card is taken, or this part, and the part is the seed's if it is a card.
  gives: (id, seed) => {
    const part = PARTS.includes(id), v = { ...sail(R, seed), offer: { cards: [], parts: null, copies: R.VOYAGE.copies } }
    return voyage({ ...take(v, part || /^no/.test(id) ? null : id, null), lights: 12 }, 'THREE', ({ parts }) => [null, id === 'nopart' ? null : part ? id : parts?.[seed % parts.length] ?? null], /^no/.test(id) ? null : id)
  },
  // The first deck and two of the plan's own card, as after the first offer; then this card twice, both in the first hand; 10 lights, and a part by the seed.
  middle: (plan, id, seed) => {
    const two = (c) => Array(R.VOYAGE.copies).fill(c), deck = [...R.DECKS.first, ...two({ back: 'returnFire', two: 'duet', crowd: 'safeSwing' }[plan])], got = id === 'none' ? [] : two(id)
    return R.LINEUPS.filter((l) => !l.soft).map((l) => { const { s, won } = play(R.start(500 + seed, l.id, 'hard', { deck: [...deck, ...got], parts: [PARTS[seed % PARTS.length]], lights: 10, taken: got }), 'THREE', null, WIDE); return [won ? 1 : 0, won ? s.hull : 0] })
  },
}
const [, , what, ...args] = process.argv
if (process.argv[1] === HERE && what === 'job') {
  const [name, rest, a, z] = args, out = []; for (let seed = +a; seed <= +z; seed++) out.push(JOBS[name](...rest.split(','), seed)); console.log(JSON.stringify(out))
} else if (process.argv[1] === HERE && JOBS[what]) {
  /** What `name` gives for seeds 1 to n, for every one of `list`: four seeds a process. */
  const run = async (name, list, n) => {
    const out = Object.fromEntries(list.map((l) => [l, []])), left = list.flatMap((l) => Array.from({ length: Math.ceil(n / 4) }, (_, i) => [l, i * 4 + 1, Math.min(n, i * 4 + 4)]))
    await Promise.all(Array.from({ length: +(process.env.CORES ?? 3) }, async () => { for (let j; (j = left.shift());) await new Promise((ok, no) => execFile('node', [HERE, 'job', name, j[0], FROM + j[1], FROM + j[2]], { maxBuffer: 1e8 }, (e, text) => { if (e) return no(e); JSON.parse(text).forEach((x, i) => { out[j[0]][j[1] - 1 + i] = x }); ok() })) }))
    return out
  }
  const t0 = Date.now(), [list, count] = args
  if (what === 'voyages') {
    for (const [who, all] of Object.entries(await run(what, (list ?? 'NOW,NEXT,THREE').split(','), +(count ?? 100)))) {
      const home = all.filter((v) => v.home).length, legs = all.flatMap((v) => v.legs), won = legs.filter((l) => l.won)
      console.log(`${who}: ${home} of ${all.length} come home (${pc(home, all.length)}, give or take ${off(home, all.length)}); ${PLANS.map((p) => `${p} ${all.filter((v) => v.plan === p && v.home).length}/${all.filter((v) => v.plan === p).length}`).join(', ')}`)
      console.log(`  ${[0, 1, 2].map((i) => { const at = legs.filter((l) => l.leg === i), w = at.filter((l) => l.won); return `fight ${i + 1} won ${w.length}/${at.length}, ${round(avg(w.map((l) => l.lights)), 1)} lights left, ${round(avg(w.map((l) => l.turns)), 1)} turns` }).join('; ')}`)
      console.log(`  ${R.LINEUPS.map(({ id }) => `${id} ${won.filter((l) => l.at === id).length}/${legs.filter((l) => l.at === id).length}`).join(', ')}; lost in the dark ${legs.filter((l) => l.why === 'dark').length}, too late ${legs.filter((l) => l.why === 'late').length}; won without the wheel ${won.filter((l) => !l.wheel).length} of ${won.length}`)
    }
  } else if (what === 'gives') {
    for (const [id, all] of Object.entries(await run(what, (list ?? ['none', ...CARDS, 'nopart', ...PARTS].join()).split(','), +(count ?? 48)))) {
      const home = all.filter((v) => v.home).length, next = all.flatMap((v) => v.legs.filter((l) => l.leg === (PARTS.includes(id) ? 2 : 1)))
      console.log(`${id.padEnd(11)} ${home} of ${all.length} come home (${pc(home, all.length)}, give or take ${off(home, all.length)})${/^no/.test(id) ? '' : `; in the next fight it does something ${round(avg(next.map((l) => l.uses)), 2)} times, in ${pc(next.filter((l) => l.uses).length, next.length)} of 100 at all`}`)
    }
  } else for (const plan of (list ?? PLANS.join()).split(',')) {
    // Half of the seeds put the three cards of an offer in order, the other half say what the middle one and the best one did; a won fight counts 4 and the lights that are left.
    const n = +(count ?? 192), fights = 3 * n, got = await run(what, ['none', ...CARDS].map((c) => `${plan},${c}`), n), of = (c) => got[`${plan},${c}`]
    const offers = POOLS[0].flatMap((a) => POOLS[1].flatMap((b) => POOLS[2].map((c) => [a, b, c])))
    const look = (seeds) => {
      const half = seeds.map((s) => s >> 2 & 1), val = Object.fromEntries(['none', ...CARDS].map((c) => [c, [0, 1].map((h) => { let w = 0, l = 0; seeds.forEach((s, i) => { if (half[i] === h) for (const [won, left] of of(c)[s]) { w += won; l += left } }); return { w, v: w * 4 + l } })]))
      let costs = 0, helps = 0, mid = 0, best = 0
      for (const h of [0, 1]) for (const o of offers) { const [b, m] = o.slice().sort((x, y) => val[y][h].v - val[x][h].v), d = (c, k) => val[c][1 - h][k] - val.none[1 - h][k]; costs += d(m, 'v') < 0; helps += d(b, 'v') > 0; mid += d(m, 'w'); best += d(b, 'w') }
      const m = 2 * offers.length; return [100 * costs / m, 100 * mid / m / (fights / 2), 100 * helps / m, 100 * best / m / (fights / 2)]
    }
    const seeds = Array.from({ length: n }, (_, i) => i), is = look(seeds), again = Array.from({ length: 200 }, () => look(seeds.map((s) => { let q; do q = Math.floor(Math.random() * n); while ((q >> 2 & 1) !== (s >> 2 & 1)); return q }))), swing = is.map((_, k) => { const a = again.map((x) => x[k]), mean = avg(a); return Math.sqrt(avg(a.map((x) => (x - mean) ** 2))) }), won = (c) => sum(of(c).flat().map(([w]) => w))
    console.log(`${plan}, ${fights} fights a deck: the middle card costs in ${round(is[0])} of 100 offers (give or take ${round(swing[0])}), it is worth ${round(is[1], 1)} fights of 100 (${round(swing[1], 1)}); the best one helps in ${round(is[2])} (${round(swing[2])}), worth ${round(is[3], 1)} (${round(swing[3], 1)})`)
    console.log(`  won of 100: none ${pc(won('none'), fights)}; ${CARDS.map((c) => [c, won(c)]).sort((a, b) => b[1] - a[1]).map(([c, w]) => `${c} ${pc(w, fights)}`).join(', ')}`)
  }
  console.log(`${round((Date.now() - t0) / 1000)} s`)
} else if (process.argv[1] === HERE) console.log('node sixsides/count/count.mjs voyages | gives | middle: the first lines of this file say what each counts')
