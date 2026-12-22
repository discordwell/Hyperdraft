import { afterEach, expect, it } from 'vitest';
import css from './depths.css?raw';

afterEach(() => { document.head.innerHTML = document.body.innerHTML = ''; });

/** What a finger on the torpedo's place meets. */
const touched = (holding: string): string => {
  document.head.innerHTML = `<style>${css}</style>`;
  document.body.innerHTML = `<div class="t-play" ${holding}><div class="dp"><div class="t-place dp-shot"></div></div></div>`;
  return getComputedStyle(document.querySelector('.dp-shot')!).pointerEvents;
};

it('leaves a boat under a hanging torpedo to be touched, until a boat is held that can be pulled into its way', () => {
  expect(touched('')).toBe('none');
  expect(touched('data-holding')).toBe('auto');
});
