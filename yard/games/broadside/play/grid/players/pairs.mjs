// A census of pairs, for any game: which two things together hold a foe still, win at once, never run out, or make the same turn right every time.
// The game gives one small door, and nothing else is asked of its rules:
//   things: [{ id, what: 'card' | 'part' }]     what can be paired; `limit(a, b)` may refuse a pair
//   job(a, b, fight, seed): what play() takes to play that fight with the pair in the middle deck and in the first hand, for this asks what two do together and not how often they meet; job(null, null, ...): with two plain things in their place
//   play(jobs) -> [{ won, cost, turns, still, same, tell? }]     cost: what it cost her; still: so many turns running one foe that can move or fire did neither;
//                                                               same: the share of turns that did what the turn before did; tell: the fight in words, when the job has `tell`
// Strong pairs are welcome. Only one with which the same act is right every turn is worth a change (the owner, 23 December).
const mean = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0), key = ({ a, b }) => `${a} + ${b}`

export function pairsOf(things, limit = () => true) { const out = []; things.forEach((a, i) => things.slice(i).forEach((b) => { if ((a !== b || a.what === 'card') && limit(a, b)) out.push({ a: a.id, b: b.id }) })); return out }
/** What stands out in a pair against the plain deck on the same fights. */
export function read(mine, plain) {
  const d = mine.map((r, i) => plain[i].cost - r.cost), m = mean(d)
  return { n: mine.length, saves: m, either: Math.sqrt(mean(d.map((x) => (x - m) ** 2)) / d.length), won: mean(mine.map((r) => +r.won)), turns: mean(mine.map((r) => r.turns)), quick: mean(mine.map((r) => +(r.won && r.turns <= 2))), still: mean(mine.map((r) => +(r.still >= 3))), same: mean(mine.map((r) => r.same)) }
}
/** The whole census: every pair on a few fights, what stands out on more of them, and for each of those one fight told turn by turn. */
export async function census({ things, limit, job, play }, { fights, seeds, more, top = 12, say = console.log }) {
  const all = pairsOf(things, limit), at = (from, n) => fights.flatMap((f) => Array.from({ length: n }, (_, i) => ({ f, seed: from + i })))
  const round = async (list, where) => { const jobs = [{ a: null, b: null }, ...list].flatMap(({ a, b }) => where.map(({ f, seed }) => job(a, b, f, seed))), out = await play(jobs), k = where.length; return { plain: read(out.slice(0, k), out.slice(0, k)), found: list.map((p, i) => ({ ...p, ...read(out.slice((i + 1) * k, (i + 2) * k), out.slice(0, k)) })) } }
  const first = await round(all, at(1, seeds)), by = (k) => first.found.slice().sort((x, y) => y[k] - x[k]), picked = new Map()
  for (const k of ['same', 'still', 'quick', 'saves']) for (const p of by(k).slice(0, top)) if (p[k] > (k === 'saves' ? 0 : first.plain[k])) picked.set(key(p), p)
  const second = await round([...picked.values()], at(101, more)), pc = (x) => `${Math.round(100 * x)}`.padStart(3), line = (p, name) => `${name.padEnd(26)} saves ${p.saves.toFixed(1).padStart(4)} (${p.either.toFixed(1)}), won ${pc(p.won)}, ${p.turns.toFixed(1)} turns, in one or two ${pc(p.quick)}, a foe still for three turns ${pc(p.still)}, same turn again ${pc(p.same)}`
  say(`${all.length} pairs, ${at(1, seeds).length} fights each; ${picked.size} stood out and were played ${at(101, more).length} times more. Of 100:\n${line(second.plain, 'two plain ones')}`)
  const found = second.found.sort((x, y) => y.same - x.same || y.saves - x.saves); for (const p of found) say(line(p, key(p)))
  const loops = found.filter((p) => p.same >= 0.4 && p.saves > -p.either), holds = found.filter((p) => p.still > second.plain.still + 0.25), told = await play(found.filter((p) => loops.includes(p) || holds.includes(p) || p.quick >= 0.25 || p.saves > 2 * p.either + 1).slice(0, top).map((p) => ({ ...job(p.a, p.b, fights[0], 101), tell: `${key(p)}, ${fights[0]}` })))
  say(`\nTHE SAME ACT EVERY TURN, for the hand that makes the rules: ${loops.map(key).join(', ') || 'none'}\nA FOE HELD STILL: ${holds.map(key).join(', ') || 'none'}`); for (const t of told) say(`\n${t.tell}`)
  return { all, first, second, loops, holds }
}
