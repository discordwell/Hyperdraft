import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import { PACE_MS, tellingOf } from '../../pace';
import { beatOf, landsMs, roomNow, type CatBeat } from './beats';
import { countMs } from './count';
it('x', () => {
  const out: string[] = [];
  for (const { seed, seat, steps } of JSON.parse(readFileSync('/tmp/cats6_steps.json', 'utf8'))) steps.forEach((step: any, n: number) => {
    if (!n || !step.beats.some((b: any) => b.kind === 'counts' || b.kind === 'visits')) return;
    const { beats, inside } = tellingOf(steps as any, n, { beat: beatOf as any, dies: () => false }, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 });
    let trick = steps[n - 1].board.trick;
    out.push(`${seed}/${seat}/${n} ${step.by}: ` + inside.map(({ beat, board }, i) => { const b = beat as CatBeat, at = landsMs(b, trick, roomNow()); trick = (board as any).trick ?? trick; const ms = Math.round(beats[i] * PACE_MS); return `${b.kind}[${b.side ?? ''} ${(board as any).cards[b.cat ?? '']?.owner ?? ''}] ${ms}${at ? `(down ${at})` : ''}${b.kind === 'counts' ? `(wants ${countMs(Math.max(...Object.values(b.gains!).map((g) => g!.length)))})` : ''}`; }).join(' ')); });
  console.log(out.join('\n'));
});
