/** A match by Magic's rules in the page, in both of its dresses: the drafted one and the eight decks'. */
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import MatchPage from '../Match';
import { introSeen, markIntro } from '../memory';
import type { Move, Page } from '../types';
import { looseOf } from './loose';
import type { Card, Item, Lane, MagicBoard, Side } from './index';

const side = (id: string, more: Partial<Side> = {}): Side => ({
  id, life: 20, hand: [], hand_size: 0, library: 30, top: [], creatures: [], lands: [], others: [], graveyard: [], exile: [], mana: { total: 0 }, land_drop: false, ...more,
});
const card = (name: string, more: Partial<Card> = {}): Card => ({ name, line: 'Creature', text: '', types: ['Creature'], art: '', face: '', power: 1, toughness: 1, base: [1, 1], ...more });
const shot: Item = { id: 's1', card: 'gun', name: 'Goblin Bombardment', by: 'foe', kind: 'ability', text: '1 damage', targets: ['seer'], x: null };
const board = (more: Partial<MagicBoard> = {}): MagicBoard => ({
  turn: 6, active: 'foe', step: 'main1', you: side('p1', { creatures: ['seer'] }), foe: side('p2', { others: ['gun'] }), stack: [shot], combat: null,
  ask: { kind: 'respond', prompt: '', source: null, options: [], picked: [] }, stops: { hold: false, you: [], foe: [] },
  cards: { seer: card('Faerie Seer'), gun: card('Goblin Bombardment', { types: ['Enchantment'], line: 'Enchantment', power: undefined, toughness: undefined, base: undefined }) }, ...more,
});
const PASS: Move = { id: 'pass', label: 'Let Goblin Bombardment happen', kind: 'pass', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] };
const page = (game: string, b: MagicBoard, moves: Move[]): Page => ({
  id: 'm1', game, level: 'hard', decks: { you: { id: 'UB', name: 'Ninjas' }, foe: { id: 'BR', name: 'Bruno' } }, last: 0,
  steps: [{ n: 0, by: null, kind: 'deal', label: '', source: null, targets: [], placement: null, board: b, beats: [], undoes: null }],
  turn: 'you', ask: b.ask?.kind ?? null, moves, undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
});

let now: Page;
let ahead: MagicBoard; // what stands after any move that is looked at
beforeEach(() => {
  ahead = board();
  Element.prototype.animate = () => ({ cancel() {}, finish() {}, pause() {}, play() {}, finished: Promise.resolve() }) as unknown as Animation; // jsdom moves nothing
  vi.stubGlobal('fetch', async (url: RequestInfo | URL) => {
    if (/wait=[1-9]/.test(String(url))) await new Promise((done) => { setTimeout(done, 40); });
    return new Response(JSON.stringify(/preview/.test(String(url)) ? { ok: true, sure: false, board: ahead } : now));
  });
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => setTimeout(() => f(performance.now()), 16));
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

async function sit(game: string, b = board(), moves = [PASS], turn: Page['turn'] = 'you', known = true, over: Page['over'] = null) {
  localStorage.clear();
  if (known) markIntro(game);
  now = { ...page(game, b, moves), turn, over };
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await screen.findAllByLabelText('Faerie Seer', undefined, { timeout: 30000 }); // a crowded machine takes its time to load the game
}

describe.each(['draft', 'mtg'])('%s, while it waits for your answer', (game) => {
  it('the line from their ability to your creature lies in no box of the board, which may be moved or filtered and would carry it off', async () => {
    await sit(game);
    await waitFor(() => expect(document.querySelector('.t-line[data-quiet]')).not.toBeNull(), { timeout: 8000 });
    expect(document.querySelector('.t-line[data-quiet]')!.closest('.t-board')).toBeNull();
  });
});

describe.each(['draft', 'mtg'])('%s, a hand on a phone', (game) => {
  it('a creature carries its strength and toughness beside its picture, where the next card does not lie over them', async () => {
    await sit(game, board({ you: side('p1', { creatures: ['seer'], hand: ['titan', 'blade'], hand_size: 2 }), cards: { ...board().cards, titan: card('Grave Titan', { power: 6, toughness: 6 }), blade: card('Doom Blade', { types: ['Instant'], line: 'Instant', power: undefined, toughness: undefined, base: undefined }) } }));
    const told = () => [...document.querySelectorAll('.t-hand-card')].map((c) => c.querySelector(game === 'mtg' ? '.ty-pt' : '.mx-face-pt')?.textContent);
    await waitFor(() => expect(told()).toEqual(['6/6', undefined]), { timeout: 8000 });
  });
});

// Found on 2026-12-24 in a match played on a phone: the second way to cast a card ("Warp") took no press, neither by a finger nor by a mouse; a card had to be drawn on to it.
describe.each(['draft', 'mtg'])('%s, a card with a second way to be cast', (game) => {
  it.each(['mouse', 'touch'])('is cast that way by a press on it, with a %s', async (by) => {
    const sent: string[] = [], had = fetch, cast: Move = { ...PASS, id: 'cast', kind: 'cast', label: 'Cast Nova Hellkite', source: 'kite' };
    vi.stubGlobal('fetch', async (url: RequestInfo | URL, init?: RequestInit) => {
      if (/\/move$/.test(String(url))) sent.push(JSON.parse(String(init!.body)).move);
      return had(url, init);
    });
    await sit(game, board({ stack: [], ask: null, active: 'you', you: side('p1', { creatures: ['seer'], hand: ['kite'], hand_size: 1 }), cards: { ...board().cards, kite: card('Nova Hellkite', { power: 4, toughness: 5 }) } }),
      [cast, { ...cast, id: 'warp', label: 'Warp {2}{R}: it leaves when the turn ends', placement: 'use:warp' }]);
    const press = (el: Element, x: number, y: number) => {
      document.elementFromPoint = () => el;
      const at = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerId: 1, pointerType: by, isPrimary: true };
      fireEvent(el, new PointerEvent('pointerdown', at));
      fireEvent(window, new PointerEvent('pointerup', at));
    };
    press(document.querySelector('.t-hand-card[data-thing=kite]')!, 300, 500);
    const warp = () => document.querySelector<HTMLElement>('.mx-uses[data-open] .mx-use:not([data-off])');
    await waitFor(() => expect(warp()?.textContent).toContain('Warp'), { timeout: 4000 });
    press(warp()!, 500, 700);
    if (by === 'touch') {
      expect(sent).toEqual([]); // a finger's first press shows what it does
      await new Promise((done) => { setTimeout(done, 400); });
      press(warp()!, 500, 700);
    }
    await waitFor(() => expect(sent).toEqual(['warp']), { timeout: 4000 });
  });
});

// The critic, 2026-12-23: Splinterfright counts the creatures in your graveyard. Held over the table it was a 0/0, and it arrived as a 1/1.
describe.each(['draft', 'mtg'])('%s, a creature held over the table', (game) => {
  it('stands there with the numbers it will have, and not with those it has in the hand', async () => {
    const fright = card('Splinterfright', { power: 0, toughness: 0, base: [0, 0] }), cards = { ...board().cards, fright };
    ahead = board({ stack: [], you: side('p1', { creatures: ['seer', 'fright'] }), cards: { ...cards, fright: { ...fright, power: 3, toughness: 3 } } });
    await sit(game, board({ stack: [], active: 'you', you: side('p1', { creatures: ['seer'], hand: ['fright'], hand_size: 1 }), cards }), [{ ...PASS, id: 'cast', label: 'Cast Splinterfright', kind: 'cast', source: 'fright' }]);
    const held = document.querySelector<HTMLElement>('.t-hand-card[data-thing=fright]')!;
    held.focus();
    fireEvent.keyDown(held, { key: 'Enter' });
    const ghost = () => document.querySelector(game === 'mtg' ? '.ty-plate[data-of=fright][data-ghost] .ty-pt' : '.mx-unit[data-thing=fright][data-ghost] .mx-pt')?.textContent;
    await waitFor(() => expect(ghost()).toBe('3/3'), { timeout: 8000 });
  });
});

// The critic, 2026-12-24: Jadelight Ranger explores, so what it will be hangs on two hidden cards. Held over the table it emptied the whole page.
describe.each(['draft', 'mtg'])('%s, a creature whose strength a hidden card decides, held over the table', (game) => {
  it.each(['its options', 'all of it'])('stands there with a question mark for each number, and the page stays, whatever is open of the question that follows: %s', async (open) => {
    const ranger = card('Jadelight Ranger', { power: 2, toughness: 1, base: [2, 1] }), cards = { ...board().cards, ranger }, unsure = { unsure: true }, tripped = vi.spyOn(console, 'error');
    // All that any of the 387 cards of the cube and the decks leaves open.
    ahead = board({ stack: [], ask: open === 'all of it' ? { kind: unsure, prompt: unsure, source: unsure, options: unsure, picked: [], least: 1, most: 1 } : { ...board().ask!, options: [{ id: unsure, label: unsure, card: unsure }] }, you: side('p1', { creatures: ['seer', 'ranger'], hand: [unsure], graveyard: [unsure], top: [unsure], exile: [unsure], hand_size: unsure, library: unsure, life: unsure } as unknown as Partial<Side>), cards: { ...cards, ranger: { ...ranger, power: unsure, toughness: unsure, counters: { '+1/+1': unsure }, keywords: unsure } } } as unknown as Partial<MagicBoard>);
    await sit(game, board({ stack: [], active: 'you', you: side('p1', { creatures: ['seer'], hand: ['ranger'], hand_size: 1 }), cards }), [{ ...PASS, id: 'cast', label: 'Cast Jadelight Ranger', kind: 'cast', source: 'ranger' }]);
    const held = document.querySelector<HTMLElement>('.t-hand-card[data-thing=ranger]')!;
    held.focus();
    fireEvent.keyDown(held, { key: 'Enter' });
    const numbers = (id: string) => document.querySelector(game === 'mtg' ? `.ty-plate[data-of=${id}] .ty-pt` : `.mx-unit[data-thing=${id}] .mx-pt`)?.textContent;
    await waitFor(() => expect(numbers('ranger')).toBe('?/?'), { timeout: 8000 });
    expect(numbers('seer')).toMatch(/^\d+\/\d+$/);
    expect(tripped).not.toHaveBeenCalled();
  });
});

// The critic, 2026-12-23: over a spell that was countered the arrow of one that goes back to the hand.
describe.each(['draft', 'mtg'])('%s, a spell of theirs that your answer undoes', (game) => {
  it('has the cross on it and not the arrow back', async () => {
    const wrath: Item = { ...shot, id: 'wrath', card: 'wrath', name: 'Wrath of God', kind: 'spell', text: 'Destroy all creatures.', targets: [] }, cards = { ...board().cards, wrath: card('Wrath of God', { types: ['Sorcery'], line: 'Sorcery', power: undefined, toughness: undefined, base: undefined }), no: card('Negate', { types: ['Instant'], line: 'Instant', power: undefined, toughness: undefined, base: undefined }) };
    const you = side('p1', { creatures: ['seer'], hand: ['no'], hand_size: 1 });
    ahead = board({ stack: [], you: { ...you, hand: [], hand_size: 0, graveyard: ['no'] }, foe: side('p2', { graveyard: ['wrath'] }), cards });
    await sit(game, board({ stack: [wrath], you, cards }), [PASS, { ...PASS, id: 'no', label: 'Cast Negate', kind: 'cast', source: 'no', targets: ['wrath'] }]);
    const held = document.querySelector<HTMLElement>('.t-hand-card[data-thing=no]')!;
    held.focus();
    fireEvent.keyDown(held, { key: 'Enter' });
    await waitFor(() => expect(document.querySelector('[data-thing=wrath][data-can]')).not.toBeNull());
    document.querySelector<HTMLElement>('[data-thing=wrath]')!.focus();
    await waitFor(() => expect(document.querySelector('[data-thing=wrath] .mx-undone')).not.toBeNull(), { timeout: 8000 });
    expect(document.querySelector('[data-thing=wrath][data-comes-to=back]')).toBeNull();
  });
});

describe.each(['draft', 'mtg'])('%s, when you are struck', (game) => {
  it('your life stands where it was until the blow is felt, and then goes down', async () => {
    const before = board({ stack: [], ask: null, foe: side('p2', { creatures: ['titan'] }), cards: { ...board().cards, titan: card('Grave Titan', { power: 6, toughness: 6 }) } });
    await sit(game, before, [], 'foe');
    const life = () => document.querySelector(game === 'mtg' ? '.ty-life[data-who=you] .ty-num' : '.mx-player[data-who=you] .mx-life')!.textContent;
    expect(life()).toBe('20');
    const seen: [boolean, string | null][] = [], look = setInterval(() => seen.push([!!document.querySelector('[data-late]'), life()]), 10);
    now = { ...now, last: 1, steps: [{ n: 1, by: 'foe', kind: 'damage', label: 'Combat damage', source: null, targets: [], placement: null, undoes: null, beats: [{ kind: 'blow', what: 'titan', to: [], at: null, by: 'foe', amount: 6, note: null, blows: [['titan', 'p1', 6]] }], board: { ...before, you: { ...before.you, life: 14 } } }] };
    await waitFor(() => expect(life()).toBe('14'), { timeout: 4000 });
    clearInterval(look);
    expect(seen).toContainEqual([true, '20']);
  });
});

// Seen on 24 December 2026: Hired Claw took one as they attacked, and at the question who blocks the life after the attack was missing.
describe.each(['draft', 'mtg'])('%s, when a part of what an attack costs has come true before you are asked', (game) => {
  it('what it will leave you still stands beside your life', async () => {
    const cards = { ...board().cards, titan: card('Grave Titan', { power: 6, toughness: 6 }) }, lanes = [{ attacker: 'titan', at: 'p1', blockers: [], dies: false, kills: [], through: 6 }];
    const attack = (life: number, ask: MagicBoard['ask']) => board({ stack: [], ask, you: side('p1', { life, creatures: ['seer'] }), foe: side('p2', { creatures: ['titan'] }), cards, combat: { by: 'foe', stage: 'attacked', lanes, result: { you: 13, foe: 20, dies: [] }, could: [] } });
    const text = () => document.querySelector(game === 'mtg' ? '.ty-life[data-who=you] .ty-num' : '.mx-player[data-who=you] .mx-life')!.textContent;
    await sit(game, attack(20, null), [], 'foe');
    expect(text()).toBe('2013');
    now = { ...page(game, attack(19, { kind: 'block', prompt: '', source: null, options: [], picked: [] }), [{ ...PASS, id: 'block', kind: 'block', label: 'No blocks' }]), last: 1 };
    now.steps = [{ ...now.steps[0], n: 1, by: 'foe', kind: 'resolve', label: "Hired Claw's ability: 1 damage to you" }];
    await waitFor(() => expect(text()).toBe('1913'), { timeout: 4000 });
    await new Promise((done) => { setTimeout(done, 1500); });
    expect(text()).toBe('1913');
  });
});

// The critic, 24 December 2026: over the die stood "-1", which read "d1", where a blow that wins shows a skull.
it('a spell that takes the last of a life shows the skull beside the die, and no number under nothing', async () => {
  const cards = { ...board().cards, zap: card('Electrolyze', { types: ['Instant'], line: 'Instant', power: undefined, toughness: undefined, base: undefined }) }, you = side('p1', { creatures: ['seer'], hand: ['zap'], hand_size: 1 });
  ahead = board({ stack: [], you: { ...you, hand: [], hand_size: 0, graveyard: ['zap'] }, foe: side('p2', { life: -1 }), cards });
  await sit('draft', board({ stack: [], ask: { kind: 'main', prompt: '', source: null, options: [], picked: [] }, you, foe: side('p2', { life: 1 }), cards }), [PASS, { ...PASS, id: 'zap', label: 'Cast Electrolyze on them', kind: 'cast', source: 'zap', targets: ['p2'] }]);
  const held = document.querySelector<HTMLElement>('.t-hand-card[data-thing=zap]')!;
  held.focus();
  fireEvent.keyDown(held, { key: 'Enter' });
  await waitFor(() => expect(document.querySelector('.mx-player[data-who=foe][data-can]')).not.toBeNull());
  document.querySelector<HTMLElement>('.mx-player[data-who=foe]')!.focus();
  const life = () => document.querySelector('.mx-player[data-who=foe] .mx-life')!;
  await waitFor(() => expect(life().querySelector('em[data-dead] svg')).not.toBeNull(), { timeout: 8000 });
  expect(life().textContent).toBe('1');
});

it('who falls beside the fight, of what it sets off, is seen in the row', async () => {
  const lanes = [{ attacker: 'titan', at: 'p1', blockers: [], dies: false, kills: [], through: 6 }], cards = { ...board().cards, titan: card('Grave Titan', { power: 6, toughness: 6 }), hawk: card('Hawk', { power: 1, toughness: 1 }) };
  await sit('draft', board({ stack: [], ask: { kind: 'block', prompt: '', source: null, options: [], picked: [] }, you: side('p1', { creatures: ['seer', 'hawk'] }), foe: side('p2', { creatures: ['titan'] }), cards,
    combat: { by: 'foe', stage: 'attacked', lanes, result: { you: 14, foe: 20, dies: ['seer'], maybe: ['hawk'] }, could: [] } }), [PASS]);
  expect(document.querySelector('.mx-row [data-thing=seer][data-doom]')).not.toBeNull();
  expect(document.querySelector('.mx-row [data-thing=hawk] .mx-skull')).not.toBeNull();
});

// The critic, 2026-12-24: Blood Artist lay beside the attacker, as large as it, without arrow or number. It was attacking, with 0.
it('who attacks with 0 power has its arrow too', async () => {
  const lanes = [{ attacker: 'artist', at: 'p1', blockers: [], dies: false, kills: [], through: 0 }], cards = { ...board().cards, artist: card('Blood Artist', { power: 0 }) };
  await sit('draft', board({ stack: [], ask: null, foe: side('p2', { creatures: ['artist'] }), cards, combat: { by: 'foe', stage: 'attacked', lanes, result: { you: 20, foe: 20, dies: [] }, could: [] } }), [PASS]);
  expect(document.querySelector<HTMLElement>('.mx-lane .mx-through')?.dataset.say).toBe('It attacks, and does no damage to you.');
});

// The critic, 2026-12-24: a Copter played and crewed in one turn stood there bright, would not attack, and nothing said why.
it('what came this turn wears the snail, a Vehicle too, and only yours in your own turn', async () => {
  const cards = { ...board().cards, hawk: card('Hawk', { power: 1, toughness: 1, sick: true }), copter: { ...card('Copter', { power: 3, toughness: 3, sick: true }), types: ['Artifact'] }, titan: card('Grave Titan', { power: 6, toughness: 6, sick: true }) };
  const laid = board({ active: 'you', stack: [], ask: null, you: side('p1', { creatures: ['seer', 'hawk'], others: ['copter'] }), foe: side('p2', { creatures: ['titan'] }), cards });
  const slow = () => [...document.querySelectorAll('[data-thing]:has(.mx-snail)')].map((e) => (e as HTMLElement).dataset.thing).sort();
  await sit('draft', laid, [PASS]);
  expect(slow()).toEqual(['copter', 'hawk']);
  expect(document.querySelector('.mx-snail')?.getAttribute('data-say')).toBe('It cannot attack yet.');
  cleanup();
  await sit('draft', { ...laid, active: 'foe' }, [PASS]);
  expect(slow()).toEqual([]);
});

// The critic, 2026-12-23: a card cracked 650 ms before the blow that broke it, in a block that was theirs to choose.
describe.each(['draft', 'mtg'])('%s, when they block', (game) => {
  const lanes = [{ attacker: 'seer', at: 'p2', blockers: ['titan'], dies: true, kills: [], through: 0 }], cards = { ...board().cards, titan: card('Grave Titan', { power: 6, toughness: 6 }) };
  const blocked = board({ active: 'you', stack: [], ask: null, foe: side('p2', { creatures: ['titan'] }), cards, combat: { by: 'you', stage: 'blocked', lanes, result: { you: 20, foe: 20, dies: ['seer'] }, could: [] } });
  const doomed = () => document.querySelector(game === 'mtg' ? '.ty-plate[data-of=seer][data-doom]' : '[data-thing=seer][data-doom]') !== null;

  it('who falls is not told before the blow while nobody asks you, and is told as soon as you are asked, until the end', async () => {
    await sit(game, blocked, [], 'foe');
    expect(doomed()).toBe(false);
    now = { ...page(game, { ...blocked, ask: { kind: 'respond', prompt: '', source: null, options: [], picked: [] } }, [PASS]), last: 1 };
    now.steps = [{ ...now.steps[0], n: 1, by: 'foe', kind: 'still' }];
    await waitFor(() => expect(doomed()).toBe(true), { timeout: 4000 });
    now = { ...page(game, blocked, []), turn: 'foe', last: 2 };
    now.steps = [{ ...now.steps[0], n: 2, by: 'you', kind: 'pass' }];
    await new Promise((done) => { setTimeout(done, 300); });
    expect(doomed()).toBe(true);
  });
});

// The critic, 2026-12-23: the shot flew to the tree, for the land that had got up to fight was a blossom again before it left.
describe('Magic', () => {
  it('a land that fights and is shot is struck where it stood, and only then lies in its tree again', async () => {
    const at = (left: number, width: number) => ({ left, top: 100, width, height: 150, right: left + width, bottom: 250, x: left, y: 100, toJSON() {} }) as DOMRect;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) { return this.matches('.ty-fig') ? at(300, 120) : at(900, 20); });
    const wood = card('Forest', { types: ['Creature', 'Land'], line: 'Land Creature' }), shock: Item = { ...shot, card: null, name: 'Shock', by: 'you', kind: 'spell', text: 'Shock deals 2 damage to any target.', targets: ['wood'] };
    const before = board({ active: 'you', ask: null, stack: [shock], foe: side('p2', { creatures: ['wood'] }), cards: { ...board().cards, wood } });
    await sit('mtg', before, [], 'foe');
    expect(document.querySelector('.ty-fig[aria-label^=Forest]')).not.toBeNull();
    now = { ...now, last: 1, steps: [{ n: 1, by: 'you', kind: 'resolve', label: 'Shock', source: null, targets: ['wood'], placement: null, undoes: null, beats: [], board: board({ active: 'you', ask: null, stack: [], foe: side('p2', { lands: ['wood'] }), cards: { ...before.cards, wood: { ...wood, types: ['Land'], line: 'Basic Land', power: undefined, toughness: undefined, base: undefined } } }) }] };
    await waitFor(() => expect(document.querySelector('.ty-land[aria-label^=Forest]')).not.toBeNull(), { timeout: 4000 });
    const body = document.querySelector<HTMLElement>('.t-moving > .ty-fig[data-gone=dies]');
    expect(body?.style.left).toBe('300px');
    await waitFor(() => expect(body).toHaveAttribute('data-unravels'), { timeout: 2000 }); // like everybody's
    await waitFor(() => expect(body!.isConnected).toBe(false), { timeout: 4000 });
  });
});

// The critic, 2026-12-24: after "0: Add {C}{C}{C}" three colourless lay ready, and no place on the page said so.
it.each(['draft', 'mtg'])('%s: mana made and not spent lies there as its signs, and what is held shows how much of it goes', async (game) => {
  const pool = (more?: Side['pool']) => board({ stack: [], active: 'you', you: side('p1', { creatures: ['seer'], hand: ['titan'], hand_size: 1, pool: more }), cards: { ...board().cards, titan: card('Grave Titan', { power: 6, toughness: 6 }) } });
  ahead = pool({ C: 1 });
  await sit(game, pool({ G: 1, C: 2 }), [{ ...PASS, id: 'cast', label: 'Cast Grave Titan', kind: 'cast', source: 'titan' }]);
  const lies = () => [...document.querySelectorAll('.mx-loose > span')].map((e) => e.querySelector('i')!.dataset.of + (e.getAttribute('data-how') ?? ''));
  await waitFor(() => expect(lies()).toEqual(['G', 'C', 'C']), { timeout: 8000 });
  expect(document.querySelector('.mx-loose')).toHaveAttribute('data-say', expect.stringContaining('not spent'));
  const held = document.querySelector<HTMLElement>('.t-hand-card[data-thing=titan]')!;
  held.focus();
  fireEvent.keyDown(held, { key: 'Enter' });
  await waitFor(() => expect(lies()).toEqual(['Gspends', 'C', 'Cspends']), { timeout: 8000 });
});

it('much mana is told by its number, one sign of each kind', () => {
  expect(looseOf({ G: 9, U: 1 })).toEqual([{ of: 'U', n: 1 }, { of: 'G', n: 9 }]);
  expect(looseOf({})).toEqual([]);
});

// The critic, 2026-12-24: a skull and a slash for Seam Rip, and then the creature that had died came back.
it.each([['draft', '.mx-unit'], ['mtg', '.ty-fig']])('%s: who is exiled is neither struck nor torn: it goes in one piece to the card that holds it', async (game, css) => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) { return { left: 300, top: 100, width: 120, height: 150, right: 420, bottom: 250, x: 300, y: 100, toJSON() {} } as DOMRect; });
  const rip: Item = { ...shot, by: 'you', kind: 'trigger', name: 'Seam Rip', text: 'exile target nonland permanent an opponent controls' }, gun = card('Seam Rip', { types: ['Enchantment'], line: 'Enchantment', power: undefined, toughness: undefined, base: undefined });
  const stood = { active: 'you' as const, ask: null, you: side('p1', { others: ['gun'] }) };
  await sit(game, board({ ...stood, stack: [rip], foe: side('p2', { creatures: ['seer'] }), cards: { ...board().cards, gun } }), [], 'foe');
  now = { ...now, last: 1, steps: [{ n: 1, by: 'you', kind: 'resolve', label: 'Seam Rip’s ability', source: 'gun', targets: ['seer'], placement: null, undoes: null, beats: [], board: board({ ...stood, stack: [], foe: side('p2', { exile: ['seer'] }), cards: { gun, seer: card('Faerie Seer', { held_by: 'Seam Rip' }) } }) }] } as Page;
  await waitFor(() => expect(document.querySelector(`.t-moving > ${css}[data-gone=dies]`)).toHaveAttribute('data-flung'), { timeout: 5000 });
  expect(document.querySelector('.ty-blow, .mx-half, [data-torn], [data-unravels=on]')).toBeNull();
});

// The critic, 2026-12-24: after a lost match "Look back" showed the table without its owner's lands.
it.each(['draft', 'mtg'])('%s: who looks back at a lost match sees the table as it stood', async (game) => {
  const fallen = () => document.querySelector(game === 'mtg' ? '.ty-bare, .ty-fig[data-doom]' : '.mx[data-lost]') !== null;
  await sit(game, board({ stack: [], ask: null }), [], null, true, { won: false, cause: 'life', turns: 6 });
  await waitFor(() => expect(fallen()).toBe(true), { timeout: 8000 });
  const back = await screen.findByRole('button', { name: 'Look back' }, { timeout: 8000 });
  await new Promise((done) => { setTimeout(done, 650); }); // a press in the end's first moment was still meant for the board
  fireEvent.click(back);
  await waitFor(() => expect(fallen()).toBe(false), { timeout: 4000 });
  fireEvent.click(screen.getByRole('button', { name: 'The end' }));
  await waitFor(() => expect(fallen()).toBe(true), { timeout: 4000 });
}, 30_000);

// The critic, 2026-12-23: "3/-1" at the end of a fight.
it('Magic: whom more than enough damage has hit has 0 left, and not less', async () => {
  await sit('mtg', board({ stack: [], cards: { ...board().cards, seer: card('Faerie Seer', { power: 3, toughness: 2, base: [3, 2], damage: 3 }) } }));
  expect(document.querySelector('.ty-plate[data-of=seer] .ty-pt')!.textContent).toBe('3/0');
});

// The critic, 24 December 2026: "A dying creature gets tougher for 0.7 s: 1/2, then 1/4, then 1/0."
it.each([
  ['creature', card('Faerie Seer', { power: 1, toughness: 2 }), card('Faerie Seer', { power: 1, toughness: 2, damage: 4 }), '.ty-pt > b:last-of-type', '2'],
  ['planeswalker', card('Faerie Seer', { types: ['Planeswalker'], loyalty: 3 } as Partial<Card>), card('Faerie Seer', { types: ['Planeswalker'], loyalty: 0 } as Partial<Card>), '.ty-loyalty', '3'],
])('Magic: whom more than enough damage is on its way to has no more than it had: a %s', async (kind, seer, hit, css, stood) => {
  const shows = (life: Card) => board({ active: 'you', ask: null, stack: [], you: side('p1', kind === 'creature' ? { creatures: ['seer'] } : { others: ['seer'] }), cards: { ...board().cards, seer: life } });
  await sit('mtg', shows(seer), [], 'foe');
  const seen = new Set<string>(), look = setInterval(() => { const said = document.querySelector(`.ty-plate[data-of=seer] ${css}`)?.textContent; if (said) seen.add(said); }, 10);
  now = { ...now, last: 1, steps: [{ n: 1, by: 'foe', kind: 'resolve', label: 'Shock', source: 'gun', targets: ['seer'], placement: null, undoes: null, beats: [{ kind: 'blow', what: 'gun', to: ['seer'], at: null, by: 'foe', amount: 4, note: null, blows: [['gun', 'seer', 4]], falls: [] }], board: shows(hit) }] };
  await waitFor(() => expect([...seen]).toContain('0'), { timeout: 6000 });
  clearInterval(look);
  expect([...seen]).toEqual([stood, '0']);
});

describe('the draft', () => {
  const seer = () => document.querySelector<HTMLElement>('[data-thing=seer]')!;

  it('who dies in a fight falls in its lane under the blow, and never stands whole again', async () => {
    const lanes = [{ attacker: 'titan', at: 'p1', blockers: ['seer'], dies: false, kills: ['seer'], through: 0 }], cards = { ...board().cards, titan: card('Grave Titan', { power: 6, toughness: 6 }) };
    const before = board({ stack: [], ask: null, foe: side('p2', { creatures: ['titan'] }), cards, combat: { by: 'foe', stage: 'blocked', lanes, result: null, could: [] } });
    await sit('draft', before, [], 'foe');
    const seen: string[] = [], look = setInterval(() => {
      const it = document.querySelector<HTMLElement>('.t-board [data-thing=seer]'), is = !it ? 'gone' : `${it.dataset.down === undefined ? 'whole' : 'down'} in its ${it.closest('.mx-lane') ? 'lane' : 'row'}`;
      if (seen[seen.length - 1] !== is) seen.push(is);
    }, 10);
    now = { ...now, last: 1, steps: [{ n: 1, by: 'foe', kind: 'damage', label: 'Combat damage', source: null, targets: [], placement: null, undoes: null, beats: [{ kind: 'blow', what: 'titan', to: ['seer'], at: null, by: 'foe', amount: 6, note: null, blows: [['titan', 'seer', 6], ['seer', 'titan', 1]], falls: ['seer'] }], board: board({ stack: [], ask: null, foe: before.foe, cards, you: side('p1', { graveyard: ['seer'] }) }) }] };
    await waitFor(() => expect(seen).toContain('gone'), { timeout: 6000 });
    clearInterval(look);
    expect(seen).toEqual(['whole in its lane', 'down in its lane', 'gone']);
  });

  // The critic, 2026-12-23: with Ephemerate the creature only slid to the end of its row.
  it('who leaves and comes back at once comes down on the table again, once', async () => {
    const down: string[] = [], lands = (e: HTMLElementEventMap['t-lands']) => void down.push(e.detail.id);
    document.body.addEventListener('t-lands', lands);
    const flash: Item = { id: 'eph', card: 'eph', name: 'Ephemerate', by: 'you', kind: 'spell', text: '', targets: ['seer'], x: null };
    const cards = { ...board().cards, eph: card('Ephemerate', { types: ['Instant'], line: 'Instant', text: 'Exile target creature you control, then return it to the battlefield under its owner\'s control.', power: undefined, toughness: undefined, base: undefined }) };
    await sit('draft', board({ active: 'you', ask: null, stack: [flash], cards }), [], 'foe');
    now = { ...now, last: 1, steps: [{ n: 1, by: 'you', kind: 'resolve', label: 'Ephemerate happens', source: 'eph', targets: [], placement: null, undoes: null, beats: [{ kind: 'falls', source: 'eph', targets: ['seer'] }], board: board({ active: 'you', ask: null, stack: [], cards }) }] };
    await waitFor(() => expect(down).toEqual(['seer']), { timeout: 6000 });
    await new Promise((done) => { setTimeout(done, 500); });
    expect(down).toEqual(['seer']);
    document.body.removeEventListener('t-lands', lands);
  });

  it('shows at your creature what their ability will do to it, for as long as you are asked', async () => {
    ahead = board({ stack: [], you: side('p1', { graveyard: ['seer'] }) });
    await sit('draft');
    await waitFor(() => expect(seer().dataset.fate).toBe('dies'));
  });

  // The critic, 2026-12-24: "It dies of this", with the crack, for a creature that is only exiled.
  it('who is exiled is not torn, and it is said for how long', async () => {
    ahead = board({ stack: [], you: side('p1', { exile: ['seer'] }), cards: { ...board().cards, seer: card('Faerie Seer', { held_by: 'Banisher Priest' }) } });
    await sit('draft');
    await waitFor(() => expect(seer().querySelector('.mx-gone')?.getAttribute('data-say')).toBe('It is gone for as long as Banisher Priest is here.'));
    expect(seer().querySelector('.mx-rip')).toBeNull();
  });

  it('shows whose ability it is once: at its card while it is only watched, and beside it to be aimed at while you may answer', async () => {
    await sit('draft', board(), [], 'foe');
    await waitFor(() => expect(document.querySelector('.t-line[data-quiet]')).not.toBeNull());
    // Whose card it is is known once that card stands on the table, one drawing after the first.
    await waitFor(() => expect(document.querySelector('.mx-item')).toBeNull());
    expect(document.querySelectorAll('[data-thing=gun]')).toHaveLength(1);
    expect(document.querySelector('.mx-says')).toHaveTextContent('1 damage');
    expect(document.querySelector('.mx-says')!.parentElement).toHaveClass('t-table'); // over all that moves on the board, and not in it, where the row that closed up went over it
    now = page('draft', board(), [PASS]);
    await waitFor(() => expect(document.querySelectorAll('.mx-item[data-thing=s1]')).toHaveLength(1), { timeout: 4000 });
  });

  it('marks the first of "up to two" and shows what it will get while the second is asked for', async () => {
    const pick = (id: string, targets: string[]): Move => ({ ...PASS, id, kind: 'choose', label: targets.length ? id : 'No more', targets });
    const ask = { kind: 'target', prompt: '+1/+1 counter on up to two creatures', source: null, options: [], picked: ['seer'], least: 0, most: 2 };
    ahead = board({ stack: [], cards: { ...board().cards, seer: card('Faerie Seer', { power: 2, toughness: 2 }) } });
    await sit('draft', board({ active: 'you', stack: [], ask }), [pick('gun', ['gun']), pick('none', [])]);
    expect(seer().querySelector('.t-chosen')).not.toBeNull();
    expect(screen.getByLabelText('1 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'No more' })).toBeInTheDocument();
    await waitFor(() => expect([...seer().querySelectorAll('.t-then')].map((e) => e.textContent)).toEqual(['2', '2']));
  });

  // The critic, 24 December 2026: "28, then 29" for the 1 their Soul Warden gives, and not a word of the ninja's blow; and in the fight he wore the snail.
  // The critic, 2026-12-24: over whom Control Magic would take stood the arrow of one that goes back to the hand.
  it('who changes sides has an arrow to the side where it will stand, and not the one back to the hand', async () => {
    const takes = card('Control Magic', { types: ['Enchantment'], line: 'Enchantment — Aura', power: undefined, toughness: undefined, base: undefined }), cards = { ...board().cards, takes };
    const you = side('p1', { hand: ['takes'], hand_size: 1 });
    ahead = board({ stack: [], you: { ...you, hand: [], hand_size: 0, creatures: ['seer'], others: ['takes'] }, foe: side('p2'), cards: { ...cards, takes: { ...takes, on: 'seer' } } });
    await sit('draft', board({ stack: [], active: 'you', you, foe: side('p2', { creatures: ['seer'] }), cards }), [{ ...PASS, id: 'cast', label: 'Cast Control Magic', kind: 'cast', source: 'takes', targets: ['seer'] }]);
    const held = document.querySelector<HTMLElement>('.t-hand-card[data-thing=takes]')!;
    held.focus();
    fireEvent.keyDown(held, { key: 'Enter' });
    await waitFor(() => expect(document.querySelector('[data-thing=seer][data-can]')).not.toBeNull());
    document.querySelector<HTMLElement>('[data-thing=seer]')!.focus();
    await waitFor(() => expect(document.querySelector('[data-thing=seer]:not([data-ghost]) .mx-crosses')?.getAttribute('data-to')).toBe('you'), { timeout: 8000 });
  });

  it('a ninja looked at in a fight shows the end of that fight with him in it: his number, and the life that is left', async () => {
    const lane = (attacker: string, through: number) => ({ attacker, at: 'p2', blockers: [], dies: false, kills: [], through });
    const fights = (l: Lane, foe: number) => ({ by: 'you' as const, stage: 'blocked' as const, lanes: [l], result: { you: 20, foe, dies: [] }, could: [] });
    const cards = { ...board().cards, ninja: card('Ninja of the Deep Hours', { power: 2, toughness: 2, sick: true, tapped: true }) };
    const laid = board({ active: 'you', step: 'blockers', stack: [], you: side('p1', { creatures: ['seer'], hand: ['ninja'], hand_size: 1 }), foe: side('p2', { life: 28 }), cards, combat: fights(lane('seer', 1), 27) });
    ahead = { ...laid, you: side('p1', { creatures: ['ninja'], hand: ['seer'], hand_size: 1 }), foe: side('p2', { life: 29 }), combat: fights(lane('ninja', 2), 27) };
    await sit('draft', laid, [PASS]);
    const button = document.querySelector('.t-end')!;
    fireEvent.pointerMove(button, { pointerType: 'mouse', clientX: 40, clientY: 40 });
    await waitFor(() => expect(document.querySelector('.mx-lane .mx-through b')).toHaveTextContent('2'));
    expect(document.querySelector('.mx-instead [data-thing=ninja]')).not.toBeNull();
    expect(document.querySelector('.mx-instead .mx-snail')).toBeNull();
    const life = document.querySelector('.mx-player[data-who=foe] .mx-life')!;
    expect(life.querySelector('em')).toHaveTextContent('27');
    expect(life.querySelector('.t-then')).toBeNull();
  });

  // The critic, 24 December 2026: six times "Draw a card? Yes, No" in a box, six times Yes, and Undo stood where the big button had been.
  it('what is only given stands on the big button, with a small "No"; what has to be paid for is asked in words', async () => {
    const answers = (yes: string): Move[] => [{ ...PASS, id: '["pick",true]', kind: 'choose', label: `Ninja of the Deep Hours: ${yes}` }, { ...PASS, id: '["pick",false]', kind: 'choose', label: "Ninja of the Deep Hours: don't" }];
    const asks = (prompt: string) => board({ active: 'you', stack: [], ask: { kind: 'choice', prompt, source: 'seer', options: [], picked: [], least: 1, most: 1 } });
    await sit('draft', asks('Draw a card?'), answers('draw a card'));
    expect(document.querySelector('.t-end')).toHaveTextContent('Draw');
    expect(document.querySelector('.t-end')?.getAttribute('data-say')).toBe('Ninja of the Deep Hours: draw a card.');
    expect(screen.getByRole('button', { name: 'No' })).toHaveClass('mx-small');
    expect(document.querySelector('.mx-asked')).toBeNull();
    cleanup();
    await sit('draft', asks('Pay 3?'), answers('pay 3'));
    expect(document.querySelector('.mx-asked')).toHaveTextContent('Pay 3?');
    expect(document.querySelector('.t-end')).toBeNull();
  });

  // The critic, 24 December 2026: "One target only. I clicked it, thought it done and drew my attacker: nothing moved", and "a click on a creature after Crew asks for the creature again".
  it.each([
    ['one target', 'mouse', { prompt: 'Exile another creature' }, false, true],
    ['who crews, for a finger too', 'touch', { prompt: 'Crew: tap a creature' }, false, true],
    ['not for a finger, which has not yet seen what it does', 'touch', { prompt: 'Exile another creature' }, false, false],
    ['not where a card is turned up, which Undo does not take back', 'mouse', { prompt: 'Sacrifice' }, true, false],
    ['not where two are asked for', 'mouse', { prompt: 'Exile two creatures', most: 2 }, false, false],
  ])('a click is the whole answer: %s', async (_, pointerType, asked, chance, done) => {
    const sent: string[] = [], had = fetch;
    vi.stubGlobal('fetch', async (url: RequestInfo | URL, init?: RequestInit) => {
      if (/\/move$/.test(String(url))) sent.push(JSON.parse(String(init!.body)).move);
      return had(url, init);
    });
    const ask = { kind: 'choice', source: null, options: [], picked: [], least: 0, most: 1, ...asked };
    await sit('draft', board({ active: 'you', stack: [], ask }), ['seer', 'gun'].map((t): Move => ({ ...PASS, id: `pick ${t}`, kind: 'choose', label: t, targets: [t], chance })));
    await waitFor(() => expect(seer().dataset.can).toBe('spot'));
    document.elementFromPoint = () => seer();
    const at = { bubbles: true, cancelable: true, clientX: 20, clientY: 20, button: 0, pointerType, pointerId: 1 };
    fireEvent(seer(), new PointerEvent('pointerdown', at));
    fireEvent(window, new PointerEvent('pointerup', at));
    if (done) await waitFor(() => expect(sent).toEqual(['pick seer']));
    else expect(await screen.findByRole('button', { name: 'This one' })).toBeInTheDocument();
    expect(sent).toHaveLength(done ? 1 : 0);
  });

  it('a Vehicle that is crewed stands there once: what was foreseen of it goes when it comes', async () => {
    const crew = { ...PASS, id: 'crew', kind: 'act', label: 'Copter: Crew', source: 'gun', placement: 'use:0' }, sent: string[] = [], had = fetch;
    const copter = (types: string[]) => ({ ...board().cards, gun: card('Copter', { types, power: 3, toughness: 3 }) }), laid = board({ active: 'you', stack: [], ask: null, you: side('p1', { creatures: ['seer'], others: ['gun'] }), foe: side('p2'), cards: copter(['Artifact']) });
    ahead = { ...laid, you: side('p1', { creatures: ['seer', 'gun'] }), cards: copter(['Artifact', 'Creature']) };
    vi.stubGlobal('fetch', async (url: RequestInfo | URL, init?: RequestInit) => {
      if (/\/move$/.test(String(url))) {
        sent.push(JSON.parse(String(init!.body)).move);
        now = { ...page('draft', ahead, []), turn: 'foe', last: 1 };
        now.steps = [{ ...now.steps[0], n: 1, by: 'you', kind: 'act', source: 'gun', label: 'Copter: Crew' }];
      }
      return had(url, init);
    });
    await sit('draft', laid, [crew]);
    const stands = () => [...document.querySelectorAll<HTMLElement>('.mx-row [data-thing=gun]')].map((e) => 'ghost' in e.dataset).sort(), enter = () => fireEvent.keyDown(document.activeElement!, { key: 'Enter' });
    document.querySelector<HTMLElement>('[data-thing=gun]')!.focus();
    enter();
    await waitFor(() => expect(stands()).toEqual([false, true]), { timeout: 4000 });
    enter();
    await waitFor(() => expect(sent).toEqual(['crew']), { timeout: 4000 });
    await waitFor(() => expect(document.querySelector('.mx-row [data-thing=gun][data-kind=creature], .mx-row .mx-unit[data-thing=gun]:not([data-ghost])')).not.toBeNull(), { timeout: 4000 });
    expect(stands()).toEqual([false]);
  });

  it('tells a newcomer on the cloth what the pages say, asks for the first hand at its side, and does not tell it twice', async () => {
    const first = board({ active: 'you', step: 'mulligan', stack: [], ask: { kind: 'mulligan', prompt: 'You begin, and draw no card on that turn.', source: null, options: [], picked: [] } });
    const keep: Move = { ...PASS, id: 'keep', kind: 'keep', label: 'Keep this hand' }, fresh: Move = { ...PASS, id: 'mulligan', kind: 'mulligan', label: 'Draw a new hand' };
    await sit('draft', first, [keep, fresh], 'you', false);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('You begin, and draw no card on that turn.')).toBeInTheDocument();
    expect(screen.getByText(/^Drag your creatures/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keep this hand' })).toHaveClass('t-end');
    expect(screen.getByRole('button', { name: /^New hand/ }).closest('.mx-buttons')).not.toBeNull();
    expect(introSeen('draft')).toBe(false);
    now = { ...now, last: 1, steps: [{ ...now.steps[0], n: 1, by: 'you', kind: 'keep', label: 'Keep this hand', board: board({ active: 'you', stack: [], ask: null }) }], moves: [PASS] };
    fireEvent.click(screen.getByRole('button', { name: 'Keep this hand' }));
    await waitFor(() => expect(introSeen('draft')).toBe(true), { timeout: 4000 });
    expect(screen.queryByText(/^Drag your creatures/)).toBeNull();
  });

  it.each(['you', 'foe'] as const)('lights the lamp of whoever begins while the first hand is asked about: %s', async (active) => {
    await sit('draft', board({ active, step: 'mulligan', stack: [], ask: { kind: 'mulligan', prompt: '', source: null, options: [], picked: [] } }), [{ ...PASS, id: 'keep', kind: 'keep', label: 'Keep this hand' }]);
    expect([...document.querySelectorAll('.dr-lamp[data-lit]')].map((e) => e.closest<HTMLElement>('[data-who]')!.dataset.who)).toEqual([active]);
  });
});

// "To combat" cost somebody the land that was still to be played, in their third turn, and beside it stood a hand without a word (2026-12-24).
describe.each(['draft', 'mtg'])('%s, the buttons for whoever plays it for the tenth time', (game) => {
  const own = board({ active: 'you', stack: [], ask: { kind: 'main', prompt: '', source: null, options: [], picked: [] } });
  const kinds: [string, string][] = [['combat', 'Go to combat without attacking yet'], ['send_all', 'Attack with everything'], ['hold', 'Stop after your own spells too'], ['end', 'End turn']];
  const moves = kinds.map(([kind, label]): Move => ({ ...PASS, id: kind, kind, label }));
  const beside = () => [...document.querySelectorAll('.mx-beside [data-move], .ty-beside [data-move]')].map((e) => (e as HTMLElement).dataset.move);

  it('stand beside the big one from when the menu is told so, and in the next match too', async () => {
    await sit(game, own, moves);
    expect(beside()).toEqual(['send_all']);
    await new Promise((r) => setTimeout(r, 900)); // nor does the page ask for what has no button
    expect(document.querySelector('.t-asked')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    fireEvent.click(within(await screen.findByRole('group', { name: /^More buttons: To combat/ })).getByRole('button', { name: 'On' }));
    expect(beside()).toEqual(['combat', 'send_all', 'hold']);
    cleanup();
    render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
    await waitFor(() => expect(beside()).toEqual(['combat', 'send_all', 'hold']));
  });

  it('stand there while the open hand is up, so that it can be put down', async () => {
    await sit(game, { ...own, stops: { hold: true, you: [], foe: [] } }, moves);
    expect(beside()).toEqual(['combat', 'send_all', 'hold']);
  });
});

describe.each(['draft', 'mtg'])('%s, what you know lies on top of your library', (game) => {
  const known = () => [...document.querySelectorAll('.mx-known[data-who=you] [data-look]')].map((e) => (e as HTMLElement).dataset.look), cards = { ...board().cards, bolt: card('Shock', { types: ['Instant'] }), wood: card('Forest', { types: ['Land'] }) };

  // It stood there while the page asked and never again: whoever had left a card there had to remember it (2026-12-24).
  it('lies on it, the next card in front, and says so by name', async () => {
    await sit(game, board({ you: side('p1', { creatures: ['seer'], top: ['bolt', 'wood'] }), cards }));
    expect(known()).toEqual(['bolt', 'wood']);
    expect(screen.getByLabelText(/^Your library, next Shock, then Forest/)).toBeTruthy();
    expect(document.querySelector('.mx-known[data-who=foe]')).toBeNull();
  });

  it('lies in the middle, and not there too, while you are asked about it', async () => {
    const keep: Move = { ...PASS, id: 'choose:a', kind: 'choose', label: 'Keep it on top', targets: ['bolt'] };
    await sit(game, board({ you: side('p1', { creatures: ['seer'], top: ['bolt'] }), cards, stack: [], ask: { kind: 'choice', prompt: 'Scry', source: null, options: [], picked: [] } }), [keep]);
    expect(known()).toEqual([]);
  });
});

// One card looked at and two were asked about in two layouts, and "None" was as bright as what one came for (2026-12-24).
describe.each(['draft', 'mtg'])('%s, one kind of question has one shape', (game) => {
  const cards = { ...board().cards, bolt: card('Shock', { types: ['Instant'] }), wood: card('Forest', { types: ['Land'] }) }, scry = (id: string, targets: string[], placement = 'top'): Move => ({ ...PASS, id, kind: 'choose', label: id, targets, placement });
  const asks = (top: string[]) => board({ you: side('p1', { creatures: ['seer'], top }), cards, stack: [], ask: { kind: 'choice', prompt: 'Scry', source: null, options: [], picked: [] } });
  const shape = () => [[...document.querySelectorAll('.mx-seen > div')].map((e) => [e.querySelector('.mx-comes-to')!.textContent, ...[...e.querySelectorAll('.t-button')].map((b) => b.textContent)]), [...document.querySelectorAll('.mx-ends > .mx-answers .t-button')].map((b) => b.textContent)];
  it('one card on top of the library, or two: under each what keeps it, under all what sends them away', async () => {
    await sit(game, asks(['bolt']), [scry('keep', ['bolt']), scry('sink', ['bolt'], 'bottom')]);
    expect(shape()).toEqual([[['Next draw', 'Keep it on top']], ['Put it on the bottom']]);
    cleanup();
    await sit(game, asks(['bolt', 'wood']), [scry('a', ['bolt', 'wood']), scry('b', ['wood', 'bolt']), scry('c', ['bolt']), scry('d', ['wood']), scry('none', [], 'bottom')]);
    expect(shape()).toEqual([[['Next draw', 'Draw it first', 'Keep only this'], ['The one after', 'Draw it first', 'Keep only this']], ['Both to the bottom']]);
  });
  it('what declines is pale until something is chosen', async () => {
    const pick: Move = { ...PASS, id: 'pick', kind: 'mark', label: 'Choose Shock', targets: ['bolt'] }, none: Move = { ...PASS, id: 'done', kind: 'done', label: 'Discard nothing' }, hand = { creatures: ['seer'], hand: ['bolt'], hand_size: 1 };
    const b = (picked: string[]) => board({ you: side('p1', hand), cards, stack: [], ask: { kind: 'choice', prompt: 'Discard up to two cards', source: null, options: [], picked, least: 0, most: 2 } });
    await sit(game, b([]), [pick, none]);
    expect(document.querySelector('[data-refuses]')).not.toBeNull();
    cleanup();
    await sit(game, b(['bolt']), [{ ...none, label: 'Done: Shock' }]);
    expect(document.querySelector('[data-refuses]')).toBeNull();
  });
});

describe.each(['draft', 'mtg'])('%s, what lies in exile', (game) => {
  const priest = card('Banisher Priest', { held: ['bear'] }), bear = card('Grizzly Bears', { held_by: 'Banisher Priest' });

  // The card in exile said who held it, and who held it said nothing (2026-12-24).
  it('looks out from under the card that keeps it there, and is read there', async () => {
    await sit(game, board({ you: side('p1', { creatures: ['seer', 'priest'] }), foe: side('p2', { others: ['gun'], exile: ['bear'] }), cards: { ...board().cards, priest, bear } }));
    const held = document.querySelector<HTMLElement>('[data-thing=priest] .mx-under [data-look=bear]')!;
    expect(document.querySelectorAll('.mx-under')).toHaveLength(1);
    fireEvent.click(held);
    await waitFor(() => expect(document.querySelector('.t-read')).toHaveTextContent('Held by Banisher Priest'));
  });

  it('counts what lies there face down, and says that nobody knows it', async () => {
    await sit(game, board({ foe: side('p2', { others: ['gun'], exile: ['bear'], exile_face_down: 14 }), you: side('p1', { creatures: ['seer'], exile_face_down: 1 }), cards: { ...board().cards, bear } }));
    expect(screen.getByLabelText('Their exiled cards: 15')).toBeTruthy();
    expect(screen.getByLabelText('Your exiled cards: 1').dataset.say).toContain('One lies face down');
  });
});
