/** What the page of Nine Fires promises. Above each test: what a player met, and when. */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import recorded from '../../recorded/hearthstone.json';
import type { Move, Page } from '../../types';
import { maybe } from './Hearth';
import game from './index';
import { beds, layout } from './layout';
import { Pane } from './Pane';
import { dealt, type Hearthstone, type Side } from './types';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };

beforeAll(async () => { await loadGame('hearthstone'); }, 30_000);

let made: string[], looked: string[], now: number;
beforeEach(() => {
  [made, looked, now] = [[], [], 1000];
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  markIntro('hearthstone');
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const move = (id: string, kind: string, more: object = {}) => ({ id, kind, label: id, source: null, targets: [], modes: [], placement: null, x: null, why_not: null, ...more });
const first = recorded[0].board as unknown as Hearthstone;

/** The page of a match that stands there: your turn, three crystals, nothing in the hand; and your hero power on it. */
async function sit(moves: object[], over: Page['over'] = null) {
  const board = { ...first, turn: 3, active: 'you', phase: 'main', you: { ...first.you, mana: 3, hand: [], minions: [], threat: 13 }, foe: { ...first.foe, threat: 13 } };
  const step = { n: 0, by: null, kind: 'deal', label: 'The cards are dealt', source: null, targets: [], placement: null, board, beats: [], undoes: null };
  const page = {
    id: 'm1', game: 'hearthstone', level: 'hard', decks: { you: { id: 'Paladin', name: 'Paladin' }, foe: { id: 'Warrior', name: 'Warrior' } }, last: 0, steps: [step],
    turn: over ? null : 'you', ask: 'main', moves: over ? [] : [...moves, move('end', 'end')], undo: { can: false, why: '' }, over, watch: false, moving: over ? null : 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/move')) made.push(JSON.parse(init!.body as string).move);
    if (url.endsWith('/preview')) looked.push(JSON.parse(init!.body as string).move);
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board } : page));
  });
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelector(over ? '.hs-hero' : '.hs-power[data-can=use]')).toBeTruthy());
  return document.querySelector<HTMLElement>('.hs-power[data-can=use]')!;
}
const POWER = move('power:3', 'power', { source: '3' });
const button = () => document.querySelector<HTMLButtonElement>('.hs-use');
/** Pressed and let go, `after` so many ms. */
function press(on: Element, after: number, pointerType = 'mouse') {
  now += after;
  document.elementFromPoint = () => on;
  for (const type of ['pointerdown', 'pointerup'])
    fireEvent(on, Object.defineProperties(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 100, clientY: 500, button: 0 }), { pointerType: { value: pointerType }, pointerId: { value: 1 }, isPrimary: { value: true }, timeStamp: { value: now } }));
  fireEvent.click(on);
}

// One click opened a small box with the power's own name, a second one put it down again (2026-12-24).
it('one click of a mouse uses the power, which was shown before, and the second of two quick ones asks for nothing', async () => {
  const power = await sit([POWER]);
  fireEvent(power, Object.defineProperties(new MouseEvent('pointerover', { bubbles: true }), { pointerType: { value: 'mouse' } }));
  await waitFor(() => expect(looked).toEqual(['power:3']));
  expect(made).toEqual([]);
  press(power, 0);
  await waitFor(() => expect(made).toEqual(['power:3']));
  press(power, 120);
  expect(document.querySelector('.t-note')).toBeNull();
  expect(made).toEqual(['power:3']);
});

// A click never spends what cannot be taken back, and a finger has not seen yet what it does (2026-12-24).
it.each([['mouse', { ...POWER, chance: true }], ['touch', POWER]] as const)('where it turns a card up, and for a finger, one press chooses the power and another uses it, there or on the button (%s)', async (by, one) => {
  const power = await sit([one]);
  press(power, 0, by);
  expect(button()).toBeTruthy();
  press(power, 120, by); // of a double click
  expect(made).toEqual([]);
  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(button()).toBeNull();
  press(power, 500, by);
  press(by === 'mouse' ? button()! : power, 500, by);
  await waitFor(() => expect(made).toEqual(['power:3']));
  if (by === 'mouse') fireEvent.click(button() ?? document.querySelector('.t-controls .t-end')!); // nor does the second quick one end the turn
  expect(made).toEqual(['power:3']);
});

// The Grandmaster's two cards wanted four clicks (2026-12-24).
it('one click answers a question only where Undo takes it back', () => {
  const answers = (more: object, touch = false) => game.atOnce!(move('m', 'pick', { chance: false, ...more }) as unknown as Move, first, touch);
  expect([answers({ placement: 'hand' }), answers({ placement: 'hand', chance: true }), answers({ placement: 'hand' }, true)]).toEqual([true, false, false]);
  expect([answers({ kind: 'play', modes: [1] }), answers({ kind: 'play', modes: [1], chance: true }, true)]).toEqual([true, false]);
});

// Given up in the middle of a turn, the last page said what the next turn could take (2026-12-24).
it('what the next turn could take stands at both heroes, and at none once the match is over', async () => {
  await sit([POWER]);
  await waitFor(() => expect(document.querySelectorAll('.hs-threat')).toHaveLength(2));
  document.body.innerHTML = '';
  await sit([], { won: false, cause: 'conceded', turns: 0, broke: false });
  await screen.findByRole('dialog', { name: 'The match is over' });
  expect(document.querySelectorAll('.hs-threat')).toHaveLength(0);
});

// A card was blank until its glass was cut, and for ever in a browser that cannot cut it (2026-12-22).
it('a card without glass shows its painting', () => {
  const { container } = render(<Pane art="/api/pic/card/beyond/kamigawa/jugan_the_rising_star.png" shape="pane" />);
  expect(container.querySelector('.hs-glass img')?.getAttribute('src')).toContain('jugan_the_rising_star.png');
});

// "It may be" named traps that would have sprung long ago (2026-12-23), and spoke to their owner.
it('what a trap of theirs may be names none that would have sprung, and speaks to you', () => {
  const trap = (name: string, may: string[]) => ({ name, text: `${name} to them`, across: `${name} to you`, left: 1, may });
  const said = maybe({ traps_unseen: [trap('Jaws', ['7']), trap('Snare', ['8'])] } as unknown as Side, '7');
  expect(said).toContain('Jaws to you');
  expect(said).not.toMatch(/Snare|to them/);
});

// Their Old Fox said "Your other Beasts have +1 Attack" and meant theirs (2026-12-23).
it('a card of theirs, and what burns over there, speaks to you', () => {
  const card = { name: 'x', kind: 'spell', class: 'Mage', text: 'to them', ember: 'burnt to them', across: 'to you', ember_across: 'burnt to you' };
  const told = game.about!(card as never, '2', { you: { hearth: [] }, foe: { hearth: ['2'] } } as unknown as Hearthstone);
  expect([told.text, told.announced]).toEqual(['to you', 'burnt to you']);
});

// The last blow was told as the life that had been left (2026-12-22).
it('a blow is told whole, also the one that takes more than was left', () => {
  const at = (turn: number, life: number, armor: number, damage_this_turn: number) => ({ turn, active: 'you', you: {}, foe: { life, armor, damage_this_turn } }) as unknown as Hearthstone;
  expect(dealt(at(7, 7, 0, 3), at(7, 0, 0, 17), 'foe')).toBe(14);
  expect(dealt(at(7, 9, 3, 6), at(8, 8, 3, 1), 'foe')).toBe(1); // it counts anew each turn
});

// "Shaman plays Temple Guardian on Temple Guardian" was Mirror Maiden, out of a hand nobody saw; Frog Song was played "on Frog" (2026-12-28).
it('what turns into something else is told of as what it was', () => {
  const [guardian, maiden, song] = ['Temple Guardian', 'Mirror Maiden', 'Frog Song'].map((name) => ({ name, kind: 'minion' })), hearths = { you: { hearth: [] }, foe: { hearth: [] } };
  const told = (source: string, before: object, after: object, beats: object[] = []) => game.tell!({ kind: 'play', label: '', source, targets: ['g'], beats, board: { ...hearths, cards: after } } as never, { ...hearths, cards: before } as never);
  expect(told('m', { g: guardian }, { g: guardian, m: guardian }, [{ kind: 'lands', set: { 'cards.m': maiden } }])).toBe('plays Mirror Maiden on Temple Guardian');
  expect(told('s', { g: guardian }, { g: { name: 'Frog', kind: 'minion' }, s: song })).toBe('plays Frog Song on Temple Guardian');
});

// On a phone Awaken, held to be aimed at a stone, lay over the first stones and went back into the hand; at a desk Quick Hands lay over the stone above it (2026-12-23).
it.each([
  ['a phone', /@media \(max-width: 700px\) and \(max-aspect-ratio: 5\/4\) \{([\s\S]*?)\n\}/, [[390, 620], [390, 880]]],
  ['a desk', /\/\* -+ your hand.*?\*\/([\s\S]*?)\n\/\* -{4} /, [[1366, 640], [1920, 1080]]],
] as const)('a card that points at a stone of your own does not lie over the stones, on %s', (where, part, sizes) => {
  const css = process.getBuiltinModule('fs').readFileSync('src/table/games/hearthstone/hearthstone.css', 'utf8'), sheet = document.head.appendChild(document.createElement('style'));
  sheet.textContent = css.slice(where === 'a phone' ? css.indexOf('/* ---- phone */') : 0).match(part)![1];
  document.body.innerHTML = '<div class="t-table" data-game="hearthstone"><div class="t-hand-card" data-raised data-held="drag"></div></div>';
  const card = document.querySelector('.t-hand-card')!, rule = [...sheet.sheet!.cssRules].filter((r): r is CSSStyleRule => r instanceof CSSStyleRule && !!r.style.transform && card.matches(r.selectorText)).pop()!;
  const [, down, scale] = rule.style.transform.match(/, (-?\d+)%\) scale\(([\d.]+)\)/)!.map(Number);
  sheet.remove();
  for (const [w, h] of sizes) {
    const { hand, card: [, high], trough } = layout(w, h);
    expect(hand.y + hand.h + (down / 100 - scale) * high).toBeGreaterThan(Math.max(...beds(trough.you, 9).map(([, y]) => trough.you.y + y))); // it grows from its foot
  }
});
