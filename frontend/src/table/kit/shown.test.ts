import { afterEach, expect, it, vi } from 'vitest';
import type { Play } from '../here';
import { asPlayed, comesFrom, comesUp, type Goes } from './shown';
import type { Board } from '../types';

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
  expect(comesFrom(play({ 'thing:a': lies }, { id: 'a', rect: new DOMRect(300, 400, 100, 140), hidden: true }), 'a', 'foe', 250)).toEqual({ x: 350, y: 470, w: 100, hidden: true, seen: true }); // out of a deck
  expect(comesFrom(play({ 'thing:a': lies }), 'a', 'foe', 250)).toEqual({ x: 140, y: 160, w: 80, hidden: false });
  expect(comesFrom(play({}), 'a', 'foe', 250)).toEqual({ x: 620, y: 30, w: 40, hidden: true });
  bunch.children[0].insertAdjacentHTML('afterend', '<b data-leaves></b>');
  at(bunch.children[1], 700, -10, 40, 60);
  expect(comesFrom(play({}), 'a', 'foe', 250)).toEqual({ x: 720, y: 20, w: 40, hidden: true, seen: true }); // the very card that is gone from there while it is held up
  at(lies, 20, 20, 60, 84);
  expect(comesFrom(play({ 'zone:foe.graveyard': lies }), 'b', 'foe', 250)).toEqual({ x: 50, y: 62, w: 60, hidden: false }); // played out of a pile where everybody saw it
  expect(comesFrom(play({ 'zone:you.deck': lies }), 'a', 'you', 250, 'you.hand')).toEqual({ x: 50, y: 62, w: 60, hidden: true, seen: true }); // one's own that was looked for, on its way to the hand
  bunch.remove();
  expect(comesFrom(play({}), 'a', 'foe', 250).y).toBeLessThan(0); // nothing says where they hold their cards: over the edge
});

const way: Goes = { way: { from: { x: -10, y: 0 }, to: { x: 50, y: 0 } }, ms: 1500, as: 'slides' };
interface Made { frames: Keyframe[]; more: KeyframeAnimationOptions; playState: string; currentTime: number; onfinish?: () => void; cancel: () => void; pause: () => void; play: () => void }
/** Every movement the page is asked for, as it stands. */
function moving(run: (made: Made[]) => void) {
  const made: Made[] = [];
  Element.prototype.animate = function animate(frames: Keyframe[], more: KeyframeAnimationOptions) {
    const a: Made = { frames, more, playState: 'running', currentTime: 0, cancel: vi.fn(() => { a.playState = 'idle'; }), pause: () => { a.playState = 'paused'; }, play: () => { a.playState = 'running'; } };
    made.push(a);
    return a as unknown as Animation;
  } as unknown as typeof Element.prototype.animate;
  try {
    run(made);
  } finally {
    vi.unstubAllGlobals();
    delete (Element.prototype as { animate?: unknown }).animate;
  }
}
function card() {
  document.body.innerHTML = '<div><div><p>face</p><div hidden>back</div></div><p class="t-announce-words"></p></div>';
  const box = document.body.firstElementChild as HTMLElement, face = box.firstElementChild as HTMLElement, back = face.lastElementChild as HTMLElement;
  at(face, 500, 300, 250, 350);
  at(box, 500, 300, 250, 450);
  return { box, face, back };
}
const from = { x: 100, y: 0, w: 40, hidden: true };

it('shows its back only on the way, and none where nothing may move', () => {
  const { box, face, back } = card();
  comesUp({ box, face, back }, from, 360, way);
  expect(back.hidden).toBe(true); // no way to move it here: the card stands there with its face
  moving((made) => {
    const up = comesUp({ box, face, back }, from, 360, way);
    expect(back.hidden).toBe(false);
    for (const a of [...made]) a.onfinish?.();
    expect(back.hidden).toBe(true);
    up.ends();
    expect(made.every((a) => vi.mocked(a.cancel).mock.calls.length === 1)).toBe(true);
    vi.stubGlobal('matchMedia', () => ({ matches: true })); // who asks for less motion
    made.length = 0;
    comesUp({ box, face, back }, from, 360, way);
    expect([made.length, back.hidden]).toEqual([0, true]);
  });
});

// Every card held up to be read stood still for 0.4 to 1.4 s in six games (critic-4, 2026-12-23).
it('is on its way from the moment it comes until it is taken down, and stands only for who reads on', () => {
  const { box, face, back } = card();
  moving((made) => {
    const up = comesUp({ box, face, back }, from, 360, way), goes = made.find((a) => a.more.composite === 'add')!;
    expect(goes.more).toMatchObject({ duration: 1500 }); // at one pace, begun with the way in
    expect(goes.frames.map((f) => f.transform)).toEqual(['translate(-10px, 0px)', 'translate(50px, 0px)']);
    made[0].onfinish?.();
    up.holds(true);
    expect(goes.playState).toBe('paused');
    up.holds(false);
    expect(goes.playState).toBe('running');
    goes.currentTime = 700;
    up.again(() => ({ from: { x: 0, y: 0 }, to: { x: 0, y: 40 } })); // its picture has come, and it is larger
    const next = made[made.length - 1];
    expect([goes.playState, next.playState, next.currentTime]).toEqual(['idle', 'running', 700]);
  });
});

// Thousand-Eyes Restrict was held up with the attack of what it had not swallowed yet (critic-4, 2026-12-23).
it('holds a card up as it is where it is used, and one that is played or turned up as it is known then', () => {
  const before = { cards: { eyes: { name: 'Thousand-Eyes', attack: 0 }, small: { name: 'Ralts' }, order: { name: 'Audit', face_down: true } }, foe: { field: ['eyes', 'small', 'order'] } } as unknown as Board;
  const after = { cards: { eyes: { name: 'Thousand-Eyes', attack: 1500 }, small: { name: 'Kirlia' }, order: { name: 'Audit' }, new: { name: 'Token' } }, foe: { field: ['eyes', 'small', 'new'], discard: ['order'] } } as unknown as Board;
  expect(asPlayed('eyes', before, after)).toEqual({ card: before.cards.eyes, board: before });
  expect(['small', 'order', 'new'].map((id) => asPlayed(id, before, after).card)).toEqual([after.cards.small, after.cards.order, after.cards.new]);
});
