/** The match begins: each leader goes into the stones and stays there. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { courtOf } from './layout';
import { leaders } from './sinks';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
const css = process.getBuiltinModule('fs').readFileSync('src/table/games/yugioh/yugioh.css', 'utf8');
const rule = (of: string) => css.split('\n').filter((line) => line.startsWith(of)).join('\n');
const goes: { of: Element; frames: Keyframe[] }[] = [];

beforeEach(() => {
  vi.useFakeTimers();
  goes.length = 0;
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true); // jsdom fetches no pictures
  Element.prototype.animate = function (frames) {
    goes.push({ of: this, frames: frames as Keyframe[] });
    return { cancel() {}, finish() {} } as unknown as Animation;
  };
  document.body.innerHTML = `<style>${rule('.yg-relief {')}${rule('.yg-court[data-hews')}</style><div class="yg-court"><canvas class="yg-relief" data-side="foe"></canvas><canvas class="yg-relief" data-side="you"></canvas></div>`;
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

/** 2026-12-24: he was led back to nothing, and then stood there all at once. */
it('ends as he lies there for the rest of the match, and not at nothing', () => {
  const both = leaders({ you: { id: 'warrior' }, foe: { id: 'burn' } })!, lies = 0.72;
  expect([...document.querySelectorAll('.yg-relief')].map((stone) => Number(getComputedStyle(stone).opacity))).toEqual([0, 0]); // they are still on their way
  both.fall(courtOf(1728, 894));
  vi.advanceTimersByTime(3000);
  const stones = goes.filter(({ of }) => of.classList.contains('yg-relief'));
  expect(stones.map(({ of, frames }) => [(of as HTMLElement).dataset.side, Number(frames.at(-1)!.opacity)])).toEqual([['you', lies], ['foe', lies]]);
  expect(document.querySelector('.yg-leader')).toBeNull();
  expect([...document.querySelectorAll('.yg-relief')].map((stone) => Number(getComputedStyle(stone).opacity))).toEqual([lies, lies]);
});
