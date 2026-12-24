/** What the signs of this table say. */
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { signsOf } from './Face';
import { Gem, type GemKind } from './Gem';
import { SIGNS, withSigns } from './manual';
import { JEWELS, PATHS, effects, type Sign } from './signs';
import type { Card, Hearthstone, Side, Way } from './types';
import { dealing } from './Units';
import { WayPane } from './Way';

describe('the red number at the life of a hero', () => {
  const names: Record<string, string> = { arrow: 'Arrow', dark: 'Out of the Dark' }, name = (id: string) => names[id];
  it('says of what its number is made, and what the skull means', () => {
    const side = { threat: 11, threat_by_power: 2, threat_from_their_hearth: 4, threat_from_their_hearth_by: 'dark' } as Side;
    expect(dealing(side, 'you', true, false, name, 'arrow')).toEqual({
      name: 'They can deal 15 next turn',
      text: '9 with what is in play, 2 with the hero power (Arrow), 4 with Out of the Dark from their fire. Cards in their hand are not counted.',
    });
    expect(dealing(side, 'you', false, true, name, 'arrow').text).toMatch(/That is enough to kill you\.$/);
    expect(dealing({ threat: 3 } as Side, 'foe', false, false, name, 'arrow')).toEqual({ name: 'You can deal 3 this turn', text: 'With what is in play. Cards in your hand are not counted.' });
    expect(dealing({ threat: 2, threat_by_power: 2 } as Side, 'foe', true, false, name, 'arrow').text).toMatch(/^With the hero power \(Arrow\)\. /);
  });
});

describe('a sign', () => {
  const drawn = (node: React.ReactNode) => render(<>{node}</>).container;
  it('means one thing: the skull kills one, and all but one and "when this dies" have signs of their own', () => {
    expect(effects('Destroy a minion.')).toEqual([{ sign: 'skull', at: 0 }]);
    expect(effects('Choose a minion. Destroy all the others.').map((e) => e.sign)).toEqual(['splinters']);
    expect(effects('Melt one of your stones. Deal damage equal to its printed cost to any target.').map((e) => e.sign)).toEqual(['melt', 'spark']);
    expect(effects('Lose all your Armor. Deal as much damage to any target.').map((e) => e.sign)).toEqual(['spark']);
    expect(JEWELS.Rush).not.toBe(JEWELS.Charge);
  });
  it('is gold where a number is better than printed and red where it is worse, and points up or down', () => {
    const worth = (kind: GemKind, n: number, printed: number) => { const { than, worth: is } = (drawn(<Gem kind={kind} n={n} printed={printed} />).querySelector('.hs-gem') as HTMLElement).dataset; return [than, is]; };
    expect(worth('mana', 4, 2)).toEqual(['more', 'bad']);
    expect(worth('mana', 1, 2)).toEqual(['less', 'good']);
    expect(worth('attack', 3, 1)).toEqual(['more', 'good']);
    expect(worth('health', 1, 4)).toEqual(['less', 'bad']);
    expect(worth('mana', 2, 2)).toEqual([undefined, undefined]);
  });
  it('is explained: why a number is not the printed one, how long a weapon lasts, what a stone costs', () => {
    const board = { you: { weapon: '1', hearth: ['2'], face_down: ['4'] }, foe: { weapon: null, hearth: ['4'], face_down: ['4'] } } as unknown as Hearthstone;
    const card = (more: object) => ({ kind: 'minion', trap: null, cost: 3, ...more }) as unknown as Card;
    expect(signsOf(card({ kind: 'weapon', health: 2 }), '1', board)).toBe('Breaks after 2 more blows.');
    expect(signsOf(card({ kind: 'weapon', health: 1 }), '9', board)).toBe('Breaks after 1 blow.');
    expect(signsOf(card({ why: 'Costs 2 more than printed.' }), '3', board)).toBe('Costs 2 more than printed.');
    expect(signsOf(card({}), '2', board)).toBe('Taken back it costs 3, and you have 1 mana less from then on.');
    expect(signsOf(card({ trap: 'a minion attacks' }), '4', board)).toBe('It lies face down still. Taken back, it leaves them 1 mana less from then on.');
    expect(signsOf(card({}), '3', board)).toBeUndefined();
  });
  it('stands in the wiki, whichever the table can draw', () => {
    const all = Object.entries(SIGNS).map(([name]) => drawn(withSigns(`{${name}}`)).innerHTML).join(''), ways = (sign: Sign) => PATHS[sign].split('|').filter(Boolean);
    expect((Object.keys(PATHS) as Sign[]).filter((sign) => !ways(sign).every((d) => all.includes(d)))).toEqual([]);
    const gems: Record<GemKind, true> = { mana: true, attack: true, health: true, armor: true, uses: true, blow: true };
    expect(Object.keys(gems).filter((kind) => !all.includes(`data-gem="${kind}"`))).toEqual([]);
    expect([...Object.keys(JEWELS), 'bell', 'dies'].filter((jewel) => !all.includes(`data-jewel="${jewel}"`))).toEqual([]);
    expect(drawn(withSigns('Costs {mana:3}mana, {up:+2/+2}more.')).textContent).toBe('Costs mana, +2/+2more.');
  });
});

describe('"Choose one"', () => {
  const pane = (way: object) => render(<WayPane way={{ kind: 'minion', name: 'Shape Walker', art: '', attack: 4, printed_attack: 4, printed_health: 4, ...way } as Way} />).container.querySelector<HTMLElement>('.hs-way')!;
  it('holds up each form with its numbers and its sign, and says it under the pointer', () => {
    const quick = pane({ health: 4, keywords: ['Charge'], text: '4/4 with Charge' }), wall = pane({ health: 7, keywords: ['Taunt'], text: '4/7 with Taunt' });
    expect([quick, wall].map((e) => [!!e.querySelector('[data-jewel=Charge]'), !!e.querySelector('.hs-iron')])).toEqual([[true, false], [false, true]]);
    expect(quick.dataset.say).toBe('Shape Walker: 4/4 with Charge');
    expect(wall.getAttribute('aria-label')).toBe('Shape Walker, 4/7, 4/7 with Taunt');
  });
  it('holds up a spell with what it does each way', () => {
    const signs = (text: string) => pane({ kind: 'spell', name: 'Thorn or Seed', text }).querySelector('.hs-plate')!.textContent;
    expect([signs('Deal 3 damage to a minion'), signs('Deal 1 damage to a minion and draw a card')]).toEqual(['3', '11']);
  });
});
