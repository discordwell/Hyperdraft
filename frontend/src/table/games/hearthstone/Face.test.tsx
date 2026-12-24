/** "Who comes back?" showed the dead as empty bars (a player's evening on a phone, 2026-12-23): a card to be chosen has a width of its own. */
import { render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Face } from './Face';
import type { Card } from './types';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
const css = process.getBuiltinModule('fs').readFileSync('src/table/games/hearthstone/hearthstone.css', 'utf8').replace(/var\(--t-card-w\)/g, '96px'); // jsdom reads no var()

afterEach(() => { document.head.innerHTML = ''; });

it.each(['minion', 'spell', 'weapon'])('a %s to be chosen from a question is as wide as a card', (kind) => {
  document.head.innerHTML = `<style>${css}</style>`;
  const card = { name: 'Ash Reader', kind, class: 'Priest', cost: 2, art: '/a.png', text: '', attack: 2, health: 3 } as unknown as Card;
  const { container } = render(
    <div className="t-table" data-game="hearthstone"><div className="t-choice"><button className="t-choice-one"><Face id="1" card={card} size="hand" /></button></div></div>,
  );
  expect(getComputedStyle(container.querySelector('.t-choice-one .hs-card')!).width).toBe('96px');
});
