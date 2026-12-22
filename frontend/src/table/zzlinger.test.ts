import { it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { loadGame } from './module';
import { tellingOf, fallsOn, Falls } from './pace';
import { GAMES } from '/tmp/pace/lab';
it('linger', async () => {
  const rows: string[] = [];
  for (const g of GAMES) {
    const game: any = await loadGame(g); let reads = 0, saved = 0, n0 = 0;
    for (const f of readdirSync('/tmp/pace/m').filter((f) => f.startsWith(g + '-'))) {
      const steps = JSON.parse(readFileSync(`/tmp/pace/m/${f}`, 'utf8')).steps as any[];
      let left = 0;
      for (let n = 1; n < steps.length; n++) {
        if (steps[n].by !== 'foe') { left = 0; continue; }
        const t = tellingOf(steps, n, game, { others: (s) => s?.by === 'foe', read: () => false, waited: 0 });
        const all = t.before + t.stands + t.beats.reduce((a, b) => a + b, 0);
        if (t.own?.fresh) { reads += t.stands; n0++; left = t.stands * 0.4; continue; }
        if (left > 0 && !t.own && fallsOn(steps[n - 1].board, steps[n].board, steps[n].targets, game.dies) !== Falls.OnYou) { const s = Math.min(left, all); saved += s; left -= s; } else left = 0;
      }
    }
    rows.push(`${g} fresh ${n0} read ${(reads * 1.3).toFixed(0)}s would save ${(saved * 1.3).toFixed(0)}s = ${(100 * saved / reads).toFixed(0)}% of reading`);
  }
  console.log(rows.join('\n'));
}, 100000);
