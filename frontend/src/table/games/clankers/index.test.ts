import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { aboutOf } from '../../module';
import clankers from './index';
import type { Card, Clankers } from './types';

const DRONE = 'Drone: a part that can stand alone for 1 more, and climb on and off a robot once a turn.';
const told = (text: string, drone = false) => {
  const card = { name: 'It', kind: 'weapon', text, drone, art: '/x/it.png' } as unknown as Card, about = aboutOf(clankers, card, 'it', { cards: { it: card } } as unknown as Clankers);
  return about.announced ?? about.text;
};

// Up to seven lines in 11 px hung beside a part of theirs for two seconds (the critic, 2026-12-23).
it('of a drone that comes the sign says what only that one does, and of any other card all', () => {
  expect(told(`When it is welded on a robot, that robot is ready. ${DRONE}`, true)).toBe('When it is welded on a robot, that robot is ready.');
  expect(told(DRONE, true)).toBe(`[rotor] ${DRONE}`);
  expect(told('+1 power for each other robot of yours.')).toBe('+1 power for each other robot of yours.');
});

// What a part does was nowhere to be seen but in its words (the critic and the owner, 2026-12-23). What all drones do stood before what this one does (the critic, the same day).
it('the words of a part stand behind the sign it carries on a robot, and under them those of every drone behind a drone’s', () => {
  const card = { name: 'Tickle-Saw', kind: 'weapon', drone: true, art: '/x/tickle_saw.png', text: `Before its robot fights another, it cuts the outermost part off it. ${DRONE}` } as unknown as Card, about = aboutOf(clankers, card, 'it', { cards: { it: card } } as unknown as Clankers);
  expect(about.text).toBe(`[cuts] Before its robot fights another, it cuts the outermost part off it.\n[rotor] ${DRONE}`);
  expect(about.announced).toBe('[cuts] Before its robot fights another, it cuts the outermost part off it.');
  const html = renderToStaticMarkup(createElement('p', null, clankers.signs!(about.text!)));
  expect([...html.matchAll(/data-does="(\w+)"/g)].map((m) => m[1])).toEqual(['cuts', 'rotor']);
  expect(html).not.toContain('[');
});

it('nobody calls out that they attack once all have been sent: the sign says it from the first one on', () => {
  expect(clankers.banner!({ phase: 'blocks' } as Clankers)).toBeNull();
  expect(clankers.banner!({ phase: 'building' } as Clankers)).toBe('Your turn');
});
