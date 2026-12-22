// Do the cards of one plan ask for each other? The last fights on Hard with the first deck, two of one card and two of another: pairs of one plan against pairs of two plans.
//   node fullside/count/pairs.mjs <fights>        every pair of one plan plays so many fights, every mixed one half of them, all from the same seed on; 48 take about a quarter of an hour on eight cores
//   node fullside/count/pairs.mjs <fights> "none lamp+bombers"      only these decks
// The plans are the pools of VOYAGE.cards. LIGHTS=9, PART=fires (the Second Engine, of no plan), FROM: the first seed, 100. One pair in 48 fights is 7 off either way; the mean of a card's pairs 3 to 4.
// A card taken by itself says nothing here: a strong card wins with everything, and an offer with it is no choice (2026-12-22, Held Breath and Hard Over).
import { fileURLToPath } from 'node:url'
import * as R from '../rules.mjs'
import { play, queue } from './count.mjs'

const { LIGHTS = 9, PART = 'fires', FROM = 100 } = process.env, [, , a, b, c, d] = process.argv, pools = R.VOYAGE.cards, all = pools.flat(), plan = (x) => pools.findIndex((p) => p.includes(x))
if (a === 'job') {
  const out = [], two = b.split('+').filter((x) => x !== 'none')
  for (let i = +c; i <= +d; i++) { const seed = +FROM + Math.ceil(i / 2), taken = two.length ? Array(2).fill(two[seed % two.length]) : []; out.push(play(R.start(seed, i % 2 ? 'three' : 'behind', 'hard', { deck: [...R.DECKS.first, ...two.flatMap((x) => [x, x])], parts: PART.split('~'), lights: +LIGHTS, taken }), 'THREE').won ? 1 : 0) }
  console.log(JSON.stringify(out)); process.exit()
}
const own = (k) => { const [x, y] = k.split('+'); return plan(x) === plan(y) }, decks = b?.split(' ') ?? ['none', ...all.flatMap((x, i) => all.slice(i + 1).map((y) => `${x}+${y}`))], got = {}, jobs = []
for (const k of decks) { const n = b || k === 'none' || own(k) ? +a : +a / 2; for (let i = 1; i <= n; i += 4) jobs.push([k, i, Math.min(n, i + 3)]) }
await queue(fileURLToPath(import.meta.url), jobs, (out, [k]) => (got[k] ??= []).push(...out))
const mean = (l) => l.reduce((x, y) => x + y, 0) / Math.max(1, l.length), won = (k) => Math.round(100 * mean(got[k])), of = (l) => Math.round(mean(l.map(won))), pairs = decks.filter((k) => k !== 'none')
if (b) console.log(decks.map((k) => `${k} ${won(k)}`).join('  '))
else {
  console.log(`won of 100: nothing taken ${won('none')}; pairs of one plan ${of(pairs.filter(own))}, mixed pairs ${of(pairs.filter((k) => !own(k)))}`)
  for (const x of all) { const mine = pairs.filter((k) => k.split('+').includes(x)); console.log(`  ${x.padEnd(9)} with its own kind ${of(mine.filter(own))}, with others ${of(mine.filter((k) => !own(k)))}   ${mine.sort((p, q) => won(q) - won(p)).map((k) => `${k.split('+').find((y) => y !== x)}${own(k) ? '*' : ''} ${won(k)}`).join('  ')}`) }
}
