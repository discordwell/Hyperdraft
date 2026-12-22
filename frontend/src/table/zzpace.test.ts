import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { table } from '/tmp/pace/lab';
import { old } from '/tmp/pace/old';
it('old', async () => { const lines: string[] = []; const t = await table(old as any, false, undefined, lines); writeFileSync('/tmp/pace/old.txt', t); writeFileSync('/tmp/pace/old.lines', lines.join('\n')); }, 120000);
