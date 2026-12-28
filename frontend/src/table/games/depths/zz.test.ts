import { it } from 'vitest';
import { Berths, measure, type Berth } from './scene/layout';
import { bodyOf, lain, crowds } from './scene/crowd';
import type { DepthsBoard } from './board-state';
declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
import { loadGame } from '../../module';
it('replays', async () => {
  await loadGame('depths');
  const { steps } = JSON.parse(process.getBuiltinModule('fs').readFileSync('zz-match.json', 'utf8')) as { steps: { n: number; by: string; label: string; board: DepthsBoard }[] };
  const m = measure(1500, 811), berths = new Berths();
  let last = '';
  for (const s of steps) {
    if (!s.board?.you?.boats) continue;
    berths.forget((id) => id in s.board.cards);
    const all = berths.lay(s.board, m), row = [...all.values()].filter((b) => b.who === 'foe' && b.depth === 0).sort((a, b) => a.x - b.x);
    const now = row.map((b: Berth) => `${b.card.name}@${Math.round(b.x)}w${Math.round(b.long)}k${b.k.toFixed(2)}`).join('  ');
    if (now === last) continue;
    last = now;
    const lie = row.map((b) => lain(b, m, s.board.light)), sum = lie.reduce((t, a, i) => t + lie.slice(i + 1).reduce((n, b) => n + crowds(a, b), 0), 0);
    console.log(`${s.n} r${s.board.round} ${s.board.active} ${s.label.slice(0, 50)} | ${now} | ${Math.round(sum)}`);
    void bodyOf;
  }
});
