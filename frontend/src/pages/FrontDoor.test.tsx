import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../App';
import { LAB_ENGINES } from '../components/lab/engineMeta';
import { SHELF_URL } from '../roguelike/games';
import { FrontDoor } from './FrontDoor';

/** The list the site's build writes (scripts/roguelike/games-json.mjs), trimmed to what the shelf reads. */
const HER_MARK = {
  id: 'four-dollars',
  title: 'Her Mark',
  hook: "Harrow, 1931. A laundress who can't read brings an ex-cop the paper that sold her daughter. His name is on it. A noir detective deckbuilder.",
  formerly: [],
  cover: 'cover.webp',
  difficulties: ['regular', 'hard'],
  screen: { width: 615, height: 461 },
  saveKey: 'yard.noir.save',
  note: 'Early access, still being tuned',
  wiki: true,
};
const SECOND = { ...HER_MARK, id: 'delve', title: 'The Buried Sun', hook: '*Somebody* buried the sun.', cover: null, screen: null, note: null, saveKey: 'yard.delve.save', wiki: false };
const herMark = { href: '/roguelike/four-dollars/' };

/** What the served build publishes as save-format.json (yard/packages/client/scripts/save-format.ts). */
const FORMAT = { key: 'yard.noir.save', v: 1, schema: 9, contentHash: '8b1b53b9e7b215a3' };

/** A YARD save as the client writes it (save.ts Envelope), trimmed to what the shelf reads. */
function yardSave(screenName: string, contentHash = FORMAT.contentHash): string {
  return JSON.stringify({
    v: 1,
    schema: FORMAT.schema,
    contentHash,
    state: { run: { day: 3, hp: 40 }, screen: { screen: screenName } },
  });
}

let served: Record<string, unknown> = {};
/** URLs whose request fails as an unreachable server's does: no answer at all. */
let unreachable = new Set<string>();
const fetchMock = vi.fn(async (url: RequestInfo | URL) => {
  if (unreachable.has(String(url))) throw new TypeError('Failed to fetch');
  const body = served[String(url)];
  return body === undefined ? new Response('not found', { status: 404 }) : Response.json(body);
});

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<FrontDoor />} />
        <Route path="/draft" element={<div data-testid="the-rack">rack</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

/** Every link on the page, in reading order. */
const links = () => Array.from(document.querySelectorAll('a'));
const lastLink = () => links()[links().length - 1];

/** Whether `a` comes before `b` in the page. */
const before = (a: Element, b: Element) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

// happy-dom's localStorage is a bare object under this Node (see discoveryStore.test.ts): install a real one.
beforeEach(() => {
  const store = new Map<string, string>();
  const shim: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key) => store.get(key) ?? null,
    key: (i) => Array.from(store.keys())[i] ?? null,
    removeItem: (key) => {
      store.delete(key);
    },
    setItem: (key, value) => {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(window, 'localStorage', { value: shim, configurable: true, writable: true });
  served = { [SHELF_URL]: { games: [HER_MARK] }, [`${herMark.href}save-format.json`]: FORMAT };
  unreachable = new Set();
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('FrontDoor', () => {
  // owner 2026-12-19: "show the roguelikes first and foremost because they're new, and then at the end there's a link
  // to the traditional deckbuilders!"
  it('leads with the roguelikes and links the card games without promotional copy', () => {
    renderAt('/');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Roguelike deckbuilders');
    expect(screen.queryByText(/cabinet|first-time play|no signup|door 0/i)).toBeNull();
    const draft = screen.getByTestId('door-draft');
    expect(draft.getAttribute('href')).toBe('/draft');
    expect(draft).toHaveTextContent('Traditional deckbuilders');
    expect(draft).toHaveTextContent(`${LAB_ENGINES.length} games`);
    expect(draft).toHaveTextContent('against a bot');
    expect(screen.getByText(/solo run/)).toBeInTheDocument();
    expect(screen.queryByTestId('door-draft-last')).toBeNull();
  });

  it('shows each game on the shelf by the title, hook and cover its list gives', async () => {
    renderAt('/');
    const herMarkRow = await screen.findByTestId('shelf-four-dollars');
    expect(herMarkRow).toHaveTextContent('Her Mark');
    expect(herMarkRow).toHaveTextContent(HER_MARK.hook);
    expect(screen.getByTestId('shelf-four-dollars-play')).toHaveTextContent('Play →');
    expect(herMarkRow.querySelector('img')?.getAttribute('src')).toBe('/roguelike/four-dollars/cover.webp');
  });

  it('shows every game the server lists, in its order, and the link to the card games after the last of them', async () => {
    served[SHELF_URL] = { games: [HER_MARK, SECOND] };
    renderAt('/');
    const second = await screen.findByTestId('shelf-delve');
    const first = screen.getByTestId('shelf-four-dollars');
    const draft = screen.getByTestId('door-draft');
    expect(screen.getAllByRole('article')).toEqual([first, second]);
    expect(before(screen.getByRole('heading', { level: 1 }), first)).toBe(true);
    expect(before(second, draft)).toBe(true);
    // The one link to the rack is the page's last link, and the only one.
    expect(lastLink()).toBe(draft);
    expect(links().filter((a) => a.getAttribute('href') === '/draft')).toEqual([draft]);
    // A game with no cover: its title on a plain plate.
    expect(second.querySelector('img')).toBeNull();
  });

  it('keeps the link to the card games when the list is empty', async () => {
    served[SHELF_URL] = { games: [] };
    renderAt('/');
    expect(await screen.findByRole('status')).toHaveTextContent('No games available.');
    fireEvent.click(screen.getByTestId('door-draft'));
    expect(screen.getByTestId('the-rack')).toBeInTheDocument();
  });

  it('keeps the link to the card games when the list cannot be read', async () => {
    served = {};
    const { unmount } = renderAt('/');
    expect(await screen.findByTestId('shelf-failed')).toBeInTheDocument();
    expect(lastLink()).toBe(screen.getByTestId('door-draft'));
    unmount();

    unreachable.add(SHELF_URL);
    renderAt('/');
    expect(await screen.findByTestId('shelf-failed')).toHaveTextContent('Couldn’t load games. Reload the page to try again.');
    fireEvent.click(screen.getByTestId('door-draft'));
    expect(screen.getByTestId('the-rack')).toBeInTheDocument();
  });

  it('Draft opens the rack and is marked "Last visited" on the next visit', async () => {
    const { unmount } = renderAt('/');
    fireEvent.click(screen.getByTestId('door-draft'));
    expect(screen.getByTestId('the-rack')).toBeInTheDocument();
    unmount();

    renderAt('/');
    expect(screen.getByTestId('door-draft-last')).toBeInTheDocument();
    await screen.findByTestId('shelf-four-dollars');
    expect(screen.queryByTestId('shelf-four-dollars-last')).toBeNull();
  });

  // The link sits after every game, so a visitor taps it far down the page; the rack must not open as far down.
  it('opens the rack at its top from the link at the end of the page, and Back leaves the place to the browser', async () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    await screen.findByTestId('shelf-four-dollars');
    const doorEntry: unknown = window.history.state;
    window.scrollTo(0, 1800);
    expect(window.scrollY).toBe(1800);

    fireEvent.click(screen.getByTestId('door-draft'));
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Choose a card game');
    expect(window.location.pathname).toBe('/draft');
    expect(window.scrollY).toBe(0);

    // Back is the browser's: it puts the visitor where they were, so the page is not sent to its top. happy-dom does
    // not walk its history, so this does what a browser's Back does: the door's entry comes back and popstate fires.
    window.scrollTo(0, 600);
    window.history.replaceState(doorEntry, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate', { state: doorEntry }));
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Roguelike deckbuilders'));
    expect(window.location.pathname).toBe('/');
    expect(window.scrollY).toBe(600);
  });

  // owner 2026-12-09 (BRIEF 5.21): "a whole selection screen at the beginning (fine with multiple games but I can't
  // play block world yet)". Each game opens straight from the front door, with no page between, one game or several.
  it('opens each game on the shelf straight from the front door', async () => {
    const { unmount } = renderAt('/');
    expect((await screen.findByTestId('shelf-four-dollars-play')).getAttribute('href')).toBe('/roguelike/four-dollars/');
    unmount();

    served[SHELF_URL] = { games: [HER_MARK, SECOND] };
    renderAt('/');
    expect((await screen.findByTestId('shelf-delve-play')).getAttribute('href')).toBe('/roguelike/delve/');
    expect(screen.getByTestId('shelf-four-dollars-play').getAttribute('href')).toBe('/roguelike/four-dollars/');
  });

  it('marks the game played last time "Last visited", and only it', async () => {
    served[SHELF_URL] = { games: [HER_MARK, SECOND] };
    const { unmount } = renderAt('/');
    fireEvent.click(await screen.findByTestId('shelf-delve-play'));
    unmount();

    renderAt('/');
    expect(await screen.findByTestId('shelf-delve-last')).toHaveTextContent('Last visited');
    expect(screen.queryByTestId('shelf-four-dollars-last')).toBeNull();
    expect(screen.queryByTestId('door-draft-last')).toBeNull();
  });

  it('reads a door remembered by the two-door page as nothing to mark', async () => {
    window.localStorage.setItem('hd.door', 'roguelike');
    renderAt('/');
    await screen.findByTestId('shelf-four-dollars');
    expect(screen.queryByTestId('shelf-four-dollars-last')).toBeNull();
    expect(screen.queryByTestId('door-draft-last')).toBeNull();
  });

  it("the shelf's old address opens the front door", async () => {
    window.history.pushState({}, '', '/roguelike/');
    render(<App />);
    expect(await screen.findByTestId('shelf-four-dollars')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Roguelike deckbuilders');
    expect(window.location.pathname).toBe('/');
  });

  it('says a run is in progress only while the saved run is not over', async () => {
    window.localStorage.setItem(FORMAT.key, yardSave('board'));
    const { unmount } = renderAt('/');
    await waitFor(() => expect(screen.getByTestId('shelf-four-dollars-play')).toHaveTextContent('Continue →'));
    unmount();

    window.localStorage.setItem(FORMAT.key, yardSave('over'));
    renderAt('/');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
    expect(screen.getByTestId('shelf-four-dollars-play')).toHaveTextContent('Play →');
  });

  // The look (docs/design/front-door-look.md, defect 1): after a deploy that changed the game's content, the door
  // promised a run the game then refused as "from another build".
  it('promises no run the served build will refuse', async () => {
    window.localStorage.setItem(FORMAT.key, yardSave('board', 'the-build-before'));
    renderAt('/');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.getByTestId('shelf-four-dollars-play')).toHaveTextContent('Play →');
  });

  // The one-tuning check, 2026-12-08: the game continues a run of a tuning it retired (written at an older schema,
  // under that tuning's hash), and the door said Play over it.
  it('promises a run of a tuning the served build lists as retired', async () => {
    served[`${herMark.href}save-format.json`] = { ...FORMAT, retired: ['a-retired-tuning'] };
    window.localStorage.setItem(FORMAT.key, JSON.stringify({ ...JSON.parse(yardSave('board', 'a-retired-tuning')), schema: FORMAT.schema - 1 }));
    renderAt('/');
    await waitFor(() => expect(screen.getByTestId('shelf-four-dollars-play')).toHaveTextContent('Continue →'));
  });

  it('ignores a save it cannot read, and a game whose build is not served', async () => {
    window.localStorage.setItem(FORMAT.key, '{not json');
    const { unmount } = renderAt('/');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.getByTestId('shelf-four-dollars-play')).toHaveTextContent('Play →');
    unmount();

    window.localStorage.setItem(FORMAT.key, yardSave('board'));
    served = { [SHELF_URL]: { games: [HER_MARK] } };
    renderAt('/');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.getByTestId('shelf-four-dollars-play')).toHaveTextContent('Play →');
  });
});

describe('Shelf, on the front door', () => {
  it('lists every game the server lists, in its order, each with what it is and where it is played', async () => {
    served[SHELF_URL] = { games: [HER_MARK, SECOND] };
    renderAt('/');
    const first = await screen.findByTestId('shelf-four-dollars');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Roguelike deckbuilders');
    expect(screen.queryByText(/workbench|lose, learn|first-time play/i)).toBeNull();
    expect(screen.getAllByRole('article')).toEqual([first, screen.getByTestId('shelf-delve')]);
    expect(first.textContent).toContain(HER_MARK.hook);
    expect(first.textContent).toContain(HER_MARK.note);
    expect(first.querySelector('img')?.getAttribute('src')).toBe('/roguelike/four-dollars/cover.webp');
    expect(screen.getByTestId('shelf-four-dollars-difficulties').textContent).toBe('Regular · Hard');
    expect(first.textContent).not.toMatch(/needs a window|plays in your browser|saves on this device/i);
    expect(screen.getByTestId('shelf-four-dollars-play').getAttribute('href')).toBe('/roguelike/four-dollars/');
    expect(first.textContent).not.toContain('runs recorded without a name');

    const second = screen.getByTestId('shelf-delve');
    expect(second.textContent).toContain('The Buried Sun');
    expect(second.querySelector('em')?.textContent).toBe('Somebody');
    expect(second.textContent).toContain('Somebody buried the sun.');
    expect(second.querySelector('img')).toBeNull();
    expect(screen.queryByTestId('shelf-delve-screen')).toBeNull();
    expect(screen.getByTestId('shelf-delve-play').getAttribute('href')).toBe('/roguelike/delve/');
    // site2, 2026-12-08: a game with no rules wiki showed a "Rules wiki" link that answered 404.
    expect(screen.getByTestId('shelf-four-dollars-wiki').getAttribute('href')).toBe('/roguelike/four-dollars/wiki/index.html');
    expect(screen.queryByTestId('shelf-delve-wiki')).toBeNull();
  });

  // A game drawn by the shell (yard/packages/shell) keeps its save under its own id, in the shell's envelope (version
  // 2), and its build publishes that format beside its page (yard/harness/cmd/shelf-build.ts).
  it("offers to continue a run of a game on the shell, read by its own save format", async () => {
    const format = { key: 'yard.delve.save', v: 2, schema: 9, contentHash: 'delve-hash' };
    served[SHELF_URL] = { games: [HER_MARK, SECOND] };
    served['/roguelike/delve/save-format.json'] = format;
    window.localStorage.setItem(format.key, JSON.stringify({ v: 2, game: 'delve', schema: 9, contentHash: 'delve-hash', state: { run: { day: 1 }, screen: { screen: 'encounter' } } }));
    renderAt('/');
    await waitFor(() => expect(screen.getByTestId('shelf-delve-play').textContent).toMatch(/continue/i));
    expect(screen.getByTestId('shelf-four-dollars-play').textContent).toMatch(/^play/i);
  });

  it('says so when the list cannot be read', async () => {
    served = {};
    renderAt('/');
    expect(await screen.findByTestId('shelf-failed')).toHaveTextContent('Couldn’t load games. Reload the page to try again.');
  });

  it('distinguishes an empty list from a failed request', async () => {
    served[SHELF_URL] = { games: [] };
    renderAt('/');
    expect(await screen.findByRole('status')).toHaveTextContent('No games available.');
    expect(screen.queryByTestId('shelf-failed')).toBeNull();
  });

  it('offers to continue a run in progress, and only one this build will load', async () => {
    const { unmount } = renderAt('/');
    expect((await screen.findByTestId('shelf-four-dollars-play')).textContent).toMatch(/^play/i);
    unmount();

    window.localStorage.setItem(FORMAT.key, yardSave('encounter'));
    const second = renderAt('/');
    await waitFor(() => expect(screen.getByTestId('shelf-four-dollars-play').textContent).toMatch(/continue/i));
    second.unmount();

    window.localStorage.setItem(FORMAT.key, yardSave('encounter', 'the-build-before'));
    renderAt('/');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(6));
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.getByTestId('shelf-four-dollars-play').textContent).toMatch(/^play/i);
  });
});
