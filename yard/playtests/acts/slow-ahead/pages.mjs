// The four questions, answered in tables out of the rows of one build.
import { came } from './plan.mjs'
import * as T from './tables.mjs'

const { f1, pc, sign } = T
export function pages(B, runs, rows) {
  const out = [], put = (...l) => out.push(...l.flat()), again = came(runs, rows, B)
  put('1. TURN BY TURN'); for (const p of ['strongest', 'simple', 'quick', 'hoarder']) { const l = runs.filter((r) => r.player === p); if (l.length) put(`${p}: ${l.length} runs, won ${pc(l.filter((r) => r.end === 'won').length, l.length)} of 100, ended in act 1, 2, 3: ${[1, 2, 3].map((a) => l.filter((r) => r.end !== 'won' && r.act === a).length).join(' ')}; captains beaten a run ${T.pm(l.map((r) => r.stops.filter((s) => s.tier !== 'fight' && s.how === 'won').length))}, steel at the end ${T.pm(l.map((r) => r.steel ?? r.choices.at(-1)?.steel ?? 0), 0)}`) }
  put('', T.turns(runs), '', T.leads(runs, 'strongest'), T.leads(runs, 'simple'), '', T.captains(runs, 'strongest'))
  put('', 'orders left over in matches', T.left(runs, 'strongest', 0), T.left(runs, 'simple', 0), T.left(runs, 'strongest', 1), 'and on the road (short fights)', T.left(runs, 'strongest', 0, ['fight']))
  const g = T.gap(runs); if (g) put('', `matches won: strongest ${Math.round(g.strongest)} of 100 (${g.n[0]}), simple ${Math.round(g.simple)} (${g.n[1]}); of the ${Math.round(g.all)} between them ${Math.round(g.acts)} go with the lead in acts after turn 6`); for (const [, l] of again.who) put(T.same(l))
  for (const chair of [0, 1]) {
    put('', `2. WHAT EACH THING IS WORTH IN ACTS, ${chair ? 'his' : 'hers'}: told by the events, a fight it was in`, T.thingLines(T.things(runs, 'strongest', chair, B.R.CAPTAIN_OF, 8)))
    put('', `   and by taking it away (all copies blank, the same fight): what changes${chair ? ' for her' : ''}`, `${'thing'.padEnd(16)} fights | events tell, acts | lead lost without | turns        their acts    hull lost    beaten of 100`)
    const l = [...again.things].filter(([k]) => +k[0] === chair).map(([k, q]) => ({ thing: k.slice(2), p: T.pairs(q) })).sort((a, b) => b.p.lead.m - a.p.lead.m)
    for (const { thing, p } of l) put(`${thing.padEnd(16)} ${String(p.n).padStart(5)}  | ${`${f1(p.told.m)} ±${f1(p.told.e)}`.padStart(12)}      | ${sign(p.lead).padStart(12)}      | ${sign(p.turns).padEnd(12)} ${sign(p.foes).padEnd(13)} ${sign(p.cost).padEnd(12)} ${sign(p.won, 0)}${p.n > 7 && (p.told.m - p.told.e > p.lead.m + p.lead.e || p.told.m + p.told.e < p.lead.m - p.lead.e) ? '   THE TWO DISAGREE' : ''}`)
  }
  for (const p of ['strongest', 'hoarder']) if (runs.some((r) => r.player === p)) put('', `   ways, ${p}: matches from act 2 on by the trade most of her new cards are of`, T.ways(B, runs, p))
  put('', '3. WHAT WAS SHOWN AND TAKEN, WHAT WAS OPEN AND PLAYED (strongest)', T.shown(runs, 'strongest'))
  for (const chair of [0, 1]) put('', `   turns that do several turns' work, matches of the strongest, ${chair ? 'he' : 'she'}`, T.lines(runs, 'strongest', chair)); put('', '   the same, simple player, she', T.lines(runs, 'simple', 0))
  for (const chair of [0, 1]) { const m = T.opened(runs, 'strongest', chair); put('', `4. WHAT IS ALWAYS THE SAME ANSWER, ${chair ? 'he' : 'she'}: open 30 times or more, taken or refused in more than 95 of 100`, T.always(m).map(({ key, n, k }) => `  ${key.padEnd(20)} open ${String(n).padStart(5)}, taken ${pc(k, n)}`)); put('  the rest of what a turn holds:', T.list(new Map([...m].filter(([k]) => /^(fire|load|twice|wheel|ring|tugs|full|again|last|empty)/.test(k)))), `  orders left at the end of a turn with something to spend them on: ${T.unspent(runs, 'strongest', chair)}`) }
  put('', '   between fights, strongest', T.list(T.stops(runs, 'strongest'), 5), '', '   between fights, simple', T.list(T.stops(runs, 'simple'), 5))
  put('', '   the other answer in the same fights: what changes', '                      fights changed | turns        hull she loses   hull he loses   beaten of 100', [...again.turns].map(([name, l]) => { const p = T.pairs(l); return `  ${name.padEnd(20)} ${String(p.n).padStart(4)}   ${String(p.changed).padStart(4)}  | ${sign(p.turns).padEnd(12)} ${sign(p.cost).padEnd(16)} ${sign(p.took).padEnd(15)} ${sign(p.won, 0)}` }))
  put('', '   the other answer in the same runs', [...again.stops].map(([name, l]) => { const p = T.forks(l); return `  ${name.padEnd(10)} ${p.n} runs, turned round in ${p.turned}: won ${p.was} as it was, ${p.now} with it; further in ${p.better}, less far in ${p.worse}; captains beaten a run ${sign(p.beaten)}` }))
  return out.join('\n')
}
