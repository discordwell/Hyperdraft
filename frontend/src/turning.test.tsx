import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { needs, turnsBehind, turnTo, useCovered, useTurningLinks } from './turning';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string; readdirSync(path: string, how: { recursive: true; encoding: 'utf8' }): string[] } };
const fs = process.getBuiltinModule('fs');

vi.mock('./anew', () => ({ newer: () => Promise.resolve(false) }));

let bring: () => void;
let asked = 0;
needs(/^\/slow\/(\w+)$/, () => new Promise<void>((then) => {
  asked += 1;
  bring = then;
}));
needs(/^\/broken$/, () => Promise.reject(new Error('gone')));

const later = (ms = 30) => act(() => new Promise<void>((then) => setTimeout(then, ms)));
const Told = ({ page }: { page: string }) => <p>{`${page}: ${useCovered() ? 'behind it' : 'seen'}`}</p>;
const doc = document as unknown as { startViewTransition?: unknown };

beforeEach(() => {
  asked = 0;
  history.replaceState(null, '', '/here');
});
afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
  delete doc.startViewTransition;
});

describe('from page to page', () => {
  it('stays on this page until what the next one needs is here', async () => {
    const go = vi.fn();
    void turnTo('/slow/one', go);
    await later();
    expect(go).not.toHaveBeenCalled();
    bring();
    await later();
    expect(go).toHaveBeenCalledTimes(1);
  });

  it('does not take along who has gone elsewhere in the meantime', async () => {
    const go = vi.fn(), other = vi.fn();
    void turnTo('/slow/two', go);
    void turnTo('/quick', other);
    await later();
    bring();
    await later();
    expect(other).toHaveBeenCalledTimes(1);
    expect(go).not.toHaveBeenCalled();
  });

  it('goes even when what it needs cannot be fetched: the page itself says so', async () => {
    const go = vi.fn();
    await turnTo('/broken', go);
    expect(go).toHaveBeenCalledTimes(1);
  });

  it('keeps the old page over the new one until that has arrived', async () => {
    const skip = vi.fn();
    doc.startViewTransition = (update: () => Promise<void>) => {
      const ready = update();
      return { ready, finished: ready, skipTransition: skip };
    };
    document.documentElement.animate = vi.fn(() => ({ finished: Promise.resolve(), cancel: () => {} })) as never;
    const board = document.createElement('div');
    board.setAttribute('data-arriving', '');
    render(<Told page="door" />);
    void turnTo('/quick', () => {
      document.body.append(board);
      render(<Told page="match" />); // it began to deal and to tell behind the door (2026-12-23)
    });
    await later(300);
    expect(board.isConnected).toBe(true);
    expect(skip).not.toHaveBeenCalled();
    expect(screen.getByText('match: behind it')).toBeInTheDocument();
    expect(screen.getByText('door: seen')).toBeInTheDocument(); // the deck was taken off the table before the picture of it was made: "Play Ada" on an empty cloth (2026-12-24)
    board.removeAttribute('data-arriving');
    await later(100);
    expect(skip).toHaveBeenCalledTimes(1);
    expect(screen.getByText('match: seen')).toBeInTheDocument();
  });

  // Nine Fires' door opened as a dark wall with three buttons, and its windows came up to a second later (2026-12-24).
  it('does not open onto what a worker still paints for it, and leaves the pressed box marked until then', async () => {
    let ready: Promise<void> | null = null, opened = false;
    doc.startViewTransition = (update: () => Promise<void>) => {
      expect(box).toHaveAttribute('data-going'); // so it is in the picture of the old page
      ready = update().then(() => { opened = true; });
      return { ready, finished: ready, skipTransition: () => {} };
    };
    document.documentElement.animate = vi.fn(() => ({ finished: Promise.resolve(), cancel: () => {} })) as never;
    const box = document.createElement('a'), door = document.createElement('div');
    door.setAttribute('data-arriving', 'unseen');
    void turnTo('/quick', () => document.body.append(door), box);
    await later(300);
    expect([door.isConnected, opened]).toEqual([true, false]);
    door.removeAttribute('data-arriving');
    await later(100);
    expect(opened).toBe(true);
    expect(box).not.toHaveAttribute('data-going');
  });

  // A `lazy` picture is fetched when the page is next drawn, and the covered page is not: every way to a wiki stood still for the 0.7 s a picture may take (2026-12-24).
  it('fetches the pictures in sight at once, also those that would wait to be drawn', async () => {
    const how: string[] = [];
    const page = document.createElement('div'), img = Object.assign(new Image(), { src: '/pic/bolt.jpg', loading: 'lazy', decode: async () => void how.push(img.loading) });
    img.getBoundingClientRect = () => new DOMRect(0, 0, 50, 50);
    page.append(img);
    doc.startViewTransition = (update: () => Promise<void>) => {
      const ready = update();
      return { ready, finished: ready, skipTransition: () => {} };
    };
    document.documentElement.animate = vi.fn(() => ({ finished: Promise.resolve(), cancel: () => {} })) as never;
    void turnTo('/quick', () => document.body.append(page));
    await later(300);
    expect(how[0]).toBe('eager');
  });

  // Minecraft's figures, title and boards stood over the other boxes of the shelf for 0.3 s while its land still grew (critic 14i, 2026-12-25).
  it.each([
    ['opens a door that is one picture from edge to edge as that, with all that is on it', 0, ['.t-door: page-picture']],
    ['lays the words of a door over its picture where that is another size', 40, ['.t-door-picture: page-picture', '.t-door-foot: page-words-1']],
  ])('%s', async (_, top, expected) => {
    const page = document.createElement('div'), place = (el: Element, box: DOMRect) => { el.getBoundingClientRect = () => box; };
    page.innerHTML = '<div class="shelf-box"><i class="shelf-picture"></i><a>Play</a></div>';
    document.body.append(page);
    place(page.querySelector('.shelf-picture')!, new DOMRect(50, 50, 137, 87));
    let named: string[] = [];
    doc.startViewTransition = (update: () => Promise<void>) => {
      const ready = update().then(() => {
        named = [...page.querySelectorAll<HTMLElement>('*')].flatMap((el) => (el.style.getPropertyValue('view-transition-name') ? [`.${el.className}: ${el.style.getPropertyValue('view-transition-name')}`] : []));
      });
      return { ready, finished: ready, skipTransition: () => {} };
    };
    document.documentElement.animate = vi.fn(() => ({ finished: Promise.resolve(), cancel: () => {} })) as never;
    void turnTo('/draft/quick', () => {
      page.innerHTML = '<main class="t-door"><div class="t-door-picture"></div><div class="t-door-foot"></div></main>';
      place(page.querySelector('.t-door')!, new DOMRect(0, 0, 1728, 934));
      place(page.querySelector('.t-door-picture')!, new DOMRect(0, top, 1728, 934 - top));
    }, page.querySelector('a'));
    await later(400);
    expect(named).toEqual(expected);
    expect(page.querySelector('[style*=page-]')).toBeNull();
  });

  // The picture was let go when the shelf had faded, halfway on its way to the door, and jumped there (2026-12-23).
  it('lets a picture of the shelf open all the way into its door', async () => {
    const skip = vi.fn();
    doc.startViewTransition = (update: () => Promise<void>) => {
      const ready = update();
      return { ready, finished: ready, skipTransition: skip };
    };
    document.documentElement.animate = vi.fn(() => ({ finished: Promise.resolve(), cancel: () => {} })) as never;
    let open = () => {};
    const had = document.getAnimations;
    document.getAnimations = () => [{ effect: { pseudoElement: '::view-transition-group(page-picture)' }, finished: new Promise<void>((then) => { open = then; }) }] as never;
    void turnTo('/quick', () => {});
    await later(500);
    expect(skip).not.toHaveBeenCalled();
    open();
    await later(20);
    expect(skip).toHaveBeenCalledTimes(1);
    document.getAnimations = had;
  });

  // Clankers' crane said that it was arriving until its robots were gone, and began only when it could be seen: the door stood frozen for 1.5 s at every match (2026-12-25).
  it('waits for nobody who waits for it: who begins when he can be seen says `data-begins`, and not that he is arriving', () => {
    const all = 'src/table/games', both = fs.readdirSync(all, { recursive: true, encoding: 'utf8' }).filter((path) => {
      if (!/\.tsx?$/.test(path) || /\.test\./.test(path)) return false;
      const text = fs.readFileSync(`${all}/${path}`, 'utf8');
      return /data-arriving|dataset\.arriving/.test(text) && /useCovered\(|t-covered/.test(text);
    });
    // These paint, seen or not, and take it away as soon as they stand; only what they begin with waits for the page.
    expect(both.sort()).toEqual(['depths/Board.tsx', 'depths/scene/stage.ts', 'minecraft/World.tsx']);
  });

  it('turns behind a curtain that a game has closed: not before it is shut, and with no picture of the old page', async () => {
    const pictured = vi.fn(), board = document.createElement('div'), go = vi.fn(() => {
      document.body.append(board);
      render(<Told page="match" />);
    });
    doc.startViewTransition = pictured;
    board.setAttribute('data-arriving', '');
    let shut = () => {};
    turnsBehind(new Promise<void>((then) => { shut = then; }));
    void turnTo('/quick', go);
    await later(100);
    expect(go).not.toHaveBeenCalled();
    shut();
    await later(20);
    expect(go).toHaveBeenCalledTimes(1);
    await later(1700); // a slow machine is given longer than behind the picture of a page: a curtain opened on a blank table (2026-12-24)
    expect(screen.getByText('match: behind it')).toBeInTheDocument();
    board.removeAttribute('data-arriving');
    await later(60);
    expect(screen.getByText('match: seen')).toBeInTheDocument();
    expect(pictured).not.toHaveBeenCalled();
    turnsBehind(null);
  });

  it('fetches where a link leads as soon as it is pointed at, once, and leaves a new tab to the browser', async () => {
    const Page = () => {
      useTurningLinks();
      return <Link to="/slow/three">There</Link>;
    };
    render(<MemoryRouter><Page /></MemoryRouter>);
    const link = screen.getByText('There');
    fireEvent.pointerOver(link);
    fireEvent.pointerDown(link);
    expect(asked).toBe(1);
    // A plain press is ours, one with a key held is the browser's (jsdom would go there: it is stopped behind us).
    const stop = vi.fn((e: Event) => e.preventDefault());
    link.addEventListener('click', stop);
    expect(fireEvent.click(link, { metaKey: true })).toBe(false);
    expect(stop.mock.calls[0]![0].defaultPrevented).toBe(true);
    bring();
    await later();
  });
});
