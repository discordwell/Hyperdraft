import { afterEach, expect, it, vi } from 'vitest';
import type { Play } from '../here';
import { comesFrom, comesUp } from './shown';

afterEach(() => { document.body.innerHTML = ''; vi.restoreAllMocks(); });

const at = (el: Element, left: number, top: number, width: number, height: number) => { el.getBoundingClientRect = () => new DOMRect(left, top, width, height); };
const play = (things: Record<string, Element>, let_go: Play['landed']['current'] = null) => ({ el: (key: string) => things[key] ?? null, landed: { current: let_go }, board: { cards: { b: {} }, foe: { graveyard: ['b'] } } }) as unknown as Pick<Play, 'el' | 'landed' | 'board'>;

it('a card held up comes from where it was let go, else from where it lies, else with its back up from the hand that plays it', () => {
  document.body.innerHTML = '<i id="lies"></i><div class="t-table"><div data-their-hand><i></i></div></div>';
  const lies = document.querySelector('#lies')!, bunch = document.querySelector('[data-their-hand]')!;
  at(lies, 100, 100, 80, 120);
  at(bunch, 0, 0, 0, 0); // a bunch without a size of its own is where its first card is
  at(bunch.children[0], 600, 0, 40, 60);
  expect(comesFrom(play({ 'thing:a': lies }, { id: 'a', rect: new DOMRect(300, 400, 100, 140) }), 'a', 'foe', 250)).toEqual({ x: 350, y: 470, w: 100, hidden: false });
  expect(comesFrom(play({ 'thing:a': lies }), 'a', 'foe', 250)).toEqual({ x: 140, y: 160, w: 80, hidden: false });
  expect(comesFrom(play({}), 'a', 'foe', 250)).toEqual({ x: 620, y: 30, w: 40, hidden: true });
  bunch.children[0].insertAdjacentHTML('afterend', '<b data-leaves></b>');
  at(bunch.children[1], 700, -10, 40, 60);
  expect(comesFrom(play({}), 'a', 'foe', 250)).toEqual({ x: 720, y: 20, w: 40, hidden: true, seen: true }); // the very card that is gone from there while it is held up
  at(lies, 20, 20, 60, 84);
  expect(comesFrom(play({ 'zone:foe.graveyard': lies }), 'b', 'foe', 250)).toEqual({ x: 50, y: 62, w: 60, hidden: false }); // played out of a pile where everybody saw it
  bunch.remove();
  expect(comesFrom(play({}), 'a', 'foe', 250).y).toBeLessThan(0); // nothing says where they hold their cards: over the edge
});

it('shows its back only on the way, and none where nothing may move', () => {
  document.body.innerHTML = '<div><div><p>face</p><div hidden>back</div></div><p class="t-announce-words"></p></div>';
  const box = document.body.firstElementChild as HTMLElement, face = box.firstElementChild as HTMLElement, back = face.lastElementChild as HTMLElement;
  at(face, 500, 300, 250, 350);
  at(box, 500, 300, 250, 450);
  const from = { x: 100, y: 0, w: 40, hidden: true };
  comesUp({ box, face, back }, from, 360);
  expect(back.hidden).toBe(true); // no way to move it here: the card stands there with its face
  const made: { onfinish?: () => void; cancel: () => void }[] = [];
  Element.prototype.animate = function animate() { const a = { cancel: vi.fn() }; made.push(a); return a as unknown as Animation; };
  try {
    const ends = comesUp({ box, face, back }, from, 360);
    expect(back.hidden).toBe(false);
    for (const a of made) a.onfinish?.();
    expect(back.hidden).toBe(true);
    ends();
    expect(made.every((a) => vi.mocked(a.cancel).mock.calls.length === 1)).toBe(true);
    vi.stubGlobal('matchMedia', () => ({ matches: true })); // who asks for less motion
    made.length = 0;
    comesUp({ box, face, back }, from, 360);
    expect([made.length, back.hidden]).toEqual([0, true]);
  } finally {
    vi.unstubAllGlobals();
    delete (Element.prototype as { animate?: unknown }).animate;
  }
});
