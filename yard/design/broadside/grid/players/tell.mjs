// One fight, turn by turn: the board before each turn, the orders, and what came of them. A cause is read here before a number moves.
//   node tell.mjs <toy> [--who THREE] [--lineup id] [--seed 1] [--difficulty hard] [--turns 40]

import { draw, placeOf } from './board.mjs';
import { fightOut, toy } from './fight.mjs';

const flag = (n, or) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? or : process.argv[i + 1]; };
const rules = await toy(process.argv[2]);
const lineup = flag('lineup', rules.LINEUPS[0].id), who = flag('who', 'THREE').toUpperCase();
const sides = (o) => Object.entries(o ?? {}).map(([k, v]) => `${k} ${v === true ? 'yes' : v === false ? 'no' : v}`).join(', ');
let n = 0;
const log = fightOut(rules, who, Number(flag('seed', '1')), lineup, flag('difficulty', 'hard'), ({ before, keys, events, after, looked }) => {
  if (++n > Number(flag('turns', '40'))) return;
  const s = rules.see(before);
  console.log(`\nTURN ${s.turn}   hull ${s.me.hull}/${s.me.hullMax}   shields ${sides(s.me.shields)}   loaded ${sides(s.me.ready)}`);
  if (s.me.orders?.length) console.log(`under way: ${s.me.orders.map((o) => `${o.text} (${o.in})`).join(', ')}`);
  console.log(s.foes.map((f) => `${f.id} ${f.kind} ${f.hull}/${f.hullMax}`).join('   '));
  console.log(draw(rules.GRID, s));
  if (looked) {
    const top = [...looked].sort((a, b) => b.value - a.value);
    for (const p of [top[0], top.find((q) => q.helm !== top[0].helm), top.at(-1)].filter(Boolean)) console.log(`  weighed ${p.value.toFixed(0).padStart(5)}  ${p.keys.join(' ') || 'nothing'}`);
  }
  console.log(`${who}: ${keys.join(' ')}`);
  for (const e of events) if (e.t === 'hit') console.log(`  ${e.by} hits ${e.to} for ${e.dmg}${e.stopped ? ` (${e.stopped} stopped)` : ''}`); else if (e.t === 'side') console.log(`  a full side to ${e.side}: ${e.hits || 'nothing'} hit`);
  const at = placeOf(rules.GRID, rules.see(after));
  if (at) console.log(`  ends ${at.at} of the ${at.kind}, which lies ${at.shows} of her`);
});
console.log(`\n${log.won ? 'WON' : log.stalled ? 'STALLED' : 'LOST'} after ${log.turns} turns, ${Math.round(log.lost * 100)}% of the hull lost`);
