/** From page to page: the old one stays until the new one stands. Every test names what went wrong, and when (December 2026). */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { needs, turnsBehind, turnTo, useCovered, useTurningLinks } from './turning';
import { later } from './test/table';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string; readdirSync(path: string, how: { recursive: true; encoding: 'utf8' }): string[] } };
const fs = process.getBuiltinModule('fs');
vi.mock('./anew', async (whole) => ({ ...(await whole<object>()), newer: () => Promise.resolve(false) }));

let bring: () => void, asked = 0;
needs(/^\/slow\/(\w+)$/, () => new Promise<void>((then) => {
  asked += 1;
  bring = then;
}));
needs(/^\/broken$/, () => Promise.reject(new Error('gone')));
const Told = ({ page }: { page: string }) => <p>{`${page}: ${useCovered() ? 'behind it' : 'seen'}`}</p>;
const doc = document as unknown as { startViewTransition?: unknown };
/** A browser that lays a picture of the old page over the new one: it is `taken`, the new page is `seen`; the answer is called when it is let go. */
function pictures(seen = () => {}, taken = () => {}) {
  const skip = vi.fn();
  doc.startViewTransition = (update: () => Promise<void>) => {
    taken();
    const ready = update().then(seen);
    return { ready, finished: ready, skipTransition: skip };
  };
  document.documentElement.animate = vi.fn(() => ({ finished: Promise.resolve(), cancel: () => {} })) as never;
  return skip;
}
const arriving = (how = '') => {
  const board = document.createElement('div');
  board.setAttribute('data-arriving', how);
  return board;
};

beforeEach(() => {
  asked = 0;
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'] });
  history.replaceState(null, '', '/here');
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  document.body.innerHTML = '';
  delete doc.startViewTransition;
});

it('stays until what the next page needs is here, goes also when that cannot be fetched, and takes nobody along who has gone elsewhere', async () => {
  const [one, two, quick, broken] = [vi.fn(), vi.fn(), vi.fn(), vi.fn()];
  void turnTo('/slow/one', one);
  await later();
  expect(one).not.toHaveBeenCalled();
  bring();
  await later();
  expect(one).toHaveBeenCalledOnce();
  void turnTo('/slow/two', two);
  void turnTo('/quick', quick);
  await later();
  bring();
  await later();
  expect([quick.mock.calls.length, two.mock.calls.length]).toEqual([1, 0]);
  void turnTo('/broken', broken);
  await later();
  expect(broken).toHaveBeenCalledOnce();
});

// 23: a match began to deal and to tell behind the door. 24: the deck was taken off the table before the picture of it was made: "Play Ada" on an empty cloth.
it('keeps the old page over the new one until that has arrived', async () => {
  const skip = pictures(), board = arriving();
  render(<Told page="door" />);
  void turnTo('/quick', () => {
    document.body.append(board);
    render(<Told page="match" />);
  });
  await later(300);
  expect([board.isConnected, skip.mock.calls.length]).toEqual([true, 0]);
  for (const words of ['match: behind it', 'door: seen']) expect(screen.getByText(words)).toBeInTheDocument();
  board.removeAttribute('data-arriving');
  await later();
  expect(skip).toHaveBeenCalledOnce();
  expect(screen.getByText('match: seen')).toBeInTheDocument();
});

// 24: Nine Fires' door opened as a dark wall with three buttons, and its windows came up to a second later.
it('does not open onto what a worker still paints for it, and leaves the pressed box marked until then', async () => {
  let opened = false, marked = false;
  const box = document.createElement('a'), door = arriving('unseen');
  pictures(() => { opened = true; }, () => { marked = box.hasAttribute('data-going'); });
  void turnTo('/quick', () => document.body.append(door), box);
  await later(300);
  expect([door.isConnected, opened, marked]).toEqual([true, false, true]);
  door.removeAttribute('data-arriving');
  await later();
  expect([opened, box.hasAttribute('data-going')]).toEqual([true, false]);
});

// 24: a `lazy` picture is fetched when the page is next drawn, and the covered page is not: every way to a wiki stood still for as long as a picture may take.
it('fetches the pictures in sight at once, also those that would wait to be drawn', async () => {
  const how: string[] = [], page = document.createElement('div'), img = Object.assign(new Image(), { src: '/pic/bolt.jpg', loading: 'lazy', decode: async () => void how.push(img.loading) });
  img.getBoundingClientRect = () => new DOMRect(0, 0, 50, 50);
  page.append(img);
  pictures();
  void turnTo('/quick', () => document.body.append(page));
  await later();
  expect(how[0]).toBe('eager');
});

// 23: the picture was let go when the shelf had faded, halfway on its way to the door, and jumped there.
it('lets a picture of the shelf open all the way into its door', async () => {
  const skip = pictures(), had = document.getAnimations;
  let open = () => {};
  document.getAnimations = () => [{ effect: { pseudoElement: '::view-transition-group(page-picture)' }, finished: new Promise<void>((then) => { open = then; }) }] as never;
  void turnTo('/quick', () => {});
  await later(500);
  expect(skip).not.toHaveBeenCalled();
  open();
  await later();
  expect(skip).toHaveBeenCalledOnce();
  document.getAnimations = had;
});

// 25: Clankers' crane said that it was arriving until its robots were gone, and began only when it could be seen: the door stood frozen at every match.
it('waits for nobody who waits for it: who begins when he can be seen says `data-begins`, and not that he is arriving', () => {
  const all = 'src/table/games', both = fs.readdirSync(all, { recursive: true, encoding: 'utf8' }).filter((path) => {
    const text = /\.tsx?$/.test(path) && !/\.test\./.test(path) ? fs.readFileSync(`${all}/${path}`, 'utf8') : '';
    return /data-arriving|dataset\.arriving/.test(text) && /useCovered\(|t-covered/.test(text);
  });
  // These paint, seen or not, and take it away as soon as they stand; only what they begin with waits for the page.
  expect(both.sort()).toEqual(['depths/Board.tsx', 'depths/scene/stage.ts', 'minecraft/World.tsx']);
});

// 24: a curtain that a game had closed opened on a blank table.
it('turns behind a curtain that a game has closed: not before it is shut, and it stays shut until the table stands', async () => {
  const board = arriving(), go = vi.fn(() => {
    document.body.append(board);
    render(<Told page="match" />);
  });
  let shut = () => {};
  turnsBehind(new Promise<void>((then) => { shut = then; }));
  void turnTo('/quick', go);
  await later();
  expect(go).not.toHaveBeenCalled();
  shut();
  await later(1700);
  expect(go).toHaveBeenCalledOnce();
  expect(screen.getByText('match: behind it')).toBeInTheDocument();
  board.removeAttribute('data-arriving');
  await later();
  expect(screen.getByText('match: seen')).toBeInTheDocument();
  turnsBehind(null);
});

it('fetches where a link leads as soon as it is pointed at, once, and leaves a new tab to the browser', async () => {
  const Page = () => { useTurningLinks(); return <Link to="/slow/three">There</Link>; };
  render(<MemoryRouter><Page /></MemoryRouter>);
  const link = screen.getByText('There'), ours: boolean[] = [];
  fireEvent.pointerOver(link);
  fireEvent.pointerDown(link);
  expect(asked).toBe(1);
  link.addEventListener('click', (e) => { ours.push(e.defaultPrevented); e.preventDefault(); });
  for (const metaKey of [true, false]) fireEvent.click(link, { metaKey });
  expect(ours).toEqual([false, true]);
  bring();
  await later();
});
