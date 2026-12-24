import { expect, it } from 'vitest';
import { isLightning, jagged } from './bolt';
import type { Card } from './shape';

const card = (name: string, line = 'Instant'): Card => ({ name, line, types: [line], text: '' }) as unknown as Card;
// The critic, 24 December 2026: Lightning Bolt and Electrolyze were the same small flame as every other burn.
it('the cards that are lightning strike as lightning, the others burn, and no creature or land is one', () => {
  const all = ['Lightning Bolt', 'Burst Lightning', 'Lightning Helix', 'Electrolyze', 'Arc Trail', 'Shock', 'Lightning Strike'];
  expect(all.filter((name) => !isLightning(card(name)))).toEqual([]);
  expect(['Fireblast', 'Slagstorm', 'Sear', 'Searing Spear', 'Shockwave Rite'].filter((name) => isLightning(card(name)))).toEqual([]);
  expect([isLightning(card('Ball Lightning', 'Creature — Elemental')), isLightning(undefined)]).toEqual([false, false]);
});
it('a stroke begins at the card, ends at whom it strikes, and has corners on the way', () => {
  const way = jagged({ x: 100, y: 600 }, { x: 300, y: 100 });
  expect([way[0], way[way.length - 1]]).toEqual([{ x: 100, y: 600 }, { x: 300, y: 100 }]);
  expect(way.length).toBeGreaterThan(5);
  const turn = (i: number) => Math.sign((way[i].x - way[i - 1].x) * (way[i + 1].y - way[i].y) - (way[i].y - way[i - 1].y) * (way[i + 1].x - way[i].x)), turns = way.slice(1, -1).map((_, i) => turn(i + 1));
  expect(new Set(turns).size).toBe(2); // to one side and to the other
});
