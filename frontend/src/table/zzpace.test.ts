import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { table } from '/tmp/pace/lab';
import { old } from '/tmp/pace/old';
import { tellingOf } from './pace';
const P = 1300;
let waited = 0;
const now = (steps: any[], n: number, game: any, seen: Set<string>) => {
  if (steps[n - 1].by !== 'foe' && steps[n - 1].by !== null) waited = 0;
  const t = tellingOf(steps, n, game, { others: (s) => s?.by === 'foe', read: (name) => seen.has(name), waited });
  waited += t.before + t.stands + t.beats.reduce((a, b) => a + b, 0);
  for (const h of [t.own, ...t.turned]) if (h?.fresh) seen.add((steps[n].board.cards[h.id] ?? steps[n - 1].board.cards[h.id]).name);
  return { before: t.before * P, stands: t.stands * P, beats: t.beats.map((b) => b * P), read: !!t.own?.fresh, overlaps: true, own: t.own, inside: t.turned };
};
const write = async (name: string, tell: any, warm: boolean) => { const lines: string[] = []; writeFileSync(`/tmp/pace/${name}.txt`, await table(tell, warm, undefined, lines, name)); writeFileSync(`/tmp/pace/${name}.lines`, lines.join('\n')); };
if (process.env.OLD) it('old', () => write('old', old, false), 300000);
it('cold', () => write('cold', now, false), 300000);
it('warm', () => write('warm', now, true), 300000);
