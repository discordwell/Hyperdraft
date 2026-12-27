import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import { insideOf } from './Log';
import { fatesOf } from './kit/compare';
import { loadGame } from './module';
it('reads', async () => {
  const g = process.env.G!;
  const game = (await loadGame(g))! as any;
  for (const k of JSON.parse(readFileSync(`${process.env.HOME}/lab/mend2-finance/out/${g}.json`, 'utf8'))) {
    const f = fatesOf(k.before, k.step.board, game.dies).get(k.id);
    const said = insideOf(k.step, k.before, game, { decks: { you: { name: 'You' }, foe: { name: 'Dragon' } } } as any).map((l) => l.says);
    console.log(`${k.seed} ${k.name} ${k.from} -> ${k.to} fate=${f?.kind} | ${game.tell?.(k.step, k.before) ?? k.step.label} | ${JSON.stringify(said)}`);
  }
});
