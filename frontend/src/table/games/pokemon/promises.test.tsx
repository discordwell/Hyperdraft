/** What the page of Pokémon promises. Above each test: what a player met, and when. The positions are the server's own (`recorded/pokemon.json`). */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { Here, type Play } from '../../here';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import game from './index';
import recorded from '../../recorded/pokemon.json';
import { PokemonHand } from './Hand';
import { force } from './Mon';
import { markSays } from './says';
import type { Card, PokemonBoard } from './types';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };

beforeAll(async () => { await loadGame('pokemon'); }, 30_000);

let sent: string[], then: object[], slow: number, lies: Element | null, ahead: number; // the steps a move brings, ms until the server answers, what is under the pointer, how much later it is
beforeEach(() => {
  [sent, then, slow, lies, ahead] = [[], [], 0, null, 0];
  const now = performance.now.bind(performance);
  vi.spyOn(performance, 'now').mockImplementation(() => now() + ahead);
  markIntro('pokemon');
  document.elementFromPoint = () => lies;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const { board: fight, moves: MOVES } = recorded.fight, cards = fight.cards as unknown as Record<string, { attacks: object[]; hp_left: number }>, me = fight.you.active!, [benched] = fight.you.bench;
const END = MOVES.find((m) => m.kind === 'end')!, STRIKE = MOVES.find((m) => m.kind === 'attack')!, ABILITY = MOVES.find((m) => m.source === `${me}:ability`)!;
const pick = (id: string, label: string, targets: string[] = [id], more: object = {}) => ({ ...END, id: `pick|${id}`, kind: 'pick', label, targets, ...more });
const ASK = { words: '', where: 'hand', options: [] as string[], picked: [] as string[], source: null, option_words: null, may_stop: null, lay: null, looked_at: [], final: [] as string[] };

const WHERE = { mine: [100, 300], theirs: [700, 300], bench: [100, 700] } as const;
const $ = (sel: string) => document.querySelector<HTMLElement>(sel)!, thing = (id: string, where = '') => $(`${where} [data-thing=${id}]`), big = () => $('.t-controls .t-end');

/** The page of a match in which it is your turn in that recorded position. */
async function sit(name: 'fight' | 'aims', change: { board?: object; moves?: object[] } = {}) {
  const board = { ...recorded[name].board, ...change.board };
  const step = { n: 0, by: null, kind: 'deal', label: 'The cards are dealt', source: null, targets: [], placement: null, board, beats: [], undoes: null };
  const page = {
    id: 'm1', game: 'pokemon', level: 'hard', decks: { you: { id: 'Miraidon', name: 'Miraidon' }, foe: { id: 'Gardevoir', name: 'Gardevoir' } }, last: 0,
    steps: [step], turn: 'you', ask: 'main', moves: change.moves ?? recorded[name].moves, undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const moves = url.endsWith('/move');
    if (moves) sent.push(JSON.parse(init!.body as string).move);
    if (moves && slow) await new Promise((ok) => setTimeout(ok, slow));
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board } : moves && then.length ? { ...page, steps: then, last: then.length } : page));
  });
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect($('.pk [data-can=use], .pk [data-can=spot], .pk-asked button')).toBeTruthy());
  const at = (sel: string, [x, y]: readonly [number, number]) => { const e = $(sel); if (e) e.getBoundingClientRect = () => new DOMRect(x - 90, y - 90, 180, 180); return e; };
  return { mine: at('.pk-front[data-who=you] .pk-mon', WHERE.mine), theirs: at('.pk-front[data-who=foe] .pk-mon', WHERE.theirs), bench: at('.pk-bench[data-who=you]', WHERE.bench) };
}

const point = (type: string, on: Element, [clientX, clientY]: readonly [number, number], pointerType: string) =>
  fireEvent(on, new PointerEvent(type, { bubbles: true, cancelable: true, clientX, clientY, button: 0, pointerType, pointerId: 1, isPrimary: true }));
/** Pressed on `part` and let go over `to`. */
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
/** Pressed and let go, long after the press before, or as the second of a double click. */
function press(on: Element, by: string, double = false) {
  if (!double) ahead += 1000;
  lies = on;
  point('pointerdown', on, WHERE.mine, by);
  point('pointerup', on, WHERE.mine, by);
}
/** Whatever was under way has come to its end: nothing (more) was made. */
const only = async (...moves: string[]) => { await new Promise((ok) => setTimeout(ok, 20)); expect(sent).toEqual(moves); };
const makes = (...moves: string[]) => waitFor(() => expect(sent).toEqual(moves));

// --- The Active under the hand -----------------------------------------------------------------------------------------------------------

// A pull by the middle of its card, to attack or to retreat, used its Ability, which cannot be taken back (2026-12-22).
it.each([['mouse', '.pk-power b'], ['touch', '.pk-power'], ['touch', '.pk-scan'], ['mouse', '.pk-strike']])('with a %s, the Active pulled by its %s attacks at theirs, retreats to the Bench, and does nothing let go on itself', async (by, part) => {
  const { mine, theirs } = await sit('fight');
  pull(mine.querySelector(part)!, mine, [130, 330], by);
  await only();
  pull(mine.querySelector(part)!, theirs, WHERE.theirs, by);
  await makes('attack|0');
  document.body.innerHTML = '';
  sent = [];
  const again = await sit('fight');
  pull(again.mine.querySelector(part)!, thing(benched, '.pk-bench'), WHERE.bench, by);
  await makes(`retreat|${benched}|c1`);
});

// Pulled from the Bench onto the Active nothing happened, and nothing said why (2026-12-28). Pressed there it is read, as before.
it.each(['mouse', 'touch'])('who waits on the Bench goes in when it is pulled onto the Active, and has no light for it (%s)', async (by) => {
  const { mine } = await sit('fight'), next = thing(benched, '.pk-bench');
  expect(next.dataset.can).toBeUndefined();
  press(next.querySelector('.pk-scan')!, by);
  await only();
  expect(mine.dataset.can).not.toBe('spot');
  pull(next.querySelector('.pk-scan')!, mine, [130, 330], by);
  await makes(`retreat|${benched}|c1`);
});

const TWO = { board: { cards: { ...cards, [me]: { ...cards[me], attacks: [...cards[me].attacks, { ...cards[me].attacks[0], name: 'Phantom Dive' }] } } }, moves: [...MOVES, { ...STRIKE, id: 'attack|1', label: 'Phantom Dive: 200' }] };

// "Phantom Dive: 200" pressed again and again did nothing: the choice went with the first look at it (on a phone, 2026-12-24).
it('of two attacks on whom they are to hit, the second touch on one of them makes it', async () => {
  const { mine, theirs } = await sit('fight', TWO);
  press(mine.querySelector('.pk-scan')!, 'touch');
  press(theirs, 'touch');
  const way = await waitFor(() => { const ways = document.querySelectorAll('.pk-strike[data-can=spot]'); expect(ways).toHaveLength(2); return ways[1]; });
  for (const made of [[], ['attack|1']]) {
    ahead += 1000;
    press(way, 'touch');
    await only(...made);
  }
});

// An attack was shown to its end, and the big button said "End turn": pressed, it threw the attack away (2026-12-24).
it.each(['mouse', 'touch'])('an attack that was pressed is made by the big button, and the second press of a double click does not end the turn (%s)', async (by) => {
  await sit('fight', TWO);
  const [first, second] = document.querySelectorAll('.pk-front[data-who=you] .pk-strike');
  press(first, by);
  await screen.findByText('Use Photon Blaster');
  press($('.pk-prizes'), by); // let be by a press elsewhere
  await waitFor(() => expect(screen.queryByText('Use Photon Blaster')).toBeNull());
  press(first, by);
  const use = await screen.findByText('Use Photon Blaster');
  fireEvent.pointerEnter(second, { pointerType: by }); // on the way there
  fireEvent.pointerLeave(second, { pointerType: by });
  fireEvent.click(use);
  fireEvent.click($('.t-controls .t-end[data-move=end]'));
  await makes('attack|0');
  await only('attack|0');
});

// --- Abilities and retreating ------------------------------------------------------------------------------------------------------------

// A press on the bar of a Benched one opened a sheet over the hand, and a second one put it back (2026-12-24). A double click used Tandem Unit (2026-12-24).
it.each([['mouse', me], ['touch', me], ['mouse', benched], ['touch', benched]])('with a %s, an Ability is chosen by one press and used by a second one, and a double click is one (%s)', async (by, id) => {
  const move = id === me ? ABILITY : { ...ABILITY, id: `ability|${id}`, source: id, label: 'Use Recon Directive, Drakloak (Bench 1)' };
  await sit('fight', { board: { cards: { ...cards, [benched]: { ...cards[benched], ability: { name: 'Recon Directive', text: 'Look at the top 2 cards of your deck.' } } } }, moves: id === me ? MOVES : [...MOVES, move] });
  const bar = $(id === me ? '.pk-front[data-who=you] .pk-power' : '.pk-bench[data-who=you] .pk-ability');
  press(bar, by);
  press(bar, by, true);
  await waitFor(() => expect($('.t-controls .pk-use').textContent).toBe(id === me ? 'Use Tandem Unit' : 'Recon Directive'));
  await only();
  press(bar, by);
  await makes(move.id);
});

// Three presses and two seconds, a dozen times in a match (2026-12-24): a mouse has read what stands under it.
it.each(['mouse', 'touch'])('an Ability that only finds something is used by the first click, and by the second touch (%s)', async (by) => {
  await sit('fight', { board: { cards: { ...cards, [me]: { ...cards[me], ability_finds: true } } } });
  const bar = $('.pk-front[data-who=you] .pk-power');
  press(bar, by);
  if (by === 'touch') {
    await only();
    press(bar, by);
  }
  await makes(ABILITY.id);
});

// The first press took Miraidon up, its red bar came to stand under the pointer, and the second one of the same double click used it (2026-12-24).
it('an Ability that comes up under the pointer is not used by the second press of a double click', async () => {
  const { mine } = await sit('fight', { board: { cards: { ...cards, [me]: { ...cards[me], ability_finds: true } } } });
  press(mine.querySelector('.pk-scan')!, 'mouse');
  press(mine.querySelector('.pk-power')!, 'mouse', true);
  await only();
  press(mine.querySelector('.pk-power')!, 'mouse');
  await makes(ABILITY.id);
});

// The two arrows look like a button, stand over one and did nothing (2026-12-24).
it.each(['mouse', 'touch'])('the sign for retreating takes up the Active, and who is pressed on the Bench comes in (%s)', async (by) => {
  await sit('fight');
  const sign = $('.pk-once [aria-label=Retreat]'), next = () => thing(benched, '.pk-bench');
  const click = () => { press(sign, by); fireEvent.click(sign); };
  click();
  await waitFor(() => expect(next().dataset.can).toBe('spot'));
  click();
  await waitFor(() => expect(next().dataset.can).toBeUndefined());
  click();
  await waitFor(() => expect(next().dataset.can).toBe('spot'));
  press(next().querySelector('.pk-scan')!, by);
  if (by === 'touch') press(next().querySelector('.pk-scan')!, by); // a finger is shown first
  await makes(`retreat|${benched}|c1`);
});

// A pull began by giving the Active the card that was held (2026-12-24).
it.each(['mouse', 'touch'])('the sign for retreating gives the Active nothing that was held (%s)', async (by) => {
  const { mine } = await sit('fight'), sign = $('.pk-once [aria-label=Retreat]');
  press(thing(fight.you.hand[0], '.pk-hand'), by);
  await waitFor(() => expect(mine.dataset.can).toBe('spot'));
  press(sign, by);
  document.elementFromPoint = () => mine; // the Active is taken up where it stands
  fireEvent.click(sign);
  await waitFor(() => expect(thing(benched, '.pk-bench').dataset.can).toBe('spot'));
  await only();
});

// --- Cards that are asked for ------------------------------------------------------------------------------------------------------------

// Every card thrown away wanted two clicks, some 25 in a match, though Undo went on working (2026-12-24).
it.each([['mouse', false, true], ['mouse', true, false], ['touch', false, false]])('a card of the hand that is asked for: with a %s, final: %s, one press is the answer: %s', async (by, final, once) => {
  const { hand } = fight.you, [id] = hand;
  await sit('fight', { board: { ask: { ...ASK, words: 'Concealed Cards: discard an Energy', source: 'Concealed Cards', options: hand, final: final ? [id] : [] } }, moves: hand.map((o) => pick(o, `Discard ${o}`)) });
  press(thing(id, '.pk-hand'), by);
  if (!once) {
    await waitFor(() => expect(big().textContent).toBe('Discard it'));
    await only();
    fireEvent.click(big());
  }
  await makes(`pick|${id}`);
});

// After a Knock Out one sends in a new Active while it is still their turn: "Your turn" stood over that question, and came once more when it was (2026-12-29).
it.each(['you', 'foe'] as const)('the turn is called for whoever is up, and not for who only answers (%s)', (up) => {
  const board = { ...fight, turn: 4, whose_turn: up } as unknown as Parameters<NonNullable<typeof game.banner>>[0];
  expect([game.banner!(board), game.theirBanner!(board)]).toEqual(up === 'you' ? ['Your turn', null] : [null, 'Their turn']);
});

// Whoever opened the page in the middle of a question had, on a phone, all cards of the hand on one heap once it was answered (2026-12-29).
it('the cards of the hand lie beside each other after a question that was open when the page came', async () => {
  const wide = { clientWidth: 390, offsetWidth: 87 }, was = Object.keys(wide).map((of) => [of, Object.getOwnPropertyDescriptor(HTMLElement.prototype, of)!] as const);
  for (const [of, px] of Object.entries(wide)) Object.defineProperty(HTMLElement.prototype, of, { configurable: true, get: () => px });
  try {
    const hand = ['Arven', 'Iono', 'Switch', 'Nest Ball'].map((name, i) => [`h${i}`, { ...cards.c28, name }] as const), found = hand.slice(0, 2).map(([id]) => id);
    const held = { you: { ...fight.you, hand: hand.map(([id]) => id) }, cards: { ...cards, ...Object.fromEntries(hand) } };
    then = [{ n: 1, by: 'you', kind: 'stop', label: 'None', source: null, targets: [], placement: null, board: { ...fight, ...held }, beats: [], undoes: null }];
    await sit('fight', { board: { ...held, ask: { ...ASK, words: 'Nest Ball', source: 'Nest Ball', where: 'deck', options: found, may_stop: 'None' } }, moves: [...found.map((o) => pick(o, `Put ${o} on the Bench`)), { ...END, id: 'stop', kind: 'stop', label: 'None' }] });
    fireEvent.click([...document.querySelectorAll<HTMLElement>('.pk-spread button')].find((b) => b.textContent === 'None')!);
    await waitFor(() => expect($('.pk-spread:not([data-goes])')).toBeNull());
    const at = [...document.querySelectorAll<HTMLElement>('.pk-hand .t-hand-card')].map((e) => e.style.getPropertyValue('--x'));
    expect(at).toHaveLength(4);
    for (const [i, x] of at.slice(1).entries()) expect(parseFloat(x) - parseFloat(at[i])).toBeGreaterThan(60); // of 87 px that a card is wide
  } finally {
    for (const [of, as] of was) Object.defineProperty(HTMLElement.prototype, of, as);
  }
});

// "Move which Energy?", and then "to which Pokémon?": who pulled the lit Energy from the one onto the other had done nothing, and no word said so (2026-12-29).
it.each(['mouse', 'touch'])('Energy Switch: an Energy pulled from one Pokémon onto the other is both answers (%s)', async (by) => {
  const [energy] = (cards[me] as unknown as { energy: { id: string }[] }).energy;
  await sit('fight', { board: { ask: { ...ASK, words: 'Energy Switch: move which Energy?', source: 'Energy Switch', where: 'energy', options: [energy.id] } }, moves: [pick(energy.id, 'Move Energy'), pick(benched, 'Move it')] });
  const on = thing(benched), bead = $(`.pk-beads [data-thing="${energy.id}"]`);
  on.getBoundingClientRect = () => new DOMRect(60, 600, 100, 140);
  pull(bead, on, [110, 670], by);
  await makes(`pick|${energy.id}`, `pick|${benched}`);
});

// Counters stood ready on both of mine that were hurt, and the press on the second one, to take them from her, took up her own Ability instead (2026-12-29).
it.each(['mouse', 'touch'])('Adrena-Brain: the damage comes from the one of yours that was pressed, and no other Ability is taken up (%s)', async (by) => {
  const other = fight.you.bench[1], foe = fight.foe.active!, brain = { ...ABILITY, id: `ability|${benched}|${foe}`, source: benched, targets: [foe], label: 'Use Adrena-Brain, Munkidori (Bench 1)' };
  const { theirs } = await sit('fight', {
    board: { cards: { ...cards, [benched]: { ...cards[benched], ability: { name: 'Adrena-Brain', text: 'Move up to 3 damage counters.' }, gives: { [other]: 3, [me]: 2 } } } },
    moves: [...MOVES, brain, pick(me, 'Take from Dragapult ex', []), pick('2', 'Move 2 damage counters', [])],
  });
  press($('.pk-bench[data-who=you] .pk-ability'), by);
  await waitFor(() => expect(document.querySelectorAll('.pk-gives')).toHaveLength(1));
  expect(thing(other).querySelector('.pk-gives')).toBeTruthy();
  fireEvent.click(thing(me).querySelector('.pk-gives-from')!);
  await waitFor(() => expect(thing(me).querySelector('.pk-gives')!.textContent).toBe('20'));
  expect(document.querySelectorAll('.pk-gives')).toHaveLength(1);
  press(theirs, by);
  if (by === 'touch') fireEvent.click(await screen.findByText('Use'));
  await makes(brain.id, `pick|${me}`, 'pick|2');
});

// "Use Psychic Embrace" on herself was a box with words, and it lay over two others who could have had the Energy (2026-12-29).
it.each(['mouse', 'touch'])('what a Benched one does to itself has its place on its own card, and no box comes up (%s)', async (by) => {
  const other = fight.you.bench[1], use = (on: string) => ({ ...ABILITY, id: `ability|${benched}|${on}`, source: benched, targets: [on], label: 'Use Psychic Embrace, Gardevoir ex (Bench 1)' });
  await sit('fight', { board: { cards: { ...cards, [benched]: { ...cards[benched], ability: { name: 'Psychic Embrace', text: 'Attach a Psychic Energy from your discard pile.' } } } }, moves: [...MOVES, use(benched), use(other)] });
  press($('.pk-bench[data-who=you] .pk-ability'), by);
  await waitFor(() => expect($('.pk-itself').dataset.can).toBe('spot'));
  expect($('.t-choice')).toBeNull();
  press($('.pk-itself'), by);
  if (by === 'touch') fireEvent.click(await screen.findByText('Use'));
  await makes(`ability|${benched}|${benched}`);
});

// The last page gave "They discard Water Energy for 60 more" as the blow, and the list "50 → 40 HP" of one that had 70 (2026-12-29).
it('the last Energy that is discarded for an attack tells the attack, and counters laid one by one tell from what to what', () => {
  const foe = fight.foe.active!, board = (hp: number, more: object = {}) => ({ ...fight, cards: { ...cards, [me]: { ...cards[me], name: 'Gardevoir ex', hp_left: hp }, [foe]: { ...cards[foe], name: 'Charmander', hp_left: hp } }, ...more }) as unknown as PokemonBoard;
  const step = (more: object, after: PokemonBoard) => ({ n: 2, by: 'foe', kind: 'pick', label: '', source: null, targets: [], placement: null, board: after, beats: [], undoes: null, ...more }) as never;
  const beats = [{ kind: 'strike', name: 'Hail Blade', by: foe, on: me, n: 360 }, { kind: 'damage', on: me, n: 360, left: 0 }, { kind: 'ko', on: me }];
  expect(game.tell!(step({ label: 'Discard Water Energy from Chien-Pao ex (Bench 4): 60 more', beats }, board(0)), board(310))).toBe('discards Water Energy for 60 more, and Hail Blade strikes: 360 to Gardevoir ex, and Gardevoir ex is Knocked Out');
  const none = (kind: string, more: object) => game.tell!(step({ by: 'you', kind, label: kind === 'stadium' ? 'Use Artazon' : 'Evolve Charmander (Bench 2)', targets: kind === 'stadium' ? [] : [foe], beats: [{ kind: 'nothing', where: 'deck', seat: 'you', ...more }] }, board(50)), board(50));
  expect(none('stadium', { name: 'Artazon', sought: 'Artazon: put a Basic Pokémon on your Bench' })).toMatch(/, which finds nothing$/);
  expect(none('alone', { name: 'Evolution', lacks: 'Duskull and Pidgey' })).toMatch(/, with none in the deck for Duskull and Pidgey$/);
  const asks = { ask: { ...ASK, where: 'play', lay: { many: 3, each: 10, put: { [foe]: 2 } } } };
  expect(game.tell!(step({ by: 'you', label: '1 damage counter', targets: [foe], beats: [{ kind: 'counters', on: foe, n: 10, left: 40 }] }, board(40)), board(50, asks))).toBe('puts 3 damage counters: 3 on Charmander (70\u00a0→\u00a040\u00a0HP)');
});

// Bloodmoon Ursaluna ex had just knocked one out, the next was still to be chosen, and its sign said "It can't attack this turn" (2026-12-29).
it.each([[true, 'this turn'], [false, 'in its next turn']])('one that rests is said to rest in the turn in which it does (now: %s)', (now, when) => {
  const card = { ...cards[me], side: 'foe', notes: ["Can't attack"], attacks: [{ name: 'Blood Moon', cannot: now ? "Bloodmoon Ursaluna ex can't attack this turn" : undefined }] } as unknown as Card;
  expect(markSays("Can't attack", card, { ...fight, whose_turn: 'foe' } as unknown as PokemonBoard)).toContain(when);
});

// "Strike for 0" lay where "Hail Blade" had just been pressed, and the next press gave the whole turn away (2026-12-29). So does whatever may be left with nothing chosen.
it.each([['Hail Blade', 'Strike for 0'], ['Evolution', 'None'], ['Motivate', 'Nobody']])('%s: "%s" with nothing chosen asks once before it is done', async (source, word) => {
  const [energy] = (cards[me] as unknown as { energy: { id: string }[] }).energy, blade = source === 'Hail Blade', on = blade ? energy.id : benched;
  await sit('fight', {
    board: { ask: { ...ASK, words: `${source}: which?`, source, where: blade ? 'energy' : 'play', options: [on], may_stop: word, ...(blade && { lay: { many: 1, of: { [on]: [on] }, harm: [0, 60] } }) } },
    moves: [pick(on, 'Choose it'), { ...END, id: 'stop', kind: 'stop', label: word }],
  });
  await waitFor(() => expect(big()?.textContent).toBe(word));
  fireEvent.click(big()!);
  await screen.findByText('Nothing is chosen. Press again if you mean it.');
  fireEvent.click(big()!); // the second of a double click
  await only();
  ahead += 1000;
  fireEvent.click(big()!);
  await makes('stop');
});

// Nest Ball stood marked, the button said "Take it", and its press was answered with "Nothing is chosen" (2026-12-29, a player on a phone).
it('one card chosen out of the deck with a finger is taken at the first press of the button that says so', async () => {
  await sit('fight', {
    board: { ask: { ...ASK, words: 'Arven: take an Item', source: 'Arven', where: 'deck', options: ['c900'], may_stop: 'None' }, cards: { ...cards, c900: { ...cards[benched], id: 'c900', name: 'Nest Ball' } } },
    moves: [pick('c900', 'Take Nest Ball'), { ...END, id: 'stop', kind: 'stop', label: 'None' }],
  });
  await waitFor(() => expect($('.pk-spread [data-thing="c900"]').dataset.can).toBe('spot'));
  press($('.pk-spread [data-thing="c900"]'), 'touch');
  await waitFor(() => expect(big()?.textContent).not.toBe('None'));
  fireEvent.click(big()!);
  await makes('pick|c900');
});

it.each(['mouse', 'touch'])('Hail Blade goes off with the Energy that is chosen, at the first press (%s)', async (by) => {
  const [energy] = (cards[me] as unknown as { energy: { id: string }[] }).energy;
  await sit('fight', {
    board: { ask: { ...ASK, words: 'Hail Blade: which?', source: 'Hail Blade', where: 'energy', options: [energy.id], may_stop: 'Strike for 0', lay: { many: 1, of: { [energy.id]: [energy.id] }, harm: [0, 60] } } },
    moves: [pick(energy.id, 'Choose it'), { ...END, id: 'stop', kind: 'stop', label: 'Strike for 0' }],
  });
  press($(`.pk-beads [data-thing="${energy.id}"]`), by);
  await waitFor(() => expect(big()?.textContent).toBe('Strike for 60'));
  fireEvent.click(big()!);
  await makes(`pick|${energy.id}`);
});

// Which Energy pays was asked in a box that lay over half of one's own side on a phone held sideways (2026-12-29).
const PAID = [{ id: 'e1', type: 'Fire' }, { id: 'e2', type: 'Psychic' }, { id: 'e3', type: 'Fire' }];
/** The Active with these three, pulled onto the first of the Bench: a retreat for two of them, in as many ways as are given. */
async function goesBack(by: string, ...ways: string[][]) {
  const back = MOVES.find((m) => m.kind === 'retreat')!;
  const { mine } = await sit('fight', {
    board: { cards: { ...cards, ...Object.fromEntries(PAID.map((e) => [e.id, { name: `${e.type} Energy`, kind: 'Energy', type: e.type }])), [me]: { ...cards[me], energy: PAID } } },
    moves: [...MOVES.filter((m) => m.kind !== 'retreat'), ...ways.map((paid) => ({ ...back, id: ['retreat', benched, ...paid].join('|'), source: me, targets: [benched], label: 'Retreat' }))],
  });
  const on = thing(benched, '.pk-bench');
  on.getBoundingClientRect = () => new DOMRect(60, 600, 100, 140);
  pull(mine.querySelector('.pk-scan')!, on, [110, 670], by);
}
it.each(['mouse', 'touch'])('a retreat that can be paid in two ways asks for the Energy on the Pokémon itself (%s)', async (by) => {
  await goesBack(by, ['e1', 'e2'], ['e1', 'e3']);
  await screen.findByText('Which Energy?');
  expect($('.t-choice')).toBeNull();
  expect([...document.querySelectorAll<HTMLElement>('.pk-active .pk-bead-thing')].map((e) => [e.dataset.thing, e.dataset.can === 'spot', e.dataset.laid !== undefined])).toEqual([['e1', false, true], ['e2', true, false], ['e3', true, false]]); // one Fire goes in any case
  await only();
  press($('.pk-active .pk-beads [data-thing=e2]'), by);
  if (by === 'touch') fireEvent.click(await screen.findByText('Retreat, 2 Energy go'));
  await makes(`retreat|${benched}|e1|e2`);
});
it.each(['mouse', 'touch'])('a retreat that can be paid in one way asks nothing (%s)', async (by) => {
  await goesBack(by, ['e1', 'e2']);
  await makes(`retreat|${benched}|e1|e2`);
});

it.each(['mouse', 'touch'])('the Active pulled onto theirs with two attacks asks which on its own card (%s)', async (by) => {
  const { mine, theirs } = await sit('fight', TWO);
  pull(mine.querySelector('.pk-scan')!, theirs, WHERE.theirs, by);
  await screen.findByText('Which attack?');
  expect($('.t-choice')).toBeNull();
  await only();
  const plate = $(`.pk-strike[data-thing="${me}:attack1"]`);
  press(plate, by);
  if (by === 'touch') fireEvent.click(await screen.findByText('Use Phantom Dive', { selector: 'button' }));
  await makes('attack|1');
});

it.each(['mouse', 'touch'])('what a card asks out of the hand is pressed in the hand, each of two alike by itself (%s)', async (by) => {
  const hand = ['h0', 'h1', 'h2'], held = Object.fromEntries(hand.map((id, i) => [id, { ...cards.c28, name: i ? 'Ultra Ball' : 'Switch', kind: 'Item' }]));
  await sit('fight', {
    board: { cards: { ...cards, ...held }, you: { ...fight.you, hand }, ask: { ...ASK, words: 'Ultra Ball: discard 2 (1 of 2)', source: 'Ultra Ball', options: ['h0', 'h1'], lay: { many: 2, least: 2, of: { h0: ['h0'], h1: ['h1', 'h2'] }, got: 0, does: 'Discard {}' } } },
    moves: [pick('h0', 'Discard Switch'), pick('h1', 'Discard Ultra Ball')],
  });
  expect($('.pk-spread')).toBeNull();
  expect(document.querySelectorAll('.pk-hand .t-hand-card')).toHaveLength(3);
  press(thing('h1', '.pk-hand'), by);
  await waitFor(() => expect(big()?.textContent).toBe('1 more'));
  ahead += 1000;
  press(thing('h2', '.pk-hand'), by);
  await waitFor(() => expect(big()?.textContent).toBe('Discard 2'));
  expect(document.querySelectorAll('.pk-hand .t-chosen')).toHaveLength(2);
  fireEvent.click(big()!);
  await waitFor(() => expect(sent[0]).toBe('pick|h1'));
});

it.each(['mouse', 'touch'])('what is asked about their attacks or the Stadium is answered on them, and not in a box (%s)', async (by) => {
  const foe = fight.foe.active!, theirs = (cards[foe].attacks[0] as { name: string }).name, asks = { ...ASK, where: 'words', option_words: ['one', 'other'] };
  const say = (id: string, label: string) => ({ ...END, id: `pick|${id}`, kind: 'pick', label, targets: [] });
  await sit('fight', { board: { ask: { ...asks, words: 'Genome Hacking: use which attack?', source: 'Genome Hacking', options: ['0', '1'] } }, moves: [say('0', `Use ${theirs}`), say('1', 'Use Something Else')] });
  const plate = $(`.pk-front[data-who=foe] [data-thing="${foe}:attack0"]`);
  expect(plate.dataset.can).toBe('spot');
  press(plate, by);
  if (by === 'touch') { ahead += 1000; press(plate, by); }
  await makes('pick|0');
});

it.each(['mouse', 'touch'])('the Stadium is discarded at its sign, and left by the big button (%s)', async (by) => {
  const field = { name: 'Artazon', kind: 'Stadium', art: 'x' }, say = (id: string, label: string) => ({ ...END, id: `pick|${id}`, kind: 'pick', label, targets: [] });
  await sit('fight', { board: { stadium: 's1', cards: { ...cards, s1: field }, ask: { ...ASK, where: 'words', words: 'Discard Artazon?', options: ['yes', 'no'], option_words: ['Discard Artazon', 'Leave Artazon in play'] } }, moves: [say('yes', 'Discard Artazon'), say('no', 'Leave Artazon in play')] });
  expect(document.querySelector('.pk-asked button')).toBeNull();
  await waitFor(() => expect(big()?.textContent).toBe('Leave it'));
  press($('.pk-sign'), by);
  if (by === 'touch') { ahead += 1000; press($('.pk-sign'), by); }
  await makes('pick|yes');
});

// Festival Lead: between its two attacks Energy and Supporter stood in full colour, though nothing but the second attack was left (2026-12-29).
it.each([[false, 0], [true, 4]])('the signs of what a turn allows are grey between two attacks: %s', async (second, grey) => {
  await sit('fight', { board: { second_attack: second, you: { ...fight.you, energy_attached_this_turn: false, supporter_played_this_turn: false, stadium_played_this_turn: false, retreated_this_turn: false } } });
  expect(document.querySelectorAll('.pk-once > [data-used]')).toHaveLength(grey);
});

// Artazon had found one Pokémon, and a finger's first touch laid it on the Bench, though "None" was asked too (2026-12-29).
it.each([1, 2])('a first touch answers nothing where a searched deck lies open with %i that fit, and a second one does', async (many) => {
  const found = fight.you.hand.slice(0, many), [id] = found;
  await sit('fight', { board: { ask: { ...ASK, words: 'Artazon: put a Basic Pokémon on your Bench', source: 'Artazon', where: 'deck', options: found, may_stop: 'None' } }, moves: [...found.map((o) => pick(o, `Put ${o} on the Bench`)), { ...END, id: 'stop', kind: 'stop', label: 'None' }] });
  press(thing(id, '.pk-spread'), 'touch');
  await only();
  await new Promise((ok) => setTimeout(ok, 400));
  press(thing(id, '.pk-spread'), 'touch');
  await makes(`pick|${id}`);
});

// One click laid it on the Bench as the match began, though he may only have wanted to look (2026-12-24).
it('as the match begins one click on a card of the hand does not put it on the Bench, a second one does', async () => {
  const [id] = fight.you.hand;
  await sit('fight', { board: { ask: { ...ASK, words: 'You may put more Pokémon on your Bench.', options: [id], may_stop: 'Ready' }, turn: 0, whose_turn: null, phase: 'setup' }, moves: [pick(id, 'Put it on the Bench')] });
  press(thing(id, '.pk-hand'), 'mouse');
  await only();
  press(thing(id, '.pk-hand'), 'mouse');
  await makes(`pick|${id}`);
});

// Superior Energy Retrieval: the first of two cards bore no mark, and the wrong one had gone; the second of two quick clicks was lost while the server
// answered the first; and made by itself with the second, the press meant for "Discard 2" fell on "End turn" (2026-12-24).
it.each(['mouse', 'touch'])('two cards that are asked for are marked and counted, a second press takes one back, and the button gives both (%s)', async (by) => {
  const asks = (picked: string[]) => ({ ...fight, you: { ...fight.you, hand: ['c28', 'c99'] }, cards: { ...cards, c99: { ...cards.c28, name: 'Iono', kind: 'Supporter' } },
    ask: { ...ASK, words: `Ultra Ball: discard 2 (${picked.length + 1} of 2)`, source: 'Ultra Ball', options: ['c28', 'c99'], picked, lay: { many: 2 - picked.length, least: 2 - picked.length, of: { c28: ['c28'], c99: ['c99'] }, got: picked.length, does: 'Discard {}' } } });
  slow = 50;
  then = [{ n: 1, by: 'you', kind: 'part', label: 'Discard c28', source: null, targets: ['c28'], placement: null, board: asks(['c28']), beats: [], undoes: null }];
  await sit('fight', { board: asks([]), moves: ['c28', 'c99'].map((o) => pick(o, `Discard ${o}`)) });
  const marked = () => [...document.querySelectorAll('.pk-hand .t-chosen')].map((e) => e.closest<HTMLElement>('[data-thing]')!.dataset.thing);
  press(thing('c28', '.pk-hand'), by);
  await waitFor(() => expect([marked(), big().textContent]).toEqual([['c28'], '1 more']));
  press(thing('c28', '.pk-hand'), by);
  await waitFor(() => expect(marked()).toEqual([]));
  press(thing('c28', '.pk-hand'), by);
  press(thing('c99', '.pk-hand'), by, true);
  await waitFor(() => expect([marked().sort(), big().textContent]).toEqual([['c28', 'c99'], 'Discard 2']));
  await only();
  fireEvent.click(big());
  await makes('pick|c28', 'pick|c99');
});

// The Energy of Electric Generator lay on a pale sheet over their Active, and "Attach none" was the bright button before anything was laid (2026-12-24).
it.each(['mouse', 'touch'])('Energy goes from the tray on to a Pokémon, pulled or pressed, and the button makes it (%s)', async (by) => {
  const energy = { name: 'Lightning Energy', kind: 'Energy' };
  const { mine } = await sit('fight', {
    board: { cards: { ...cards, e1: energy, e2: energy }, ask: { ...ASK, words: 'Electric Generator: attach up to 2 Lightning Energy', where: 'play', options: [me], source: 'Electric Generator', may_stop: 'No more', lay: { many: 2, energy: 'Lightning', cards: ['e1', 'e2'] } } },
    moves: [pick(me, 'Attach it'), { ...END, id: 'stop', kind: 'stop', label: 'No more', targets: [] }],
  });
  expect(big().textContent).toBe('Attach none');
  mine.getBoundingClientRect = () => new DOMRect(610, 210, 180, 180); // a way off from where the pull begins
  pull(thing('e2', '.pk-spread'), mine, WHERE.theirs, by);
  await waitFor(() => expect(big().textContent).toBe('Attach 1'));
  press(mine, by);
  await waitFor(() => expect(big().textContent).toBe('Attach 2'));
  await only();
  fireEvent.click(big());
  await waitFor(() => expect(sent[0]).toBe(`pick|${me}`));
});

// On a phone an Energy taken up and pressed on to the lower half of a small Pokémon came straight back, and nothing said so: the minus comes up under the
// finger, whose click arrives after it has gone. The frame keeps such a click off, but had forgotten what was touched once something had been held (2026-12-28).
it('what a finger has laid on a Pokémon is not taken back by the click that comes after it', async () => {
  const energy = { name: 'Lightning Energy', kind: 'Energy' };
  const { mine } = await sit('fight', {
    board: { cards: { ...cards, e1: energy, e2: energy }, ask: { ...ASK, words: 'Electric Generator: attach up to 2 Lightning Energy', where: 'play', options: [me, benched], source: 'Electric Generator', may_stop: 'No more', lay: { many: 2, energy: 'Lightning', cards: ['e1', 'e2'] } } },
    moves: [pick(me, 'Attach it'), pick(benched, 'Attach it'), { ...END, id: 'stop', kind: 'stop', label: 'No more', targets: [] }],
  });
  press(thing('e1', '.pk-spread'), 'touch');
  await waitFor(() => expect(thing('e1', '.pk-spread').hasAttribute('data-held')).toBe(true));
  press(mine, 'touch');
  await waitFor(() => expect(big().textContent).toBe('Attach 1'));
  fireEvent.click(document.querySelector('.pk-less')!, { detail: 1 });
  expect(big().textContent).toBe('Attach 1');
});

// --- What nobody knows yet, and what has to be seen --------------------------------------------------------------------------------------

// "Go first" was pointed at, and the page fell: before the deal a preview knows no hand, not even how many; and no number of an attack (2026-12-23).
it('the page stands while a preview cannot say what the hand or a number will be', () => {
  const board = (hand: unknown) => ({ you: { hand, discard: [] }, foe: { hand: [], discard: [] }, cards: { bird: { name: 'Raikou', kind: 'Pokémon', stage: 'Basic' } } }) as unknown as PokemonBoard, unsure = { unsure: true };
  const play = {
    game: { Face: () => null }, board: board(['bird']), table: { moves: [], beats: [], step: { n: 1, kind: 'play', beats: [] }, yours: true }, hold: { source: 'c2', picked: [] }, raised: null, looking: null, preview: { board: board(unsure), move: {}, sure: false, change: () => null, fate: () => null },
    aim: null, asked: { spots: new Map(), whole: [] }, gathered: new Set(), laid: new Map(), pointer: { current: {} }, zone: () => [{ id: 'bird', ghost: false }], card: () => ({ name: 'Raikou', kind: 'Pokémon' }), bind: () => () => {}, el: () => null, standing: () => null, open: () => false,
  } as unknown as Play;
  render(<Here.Provider value={play}><PokemonHand /></Here.Provider>);
  expect(document.querySelectorAll('.t-hand-card')).toHaveLength(1);
  expect(force({ name: 'Photon Blaster', cost: [], text: '', printed: '220', now: unsure, now_most: unsure } as never)?.n).toBe('220');
});

// Buddy-Buddy Poffin put two of them there, and What happened named one (2026-12-28).
it('What happened names each Pokémon that a card has put on the Bench', async () => {
  const { tell } = (await loadGame('pokemon'))!, before = fight as unknown as PokemonBoard, dreepy = { name: 'Dreepy', kind: 'Pokémon', place: 'bench' };
  const after = { ...before, foe: { ...before.foe, bench: [...before.foe.bench, 'n1', 'n2'] }, cards: { ...before.cards, n1: dreepy, n2: dreepy } };
  const told = (kind: string, label: string) => tell!({ n: 1, by: 'foe', kind, label, source: null, targets: ['n2'], placement: null, board: after, beats: [], undoes: null } as never, before as never);
  expect(told('pick', 'Put Dreepy on the Bench')).toBe('puts 2 Dreepy on the Bench');
  expect(told('stop', 'No more')).toBe('puts 2 Dreepy on the Bench');
});

// With less motion an animation is over at once: the cards the other side took were never seen (2026-12-23).
it('whoever asked for less motion sees all that is told', () => {
  const css = process.getBuiltinModule('fs').readFileSync('src/table/games/pokemon/pokemon.css', 'utf8');
  const fades = [...css.matchAll(/@keyframes ([\w-]+) \{.*(?:100%|to) \{[^}]*opacity: 0/g)].map((m) => m[1]);
  const ends = [...css.matchAll(/^(\.[^{]+) \{[^}]*animation: ([\w-]+)[^;}]* both/gm)].filter((m) => fades.includes(m[2])).map((m) => m[1]);
  const stands = /reduce\) \{\s+([^{]+) \{ animation: none !important; \}/.exec(css)![1].split(', ');
  const ornaments = ['.pk-cheer i', '.pk-last-card > u', '.pk-toss', '.pk-flashes i', '.pk-pane', '.pk-wave', '.pk-star', '.pk-burst i', '.pk-breaks-flash', '.pk-breaks-light', '.pk-breaks-rays', '.pk-breaks-ring'];
  expect(ends).toContain('.pk-shown');
  expect(ends.filter((e) => !stands.includes(e) && !ornaments.includes(e))).toEqual([]);
});
