// The four questions, answered in tables out of the rows of one build.
import { came } from './plan.mjs'
import * as T from './tables.mjs'

const { f1, pc, sign } = T
/** Every part is told by itself: when a build has changed its shape and one part cannot be told, it says so and the others stand. */
export function pages(B, booked, rows) {
  const out = [], put = (...l) => out.push(...l.flat()), part = (name, tell) => { const at = out.length; try { tell() } catch (e) { out.length = at; put('', `${name}: COULD NOT BE TOLD of this build: ${String(e?.stack ?? e).split('\n').slice(0, 2).join(' ')}`) } }
  let runs = booked, again = { things: new Map(), turns: new Map(), stops: new Map(), who: new Map(), wrong: new Map() }; part('what was likely denied', () => { runs = T.rated(booked) }); part('what was played once more', () => { again = came(runs, rows, B) })
  /** What broke off is in no comparison, so the comparison says how many. */
  const broke = (what, name) => { const n = again.wrong.get(`${what} ${name}`)?.length; return n ? `   ${n} MORE BROKE OFF` : '' }
  put('1. TURN BY TURN')
  part('the runs', () => { for (const p of ['strongest', 'simple', 'quick', 'hoarder']) { const l = runs.filter((r) => r.player === p); if (l.length) put(`${p}: ${l.length} runs, won ${pc(l.filter((r) => r.end === 'won').length, l.length)} of 100, ended in act 1, 2, 3: ${[1, 2, 3].map((a) => l.filter((r) => r.end !== 'won' && r.act === a).length).join(' ')}; captains beaten a run ${T.pm(l.map((r) => r.stops.filter((s) => s.tier !== 'fight' && s.how === 'won').length))}, steel at the end ${T.pm(l.map((r) => r.steel ?? r.choices.at(-1)?.steel ?? 0), 0)}`) } })
  part('acts by act and kind of fight', () => put('', T.turns(runs)))
  part('who leads in acts', () => { put('', T.leads(runs, 'strongest'), T.leads(runs, 'simple')); for (const p of ['strongest', 'simple']) if (runs.rate && runs.some((r) => r.player === p)) put(`${p}: of 100 turns a ship was out and free it acted in ${[1, 0].map((c) => { const { n, did } = runs.rate(p, c); return `${c ? 'hers' : 'his'} ${pc(did, n)} (${n})` }).join(', ')}; a dead ship counts as denied for as much as the living ones of its kind did`) })
  part('captain by captain', () => put('', T.captains(runs, 'strongest')))
  part('orders left over', () => put('', 'orders left over in matches', T.left(runs, 'strongest', 0), T.left(runs, 'simple', 0), T.left(runs, 'strongest', 1), 'and on the road (short fights)', T.left(runs, 'strongest', 0, ['fight'])))
  part('strongest and simple in the same matches', () => { const g = T.gap(runs); if (g) put('', `matches won: strongest ${Math.round(g.strongest)} of 100 (${g.n[0]}), simple ${Math.round(g.simple)} (${g.n[1]}); of the ${Math.round(g.all)} between them ${Math.round(g.acts)} go with the lead in acts after turn 6`); for (const [, l] of again.who) put(T.same(l)) })
  for (const chair of [0, 1]) {
    part('2. what each thing is worth, by the events', () => put('', `2. WHAT EACH THING IS WORTH IN ACTS, ${chair ? 'his' : 'hers'}: told by the events, a fight it was in (free: what came without an order; gives: what of that did anything)`, T.thingLines(T.things(runs, 'strongest', chair, B.R.CAPTAIN_OF, 8))))
    part('2. what each thing is worth, by taking it away', () => {
      put('', `   and by taking it away (all copies blank, the same fight): what changes${chair ? ' for her' : ''}`, `${'thing'.padEnd(16)} fights changed | events tell, acts | lead lost without | turns        their acts    hull lost    beaten of 100`)
      const of = [...again.things].filter(([k]) => +k[0] === chair), l = of.map(([k, q]) => ({ thing: k.slice(2), p: T.pairs(q) })).sort((a, b) => b.p.lead.m - a.p.lead.m)
      for (const { thing, p } of l) put(`${thing.padEnd(16)} ${String(p.n).padStart(5)} ${String(p.changed).padStart(7)}  | ${`${f1(p.told.m)} ±${f1(p.told.e)}`.padStart(12)}      | ${sign(p.lead).padStart(12)}      | ${sign(p.turns).padEnd(12)} ${sign(p.foes).padEnd(13)} ${sign(p.cost).padEnd(12)} ${sign(p.won, 0)}${p.n > 7 && (p.told.m - p.told.e > p.lead.m + p.lead.e || p.told.m + p.told.e < p.lead.m - p.lead.e) ? '   THE TWO DISAGREE' : ''}${broke(chair ? 'his' : 'hers', thing)}`)
      const every = of.flatMap(([, q]) => q); if (every.length > 1) { const [hull, won] = [(q) => q.cost, (q) => (q.how === 'won' ? 100 : 0)].map((f) => T.pooled(every, f)); put(`  any one of them, ${hull.n} pairs out of ${hull.groups} runs: hull ${sign(hull, 2)}, beaten ${sign(won)} of 100`) }
    })
  }
  part('2. ways', () => { for (const p of ['strongest', 'hoarder']) if (runs.some((r) => r.player === p)) put('', `   ways, ${p}: matches from act 2 on by the trade most of her new cards are of`, T.ways(B, runs, p)) })
  part('3. what was shown and taken', () => put('', '3. WHAT WAS SHOWN AND TAKEN, WHAT WAS OPEN AND PLAYED (strongest)', T.shownLines(T.shown(runs, 'strongest'))))
  part("3. turns that do several turns' work", () => { for (const chair of [0, 1]) put('', `   turns that do several turns' work, matches of the strongest, ${chair ? 'he' : 'she'}`, T.lines(runs, 'strongest', chair)); put('', '   the same, simple player, she', T.lines(runs, 'simple', 0)) })
  for (const chair of [0, 1]) part('4. what is always the same answer in a fight', () => { const m = T.opened(runs, 'strongest', chair); put('', `4. WHAT IS ALWAYS THE SAME ANSWER, ${chair ? 'he' : 'she'}: open 30 times or more, taken or refused in more than 95 of 100`, T.always(m).map(({ key, n, k }) => `  ${key.padEnd(20)} open ${String(n).padStart(5)}, taken ${pc(k, n)}`)); put('  the rest of what a turn holds:', T.list(new Map([...m].filter(([k]) => /^(fire|load|twice|wheel|ring|tugs|full|again|last|empty|hurt)/.test(k)))), `  orders left at the end of a turn with something to spend them on: ${T.unspent(runs, 'strongest', chair)}`) })
  part('4. what is always the same answer between fights', () => {
    const q = T.ruledCards(B, runs, 'strongest'), l = T.settled(T.shown(runs, 'strongest'))
    put('', '   between fights: shown 30 times or more, taken or refused in more than 95 of 100', l.length ? l.map(({ id, shown, took }) => `  ${id.padEnd(16)} shown ${String(shown).padStart(4)}, taken ${pc(took, shown).padEnd(15)} ${q.worth(id.replace('part:', '')).toFixed(1)} in the build's own list`) : '  nothing')
    put(`  after a fight she is offered cards ${q.offers} times: she takes one ${q.took} times, ${q.highest} of them the highest of the build's own list (VALUES), and none ${q.none} times, ${q.below} of them with every card below nought in it${q.offers && q.highest + q.below === q.offers ? ': a rule, whatever the deck holds' : ''}`)
  })
  part('4. the choices between fights', () => put('', '   between fights, strongest', T.list(T.stops(runs, 'strongest'), 5), '', '   between fights, simple', T.list(T.stops(runs, 'simple'), 5)))
  part('4. the other answer in the same fights', () => put('', '   the other answer in the same fights: what changes', '                      fights changed | turns        hull she loses   hull he loses   beaten of 100', [...again.turns].map(([name, l]) => { const p = T.pairs(l); return `  ${name.padEnd(20)} ${String(p.n).padStart(4)}   ${String(p.changed).padStart(4)}  | ${sign(p.turns).padEnd(12)} ${sign(p.cost).padEnd(16)} ${sign(p.took).padEnd(15)} ${sign(p.won, 0)}${broke('turn', name)}` })))
  part('4. the other answer in the same runs', () => put('', '   the other answer in the same runs', [...again.stops].map(([name, l]) => { const p = T.forks(l); return `  ${name.padEnd(16)} ${p.n} runs, turned round in ${p.turned}: won ${p.was} as it was, ${p.now} with it (${sign(p.won, 0)} of 100); further in ${p.better}, less far in ${p.worse}; captains beaten a run ${sign(p.beaten)}${broke('stop', name)}` })))
  if (again.wrong.size) put('', '   WHAT BROKE OFF, and is in none of these comparisons', [...again.wrong].map(([name, l]) => `  ${name}: ${l.length}, the first: ${l[0]}`))
  return out.join('\n')
}
