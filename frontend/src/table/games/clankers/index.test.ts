import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { aboutOf } from '../../module';
import clankers from './index';
import type { Card, Clankers } from './types';

const DRONE = 'Drone: for 1 more it may be built alone, and then attack at once. Once a turn it may climb onto a robot of yours, or off one it was not put on this turn.';
const told = (text: string, drone = false) => {
  const card = { name: 'It', kind: 'weapon', text, drone, art: '/x/it.png' } as unknown as Card, about = aboutOf(clankers, card, 'it', { cards: { it: card } } as unknown as Clankers);
  return about.announced ?? about.text;
};

// Up to seven lines in 11 px hung beside a part of theirs for two seconds (the critic, 2026-12-23).
it('of a drone that comes the sign says what only that one does, and of any other card all', () => {
  expect(told(`${DRONE} When it is welded on a robot, that robot is ready.`, true)).toBe('When it is welded on a robot, that robot is ready.');
  expect(told(DRONE, true)).toBe('[drone] Drone: for 1 more it may be built alone, and then attack at once.');
  expect(told('+1 power for each other robot of yours.')).toBe('+1 power for each other robot of yours.');
});

// What a part does was nowhere to be seen but in its words (the critic and the owner, 2026-12-23).
it('the words of a part stand behind the sign it carries on a robot, and those of a drone behind a drone’s', () => {
  const card = { name: 'Tickle-Saw', kind: 'weapon', drone: true, art: '/x/tickle_saw.png', text: `${DRONE} Before its robot fights another, it cuts the outermost part off it.` } as unknown as Card, about = aboutOf(clankers, card, 'it', { cards: { it: card } } as unknown as Clankers);
  expect(about.text).toBe(`[drone] ${DRONE} [cuts] Before its robot fights another, it cuts the outermost part off it.`);
  expect(about.announced).toBe('[cuts] Before its robot fights another, it cuts the outermost part off it.');
  const html = renderToStaticMarkup(createElement('p', null, clankers.signs!(about.text!)));
  expect([...html.matchAll(/data-does="(\w+)"/g)].map((m) => m[1])).toEqual(['drone', 'cuts']);
  expect(html).not.toContain('[');
});

it('nobody calls out that they attack once all have been sent: the sign says it from the first one on', () => {
  expect(clankers.banner!({ phase: 'blocks' } as Clankers)).toBeNull();
  expect(clankers.banner!({ phase: 'building' } as Clankers)).toBe('Your turn');
});
