// Whole voyages: three fights in a row with one deck, a card after each, a part before the last.
//   node fullside/count/sail.mjs <players> <voyages>             how many come home, and with how many lights each fight is left
//   MENDS=2,4,6 node fullside/count/sail.mjs THREE,PLAIN 96      the same voyages with other numbers of lights that come back between the fights
// FOES=hard, or regular. PICK=fit (the first by lot, then a card of the same plan), any (whatever lies there), wrong (a card of another plan than those taken before, and a part of neither), none. PART=any or none: everybody takes whatever part lies there, or none, so that only the card is compared; else the part goes with the plan. FROM: the first seed, 0.
import { fileURLToPath } from 'node:url'
import * as R from '../rules.mjs'
import * as V from '../../board/voyage.js'
import { play, queue } from './count.mjs'

const plansOf = (c) => Object.values(PLANS).filter((p) => p.cards.includes(c))
const PLANS = { great: { cards: ['breath', 'double', 'fighters'], parts: ['passage', 'battery'] }, boats: { cards: ['bombers', 'barge', 'lamp'], parts: ['deck'] }, anvil: { cards: ['grudge', 'trap'], parts: ['passage', 'anchor'] } }
const first = R.DECKS[Object.keys(R.DECKS)[0]].length, die = (seed, leg) => (Math.imul(seed * 77 + leg + 5, 2654435761) >>> 0) / 4294967296
const PICK = {
  none: () => [null, null],
  any: ({ cards, parts }, v) => [cards[Math.floor(die(v.seed, v.leg) * 3)], parts?.[Math.floor(die(v.seed, v.leg + 9) * 3)]],
  fit: ({ cards, parts }, v) => {
    if (v.deck.length === first) return PICK.any({ cards, parts }, v)
    const mine = v.deck.slice(first), score = (p) => mine.filter((c) => p.cards.includes(c)).length * 10 + p.cards.filter((c) => cards.includes(c)).length, plan = Object.values(PLANS).sort((a, b) => score(b) - score(a))[0]
    return [plan.cards.find((c) => cards.includes(c)) ?? null, parts?.find((p) => plan.parts.includes(p)) ?? parts?.[0]]
  },
  wrong: ({ cards, parts }, v) => {
    const had = v.deck.slice(first), away = cards.filter((c) => !plansOf(c).some((p) => had.some((h) => p.cards.includes(h)))), from = away.length ? away : cards, mine = [...had, from[0]].flatMap(plansOf).flatMap((p) => p.parts)
    return [from[Math.floor(die(v.seed, v.leg) * from.length)], parts?.find((p) => !mine.includes(p)) ?? parts?.[0]]
  },
}
/** One voyage: { home, left: lights after each fight won }. */
function sail(seed, who, mends, pick) {
  const rules = { ...R, VOYAGE: { ...R.VOYAGE, mends } }, left = []
  for (let v = V.sail(rules, seed, FOES); ;) {
    const s = play(V.fight(rules, v), who); if (!s.won) return { home: 0, left }
    left.push(s.end.hull); v = V.beaten(rules, v, s.end); if (v.done) return { home: 1, left }
    const [card, part] = PICK[pick](v.offer, v); v = V.take(v, card, PART === 'none' ? null : PART === 'any' ? PICK.any(v.offer, v)[1] : part)
  }
}
const { FOES = 'hard', MENDS = R.VOYAGE.mends[FOES], FROM = 0, PART } = process.env, [, , a, b, c, d, e, f] = process.argv
if (a === 'job') { const out = []; for (let seed = +d; seed <= +e; seed++) out.push(sail(seed, b, +c, f)); console.log(JSON.stringify(out)); process.exit() }
const pick = process.env.PICK ?? 'fit', got = {}, jobs = []
for (const who of a.split(',')) for (const m of String(MENDS).split(',')) for (let i = 1; i <= +b; i += 4) jobs.push([who, m, +FROM + i, +FROM + Math.min(+b, i + 3), pick])
await queue(fileURLToPath(import.meta.url), jobs, (out, [who, m]) => (got[`${who}, ${m} lights come back`] ??= []).push(...out))
const pc = (n, of) => `${Math.round(100 * n / Math.max(1, of))}`
for (const [k, all] of Object.entries(got).sort()) console.log(`${k}: home ${pc(all.filter((q) => q.home).length, all.length)} of 100, ${all.length} voyages; won of those who came to it:`, R.VOYAGE.fights.map((_, i) => { const at = all.filter((q) => q.left.length >= i), won = at.filter((q) => q.left.length > i); return `${pc(won.length, at.length)} (${(won.reduce((n, q) => n + q.left[i], 0) / Math.max(1, won.length)).toFixed(1)} lights left)` }).join(', '))
