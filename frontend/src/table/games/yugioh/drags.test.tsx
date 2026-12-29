/**
 * What a card of yours does where it is let go, and what a press on one does: each test names what went wrong, and when (December 2026).
 * The positions are the rules' own (`python -m tests.yugioh_scene`).
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import recorded from '../../recorded/yugioh-scenes.json';
import { courtOf, flat } from './layout';

beforeAll(async () => { await loadGame('yugioh'); }, 30_000);

let sent: string[];
let lies: Element | null; // under the pointer
beforeEach(() => {
  [sent, lies] = [[], null];
  markIntro('yugioh');
  document.elementFromPoint = () => lies;
  Element.prototype.releasePointerCapture = () => {};
});
afterEach(() => vi.unstubAllGlobals());

async function sit(name: keyof typeof recorded, turn = recorded[name].board.turn) {
  const { moves } = recorded[name], board = { ...recorded[name].board, turn };
  const page = {
    id: 'm1', game: 'yugioh', level: 'hard', decks: { you: { id: 'warrior', name: 'Warriors' }, foe: { id: 'goat', name: 'Goat Control' } }, last: 0,
    steps: [{ n: 0, by: null, kind: 'deal', label: 'The cards are dealt', source: null, targets: [], placement: null, board, beats: [], undoes: null }],
    turn: 'you', ask: 'main', moves, undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/move')) sent.push(JSON.parse(init!.body as string).move);
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board } : page));
  });
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelector('.yg [data-can]')).toBeTruthy(), { timeout: 5000 });
}
const find = (what: string) => document.querySelector<HTMLElement>(what);
const thing = (id: string) => find(`.t-board [data-thing="${id}"]:not([data-ghost])`)!, place = (name: string) => find(`.t-board .t-place[data-place="${name}"]`)!;
const point = (type: string, on: Element | Window, x: number, y: number, pointerType: string) =>
  fireEvent(on, new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerType, pointerId: 1, isPrimary: true }));
/** Taken up and held over what `to` finds then: what lies there may only come with the card in the hand. */
function carry(id: string, to: () => Element | null, by = 'mouse') {
  lies = thing(id);
  point('pointerdown', lies, 800, 600, by);
  point('pointermove', window, 790, 560, by);
  point('pointermove', window, 780, 500, by);
  lies = to();
  point('pointermove', window, 700, 200, by);
}
function draw(id: string, to: () => Element | null, by = 'mouse') {
  carry(id, to, by);
  point('pointerup', window, 700, 200, by);
}
function press(id: string, by: string) {
  lies = thing(id);
  point('pointerdown', lies, 800, 600, by);
  point('pointerup', window, 800, 600, by);
}
const made = (...moves: string[]) => waitFor(() => expect(sent).toEqual(moves));

const STRATOS = 'Elemental HERO Stratos', floor = () => find('.yg-floor'), monster = () => find('.yg-mon[data-side=foe]');
const THEIRS = [() => find('.yg-life[data-side=foe]'), floor, monster, () => find('.yg-back[data-side=foe]'), () => find('.yg-theirs'), () => find('.yg-deck[data-side=foe]'), () => place('foe')];

describe.each(['mouse', 'touch'])('with a %s', (by) => {
  // 24: a monster drawn at the enemy, once the battle was over, was laid into defence wherever it was let go: that was all it could still do.
  it.each(['over', 'alone'] as const)('a monster that cannot strike any more is not laid into defence by being drawn at them (%s): it says why, and turns on the plate', async (scene) => {
    await sit(scene);
    for (const where of THEIRS) draw(STRATOS, where, by);
    expect(await screen.findByText('The battle is over for this turn')).toBeTruthy();
    draw(STRATOS, () => place('turn'), by);
    await made(`turn:${STRATOS}:`);
  });

  // 29: "To defence" lay on the monster's own place, over its picture and then its number, and every attack straight up went through it.
  it('the plate that turns a monster lies beside it, and not on its own place', async () => {
    await sit('over');
    press(STRATOS, by);
    const court = courtOf(1728, 894), row = recorded.over.board.you.monsters as (string | null)[], own = court.monster('you', row.indexOf(STRATOS), row, 'atk', 0), wide = flat(court, own, 0);
    await waitFor(() => expect(place('turn')).toBeTruthy());
    const at = parseFloat(place('turn').style.left);
    expect(at < Math.min(wide[0][0], wide[3][0]) || at > Math.max(wide[1][0], wide[2][0])).toBe(true);
  });

  it('one that may strike does', async () => {
    await sit('fought');
    draw(STRATOS, monster, by);
    await made(`attack:${STRATOS}:their Spirit Reaper`);
  });

  it('one that could only give itself up for it does that, and does not ask which', async () => {
    await sit('over');
    draw('Exiled Force', monster, by);
    await made('use:Exiled Force:their Spirit Reaper');
  });

  it('a monster of the hand that may only be laid face-down is laid on that plate, and nowhere else', async () => {
    await sit('sheep');
    draw('Luster Dragon', floor, by);
    draw('Luster Dragon', () => place('set'), by);
    await made('set:Luster Dragon:');
  });

  // 24: a monster that could only be turned up took two presses of a mouse, and turned over when it was drawn at them. A finger, which cannot point first, is shown it.
  it('a face-down monster is not turned up by being drawn at them, but by one click, or for a finger by the button that comes', async () => {
    await sit('turns');
    draw('Sangan', floor, by);
    draw('Stealth Bird', floor, by);
    fireEvent.keyDown(window, { key: 'Escape' });
    press('Sangan', by);
    if (by === 'touch') {
      const button = await waitFor(() => { const it = find('.yg-turns button'); expect(it).toBeTruthy(); return it!; });
      expect([sent, find('.t-choice')]).toEqual([[], null]); // and no panel with that one line
      fireEvent.click(button);
    }
    await made('flip:Sangan:');
  });

  // 24: a monster summoned after the first attack ended the battle, and with it the attack that would have won.
  it('a card that would end the battle says so where it would come down, as long as one can still attack', async () => {
    const told = () => find('.t-note')?.textContent ?? '', ended = 'path[d^="M15.2 14"]'; // the blade struck out
    await sit('fought');
    for (const [card, way, words] of [['Exiled Force', 'atk', 'Summoning now ends your attacks for this turn.'], ['Mirror Force', 'set', 'Laying it now ends your attacks for this turn.']]) {
      carry(card, () => place(way), by);
      await waitFor(() => expect(told()).toBe(words), { timeout: 3000 });
      expect([STRATOS, 'Breaker the Magical Warrior'].map((id) => !!thing(id).querySelector(ended))).toEqual([true, false]); // he is the one who could
      fireEvent.keyDown(window, { key: 'Escape' });
    }
  });
});

it.each([['over', 'Mirror Force'], ['king', 'Mobius the Frost Monarch']] as const)('a card that ends no battle says nothing of it (%s)', async (scene, card) => {
  await sit(scene);
  carry(card, () => place('set'));
  await waitFor(() => expect(find(`[data-thing="${card}"][data-held]`)).toBeTruthy());
  expect([find('path[d^="M15.2 14"]'), find('.t-note')]).toEqual([null, null]);
});

// 24: Pot of Greed, drawn straight up out of the hand, was laid face-down: that lay in the middle and Play to the left of it.
it('a spell drawn straight up out of the hand is played', async () => {
  await sit('fought');
  carry('Pot of Greed', floor);
  const span = (way: string) => { const { left, width } = find(`.yg-pad[data-way=${way}]`)!.style; return [parseFloat(left), parseFloat(left) + parseFloat(width)]; };
  const [play, set] = [span('play'), span('set')], middle = 1728 / 2; // of a court that nobody has measured yet, and of the hand
  expect([play[0] < middle, play[1] > middle, set[0] > play[1]]).toEqual([true, true, true]);
  lies = find('.yg-pad[data-way=play]');
  point('pointermove', window, 704, 200, 'mouse');
  point('pointerup', window, 704, 200, 'mouse');
  await made('play:Pot of Greed:');
});

// 24: a king let go over ATTACK jumped back into the hand and asked whom to give up for him, with one monster there.
it('a king takes the only monster there is to give up, and asks for one of two', async () => {
  await sit('kings');
  draw('Mobius the Frost Monarch', () => place('atk'));
  await waitFor(() => expect([...document.querySelectorAll<HTMLElement>('.t-board [data-thing][data-can=spot]')].map((e) => e.dataset.thing).sort()).toEqual(['Sangan', 'Stealth Bird']));
  expect(sent).toEqual([]);
  document.body.replaceChildren();
  await sit('king');
  draw('Mobius the Frost Monarch', () => place('atk'));
  await made('summon:Mobius the Frost Monarch:Sangan');
});

// 24: Mobius takes two, and after the first nothing on the table told which one that had been.
it('the first of two that a card destroys is cracked while the second is asked for', async () => {
  await sit('ice');
  expect(['their Trade-In', 'their Pot of Greed'].map((id) => !!thing(id).querySelector('.yg-crack'))).toEqual([true, false]);
});

// 24: a finger on the bare floor opened a sheet with two words, "Your monsters".
it('the bare floor says nothing while no card is held', async () => {
  await sit('turns');
  expect(place('atk').getAttribute('aria-label')).toBeNull();
  carry('Sangan', () => null);
  await waitFor(() => expect(place('atk').getAttribute('aria-label')).toBe('Your monsters'));
});

// 24: the large picture of the card they played lay over the face-down card beside it, and a Typhoon could not be aimed at that one.
// 25: whether one wants to answer hangs on what one holds, and the hand was gone while they asked.
it('while you may answer, your hand stays, and the card of theirs lies on its place while you point one out', async () => {
  const large = () => !!find('.yg-chain [data-look="their Premature Burial"]'), lying = () => thing('their Premature Burial').getAttribute('data-away') === null;
  await sit('burial');
  expect([large(), lying(), !!thing('Sangan').closest('.yg-hand')]).toEqual([true, false, true]);
  carry('Mystical Space Typhoon', () => thing('their Sakuretsu Armor'));
  await waitFor(() => expect([large(), lying()]).toEqual([false, true]));
  point('pointerup', window, 700, 200, 'mouse');
  await made('answer:Mystical Space Typhoon:their Sakuretsu Armor');
});

// 25: a card that is asked for took a mouse two presses, although it had been read and Undo stands beside it.
it('a card that is asked for is given by one click of a mouse, and only pointed out by the first touch of a finger', async () => {
  await sit('charity');
  const was = thing('Sangan').outerHTML;
  press('Sangan', 'touch');
  await waitFor(() => expect(thing('Sangan').outerHTML).not.toBe(was));
  expect(sent).toEqual([]);
  press('Kuriboh', 'mouse');
  await made('pick:Graceful Charity:Kuriboh');
});

// A trap that could only go face-down in one place showed that place as it was taken up, and the next touch did it, wherever it fell: a finger on a monster
// that stood there laid the trap down, on both ways to hold a phone (the player by program, 29 December 2026; the owner's rule: a tap never spends a card).
describe.each(['fought', 'over', 'sheep', 'king', 'kings', 'frog'] as const)('with a card up by a finger, in "%s"', (scene) => {
  it('the first touch on any other card does not play it', async () => {
    await sit(scene);
    let clock = performance.now();
    const touch = (on: Element, x: number, y: number) => {
      clock += 1000;
      lies = on;
      for (const [type, to] of [['pointerdown', on], ['pointerup', window]] as const) {
        const e = new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerType: 'touch', pointerId: 1, isPrimary: true });
        Object.defineProperty(e, 'timeStamp', { value: clock });
        fireEvent(to, e);
      }
    };
    const names = [...new Set([...document.querySelectorAll<HTMLElement>('.t-board [data-thing]:not([data-ghost])')].map((e) => e.dataset.thing!))];
    const up = names.filter((id) => recorded[scene].moves.some((m) => m.source === id && m.why_not === null && !m.targets.length));
    let n = 0;
    for (const one of up) for (const other of names.filter((id) => id !== one)) {
      touch(thing(one), 800, 600);
      if (thing(one).dataset.held === undefined) continue;
      touch(thing(other), 300, 200);
      expect([one, other, ...sent]).toEqual([one, other]);
      fireEvent.keyDown(window, { key: 'Escape' });
      n++;
    }
    expect(n).toBeGreaterThan(0);
  });
});

// Whoever is struck at stands in the middle of their own side: at the left edge the greatest blows of a match were half out of the picture (29 December 2026).
it.each(['mouse', 'touch'])('with one up that may strike at them, their life comes out into the middle, and goes home when that is put back (%s)', async (by) => {
  await sit('frog');
  const middle = () => { const life = find('.yg-life[data-side=foe]')!; return life.dataset.staged === undefined ? 'home' : Math.round((parseFloat(life.style.left) + parseFloat(life.style.width) / 2) / 1728 * 100); };
  expect(middle()).toBe('home');
  if (by === 'mouse') carry('Sangan', () => find('.yg-floor'));
  else press('Sangan', by);
  await waitFor(() => expect(middle()).toBe(50));
  fireEvent.keyDown(window, { key: 'Escape' });
  await waitFor(() => expect(middle()).toBe('home'));
  expect(sent).toEqual([]);
});

// Raiza without a tribute was pulled, refused, and put back with Escape; it stood there raised for as long as nothing else was pressed (29 December 2026): the press
// had given it the focus, and the key made that seen.
it('a card that the mouse has pressed does not stay up when Escape puts it back, and one that the keyboard went to keeps its place', async () => {
  await sit('fought');
  const card = thing('Exiled Force');
  card.focus();
  lies = card;
  point('pointerdown', card, 800, 600, 'mouse');
  fireEvent.keyDown(card, { key: 'Escape' });
  expect(document.activeElement).not.toBe(card);
  point('pointerup', window, 800, 600, 'mouse');
  fireEvent.keyDown(window, { key: 'Escape' });
  card.focus();
  fireEvent.keyDown(card, { key: 'Escape' });
  expect(document.activeElement).toBe(card);
});

// 29, a new player on a phone, three of three: a tap on who is to be given up for Metamorphosis left a red arrow and "Put back", and no way on.
describe('one of yours that is given up before something else is chosen is given by the first touch', () => {
  const FAITH = 'Magician of Faith', KNIGHT = 'their Command Knight', EYES = 'Thousand-Eyes Restrict', breath = (ms = 400) => new Promise((go) => { setTimeout(go, ms); });
  const goes = async (card: string, then: string, times: number) => {
    await sit('gives');
    press(card, 'touch');
    await breath();
    for (let i = 0; i < times; i++) {
      if (i) await breath(130);
      press(FAITH, 'touch');
    }
    await breath();
    expect(sent).toEqual([]);
    const next = await waitFor(() => { const it = find(`.t-play [data-thing="${then}"][data-can=spot]`); expect(it).toBeTruthy(); return it!; });
    expect(thing(card).dataset.held).toBeTruthy(); // nor has it been put back
    lies = next;
    point('pointerdown', next, 300, 200, 'touch');
    point('pointerup', window, 300, 200, 'touch');
    await waitFor(() => expect(find('.t-controls .t-end')!).toHaveTextContent('Play'));
    expect(sent).toEqual([]);
    fireEvent.click(find('.t-controls .t-end')!);
    await made(`play:${card}:${FAITH}+${then}`);
  };
  it.each([['once', 1], ['twice, quickly', 2]])('for Metamorphosis, touched %s, and then the extra deck is held out', (_, times) => goes('Metamorphosis', EYES, times));
  it.each([['once', 1], ['twice, quickly', 2]])('for Enemy Controller, touched %s, and then one of theirs is asked for', (_, times) => goes('Enemy Controller', KNIGHT, times));
});

// 29: under one's own first hand, open to be read, the one lit button was "End turn", and a press on it to go on threw the first turn away; Undo was dark after it.
it('the button under the open first hand is "Begin" for whoever begins, and neither one press on it nor two end the turn', async () => {
  const was = HTMLElement.prototype.animate, ends = { finish: () => {}, cancel: () => {}, finished: Promise.resolve(), effect: null, currentTime: 0 };
  HTMLElement.prototype.animate = (() => { const one = { ...ends, onfinish: null as null | (() => void) }; setTimeout(() => one.onfinish?.(), 1); return one; }) as unknown as typeof was;
  try {
    await sit('fought', 1);
    const big = () => find('.t-controls .t-end')!, press = () => { fireEvent.pointerDown(big()); fireEvent.pointerUp(big()); fireEvent.click(big()); };
    expect(big()).toHaveTextContent('Begin');
    await waitFor(() => expect(document.querySelectorAll('.yg-says-it')).toHaveLength(3), { timeout: 5000 });
    expect(big()).toHaveTextContent('Begin');
    press();
    expect(document.querySelector('.yg-says-it')).toBeNull();
    press();
    await waitFor(() => expect(big()).toHaveTextContent('End turn'), { timeout: 5000 });
    expect(sent).toEqual([]);
    press();
    await waitFor(() => expect(sent).toHaveLength(1));
  } finally {
    HTMLElement.prototype.animate = was;
  }
});
