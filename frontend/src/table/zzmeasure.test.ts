import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import { loadGame } from './module';
import { printed, tellingOf } from './pace';
import type { Step } from './types';

it('measures', async () => {
  const game = (await loadGame('yugioh'))!, all = JSON.parse(readFileSync(process.env.TURNS!, 'utf8')) as { deck: string; foe_deck: string; steps: Step[] }[];
  const turns: { ms: number; match: number; parts: string[] }[] = [];
  const by: Record<string, [number, number]> = {};
  all.forEach(({ steps }, match) => {
    const mind = new Set<string>();
    let waited = 0, side: string | null = null, parts: string[] = [], sum = 0;
    const flush = () => { if (sum) turns.push({ ms: sum, match, parts }); sum = 0; parts = []; };
    for (let n = 1; n < steps.length; n++) {
      const s = steps[n];
      if (s.by === 'you') flush();
      if (s.by !== null && s.by !== side) { waited = 0; side = s.by; }
      const t = tellingOf(steps, n, game, { others: (x) => x?.by === 'foe', read: (name, text) => mind.has(name + '\n' + text), waited });
      const whole = t.before + t.stands + t.beats.reduce((a, b) => a + b, 0);
      waited += whole; sum += whole * 1300;
      const name = (id: string | null | undefined) => (id ? s.board.cards[id]?.name || (s.board.cards[id]?.hidden ? 'hidden' : '?') : '-');
      parts.push(`${s.by ?? '·'} ${s.kind} ${name(s.source)}: before ${Math.round(t.before * 1300)} stands ${Math.round(t.stands * 1300)}${t.own ? (t.own.fresh ? ' FRESH' : ' known') : ''} | ${t.inside.map((b, i) => `${b.beat.kind}${t.turned[i] ? (t.turned[i]!.fresh ? '(FRESH ' : '(known ') + name(t.turned[i]!.id) + ')' : ''} ${Math.round(t.beats[i] * 1300)}`).join(', ')}`);
      const add = (k: string, v: number) => { const e = (by[k] ??= [0, 0]); e[0]++; e[1] += v * 1300; };
      if (s.by === 'foe') { add('before', t.before); add(t.own ? (t.own.fresh ? 'stands fresh' : `stands known ${s.kind}`) : 'stands none', t.stands); t.inside.forEach((b, i) => add(`beat ${b.beat.kind}${t.turned[i] ? (t.turned[i]!.fresh ? ' FRESH' : ' known') : ''}`, t.beats[i])); }
      for (const h of [t.own, ...t.turned]) if (h?.fresh) { const c = s.board.cards[h.id] ?? steps[n - 1].board.cards[h.id]; if (c) mind.add(c.name + '\n' + printed(game as never, h.id, h.id in s.board.cards ? s.board : steps[n - 1].board)); }
    }
    flush();
  });
  turns.sort((a, b) => a.ms - b.ms);
  const at = (q: number) => Math.round(turns[Math.min(turns.length - 1, Math.floor(turns.length * q))].ms);
  console.log('turns', turns.length, 'median', at(0.5), 'p90', at(0.9), 'max', at(1), 'sum', Math.round(turns.reduce((a, t) => a + t.ms, 0)));
  console.log(Object.entries(by).sort((a, b) => b[1][1] - a[1][1]).map(([k, [n, ms]]) => `${k}: ${n} x ${Math.round(ms / n)} = ${Math.round(ms)}`).join('\n'));
  for (const t of turns.slice(-3)) console.log(Math.round(t.ms), 'match', t.match, '\n  ' + t.parts.join('\n  '));
}, 60000);
