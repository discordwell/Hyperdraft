import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';

import { LAB_ENGINES } from '../components/lab/engineMeta';
import { SHELF } from '../roguelike/shelf';
import { FrontDoor } from './FrontDoor';
import { Shelf } from './Shelf';

const fourDollars = SHELF.find((g) => g.id === 'four-dollars')!;

/** A YARD save as the client writes it (save.ts Envelope), trimmed to what the shelf reads. */
function yardSave(screenName: string): string {
  return JSON.stringify({ v: 1, state: { run: { day: 3, hp: 40 }, screen: { screen: screenName } } });
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<FrontDoor />} />
        <Route path="/draft" element={<div data-testid="the-rack">rack</div>} />
        <Route path="/roguelike" element={<Shelf />} />
      </Routes>
    </MemoryRouter>,
  );
}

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
});

describe('FrontDoor', () => {
  it('asks one question with two doors, each counting what is behind it', () => {
    renderAt('/');

    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/what are we playing tonight\?/i);
    const draft = screen.getByTestId('door-draft');
    const roguelike = screen.getByTestId('door-roguelike');
    expect(draft.getAttribute('href')).toBe('/draft');
    expect(roguelike.getAttribute('href')).toBe('/roguelike');
    expect(draft.textContent).toContain(`${LAB_ENGINES.length} games on the rack`);
    expect(roguelike.textContent).toContain(`${SHELF.length} game`);
    expect(roguelike.querySelector('img')?.getAttribute('src')).toBe(SHELF[0].cover);
    expect(screen.queryByTestId('door-draft-last')).toBeNull();
    expect(screen.queryByTestId('door-roguelike-last')).toBeNull();
  });

  it('Draft opens the rack and is marked "Last time" on the next visit', () => {
    const { unmount } = renderAt('/');
    fireEvent.click(screen.getByTestId('door-draft'));
    expect(screen.getByTestId('the-rack')).toBeInTheDocument();
    unmount();

    renderAt('/');
    expect(screen.getByTestId('door-draft-last')).toBeInTheDocument();
    expect(screen.queryByTestId('door-roguelike-last')).toBeNull();
  });

  it('Roguelike opens the shelf, and the shelf leads back to the door', () => {
    renderAt('/');
    fireEvent.click(screen.getByTestId('door-roguelike'));
    expect(screen.getByTestId('shelf-four-dollars')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('shelf-back'));
    expect(screen.getByTestId('door-roguelike-last')).toBeInTheDocument();
  });

  it('says a run is in progress only while the saved run is not over', () => {
    window.localStorage.setItem(fourDollars.saveKey, yardSave('board'));
    const { unmount } = renderAt('/');
    expect(screen.getByTestId('door-roguelike-note').textContent).toMatch(/four dollars: run in progress/i);
    unmount();

    window.localStorage.setItem(fourDollars.saveKey, yardSave('over'));
    renderAt('/');
    expect(screen.queryByTestId('door-roguelike-note')).toBeNull();
  });

  it('ignores a save it cannot read', () => {
    window.localStorage.setItem(fourDollars.saveKey, '{not json');
    renderAt('/');
    expect(screen.queryByTestId('door-roguelike-note')).toBeNull();
  });
});

describe('Shelf', () => {
  it('lists every registered game with its state and a link to where it is played', () => {
    renderAt('/roguelike');
    for (const game of SHELF) {
      const row = screen.getByTestId(`shelf-${game.id}`);
      expect(row.textContent).toContain(game.title);
      expect(row.textContent).toContain(game.state);
      expect(screen.getByTestId(`shelf-${game.id}-screen`).textContent).toBe(game.screen);
      expect(screen.getByTestId(`shelf-${game.id}-play`).getAttribute('href')).toBe(game.href);
    }
  });

  it('offers to continue a run in progress', () => {
    renderAt('/roguelike');
    expect(screen.getByTestId('shelf-four-dollars-play').textContent).toMatch(/^play/i);

    window.localStorage.setItem(fourDollars.saveKey, yardSave('encounter'));
    renderAt('/roguelike');
    expect(screen.getAllByTestId('shelf-four-dollars-play')[1].textContent).toMatch(/continue/i);
  });
});
