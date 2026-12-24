import { afterEach, expect, it } from 'vitest';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
const css = process.getBuiltinModule('fs').readFileSync('src/table/games/depths/depths.css', 'utf8');

afterEach(() => { document.head.innerHTML = document.body.innerHTML = ''; });

/** Whether the torpedo's place catches a finger, or lets it through to the boat under it. */
const catches = (holding: string): boolean => {
  document.head.innerHTML = `<style>${css}</style>`;
  document.body.innerHTML = `<div class="t-play" ${holding}><div class="dp"><div class="t-place dp-shot"></div></div></div>`;
  return getComputedStyle(document.querySelector('.dp-shot')!).pointerEvents === 'auto';
};

it('leaves a boat under a hanging torpedo to be touched, until a boat is held that can be pulled into its way', () => {
  expect(catches('')).toBe(false);
  expect(catches('data-holding')).toBe(true);
});
