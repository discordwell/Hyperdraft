import { expect, it } from 'vitest';
import { beds, layout } from './layout';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };

/** 2026-12-23: on a phone Awaken, held to be aimed at a stone, stood lifted over the first stones, and let go on one it went back into the hand. */
it('a card that points at a stone of your own does not lie over the stones, on any phone', () => {
  const css = process.getBuiltinModule('fs').readFileSync('src/table/games/hearthstone/hearthstone.css', 'utf8'), all = document.createElement('style');
  all.textContent = css.slice(css.indexOf('/* ---- phone */')).match(/@media \(max-width: 700px\) \{([\s\S]*?)\n\}/)![1];
  document.head.append(all);
  document.body.innerHTML = '<div class="t-table" data-game="hearthstone"><div class="t-hand-card" data-raised data-held="drag"></div></div>';
  const card = document.querySelector('.t-hand-card')!, last = [...all.sheet!.cssRules].filter((r): r is CSSStyleRule => r instanceof CSSStyleRule && card.matches(r.selectorText)).at(-1)!;
  const [, down, scale] = last.style.transform.match(/, (-?\d+)%\) scale\(([\d.]+)\)/)!.map(Number);
  for (const h of [620, 720, 804, 880]) {
    const { hand, card: [, high], trough } = layout(390, h), top = hand.y + hand.h + (down / 100 - scale) * high; // it grows from its foot
    expect(top).toBeGreaterThan(Math.max(...beds(trough.you, 9).map(([, y]) => trough.you.y + y)) + 10);
  }
  all.remove();
});
