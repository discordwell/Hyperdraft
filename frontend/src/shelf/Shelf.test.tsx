import { act, configure, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { SHELF_URL } from '../roguelike/games';
import { CARD_GAMES, boxes } from './cards';
import { opened } from './news';
import { CardShelfPage, rows, ShelfPage } from './Shelf';

const NOIR = { id: 'four-dollars', title: 'Harrow, 1931', hook: 'You’re a private eye.', cover: 'cover.webp', difficulties: ['regular', 'hard'], wiki: true };
const DELVE = { ...NOIR, id: 'delve', title: 'Delve!', hook: 'You built a house but *somebody* blew it up.', cover: null, wiki: false };
const FORMAT = { key: 'yard.noir.save', v: 1, schema: 9, contentHash: 'this-build' };
const run = (screenName: string) => ({ run: { day: 3 }, screen: { screen: screenName } });
const save = (state: object, more = {}) => JSON.stringify({ v: 1, schema: 9, contentHash: 'this-build', state, ...more });

configure({ asyncUtilTimeout: 4_000 }); // the old doors are loaded when they open, slowly on a busy machine

/** What answers each address: a body, a status, a refusal ("down"), nothing ever ("silent"), or a promise of one of them.
 * An address not here answers 404. */
let served: Record<string, unknown>;
let sent: [string, unknown][];
beforeEach(() => {
  localStorage.clear();
  sent = [];
  served = { [SHELF_URL]: { games: [NOIR, DELVE] }, '/roguelike/four-dollars/save-format.json': FORMAT, '/api/table/games': { games: [] } };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') sent.push([url, JSON.parse(String(init.body ?? null))]);
    const body = await served[url.replace(/\?.*/, '')];
    if (body === 'down') throw new TypeError('Failed to fetch');
    if (body === 'silent') return new Promise<Response>((_, no) => init?.signal?.addEventListener('abort', () => no(new DOMException('', 'AbortError'))));
    return typeof body === 'number' || body === undefined ? new Response('{}', { status: body ?? 404 }) : Response.json(body);
  });
});
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

const Elsewhere = () => <output>{useLocation().pathname}</output>;
const open = (page = <ShelfPage />) => render(
  <MemoryRouter initialEntries={['/']}><Routes><Route path="/" element={page} /><Route path="*" element={<Elsewhere />} /></Routes></MemoryRouter>,
);
const box = (id: string) => within(screen.getByTestId(`shelf-${id}`));
const soon = () => new Promise((r) => setTimeout(r, 20));

describe('the shelf', () => {
  // owner 2026-12-19: "show the roguelikes first and foremost because they're new, and then at the end there's a link
  // to the traditional deckbuilders!"
  it('has the roguelikes first, then the card games under the link to them', async () => {
    open();
    await screen.findByTestId('shelf-delve');
    expect(screen.getAllByRole('article').map((a) => a.dataset.testid)).toEqual(['four-dollars', 'delve', ...boxes().map((g) => g.id)].map((id) => `shelf-${id}`));
    expect(box('four-dollars').getByRole('link', { name: 'Play Harrow, 1931' }).getAttribute('href')).toBe('/roguelike/four-dollars/');
    expect(screen.getByRole('link', { name: 'Traditional deckbuilders' }).getAttribute('href')).toBe('/draft');
    // A game with no wiki had a link to one that answered 404 (2026-12-08).
    expect(box('four-dollars').getByRole('link', { name: 'Harrow, 1931 wiki' })).toBeInTheDocument();
    expect(box('delve').queryByRole('link', { name: 'Delve! wiki' })).toBeNull();
  });

  // owner 2026-12-24: the really good and most polished "at the top and then a bit of a long tail"; the newest "smaller
  // near the end". Which game stands where is order.ts's to say; that every game the site lists is there, is not.
  it('has the best large, whatever the site lists first, and the rest small after them, a new one last', async () => {
    const listed = ['nobody-knows-it', 'broadside', 'four-dollars', 'pelagic', 'beast', 'last-train'];
    served[SHELF_URL] = { games: listed.map((id) => ({ ...NOIR, id, title: id })) };
    open();
    await screen.findByTestId('shelf-last-train');
    const stand = screen.getAllByRole('article').map((a) => a.dataset.testid!.slice('shelf-'.length)).slice(0, listed.length);
    const small = (id: string) => screen.getByTestId(`shelf-${id}`).closest('.shelf-small') !== null;
    expect([...stand].sort()).toEqual([...listed].sort());
    expect(stand.map(small)).toEqual([false, false, false, true, true, true]);
    expect(stand.filter((id) => !small(id)).sort()).toEqual(['beast', 'four-dollars', 'last-train']);
    expect(stand[stand.length - 1]).toBe('nobody-knows-it');
  });

  it('stands with every card game that has a board when nothing on the server answers', async () => {
    served = { [SHELF_URL]: 'down', '/api/table/games': 'down' };
    open();
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(boxes().length);
  });

  // Three finished builds sat for days because the owner never saw that they were there (2026-12-22).
  it('says under its picture what is new in a game, until it is opened, and again when something newer comes', async () => {
    opened('cats'); // an old friend
    vi.useFakeTimers({ toFake: ['Date'], now: Date.parse('2026-12-24T08:00:00Z') });
    const news = (at: string) => ({ games: [{ ...NOIR, news: { said: 'The docks are open.', at } }, { ...DELVE, news: 'A second ending.', date: '2026-12-20T08:00:00Z' }] });
    served[SHELF_URL] = news('2026-12-21T08:00:00Z');
    const first = open();
    expect(await screen.findByText('The docks are open.')).toBeInTheDocument();
    expect(box('delve').getByText('A second ending.')).toBeInTheDocument();
    fireEvent.click(box('four-dollars').getByRole('link', { name: 'Play Harrow, 1931' }));
    fireEvent(window, Object.assign(new Event('pageshow'), { persisted: true }));
    expect(screen.queryByText('The docks are open.')).toBeNull();
    expect(box('delve').getByText('A second ending.')).toBeInTheDocument();
    first.unmount();
    served[SHELF_URL] = news('2999-01-01T00:00:00Z');
    open();
    expect(await screen.findByText('The docks are open.')).toBeInTheDocument();
  });

  // The Mac asked for "polish:" in these lines and then, seeing them on the front page, for lines without it (2026-12-23).
  it('leaves the workshop\'s word out of what is new', async () => {
    const at = '2026-12-23T08:00:00Z';
    localStorage.setItem('hyperdraft:shelf:opened', '{"cats":1}');
    served[SHELF_URL] = { games: [{ ...NOIR, news: { said: 'polish: blows weigh, Augie falls', at } }, { ...DELVE, news: { said: 'Polish the lamp: it burns', at } }] };
    open();
    expect(await screen.findByText('Blows weigh, Augie falls')).toBeInTheDocument();
    expect(box('delve').getByText('Polish the lamp: it burns')).toBeInTheDocument();
  });

  // The front page showed pictures of the day before under games that had changed since (2026-12-23).
  it('shows the picture a roguelike\'s build brought, else the one of this site, else its cover, else its name', async () => {
    const picture = { src: 'assets/shelf-0123456789ab.webp', small: 'assets/shelf-0123456789ab-small.webp', faint: 'data:image/webp;base64,AAAA' };
    served[SHELF_URL] = { games: [{ ...NOIR, picture }, { ...DELVE, id: 'nobody-took-one', cover: 'cover.webp', picture }] };
    open();
    await screen.findByTestId('shelf-four-dollars');
    const now = (id: string) => screen.getByTestId(`shelf-${id}`).querySelector('img');
    expect(now('four-dollars')).toHaveAttribute('src', '/roguelike/four-dollars/assets/shelf-0123456789ab.webp');
    expect(now('four-dollars')!.getAttribute('srcset')).toContain('/roguelike/four-dollars/assets/shelf-0123456789ab-small.webp 800w');
    fireEvent.error(now('four-dollars')!);
    expect(now('four-dollars')!.getAttribute('src')).toMatch(/pictures\/four-dollars\.webp/);
    fireEvent.error(now('nobody-took-one')!);
    expect(now('nobody-took-one')).toHaveAttribute('src', '/roguelike/nobody-took-one/cover.webp');
    fireEvent.error(now('nobody-took-one')!);
    expect(now('nobody-took-one')).toBeNull();
    expect(screen.getByTestId('shelf-nobody-took-one').querySelector('.shelf-plate')).toHaveTextContent('Delve!');
  });

  // The front page as a stranger has it, filmed 2026-12-23: every picture under a ribbon of news about games they had never seen.
  it('tells somebody who comes for the first time nothing of what is new, and which game to press', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 864e5 }); // a card game's own line may be dated a few minutes ahead (2026-12-23)
    served[SHELF_URL] = { games: ['four-dollars', 'only-skating', 'viviston'].map((id) => ({ ...NOIR, id, title: id, news: { said: 'The docks are open.', at: new Date(Date.now() - 1000).toISOString() } })) };
    const first = open();
    await screen.findByTestId('shelf-only-skating');
    expect(document.querySelector('.shelf-new')).toBeNull();
    expect(document.querySelectorAll('[data-first]')).toHaveLength(1);
    expect(screen.getAllByRole('article')[0]!.querySelector('.shelf-play')).toHaveAttribute('data-first');
    fireEvent.click(box('only-skating').getByRole('link', { name: 'Play only-skating' }));
    first.unmount();
    open();
    await screen.findByTestId('shelf-only-skating');
    expect(document.querySelector('.shelf-new')).toBeNull(); // it was all there when they came
    expect(document.querySelector('[data-first]')).toBeNull();
  });

  it('says what is new in a player\'s words: the page writes "New" itself, and "Polish" is the workshop\'s', () => {
    for (const g of CARD_GAMES) expect(g.news?.said ?? '', g.id).not.toMatch(/polish|^new\b/i);
  });

  it('fills whole rows whatever the number of roguelikes', () => {
    for (let n = 3; n < 20; n++) {
      const { lead, halves } = rows(n), rest = n - (lead ? 3 : 0) - halves;
      expect([halves % 2, rest % 3, rest < 0], String(n)).toEqual([0, 0, false]);
    }
  });

  // A deploy that changed a game's content had the page promise a run the game then refused; later it promised none for
  // a run of a tuning the game does continue (2026-12-08). Three games keep the run beside things of their own, and
  // were never offered (2026-12-22).
  it.each([
    ['a run in progress', save(run('board')), {}, 'Continue'],
    ['a run that is over', save(run('over')), {}, 'Play'],
    ['a run beside things of its own', save({ inner: run('encounter'), row: [], ring: null }), {}, 'Continue'],
    ['a run beside things of its own that is over', save({ inner: run('over'), row: [] }), {}, 'Play'],
    ['a won run whose ending it still shows', save(run('over'), { won: true }), {}, 'Continue'],
    ['a run of another build', save(run('board'), { contentHash: 'the-build-before' }), {}, 'Play'],
    ['a run of a named variant', save(run('board'), { contentHash: 'longer' }), { variants: { longer: 'longer' } }, 'Continue'],
    ['a run of a retired tuning', save(run('board'), { contentHash: 'retired', schema: 8 }), { retired: ['retired'] }, 'Continue'],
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

  it('offers the run when the visitor comes Back to the shelf as they left it, and waits for no other game\'s answer', async () => {
    served['/roguelike/delve/save-format.json'] = 'silent';
    open();
    await screen.findByTestId('shelf-four-dollars');
    localStorage.setItem(FORMAT.key, save(run('board')));
    fireEvent(window, Object.assign(new Event('pageshow'), { persisted: true }));
    expect(await box('four-dollars').findByRole('link', { name: 'Continue Harrow, 1931' })).toBeInTheDocument();
  });

  // On a phone and a slow line every picture was fetched at once, and the first took twelve seconds (2026-12-22).
  it('asks for the pictures of the first screen, and for the others as they come near', async () => {
    const near: IntersectionObserverCallback[] = [];
    vi.stubGlobal('IntersectionObserver', class {
      constructor(seen: IntersectionObserverCallback) {
        near.push(seen);
      }
      observe() {}
      disconnect() {}
    });
    const { container } = open();
    await screen.findByTestId('shelf-delve');
    expect(container.querySelectorAll('img')).toHaveLength(2);
    act(() => near.forEach((seen) => seen([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver)));
    expect(container.querySelectorAll('img').length).toBeGreaterThanOrEqual(2 + boxes().length);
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
  // Every Play asked the table for its list first; one list that never came turned all of them off for good (2026-12-22).
  it('deals its even first match at once and opens it, and waits for no list of games', async () => {
    served['/api/table/games'] = 'silent';
    served['/api/table'] = { id: 'm1' };
    open(<CardShelfPage />);
    fireEvent.click(box('hearthstone').getByRole('button', { name: 'Play Nine Fires' }));
    expect(await screen.findByRole('status')).toHaveTextContent('/play/m1');
    expect(sent).toEqual([['/api/table', { game: 'hearthstone', level: 'regular' }]]);
  });

  it('is on Hard for somebody who has played another here, and as last time in one they know', async () => {
    localStorage.setItem('hyperdraft:table:picked', JSON.stringify({ cats: { you: 'a', foe: 'b', level: 'regular' } }));
    served['/api/table'] = { id: 'm1' };
    open(<CardShelfPage />);
    fireEvent.click(box('hearthstone').getByRole('button', { name: 'Play Nine Fires' }));
    await waitFor(() => expect(sent).toEqual([['/api/table', { game: 'hearthstone', level: 'hard' }]]));
  });

  it('begins a draft with its packs, and goes on at its table between two matches', async () => {
    served['/api/draft'] = { id: 'd1' };
    const { unmount } = open(<CardShelfPage />);
    fireEvent.click(box('draft').getByRole('button', { name: 'Play Draft' }));
    expect(await screen.findByRole('status', {}, { timeout: 8000 })).toHaveTextContent('/draft/draft/run/d1');
    unmount();
    localStorage.setItem('hyperdraft:draft:run', JSON.stringify({ id: 'd1', level: 'hard', at: 'The deck' }));
    served['/api/draft/d1'] = { id: 'd1', phase: 'build' };
    open(<CardShelfPage />);
    expect(box('draft').getByRole('link', { name: 'Continue Draft' }).getAttribute('href')).toBe('/draft/draft/run/d1');
  });

  // A visitor who had gone to another page was thrown into the match when it was there (2026-12-22).
  it('lets go a match that opens after the visitor has gone elsewhere', async () => {
    let answer = (_: unknown) => {};
    served['/api/table'] = new Promise((ok) => {
      answer = ok;
    });
    open(<CardShelfPage />);
    fireEvent.click(box('hearthstone').getByRole('button', { name: 'Play Nine Fires' }));
    await waitFor(() => expect(sent).toHaveLength(1));
    fireEvent.click(box('cats').getByRole('link', { name: 'Cats: decks and rules' }));
    answer({ id: 'm1' });
    await soon();
    expect(screen.getByRole('status')).toHaveTextContent('/draft/cats');
  });

  it('opens the game pressed last when the first is slow', async () => {
    const answers: ((page: unknown) => void)[] = [];
    Object.defineProperty(served, '/api/table', { get: () => new Promise((ok) => answers.push(ok)) });
    open(<CardShelfPage />);
    for (const [id, name] of [['hearthstone', 'Nine Fires'], ['cats', 'Cats']]) fireEvent.click(box(id).getByRole('button', { name: `Play ${name}` }));
    await waitFor(() => expect(answers).toHaveLength(2));
    expect(sent.map(([, body]) => (body as { game: string }).game)).toEqual(['hearthstone', 'cats']);
    answers[1]({ id: 'cats-match' });
    expect(await screen.findByRole('status')).toHaveTextContent('/play/cats-match');
    answers[0]({ id: 'hearthstone-match' });
    await soon();
    expect(screen.getByRole('status')).toHaveTextContent('/play/cats-match');
  });

  it('says so when no answer ever comes', async () => {
    served['/api/table'] = 'silent';
    vi.useFakeTimers();
    try {
      open(<CardShelfPage />);
      fireEvent.click(box('hearthstone').getByRole('button', { name: 'Play Nine Fires' }));
      await act(() => vi.advanceTimersByTimeAsync(60_000));
      expect(screen.getByRole('alert')).toHaveTextContent('did not open');
      expect(box('hearthstone').getByRole('button', { name: 'Play Nine Fires' })).toBeEnabled();
    } finally {
      vi.useRealTimers();
    }
  });

  it('says so when the match does not open, and can be pressed again', async () => {
    served['/api/table'] = 'down';
    open(<CardShelfPage />);
    fireEvent.click(box('hearthstone').getByRole('button', { name: 'Play Nine Fires' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('did not open');
    expect(box('hearthstone').getByRole('button', { name: 'Play Nine Fires' })).toBeEnabled();
  });

  it('counts a match that was lost while nobody looked, and shows it on the box', async () => {
    localStorage.setItem('hyperdraft:table:left', JSON.stringify({ cats: { id: 'm3', game: 'cats', you: 'A', foe: 'B', level: 'hard', turn: 3, at: 1 } }));
    served['/api/table/m3'] = { id: 'm3', game: 'cats', level: 'hard', decks: { you: { id: 'a' } }, watch: false, guest: null, over: { won: false, cause: 'x', turns: 9 } };
    open(<CardShelfPage />);
    expect(await box('cats').findByRole('img', { name: /Lost on Hard/ })).toBeInTheDocument();
    expect(box('cats').getByRole('button', { name: 'Play Cats' })).toBeInTheDocument();
  });

  it('counts a draft whose last match was the end of the visit', async () => {
    localStorage.setItem('hyperdraft:draft:run', JSON.stringify({ id: 'd1', level: 'hard', at: '1–1, match 3 of 3' }));
    served['/api/draft/d1'] = { id: 'd1', level: 'hard', phase: 'over', record: [2, 1] };
    open(<CardShelfPage />);
    expect(await box('draft').findByRole('img', { name: /2–1 on Hard/ })).toBeInTheDocument();
    expect(box('draft').getByRole('button', { name: 'Play Draft' })).toBeInTheDocument();
  });

  it('goes on with the match that was left, and forgets one the server no longer has', async () => {
    const left = (id: string, game: string) => ({ id, game, you: 'A', foe: 'B', level: 'regular', turn: 3, at: 1 });
    localStorage.setItem('hyperdraft:table:left', JSON.stringify({ hearthstone: left('m1', 'hearthstone'), cats: left('m2', 'cats') }));
    served['/api/table/m1'] = { over: null };
    served['/api/table/m2'] = 404;
    open(<CardShelfPage />);
    expect(box('hearthstone').getByRole('link', { name: 'Continue Nine Fires' }).getAttribute('href')).toBe('/play/m1');
    expect(await box('cats').findByRole('button', { name: 'Play Cats' })).toBeInTheDocument();
    expect(Object.keys(JSON.parse(localStorage.getItem('hyperdraft:table:left')!) as object)).toEqual(['hearthstone']);
    expect(box('hearthstone').getByRole('link', { name: 'Continue Nine Fires' })).toBeInTheDocument();
  });
});

describe('which card games have a box', () => {
  it('has a place for every game with a board', () => {
    const boards = Object.keys(import.meta.glob('../table/games/*/index.tsx')).map((path) => path.split('/')[3]);
    expect(CARD_GAMES.map((g) => g.id)).toEqual(expect.arrayContaining(boards));
  });

  it('leaves out one that is still being built', () => {
    expect(boxes((id) => ['cats', 'pokemon', 'kindling'].includes(id)).map((g) => g.id)).toEqual(['kindling', 'pokemon', 'cats']);
    expect(CARD_GAMES.slice(0, 3).map((g) => g.id)).toEqual(['kindling', 'pokemon', 'cats']);
  });

  // The Mac session for the owner, 2026-12-23: Pokemon beside Kindling; the row moves when there are more than four.
  it('begins the row on the front page with Kindling and Pokémon, and lets one push it along; the card games alone stand all at once', () => {
    const front = open(<ShelfPage />);
    const row = front.container.querySelector('.shelf-row')!;
    expect([...row.querySelectorAll('article')].slice(0, 2).map((a) => (a as HTMLElement).dataset.testid)).toEqual(['shelf-kindling', 'shelf-pokemon']);
    expect(screen.getByRole('button', { name: 'Further along the row' })).toBeInTheDocument();
    front.unmount();
    expect(open(<CardShelfPage />).container.querySelector('.shelf-row')).toBeNull();
  });
});
