/**
 * What a hand does to the Active. On 2026-12-22 a pull by the middle of its card, to attack or to retreat, used its Ability,
 * which cannot be taken back. The positions are the server's own (`recorded/pokemon.json`).
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import type { Move } from '../../types';
import { loadGame } from '../../module';
import recorded from '../../recorded/pokemon.json';
import { pickWord } from './Asked';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
const css = process.getBuiltinModule('fs').readFileSync('src/table/games/pokemon/pokemon.css', 'utf8');

beforeAll(async () => { await loadGame('pokemon'); }, 30_000);

type Name = keyof typeof recorded;
let sent: string[];
let then: object[]; // the steps a move brings
let foreseen: object | null; // the board a move is said to lead to
let lies: Element | null; // under the pointer
let waits: boolean; // the server has not answered yet
let slow: number; // ms until it does
beforeEach(() => {
  waits = false;
  slow = 0;
  sent = [];
  then = [];
  foreseen = null;
  lies = null;
  markIntro('pokemon');
  document.elementFromPoint = () => lies;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
});
afterEach(() => vi.unstubAllGlobals());

const WHERE = { mine: [100, 300], theirs: [700, 300], bench: [100, 700] } as const;
const boxOf = ([x, y]: readonly [number, number]) => new DOMRect(x - 90, y - 90, 180, 180);

async function sit(name: Name, change: { board?: object; moves?: object[] } = {}) {
  const board = { ...recorded[name].board, ...change.board }, moves = change.moves ?? recorded[name].moves;
  const step = { n: 0, by: null, kind: 'deal', label: 'The cards are dealt', source: null, targets: [], placement: null, board, beats: [], undoes: null };
  const page = {
    id: 'm1', game: 'pokemon', level: 'hard', decks: { you: { id: 'Miraidon', name: 'Miraidon' }, foe: { id: 'Gardevoir', name: 'Gardevoir' } }, last: 0,
    steps: [step], turn: 'you', ask: 'main', moves, undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/move')) sent.push(JSON.parse(init!.body as string).move);
    if (url.endsWith('/move') && waits) return new Promise(() => {});
    if (url.endsWith('/move') && slow) await later(slow);
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board: foreseen ?? board } : url.endsWith('/move') && then.length ? { ...page, steps: then, last: then.length } : page));
  });
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelector('.pk [data-can=use], .pk [data-can=spot], .pk-asked button')).toBeTruthy(), { timeout: 5000 });
  const at = (sel: string, spot: readonly [number, number]) => {
    const e = document.querySelector<HTMLElement>(sel);
    if (e) e.getBoundingClientRect = () => boxOf(spot);
    return e!;
  };
  return { mine: at('.pk-front[data-who=you] .pk-mon', WHERE.mine), theirs: at('.pk-front[data-who=foe] .pk-mon', WHERE.theirs), bench: at('.pk-bench[data-who=you]', WHERE.bench) };
}

const point = (type: string, on: Element | Window, [x, y]: readonly [number, number], pointerType: string) =>
  fireEvent(on, new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerType, pointerId: 1, isPrimary: true }));
/** Pressed on `part` and let go over `to`. What is captured hears of it as the window does. */
function pull(part: Element, to: Element, spot: readonly [number, number], by: string) {
  const [x, y] = WHERE.mine;
  lies = part;
  point('pointerdown', part, [x, y], by);
  for (const k of [0.1, 0.5, 1]) {
    if (k === 1) lies = to;
    point('pointermove', part, [x + (spot[0] - x) * k, y + (spot[1] - y) * k], by);
  }
  point('pointerup', part, spot, by);
}
const press = (on: Element, by: string) => {
  lies = on;
  point('pointerdown', on, WHERE.mine, by);
  point('pointerup', on, WHERE.mine, by);
};
const later = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

const PARTS = { 'the picture': '.pk-scan', 'the Ability': '.pk-power', 'the name of the Ability': '.pk-power b', 'the attack': '.pk-strike' };
describe.each(['mouse', 'touch'])('with a %s, the Active is pulled by', (by) => {
  it.each(Object.entries(PARTS))('%s at theirs, and attacks', async (_, sel) => {
    const { mine, theirs } = await sit('fight');
    pull(mine.querySelector(sel)!, theirs, WHERE.theirs, by);
    await waitFor(() => expect(sent).toEqual(['attack|0']));
  });

  it.each(Object.entries(PARTS))('%s to the Bench, and retreats', async (_, sel) => {
    const { mine } = await sit('fight');
    const raikou = document.querySelector<HTMLElement>('.pk-bench[data-who=you] .pk-mon')!;
    pull(mine.querySelector(sel)!, raikou, WHERE.bench, by);
    await waitFor(() => expect(sent).toEqual([`retreat|${raikou.dataset.thing}|c1`]));
  });

  it.each(Object.entries(PARTS))('%s and let go on itself, and nothing happens', async (_, sel) => {
    const { mine } = await sit('fight');
    pull(mine.querySelector(sel)!, mine, [130, 330], by);
    await later(80);
    expect(sent).toEqual([]);
  });
});

// The plate of the attack that is looked at went for the picture of what comes, and took the choice with it: "Phantom Dive: 200" pressed
// again and again did nothing (on a phone, 2026-12-24).
it('of two attacks on whom they are to hit, the second touch on one of them makes it', async () => {
  const { board, moves } = recorded.fight, id = board.you.active as keyof typeof board.cards, blow = moves.find((m) => m.kind === 'attack')!, own = board.cards[id] as { attacks: object[] };
  const { mine, theirs } = await sit('fight', {
    board: { cards: { ...board.cards, [id]: { ...own, attacks: [...own.attacks, { ...own.attacks[0], name: 'Phantom Dive' }] } } },
    moves: [...moves, { ...blow, id: 'attack|1', label: 'Phantom Dive: 200' }],
  });
  press(mine.querySelector('.pk-scan')!, 'touch');
  press(theirs, 'touch');
  const way = await waitFor(() => document.querySelectorAll<HTMLElement>('.t-choice-one')[1]);
  await later(400);
  for (let i = 0; i < 2; i++) {
    point('pointerdown', way, [200, 700], 'touch');
    point('pointerup', way, [200, 700], 'touch');
    fireEvent.click(way, { detail: 1, clientX: 200, clientY: 700 });
    await later(150);
  }
  expect(sent).toEqual(['attack|1']);
});

// It opened a sheet over the hand with words one knows, and a second press on the same bar put it back (critic, 2026-12-24).
describe.each(['mouse', 'touch'])('with a %s, the Ability of a Benched Pokémon', (by) => {
  const tag = () => document.querySelector('.pk-bench[data-who=you] .pk-ability')!, word = 'Use Recon Directive';
  const bench = (more: object = {}) => {
    const { board, moves } = recorded.fight, [id] = board.you.bench, cards = board.cards as unknown as Record<string, object>;
    const move = { ...moves.find((m) => m.kind === 'ability')!, id: `ability|${id}`, source: id, label: 'Use Recon Directive, Drakloak (Bench 1)' };
    return sit('fight', { board: { cards: { ...cards, [id]: { ...cards[id], ability: { name: 'Recon Directive', text: 'Look at the top 2 cards of your deck.' }, ...more } } }, moves: [...moves, move] }).then(() => move.id);
  };

  it('is chosen by a press on its bar, and used by a second one', async () => {
    const move = await bench();
    press(tag(), by);
    await screen.findByText(word);
    expect(screen.queryByRole('dialog')).toBeNull();
    await later(400);
    expect(sent).toEqual([]);
    press(tag(), by);
    await waitFor(() => expect(sent).toEqual([move]));
  });

  // Three presses and two seconds a dozen times in a match (critic-14a, 2026-12-24). A mouse has read what stands under it.
  it('that only finds something is used by the first click, and by the second touch', async () => {
    const move = await bench({ ability_finds: true });
    press(tag(), by);
    fireEvent(tag(), new PointerEvent('click', { bubbles: true, pointerType: by }));
    if (by === 'touch') {
      await later(400);
      expect(sent).toEqual([]);
      press(tag(), by);
    }
    await waitFor(() => expect(sent).toEqual([move]));
  });

  // A second one came up under it, its Hit Points a white strip at its feet, until the server had answered (2026-12-24).
  it('is used where it stands: no second one is taken along meanwhile', async () => {
    waits = true;
    const move = await bench();
    press(tag(), by);
    await later(400);
    press(tag(), by);
    await waitFor(() => expect(sent).toEqual([move]));
    await later(50);
    expect(document.querySelector<HTMLElement>('.t-held')!.hidden).toBe(true);
  });

  it('is used by the big button, or let be by a press elsewhere', async () => {
    const move = await bench();
    press(tag(), by);
    await screen.findByText(word);
    press(document.querySelector('.pk-prizes')!, by);
    await waitFor(() => expect(screen.queryByText(word)).toBeNull());
    press(tag(), by);
    fireEvent.click(await screen.findByText(word));
    await waitFor(() => expect(sent).toEqual([move]));
  });
});

// The first press on Miraidon took it up, its red bar came to stand under the pointer, and the second press of the same double click used Tandem Unit (the match player, 2026-12-24).
it('an Ability that comes up under the pointer is not used by the second press of a double click', async () => {
  const { board, moves } = recorded.fight, id = board.you.active as keyof typeof board.cards, use = moves.find((m) => m.source === `${id}:ability`)!;
  const { mine } = await sit('fight', { board: { cards: { ...board.cards, [id]: { ...board.cards[id], ability_finds: true } } } });
  press(mine.querySelector('.pk-scan')!, 'mouse');
  press(mine.querySelector('.pk-power')!, 'mouse');
  await later(400);
  expect(sent).toEqual([]);
  press(mine.querySelector('.pk-power')!, 'mouse');
  await waitFor(() => expect(sent).toEqual([use.id]));
});

// Every card taken or thrown away wanted two clicks, some 25 in a match, though Undo went on working (critic, 2026-12-24).
describe('a card of the hand that is asked for', () => {
  const ask = { words: 'Concealed Cards: discard an Energy', where: 'hand', options: recorded.fight.board.you.hand, picked: [], source: 'Concealed Cards', option_words: null, may_stop: null, lay: null, looked_at: [], final: [] as string[] };
  const [id] = ask.options, card = () => document.querySelector(`.pk-spread [data-thing=${id}]`)!; // it lies in the tray
  const asked = (final: string[] = []) => sit('fight', {
    board: { ask: { ...ask, final } },
    moves: ask.options.map((o) => ({ ...recorded.fallen.moves[0], id: `pick|${o}`, kind: 'pick', label: `Discard ${o}`, source: null, targets: [o], placement: null })),
  });

  it('is the answer with one click where Undo takes it back', async () => {
    await asked();
    press(card(), 'mouse');
    await waitFor(() => expect(sent).toEqual([`pick|${id}`]));
  });

  it.each([['it cannot be taken back', 'mouse', [id]], ['a finger has not seen it yet', 'touch', []]])('is pointed out first where %s, and one button takes it', async (_, by, final) => {
    await asked(final);
    press(card(), by);
    const done = await waitFor(() => { const button = document.querySelector('.t-controls .t-end')!; expect(button.textContent).toBe('Discard it'); return button; });
    await later(100);
    expect(sent).toEqual([]);
    fireEvent.click(done);
    await waitFor(() => expect(sent).toEqual([`pick|${id}`]));
  });
});

// Superior Energy Retrieval: the first of two cards bore no mark, "Discard it" did not say which, and the Counter Catcher beside the one that
// was meant had gone (match b3cf0ed95ec9407e, 2026-12-24).
describe('two cards of the hand are asked for', () => {
  const { board, moves: [, , , , , , , end] } = recorded.fight, cards = board.cards as unknown as Record<string, object>;
  const hand = ['c28', 'c99', 'c98'], of: Record<string, string[]> = { c28: ['c28'], c99: ['c99', 'c98'] };
  const asks = (picked: string[]) => ({ ...board, you: { ...board.you, hand }, cards: { ...cards, c99: { ...cards.c28, name: 'Iono', kind: 'Supporter' }, c98: { ...cards.c28, name: 'Iono', kind: 'Supporter' } },
    ask: { words: `Ultra Ball: discard 2 (${picked.length + 1} of 2)`, where: 'hand', options: ['c28', 'c99'], picked, source: 'Ultra Ball', option_words: null, may_stop: null, looked_at: [], final: [],
      lay: { many: 2 - picked.length, least: 2 - picked.length, of, got: picked.length, does: 'Discard {}' } } });
  const two = () => sit('fight', { board: asks([]), moves: ['c28', 'c99'].map((o) => ({ ...end, id: `pick|${o}`, kind: 'pick', label: `Discard ${o}`, targets: [o] })) });
  const card = (id: string) => document.querySelector(`.pk-spread [data-thing=${id}]`)!, marked = () => [...document.querySelectorAll('.pk-spread .t-chosen')].map((e) => e.closest('[data-thing]')!.getAttribute('data-thing'));
  const big = () => document.querySelector('.t-controls .t-end')!;

  it('the first bears its mark, the button counts, and a second press takes it back', async () => {
    await two();
    expect(document.querySelector('.pk-spread-head strong')!.textContent).toBe('Ultra Ball: discard 2');
    expect(document.querySelector('.pk-hand [data-id=c28]')).toBeNull(); // it is not in two places
    expect(big().getAttribute('aria-disabled')).toBe('true');
    press(card('c28'), 'touch');
    await waitFor(() => expect(marked()).toEqual(['c28']));
    expect(big().textContent).toBe('1 more');
    await later(450);
    press(card('c28'), 'touch');
    await waitFor(() => expect(marked()).toEqual([]));
    press(card('c99'), 'touch');
    press(card('c28'), 'touch');
    await waitFor(() => expect(big().textContent).toBe('Discard 2'));
    expect(new Set(marked())).toEqual(new Set(['c28', 'c99']));
    expect(sent).toEqual([]);
  });

  it('two alike are two, and the rules are given the one they ask for', async () => {
    await two();
    press(card('c99'), 'touch');
    press(card('c98'), 'touch');
    await waitFor(() => expect(big().textContent).toBe('Discard 2'));
    fireEvent.click(big());
    await waitFor(() => expect(sent[0]).toBe('pick|c99'));
  });

  // With an answer that took 0.35 s the second of two quick clicks was lost (2026-12-24): it was meant for the same question, which had been seen.
  // Made by itself with the second, the press meant for "Discard 2" fell on "End turn", which stood there by then.
  it('two quick clicks of a mouse mark both, and nothing is made before the button', async () => {
    slow = 300;
    then = [{ n: 1, by: 'you', kind: 'part', label: 'Discard c28', source: null, targets: ['c28'], placement: null, board: asks(['c28']), beats: [], undoes: null }];
    await two();
    press(card('c28'), 'mouse');
    press(card('c99'), 'mouse');
    await waitFor(() => expect(big().textContent).toBe('Discard 2'));
    await later(450);
    expect(sent).toEqual([]);
    fireEvent.click(big());
    await waitFor(() => expect(sent).toEqual(['pick|c28', 'pick|c99']), { timeout: 4000 });
  });
});

// "2 Miraidon ex / 1 Miraidon ex / None" were words over both Actives, the Energy of Electric Generator lay on a pale sheet over theirs, and
// "Attach none" was the bright button before anything was laid (critic-14a, 2026-12-24).
describe('every question that takes cards has one shape', () => {
  const { board, moves: [, , , , , , , end] } = recorded.fight, cards = board.cards as unknown as Record<string, object>;
  const names = () => [...document.querySelectorAll('.pk-spread-card')].map((e) => e.getAttribute('data-thing'));
  const big = () => document.querySelector('.t-controls .t-end')!, refuses = () => document.querySelector('.pk')!.hasAttribute('data-refuses');
  const ask = { picked: [], option_words: null, looked_at: [], final: [] };

  it('cards all alike lie in the tray, as many as can be taken are marked, and one press takes them', async () => {
    const two = { ...cards, c98: { ...cards.c28 }, c99: { ...cards.c28 } };
    await sit('fight', {
      board: { ...board, cards: two, ask: { ...ask, words: 'Tandem Unit: put up to 2 on your Bench', where: 'deck', options: ['c98'], source: 'Tandem Unit', may_stop: 'None', lay: { many: 2, least: 0, of: { c98: ['c98', 'c99'] }, got: 0, does: 'Put {} on the Bench', counted: true } } },
      moves: ['2', '1', '0'].map((n) => ({ ...end, id: `pick|${n}`, kind: 'pick', label: `Take ${n}`, targets: [] })),
    });
    expect(names()).toEqual(['c98', 'c99']);
    expect(document.querySelector('.pk-asked')).toBeNull();
    await waitFor(() => expect(big().textContent).toBe('Bench 2'));
    press(document.querySelector('.pk-spread [data-thing=c99]')!, 'mouse');
    await waitFor(() => expect(big().textContent).toBe('Bench 1'));
    await later(450);
    press(document.querySelector('.pk-spread [data-thing=c98]')!, 'mouse');
    await waitFor(() => expect(big().textContent).toBe('None'));
    expect(refuses()).toBe(true);
    await later(450);
    press(document.querySelector('.pk-spread [data-thing=c98]')!, 'mouse');
    await waitFor(() => expect(big().textContent).toBe('Bench 1'));
    fireEvent.click(big());
    await waitFor(() => expect(sent).toEqual(['pick|1']));
  });

  // Secret Box with eleven cards and a search of the whole deck lay over both Actives (2026-12-24): the tray has one height, and more cards are more columns.
  it.each([[1, 1, 1], [11, 1, 11], [32, 2, 16]])('%i cards lie in %i row(s) of %i, all of them at once', async (n, rows, cols) => {
    const many = Object.fromEntries(Array.from({ length: n }, (_, i) => [`k${i}`, { ...cards.c28, name: `Kind ${i}` }]));
    await sit('fight', {
      board: { ...board, cards: { ...cards, ...many }, ask: { ...ask, words: 'Secret Box: take a card', where: 'deck', options: Object.keys(many), source: 'Secret Box', may_stop: null, lay: null } },
      moves: Object.keys(many).map((id) => ({ ...end, id: `pick|${id}`, kind: 'pick', source: id, label: `Take ${id}`, targets: [] })),
    });
    const tray = document.querySelector<HTMLElement>('.pk-spread')!;
    expect(names()).toHaveLength(n);
    expect([tray.dataset.rows, tray.style.getPropertyValue('--cols')]).toEqual([String(rows), String(cols)]);
    expect(css).toMatch(/^\.pk-spread \{[^}]* height: calc\(/m);
  });

  it.each(['mouse', 'touch'])('with a %s, Energy goes from the tray on to a Pokémon, pulled or pressed, and is made by the button', async (by) => {
    const me = board.you.active!, energy = { name: 'Lightning Energy', kind: 'Energy' };
    const { mine } = await sit('fight', {
      board: { ...board, cards: { ...cards, e1: energy, e2: energy }, ask: { ...ask, words: 'Electric Generator: attach 2 Lightning Energy', where: 'play', options: [me], source: 'Electric Generator', may_stop: 'No more', lay: { many: 2, energy: 'Lightning', cards: ['e1', 'e2'] } } },
      moves: [{ ...end, id: `pick|${me}`, kind: 'pick', label: 'Attach it', targets: [me] }, { ...end, id: 'stop', kind: 'stop', label: 'No more', targets: [] }],
    });
    expect(names()).toEqual(['e1', 'e2']);
    expect(big().textContent).toBe('Attach none');
    expect(refuses()).toBe(true);
    mine.getBoundingClientRect = () => boxOf(WHERE.theirs); // a way off from where the pull begins
    pull(document.querySelector('.pk-spread [data-thing=e2]')!, mine, WHERE.theirs, by);
    await waitFor(() => expect(big().textContent).toBe('Attach 1'));
    expect(refuses()).toBe(false);
    expect(document.querySelector('.pk-spread [data-thing=e2]')!.hasAttribute('data-gone')).toBe(true);
    expect(sent).toEqual([]);
    await later(450);
    press(mine, by);
    await waitFor(() => expect(big().textContent).toBe('Attach 2'));
    fireEvent.click(big());
    await waitFor(() => expect(sent).toEqual([`pick|${me}`]));
  });
});

// "Hail Blade: 0 damage so far", "Discard it: +60", and what it does nowhere but in words, half of them off a phone (critic-13b, 2026-12-24).
it('an attack that asks how much: its Energy is what one touches, the target shows what is left, one button strikes', async () => {
  const { board, moves: [, , , , , , , end] } = recorded.fight, all = board.cards as unknown as Record<string, { hp_left: number; energy: { id: string; type: string }[]; attacks: object[] }>, me = board.you.active!, foe = board.foe.active!;
  const energy = ['e1', 'e2', 'e3'].map((id) => ({ id, type: 'Water' })), left = all[foe].hp_left, harm = [0, left - 10, left, left + 60];
  const asks = { ...board, cards: { ...all, [me]: { ...all[me], energy, attacks: [{ ...all[me].attacks[0], name: 'Hail Blade' }] }, e1: { name: 'Water Energy' }, e2: { name: 'Water Energy' }, e3: { name: 'Water Energy' } },
    ask: { words: 'Hail Blade: 0 damage so far', where: 'energy', options: ['e1'], picked: [], source: 'Hail Blade', option_words: null, may_stop: 'Strike for 0', looked_at: [], final: [],
      lay: { many: 3, least: 0, of: { e1: ['e1', 'e2', 'e3'] }, got: 0, harm } } };
  await sit('fight', { board: asks, moves: [{ ...end, id: 'pick|e1', kind: 'pick', label: 'Discard Water Energy: 60 more', targets: ['e1'] }, { ...end, id: 'stop', kind: 'stop', label: 'Strike for 0', targets: [] }] });
  const bead = (id: string) => document.querySelector(`.pk-front[data-who=you] .pk-beads [data-thing=${id}]`)!, big = () => document.querySelector('.t-controls .t-end')!;
  const theirs = document.querySelector('.pk-front[data-who=foe]')!;
  expect(big().textContent).toBe('Strike for 0');
  press(bead('e2'), 'touch');
  await waitFor(() => expect(big().textContent).toBe(`Strike for ${left - 10}`));
  expect(bead('e2').querySelector('.t-chosen')).toBeTruthy();
  expect(theirs.querySelector('.pk-hp em')!.textContent).toBe('10');
  expect(document.querySelector('.pk-front[data-who=you] .pk-force')!.textContent).toBe(String(left - 10));
  expect(theirs.querySelector('.t-fate')).toBeNull();
  press(bead('e3'), 'touch');
  await waitFor(() => expect(theirs.querySelector('.t-fate[data-kind=dies]')).toBeTruthy());
  expect(document.querySelectorAll('.pk-asked button').length).toBe(0);
  fireEvent.click(big());
  await waitFor(() => expect(sent[0]).toBe('pick|e1'));
});

describe.each(['mouse', 'touch'])('with a %s, an Ability', (by) => {
  const box = () => document.querySelector('.pk-front[data-who=you] .pk-power')!;
  it('that has no target is pointed out by a press, and used by a second one', async () => {
    await sit('fight');
    const clock = vi.spyOn(performance, 'now').mockReturnValue(performance.now()); // however slow the machine
    press(box(), by);
    press(box(), by); // a double click is one press
    clock.mockRestore();
    await later(400);
    expect(sent).toEqual([]);
    expect(screen.getByText('Use Tandem Unit').closest('button')).toBeTruthy();
    press(box(), by);
    await waitFor(() => expect(sent).toEqual(['ability|c0']));
  });

  it('is used by the big button, or let be by a press elsewhere', async () => {
    await sit('fight');
    press(box(), by);
    const use = await screen.findByText('Use Tandem Unit');
    press(document.querySelector('.pk-front[data-who=foe] .pk-scan')!, by);
    await waitFor(() => expect(screen.queryByText('Use Tandem Unit')).toBeNull());
    expect(use.isConnected).toBe(false);
    press(box(), by);
    fireEvent.click(await screen.findByText('Use Tandem Unit'));
    await waitFor(() => expect(sent).toEqual(['ability|c0']));
  });

  it('stays pointed out when its big button comes up under a mouse that lies on "End turn"', async () => {
    await sit('fight');
    const end = document.querySelector('.t-controls .t-end[data-move]')!;
    press(box(), by);
    await screen.findByText('Use Tandem Unit');
    fireEvent.pointerLeave(end, { pointerType: 'mouse' });
    expect(screen.queryByText('Use Tandem Unit')).toBeTruthy();
  });

  it('that is aimed is pulled onto its target', async () => {
    const { theirs } = await sit('aims');
    pull(box(), theirs, WHERE.theirs, by);
    await waitFor(() => expect(sent).toEqual(['ability|c0|c14']));
  });

  it('that is aimed at theirs only does not keep its Pokémon from the Bench', async () => {
    await sit('aims');
    const ralts = document.querySelector<HTMLElement>('.pk-bench[data-who=you] .pk-mon')!;
    pull(box(), ralts, WHERE.bench, by);
    await screen.findByRole('dialog'); // which Energy pays for it
    expect(sent).toEqual([]);
  });
});

it.each(['mouse', 'touch'])('an attack that was pressed strikes whom is pressed next, wherever on its card that is (%s)', async (by) => {
  const { mine, theirs } = await sit('fight');
  press(mine.querySelector('.pk-strike')!, by);
  const whom = await waitFor(() => { const e = theirs.querySelector<HTMLElement>('.pk-whom'); expect(e).toBeTruthy(); return e!; });
  const sheet = document.head.appendChild(document.createElement('style'));
  sheet.textContent = css;
  const layer = (e: Element) => Number(getComputedStyle(e).zIndex) || 0;
  expect(layer(whom)).toBeGreaterThan(Math.max(...[...whom.parentElement!.children].filter((e) => e !== whom).map(layer))); // once it lay under the attacks' words
  sheet.remove();
  press(whom, by);
  await waitFor(() => expect(sent).toEqual(['attack|0']));
});

// It was shown to its end, and the big button said "End turn": pressed, it threw the attack away (2026-12-24).
describe.each(['mouse', 'touch'])('with a %s, an attack that was pressed', (by) => {
  const word = 'Use Photon Blaster', plates = () => document.querySelectorAll<HTMLElement>('.pk-front[data-who=you] .pk-strike');
  /** Miraidon ex with a second attack that it can make. */
  const two = () => {
    const { board, moves } = recorded.fight, id = board.you.active, cards = board.cards as unknown as Record<string, { attacks: object[] }>, attack = moves.find((m) => m.kind === 'attack')!;
    return sit('fight', { board: { cards: { ...cards, [id]: { ...cards[id], attacks: [...cards[id].attacks, { ...cards[id].attacks[0], name: 'Tackle' }] } } }, moves: [...moves, { ...attack, id: 'attack|1', label: 'Tackle: 20 damage to Munkidori (110 → 90)' }] });
  };

  it('is made by the big button, whatever the pointer passes on the way there', async () => {
    await two();
    press(plates()[0], by);
    const use = await screen.findByText(word);
    fireEvent.pointerLeave(plates()[0], { pointerType: by });
    fireEvent.pointerEnter(plates()[1], { pointerType: by });
    fireEvent.pointerLeave(plates()[1], { pointerType: by });
    fireEvent(use, new PointerEvent('pointerdown', { bubbles: true, pointerType: by }));
    fireEvent.blur(plates()[0]);
    expect(use.isConnected).toBe(true);
    fireEvent.click(use);
    fireEvent.click(document.querySelector('.t-controls .t-end[data-move=end]')!); // the second press of a double click
    await waitFor(() => expect(sent).toEqual(['attack|0']));
    await later(100);
    expect(sent).toEqual(['attack|0']);
  });

  it('is let be by a press elsewhere, and by Escape', async () => {
    await two();
    for (const away of [() => press(document.querySelector('.pk-prizes')!, by), () => fireEvent.keyDown(window, { key: 'Escape' })]) {
      press(plates()[0], by);
      await screen.findByText(word);
      away();
      await waitFor(() => expect(screen.queryByText(word)).toBeNull());
    }
    press(plates()[0], by);
    press(plates()[1], by);
    await screen.findByText('Use Tackle');
    expect(screen.queryByText(word)).toBeNull();
    expect(sent).toEqual([]);
  });
});

it('a mouse that passes an attack does not change the big button', async () => {
  const { mine } = await sit('fight');
  fireEvent.pointerEnter(mine.querySelector('.pk-strike')!, { pointerType: 'mouse' });
  await waitFor(() => expect(mine.querySelector('.pk-strike[data-aimed]')).toBeTruthy());
  expect(document.querySelector('.pk-use')).toBeNull();
});

it('an attack that does nothing says 0 and why, and nobody is sent into it', async () => {
  const { mine } = await sit('wall');
  expect(mine.querySelector('.pk-force')!.textContent).toBe('0');
  expect(mine.querySelector<HTMLElement>('.pk-strike')!.dataset.say).toMatch(/^0 damage: Safeguard lets no damage from a Pokémon ex through\./);
  expect(screen.queryByText(/ttack to end your turn|then attack/)).toBeNull();
});

it.each(['mouse', 'touch'])('after a Knock Out a Benched Pokémon is dragged to the front (%s)', async (by) => {
  await sit('fallen');
  const raikou = document.querySelector<HTMLElement>('.pk-bench[data-who=you] .pk-mon')!, front = document.querySelector('.pk-front[data-who=you]')!;
  pull(raikou, front, [400, 300], by);
  await waitFor(() => expect(sent).toEqual([`pick|${raikou.dataset.thing}`]));
});

// Cruel Arrow went for their Active before it had asked whom it hits, and "Evolution", which hurts nobody, did too (2026-12-23).
it('an attack that has hit nobody yet does not go for their Active', async () => {
  await sit('fight');
  const { board } = recorded.fight, told = vi.spyOn(CSSStyleDeclaration.prototype, 'setProperty');
  HTMLElement.prototype.animate = () => ({}) as Animation;
  then = [{ n: 1, by: 'you', kind: 'attack', label: 'Cruel Arrow', source: board.you.active, targets: [board.foe.active], placement: null, board, beats: [], undoes: null }];
  const attack = document.querySelector('.pk-strike[role=button]:not([aria-disabled])')!;
  press(attack, 'mouse');
  await later(400);
  press(attack, 'mouse');
  await waitFor(() => expect(sent).toHaveLength(1));
  await later(700);
  Reflect.deleteProperty(HTMLElement.prototype, 'animate');
  expect(told.mock.calls.filter(([name]) => name.startsWith('--blow'))).toEqual([]);
});

// One let go of the attack, their bar filled up again, and went down a second time under the blow (2026-12-23).
it('what an attack will leave stays foreseen until it hits', async () => {
  await sit('fight');
  const { board } = recorded.fight, foe = board.foe.active, cards = board.cards as Record<string, { hp_left?: number }>;
  const after = { ...board, you: { ...board.you, hand: [...board.you.hand, 'drawn'] }, cards: { ...cards, [foe]: { ...cards[foe], hp_left: 30 } } }, whole = String(cards[foe].hp_left);
  foreseen = after;
  then = [{ n: 1, by: 'you', kind: 'attack', label: 'Photon Blaster', source: board.you.active, targets: [foe], placement: null, board: after, undoes: null,
    beats: [{ kind: 'strike', by: board.you.active, at: [foe], name: 'Tackle', type: 'Lightning', n: 80 }, { kind: 'damage', by: board.you.active, on: foe, n: 80, left: 30 }] }];
  const said: string[] = [], early: string[] = []; // backs of cards that have not been drawn yet, once it is let go
  const look = () => { const bar = document.querySelector('.pk-front[data-who=foe] .pk-hp')!, will = bar.querySelector('em:not([data-went])'), now = bar.querySelector('b')!.textContent! + (will ? ` then ${will.textContent}` : ''); if (said[said.length - 1] !== now) said.push(now); if (sent.length) early.push(...[...document.querySelectorAll<HTMLElement>('.pk-hand [data-ghost]')].map((e) => e.dataset.thing!)); };
  look();
  const watch = setInterval(look, 10);
  const attack = document.querySelector('.pk-strike[role=button]:not([aria-disabled])')!;
  press(attack, 'mouse');
  await waitFor(() => expect(said).toHaveLength(2));
  await later(400);
  press(attack, 'mouse');
  await waitFor(() => expect(said[said.length - 1]).toBe('30'), { timeout: 5000 });
  clearInterval(watch);
  expect(said.slice(0, 2)).toEqual([whole, `${whole} then 30`]);
  expect(said.slice(2)).not.toContain(whole); // it only counts down now
  expect(early).toEqual([]);
});

// So did the number of their attack that yours changes (2026-12-23).
it('what their attack will do after yours stays foreseen until it hits', async () => {
  const { mine, theirs } = await sit('fight');
  const { board } = recorded.fight, foe = board.foe.active, cards = board.cards as unknown as Record<string, { attacks: object[] }>;
  const after = { ...board, cards: { ...cards, [foe]: { ...cards[foe], hp_left: 30, attacks: [{ ...cards[foe].attacks[0], now: 90, now_most: 90 }] } } };
  foreseen = after;
  then = [{ n: 1, by: 'you', kind: 'attack', label: 'Photon Blaster', source: board.you.active, targets: [foe], placement: null, board: after, undoes: null,
    beats: [{ kind: 'strike', by: board.you.active, at: [foe], name: 'Tackle', type: 'Lightning', n: 80 }, { kind: 'damage', by: board.you.active, on: foe, n: 80, left: 30 }] }];
  const said = ['60'], look = () => { const now = document.querySelector('.pk-front[data-who=foe] .pk-force')!.textContent!; if (said[said.length - 1] !== now) said.push(now); };
  const watch = setInterval(look, 10), tap = (part: Element, spot: readonly [number, number]) => { lies = part; point('pointerdown', part, spot, 'touch'); point('pointerup', part, spot, 'touch'); };
  tap(mine.querySelector('.pk-scan')!, WHERE.mine);
  await later(200);
  tap(theirs.querySelector('.pk-scan')!, WHERE.theirs);
  await waitFor(() => expect(said).toEqual(['60', '90']));
  await later(400);
  tap(theirs.querySelector('.pk-scan')!, WHERE.theirs);
  await waitFor(() => expect(document.querySelector('.pk-front[data-who=foe] .pk-hp b')!.textContent).toBe('30'), { timeout: 5000 });
  await later(300);
  clearInterval(watch);
  expect(sent).toEqual(['attack|0']);
  expect(said).toEqual(['60', '90']);
});

// On a phone a first tap on the attack unfolded its words in it and pushed the Ability up: the second tap hit what the first had not seen (2026-12-23).
it.each(['mouse', 'touch'])('what a plate says stands in no box among them, and why it cannot be used stands over it (%s)', async (by) => {
  const why = 'Needs 2 Lightning';
  const { mine } = await sit('fight', { moves: recorded.fight.moves.map((m) => (m.kind === 'attack' ? { ...m, why_not: why } : m.kind === 'retreat' ? { ...m, why_not: 'Not now' } : m)) });
  expect([...mine.querySelector('.pk-plates')!.children].every((e) => e.matches('.pk-power, .pk-strike'))).toBe(true);
  const attack = mine.querySelector<HTMLElement>('.pk-strike')!;
  attack.getBoundingClientRect = () => new DOMRect(20, 200, 150, 40);
  press(attack, by);
  expect((await screen.findByText(why)).style.top).toBe('190px');
  expect(sent).toEqual([]);
  press(mine.querySelector('.pk-power')!, by); // on to the one beside it: only that one speaks
  await screen.findByText('Use Tandem Unit');
  expect(screen.queryByText(why)).toBeNull();
});

it('every plate says itself, on both sides, and not while its Pokémon is what a touch means', async () => {
  const { mine, theirs } = await sit('fight');
  const says = (mon: Element, sel: string) => { const e = mon.querySelector<HTMLElement>(sel)!; return [e.getAttribute('aria-label'), 'ownTouch' in e.dataset ? e.dataset.say!.replace(/\u00a0/g, ' ') : undefined]; };
  expect(says(mine, '.pk-strike')).toEqual(['Photon Blaster', expect.stringMatching(/^220 damage to Munkidori, which has 110 HP: Knocked Out\.\n/)]);
  expect(says(mine, '.pk-power')).toEqual(['Tandem Unit', expect.stringMatching(/Basic Lightning Pokémon/)]);
  expect(says(theirs, '.pk-strike')).toEqual(['Mind Bend', expect.stringMatching(/^Needs .*Then 60 damage to Miraidon ex: 220 → 160 HP\./)]);
  press(mine.querySelector('.pk-strike')!, 'mouse');
  await waitFor(() => expect(says(theirs, '.pk-strike')[1]).toBeUndefined());
});

// One click on a card of the hand laid it on the Bench as the match began, though he may only have wanted to look (2026-12-24).
it('as the match begins one click on a card of the hand does not put it on the Bench, a second one does', async () => {
  const id = recorded.fight.board.you.hand[0];
  const ask = { words: 'Put Pokémon on your Bench.', where: 'hand', options: [id], picked: [], source: null, option_words: null, may_stop: 'Ready', lay: null, looked_at: [], final: [] };
  await sit('fight', {
    board: { ask, turn: 0, whose_turn: null, phase: 'setup' },
    moves: [{ ...recorded.fallen.moves[0], id: `pick|${id}`, kind: 'pick', label: 'Put it on the Bench', source: null, targets: [id], placement: null }],
  });
  const card = document.querySelector(`.pk-hand [data-thing=${id}]`)!;
  press(card, 'mouse');
  await later(400);
  expect(sent).toEqual([]);
  press(card, 'mouse');
  await waitFor(() => expect(sent).toEqual([`pick|${id}`]));
});

// Answered, "Who goes first?" shrank into the small box over the Active Spot and stood there until the hands were dealt (2026-12-23).
it('a question that is answered stands as it was, the answer lit in it', async () => {
  waits = true;
  const ask = { words: 'You won the coin flip.', where: 'words', options: ['first', 'second'], picked: [], source: null, option_words: ['Go first', 'Go second'], may_stop: null, lay: null, looked_at: [] };
  const move = (to: string) => ({ ...recorded.fallen.moves[0], id: `pick|${to}`, kind: 'pick', label: `You choose: ${to}`, source: null, targets: [], placement: null, why_not: null });
  await sit('fallen', { board: { ask, turn: 0, whose_turn: null, phase: 'setup' }, moves: [move('first'), move('second')] });
  await later(400); // a button that has just come up is not pressed
  fireEvent.click(screen.getByText('Go second'));
  await waitFor(() => expect(sent).toEqual(['pick|second']));
  await later(100);
  const box = document.querySelector<HTMLElement>('.pk-asked')!;
  expect([box.dataset.big, box.dataset.place]).toEqual(['', undefined]);
  expect([...box.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Go first', 'Go second']);
});

it('what is lit in the pile or in the hand need not be named on the button', () => {
  const word = (label: string) => pickWord({ label } as Move);
  expect(['Put Fezandipiti ex on the Bench', 'Take Basic Lightning Energy', 'Take back Iono', 'Shuffle back Raikou', 'Discard Nest Ball', 'Move Lightning Energy from Raikou (Bench 1)'].map(word)).toEqual(['Bench it', 'Take it', 'Take it back', 'Shuffle it back', 'Discard it', 'Move it']);
  expect(['Send in Raikou (Bench 2)', 'Attach to Miraidon ex (Active)', 'Move it to Latias ex (Bench 3)', 'Take from Ralts (Bench 1)', 'Lightning Energy to Raikou (Bench 1)'].map(word)).toEqual(['Send in Raikou', 'Attach to Miraidon ex', 'Move it to Latias ex', 'Take them', 'To Raikou']);
});

it('the sign for the Energy of a turn has the rim of what can be done until it is attached', async () => {
  const sign = () => document.querySelector<HTMLElement>('.pk-once > span')!;
  await sit('fight');
  expect([sign().dataset.can, sign().dataset.used, sign().dataset.say]).toEqual(['', undefined, expect.stringMatching(/^One Energy a turn.*You still can\.$/)]);
  document.body.innerHTML = '';
  await sit('fight', { board: { you: { ...recorded.fight.board.you, energy_attached_this_turn: true } } });
  expect([sign().dataset.can, sign().dataset.used, sign().dataset.say]).toEqual([undefined, '', expect.stringMatching(/Done for this turn\.$/)]);
});

// It lay over "End turn" until one had taken a first Prize card: still there in turn 8 (2026-12-23).
it.each([[2, true], [5, false]])('what wins is said to a newcomer until the first own turn is over (turn %i: %s)', async (turn, said) => {
  localStorage.clear();
  await sit('fight', { board: { turn, you: { ...recorded.fight.board.you, prizes_left: 6 } } });
  expect(!!screen.queryByText(/and six win/)).toBe(said);
});

// The two arrows look like a button, stand over one and did nothing (2026-12-24).
describe.each(['mouse', 'touch'])('with a %s, the sign for retreating', (by) => {
  const sign = () => document.querySelector<HTMLElement>('.pk-once [aria-label=Retreat]')!, raikou = () => document.querySelector<HTMLElement>('.pk-bench[data-who=you] .pk-mon')!;
  const click = () => { press(sign(), by); fireEvent.click(sign()); };

  it('takes up the Active: the Bench is lit, what it costs is shown, and who is pressed there comes in', async () => {
    await sit('fight');
    expect(document.querySelector('.pk-price')).toBeNull();
    click();
    await waitFor(() => expect(raikou().dataset.can).toBe('spot'));
    expect(document.querySelector('.pk-price')!.textContent).toBe('1');
    expect(document.querySelector<HTMLElement>('.pk-price .pk-bead')!.dataset.type).toBe('Lightning');
    click();
    await waitFor(() => expect([raikou().dataset.can, document.querySelector('.pk-price')]).toEqual([undefined, null]));
    click();
    const tap = () => { lies = raikou().querySelector('.pk-scan')!; point('pointerdown', lies, WHERE.bench, by); point('pointerup', lies, WHERE.bench, by); };
    await waitFor(() => expect(raikou().dataset.can).toBe('spot'));
    tap();
    if (by === 'touch') { await later(400); tap(); } // a finger is shown first
    await waitFor(() => expect(sent).toEqual([`retreat|${raikou().dataset.thing}|c1`]));
  });

  it('gives the Active nothing that was held', async () => {
    const [bolt] = recorded.fight.board.you.hand;
    const { mine } = await sit('fight');
    lies = document.querySelector<HTMLElement>(`.pk-hand [data-thing=${bolt}]`)!;
    point('pointerdown', lies, [500, 800], by);
    point('pointerup', lies, [500, 800], by);
    await waitFor(() => expect(mine.dataset.can).toBe('spot'));
    document.elementFromPoint = (x) => (x === WHERE.mine[0] ? mine : lies);
    click();
    await waitFor(() => expect(document.querySelector('.pk-price')).toBeTruthy());
    await later(400);
    expect(sent).toEqual([]);
  });

  it('answers no question with the Active', async () => {
    const { board, moves } = recorded.fight, me = board.you.active, ask = { ...recorded.fallen.board.ask, words: 'Choose a Pokémon.', options: [me, 'c4'] };
    await sit('fight', { board: { ask }, moves: [...moves.filter((m) => m.kind === 'retreat'), ...[me, 'c4'].map((id) => ({ ...recorded.fallen.moves[0], id: `choose|${id}`, source: id }))] });
    click();
    await screen.findByText('Not now');
    await later(400);
    expect(sent).toEqual([]);
  });

  it('says why where it cannot be done, and its price once', async () => {
    const why = 'Retreating costs 1 Energy', { board, moves } = recorded.fight, cards = board.cards as unknown as Record<string, object>;
    await sit('fight', { board: { cards: { ...cards, [board.you.active]: { ...cards[board.you.active], energy: [] } } }, moves: moves.map((m) => (m.kind === 'retreat' ? { ...m, why_not: why } : m)) });
    expect(sign().dataset.say).toBe('Once a turn, drag your Active Pokémon onto one on the Bench. It costs 1 Energy. Miraidon ex has none.');
    click();
    await screen.findByText(why);
    expect(raikou().dataset.can).not.toBe('spot');
    expect(sent).toEqual([]);
  });
});
