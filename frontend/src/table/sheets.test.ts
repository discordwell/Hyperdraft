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

/** A phone player, 2026-12-29: in every game the card one pulled was nowhere to be seen. The copy under the pointer had been given the mark that hides the card left in the hand. */
it('what hides the card in the hand while it is pulled does not hide the one that hangs on the pointer', () => {
  const rules = [...fs.readFileSync(`${here}/kit/kit.css`, 'utf8').replace(/\/\*[^]*?\*\//g, '').matchAll(/^([^{}@]*\[data-carried\][^{}]*)\{([^}]*)\}/gm)].filter(([, , says]) => /opacity: 0/.test(says)).map(([, of]) => of.trim());
  document.body.innerHTML = '<i class="t-hand-card" data-carried="a"></i><div class="t-held"><b class="t-hand-card t-held-card" data-carried="a"></b></div>';
  expect(rules.length).toBeGreaterThan(0);
  expect(['i', 'b'].map((of) => rules.some((rule) => document.querySelector(of)!.matches(rule)))).toEqual([true, false]);
});
