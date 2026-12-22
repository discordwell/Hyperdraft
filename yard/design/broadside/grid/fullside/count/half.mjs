// Is there a reason to leave a card lying? Decks half way through a run, alone and with two of one reward more, as an offer gives them, both in the first hand; on the same seeds, foes and shuffle.
//   node fullside/count/half.mjs run 72 half.jsonl       THREE plays every seed in the two long fights on Hard with the 9 lights she comes there with; about half an hour on eight cores. (Until 2026-12-22 16:30 on Regular, where the decks won 91 to 95 of 100 without a card, and none could show.) The file grows block by block: stop it when you like, and run it again to go on. One deck only: its name as the last word
//   node fullside/count/half.mjs read half.jsonl         what each reward does, and the middle and the best card of every offer of three
// An offer is ranked on one half of the fights and judged on the other, both ways, so that luck does not crown a card.
import { appendFileSync, existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as R from '../rules.mjs'
import { deckOf, play, queue } from './count.mjs'

/** The first deck and two offers of one plan, no part: the decks that come to the last fight, and then one offer more. */
const HALF = { great: 'first+2breath+2double@', boats: 'first+2bombers+2barge@', anvil: 'first+2grudge+2trap@' }, LINEUPS = ['three', 'behind'], LIGHTS = +(process.env.LIGHTS ?? 9), FOES = process.env.FOES ?? 'hard', BLOCK = 12
/** What can still be offered: nothing she has taken. An offer for Grit and Trapdoor has two cards then, and the poorer one is its middle card. */
const poolsOf = (d) => R.VOYAGE.cards.map((p) => p.filter((c) => !HALF[d].includes(c))).filter((p) => p.length)
function begin(seed, lineup, spec, card) {
  const s = R.start(seed, lineup, FOES, { ...deckOf(spec), lights: LIGHTS }); if (card === 'none') return s
  const row = [card, card, ...s.hand.map((c) => c.id), ...s.deck.slice().reverse()]
  s.hand = s.hand.map((c, i) => ({ ...c, id: row[i] })); s.deck = row.slice(s.hand.length).reverse(); return s
}
const rows = (file) => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean).map((r) => JSON.parse(r)) : []), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, signed = (x) => `${x >= 0 ? '+' : ''}${(100 * x).toFixed(1)}`

const [, , what, ...args] = process.argv
if (what === 'job') { const [d, card, l, a, z] = args, out = []; for (let seed = +a; seed <= +z; seed++) out.push(play(begin(seed, l, HALF[d], card), 'THREE').won ? 1 : 0); console.log(JSON.stringify({ d, card, l, a: +a, z: +z, out })); process.exit() }
if (what === 'run') {
  const [seeds, file, only] = args, done = new Set(rows(file).map((q) => [q.d, q.card, q.l, q.a].join())), jobs = []
  for (let a = 1; a <= +seeds; a += BLOCK) for (const d of only ? [only] : Object.keys(HALF)) for (const card of ['none', ...poolsOf(d).flat()]) for (const l of LINEUPS) if (!done.has([d, card, l, a].join())) jobs.push([d, card, l, a, Math.min(+seeds, a + BLOCK - 1)])
  await queue(fileURLToPath(import.meta.url), jobs, (out) => appendFileSync(file, `${JSON.stringify(out)}\n`))
}
if (what === 'read') for (const d in HALF) if (rows(args[0]).some((r) => r.d === d)) {
  const cards = poolsOf(d).flat(), won = {}; for (const r of rows(args[0])) if (r.d === d) r.out.forEach((w, i) => ((won[r.card] ??= {})[`${r.l} ${r.a + i}`] = w))
  const fights = Object.keys(won.none).filter((k) => cards.every((c) => won[c]?.[k] !== undefined)), of = (h) => fights.filter((k) => +k.split(' ')[1] % 2 === h)
  const gains = (ks) => Object.fromEntries(cards.map((c) => [c, mean(ks.map((k) => won[c][k] - won.none[k]))])), off = (c) => { const x = fights.map((k) => won[c][k] - won.none[k]), m = mean(x); return Math.sqrt(mean(x.map((q) => (q - m) ** 2)) / x.length) }
  const offers = poolsOf(d).reduce((l, p) => l.flatMap((o) => p.map((c) => [...o, c])), [[]]), best = [], middle = []
  for (const h of [0, 1]) { const rank = gains(of(h)), judge = gains(of(1 - h)); for (const o of offers) { const [x, y] = o.slice().sort((p, q) => rank[q] - rank[p]); best.push(judge[x]); middle.push(judge[y]) } }
  const share = (a, f) => Math.round(100 * a.filter(f).length / a.length), all = gains(fights)
  console.log(`${d}: ${fights.length} fights, ${Math.round(100 * mean(fights.map((k) => won.none[k])))} of 100 without. The middle card ${signed(mean(middle))}, costs in ${share(middle, (x) => x < 0)} of 100 offers. The best ${signed(mean(best))}, helps in ${share(best, (x) => x > 0)}.`)
  console.log(`  ${cards.slice().sort((a, b) => all[b] - all[a]).map((c) => `${c} ${signed(all[c])} (±${(100 * off(c)).toFixed(1)})`).join(', ')}`)
}
