/** A game's wiki as a player meets it: a page of its own, and laid over a match that waits under it. */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation, useNavigate, type NavigateFunction } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Controls, Hand, Pile, Thing, usePlay } from '../table/kit';
import MatchPage from '../table/Match';
import { markIntro } from '../table/memory';
import { defineGame, loadGame } from '../table/module';
import type { Board, Move, Page } from '../table/types';
import { numbersOn, wornOn } from './Over';
import WikiPage from './Page';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
const sheet = (path: string) => process.getBuiltinModule('fs').readFileSync(`src/wiki/${path}`, 'utf8');

vi.mock('../table/module', async (real) => ({ ...(await real<object>()), loadGame: vi.fn() }));

const Table = () => (
  <div>
    {usePlay().zone('foe.units').map((u) => <Thing key={u.id} id={u.id} />)}
    <Pile of="you.graveyard" label="Your graveyard" />
    <Hand />
    <Controls />
  </div>
);
const small = defineGame({
  id: 'small', name: 'Small', line: '', theme: {}, Board: Table, Face: ({ card }) => <i>{card?.name}</i>, wiki: true, intro: [{ title: '1', text: '', picture: null }, { title: '2', text: '', picture: null }],
  about: (card) => ({ name: card.name, wiki: card.hidden ? undefined : `card-src-cards-${card.name.toLowerCase()}` }),
});
const card = (id: string, name: string, text: string) => ({ id, name, kind: 'Spell', tiers: [{ cost: '1', worth: 1, text: [{ text }] }] });
const ENTRIES = {
  v: 1, game: { id: 'small', title: 'Small' }, how: { turn: [{ head: 'How you win', text: 'Bring them to 0.' }] },
  cards: [card('bolt', 'Bolt', '2 damage to a creature.'), card('imp', 'Imp', 'It bites.'), card('rock', 'Rock', 'It lies there.')],
  words: [{ id: 'bite', name: 'Bite', short: 'Damage without a card.' }],
  pages: [{ id: 'start', name: 'The start', text: ['You draw 4 cards.'] }],
  asks: [
    { id: 'start', on: 'u:start', q: 'How does a match begin?', a: 'You draw 4 cards.', also: ['mulligan'] },
    { id: 'pay', on: 'u:start', q: 'Why can’t I play this card?', a: 'A card costs what its corner says.' },
  ],
};
const board = { turn: 3, you: { hand: ['bolt', 'rock'], graveyard: ['bolt2', 'hidden', 'imp2'] }, foe: { units: ['imp'] }, cards: { bolt: { name: 'Bolt' }, bolt2: { name: 'Bolt' }, rock: { name: 'Rock' }, imp: { name: 'Imp' }, imp2: { name: 'Imp' }, hidden: { name: 'Face down', hidden: true } } } as unknown as Board;
const end = { id: 'end', label: 'End turn', kind: 'end_turn', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] } as Move;
const dear = { ...end, id: 'rock', label: 'Play Rock', kind: 'play', source: 'rock', why_not: 'You need 1 more coin' } as Move;
const match = {
  id: 'm1', game: 'small', level: 'hard', decks: { you: { id: 'a', name: 'Alpha' }, foe: { id: 'b', name: 'Beta' } }, last: 0, turn: 'you', ask: 'main', moves: [end, dear], undo: { can: false, why: 'Nothing to undo' },
  over: null, watch: false, moving: 'you', guest: null, steps: [{ n: 0, by: null, kind: 'deal', label: '', source: null, targets: [], placement: null, board, beats: [], undoes: null }],
} as unknown as Page;

let sent: string[], at: string, go: NavigateFunction;
beforeEach(() => {
  localStorage.clear();
  sent = [];
  markIntro('small');
  vi.mocked(loadGame).mockResolvedValue(small);
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') sent.push(url);
    return new Response(JSON.stringify(url.startsWith('/api/wiki/') ? ENTRIES : url.startsWith('/api/table/games') ? { games: [] } : match));
  });
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

function Watch() {
  const { pathname, hash } = useLocation();
  at = pathname + hash;
  go = useNavigate();
  return null;
}
const open = (...addresses: string[]) => render(
  <MemoryRouter initialEntries={addresses}>
    <Watch />
    <Routes>
      <Route path="/play/:matchId" element={<MatchPage />} /><Route path="/draft/:game/wiki" element={<WikiPage />} /><Route path="*" element={<p>elsewhere</p>} />
    </Routes>
  </MemoryRouter>,
);
const under = () => document.querySelector('.t-table[data-page=match]') as HTMLElement;
const shut = () => waitFor(() => expect(document.querySelector('.t-wiki')).toBeNull());

describe('the page of its own', () => {
  it('opens the card that an address of the wiki before named', async () => {
    open('/draft/small/wiki#card-src-cards-bolt');
    await waitFor(() => expect(document.querySelector('.wk-leaf h1')?.textContent).toBe('Bolt'));
  });

  it('begins at how the game is played, and finds a card by a word of its text and a question by what one would call it', async () => {
    open('/draft/small/wiki');
    expect(await screen.findByText('How you win')).toBeInTheDocument();
    const line = document.querySelector('.wk-q') as HTMLInputElement, first = () => document.querySelector('.wk-hits')?.textContent;
    fireEvent.change(line, { target: { value: 'damage to a creature' } });
    await waitFor(() => expect(first()).toMatch(/^\W*(Cards)?\W*Bolt/));
    fireEvent.change(line, { target: { value: 'mulligan' } });
    await waitFor(() => expect(first()).toContain('How does a match begin?'));
  });
});

describe('the small door that leads back', () => {
  // On every phone the way back was an empty frame: a new copy of the kit had laid the rail over the door (2026-12-24).
  it('stands over the rail', () => {
    const over = (css: string, of: RegExp) => Number(of.exec(css)?.[1] ?? NaN);
    expect(over(sheet('wiki.css'), /^\.t-wiki-door\S* \{[^}]*z-index: (\d+)/m)).toBeGreaterThan(over(sheet('kit/shell/src/wiki/frame/css.ts'), /^\[data-form="tall"\] \.wk-rail \{.*?z-index: (\d+)/m));
  });

  // The cats in the small picture took the press, and "Back" did nothing in its middle (2026-12-24).
  it('lets every press through to the way back', async () => {
    open('/draft/small/wiki');
    await screen.findByText('How you win');
    expect(document.querySelector('.t-wiki-door')).toHaveAttribute('inert');
  });
});

describe('over a match', () => {
  async function sit() {
    open('/draft/small', '/play/m1');
    await screen.findByLabelText('Your hand');
    fireEvent.click(screen.getByLabelText('Wiki'));
    await waitFor(() => expect(document.querySelector('.wk-root')).not.toBeNull());
  }

  it('lies over it, takes the keys, and the match goes on where it stood', async () => {
    await sit();
    expect(under()).toHaveAttribute('inert');
    fireEvent.keyDown(document.body, { key: 'Enter' });
    fireEvent.keyDown(document.body, { key: ' ' });
    fireEvent.keyDown(document.body, { key: 'e' });
    fireEvent.keyDown(document.body, { key: 'Escape' });
    await shut();
    expect(under()).not.toHaveAttribute('inert');
    expect([at, sent]).toEqual(['/play/m1', []]);
    fireEvent.click(screen.getByText('End turn'));
    await waitFor(() => expect(sent).toHaveLength(1));
  });

  it('shows what lies on the table and in the hand, each a way to its own page', async () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 100, 60, 80)); // nothing is laid out here, and what has no size is not lit
    await sit();
    const ways = await waitFor(() => {
      const all = [...document.querySelectorAll('[data-wk-lit-to]')].map((el) => el.getAttribute('data-wk-lit-to'));
      expect(all.length).toBeGreaterThan(0);
      return all;
    });
    expect([...ways].sort()).toEqual(['c:bolt', 'c:imp', 'c:imp', 'c:rock']); // theirs, and the one on top of your graveyard
    fireEvent.click(screen.getByText('As a list'));
    await waitFor(() => expect(document.querySelector('.wk-nowpage')).not.toBeNull());
    const parts = [...document.querySelectorAll('.wk-nowpage section')].map((part) => [part.querySelector('h2 span')?.textContent, [...part.querySelectorAll('[data-wk-to]')].map((el) => el.getAttribute('data-wk-to'))]);
    expect(parts).toEqual([['Your hand', ['c:bolt', 'c:rock']], ['Theirs', ['c:imp']], ['Your graveyard', ['c:imp', 'c:bolt']]]);
  });

  it.each(['why can’t I play Rock', 'why can’t I play this card'])('says why it cannot be done now over the rule: %s', async (line) => {
    await sit();
    fireEvent.change(document.querySelector('.wk-q')!, { target: { value: line } });
    await waitFor(() => expect(document.querySelector('.wk-reasons')?.textContent).toContain('Rock: You need 1 more coin.'));
    expect(document.querySelector('.wk-hits')?.textContent).toContain('A card costs what its corner says.');
  });

  it('knows where the numbers stand on a thing, so that no name is written over one', () => {
    const boat = document.createElement('div');
    boat.innerHTML = '<i>Night Hunter</i><b>4</b><svg><text>12</text></svg>';
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 100, 200, 100));
    const was = Range.prototype.getBoundingClientRect;
    Range.prototype.getBoundingClientRect = function () { return this.toString() === '4' ? new DOMRect(120, 150, 20, 10) : new DOMRect(280, 100, 20, 20); };
    expect(numbersOn(boat)).toEqual([{ x: 0.1, y: 0.5, w: 0.1, h: 0.1 }, { x: 0.9, y: 0, w: 0.1, h: 0.2 }]);
    Range.prototype.getBoundingClientRect = was;
    const shop = document.createElement('div');
    shop.innerHTML = '<i role="img" aria-label="workshop 40"><svg></svg></i>';
    vi.spyOn(shop.firstElementChild!, 'getBoundingClientRect').mockReturnValue(new DOMRect(200, 150, 20, 50));
    expect(numbersOn(shop)).toEqual([{ x: 0.5, y: 0.5, w: 0.1, h: 0.5 }]);
  });

  // The browser goes back a moment after it is told to: two quick presses went back twice, and off the match.
  it.each([
    ['<b class="t-now">9</b><b class="t-now">8</b><p>Vulture</p>', 'Vulture 9 / 8'],
    ['<b>70</b>', '70'],
    ['<p>Soldier</p><b class="t-now">2</b><i>/</i><b class="t-now">2</b><b class="t-now">1</b>', 'Soldier 2 / 2'], // with a counter on it
    ['<b>12</b><b>2</b>', ''], // a hull and its Sonar: "Flagship Fenris 122"
    ['<span data-pile="you.graveyard"><b>7</b></span>', ''],
  ])('says of a thing the numbers that say themselves what they are: %s', (html, worn) => { // 2026-12-24: "Vulture 98"
    const el = document.createElement('div');
    el.innerHTML = html;
    expect(wornOn(el.querySelector<HTMLElement>('[data-pile] b') ?? el)).toBe(worn);
  });

  it('is left by the way back, and by two quick presses of Escape no further than the match', async () => {
    await sit();
    act(() => go(-1));
    await shut();
    expect(at).toBe('/play/m1');
    fireEvent.click(screen.getByLabelText('Wiki'));
    await waitFor(() => expect(document.querySelector('.wk-root')).not.toBeNull());
    fireEvent.keyDown(document.body, { key: 'Escape' });
    fireEvent.keyDown(document.body, { key: 'Escape' });
    await shut();
    await act(() => new Promise<void>((then) => { setTimeout(then, 50); }));
    expect(at).toBe('/play/m1');
  });
});
