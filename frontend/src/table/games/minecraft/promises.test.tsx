/** The world of Minecraft in the page: each test names what was seen wrongly in it, and when (December 2026). What happens inside a step stands in beats.test.ts. */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import positions from '../../recorded/minecraft.json';
import type { Move, Page } from '../../types';
import { SIGNS } from './art';
import { meets } from './beats';
import type { McBoard, McCard } from './board';
import minecraft from './index';
import { move, page, stand, world } from './scene.fixture';
import { placesOf } from './scene/places';
import { rowOf } from './scene/view';
import { TOLD, usesOf, withSigns } from './signs';

vi.mock('../../module', async (real) => ({ ...(await real<object>()), loadGame: vi.fn() }));
afterEach(() => vi.unstubAllGlobals());

const all = (what: string) => [...document.querySelectorAll<HTMLElement>(what)], thing = (id: string) => document.querySelector<HTMLElement>(`[data-thing="${id}"]`)!;
const dealt = (board: McBoard) => [{ ...page.steps[0], board }];
/** The page of a match; `then` is the board that a preview shows, and what is sent as a move lands in the list that comes back. */
function show(now: Page, then?: McBoard) {
  const sent: string[] = [];
  vi.mocked(loadGame).mockResolvedValue(minecraft as never);
  markIntro('minecraft');
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/preview')) return new Response(JSON.stringify({ ok: true, sure: true, board: then }));
    if (url.endsWith('/move')) sent.push((JSON.parse(String(init!.body)) as { move: string }).move);
    return new Response(JSON.stringify(init?.method === 'POST' ? { ...now, refused: 'Not in this test' } : now));
  });
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  return sent;
}
async function open(board: McBoard, ...moves: Move[]) {
  show({ ...page, steps: dealt(board), moves: [...page.moves, ...moves] });
  await waitFor(() => expect(thing('torch')?.dataset.can).toBe('use'));
}
const point = (type: string, at: Element | Window, x = 10, y = 10, pointerType = 'mouse') => fireEvent(at, new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerType, pointerId: 1, clientX: x, clientY: y }));
/** A press of the mouse, or of a finger, where `el` lies uppermost. */
function click(el: Element, x?: number, y?: number, pointerType?: string) {
  document.elementFromPoint = () => el;
  point('pointerdown', el, x, y, pointerType);
  point('pointerup', window, x, y, pointerType);
}

// 22: a list of moves lay over the world from the first moment, and all three torches lit up for a monster that one of them kept out.
it('a monster that a torch keeps out lights that torch and no other, and no list of moves lies over the world', async () => {
  const bright = { ...stand({ hand: ['z'] }), lanes: world.lanes.map((l) => ({ ...l, torch: l.name !== 'hills', lit: true })) };
  await open(bright, move('no:z', { kind: 'play', source: 'z', targets: ['torch2'], why_not: 'Too bright' }));
  const lit = () => all('[data-refuses]').map((e) => e.dataset.place);
  expect([screen.queryByText('Choose one'), lit()]).toEqual([null, []]);
  click(thing('z'));
  await screen.findByText('Too bright'); // once, on what is read of it
  await waitFor(() => expect(lit()).toEqual(['torch2']));
});

// 24: from turn 5 to 9 four of five cards wanted redstone, and where it comes from stood small over the cave and nowhere else.
it('lights the place that gives what the card one looks at still lacks', async () => {
  const digs = [{ wood: 2 }, { stone: 2, iron: 1 }, { iron: 1, redstone: 1 }], start = stand({ hand: ['z'] }, {}, { z: { cost: { iron: 1, redstone: 1 } } });
  await open({ ...start, lanes: start.lanes.map((l, n) => ({ ...l, you: { ...l.you, gives: digs[n] }, foe: { ...l.foe, gives: digs[n] } })) }, move('no:z', { kind: 'play', source: 'z', why_not: 'You need 1 redstone more' }));
  const lit = () => all('.mc-gives[data-sought]').map((e) => [e.closest<HTMLElement>('[data-place^=ground]')?.dataset.place, ...[...e.querySelectorAll('.mc-sought')].map((bit) => bit.getAttribute('alt'))]);
  expect(lit()).toEqual([]);
  click(thing('z'));
  await waitFor(() => expect(lit()).toEqual([['ground2', 'redstone']]));
});

// 27: the ground one mines, with its materials over it, was pressed and nothing came of it, in all three lanes; a player's first turn stood still for ten pictures.
it('a pile that is pressed takes you up and shows what mining there brings, and pressed again mines; or it says why not', async () => {
  const board = stand({}), mine = move('mine0', { kind: 'mine', source: board.you.id, placement: 'ground0', label: 'Mine the forest yourself: 2 wood' }), pile = (n: number) => document.querySelector(`[data-place=pile${n}]`)!;
  const sent = show({ ...page, steps: dealt(board), moves: [...page.moves.filter((m) => m.source !== board.you.id), mine, move('no:mine:1', { kind: 'mine', source: board.you.id, placement: 'ground1', why_not: 'It was mined this turn' })] }, board);
  await waitFor(() => expect(pile(0)).toBeTruthy());
  await waitFor(() => expect(thing('torch')?.dataset.can).toBe('use'));
  click(pile(1));
  await screen.findByText('It was mined this turn');
  click(pile(0));
  await waitFor(() => expect([thing(board.you.id).dataset.held, document.querySelector('[data-place=ground0]')!.hasAttribute('data-aimed'), sent]).toEqual(['click', true, []]));
  await new Promise((done) => { setTimeout(done, 400); }); // the second of two quick ones does nothing
  click(document.querySelector('[data-place=ground0] .mc-gives')!); // 29: what floats over it is part of it
  await waitFor(() => expect(sent).toEqual(['mine0']));
});

// 29: at night the stone's own sign said "You or a worker can mine here", and the worker beside it could not.
it('a worker who cannot mine in the dark is told so at the pile, and the pile promises no worker there', async () => {
  const lit = stand({ hills: ['g'] }, {}, { g: { name: "Steve's Helper", kind: 'folk', keywords: ['Worker'] } }), board: McBoard = { ...lit, clock: { ...lit.clock, now: 'night', next: 'day' }, lanes: lit.lanes.map((l) => ({ ...l, lit: false })) };
  const says = (n: number) => document.querySelector(`[data-place=pile${n}]`)!.getAttribute('data-say')!;
  const sent = show({ ...page, steps: dealt(board), moves: [...page.moves, move('g-base1', { kind: 'strike', source: 'g', placement: 'base1' }), move('no:work:g', { kind: 'work', source: 'g', placement: 'ground1', why_not: 'Folk mine only where it is lit' })] }, board);
  await waitFor(() => expect(thing('g')?.dataset.can).toBe('use'));
  expect(says(1)).not.toMatch(/or a worker/);
  click(thing('g'));
  await waitFor(() => expect(thing('g').dataset.held).toBe('click'));
  click(document.querySelector('[data-place=pile1]')!, 210);
  await screen.findByText('Folk mine only where it is lit');
  expect(sent).toEqual([]);
});

// 29: "You fell, with no Bed to wake in" stood under a Bed: a Sleep-Stealer in the base had kept it shut, and nothing on the table had shown that.
it('a Bed that a mob keeps shut is marked so, and the end names the mob and does not say that there was no Bed', async () => {
  const lit = stand({}, {}, { s: { name: 'Sleep-Stealer', side: 'foe', square: 4, inside: true } }), base = lit.you.base.map((q, n) => (n === 4 ? { ...q, piece: 's' } : q));
  const shut: McBoard = { ...lit, you: { ...lit.you, base, kept_awake_by: 4 } }, says = (board: McBoard, won: boolean) => minecraft.cause!({ won, cause: 'no health left and no Bed to wake in' } as never, { board } as never, page as never, () => '');
  expect(says(shut, false)).toMatch(/^You fell\. Sleep-Stealer stood in your base/);
  expect([says({ ...shut, you: { ...shut.you, bed: null } }, false), says(shut, true)]).toEqual(['You fell, with no Bed to wake in', expect.stringMatching(/^They fell/)]);
  await open(shut);
  expect(all('.mc-hp[data-shut]').map((e) => e.closest<HTMLElement>('[data-thing]')!.dataset.thing)).toEqual(['t1']);
});

// 29: a mob held over a lane was a card made of glass, and nobody stood where it would come: its ghost had been left out since there is this board.
it('a mob held over a lane is seen standing there, with the numbers it will have', async () => {
  const before = stand({ hand: ['z'] }), after = stand({ hills: ['z'] }, {}, { z: { attack: 4, health: 5, max_health: 5 } }), sent = show({ ...page, steps: dealt(before), moves: [...page.moves, move('z-lane1', { kind: 'play', source: 'z', placement: 'lane1' })] }, after);
  await waitFor(() => expect(thing('z')?.dataset.can).toBe('use'));
  click(thing('z'), 600, 10, 'touch');
  await new Promise((done) => { setTimeout(done, 450); });
  click(document.querySelector('[data-place=lane1]')!, 210, 10, 'touch');
  await waitFor(() => expect(all('.mc-body[data-ghost]').map((e) => [e.dataset.thing, e.textContent])).toEqual([['z', '45']]));
  expect(sent).toEqual([]);
});

// 29: the page showed what the Panda would dig, and the button beside it stayed "Put back"; and a tap on its rock took up the player who stood before it.
it('a worker who is shown to dig has "Mine" on the button, and you let the press through to the rock behind you', async () => {
  const lit = stand({ hills: ['g'] }, {}, { g: { name: "Steve's Helper", kind: 'folk', keywords: ['Worker'] } }), board: McBoard = { ...lit, you: { ...lit.you, stands: 'hills' } };
  const sent = show({ ...page, steps: dealt(board), moves: [...page.moves, move('g-work', { kind: 'work', source: 'g', placement: 'ground1', label: 'Helper mines the hills: 1 wood, 2 stone' }), move('g-base1', { kind: 'strike', source: 'g', placement: 'base1' })] }, board);
  await waitFor(() => expect(thing('g')?.dataset.can).toBe('use'));
  expect(thing('p1').dataset.lets).toBeUndefined();
  click(thing('g'), 600, 10, 'touch');
  await waitFor(() => expect(thing('p1').dataset.lets).toBe(''));
  click(document.querySelector('[data-place=pile1]')!, 210, 10, 'touch');
  await waitFor(() => expect(document.querySelector('.t-controls .t-end')!.textContent).toBe('Mine'));
  expect(sent).toEqual([]);
});

// 29: with one free square the touch that shows a card where there are several had played it, and the next one, meant for "Play", was "End turn": a whole turn was lost.
it.each([['one free square', ['sq0']], ['several', ['sq0', 'sq8']]])('a finger is shown a card on its square first and plays it with the second touch, with %s', async (_, free) => {
  const board = stand({ hand: ['w'] }, {}, { w: { name: 'Chest', kind: 'building' } }), finger = (el: Element, x: number) => click(el, x, 10, 'touch'), square = () => document.querySelector('[data-place=sq0]')!;
  const sent = show({ ...page, steps: dealt(board), moves: [...page.moves, ...free.map((to) => move(`w-${to}`, { kind: 'play', source: 'w', placement: to }))] }, board);
  await waitFor(() => expect(thing('w')?.dataset.can).toBe('use'));
  const rests = () => new Promise((done) => { setTimeout(done, 450); });
  finger(thing('w'), 600);
  await rests();
  finger(square(), 40);
  await rests();
  expect(sent).toEqual([]);
  finger(square(), 40);
  await waitFor(() => expect(sent).toEqual(['w-sq0']));
});

// 23: whoever had struck last was gone from the last page, or stood there twice.
it('who struck last comes out of where it stood to the last page, once', async () => {
  const board = { ...stand({ hills: ['g', 'w'] }), foe: { ...world.foe, health: 0, bed: null } }, [first] = dealt(board);
  show({ ...page, last: 1, turn: null, ask: null, moves: [], over: { won: true, cause: 'health', turns: 1 }, steps: [first, { ...first, n: 1, by: 'you', kind: 'strike', label: 'Zombie strikes', source: 'g' }] } as unknown as Page);
  await waitFor(() => expect(all('.mc-end')).toHaveLength(1), { timeout: 3000 });
  expect([all('.mc-body[data-out]').map((e) => e.dataset.thing), all('.mc-end img')]).toEqual([['g'], []]);
});

// 29: the table said 8 oil, and the last page 9.
it('the last page says no more oil than one can have', async () => {
  const board = { ...world, you: { ...world.you, oil: 9 } }, [first] = dealt(board);
  show({ ...page, last: 1, turn: null, ask: null, moves: [], over: { won: false, cause: 'full of oil', turns: 9 }, steps: [first, { ...first, n: 1, by: 'foe', kind: 'strike', label: 'Glissa strikes', source: 'g' }] } as unknown as Page);
  await waitFor(() => expect(document.querySelector('.mc-end-oil')?.textContent).toBe('8'), { timeout: 3000 });
});

// 29: "Look back" showed the last table as close as at the last blow: a side of it out of the window, the front lane under the cards.
it('who looks back from the last page sees the table as large as it was played on', async () => {
  await open(world);
  const beats = [{ is: 'hit', side: 'you', lane: 1, target: 'you', n: 1 }, { is: 'player', side: 'foe', n: 1, left: 0 }], board = { ...world, foe: { ...world.foe, health: 0, bed: null } }, close = () => document.querySelector('.mc')!.hasAttribute('data-last');
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ ...page, last: 1, turn: null, ask: null, moves: [], over: { won: true, cause: 'health', turns: 1 }, steps: [{ ...page.steps[0], n: 1, by: 'you', kind: 'hit', source: 'p1', label: 'You strike', board, beats }] })));
  fireEvent.click(document.querySelector('.t-end')!);
  await waitFor(() => expect(close()).toBe(true), { timeout: 6000 });
  const back = await screen.findByText('Look back', {}, { timeout: 6000 });
  await new Promise((r) => setTimeout(r, 900)); // who still presses "Next" does not leave by it
  fireEvent.click(back);
  await waitFor(() => expect([all('.mc-end').length, close()]).toEqual([0, false]));
}, 20000);

// 29: an Iron Golem guards all three lanes, and to strike him was a list of three sentences, with no number on him before it.
it('a golem who guards every lane is struck from the lane one goes to, with no list', async () => {
  const start = stand({}, { hills: ['g'] }, { g: { name: 'Iron Golem', health: 7, max_health: 7 } }), hits = [0, 1, 2].map((n) => move(`hit:${n}:g`, { kind: 'hit', source: 'p1', targets: ['g'] }));
  const no = [0, 1, 2].map((n) => move(`no:hit:${n}:base:base${n}`, { kind: 'hit', source: 'p1', placement: `base${n}`, why_not: 'Their mobs guard it' })), moves = [...page.moves.filter((m) => !m.id.startsWith('hit')), ...hits, ...no];
  const after = { ...start, you: { ...start.you, stands: 'forest' }, cards: { ...start.cards, g: { ...start.cards.g, health: 6 } } };
  const sent = show({ ...page, steps: dealt(start), moves }, after);
  await waitFor(() => expect(thing('p1')?.dataset.can).toBe('use'));
  const lane = () => document.querySelector('[data-place=base0]')!, rests = () => new Promise((done) => { setTimeout(done, 450); });
  click(thing('p1'), 600, 10, 'touch');
  await rests();
  click(lane(), 210, 10, 'touch');
  await waitFor(() => expect(all('[data-thing=g] .t-then').map((e) => e.textContent)).toEqual(['6']));
  expect([sent, all('.t-choice').length]).toEqual([[], 0]);
  await rests();
  click(lane(), 212, 10, 'touch');
  await waitFor(() => expect(sent).toEqual(['hit:0:g']));
});

// 29: after the press on Again the last page stood there for two seconds. Now the morning of the next match comes over it at once; and if none comes, nobody is left behind it.
it('Again is answered at once by the first morning, which goes again if no match comes', async () => {
  const [first] = dealt(world), over = { ...page, last: 1, turn: null, ask: null, moves: [], over: { won: true, cause: 'health', turns: 1 }, steps: [first, { ...first, n: 1, by: 'you', kind: 'strike', label: 'You strike' }] } as unknown as Page;
  show(over);
  const again = await waitFor(() => document.querySelector<HTMLElement>('.t-end-again')!, { timeout: 4000 }).then(() => screen.findByText(/^Again on/, {}, { timeout: 4000 }));
  let fails = (_: Error) => {};
  vi.stubGlobal('fetch', (url: string) => (url.endsWith('/again') ? new Promise((_, no) => { fails = no; }) : Promise.resolve(new Response(JSON.stringify(over)))));
  await new Promise((r) => setTimeout(r, 900)); // who still presses "Next" does not leave by it
  fireEvent.click(again);
  await waitFor(() => expect([all('.mc-dawn').length, all('.mc-end[data-clears]').length]).toEqual([1, 1]));
  fails(new TypeError('Failed to fetch'));
  await waitFor(() => expect([all('.mc-dawn').length, all('.mc-end[data-clears]').length, screen.queryAllByRole('alert').length]).toEqual([0, 0, 1]), { timeout: 12000 });
}, 30000);

// 29: 12 less 8, and the heart said 10; a player lay dead, and the heart said 4.
it('the heart says what is left from the hit on, and never a number between', async () => {
  const seen = new Set<string>(), before: McBoard = { ...world, you: { ...world.you, health: 12 } };
  await open(before);
  const number = () => document.querySelector('.mc-life[data-who=you] .t-now')!.textContent!;
  new MutationObserver(() => seen.add(number())).observe(document.querySelector('.mc-life[data-who=you]')!, { childList: true, subtree: true, characterData: true });
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ ...page, last: 1, steps: [{ ...page.steps[0], n: 1, by: 'foe', kind: 'strike', board: { ...before, you: { ...before.you, health: 4 } }, beats: [{ is: 'player', side: 'you', n: 8, left: 4 }] }] })));
  fireEvent.click(document.querySelector('.t-end')!);
  await waitFor(() => expect(number()).toBe('4'), { timeout: 4000 });
  expect([...seen].filter((n) => !['12', '4'].includes(n))).toEqual([]);
});

// 24: two struck one after another, the second "−1" lay on the first, and one blow was read where there were two.
it('of two blows on a player the second number takes the place of the first', async () => {
  const seen: string[] = [];
  new MutationObserver((changes) => { for (const n of changes.flatMap((m) => [...m.addedNodes])) if (n instanceof HTMLElement && n.matches('.t-float')) seen.push(`${n.textContent} of ${all('.t-float').length}`); }).observe(document.body, { childList: true, subtree: true });
  await open(world);
  const beats = [19, 18].map((left) => ({ is: 'player', side: 'you', n: 1, left }));
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ ...page, last: 1, steps: [{ ...page.steps[0], n: 1, by: 'foe', kind: 'strike', board: { ...world, you: { ...world.you, health: 18 } }, beats }] })));
  fireEvent.click(document.querySelector('.t-end')!);
  await waitFor(() => expect(seen).toEqual(['−1 of 1', '−1 of 1']), { timeout: 6000 });
});

// 24: a Skinwalker's question took two presses of the mouse; a finger, which cannot point first, is shown what comes of it.
it.each([['mouse', true], ['touch', false]] as const)('whom a Skinwalker becomes: one press of the %s is enough: %s', async (by, enough) => {
  const start = stand({ hills: ['s'] }, { hills: ['z'] }), becomes = { ...start, cards: { ...start.cards, s: { ...start.cards.s, attack: 4 } } };
  const sent = show({ ...page, ask: 'choose', steps: dealt({ ...start, asked: { seat: 'you', by: 'Skinwalker', source: 's', options: ['z', 's'] } }), moves: [move('choose:z', { kind: 'choose', targets: ['z'] }), move('choose:s', { kind: 'choose' })] }, becomes);
  await waitFor(() => expect(thing('z')?.dataset.can).toBe('spot'));
  click(thing('z'), 10, 10, by);
  await waitFor(() => expect(enough ? sent.length : all('[data-thing=s] .t-then').length).toBe(1));
  expect(sent).toEqual(enough ? ['choose:z'] : []);
});

// 23: hearts, corners and squares were read off what happened to stand there, and not off the rules; half of what is drawn round the board said nothing.
it('the heart, the corners and the squares go by the rules, and whatever is drawn round the board says what it means', async () => {
  const start = stand({ hills: ['g'] }, {}, { g: { guards: true }, s: { name: 'Sleep-Stealer', side: 'foe', inside: true, square: 5 } as Partial<McCard>, l: {} });
  await open({
    ...start, clock: { ...world.clock, turns_until_next: 1, fog: true, fog_lifts_in: 2 },
    you: { ...world.you, oil: 3, stands: 'cave', open: false, kept_awake_by: 5, base: world.you.base.map((s, q) => ({ ...s, lit: q > 0, piece: q === 5 ? 's' : s.piece })) },
    foe: { ...world.foe, stands: 'hills', open: true, hand_size: 3, graveyard: ['l'] },
  });
  const says = (what: string) => document.querySelector<HTMLElement>(what)!.dataset.say;
  expect(says('[data-thing=p1]')).toMatch(/guards you here/);
  expect(says('[data-thing=p2]')).toMatch(/you can strike them here/);
  expect(all('.mc-life:has(.mc-heart[data-broken])').map((e) => e.dataset.who)).toEqual(['you']); // your Bed stands, and does not help
  expect(says('.mc-life[data-who=you] .mc-heart')).toMatch(/Sleep-Stealer .* at 0 you lose/);
  expect([says('[data-place=sq0]'), says('[data-place=sq1]'), says('[data-place=sq7]')]).toEqual([expect.stringMatching(/^Dark/), expect.stringMatching(/^Lit/), undefined]);
  expect(all('.mc-clock').map((e) => [e.textContent, e.getAttribute('aria-label')])).toEqual([['1', 'Night in 1 turn'], ['2', 'Fog, for 2 turns']]);
  expect([document.querySelector('.mc-oil'), document.querySelector('.mc-foe .mc-stone')].map((e) => e!.getAttribute('aria-label'))).toEqual(['Your oil: 3 of 8', 'Their graveyard: 1']);
  const drawn = ['.mc-niche:not([data-thing])', '.mc-gives', '.mc-clock', '.mc-heart', '.mc-count', '.mc-stone', '.mc-figure', '.t-pile:not(.mc-grave)', '.mc-square'];
  expect(drawn.flatMap((what) => all(`.mc ${what}`)).filter((e) => !e.dataset.say && !e.querySelector('[data-thing]')).map((e) => e.outerHTML)).toEqual([]);
});

// 23: on a phone the price of a card was a row of little pictures that nobody could count.
it('a card in the hand says each kind it costs once, with how many of it, and marks what there is too little of', async () => {
  const start = stand({ hand: ['w'] }, {}, { w: { cost: { iron: 2, redstone: 2 } } });
  await open({ ...start, you: { ...start.you, materials: { wood: 0, stone: 0, iron: 1, redstone: 2, diamond: 0 } } });
  expect(all('[data-thing="w"] .mc-kind').map((k) => [k.querySelector('img')!.alt, k.textContent, k.dataset.short !== undefined])).toEqual([['iron', '2', true], ['redstone', '2', false]]);
});

// 29: struck for 3 with an unbroken Wall in every lane: who stands out in a lane stands before their walls.
it('a wall says when its player stands before it with nobody on guard, and only then', () => {
  const wall = (square: number, you: Partial<McBoard['you']>) => minecraft.about!({ name: 'Wall', kind: 'block', side: 'you', square, health: 4, max_health: 4, keywords: [], says: '', text: '' } as never, 'w', { ...world, you: { ...world.you, ...you } } as never).now;
  expect(wall(2, { stands: 'cave', open: true })).toMatch(/they can strike you past it/);
  expect([wall(1, { stands: 'cave', open: true }), wall(2, { stands: 'cave', open: false }), wall(1, {})]).toEqual([undefined, undefined, undefined]);
});

// 23: "Tired" stood on the plate and nowhere in what is told of a mob; a card of theirs spoke to you and meant them.
it('what the plate under a mob says is the first of what is told of it, and one of theirs speaks to you', () => {
  const told = (more: object) => minecraft.about!({ ...stand({ hills: ['g'] }).cards.g, keywords: ['Reach'], says: 'You draw a card.', ...more } as never, 'g', world as never);
  expect([told({}).line, told({ tired: true }).line, told({ tired: true, frozen: true }).line].map((line) => line!.split(' ')[0])).toEqual(['Monster', 'Tired', 'Frozen']);
  expect([told({}).plain, told({ side: undefined }).plain]).toEqual([expect.arrayContaining(['Tired', 'Worker', 'Quick']), undefined]); // a note on a mob was a paragraph of 55 words; in the hand each word is explained
  expect([told({ tired: true }).terms, told({}).text, told({ side: 'foe', across: 'They draw a card.' }).text]).toEqual([['Tired', 'Reach'], 'You draw a card.', 'They draw a card.']);
  for (const word of ['Tired', 'Frozen']) expect(minecraft.terms![word]).toBeTruthy();
  expect([told({ keywords: ['Quick'] }), told({ keywords: ['Worker', 'Quick'] })].map((t) => t.announced)).toEqual(['Quick: May act the turn it comes. You draw a card.', 'Worker. Quick: May act the turn it comes. You draw a card.']); // 29: a Cave Dweller hit for 5 as it came, and a small bolt was all that had said so
});

// 23: the wiki told of signs that it could not draw.
it('the wiki draws every sign of the table, and leaves the words of a sentence', () => {
  const drawn = render(<>{Object.keys(TOLD).map((name) => <p key={name}>{withSigns(`{${name}}`)}</p>)}</>).container;
  expect(new Set([...drawn.querySelectorAll<SVGElement>('[data-sign]')].map((e) => e.dataset.sign))).toEqual(new Set(Object.keys(SIGNS)));
  expect([...drawn.querySelectorAll('p')].filter((p) => !p.querySelector('.mc-told > *'))).toEqual([]);
  expect([withSigns('Mine it: 3 wood'), usesOf('Wall')]).toEqual(['Mine it: 3 wood', undefined]);
});

// 24, the first ten minutes of a new player: "both mobs of a lane changed places" when one of them had struck.
it('the mobs of a lane keep their places when one of them has struck', () => {
  const row = (...tired: string[]) => rowOf(stand({ hills: ['a', 'b', 'c'] }, {}, Object.fromEntries(tired.map((id) => [id, { tired: true }]))), placesOf(1728, 894), 'you', 1).mobs;
  expect([row('b'), row('c', 'a')]).toEqual([row(), row()]);
});

// 29: you came out to strike beside them, everybody in the lane moved over, and the next press fell on somebody else.
it.each([['a desk', 1728, 894], ['a phone on its side', 844, 350], ['a phone', 390, 804]])('on %s the mobs of a lane keep their places, and their numbers theirs, when their player comes out to them', (_, w, h) => {
  const places = placesOf(w, h), rows = (at: string, ...hills: string[]) => {
    const board = stand({ hills }, { hills }, Object.fromEntries(hills.map((id) => [id, { side: undefined }])));
    return (['you', 'foe'] as const).map((who) => rowOf({ ...board, you: { ...board.you, stands: at }, foe: { ...board.foe, stands: at } }, places, who, 1)).map(({ mobs, room }) => ({ mobs, room }));
  };
  for (const hills of [['a'], ['a', 'b'], ['a', 'b', 'c'], ['a', 'b', 'c', 'd']]) expect(rows('hills', ...hills), hills.join()).toEqual(rows('home', ...hills));
});

// 24: four of each in one lane were ten numbers in a row, and nothing said whose they were.
it('whoever is pointed at, by figure or by numbers, stands out with both, and nobody else', async () => {
  await open(stand({ hills: ['a', 'b'] }, { hills: ['c'] }));
  for (const [id, part] of [['b', '.mc-health'], ['c', '.mc-hit']]) {
    fireEvent(document.querySelector(`.mc-body[data-thing=${id}] ${part}`)!, new PointerEvent('pointerover', { bubbles: true, pointerType: 'touch' }));
    await waitFor(() => expect(all('.mc [data-lit]').map((e) => e.dataset.thing)).toEqual([id]));
  }
});

// 24: Wolf Pack came back with 1 of 3, and nothing had said so while it hung over the Zombie; nor of yourself when armor took it all.
it.each([['a', '1'], ['p1', '20']])('whoever is held over somebody who strikes back has what that costs with it: %s', async (id, left) => {
  const start = stand({ hills: ['a'] }, { hills: ['z'] }, { g: { name: 'Iron Armor', kind: 'gear', side: 'you', health: 9 } }), hurt = (one: string, health: number) => ({ [one]: { ...start.cards[one], health } });
  const board = { ...start, you: { ...start.you, gear: { ...start.you.gear, armor: 'g' }, armor: 9 } };
  const then = id === 'a' ? { ...board, cards: { ...board.cards, ...hurt('a', 1), ...hurt('z', 1) } } : { ...board, you: { ...board.you, armor: 7 }, cards: { ...board.cards, ...hurt('z', 2) } };
  show({ ...page, steps: dealt(board), moves: [move('strike', { kind: 'strike', source: 'a', targets: ['z'] }), move('hit', { kind: 'hit', source: 'p1', targets: ['z'] })] }, then);
  await waitFor(() => expect(thing(id)?.dataset.can).toBe('use'));
  document.elementFromPoint = () => thing('z');
  point('pointerdown', thing(id), 10, 200);
  point('pointermove', window, 40, 100);
  point('pointermove', window, 50, 20);
  await waitFor(() => expect(thing('z').querySelector('.t-then')).not.toBeNull());
  expect(thing(id).querySelector('.mc-plate .mc-health .t-then')?.textContent).toBe(left);
});

// 27: the body of one's own Enderman, inside their base, lay over the red square behind him, and four strikes in a row were lost on him, the last of a match among them.
it('one of yours inside their base lets a strike past him to the square behind, and is himself taken up when nothing is held', async () => {
  const start = stand({ hills: ['a'] }, {}, { e: { name: 'Enderman', side: 'you', inside: true, square: 1 } as Partial<McCard> });
  const board = { ...start, foe: { ...start.foe, base: start.foe.base.map((s, q) => (q === 1 ? { ...s, piece: 'e' } : s)) } };
  await open(board, move('strike', { kind: 'strike', source: 'a', placement: 'base1' }), move('no:e', { kind: 'strike', source: 'e', placement: 'base0', why_not: 'It strikes what is beside it' }));
  const lets = () => all('.mc-body[data-lets]').map((e) => e.dataset.thing);
  expect(lets()).toEqual([]);
  click(thing('torch'));
  expect(lets()).toEqual([]);
  fireEvent.keyDown(window, { key: 'Escape' });
  click(thing('a'));
  await waitFor(() => expect(lets()).toEqual(['e']));
});

// 24, the first ten minutes of a new player: red corners lay under a player out of reach, and a click there moved the mob to another lane.
// The four of the recorded positions that have a guard, a torch, a wall and an open player between them.
it.each([8, 9, 20, 21])('position %i: whatever has corners is struck by a click on it, and whatever a click strikes has corners', async (n) => {
  const { board, moves } = positions[n], at = board as unknown as McBoard, foe = at.foe.id;
  const now = { ...page, steps: dealt(at), moves: moves.map((m) => move(m.id, m as Partial<Move>)) }, sent = show(now);
  const can = now.moves.filter((m) => m.why_not === null), sources = [...new Set(can.filter((m) => /strike|hit/.test(m.kind)).map((m) => m.source!))];
  const ready = () => waitFor(() => expect(all(`[data-thing="${sources[0]}"][data-can=use]`)).toHaveLength(1));
  await ready();
  const nameOf = (e: HTMLElement) => e.dataset.thing ?? e.dataset.place!;
  const theirs = () => all('.mc-body:not([data-ghost])').filter((e) => e.dataset.thing === foe || at.cards[e.dataset.thing!]?.side === 'foe').concat(all('.mc-torch, [data-place^=foe]'));
  for (const source of sources) {
    const take = () => { click(thing(source)); expect(all(`[data-thing="${source}"][data-held]`)).toHaveLength(1); };
    take();
    const marked = theirs().filter((e) => e.dataset.can === 'spot' || e.dataset.met !== undefined).map(nameOf);
    expect(marked.length).toBeGreaterThan(0);
    fireEvent.keyDown(window, { key: 'Escape' });
    for (const name of theirs().map(nameOf)) {
      if (can.filter((m) => m.source === source && m.targets[0] === name).length > 1) { expect(marked).toContain(name); continue; } // a guard of every lane: down which you go to it is asked
      take();
      sent.length = 0;
      click(theirs().find((e) => nameOf(e) === name)!, 700, 400);
      const made = now.moves.find((m) => m.id === sent[0]), said = `${source} on ${name}: ${made?.id}`;
      if (made) {
        const lane = Number(made.placement?.slice(-1)), first = meets(at, 'you', lane, at.cards[source]);
        const struck = made.targets[0] ?? (made.placement!.startsWith('torch') ? made.placement! : first === foe ? `foe${lane}` : first);
        expect(made.kind, said).toMatch(/strike|hit/);
        expect(marked, said).toContain(struck);
        if (marked.includes(name) && !(name === foe && struck.startsWith('foe'))) expect(struck, said).toBe(name);
        await ready();
      } else {
        expect(marked, said).not.toContain(name);
        expect(now.moves.map((m) => m.why_not), said).toContain(document.querySelector('.t-note')?.textContent);
      }
      fireEvent.keyDown(window, { key: 'Escape' });
    }
  }
});
