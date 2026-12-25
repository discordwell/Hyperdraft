/**
 * What a monster of yours does where it is let go. On 2026-12-24 one drawn at the enemy, once the battle was over, was laid into defence
 * wherever it was let go: that was all it could still do. The positions are the rules' own (`python -m tests.yugioh_scene`).
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import recorded from '../../recorded/yugioh-scenes.json';

beforeAll(async () => { await loadGame('yugioh'); }, 30_000);

let sent: string[];
let lies: Element | null; // under the pointer
beforeEach(() => {
  sent = [];
  lies = null;
  markIntro('yugioh');
  document.elementFromPoint = () => lies;
  Element.prototype.releasePointerCapture = () => {};
});
afterEach(() => vi.unstubAllGlobals());

async function sit(name: keyof typeof recorded) {
  const { board, moves } = recorded[name];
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
const thing = (id: string) => document.querySelector<HTMLElement>(`.t-board [data-thing="${id}"]:not([data-ghost])`)!;
const place = (name: string) => document.querySelector<HTMLElement>(`.t-board .t-place[data-place="${name}"]`)!;
const later = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const point = (type: string, on: Element | Window, x: number, y: number, pointerType: string) =>
  fireEvent(on, new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerType, pointerId: 1, isPrimary: true }));
/** Taken up and drawn to what `to` finds then: what lies there may only come with the card in the hand. */
function draw(from: Element, to: () => Element | null, by: string) {
  carry(from, to, by);
  point('pointerup', window, 700, 200, by);
}
function carry(from: Element, to: () => Element | null, by: string) {
  lies = from;
  point('pointerdown', from, 800, 600, by);
  point('pointermove', window, 790, 560, by);
  point('pointermove', window, 780, 500, by);
  lies = to();
  point('pointermove', window, 700, 200, by);
}

/** All that lies on their side of the river, and the floor between. */
const THEIRS: Record<string, () => Element | null> = {
  'their life': () => document.querySelector('.yg-life[data-side=foe]'), 'their open floor': () => document.querySelector('.yg-floor'), 'their side': () => place('foe'),
  'a monster of theirs': () => document.querySelector('.yg-mon[data-side=foe]'), 'a card they laid down': () => document.querySelector('.yg-back[data-side=foe]'),
  'their hand': () => document.querySelector('.yg-theirs'), 'their deck': () => document.querySelector('.yg-deck[data-side=foe]'),
};
const all = Object.entries(THEIRS);

describe.each(['mouse', 'touch'])('with a %s', (by) => {
  describe.each(['over', 'alone'] as const)('when the battle is over (%s)', (scene) => {
    it.each(all)('a monster drawn to %s is never laid into defence', async (_, where) => {
      await sit(scene);
      draw(thing('Elemental HERO Stratos'), where, by);
      await later(60);
      expect(sent).toEqual([]);
    });

    it('it turns on the plate that says so', async () => {
      await sit(scene);
      draw(thing('Elemental HERO Stratos'), () => place('turn'), by);
      await waitFor(() => expect(sent).toEqual(['turn:Elemental HERO Stratos:']));
    });

    it.each(['their life', 'their side'])('and drawn to %s it says why it does not strike', async (where) => {
      await sit(scene);
      draw(thing('Elemental HERO Stratos'), where === 'their life' ? () => place('foe') : THEIRS[where], by);
      expect(await screen.findByText('The battle is over for this turn')).toBeTruthy();
    });
  });

  it('a monster that may strike does', async () => {
    await sit('fought');
    draw(thing('Elemental HERO Stratos'), THEIRS['a monster of theirs'], by);
    await waitFor(() => expect(sent).toEqual(['attack:Elemental HERO Stratos:their Spirit Reaper']));
  });

  it('one that cannot strike any more, and could give itself up instead, does that and does not ask which', async () => {
    await sit('over');
    draw(thing('Exiled Force'), THEIRS['a monster of theirs'], by);
    await waitFor(() => expect(sent).toEqual(['use:Exiled Force:their Spirit Reaper']));
  });

  it.each(['Sangan', 'Stealth Bird'])('%s, which can only turn itself over, does not do it by being drawn at them', async (id) => {
    await sit('turns');
    draw(thing(id), THEIRS['their open floor'], by);
    await later(60);
    expect(sent).toEqual([]);
  });

  it('a monster of the hand that may only be laid face-down is not, wherever it is let go', async () => {
    await sit('sheep');
    draw(thing('Luster Dragon'), THEIRS['their open floor'], by);
    await later(60);
    expect(sent).toEqual([]);
    draw(thing('Luster Dragon'), () => place('set'), by);
    await waitFor(() => expect(sent).toEqual(['set:Luster Dragon:']));
  });
});

/** 2026-12-24: a monster summoned after the first attack ended the battle, and with it the attack that would have won. */
describe.each(['mouse', 'touch'])('a card that ends the battle, held with a %s', (by) => {
  const told = () => document.querySelector('.t-note')?.textContent ?? '', ended = 'path[d^="M15.2 14"]'; // the blade struck out
  it.each([
    ['Exiled Force', 'atk', 'Summoning now ends your attacks for this turn.'], ['Exiled Force', 'set', 'Laying it now ends your attacks for this turn.'],
    ['Mirror Force', 'set', 'Laying it now ends your attacks for this turn.'],
  ])('says so where %s would come down (%s), as long as one can still attack', async (card, way, words) => {
    await sit('fought');
    carry(thing(card), () => place(way), by);
    await waitFor(() => expect(told()).toBe(words), { timeout: 3000 });
    if (card === 'Exiled Force') expect(document.querySelector(`.yg-pad[data-way=${way}] ${ended}`)).toBeTruthy();
    expect(thing('Elemental HERO Stratos').querySelector(ended)).toBeTruthy(); // he is the one who could
    expect(thing('Breaker the Magical Warrior').querySelector(ended)).toBeNull();
  });

  it('says nothing once nobody could attack any more', async () => {
    await sit('over');
    carry(thing('Mirror Force'), () => place('set'), by);
    await later(900);
    expect(told()).toBe('');
    expect(document.querySelector(ended)).toBeNull();
  });
});

/** 2026-12-24: Pot of Greed, drawn straight up out of the hand, was laid face-down: that lay in the middle and Play to the left of it. */
it('a spell drawn straight up out of the hand is played, and laid face-down beside that', async () => {
  await sit('fought');
  carry(thing('Pot of Greed'), () => document.querySelector('.yg-floor'), 'mouse');
  const pad = (way: string) => document.querySelector<HTMLElement>(`.yg-pad[data-way=${way}]`)!, span = (e: HTMLElement) => [parseFloat(e.style.left), parseFloat(e.style.left) + parseFloat(e.style.width)];
  const [play, set] = [span(pad('play')), span(pad('set'))], middle = 1728 / 2; // of a court that nobody has measured yet, and of the hand
  expect(play[0]).toBeLessThan(middle);
  expect(play[1]).toBeGreaterThan(middle);
  expect(set[0]).toBeGreaterThan(play[1]);
  lies = pad('play');
  point('pointermove', window, 704, 200, 'mouse');
  point('pointerup', window, 704, 200, 'mouse');
  await waitFor(() => expect(sent).toEqual(['play:Pot of Greed:']));
});

/** 2026-12-24: a king let go over ATTACK jumped back into the hand and asked whom to give up for him, with one monster there. */
describe('a king', () => {
  const lay = () => draw(thing('Mobius the Frost Monarch'), () => place('atk'), 'mouse');
  it('takes the only monster there is to give up', async () => {
    await sit('king');
    lay();
    await waitFor(() => expect(sent).toEqual(['summon:Mobius the Frost Monarch:Sangan']));
  });
  it('asks for one of two', async () => {
    await sit('kings');
    lay();
    await later(600);
    expect(sent).toEqual([]);
    expect([...document.querySelectorAll('.t-board [data-thing][data-can=spot]')].map((e) => e.getAttribute('data-thing')).sort()).toEqual(['Sangan', 'Stealth Bird']);
  });
});

/** 2026-12-24: Mobius takes two, and after the first nothing on the table told which one that had been. */
it('the first of two that a card destroys is cracked while the second is asked for', async () => {
  await sit('ice');
  expect(thing('their Trade-In').querySelector('.yg-crack')).toBeTruthy();
  expect(thing('their Pot of Greed').querySelector('.yg-crack')).toBeNull();
});

/** 2026-12-24: a finger on the bare floor opened a sheet with two words, "Your monsters". */
it('the bare floor says nothing while no card is held', async () => {
  await sit('turns');
  expect(place('atk').getAttribute('aria-label')).toBeNull();
  carry(thing('Sangan'), () => null, 'mouse');
  await waitFor(() => expect(place('atk').getAttribute('aria-label')).toBe('Your monsters'));
});

/** 2026-12-24: the large picture of the card they played lay over the face-down card beside it, and a Typhoon could not be aimed at it there. */
describe('the card of theirs that you answer', () => {
  const large = () => document.querySelector('.yg-chain [data-look="their Premature Burial"]'), lying = () => thing('their Premature Burial').getAttribute('data-away') === null;
  it('is held up, and lies on its place while you point one of them out', async () => {
    await sit('burial');
    expect([!!large(), lying()]).toEqual([true, false]);
    carry(thing('Mystical Space Typhoon'), () => thing('their Sakuretsu Armor'), 'mouse');
    await waitFor(() => expect([!!large(), lying()]).toEqual([false, true]));
    point('pointerup', window, 700, 200, 'mouse');
    await waitFor(() => expect(sent).toEqual(['answer:Mystical Space Typhoon:their Sakuretsu Armor']));
    expect(!!large()).toBe(true);
  });
});

/** 2026-12-24: a monster that could only be turned up took two presses, and Undo lays it down again. */
describe('a face-down monster that can only be turned up', () => {
  const press = (by: string) => {
    lies = thing('Sangan');
    point('pointerdown', lies, 800, 600, by);
    point('pointerup', window, 800, 600, by);
  };
  it('is turned up by one click of a mouse', async () => {
    await sit('turns');
    press('mouse');
    await waitFor(() => expect(sent).toEqual(['flip:Sangan:']));
  });
  it('is shown to a finger first, and turned up by the button that comes on it', async () => {
    await sit('turns');
    press('touch');
    await waitFor(() => expect(place('atk').parentElement!.parentElement!.querySelector('.yg-turns button')).toBeTruthy());
    await later(500);
    expect(sent).toEqual([]);
    expect(document.querySelector('.t-choice')).toBeNull(); // no panel with the one line
    fireEvent.click(document.querySelector('.yg-turns button')!);
    await waitFor(() => expect(sent).toEqual(['flip:Sangan:']));
  });
});

/** Critic 14h, 2026-12-25: a card that is asked for took a mouse two presses, although it had been read and Undo stands beside it. */
describe('a card that is asked for', () => {
  const press = (by: string) => {
    lies = thing('Sangan');
    point('pointerdown', lies, 800, 600, by);
    point('pointerup', window, 800, 600, by);
  };
  it('is given by one click of a mouse', async () => {
    await sit('charity');
    press('mouse');
    await waitFor(() => expect(sent).toEqual(['pick:Graceful Charity:Sangan']));
  });
  it('is only pointed out by the first touch of a finger', async () => {
    await sit('charity');
    press('touch');
    await later(500);
    expect(sent).toEqual([]);
  });
});

/** Critic 14h, 2026-12-25: whether one wants to answer hangs on what one holds, and the hand was gone while they asked. */
it('leaves your hand where it is while you are asked', async () => {
  await sit('burial');
  expect(document.querySelector('.yg-question')).toBeTruthy();
  expect(thing('Sangan').closest('.yg-hand')).toBeTruthy();
});
