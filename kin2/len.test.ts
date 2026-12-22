import { it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { cardIn, cardOf, namesHeld, played } from '../../beats';
import { aboutOf } from '../../module';
import game from './index';
const P = 1300, READ = 1.9, KNOWN = 0.8, GLANCE = 0.3;
it('len', () => {
  const by: Record<string, [number, number]> = {}, beatsBy: Record<string, number> = {}, turns: number[] = [];
  for (const f of readdirSync('/tmp/kin2/m')) {
    const steps = JSON.parse(readFileSync(`/tmp/kin2/m/${f}`, 'utf8')).steps as any[];
    let turn = 0;
    for (let i = 1; i < steps.length; i++) {
      const next = steps[i], current = steps[i - 1];
      if (next.by !== 'foe') { if (turn) turns.push(turn); turn = 0; continue; }
      const inside = played(next, current.board, game.beat as any), count = inside.length;
      const seen = new Set(steps.slice(1, next.n).flatMap((s: any) => namesHeld(s, steps[s.n - 1].board)));
      const id = cardOf(next, current.board), c = id ? next.board.cards[id] ?? current.board.cards[id] : null, a = c?.name ? aboutOf(game as any, c, id!, next.board) : null;
      const fresh = !!a?.text && !seen.has(c.name) && game.reads?.(next) !== false;
      const acts = inside.some((b) => b.beat.acts), own = c?.name && !(acts && !fresh);
      const goesOn = current.by === 'foe' && !own && next.source !== null && next.source === current.source;
      const glance = a?.glance;
      const card = P * (own && fresh ? READ : own && glance ? GLANCE : own ? KNOWN : acts ? 0.15 : goesOn ? 0.4 : 0.55);
      const gap = P * (goesOn ? 0.15 : current.by === 'foe' ? 0.45 : 0.2);
      const beats = inside.reduce((n, b) => n + (cardIn(b.beat) ? P * KNOWN : P * (count > 6 ? 0.22 : 0.42) * (b.beat.lasts ?? 1)), 0);
      for (const b of inside) beatsBy[b.beat.kind] = (beatsBy[b.beat.kind] ?? 0) + 1;
      const all = gap + card + beats; turn += all;
      const k = `${next.kind}${fresh ? ' new' : ''}`; by[k] ??= [0, 0]; by[k][0]++; by[k][1] += all;
    }
  }
  turns.sort((a, b) => a - b);
  console.log('TURNS', turns.length, 'mean', (turns.reduce((a, b) => a + b, 0) / turns.length / 1000).toFixed(1), 'median', (turns[turns.length >> 1] / 1000).toFixed(1), 'p90', (turns[Math.floor(turns.length * 0.9)] / 1000).toFixed(1), 'max', (turns[turns.length - 1] / 1000).toFixed(1));
  console.log(Object.entries(by).sort((a, b) => b[1][1] - a[1][1]).map(([k, [n, ms]]) => `${k}: ${n} x ${(ms / n / 1000).toFixed(2)} = ${(ms / 1000).toFixed(0)}s`).join('\n'));
  console.log(JSON.stringify(beatsBy));
});
