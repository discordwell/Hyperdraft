// Can one build on something in a run? Five players who want one plan each (../grid/players/plans.mjs) make up their minds after the second stop, and take what a run offers for it from then on. No match is played: every fight is won without a scratch, so this counts offers and nothing else.
//   node run/builds.mjs [runs 400] [hard|regular]   from play/: for each plan how many cards and parts for it one has by the end of act 1 and of act 2, in how many runs at least 3 and 6 of them, and what one has in the poorest run of ten
import { road } from './road.mjs'
import { ways } from './chart.mjs'
import { SIGNALS } from './table.mjs'
import * as toy from '../grid/shadow/rules.mjs'
import { PLANS } from '../grid/players/plans.mjs'

const FOR = 1.2, DECIDES = 2, NEED = [3, 6] // what a plan wants at least so much is for it; the stop after which one knows; what one has to have by the end of act 1 and of act 2
const R = road({ ...toy, over: (f) => (f.done ? 'won' : toy.over(f)), see: (f) => { const v = toy.see(f); return f.done ? { ...v, lost: [], him: v.him && { ...v.him, hull: 0 } } : v } })
const T = toy.ROAD, lot = (seed) => { let n = seed * 7919 + 13; return () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) / 16777216 } }

/** What there is for a plan: a number for a card or a part that is for it, else 0. */
const wants = (plan) => { const { cards, parts } = PLANS[plan]; return (id) => parts[id] ?? (cards[R.plain(id)] >= FOR ? cards[R.plain(id)] : 0) }
/** What a stop promises to somebody with that plan, by what stands on the map. */
function promises(s, stop, want, steel) {
  const pool = (k) => { const all = Object.keys(T.cards).filter((id) => T.cards[id][0] === k && (T.from[id] ?? 1) <= s.act + 1); return all.filter(want).length / all.length }
  if (stop.kind === 'fight') return 1 - (1 - pool(stop.trade)) ** 3
  if (stop.kind === 'captain') { const c = R.captain(stop.id, s.left), part = R.partOf(s, stop.id), n = new Set(c.deck.map(R.plain)); return Math.min(1, 3 * [...n].filter(want).length / n.size) + (part && want(part) ? 1 : 0) }
  if (stop.kind === 'yard') return steel >= 60 ? 0.6 : 0
  if (stop.kind === 'wreck') { const { part, card } = R.lies(s, stop); return want(part ?? card ?? '') ? 1 : 0 }
  const card = stop.kind === 'signal' && Object.values(SIGNALS[stop.signal].choices).map((c) => c[2].card).find(Boolean); return card ? pool(card[0]) : 0
}
/** The way on that promises most. */
const way = (s, want) => { let best = null, high = -1; for (const w of ways(s.chart)) { if (s.way.some((l, r) => w[r] !== l) || (s.ordered !== null && w[s.at] !== s.ordered)) continue; let v = 0; for (let r = s.at; r < w.length; r++) v += promises(s, s.chart.rows[r][w[r]], want, s.steel + 20 * (r - s.at)); if (v > high) { high = v; best = w } } return best }

function run(plan, seed, hard) {
  const real = wants(plan), die = lot(seed), out = [], first = R.start(seed, hard); let s = first, want = real, seen = 0; const has = (q) => q.deck.filter(real).length + q.parts.filter(real).length - first.deck.filter(real).length
  while (out[1]?.n === undefined && !s.end) {
    if (s.place === 'fight') { const { act } = s; s = R.stands(s, { ...s.fight, done: true }, true); if (s.act > act) out.push({ act }); continue }
    if (s.at <= DECIDES && !s.act) want = () => 0; else want = real
    const v = R.see(s), h = s.here, keys = () => R.legal(s).map((k) => k.key), go = (key) => { if (keys().includes(key)) s = R.step(s, key).state }, best = (list) => { const all = list.map((id, i) => [want(id), i]).sort((a, b) => b[0] - a[0])[0]; return all?.[0] ? all[1] : null }
    seen += [...(h.offer ?? []), ...(h.one?.cards ?? []), h.one?.part, h.card, h.part, ...(h.stock ?? []).map((q) => q.id), ...(h.goods ?? []).map((q) => q.id), ...(h.finds ?? []).slice(0, h.shown).map((f) => f.card ?? f.part)].filter((id) => id && want(id)).length
    if (h.offer?.length) { const i = v.at <= DECIDES && !v.act ? Math.floor(die() * h.offer.length) : best(h.offer); go(i === null ? 'card:none' : `card:${i}`) }
    if (h.one) { const i = best(h.one.cards ?? []), n = i === null ? 0 : want(h.one.cards[i]), part = h.one.part ? want(h.one.part) : 0; go(part > n ? 'part' : n ? `card:${i}` : 'none') }
    if (h.signal) { const good = v.choices.filter((c) => c.can && ((c.gives.card && want(h.card)) || (c.gives.part && want(h.part))))[0], free = v.choices.filter((c) => c.can && !c.gives.card && !c.gives.part && !c.gives.refit && !c.gives.strike).sort((a, b) => (b.gives.steel ?? 0) - (a.gives.steel ?? 0) + 99 * ((a.costs.next ? 1 : 0) - (b.costs.next ? 1 : 0)))[0]; go(`pick:${(good ?? free ?? v.choices.find((c) => c.can)).id}`); if (R.see(s).asks === 'refit') go(keys().find((k) => k.startsWith('refit:'))); if (R.see(s).asks === 'strike') go(keys().find((k) => k.startsWith('strike:'))) }
    if (h.finds) h.finds.slice(0, h.shown).forEach((f, i) => { if (!f.steel) go(`${want(f.card ?? f.part) ? 'keep' : 'leave'}:${i}`) })
    if (h.stock) for (const { id } of [...h.stock, ...(h.goods ?? [])].filter((q) => want(q.id)).sort((a, b) => want(b.id) - want(a.id))) go(`buy:${id}`)
    for (let n = 0; R.see(s).asks === 'place' && n < 6; n++) { const { places } = R.see(s).seats, worth = (b) => (s.sits[b] ? real(s.sits[b]) + 1 : 0); go(`place:${[...s.sits.keys()].filter((b) => !places.includes(b)).sort((a, b) => worth(a) - worth(b))[0]}`) }
    const w = s.at < R.rows(s) ? way(s, want) : []; if (s.ordered === null) go(`next:${w[s.at]}`); go(`after:${w[s.at + 1]}`)
    if (!keys().includes('sail')) throw new Error(`${plan} ${seed}: ${R.see(s).asks} at ${v.stop.kind}`); if (out.length && out.at(-1).n === undefined) { out.at(-1).n = has(R.see(s).then); out.at(-1).seen = seen } s = R.step(s, 'sail').state
    if (out.length === 2) break
  }
  return out
}

const [runs = '400', hard = 'hard'] = process.argv.slice(2)
console.log(`${runs} runs, ${hard}; for each plan: how many for it by the end of act 1 (runs with at least ${NEED[0]}; the poorest of ten), by the end of act 2 (at least ${NEED[1]}; the poorest of ten)`)
for (const plan of Object.keys(PLANS)) {
  const all = Array.from({ length: +runs }, (_, i) => run(plan, i + 1, hard)); console.log(`${plan.padEnd(10)}${NEED.map((n, a) => { const list = all.map((r) => r[a].n).sort((x, y) => x - y), mean = list.reduce((x, y) => x + y, 0) / list.length; return `  act ${a + 1}: ${mean.toFixed(1)} (${Math.round(100 * list.filter((x) => x >= n).length / list.length)}%; ${list[Math.floor(list.length / 10)]})` }).join('')}`)
}
