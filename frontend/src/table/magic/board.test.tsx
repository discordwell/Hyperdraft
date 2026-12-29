/** A match of Magic in the page, at both of its tables: what somebody saw wrong there, or could not press. */
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from '../Match';
import { introSeen, markIntro } from '../memory';
import type { Move, Page, Step } from '../types';
import type { Card, Item, Lane, MagicBoard, Side } from './index';

const TABLES = ['draft', 'mtg'] as const;
const side = (id: string, more: object = {}) => ({
  id, life: 20, hand: [], hand_size: 0, library: 30, top: [], creatures: [], lands: [], others: [], graveyard: [], exile: [], mana: { total: 0 }, land_drop: false, ...more,
}) as Side;
const card = (name: string, power = 1, toughness = 1, more: object = {}) => ({ name, line: 'Creature', text: '', types: ['Creature'], art: '', face: '', power, toughness, base: [power, toughness], ...more }) as Card;
const spell = (name: string, line = 'Instant', more: object = {}) => ({ name, line, text: '', types: [line], art: '', face: '', ...more }) as Card;
const CARDS: Record<string, Card> = {
  seer: card('Faerie Seer'), hawk: card('Hawk'), titan: card('Grave Titan', 6, 6), gun: spell('Goblin Bombardment', 'Enchantment'), bolt: spell('Shock'), wood: spell('Forest', 'Land'),
};
const shot: Item = { id: 's1', card: 'gun', name: 'Goblin Bombardment', by: 'foe', kind: 'ability', text: '1 damage', targets: ['seer'], x: null };
/** Your Faerie Seer and their Goblin Bombardment. */
const board = ({ cards, ...more }: Record<string, unknown> & { cards?: Record<string, Card> } = {}) => ({
  turn: 6, active: 'you', step: 'main1', you: side('p1', { creatures: ['seer'] }), foe: side('p2', { others: ['gun'] }), stack: [], combat: null, ask: null, stops: { hold: false, you: [], foe: [] }, cards: { ...CARDS, ...cards }, ...more,
}) as MagicBoard;
const asks = (kind: string, prompt = '', more: object = {}) => ({ kind, prompt, source: null, options: [], picked: [], ...more }) as MagicBoard['ask'];
const lane = (attacker: string, at: string, more: object = {}) => ({ attacker, at, blockers: [], dies: false, kills: [], through: 0, ...more }) as Lane;
const fight = (by: 'you' | 'foe', stage: string, lanes: Lane[], result: object | null) => ({ by, stage, lanes, result: result && { you: 20, foe: 20, dies: [], ...result }, could: [] }) as MagicBoard['combat'];
const move = (id: string, kind = 'choose', more: object = {}) => ({ id, label: id, kind, source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more }) as Move;
const cast = (id: string, ...targets: string[]) => move(`cast ${id}`, 'cast', { source: id, targets });
const step = (n: number, kind: string, b: MagicBoard, more: object = {}) => ({ n, by: 'foe', kind, label: '', source: null, targets: [], placement: null, undoes: null, board: b, beats: [], ...more }) as unknown as Step;
const blow = (blows: [string, string, number][], falls: string[] = []) => ({ kind: 'blow', what: blows[0][0], to: blows.map(([, to]) => to), at: null, by: 'foe', amount: blows[0][2], note: null, blows, falls });

let now: Page, sent: string[];
let ahead: Record<string, MagicBoard>; // what stands after a move that is looked at
beforeEach(() => {
  [ahead, sent] = [{}, []];
  Element.prototype.animate = () => ({ cancel() {}, finish() {}, pause() {}, play() {}, finished: Promise.resolve() }) as unknown as Animation; // jsdom moves nothing
  vi.stubGlobal('fetch', async (url: RequestInfo | URL, init?: RequestInit) => {
    const at = String(url);
    if (/wait=[1-9]/.test(at)) await new Promise((done) => { setTimeout(done, 40); });
    if (/\/move$/.test(at)) sent.push(JSON.parse(String(init!.body)).move);
    const would = /preview/.test(at) && (ahead[Object.keys(ahead).find((id) => decodeURIComponent(at + String(init?.body ?? '')).includes(id)) ?? ''] ?? board());
    return new Response(JSON.stringify(would ? { ok: true, sure: false, board: would } : now));
  });
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => setTimeout(() => f(performance.now()), 16));
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const open = () => render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
async function sit(game: string, b: MagicBoard, moves = [move('pass', 'pass')], more: Partial<Page> = {}, known = true) {
  cleanup();
  localStorage.clear();
  if (known) markIntro(game);
  now = { id: 'm1', game, level: 'hard', decks: { you: { id: 'UB', name: 'Ninjas' }, foe: { id: 'BR', name: 'Bruno' } }, last: 0, steps: [step(0, 'deal', b, { by: null })],
    turn: moves.length ? 'you' : 'foe', ask: b.ask?.kind ?? null, moves, undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null, ...more };
  open();
  await screen.findAllByLabelText('Faerie Seer', undefined, { timeout: 30000 }); // a crowded machine takes its time to load the game
}
/** What happens next, and what you may do then. */
const then = (kind: string, b: MagicBoard, more: object = {}, moves: Move[] = []) => { now = { ...now, ask: b.ask?.kind ?? null, moves, turn: moves.length ? 'you' : 'foe', last: now.last + 1, steps: [step(now.last + 1, kind, b, more)] }; };
const one = <E extends HTMLElement>(css: string) => document.querySelector<E>(css);
const soon = (sees: () => void) => waitFor(sees, { timeout: 8000 });
const hold = (id: string) => { const it = one(`.t-hand-card[data-thing=${id}]`)!; it.focus(); fireEvent.keyDown(it, { key: 'Enter' }); };
const over = async (css: string) => { await soon(() => expect(one(`${css}[data-can]`)).not.toBeNull()); one(css)!.focus(); };
const press = (el: Element, pointerType: string, x = 300, y = 500) => {
  document.elementFromPoint = () => el;
  const at = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerId: 1, pointerType, isPrimary: true };
  fireEvent(el, new PointerEvent('pointerdown', at));
  fireEvent(window, new PointerEvent('pointerup', at));
};
const plate = (game: string, id: string, more = '') => one(game === 'mtg' ? `.ty-plate[data-of=${id}]${more} .ty-pt` : `.mx-unit[data-thing=${id}]${more} .mx-pt`)?.textContent;
const life = (game: string) => one(game === 'mtg' ? '.ty-life[data-who=you] .ty-num' : '.mx-player[data-who=you] .mx-life')!.textContent;
/** All that a thing on the page says of itself, while something happens. */
async function seen(says: () => string | null | undefined, until: string) {
  const all: string[] = [], look = setInterval(() => { const is = says(); if (is && all[all.length - 1] !== is) all.push(is); }, 10);
  await soon(() => expect(all).toContain(until)).finally(() => clearInterval(look));
  return all;
}

// 2026-12-24: Jadelight Ranger explores, so what it will be hangs on two hidden cards. Held over the table it emptied the whole page.
it.each(TABLES.flatMap((game) => [[game, 'its options'], [game, 'the whole question']] as const))('%s: what a hidden card decides is a question mark, and the page stays, with this open: %s', async (game, open) => {
  const unsure = { unsure: true } as never, tripped = vi.spyOn(console, 'error'), ranger = card('Jadelight Ranger', 2, 1);
  ahead['cast ranger'] = board({
    ask: open === 'its options' ? asks('respond', '', { options: [{ id: unsure, label: unsure, card: unsure }] }) : asks(unsure, unsure, { source: unsure, options: unsure, least: 1, most: 1 }),
    you: side('p1', { creatures: ['seer', 'ranger'], hand: [unsure], graveyard: [unsure], top: [unsure], exile: [unsure], hand_size: unsure, library: unsure, life: unsure }),
    cards: { ranger: { ...ranger, power: unsure, toughness: unsure, counters: { '+1/+1': unsure }, keywords: unsure } },
  });
  await sit(game, board({ you: side('p1', { creatures: ['seer'], hand: ['ranger'], hand_size: 1 }), cards: { ranger } }), [cast('ranger')]);
  hold('ranger');
  await soon(() => expect(plate(game, 'ranger')).toBe('?/?'));
  expect(plate(game, 'seer')).toBe('1/1');
  expect(tripped).not.toHaveBeenCalled();
});

// 2026-12-23: Splinterfright counts your graveyard; held over the table it was a 0/0, and it arrived as a 1/1.
// 2026-12-24: after "Add {C}{C}{C}" three mana lay ready, and no place on the page said so.
it.each(TABLES)('%s: a creature held over the table has the numbers it will have, and the mana that lies ready shows what of it goes', async (game) => {
  const fright = card('Splinterfright', 0, 0), you = { hand: ['fright'], hand_size: 1, pool: { G: 1, C: 2 } };
  ahead['cast fright'] = board({ you: side('p1', { creatures: ['seer', 'fright'], pool: { C: 1 } }), cards: { fright: { ...fright, power: 3, toughness: 3 } } });
  await sit(game, board({ you: side('p1', { creatures: ['seer'], ...you }), cards: { fright } }), [cast('fright')]);
  const lies = () => [...document.querySelectorAll('.mx-loose > span')].map((e) => e.querySelector('i')!.dataset.of + (e.getAttribute('data-how') ?? ''));
  await soon(() => expect(lies()).toEqual(['G', 'C', 'C']));
  hold('fright');
  await soon(() => expect(plate(game, 'fright', '[data-ghost]')).toBe('3/3'));
  expect(lies()).toEqual(['Gspends', 'C', 'Cspends']);
});

// 2026-12-24, in a match on a phone: "Warp" took no press, neither by a finger nor by a mouse.
it.each([['draft', 'touch'], ['mtg', 'mouse']])('%s: the second way to cast a card takes a press (%s); a finger sees first what it does', async (game, by) => {
  await sit(game, board({ you: side('p1', { creatures: ['seer'], hand: ['kite'], hand_size: 1 }), cards: { kite: card('Nova Hellkite', 4, 5) } }), [cast('kite'), { ...cast('kite'), id: 'warp', label: 'Warp {2}{R}: it leaves when the turn ends', placement: 'use:warp' }]);
  press(one('.t-hand-card[data-thing=kite]')!, by);
  const warp = () => one('.mx-uses[data-open] .mx-use:not([data-off])');
  await soon(() => expect(warp()?.textContent).toContain('Warp'));
  press(warp()!, by, 500, 700);
  if (by === 'touch') {
    expect(sent).toEqual([]);
    await new Promise((done) => { setTimeout(done, 400); });
    press(warp()!, by, 500, 700);
  }
  await soon(() => expect(sent).toEqual(['warp']));
});

// 2026-12-28, two points of a player of the draft: Whirler Rogue may make itself unblockable. All others wore rings, and it alone was named in a window that lay under the
// button of its own ability. And 2026-12-22: Mogg Fanatic, clicked twice, shot itself; so its one ability has to be pressed before it is aimed at like the rest.
it.each(TABLES)('%s: a creature whose ability may take itself is aimed at like the others once the ability is pressed, and not before', async (game) => {
  const aims = ['seer', 'hawk'].map((id) => move(`hide ${id}`, 'act', { source: 'seer', placement: 'use:0', targets: [id] }));
  const uses = [{ id: '', label: 'Cannot be blocked', cost: '', tap: false }];
  const rings = () => ['seer', 'hawk'].map((id) => document.querySelector<HTMLElement>(`.t-thing[data-thing=${id}]`)!.dataset.can);
  await sit(game, board({ you: side('p1', { creatures: ['seer'] }), foe: side('p2', { creatures: ['hawk'] }), cards: { seer: { ...CARDS.seer, uses } } }), [...aims, move('crew', 'act', { label: 'Crew', source: 'seer', placement: 'use:1' }), move('pass', 'pass')]);
  const it = () => one('.t-thing[data-thing=seer]')!, wait = (ms: number) => new Promise((done) => { setTimeout(done, ms); });
  press(it(), 'mouse');
  await soon(() => expect(one('.mx-uses[data-open]')).not.toBeNull());
  expect(rings()).toEqual(['held', undefined]);
  press(one('.mx-use:not([data-off])')!, 'mouse', 500, 700);
  await soon(() => expect(rings()).toEqual(['spot', 'spot']));
  expect([one('.t-choice'), sent]).toEqual([null, []]);
  await wait(500);
  press(it(), 'mouse');
  await soon(() => expect(sent).toEqual(['hide seer']));
});

// 2026-12-29: whoever pressed on the number of their life, and not on the cloth beside it, was asked what the spell goes for; three presses and a pull for one Jeskai Revelation.
it.each(TABLES)('%s: a spell goes at their life where one presses on its number', async (game) => {
  await sit(game, board({ you: side('p1', { creatures: ['seer'], hand: ['bolt'], hand_size: 1 }) }), [cast('bolt', 'p2'), cast('bolt', 'seer'), move('pass', 'pass')].map((m, i) => ({ ...m, id: `${m.id} ${i}` })));
  hold('bolt');
  await soon(() => expect(one('[data-thing=p2][data-can]')).not.toBeNull());
  press(one(game === 'mtg' ? '.ty-life[data-who=foe] .ty-num b' : '.mx-player[data-who=foe] .mx-life')!, 'mouse');
  await soon(() => expect(sent).toEqual(['cast bolt 0']));
});

// 2026-12-23 and 24: over a spell that is countered stood the arrow back to the hand, the same over whom Control Magic takes; a spell that wins said "-1", which read "d1".
it('what a card held over its target would do is told as what it is: countered, taken, dead', async () => {
  const wrath: Item = { ...shot, id: 'wrath', card: 'wrath', name: 'Wrath of God', kind: 'spell', text: 'Destroy all creatures.', targets: [] };
  const hand = ['no', 'takes', 'zap'], you = { creatures: ['seer'], hand, hand_size: 3 }, foe = { creatures: ['hawk'], life: 1 }, takes = spell('Control Magic', 'Enchantment', { line: 'Enchantment — Aura' });
  const cards = { wrath: spell('Wrath of God', 'Sorcery'), no: spell('Negate'), takes, zap: spell('Electrolyze') };
  ahead['cast no'] = board({ you: side('p1', { ...you, graveyard: ['no'], hand: ['takes', 'zap'] }), foe: side('p2', { ...foe, graveyard: ['wrath'] }), cards });
  ahead['cast takes'] = board({ stack: [wrath], you: side('p1', { ...you, creatures: ['seer', 'hawk'], others: ['takes'], hand: ['no', 'zap'] }), foe: side('p2', { life: 1 }), cards: { ...cards, takes: { ...takes, on: 'hawk' } } });
  ahead['cast zap'] = board({ stack: [wrath], you: side('p1', { ...you, graveyard: ['zap'], hand: ['no', 'takes'] }), foe: side('p2', { ...foe, life: -1 }), cards });
  await sit('draft', board({ stack: [wrath], ask: asks('respond'), you: side('p1', you), foe: side('p2', foe), cards }), [move('pass', 'pass'), cast('no', 'wrath'), cast('takes', 'hawk'), cast('zap', 'p2')]);
  hold('no');
  await over('[data-thing=wrath]');
  await soon(() => expect(one('[data-thing=wrath] .mx-undone')).not.toBeNull());
  expect(one('[data-thing=wrath][data-comes-to=back]')).toBeNull();
  hold('takes');
  await over('[data-thing=hawk]');
  await soon(() => expect(one('[data-thing=hawk]:not([data-ghost]) .mx-crosses')?.dataset.to).toBe('you'));
  hold('zap');
  await over('.mx-player[data-who=foe]');
  await soon(() => expect(one('.mx-player[data-who=foe] .mx-life em[data-dead] svg')).not.toBeNull());
  expect(one('.mx-player[data-who=foe] .mx-life')!.textContent).toBe('1');
});

// The promise (2026-12-23): before you answer you see what their ability will do. 2026-12-24: "It dies of this", with the crack, for a creature that is only exiled.
it.each([['dies', { graveyard: ['seer'] }, {}], ['is gone for as long as Banisher Priest is here', { exile: ['seer'] }, { held_by: 'Banisher Priest' }]])('what their ability will do to your creature stands on it while you are asked: it %s', async (says, goes, more) => {
  ahead.pass = board({ you: side('p1', goes), cards: { seer: card('Faerie Seer', 1, 1, more) } });
  await sit('draft', board({ active: 'foe', stack: [shot], ask: asks('respond') }));
  const seer = one('[data-thing=seer]')!;
  await soon(() => expect(says === 'dies' ? seer.dataset.fate : seer.querySelector('.mx-gone')?.getAttribute('data-say')).toBe(says === 'dies' ? says : `It ${says}.`));
  expect(seer.querySelector('.mx-rip') !== null).toBe(says === 'dies');
});

// 2026-12-23: the line from their ability to your creature lay in a box of the board that is moved, and was drawn off the page: a creature was lost over it.
it.each(TABLES)('%s: what waits has a line to what it is aimed at, and in no box of the board, which would carry it off', async (game) => {
  await sit(game, board({ active: 'foe', stack: [shot], ask: asks('respond') }));
  await soon(() => expect(one('.t-line[data-quiet]')).not.toBeNull());
  expect(one('.t-line[data-quiet]')!.closest('.t-board')).toBeNull();
});

// The promise (2026-12-23): your life stands where it was until the blow is felt.
it.each(TABLES)('%s: your life goes down when the blow is felt, and not before', async (game) => {
  const foe = side('p2', { creatures: ['titan'] });
  await sit(game, board({ active: 'foe', foe }), []);
  then('damage', board({ active: 'foe', foe, you: side('p1', { creatures: ['seer'], life: 14 }) }), { label: 'Combat damage', beats: [blow([['titan', 'p1', 6]])] });
  expect(await seen(() => `${life(game)}${one('[data-late]') ? ', on its way' : ''}`, '14')).toContain('20, on its way');
});

// 2026-12-24: Hired Claw took one as they attacked, and at the question who blocks the life after the attack was missing.
it('what an attack will leave you stands beside your life, also when a part of it has come true', async () => {
  const attack = (left: number, ask: MagicBoard['ask']) => board({ active: 'foe', ask, you: side('p1', { life: left, creatures: ['seer'] }), foe: side('p2', { creatures: ['titan'] }), combat: fight('foe', 'attacked', [lane('titan', 'p1', { through: 6 })], { you: 13 }) });
  await sit('draft', attack(20, null), []);
  expect(life('draft')).toBe('2013');
  then('resolve', attack(19, asks('block')), { label: "Hired Claw's ability: 1 damage to you" }, [move('block', 'block')]);
  await soon(() => expect(life('draft')).toBe('1913'));
  await new Promise((done) => { setTimeout(done, 1000); }); // it was gone again a moment later
  expect(life('draft')).toBe('1913');
});

// 2026-12-24: Blood Artist attacked with 0 power and lay there without arrow or number. And who may fall of what the fight sets off is seen as well.
it('everybody in a fight has its arrow, 0 power too, and who falls or may fall is marked', async () => {
  const lanes = [lane('titan', 'p1', { through: 6 }), lane('artist', 'p1')];
  await sit('draft', board({ active: 'foe', ask: asks('block'), you: side('p1', { creatures: ['seer', 'hawk'] }), foe: side('p2', { creatures: ['titan', 'artist'] }), cards: { artist: card('Blood Artist', 0) },
    combat: fight('foe', 'attacked', lanes, { you: 14, dies: ['seer'], maybe: ['hawk'] }) }));
  expect([...document.querySelectorAll<HTMLElement>('.mx-lane .mx-through')].map((e) => e.dataset.say)).toEqual([expect.stringMatching(/^6 damage/), 'It attacks, and does no damage to you.']);
  expect(one('.mx-row [data-thing=seer][data-doom]')).not.toBeNull();
  expect(one('.mx-row [data-thing=hawk] .mx-skull')).not.toBeNull();
  // And nothing lies over one that is asked about: "Who is hit first?" stood under two skulls (2026-12-29).
  await sit('draft', board({ active: 'foe', ask: asks('choice', 'Who is hit first?'), you: side('p1', { creatures: ['seer', 'hawk'] }), foe: side('p2', { creatures: ['titan'] }), combat: fight('foe', 'attacked', [lane('titan', 'p1', { through: 6 })], { you: 14, maybe: ['hawk'] }) }), [move('first', 'choose', { targets: ['hawk'] })]);
  expect([one('.mx-row [data-thing=hawk]'), one('.mx-row [data-thing=hawk] .mx-skull')]).toEqual([expect.anything(), null]);
});

// 2026-12-24: "28, then 29" for the 1 their Soul Warden gives, and not a word of the ninja's blow; and in the fight he wore the snail.
it('a ninja looked at in a fight shows the end of that fight with him in it: his number, and the life that is left', async () => {
  const laid = (attacker: string, through: number, hand: string, left: number) => board({ step: 'blockers', ask: asks('respond'), you: side('p1', { creatures: [attacker], hand: [hand], hand_size: 1 }), foe: side('p2', { life: left }),
    cards: { ninja: card('Ninja of the Deep Hours', 2, 2, { sick: true, tapped: true }) }, combat: fight('you', 'blocked', [lane(attacker, 'p2', { through })], { foe: 27 }) });
  ahead.pass = laid('ninja', 2, 'seer', 29);
  await sit('draft', laid('seer', 1, 'ninja', 28));
  fireEvent.pointerMove(one('.t-end')!, { pointerType: 'mouse', clientX: 40, clientY: 40 });
  await soon(() => expect(one('.mx-lane .mx-through b')).toHaveTextContent('2'));
  expect(one('.mx-instead [data-thing=ninja]')).not.toBeNull();
  expect(one('.mx-instead .mx-snail')).toBeNull();
  expect(one('.mx-player[data-who=foe] .mx-life em')).toHaveTextContent('27');
  expect(one('.mx-player[data-who=foe] .mx-life .t-then')).toBeNull();
});

// 2026-12-23: a card cracked 650 ms before the blow that broke it, in a block that was theirs to choose.
it.each(TABLES)('%s: who falls is not told before the blow while nobody asks you, and is told once you are asked, until the end', async (game) => {
  const blocked = (ask: MagicBoard['ask']) => board({ ask, foe: side('p2', { creatures: ['titan'] }), combat: fight('you', 'blocked', [lane('seer', 'p2', { blockers: ['titan'], dies: true })], { dies: ['seer'] }) });
  const doomed = () => one(game === 'mtg' ? '.ty-plate[data-of=seer][data-doom]' : '[data-thing=seer][data-doom]') !== null;
  await sit(game, blocked(null), []);
  expect(doomed()).toBe(false);
  then('still', blocked(asks('respond')), {}, [move('pass', 'pass')]);
  await soon(() => expect(doomed()).toBe(true));
  then('pass', blocked(null), { by: 'you' });
  const word = one('.t-end')!.textContent;
  fireEvent.click(one('.t-end')!);
  await soon(() => expect(one('.t-end')!.textContent).not.toBe(word));
  expect([sent, doomed()]).toEqual([['pass'], true]);
});

// 2026-12-24: "A dying creature gets tougher for 0.7 s: 1/2, then 1/4, then 1/0." And before that "3/-1".
it.each([
  ['creature', card('Faerie Seer', 1, 2), { damage: 4 }, 'creatures', '.ty-pt > b:last-of-type', '2'],
  ['planeswalker', spell('Faerie Seer', 'Planeswalker', { loyalty: 3 }), { loyalty: 0 }, 'others', '.ty-loyalty', '3'],
])('a %s that is hit for more than enough has what it had until the blow, and then 0', async (_, seer, hit, row, css, stood) => {
  const shows = (it: Card) => board({ you: side('p1', { [row]: ['seer'] }), cards: { seer: it } });
  await sit('mtg', shows(seer), []);
  then('resolve', shows({ ...seer, ...hit }), { label: 'Shock', source: 'gun', targets: ['seer'], beats: [blow([['gun', 'seer', 4]])] });
  expect(await seen(() => one(`.ty-plate[data-of=seer] ${css}`)?.textContent, '0')).toEqual([stood, '0']);
});

// 2026-12-29: after his +2 Ugin's shield said 7 with a small 9 over it, for the rest of the turn.
it('a planeswalker who has gained loyalty has the new number, and no other beside it', async () => {
  const ugin = (loyalty: number) => board({ you: side('p1', { others: ['seer'] }), cards: { seer: spell('Faerie Seer', 'Planeswalker', { loyalty }) } });
  await sit('mtg', ugin(7), []);
  then('act', ugin(9), { by: 'you', label: 'Faerie Seer: +2', source: 'seer' });
  const all = await seen(() => `${one('.ty-plate[data-of=seer] .ty-loyalty')!.textContent} ${one('.ty-plate[data-of=seer] .ty-will')?.textContent ?? ''}`, '9 ');
  expect(all.filter((is) => is !== '7 ')).toEqual(['9 ']); // the old one is seen first, unless a full machine looks only after the change
});

// 2026-12-23: who died in a fight went home to its row first and fell there.
it('who dies in a fight falls in its lane under the blow, and never stands whole again', async () => {
  const foe = side('p2', { creatures: ['titan'] });
  await sit('draft', board({ active: 'foe', foe, combat: fight('foe', 'blocked', [lane('titan', 'p1', { blockers: ['seer'], kills: ['seer'] })], null) }), []);
  then('damage', board({ active: 'foe', foe, you: side('p1', { graveyard: ['seer'] }) }), { label: 'Combat damage', beats: [blow([['titan', 'seer', 6], ['seer', 'titan', 1]], ['seer'])] });
  const is = () => { const it = one('.t-board [data-thing=seer]'); return !it ? 'gone' : `${it.dataset.down === undefined ? 'whole' : 'down'} in its ${it.closest('.mx-lane') ? 'lane' : 'row'}`; };
  expect(await seen(is, 'gone')).toEqual(['whole in its lane', 'down in its lane', 'gone']);
});

// 2026-12-24: after a lost match "Look back" showed the table without its owner's lands.
it('who looks back at a lost match sees the table as it stood', async () => {
  await sit('mtg', board(), [], { over: { won: false, cause: 'life', turns: 6 }, turn: null });
  const fallen = () => one('.ty-bare, .ty-fig[data-doom]') !== null;
  await soon(() => expect(fallen()).toBe(true));
  const back = await screen.findByRole('button', { name: 'Look back' }, { timeout: 8000 });
  await new Promise((done) => { setTimeout(done, 650); }); // a press in the end's first moment was still meant for the board
  fireEvent.click(back);
  await soon(() => expect(fallen()).toBe(false));
}, 30_000);

// 2026-12-24: "To combat" cost somebody the land that was still to be played, and beside it stood a hand without a word. A Copter played and crewed in one turn stood there bright, would not attack, and nothing said why.
it.each(TABLES)('%s: only "All attack" stands beside the big button until the menu is told otherwise; what came this turn wears the snail', async (game) => {
  const kinds = ['combat', 'send_all', 'hold', 'end'], beside = () => [...document.querySelectorAll<HTMLElement>('.mx-beside [data-move], .ty-beside [data-move]')].map((e) => e.dataset.move);
  const own = (hold: boolean) => board({ ask: asks('main'), stops: { hold, you: [], foe: [] }, you: side('p1', { creatures: ['seer', 'hawk'], others: ['copter'] }), cards: { hawk: card('Hawk', 1, 1, { sick: true }), copter: card('Copter', 3, 3, { sick: true, types: ['Artifact'] }) } }), moves = kinds.map((kind) => move(kind, kind));
  await sit(game, own(true), moves);
  expect(beside()).toContain('hold'); // the hand that is up can be put down
  await sit(game, own(false), moves);
  expect(beside()).toEqual(['send_all']);
  if (game === 'draft') expect([...document.querySelectorAll<HTMLElement>('[data-thing]:has(.mx-snail)')].map((e) => e.dataset.thing).sort()).toEqual(['copter', 'hawk']);
  fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
  fireEvent.click(within(await screen.findByRole('group', { name: /^More buttons: To combat/ })).getByRole('button', { name: 'On' }));
  expect(beside()).toEqual(['combat', 'send_all', 'hold']);
  cleanup();
  open(); // and in the next match
  await soon(() => expect(beside()).toEqual(['combat', 'send_all', 'hold']));
});

// 2026-12-24: "One target only. I clicked it, thought it done and drew my attacker: nothing moved." But a click is no answer where it cannot be taken back, or where a finger has not yet seen what it does.
it.each([
  ['one target', 'mouse', {}, false, true],
  ['not for a finger', 'touch', {}, false, false],
  ['not where a card is turned up, which Undo does not take back', 'mouse', {}, true, false],
  ['not where two are asked for', 'mouse', { most: 2 }, false, false],
])('a click is the whole answer: %s', async (_, by, more, chance, done) => {
  await sit('draft', board({ ask: asks('choice', 'Exile another creature', { least: 0, most: 1, ...more }) }), ['seer', 'gun'].map((id) => move(`pick ${id}`, 'choose', { targets: [id], chance })));
  await soon(() => expect(one('[data-thing=seer]')!.dataset.can).toBe('spot'));
  press(one('[data-thing=seer]')!, by);
  if (done) await soon(() => expect(sent).toEqual(['pick seer']));
  else expect(await screen.findByRole('button', { name: 'This one' })).toBeInTheDocument();
  expect(sent).toHaveLength(done ? 1 : 0);
});

// 2026-12-24: six times "Draw a card? Yes, No" in a box. What is only given stands on the big button; what has to be paid for is asked in words.
it('an offer that costs nothing is taken with the big button, one that costs something is asked', async () => {
  const ask = async (prompt: string) => sit('draft', board({ ask: asks('choice', prompt, { source: 'seer', least: 1, most: 1 }) }), [move('["pick",true]', 'choose', { label: `Faerie Seer: ${prompt.toLowerCase().slice(0, -1)}` }), move('["pick",false]', 'choose', { label: "Faerie Seer: don't" })]);
  await ask('Draw a card?');
  expect(one('.t-end')).toHaveTextContent('Draw');
  expect(screen.getByRole('button', { name: 'No' })).toBeInTheDocument();
  expect(one('.mx-asked')).toBeNull();
  await ask('Pay 3?');
  expect(one('.mx-asked')).toHaveTextContent('Pay 3?');
  expect(one('.t-end')).toBeNull();
});

// The promise (2026-12-23): of "up to two" one sees which was chosen first, and what it gets.
it('the first of "up to two" is marked, with what it will get, while the second is asked for', async () => {
  ahead.none = board({ cards: { seer: card('Faerie Seer', 2, 2) } });
  await sit('draft', board({ ask: asks('target', '+1/+1 counter on up to two creatures', { picked: ['seer'], least: 0, most: 2 }) }), [move('pick gun', 'choose', { targets: ['gun'] }), move('none', 'choose', { label: 'No more' })]);
  expect(one('[data-thing=seer] .t-chosen')).not.toBeNull();
  expect(screen.getByLabelText('1 of 2')).toBeInTheDocument();
  await soon(() => expect([...document.querySelectorAll('[data-thing=seer] .t-then')].map((e) => e.textContent)).toEqual(['2', '2']));
});

// 2026-12-24: whoever had left a card on top of the library had to remember it; and one card looked at and two were asked about in two ways.
it('what you know on top of your library lies there, and goes to the middle while you are asked about it', async () => {
  const known = () => [...document.querySelectorAll<HTMLElement>('.mx-known[data-who=you] [data-look]')].map((e) => e.dataset.look), you = (...top: string[]) => side('p1', { creatures: ['seer'], top });
  await sit('draft', board({ you: you('bolt', 'wood') }));
  expect(known()).toEqual(['bolt', 'wood']);
  expect(screen.getByLabelText(/^Your library, next Shock, then Forest/)).toBeInTheDocument();
  const scry = (id: string, targets: string[], placement = 'top') => move(id, 'choose', { targets, placement }), shape = () => [document.querySelectorAll('.mx-seen > div').length, [...document.querySelectorAll('.mx-ends > .mx-answers .t-button')].map((b) => b.textContent)];
  await sit('draft', board({ you: you('bolt'), ask: asks('choice', 'Scry') }), [scry('keep', ['bolt']), scry('sink', ['bolt'], 'bottom')]);
  expect([known(), shape()]).toEqual([[], [1, ['Put it on the bottom']]]);
  await sit('draft', board({ you: you('bolt', 'wood'), ask: asks('choice', 'Scry') }), [scry('a', ['bolt', 'wood']), scry('b', ['wood', 'bolt']), scry('c', ['bolt']), scry('d', ['wood']), scry('none', [], 'bottom')]);
  expect([known(), shape()]).toEqual([[], [2, ['Both to the bottom']]]);
});

// 2026-12-24: the card in exile said who held it, and who held it said nothing.
it('a card in exile looks out from under the one that keeps it there, and those that lie face down are counted', async () => {
  const cards = { priest: card('Banisher Priest', 2, 2, { held: ['hawk'] }), hawk: card('Hawk', 1, 1, { held_by: 'Banisher Priest' }) };
  await sit('mtg', board({ you: side('p1', { creatures: ['seer', 'priest'] }), foe: side('p2', { others: ['gun'], exile: ['hawk'], exile_face_down: 14 }), cards }));
  expect(screen.getByLabelText('Their exiled cards: 15')).toBeInTheDocument();
  fireEvent.click(one('[data-thing=priest] .mx-under [data-look=hawk]')!);
  await soon(() => expect(one('.t-read')).toHaveTextContent('Held by Banisher Priest'));
});

// 2026-12-24: a Vehicle that was crewed stood there twice, once as what had been foreseen of it.
it('a Vehicle that is crewed stands there once', async () => {
  const laid = (...creatures: string[]) => board({ you: side('p1', { creatures, others: creatures.length > 1 ? [] : ['copter'] }), foe: side('p2'), cards: { copter: card('Copter', 3, 3, { types: creatures.length > 1 ? ['Artifact', 'Creature'] : ['Artifact'] }) } });
  ahead.crew = laid('seer', 'copter');
  await sit('draft', laid('seer'), [move('crew', 'act', { label: 'Copter: Crew', source: 'copter', placement: 'use:0' })]);
  const stands = () => [...document.querySelectorAll<HTMLElement>('.mx-row [data-thing=copter]')].map((e) => 'ghost' in e.dataset).sort(), enter = () => fireEvent.keyDown(document.activeElement!, { key: 'Enter' });
  one('[data-thing=copter]')!.focus();
  enter();
  await soon(() => expect(stands()).toEqual([false, true]));
  then('act', laid('seer', 'copter'), { by: 'you', source: 'copter', label: 'Copter: Crew' });
  enter();
  await soon(() => expect(stands()).toEqual([false]));
  expect(sent).toEqual(['crew']);
});

// The owner, 2026-12-24: a newcomer is told on the cloth what matters, no page of rules in between; and is not told it twice.
it('a newcomer sees the first hand at once, who begins, and one line of what to do', async () => {
  const first = (ask: MagicBoard['ask']) => board({ step: ask ? 'mulligan' : 'main1', ask }), told = () => screen.queryByText(/^Drag your creatures/);
  await sit('draft', first(asks('mulligan', 'You begin, and draw no card on that turn.')), [move('keep', 'keep', { label: 'Keep this hand' }), move('mulligan', 'mulligan', { label: 'Draw a new hand' })], {}, false);
  expect(screen.queryByRole('dialog')).toBeNull();
  expect([told(), screen.getByLabelText('You begin, and draw no card on that turn.'), screen.getByRole('button', { name: /^New hand/ })].every(Boolean)).toBe(true);
  expect([...document.querySelectorAll('.dr-lamp[data-lit]')].map((e) => e.closest<HTMLElement>('[data-who]')!.dataset.who)).toEqual(['you']);
  then('keep', first(null), { by: 'you' }, [move('pass', 'pass')]);
  fireEvent.click(screen.getByRole('button', { name: 'Keep this hand' }));
  await soon(() => expect(introSeen('draft')).toBe(true));
  expect(told()).toBeNull();
});

// 2026-12-28: three Treefolk stood as "5/3 ×3" after one of them had been hurt.
it('tokens of one kind stand one behind the other only while they are the same', async () => {
  const folk = (damage?: number) => card('Treefolk', 5, 6, { token: true, damage }), counts = () => [...document.querySelectorAll('.ty-count')].map((e) => e.textContent).filter((t) => t?.startsWith('×'));
  const own = (...cards: Card[]) => board({ you: side('p1', { creatures: ['seer', ...cards.map((_, i) => `t${i}`)] }), cards: Object.fromEntries(cards.map((c, i) => [`t${i}`, c])) });
  await sit('mtg', own(folk(), folk(), folk()));
  expect(counts()).toEqual(['×3']);
  cleanup();
  await sit('mtg', own(folk(), folk(3), folk()));
  expect(counts()).toEqual(['×2']);
});
