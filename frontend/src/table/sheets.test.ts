import { expect, it } from 'vitest';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string; readdirSync(path: string, how: { recursive: true; encoding: 'utf8' }): string[] } };
const fs = process.getBuiltinModule('fs'), here = 'src/table', sheets = fs.readdirSync(here, { recursive: true, encoding: 'utf8' }).filter((name) => name.endsWith('.css'));

/** SCP, 2026-12-23: the team that rams a door made a locked-up monster's lunge instead. Both movements had one name, and the last one written holds. */
it('no two movements of a style sheet have one name', () => {
  const twice = sheets.flatMap((sheet) => {
    const names = [...fs.readFileSync(`${here}/${sheet}`, 'utf8').matchAll(/^@keyframes ([\w-]+)/gm)].map(([, name]) => name);
    return names.filter((name, i) => names.indexOf(name) !== i).map((name) => `${sheet}: ${name}`);
  });
  expect(sheets.length).toBeGreaterThan(9);
  expect(twice).toEqual([]);
});
