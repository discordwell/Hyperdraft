/** The last candle of a side ends the match: the half of the room it lit goes dark with it, and from then on nothing on the page asks for anything,
 * offers anything or counts on, until the last page lies there. */
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import { lastFlame } from './beat';

beforeAll(async () => {
  Element.prototype.animate = () => ({ cancel: () => {}, finished: new Promise(() => {}), ready: Promise.resolve() }) as unknown as Animation;
  await loadGame('kindling');
}, 30_000);
beforeEach(() => markIntro('kindling'));
afterEach(() => vi.unstubAllGlobals());

const being = (name: string, health = 6) => ({ name, form: name.toLowerCase(), kind: 'creature', size: 'small', art: '', text: '', health, full_health: 6, lights: [], haunts: [], can_become: [], attacks: [{ name: 'Spit', damage: 3, n: 3, cost: 0 }], powers: [] });
const side = (candles: number, front: string | null, bench: string[], ghosts: string[] = []) => ({ candles, front, bench, ghosts, hand_size: 1, deck: 3, used: [] });
type Who = 'you' | 'foe';
const board = (whose: string, you: object, foe: object, cards: object = {}) => ({
  turn: 9, whose, turn_of: whose, deciding: 'main', no_attack_yet: false, you: { hand: ['x'], ...you }, foe,
  cards: { a1: being('Twiglet'), a2: being('Sizzle'), b1: being('Sizzle', 3), b2: being('Flitter'), x: { name: 'Temper', kind: 'charm', gives: ['ember'], text: '', art: '' }, ...cards },
});
const step = (n: number, by: Who | null, kind: string, on: object, more: object = {}) => ({ n, by, kind, label: kind, source: null, targets: [], placement: null, beats: [], undoes: null, board: on, ...more });

const mine = side(2, 'a1', ['a2']), theirs = side(1, 'b1', ['b2']), fallen = side(0, null, ['b2'], ['b1']);
const ghost = { b1: { ...being('Sizzle', 0), kind: 'ghost', name: 'Ghost of Sizzle', gives: ['ember'] }, b2: { ...being('Flitter'), attacks: [{ name: 'Spit', damage: 5, n: 5, cost: 0 }] } }; // it is angry that one of its side fell
const ENDS = {
  'you bring the last of theirs down': { out: 'foe', steps: [
    step(1, 'you', 'attack', board('over', mine, fallen, ghost), { source: 'a1', targets: ['b1'],
      beats: [{ kind: 'attack', who: 'you', id: 'a1', on: 'b1', n: 0 }, { kind: 'hurt', id: 'b1', n: 3, by: 'a1' }, { kind: 'fall', who: 'foe', id: 'b1', form: 'sizzle' }, { kind: 'candles', who: 'foe', n: 1, left: 0 }] })],
  before: board('you', mine, theirs) },
  'your turn begins without a card in the deck': { out: 'you', steps: [
    step(1, 'foe', 'end_turn', board('over', { ...mine, deck: 0, candles: 0, cards_to_feed: 1 }, theirs), { beats: [{ kind: 'turn', who: 'you', turn: 9 }, { kind: 'candles', who: 'you', n: 1, left: 0 }] })],
  before: board('foe', { ...mine, deck: 0, candles: 1 }, theirs) },
} as const;

it.each(Object.entries(ENDS))('%s', async (_, { out, steps, before }) => {
  const won = out === 'foe', all = [step(0, null, 'deal', before), ...steps, step(2, null, 'over', steps[0].board)];
  let comes = () => {};
  const come = new Promise<void>((then) => (comes = then));
  vi.stubGlobal('fetch', async (url: string) => { // the match as it stands before its last move, and that move once the page is there
    const more = !url.includes('since=-1');
    if (more) await come;
    return new Response(JSON.stringify({
      id: 'm1', game: 'kindling', level: 'hard', decks: { you: { id: 'orchard', name: 'The Old Orchard' }, foe: { id: 'storm', name: 'Storm in a Jar' } }, last: more ? 2 : 0, steps: more ? all.slice(1) : all.slice(0, 1), turn: more ? null : 'foe', ask: null, moves: [],
      undo: { can: false, why: '' }, over: more ? { won, cause: 'The last candle went out', turns: 9, broke: false } : null, watch: false, moving: more ? null : 'foe', guest: null }));
  });
  /** What stands on the page while the match ends, each time something of it changes. */
  const seen: { dark: string | null; next: boolean; asks: number; numbers: string; matches: number }[] = [];
  const look = () => {
    const room = document.querySelector<HTMLElement>('.kin');
    if (!room?.querySelector('.kin-night')) return;
    const next = [...document.querySelectorAll<HTMLElement>('.t-end')].some((e) => e.dataset.next === undefined || room.dataset.last === undefined);
    seen.push({ matches: document.querySelectorAll('.kin-matches > *').length, dark: room.dataset.dark ?? null, next, asks: room.querySelectorAll('.kin-asks, .kin-bare, .kin-mouth, [data-can]').length, numbers: [...room.querySelectorAll('.kin-at b')].map((e) => e.textContent).join(' ') });
  };
  new MutationObserver(look).observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true });
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelector('.kin')).toBeTruthy(), { timeout: 9000 });
  expect(document.querySelector('.kin-night'), 'as long as a candle burns no half is dark').toBeNull();
  comes();
  await screen.findByRole('dialog', { name: 'The match is over' }, { timeout: 12_000 });
  look();
  expect([...document.querySelectorAll<HTMLElement>('.kin-night')].map((e) => e.dataset.who)).toEqual([out]);
  expect(new Set(seen.map(({ dark, next, asks }) => `${dark} ${next} ${asks}`))).toEqual(new Set([`${out} false 0`]));
  expect(new Set(seen.map(({ numbers, matches }) => `${numbers}, ${matches}`)).size, 'no number changes any more, and nothing is dealt out').toBe(1);
}, 30_000);

it('stands still long enough to be seen, however fast all else goes by then', () => {
  for (let ms = 480; ms <= 1200; ms += 20) {
    const { flares, stands, out } = lastFlame(ms);
    expect(0 < flares && flares < stands && out < ms, `${ms} ms`).toBe(true);
    expect(out - stands).toBeGreaterThanOrEqual(300);
  }
});
