import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { causeOf } from '../../Log';
import { aboutOf } from '../../module';
import type { Move, Page, Step } from '../../types';
import clankers from './index';
import { runsHeard } from './sound';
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

// Affection-Bot and Hum-Swarm Alpha wore one sign side by side (a critic, 2026-12-24).
it('what does it only at some time says when on the corner of its sign, and a program has a sign too', () => {
  const card = (name: string, kind: string, more = {}) => ({ name, kind, art: '/x/x.png', text: 'Words.', ...more }) as unknown as Card;
  const mark = (c: Card) => aboutOf(clankers, c, 'it', { cards: { it: c }, you: { programs_run: [] }, foe: { programs_run: [] } } as unknown as Clankers).text!;
  expect(['Affection-Bot', 'Hum-Swarm Alpha'].map((n) => mark(card(n, 'chassis')))).toEqual(['[part:others +1] Words.', '[others +1] Words.']);
  expect(mark(card('Reroute Power', 'program'))).toBe('[surge +2] Words.');
  expect(mark(card('Heuristic Loop', 'program', { number_now: 3 }))).toBe('[card 3] Words.'); // by now
  const html = renderToStaticMarkup(createElement('p', null, clankers.signs!('[part:others +1] Words, and [at part] when.')));
  expect([html.match(/data-does="others"/g)?.length, html.match(/data-when="part"/g)?.length, html.includes('[')]).toEqual([1, 2, false]);
});

// Of the ten robots across the yard every "yours" was theirs: "each other robot of yours" on Hum-Swarm Alpha (the critic, 2026-12-23).
it('a card of theirs speaks to who reads it, behind the same sign', () => {
  const card = { name: 'Riot Mortar', kind: 'weapon', art: '/x/riot_mortar.png', text: 'Their workshop loses 2.', across: 'Your workshop loses 2.' } as unknown as Card;
  expect(aboutOf(clankers, card, 'it', { cards: { it: card } } as unknown as Clankers).text).toBe('[end:shop -2] Your workshop loses 2.');
});

// Four photographs to choose from with neither a price nor what they do, and four presses for one program (the critic, 2026-12-24).
it('a program on the wall says what running it again costs and what it does now, and a click on what it is to hit is the answer', () => {
  const card = { name: 'Subroutine Cascade', kind: 'program', art: '/x/it.png', text: 'Hit every robot of theirs.', cost_again: 1, number_now: 3 } as unknown as Card, now = (it: Card) => aboutOf(clankers, it, 'it', { cards: { it }, you: { programs_run: ['it', 'x'] }, foe: { programs_run: [] } } as unknown as Clankers).now;
  expect(now(card)).toBe('One of 2 programs you have run. [dial 1] What running it again costs now, [hit 3] and what it does.');
  expect(now({ ...card, cost_again: undefined })).toBe('One of 2 programs you have run.');
  const pick = { kind: 'pick', chance: false } as Move, at = {} as Clankers;
  expect([clankers.atOnce!(pick, at, false), clankers.atOnce!(pick, at, true), clankers.atOnce!({ ...pick, chance: true }, at, false), clankers.atOnce!({ ...pick, kind: 'keep' }, at, false)]).toEqual([true, false, true, false]);
});

it('your turn is heard and not written over the yard, and nobody calls out that they attack: the sign says both', () => {
  expect(clankers.banner!({ phase: 'blocks' } as Clankers)).toBeNull();
  expect(clankers.banner!({ phase: 'building' } as Clankers)).toBe('');
});

// "BULWARK-9 brought Their workshop down", where both played the same deck.
it('the last line says whose workshop came down', () => {
  const page = { decks: { you: { name: 'Forge' }, foe: { name: 'Forge' } } } as unknown as Page, over = (won: boolean) => ({ won, cause: 'Foundryman' }) as NonNullable<Page['over']>;
  expect(causeOf(clankers, over(true), {} as Step, page)).toBe('Foundryman brought their workshop down');
  expect(causeOf(clankers, over(false), {} as Step, page)).toBe('Foundryman brought your workshop down');
  const did = { board: { did_most: { name: 'Subroutine Core', shown: 'r', amount: 38 } } } as unknown as Step; // whoever did most, and not whoever came last (the critic, 2026-12-24)
  expect(causeOf(clankers, over(true), did, page)).toBe('Subroutine Core did 38 damage to their workshop');
  expect(causeOf(clankers, over(false), did, page)).toBe('Subroutine Core did 38 damage to your workshop');
  const crowd = { board: { did_most: { name: 'Tinkerling', of: 3, shown: 'r', amount: 14 } } } as unknown as Step; // the page named one that did 8 (a critic, 2026-12-24)
  expect(causeOf(clankers, over(false), crowd, page)).toBe('3 Tinkerlings did 14 damage to your workshop');
  expect(causeOf(clankers, over(true), {} as Step, { ...page, decks: { ...page.decks, foe: { ...page.decks.foe, name: 'Mirth' } } })).toBe('Foundryman brought Mirth\'s workshop down');
});

// The workshop was still flying about when the container of the last page hung over it already: nobody was left there whose fall would have taken time (a critic, 2026-12-24).
it('waits for the last page until the workshop lies, also where the loser has no robots', () => {
  const ends = (robots: string[]) => clankers.ends!([{ n: 0, board: { you: { workshop: 0, robots }, foe: { workshop: 9, robots: ['x'] } } }] as unknown as Step<Clankers>[]);
  expect(ends([])).toBe(1200);
  expect(ends(['a', 'b', 'c'])).toBeGreaterThan(ends(['a']));
});

// 187 to 275 times a match, and louder than the lift and the drop (the critic, 2026-12-24).
it('the crane under one’s own hand is heard seldom, and from the third match on hardly at all', () => {
  const [new_, knows] = [runsHeard(0, false), runsHeard(2, false)];
  expect(new_.gain).toBeLessThan(0);
  expect(knows.gain).toBeLessThanOrEqual(new_.gain - 6);
  expect(knows.quick).toBeGreaterThan(3 * new_.quick);
  expect(runsHeard(1, false)).toEqual(new_);
  // What the other one does is still heard: one has to look up for it.
  expect(runsHeard(0, true).quick).toBeLessThan(new_.quick);
});
