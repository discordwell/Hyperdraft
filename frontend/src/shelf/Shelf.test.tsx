import { configure, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { SHELF_URL } from '../roguelike/games';
import { CARD_GAMES } from './cards';
import { CardShelfPage, halves, ShelfPage } from './Shelf';

const NOIR = { id: 'four-dollars', title: 'Harrow, 1931', hook: 'You’re a private eye.', cover: 'cover.webp', difficulties: ['regular', 'hard'], wiki: true };
const DELVE = { ...NOIR, id: 'delve', title: 'Delve!', hook: 'You built a house but *somebody* blew it up.', cover: null, wiki: false };
const FORMAT = { key: 'yard.noir.save', v: 1, schema: 9, contentHash: 'this-build' };
const save = (screenName: string, contentHash = 'this-build', schema = 9) =>
  JSON.stringify({ v: 1, schema, contentHash, state: { run: { day: 3 }, screen: { screen: screenName } } });

configure({ asyncUtilTimeout: 10_000 }); // the old games' half is loaded when Play is pressed, slowly on a busy machine

/** What answers each address: a body, a status, or nothing at all ("down"). An address not here answers 404. */
let served: Record<string, unknown>;
let sent: [string, unknown][];
beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  sent = [];
  served = { [SHELF_URL]: { games: [NOIR, DELVE] }, '/roguelike/four-dollars/save-format.json': FORMAT, '/api/table/games': { games: [] } };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') sent.push([url, JSON.parse(String(init.body))]);
    const body = served[url.replace(/\?.*/, '')];
    if (body === 'down') throw new TypeError('Failed to fetch');
    return typeof body === 'number' || body === undefined ? new Response('{}', { status: body ?? 404 }) : Response.json(body);
  });
});
afterEach(() => vi.unstubAllGlobals());

const Elsewhere = () => <output>{useLocation().pathname}</output>;
const open = (page = <ShelfPage />) => render(
  <MemoryRouter initialEntries={['/']}><Routes><Route path="/" element={page} /><Route path="*" element={<Elsewhere />} /></Routes></MemoryRouter>,
);
const box = (id: string) => within(screen.getByTestId(`shelf-${id}`));
const soon = () => new Promise((r) => setTimeout(r, 20));

describe('the shelf', () => {
  // owner 2026-12-19: "show the roguelikes first and foremost because they're new, and then at the end there's a link
  // to the traditional deckbuilders!"
  it('has the roguelikes first, in the order the site lists them, then the card games under the link to them', async () => {
    open();
    await screen.findByTestId('shelf-delve');
    expect(screen.getAllByRole('article').map((a) => a.dataset.testid)).toEqual(['four-dollars', 'delve', ...CARD_GAMES.map((g) => g.id)].map((id) => `shelf-${id}`));
    expect(box('four-dollars').getByRole('link', { name: 'Play Harrow, 1931' }).getAttribute('href')).toBe('/roguelike/four-dollars/');
    expect(screen.getByRole('link', { name: 'Traditional deckbuilders' }).getAttribute('href')).toBe('/draft');
    // A game with no wiki had a link to one that answered 404 (2026-12-08).
    expect(box('four-dollars').getByRole('link', { name: 'Harrow, 1931 wiki' })).toBeInTheDocument();
    expect(box('delve').queryByRole('link', { name: 'Delve! wiki' })).toBeNull();
  });

  it('stands with every card game when nothing on the server answers', async () => {
    served = { [SHELF_URL]: 'down', '/api/table/games': 'down' };
    open();
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(CARD_GAMES.length);
  });

  it('fills whole rows whatever the number of roguelikes', () => {
    for (let n = 4; n < 20; n++) {
      expect(halves(n) % 2, String(n)).toBe(0);
      expect((n - halves(n)) % 3, String(n)).toBe(0);
    }
  });

  // A deploy that changed a game's content had the page promise a run the game then refused; later it promised none for
  // a run of a tuning the game does continue (2026-12-08).
  it.each([
    ['a run in progress', save('board'), {}, 'Continue'],
    ['a run that is over', save('over'), {}, 'Play'],
    ['a run of another build', save('board', 'the-build-before'), {}, 'Play'],
    ['a run of a retired tuning', save('board', 'retired', 8), { retired: ['retired'] }, 'Continue'],
    ['a save it cannot read', '{not json', {}, 'Play'],
  ])('offers what the roguelike will do with %s', async (_what, saved, more, word) => {
    served['/roguelike/four-dollars/save-format.json'] = { ...FORMAT, ...more };
    localStorage.setItem(FORMAT.key, saved);
    open();
    await screen.findByTestId('shelf-four-dollars');
    await soon();
    expect(box('four-dollars').getByRole('link', { name: `${word} Harrow, 1931` })).toBeInTheDocument();
    expect(box('delve').getByRole('link', { name: 'Play Delve!' })).toBeInTheDocument();
  });

  // The link stands after every roguelike, so a visitor presses it far down the page; the next page opened as far down.
  it('opens the card games at their top from the link', async () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    window.scrollTo(0, 1800);
    fireEvent.click(await screen.findByRole('link', { name: 'Traditional deckbuilders' }));
    await waitFor(() => expect(window.location.pathname).toBe('/draft'));
    expect(window.scrollY).toBe(0);
    window.history.pushState({}, '', '/');
  });
});

describe('a card game on the shelf', () => {
  const HEARTHSTONE = { id: 'hearthstone', name: 'Hearthstone', decks: [], first: { you: 'a', foe: 'b' }, levels: ['regular', 'hard'] };

  it('deals its even first match at once and opens it', async () => {
    served['/api/table/games'] = { games: [HEARTHSTONE] };
    served['/api/table'] = { id: 'm1' };
    open(<CardShelfPage />);
    fireEvent.click(box('hearthstone').getByRole('button', { name: 'Play Hearthstone' }));
    expect(await screen.findByRole('status')).toHaveTextContent('/play/m1');
    expect(sent).toEqual([['/api/table', { game: 'hearthstone', level: 'regular' }]]);
  });

  it('says so when the match does not open, and can be pressed again', async () => {
    served['/api/table/games'] = 'down';
    open(<CardShelfPage />);
    fireEvent.click(box('hearthstone').getByRole('button', { name: 'Play Hearthstone' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('did not open');
    expect(box('hearthstone').getByRole('button', { name: 'Play Hearthstone' })).toBeEnabled();
  });

  it('counts a match that was lost while nobody looked, and shows it on the box', async () => {
    localStorage.setItem('hyperdraft:table:left', JSON.stringify({ cats: { id: 'm3', game: 'cats', you: 'A', foe: 'B', level: 'hard', turn: 3, at: 1 } }));
    served['/api/table/m3'] = { id: 'm3', game: 'cats', level: 'hard', decks: { you: { id: 'a' } }, watch: false, guest: null, over: { won: false, cause: 'x', turns: 9 } };
    open(<CardShelfPage />);
    expect(await box('cats').findByRole('img', { name: /Lost on Hard/ })).toBeInTheDocument();
    expect(box('cats').getByRole('button', { name: 'Play Cats' })).toBeInTheDocument();
  });

  it('goes on with the match that was left, and forgets one the server no longer has', async () => {
    const left = (id: string, game: string) => ({ id, game, you: 'A', foe: 'B', level: 'regular', turn: 3, at: 1 });
    localStorage.setItem('hyperdraft:table:left', JSON.stringify({ hearthstone: left('m1', 'hearthstone'), cats: left('m2', 'cats') }));
    served['/api/table/m1'] = { over: null };
    served['/api/table/m2'] = 404;
    open(<CardShelfPage />);
    expect(box('hearthstone').getByRole('link', { name: 'Continue Hearthstone' }).getAttribute('href')).toBe('/play/m1');
    expect(await box('cats').findByRole('button', { name: 'Play Cats' })).toBeInTheDocument();
    expect(Object.keys(JSON.parse(localStorage.getItem('hyperdraft:table:left')!) as object)).toEqual(['hearthstone']);
    expect(box('hearthstone').getByRole('link', { name: 'Continue Hearthstone' })).toBeInTheDocument();
  });
});
