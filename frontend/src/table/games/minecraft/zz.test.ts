import { readFileSync } from 'fs';
import { it } from 'vitest';
import game from './index';
import { tellingOf } from '../../pace';
it('tells', () => {
  const steps = JSON.parse(readFileSync('/tmp/s127.json', 'utf8'));
  let waited = 0, still = 0; const out: string[] = [];
  for (let n = 1; n < steps.length; n++) {
    const t = tellingOf(steps, n, game as never, { others: (s: any) => s?.by === 'foe', read: () => true, waited, still, pace: 1300 });
    const ms = (v: number) => Math.round(v * 1300), all = t.before + t.stands + t.beats.reduce((a: number, b: number) => a + b, 0);
    if (steps[n].by === 'foe') waited += all; still = t.still;
    out.push([n, steps[n].kind, steps[n].source, 'before', ms(t.before), 'stands', ms(t.stands), 'beats', t.beats.map(ms).join('+'), t.own ? 'held ' + t.own.id + t.own.fresh : '', 'still', ms(t.still)].join(' '));
  }
  console.log(out.join('\n'));
});
