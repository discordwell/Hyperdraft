/** What the page of Depths promises, without the water: what a finger does on it, and what its numbers and signs say. Above each test: what a player met,
 * and when (December 2026). */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { toldAt } from '../../kit/signs';
import { teller } from '../../Log';
import { follow } from '../../lesson-steps';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import { tellingOf } from '../../pace';
import type { Move, Step } from '../../types';
import { played } from '../../beats';
import game from '.';
import { beat, type DepthsBeat } from './beats';
import type { Card, DepthsBoard } from './board-state';
import { forecast, savedBy, type Looks } from './forecast';
import { says, sharesOf } from './losses';
import { turnsOf } from './Story';
import { steps } from './match-played';
import { Berths, measure, type Berth } from './scene/layout';
import { bodyOf, covers, numbersOf, spread, tall } from './scene/crowd';
import type { XY } from './scene/maths';
import type { Held } from './scene/stage';
import { calm, glide, run } from './scene/way';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
/** The water does not run here; a test says when a torpedo of it strikes. */
const flies = vi.hoisted(() => ({ tells: (() => {}) as (id: string, by: number, sofar?: number, was?: number) => void, sent: null as { to: string; blow: { n: number; was?: number } } | null }));
vi.mock('./scene/stage', () => ({ Stage: class { constructor(...has: unknown[]) { flies.tells = has[4] as typeof flies.tells; } fire() {} hit() {} above() { return null; } run(_: string, to: string, __: number, blow: { n: number }) { flies.sent = { to, blow }; } start() {} stop() {} opens() {} set() {} follow() {} settle() {} raise() {} carry() {} lands() {} darkIn() { return 0; } foresee() {} berth() { return null; } where() { return null; } no() {} tipAt() { return null; } } }));
beforeAll(async () => { await loadGame('depths'); }, 30_000);
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const dealt = steps[0].board, HAND = dealt.you.hand[0], ME = dealt.you.flagship, FOE = dealt.foe.flagship;
const move = (kind: string, source: string | null = null, more: Partial<Move> = {}): Move => ({ id: source ? `${kind}:${source}` : kind, label: `${kind} it`, kind, source, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more });
const [rise, dive] = [move('rise', 'f0', { placement: 'depth_1' }), move('dive', 'f0', { placement: 'depth_3' })], end = move('end', null, { label: 'End turn' }), let_ = move('let', null, { label: 'Let it hit' });
const $ = <E extends Element = HTMLElement>(sel: string) => document.querySelector<E>(sel);
const on = (id: string) => $(`[data-thing=${id}]`)!;

/** What lies under a point of the water: of a depth, whatever in it is as wide as that. */
function under(x: number, y: number): Element {
  const wide = (el: Element) => parseFloat((el as HTMLElement).style.width) >= x;
  for (const place of document.querySelectorAll<HTMLElement>('[data-place^=depth_]')) {
    const top = parseFloat(place.style.top);
    if (y >= top && y < top + parseFloat(place.style.height)) return [...place.children].find(wide) ?? (wide(place) ? place : $('.dp')!);
  }
  return $('.dp')!;
}

/** Opens a match on a phone that stands like this, and gives the moves the page sends. */
function open(board: DepthsBoard, moves: Move[], foreseen = board): string[] {
  vi.stubGlobal('innerWidth', 390);
  vi.stubGlobal('innerHeight', 844);
  markIntro('depths');
  const sent: string[] = [], page = {
    id: 'm1', game: 'depths', level: 'hard', decks: { you: { id: 'wolfpack', name: 'Wolfpack' }, foe: { id: 'silent', name: 'Silent Hunter' } }, last: 0,
    steps: [{ ...steps[0], board, beats: [] }], turn: 'you', ask: 'main', moves, undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/move')) sent.push(JSON.parse(init!.body as string).move);
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board: foreseen } : page));
  });
  document.elementFromPoint = under;
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  return sent;
}
const point = (type: string, el: Element | Window, x: number, y: number) => fireEvent(el, new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerType: 'touch', pointerId: 1 }));
const tap = (el: Element, x: number, y: number) => act(async () => {
  point('pointerdown', el, x, y);
  point('pointerup', window, x, y);
});
/** Pulled from there to there, and let go. */
async function pull(el: Element, from: XY, to: XY) {
  point('pointerdown', el, from.x, from.y);
  point('pointermove', window, (from.x + to.x) / 2, (from.y + to.y) / 2);
  point('pointermove', window, to.x, to.y);
  await act(async () => { point('pointerup', window, to.x, to.y); });
}
/** Something of mine, once it can be taken up. */
const ready = (id = 'f0') => waitFor(() => { const el = on(id); expect(el.dataset.can).toBe('use'); return el; });
const height = (depth: number) => parseFloat($(`[data-place=depth_${depth}]`)!.style.top) + 40;
const box = (el: Element, left: number, top: number, width: number, tall_ = width) => { el.getBoundingClientRect = () => ({ left, top, width, height: tall_, right: left + width, bottom: top + tall_ }) as DOMRect; };

const boat = (name: string, more: Partial<Card>): Card => ({ ...dealt.cards.f0, flagship: false, name, power: 1, hull: 1, left: 1, depth: 0, seen: true, ...more });
const dark = (n: number, more: Partial<Card> = {}) => ({ name: `Contact ${n}`, kind: 'dark', depth: 3, seen: false, known: false, contact: n, look: 1, paid: [1, 0], ...more }) as Card;
const shot = { damage: 1, loss: 0, hull_left: { f1: 24 }, guards: {} }, seen25: Partial<Card> = { seen: true, known: true, left: 25, hull: 25 };
/** A sea with these cards laid over it, and these shapes of theirs. */
const withCards = (cards: Record<string, Partial<Card>>, shapes: Record<string, Card> = {}): DepthsBoard => ({
  ...dealt, foe: { ...dealt.foe, boats: [...dealt.foe.boats, ...Object.keys(shapes)] }, cards: { ...dealt.cards, ...shapes, ...Object.fromEntries(Object.entries(cards).map(([id, more]) => [id, { ...dealt.cards[id], ...more }])) } as DepthsBoard['cards'],
});
const among = (more: Partial<DepthsBoard> = {}): DepthsBoard => ({
  ...dealt, ...more, you: { ...dealt.you, boats: ['f0', 'd1', 'w1', 's1'] },
  cards: { ...dealt.cards, f0: { ...dealt.cards.f0, power: 1 }, d1: boat('Drone', { fresh: true, aims: { f1: shot } }), w1: boat('Escort Frigate', { fresh: true, waits: true }), s1: boat('Wolf Cub', { loaded: false }) },
});

// --- What a finger does ------------------------------------------------------------------------------------------------------------------

// A boat pulled a depth up on a phone and let go on the right half of the screen went back without a word (22).
it.each([60, 330])('a boat let go at a depth it can go to goes there, wherever across the screen: %i', async (x) => {
  const sent = open(dealt, [rise]), mine = await ready(), y = height(1);
  await pull(mine, { x: 100, y: y + 110 }, { x, y });
  await waitFor(() => expect(sent).toEqual(['rise:f0']));
});

// A player whose Sonar was spent saw only the way up, and thought that there was no way down (24).
it('shows the way down with its price where the Sonar for it is missing, and says so to who goes there', async () => {
  const why = 'Diving costs 1 Sonar. You have 0', dry = withCards({ f0: { dive: 1 } }), sent = open({ ...dry, you: { ...dry.you, sonar: 0 } }, [rise, { ...dive, why_not: why }]);
  await tap(await ready(), 100, height(2));
  expect([1, 3].map((depth) => $(`[data-place=depth_${depth}] .dp-step [data-is=sonar]`)?.textContent)).toEqual([undefined, '1']);
  await tap($('.dp')!, 200, height(3));
  expect($('.t-note')?.textContent).toBe(why);
  expect(sent).toEqual([]);
});

// A player took the dive that a first tap shows for done, ended the turn, and had not dived (23).
it('says on a phone that what is shown is not done yet, until the second tap does it', async () => {
  const sent = open(dealt, [rise, dive]);
  await tap(await ready(), 100, height(2));
  await tap($('.dp')!, 200, height(3));
  expect($<SVGElement>('.dp-step .dp-again')?.dataset.say).toMatch(/nothing has happened yet: tap again to dive/i);
  expect(sent).toEqual([]);
  await tap($('.dp')!, 200, height(3));
  await waitFor(() => expect(sent).toEqual(['dive:f0']));
});

// The whole hull of a boat in the dark took the finger: a dive let go on its tower, and then on its numbers, was refused as a shot (24). But who pulls a loaded boat onto it
// means to fire, and she went up beside it, seen (29).
it.each([['that has fired goes to the depth of a dark hull she is let go on', false, ['dive:f0']], ['that could fire stays, and says why she cannot', true, []]])('a boat %s', async (_, loaded, does) => {
  const why = 'You cannot fire at what you do not see. Looking costs 2 Sonar', sent = open(withCards({ f0: { loaded }, f1: { depth: 3 } }), [dive, move('fire', 'f0', { id: 'no', targets: ['f1'], why_not: why })]), mine = await ready(), y = height(3);
  document.elementFromPoint = (x, y) => on('f1').querySelector('.dp-shape') ?? (on('f1').dataset.gives === undefined ? on('f1').querySelector('.dp-tags') : under(x, y)); // depths.css lets the pointer through all of it then
  await pull(mine, { x: 100, y: y - 110 }, { x: 300, y });
  await waitFor(() => expect([sent, $('.t-note')?.textContent]).toEqual([does, loaded ? why : undefined]));
});

// A boat pulled straight up to rise passed the last 8 px of a stern there, and fired: nothing had been asked, and the torpedo was gone (28).
it.each([['the end', 206, 'rise:f0'], ['the middle', 250, 'fire:f0']])('where a boat can be fired at or gone beside, %s of its hull means what it shows', async (_, x, does) => {
  const sea = withCards({ f1: { ...seen25, depth: 1 } });
  Object.assign(sea.cards, { f0: { ...sea.cards.f0, aims: { f1: shot } } });
  const sent = open(sea, [rise, move('fire', 'f0', { targets: ['f1'] })]), mine = await ready(), y = height(1);
  box(on('f1'), 200, y - 20, 100, 40);
  document.elementFromPoint = (at, down) => {
    const core = on('f1').querySelector<HTMLElement>('.dp-core'), ends = core ? parseFloat(core.style.left) : 0; // depths.css lets the pointer through the rest of it
    return Math.abs(down - y) < 20 && at >= 200 + ends && at <= 300 - ends ? core ?? on('f1') : under(at, down);
  };
  await pull(mine, { x, y: y + 110 }, { x, y });
  await waitFor(() => expect(sent).toEqual([does]));
});

// A touch in the middle of a Flagship lit the shadow 34 px from it instead, and the dive that was to follow went into open water (24).
it('a finger on a boat takes up that boat, however near a shadow lies, and two touches on a depth send it there', async () => {
  const sent = open(withCards({}, { t9: dark(9, { depth: 2 }) }), [dive, rise, move('look', null, { id: 'look:t9', targets: ['t9'] })]), mine = await ready(), y = height(2);
  box(mine, 62, y - 23, 134, 46);
  box(on('t9'), 100, y - 60, 140, 40);
  document.elementFromPoint = () => mine;
  await tap(mine, 128, y);
  expect(mine.dataset.held).toBe('tap');
  document.elementFromPoint = under;
  await tap(under(97, height(3)), 97, height(3));
  expect(sent).toEqual([]);
  document.elementFromPoint = () => mine; // shown its depth, she has slid under the finger
  await tap(mine, 97, height(3));
  await waitFor(() => expect(sent).toEqual(['dive:f0']));
});

// The large glass that had come over a shadow was touched in its middle, above the shape's own box, and went home with nothing spent (24).
it('the glass that lies large over a shape is touched wherever it is, and looks', async () => {
  const sent = open(withCards({}, { t9: dark(9) }), [move('look', null, { id: 'look:t9', targets: ['t9'] })]);
  await waitFor(() => expect(on('t9').dataset.dark).toBeDefined());
  box(on('t9'), 180, 500, 40);
  await tap(on('t9'), 200, 520);
  box($('.dp-lens')!, 140, 420, 120);
  expect(sent).toEqual([]);
  await tap($('.dp')!, 200, 480);
  await waitFor(() => expect(sent).toEqual(['look:t9']));
});

// A shape pressed while the last blow was still being shown had its turn afterwards, by the frame: it was pointed out without the glass, the next press only laid the
// glass there, and the look took a third one (the film of 29 December 2026).
it('a shape pressed before the last move has come back has the glass over it then, and the next press looks', async () => {
  const sea = withCards({}, { t9: dark(9) }), look = move('look', null, { id: 'look:t9', targets: ['t9'] }), sent = open(sea, [rise, look]), page = window.fetch;
  let comes = () => {};
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const now = await page(url, init);
    if (!url.endsWith('/move') || sent.length > 1) return now;
    await new Promise<void>((done) => { comes = done; });
    return new Response(JSON.stringify({ ...await now.json(), last: 1, steps: [{ ...steps[0], n: 1, by: 'you', kind: 'rise', source: 'f0', placement: 'depth_1', board: sea, beats: [] }], moves: [look] }));
  });
  await pull(await ready(), { x: 100, y: height(2) }, { x: 100, y: height(1) });
  expect(sent).toEqual(['rise:f0']);
  box(on('t9'), 180, 500, 40);
  await tap(on('t9'), 200, 520);
  await act(async () => { comes(); });
  await waitFor(() => expect($('.dp-lens')!.dataset.armed).toBeDefined());
  expect(sent).toEqual(['rise:f0']);
  await tap(on('t9'), 200, 520);
  await waitFor(() => expect(sent).toEqual(['rise:f0', 'look:t9']));
});

/** A Sea Scout taken up out of the hand, and so many shapes at Deep that she may find. */
async function scout(shapes: string[], more: Move[] = []) {
  const sea = withCards({ [HAND]: { name: 'Sea Scout', kind: 'boat', art: 'sea_wolf_scout', price: [1, 0], top: 0, floor: 3 } }, Object.fromEntries(shapes.map((id, i) => [id, dark(8 + i, { look: 3 })])));
  const sent = open(sea, [...[0, 3].flatMap((depth) => shapes.map((t) => move('launch', HAND, { placement: `depth_${depth}`, id: `launch:${depth}:${t}`, targets: [t] }))), ...more]), card = await ready(HAND);
  shapes.forEach((id, i) => box(on(id), 180 + 90 * i, height(3) - 20, 60, 40));
  await tap(card, 100, 700);
  return { sent, eyes: () => shapes.map((id) => !!on(id).querySelector('.dp-eye[data-open]')), touch: (x: number, depth: number) => tap($('.dp')!, x, height(depth)) };
}
// Let go at the Surface she asked for her target without a sign, and the shapes wore the price of a look (23); with their Flagship touched she asked "Find
// which?", though that was the only one there was to find (24).
it('a Sea Scout opens an eye on what she may find, and finds the one that was touched, or the only one there is', async () => {
  let at = await scout(['t8', 't9']);
  await at.touch(100, 0);
  await at.touch(100, 0);
  expect([at.eyes(), !!on('t9').querySelector('.dp-look'), at.sent]).toEqual([[true, true], false, []]);
  cleanup();
  at = await scout(['t8', 't9']);
  await at.touch(300, 3); // on the second of them
  expect([at.eyes(), at.sent]).toEqual([[false, true], []]);
  await at.touch(300, 3);
  await waitFor(() => expect(at.sent).toEqual(['launch:3:t9']));
  cleanup();
  at = await scout(['t8']);
  await at.touch(100, 0);
  expect([at.eyes(), at.sent]).toEqual([[true], []]);
  await at.touch(100, 0);
  await waitFor(() => expect(at.sent).toEqual(['launch:0:t8']));
});

// "Put back" stood where one asks what to do next, while a launched Sea Scout waited for the boat she is to find (24).
it('asks for the target of what lies in the water already, where the button stands, and Undo takes it up again', async () => {
  const at = await scout(['t8', 't9'], [end]), big = () => $('.t-controls .t-end')!.textContent;
  expect(big()).toBe('Put back');
  await at.touch(100, 0);
  await at.touch(100, 0);
  expect(big()).toBe('Find which?');
  await act(async () => { fireEvent.click($('.t-controls .t-undo')!); });
  expect([big(), at.sent]).toEqual(['End turn', []]);
});

// A silent shot took three touches: the pull, "Stay dark", and "Tap again" (24).
it('of a boat that can stay dark, the touch on "Stay dark" or on "Be seen" is the shot', async () => {
  const sea = among(), both = [0, 1].map((still) => move('fire', 'f0', { id: `fire:f0:f1${still ? ':dark' : ''}`, targets: ['f1'], modes: [still] as never[], chance: true }));
  Object.assign(sea.cards, { f0: { ...sea.cards.f0, aims: { f1: shot } }, f1: { ...sea.cards.f1, ...seen25 } });
  for (const [word, id] of [['Stay dark', 'fire:f0:f1:dark'], ['Be seen', 'fire:f0:f1']]) {
    const sent = open(sea, [...both, end]);
    await tap(await ready(), 100, height(2));
    document.elementFromPoint = () => on('f1');
    await tap(on('f1'), 300, height(2));
    if (!screen.queryByText(word)) await tap(on('f1'), 300, height(2));
    const disc = (await screen.findByText(word)).closest('button')!;
    point('pointerdown', disc, 100, 500);
    fireEvent.click(disc, { detail: 1, clientX: 100, clientY: 500 });
    await waitFor(() => expect(sent).toEqual([id]));
    cleanup();
  }
});

// The torpedo that hung in the water lay over a boat, and the boat could not be touched (22).
it('leaves a boat under a hanging torpedo to be touched, until a boat is held that can be pulled into its way', () => {
  const css = process.getBuiltinModule('fs').readFileSync('src/table/games/depths/depths.css', 'utf8');
  const catches = (holding: object) => {
    cleanup();
    render(<><style>{css}</style><div className="t-play" {...holding}><div className="dp"><div className="t-place dp-shot" /></div></div></>);
    return getComputedStyle($('.dp-shot')!).pointerEvents === 'auto';
  };
  expect([catches({}), catches({ 'data-holding': '' })]).toEqual([false, true]);
});

// --- When they fire ----------------------------------------------------------------------------------------------------------------------

const theirs = (guards: Record<string, unknown>, seen = true) => among({ active: 'foe', shot: { from: 'f1', to: 'f0', power: 4, damage: 3, hull_left: { f0: 22 }, seen, look: 2, guards } as never });
const guard = (id: string) => move('guard', id, { targets: ['f1'] }), shield = (id: string) => on(id).querySelector<SVGElement>('.dp-guard');

// A boat wore the shield of one that can step in when nobody could, because the shot came from the dark, and nothing said what the shield is (23).
it('a shield says what comes of it when that boat steps in, and another shield that they must first find who fired', async () => {
  const guards = { d1: { takes: 4, back: 0, hull_left: { d1: 0 } }, w1: { takes: 3, back: 2, hull_left: { w1: 1 } }, f0: { takes: 3, back: 1, hull_left: { f0: 22 } } };
  open(theirs(guards), [guard('d1'), let_]);
  await ready('d1');
  expect(['d1', 'w1', 'f0', 's1'].map((id) => shield(id)?.dataset.say)).toEqual([
    'It can step in: it sinks, and fires nothing back.', 'It can step in: it takes 3, and fires back with 2.', 'It can guard itself: it takes 3, and fires back with 1.', undefined]);
  expect($('.t-strip-said')?.textContent).not.toMatch(/your turn/i); // it is theirs, though I am asked (23)
  cleanup();
  open(theirs(guards, false), [move('look', null, { targets: ['f1'] }), let_]);
  await screen.findByLabelText('Drone');
  expect(shield('w1')?.dataset).toMatchObject({ who: 'later', say: 'It can step in once you have found who fired.' });
});

// Their first shot at my Flagship was a question with one good answer, and took two presses (24).
it('a boat that is hit in any case and can only fire back does so at one press, and what it would do to theirs is shown before', async () => {
  const guards = { f0: { takes: 3, back: 1, hull_left: { f0: 22, f1: 24 } } }, both = { ...guards, w1: { takes: 3, back: 2, hull_left: { w1: 1 } } };
  const clock = performance.now.bind(performance), asked = () => vi.spyOn(performance, 'now').mockImplementation(() => clock() + 1000); // the question has been seen
  const at = (of: object) => { const board = theirs(of as never); Object.assign(board.cards, { f1: { ...board.cards.f1, ...seen25 } }); return board; };
  let sent = open(at(guards), [guard('f0'), let_]);
  const mine = await ready();
  expect([shield('f0')?.dataset.who, on('f1').querySelector('.dp-maybe')?.textContent]).toEqual(['back', '24']);
  asked();
  await tap(mine, 100, 300);
  await waitFor(() => expect(sent).toEqual(['guard:f0']));
  cleanup();
  vi.restoreAllMocks();
  sent = open(at(both), [guard('f0'), let_, guard('w1')]); // another could step in: which of them is asked as ever
  const again = await ready();
  asked();
  await tap(again, 100, 300);
  expect(sent).toEqual([]);
});

// A new player lost with a boat beside the Flagship that had fired and so could not guard: nothing had said so; and one shield on both sides read as one
// thing (24).
it('while I aim only theirs wear a shield; my boats that can guard wear one as End turn is touched', async () => {
  const sea = among(), aim = { ...shot, guards: { f1: { takes: 1, back: 2, hull_left: { f0: 20 } } } }, fire = move('fire', 'f0', { targets: ['f1'] });
  Object.assign(sea.cards, { f0: { ...sea.cards.f0, steps_in: true, aims: { f1: aim } }, d1: { ...sea.cards.d1, steps_in: false }, w1: { ...sea.cards.w1, steps_in: true }, s1: { ...sea.cards.s1, steps_in: false }, f1: { ...sea.cards.f1, ...seen25 } });
  const worn = () => ['f0', 'w1', 'd1', 's1', 'f1'].filter((id) => shield(id) && shield(id)!.dataset.goes === undefined);
  const aims = async () => { await tap(await ready(), 100, height(2)); document.elementFromPoint = () => on('f1'); await tap(on('f1'), 300, height(2)); };
  open(sea, [fire, end]);
  await ready();
  expect(worn()).toEqual([]);
  const ends = await screen.findByText('End turn');
  await act(async () => { point('pointerdown', ends, 340, 800); });
  expect(worn()).toEqual(['f0', 'w1']);
  await act(async () => { point('pointercancel', ends, 340, 800); });
  await aims();
  expect(worn()).toEqual(['f1']);
});

// --- What the numbers and the signs say --------------------------------------------------------------------------------------------------

// A player with an enemy in sight ended a turn with three Drones unfired, and lost by one hull: a boat that may fire at once looked like one that must wait (23).
it('tells a boat that can fire now from one that must wait and from one that has fired', async () => {
  open(among(), [end]);
  await screen.findByLabelText('Drone');
  expect(new Set(['d1', 'w1', 's1', 'f0'].map((id) => on(id).querySelector('[data-is=power]')!.outerHTML)).size).toBe(4);
});

// Beside a hull of 25 the 23 went away while the other side thought about stepping in, and the hull fell a second later; a boat that another had saved wore
// it again as soon as the guard was hit (23).
it('what a torpedo of yours will do stands beside the hull until it hits, and goes when another boat takes it', () => {
  const board = { ...dealt, shot: { from: ME, to: FOE, power: 2, damage: 2, hull_left: { [FOE]: 23 }, seen: true, look: 1, guards: {} } } as DepthsBoard;
  const held = { move: { kind: 'fire' }, from: dealt, board: { ...dealt, shot: null }, change: () => null, fate: () => null } as unknown as Looks['preview'];
  const left = (now: Partial<DepthsBeat> | null) => forecast({ board, aim: null, preview: held, table: { coming: null, step: null, steps: [] } }, null, now as DepthsBeat | null).get(FOE);
  expect([left(null), left({ kind: 'guard', from: FOE })]).toEqual([23, 23]);
  for (const saved of [{ kind: 'guard', from: 'f9' }, { kind: 'hurt', to: 'f9' }, { kind: 'sunk', to: 'f9' }] as const) expect(left(saved)).toBeUndefined();
});

// A silent shot at a Flagship said "12 to 12" and did 1: another boat had just taken the shot before it, and she counted as saved for the next one too (24).
it('the number over the target is what the torpedo does if nobody steps in, whatever has come before', () => {
  let shots = 0;
  for (const { board } of steps) for (const from of board.you.boats) for (const [to, { damage }] of Object.entries(board.cards[from].aims ?? {})) {
    const hull_left = { [to]: Math.max(0, board.cards[to].left! - damage) }, held = { id: from, card: { ...board.cards[from], aims: { [to]: { ...shot, damage, hull_left } } }, target: to, sent: false } as unknown as Held;
    const hung = { ...board, shot: { from, to, power: 1, damage: 1, hull_left: {}, seen: true, look: 0, guards: {} } } as DepthsBoard, by = board.foe.boats.find((id) => id !== to) ?? 'f9';
    for (const kind of ['fire', 'let', 'guard', 'look']) {
      const all = [{ n: 0, board: hung, beats: [] }, { n: 1, kind, board, beats: kind === 'guard' ? [{ kind: 'guard', source: by, target: from }] : [] }] as unknown as Looks['table']['steps'];
      const looks: Looks = { board, aim: `thing:${to}`, preview: null, table: { coming: null, step: all[1], steps: all } };
      expect([Object.fromEntries(forecast(looks, held, null)), savedBy(looks, held)]).toEqual([hull_left, null]);
      shots++;
    }
  }
  expect(shots).toBeGreaterThan(50);
});

// Five numbers and a cross stood under the thumb that aimed, and what stood free above said only what the distance took (23).
it('says over the finger what a shot comes to and what it may cost, and leaves the boat under it bare', async () => {
  const aim = { damage: 2, loss: 1, hull_left: { f1: 23 }, guards: { f1: { takes: 2, back: 3, hull_left: { f0: 22 } } } }, sent = open(withCards({ f0: { aims: { f1: aim } }, f1: seen25 }), [move('fire', 'f0', { targets: ['f1'] })]);
  await tap(await ready(), 100, height(2));
  document.elementFromPoint = () => on('f1');
  await tap(on('f1'), 300, height(2));
  expect($('.dp-comes')?.getAttribute('aria-label')).toMatch(/hull 25, would be 23\. .* may lose 3/);
  expect([on('f1').dataset.told !== undefined, sent]).toEqual([true, []]);
});

// A Coastal Raider held over the Surface showed the 2 of its card, and lay there with 4 (23).
it('a boat held over a depth has the power and the hull it will have there', async () => {
  const there = [{ power: 4, left: 3, loaded: true, seen: true }, { power: 2, left: 1, loaded: true, seen: true }, null, null, null];
  open(withCards({ [HAND]: { name: 'Coastal Raider', kind: 'boat', art: 'coastal_raider', price: [2, 0], power: 2, hull: 3, top: 0, floor: 1, there } as Partial<Card> }), [0, 1].map((depth) => move('launch', HAND, { placement: `depth_${depth}`, id: `launch:${depth}` })));
  await tap(await ready(HAND), 100, 700);
  for (const depth of [0, 1]) {
    await tap($('.dp')!, 200, height(depth));
    expect([...document.querySelectorAll('.dp-ghost .dp-plate')].map((e) => e.textContent)).toEqual([there[depth]!.left, there[depth]!.power].map(String));
  }
});

// At the sun, the glass and the torpedoes a finger had only their names, and the pennants and the numbers of the other side said nothing (23); a shape paid
// for with Sonar wore two equal discs (24); how much of a Doctrine comes next stood nowhere (24).
it('every sign beside the boats says what it means, with its number', async () => {
  const sea = among(), doctrine = { ...dealt.cards[HAND], name: 'Black Sea Doctrine', kind: 'standing', next: { hits: 2 } } as Card, { you, foe } = dealt;
  Object.assign(sea.cards, { o1: doctrine, x1: dark(1, { depth: 2, paid: [0, 1] }) });
  open({ ...sea, you: { ...sea.you, standing: ['o1'], wreck: ['s1'], boats: ['f0', 'd1', 'w1'] }, foe: { ...sea.foe, boats: [...sea.foe.boats, 'x1'] } }, [end]);
  await screen.findByLabelText('Drone');
  const says = (at: string) => { const e = $(at)!; return `${e.getAttribute('aria-label')} | ${e.dataset.say}`; };
  expect(says('.dp-sun')).toMatch(/^The light: Surface \| .+/);
  expect(says('.dp-dial')).toMatch(new RegExp(`^${you.sonar} Sonar \\| .*${you.sonar_a_turn} more each turn`));
  expect(says('.dp-rack')).toMatch(new RegExp(`^${you.torpedoes} Torpedoes \\| .*${you.torpedoes_a_turn} more each turn`));
  expect(says('[data-place=depth_2] .dp-mark')).toMatch(/^Mid \| .+/);
  expect([...document.querySelectorAll('.dp-foe > [role=img]')].map((e) => e.getAttribute('aria-label'))).toEqual([`Cards in their hand: ${foe.hand_size}`, `Their Sonar: ${foe.sonar}`, `Their Torpedoes: ${foe.torpedoes}`]);
  expect(on('o1').querySelector<HTMLElement>('.dp-hits')?.dataset.say).toMatch(/^At the end of your turn: 2 damage to their Flagship/);
  expect([on('x1').querySelectorAll('[data-is=sonar]').length, on('x1').querySelector('.dp-paid')?.getAttribute('aria-label')]).toEqual([1, 'Paid: 1 Sonar']);
  const wrecks = await screen.findByRole('img', { name: 'Your wrecks: 1' });
  document.elementFromPoint = () => wrecks;
  box(wrecks, 0, 0, 20);
  expect(toldAt(document.body, 0, 0, true, () => true)).toEqual({ sign: wrecks }); // whatever lies on top
  fireEvent.click(wrecks);
  expect(await screen.findByRole('dialog')).toBeInTheDocument();
});

// The lesson asked for a look while a torpedo was on its way (22).
it('tells somebody who is fired at what to do, at whatever step the first lesson stands', () => {
  const told = (...moves: Move[]) => follow(game.lesson!, [steps[0] as unknown as Step], moves).say;
  expect(told(guard(ME), let_)).toContain(`let ${dealt.cards[ME].name} take the hit`);
  expect(told(let_)).toMatch(/let it hit/);
});

// --- What is told of a match -------------------------------------------------------------------------------------------------------------

/** Water in which boats swim, and the numbers that go along with them. */
const water = (boats: Record<string, XY>) => ({ boats, above: (id: string) => boats[id] ?? null, follow: () => {} });
const up = () => [...document.querySelectorAll('.dp-took')].map((e) => e.textContent!.replace('−', '-'));

it('tells on the last page what each turn took from either Flagship, and all of them together what is gone', () => {
  const turns = turnsOf(steps), last = steps[steps.length - 1].board;
  for (const side of ['you', 'foe'] as const) {
    expect(turns[turns.length - 1].left[side]).toBe(last[side].hull);
    expect(turns.reduce((n, t) => n + t.took[side], 0)).toBeGreaterThanOrEqual(steps[0].board[side].hull - last[side].hull);
  }
  const at = (n: number, round: number, active: 'you' | 'foe', you: number, foe: number) => ({ ...steps[0], n, undoes: null, board: { ...dealt, round, active, you: { ...dealt.you, hull: you }, foe: { ...dealt.foe, hull: foe } } }) as Step<DepthsBoard>;
  const own = turnsOf([at(0, 1, 'you', 25, 25), at(1, 1, 'you', 25, 22), at(2, 1, 'you', 24, 17), at(3, 1, 'foe', 24, 15), at(4, 1, 'foe', 20, 15), at(5, 2, 'you', 20, 15)]); // the end of my turn took 2 more
  expect(own.map((t) => [t.round, t.active, t.took.you, t.took.foe])).toEqual([[1, 'you', 1, 10], [1, 'foe', 4, 0]]);
  expect(own[0].at.foe).toBe(2);
});

// "-4" lay on the hull it was taken from and read "-421", and stood there at the first of four hits (23); a dive done twice read "-6" and then "-3" once more,
// and a machine that stood still for a moment counted a volley of six as -1, -2, -3 and once more -1, -2, -3 (24).
it('counts up what falls together, writes a blow that falls by itself alone, and ends on all that a volley took', () => {
  const sea = water({ b1: { x: 400, y: 200 }, f1: { x: 700, y: 300 }, v1: { x: 200, y: 300 } }), at = vi.spyOn(performance, 'now').mockReturnValue(1000);
  for (const n of [1, 2, 3]) { says(document.body, sea, 'b1', -1); expect(up()).toEqual([`-${n}`]); }
  document.querySelector('.dp-took')!.dispatchEvent(new Event('animationend'));
  for (const ms of [1000, 1420]) { at.mockReturnValue(ms); says(document.body, sea, 'f1', -3); expect(up()).toEqual(['-3']); }
  document.querySelector('.dp-took')!.dispatchEvent(new Event('animationend'));
  sharesOf({ n: 6, sinks: false }, 6).forEach(({ n, sofar }, i) => { at.mockReturnValue(3000 + 400 * i); says(document.body, sea, 'v1', -n, sofar); });
  expect(up()).toEqual(['-6']);
  document.querySelectorAll('.dp-took').forEach((e) => e.remove());
});

// On a busy machine the match's number was there before the torpedo, and the blow was taken off that once more: 22, 18, and then 14 for a whole turn (29).
it.each([['the torpedo', 1], ['the number of the match', 1], ['the torpedo', 3], ['the number of the match', 3]])('takes a hit off a hull once when %s is there first (%i torpedoes)', async (first, torpedoes) => {
  const is = dealt.cards[ME].left as number, hull = () => Number(on(ME).querySelector('.dp-hull > .dp-plate b')!.textContent), n = 4, seen: number[] = [];
  const hurt = { ...dealt, you: { ...dealt.you, hull: is - n }, cards: { ...dealt.cards, [ME]: { ...dealt.cards[ME], damage: n, left: is - n } } }, page = (open(dealt, [end]), window.fetch);
  flies.sent = null;
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const now = await page(url, init);
    return url.endsWith('/move') ? new Response(JSON.stringify({ ...await now.json(), last: 1, steps: [{ ...steps[0], n: 1, by: 'foe', kind: 'fire', source: FOE, targets: [ME], board: hurt, beats: [...['fire', 'run'].map((kind) => ({ kind, source: FOE, target: ME })), { kind: 'hurt', target: ME, n }] }] })) : now;
  });
  await waitFor(() => expect(hull()).toBe(is));
  const strikes = () => act(async () => { for (const { n: by, sofar, was } of torpedoes > 1 ? sharesOf(flies.sent!.blow as never, torpedoes) : [{ sofar: undefined, ...flies.sent!.blow }]) { flies.tells(ME, -by, sofar, was); await null; seen.push(hull()); } });
  fireEvent.click(await screen.findByRole('button', { name: /End turn/ }));
  await waitFor(() => expect(flies.sent?.to).toBe(ME), { timeout: 6000 });
  expect(hull()).toBe(is);
  if (first === 'the torpedo') await strikes();
  await waitFor(() => expect(hull()).toBe(is - n), { timeout: 6000 });
  await act(() => new Promise((then) => setTimeout(then, 700)));
  if (first !== 'the torpedo') await strikes();
  expect(hull()).toBe(is - n); // and so it stays
  for (const at of seen) expect(at).toBeGreaterThanOrEqual(is - n);
  expect(seen).toEqual([...seen].sort((a, b) => b - a)); // it never rises under a blow
}, 20_000);

const oneStep = (more: object, board: DepthsBoard = dealt) => ({ n: 1, by: 'you', label: '', source: null, targets: [], placement: null, undoes: null, beats: [], board, ...more }) as unknown as Step<DepthsBoard>;
const toldTo = (all: Step<DepthsBoard>[], n: number) => tellingOf(all as unknown as Step[], n, game, { others: (step) => step?.by === 'foe', waited: 0, still: 0 });

// Emergency Blow held over a Triton that had fired showed nothing on her, and a shield on the Flagship instead (28).
it('shows on the boat an order is held over that it would be loaded, and a shield on no other', async () => {
  const s1 = boat('Triton', { power: 6, loaded: false }), before = { ...dealt, you: { ...dealt.you, hand: ['h1'], boats: [ME, 's1'] }, cards: { ...dealt.cards, [ME]: { ...dealt.cards[ME], steps_in: true }, h1: { name: 'Emergency Blow', kind: 'order', price: [1, 0] }, s1 } } as unknown as DepthsBoard;
  open(before, [move('play', 'h1', { targets: ['s1'] }), end], { ...before, cards: { ...before.cards, s1: { ...s1, loaded: true, steps_in: true, aims: { [FOE]: shot } } } } as unknown as DepthsBoard);
  const shields = () => ['s1', ME].map((id) => on(id).querySelectorAll('.dp-guard').length);
  await tap(await ready('h1'), 200, 800);
  expect(shields()).toEqual([0, 0]); // the Flagship cannot be chosen: a shield on her asked whether she could be sunk by a card (29)
  document.elementFromPoint = () => on('s1');
  await tap(on('s1'), 200, 120);
  await waitFor(() => expect(on('s1').querySelector('.dp-power')?.getAttribute('aria-label')).toBe('Power 6, would be loaded'));
  expect(shields()).toEqual([1, 0]);
});

// "You Your Ace guards: it takes 5 damage (3 → 0, sinks) and fires back for 4 damage (3 → 0, sinks)", and nothing said why nobody had been asked; and
// "You fire Echo Repeater 4", which was read as its hull, for no boat bears that number (28).
it('says in a sentence what your boat did without asking you, and calls a boat as it is called on the water', () => {
  const before = { ...dealt, shot: { from: 'x', to: ME }, cards: { ...dealt.cards, x: boat('Snorkel Boat', {}) } } as unknown as DepthsBoard, page = { watch: false, guest: null, decks: { you: { name: 'Wolfpack' }, foe: { name: 'Silent Hunter' } } };
  const line = (more: object) => { const { container } = render(<>{teller(game, page as never)(oneStep(more) as never, before as never)}</>), said = container.textContent; cleanup(); return said; };
  const guards = 'Ace guards: it takes 5 damage (3 → 0, sinks) and fires back for 4 damage (3 → 0, sinks)';
  expect(line({ kind: 'alone', label: `Your ${guards}` })).toBe('Nothing saves your Ace: it fires back for 4, which sinks Snorkel Boat');
  expect(line({ kind: 'alone', by: 'foe', label: `Their ${guards}` })).toBe(line({ kind: 'guard', by: 'foe', label: `Their ${guards}` })); // whether they could choose is theirs to know
  // "fires back for 0, which sinks it" stood there about a Crash Boat, which sinks because it has fired (29).
  expect(line({ kind: 'guard', by: 'foe', label: 'Their Bathyscaphe guards: it takes 4 damage (4 → 0, sinks) and fires back for 0 damage (1 → 0, sinks)' })).toBe('Silent Hunter guards with Bathyscaphe: it takes 4 and sinks');
  expect(line({ kind: 'fire', label: 'Your Echo Repeater 4 fires at contact 3: 2 damage (4 → 2)' })).toBe('You fire Echo Repeater at a dark boat');
  expect(line({ kind: 'fire', label: 'Your Echo Repeater fires at their Triton 12: 2 damage (4 → 2)' })).toBe('You fire Echo Repeater at their Triton');
  expect(line({ kind: 'launch', label: 'Launch Wolf Cub (copy 2) at Deep' })).toBe('You launch Wolf Cub at Deep');
});

// A Light Carrier let go in the middle of the sea went back into the hand without a word, and every card of the first turn is let go there (29).
it('says where a boat can lie that is let go where it cannot', () => {
  const says = (card: object) => game.elsewhere!(new Map([['place:depth_0', [move('launch', 'h1', { placement: 'depth_0' })]]]) as never, { ...dealt, cards: { ...dealt.cards, h1: card } } as never);
  expect(says(boat('Light Carrier', { top: 0, floor: 0 }))).toBe('Light Carrier lies only at the Surface');
  expect(says(boat('Coastal Raider', { top: 0, floor: 1 }))).toBe('Coastal Raider can lie from the Surface to Periscope');
});

// A mine that went off struck twice, "-5" and once more "-5", and hung on her chain unhurt meanwhile (23).
it('lets a mine strike once, and go to the boat she takes', () => {
  const before = { ...dealt, foe: { ...dealt.foe, boats: [FOE, 'm1'] }, cards: { ...dealt.cards, m1: dark(1, { depth: 1 }) } } as DepthsBoard;
  const step = oneStep({ by: 'foe', kind: 'end', beats: [{ kind: 'mine', target: 'm1', by: ME }, { kind: 'strike', card: 'Magnetic Mine', sources: ['m1'], targets: [ME] }, { kind: 'hurt', target: ME, n: 5 }, { kind: 'sunk', target: 'm1', card: 'Magnetic Mine' }] });
  const told = step.beats.map((raw) => beat(raw as never, before, step)!);
  expect(told[3]).toBeNull(); // she is gone with her strike, and goes down no second time
  expect((told[0].set as { m1: Card }).m1.art).toMatch(/^card\/.+\/sonar_buoy\.png$/); // it was asked for by its bare name, and was not there (29)
  expect([told[0].shows, told[0].tells, told[2].tells]).toEqual(['m1', 'Magnetic Mine goes off', 'Magnetic Mine goes off']); // 5 of 25 were gone at the end of a turn, and nothing said by what (29)
  expect(told.slice(0, 3).filter((b) => b.blows?.[ME]).map((b) => [b.kind, b.blows![ME].n])).toEqual([['strike', 5]]);
  expect(told[1].set).toEqual({ 'foe.boats': [FOE] });
});

// A Drone slipped out of its carrier, the card was drawn and the torpedoes came in, and then a sign said that it was my turn (29).
it('calls your turn after what they end with, and before what it brings you', () => {
  const step = oneStep({ by: 'foe', kind: 'end', beats: [{ kind: 'strike', card: 'Black Sea Doctrine', sources: [FOE], targets: [ME] }, { kind: 'hurt', target: ME, n: 1 }, { kind: 'draw', who: 'you' }, { kind: 'enter', target: 's1' }] }, { ...dealt, you: { ...dealt.you, boats: [ME, 's1'] }, cards: { ...dealt.cards, s1: boat('Drone', { depth: 0 }) } } as unknown as DepthsBoard);
  const kinds = (of: Step<DepthsBoard>) => of.beats.map((raw) => beat(raw as never, dealt, of)).map((b) => b && (b.calls ? 'calls' : b.kind));
  expect(kinds(step)).toEqual(['strike', 'hurt', 'calls', 'enter']);
  expect(kinds(oneStep({ by: 'foe', kind: 'end', beats: [{ kind: 'draw', who: 'you' }] }))).toEqual([null]); // the frame calls it by itself then
});

// A finger on the middle of a lit arrow put the boat back in 4 of 10 touches: her own rocking hull or her numbers lay over it (29).
it('lays a lit arrow over every boat, and leaves it where it is while the boat is held', async () => {
  open(dealt, [rise, dive]);
  await tap(await ready(), 100, height(2));
  const arrow = await waitFor(() => { const el = $('[data-place=depth_1] .dp-step')!; expect(el).toBeTruthy(); return el; });
  for (const boat of document.querySelectorAll<HTMLElement>('.dp-boat')) expect(Number(arrow.style.zIndex)).toBeGreaterThan(Number(boat.style.zIndex));
  arrow.style.translate = '40px 0px'; // where it was laid
  await act(async () => { window.dispatchEvent(new Event('resize')); fireEvent.pointerMove(window, { clientX: 120, clientY: 300, pointerType: 'touch' }); });
  expect(arrow.style.translate).toBe('40px 0px');
});

// The first hand lies large to be read, and with nothing to choose in it a press in every match was one too many (the coordinator, 29 December 2026).
it('holds a first hand with a new card in it until something is pressed, and lets one that is known go down by itself', async () => {
  Object.assign(document.body, { animate: () => ({}) }); // a page that can move: without it there is no such hand
  localStorage.removeItem('hyperdraft:depths:hands');
  const hand = () => screen.queryByRole('dialog', { name: 'Your first hand' }), later = (ms: number) => act(() => new Promise((then) => setTimeout(then, ms)));
  try {
    open(dealt, [end]);
    await waitFor(() => expect(hand()).toBeTruthy());
    await later(2700);
    expect(hand()).toBeTruthy(); // nobody has read these yet
    fireEvent.click(screen.getByRole('button', { name: 'Begin' }));
    await waitFor(() => expect(hand()).toBeNull());
    cleanup();
    open(dealt, [end]);
    await waitFor(() => expect(hand()).toBeTruthy());
    await later(900);
    expect(hand()).toBeTruthy();
    await waitFor(() => expect(hand()).toBeNull(), { timeout: 2200 });
    cleanup();
    open(dealt, [end]);
    await waitFor(() => expect(hand()).toBeTruthy());
    fireEvent.click(hand()!); // and a press sends it down at once
    await waitFor(() => expect(hand()).toBeNull(), { timeout: 700 });
  } finally { Reflect.deleteProperty(document.body, 'animate'); }
}, 15_000);

// "End turn" came up under the finger that had pressed "Begin": the second of two quick presses gave the first turn away, eight times of eight, and there was no Undo (29).
it('takes no press on "End turn" for 0.8 s after the first hand has been put away, and then takes it', async () => {
  Object.assign(document.body, { animate: () => ({}) });
  localStorage.removeItem('hyperdraft:depths:hands');
  const later = (ms: number) => act(() => new Promise((then) => setTimeout(then, ms))), ends = () => screen.getByRole('button', { name: /End turn/ });
  try {
    const sent = open(dealt, [end]);
    fireEvent.click(await screen.findByRole('button', { name: 'Begin' }), { detail: 1 });
    await waitFor(() => expect($('.dp-first')).toBeNull());
    await waitFor(() => expect(ends()).toBeTruthy());
    for (const detail of [1, 0, 1]) { // a finger, a key, and a finger once more
      fireEvent.click(ends(), { detail });
      await later(200);
    }
    expect(sent).toEqual([]);
    await later(1000);
    fireEvent.click(ends(), { detail: 1 });
    await waitFor(() => expect(sent).toEqual(['end']));
  } finally { Reflect.deleteProperty(document.body, 'animate'); }
}, 15_000);

// Your own card flew past the boat it was for and hung in their corner, while the boat had long been loaded (23).
it('brings your own card to the boat it is for before anything comes of it', () => {
  const order = { name: 'Quick Reload', kind: 'order', price: [2, 1] }, s1 = boat('Wolf Cub', { loaded: false }), before = { ...dealt, you: { ...dealt.you, hand: ['h1'], boats: [ME, 's1'] }, cards: { ...dealt.cards, h1: order, s1 } } as unknown as DepthsBoard;
  const after = { ...before, you: { ...before.you, hand: [], wreck: ['h1'] }, cards: { ...before.cards, s1: { ...s1, loaded: true } } } as DepthsBoard;
  const told = toldTo([{ ...steps[0], board: before }, oneStep({ kind: 'play', source: 'h1', targets: ['s1'], beats: [{ kind: 'play', source: 'h1', card: 'Quick Reload' }, { kind: 'load', target: 's1' }] }, after)], 1).inside as unknown as { beat: DepthsBeat; board: DepthsBoard }[];
  expect(told[0].beat).toMatchObject({ kind: 'goes', to: 's1' });
  expect(told.map((one) => one.board.cards.s1.loaded)).toEqual([false, true]);
});

// Three Drones took four and a half seconds, before every first click against Carrier (24).
it('lets one Drone follow on the other, and counts the hull down one by one', () => {
  const ids = ['d1', 'd2', 'd3'], after = (n: number) => ({ ...dealt, foe: { ...dealt.foe, shots: n, boats: [FOE, ...ids] }, cards: { ...dealt.cards, [ME]: { ...dealt.cards[ME], damage: n, left: 25 - n }, ...Object.fromEntries(ids.map((id, i) => [id, boat('Drone', { keys: ['Quick', 'Homing', 'Aircraft'], loaded: i >= n, known: true })])) } }) as DepthsBoard;
  const all = [{ ...steps[0], board: after(0) }, ...ids.map((source, i) => oneStep({ n: i + 1, by: 'foe', kind: 'fire', source, targets: [ME], beats: [...['fire', 'run'].map((kind) => ({ kind, source, target: ME })), { kind: 'hurt', target: ME, n: 1 }] }, after(i + 1)))];
  const told = [1, 2, 3].map((n) => toldTo(all, n));
  expect(told.reduce((sum, t) => sum + (t.before + t.stands + t.beats.reduce((a, b) => a + b, 0)) * 1.3, 0)).toBeLessThan(3.5);
  expect(told.map((t) => (t.inside[t.inside.length - 1].board as unknown as DepthsBoard).cards[ME].left)).toEqual([24, 23, 22]);
});

// Three of their four shapes stayed black at the end, and nobody ever learnt what they had been (24); one that fired out of the dark was still a shape while
// its torpedo ran (23).
it('shows a shape for what it is as it fires, and every one as the Flagship goes down', () => {
  const before = { ...dealt, foe: { ...dealt.foe, boats: [FOE, 'x'] }, cards: { ...dealt.cards, x: dark(1), [FOE]: { ...dealt.cards[FOE], left: 1, damage: 24 } } } as DepthsBoard;
  const after = { ...before, light: 4, foe: { ...before.foe, boats: ['x'] }, cards: { ...before.cards, x: boat('Triton', { depth: 3, known: true }) } } as DepthsBoard;
  const told = played(oneStep({ kind: 'fire', beats: [{ kind: 'hurt', target: FOE, n: 1 }, { kind: 'sunk', target: FOE }] }, after), before, beat as never).map((one) => (one.board as unknown as DepthsBoard).cards.x.name);
  expect(told).toEqual(['Contact 1', 'Triton']);
  const fires = { kind: 'fire', source: 'x', target: ME }, out = { ...after, cards: { ...after.cards, x: { ...after.cards.x, seen: true } } } as DepthsBoard;
  expect(beat(fires, before, oneStep({ by: 'foe', kind: 'fire', beats: [fires] }, out))?.set).toMatchObject({ x: { name: 'Triton' } });
});

// The torpedo hung in the water while they decided, and drew back once more before it ran (23). And what it does meanwhile tells nobody whether anyone can answer.
// A shape broke up under the glass, took 2 Sonar more, and was gone before anybody saw what it had been (27).
it('holds up the card of a boat that does something as it is found, though it is gone when the step is over', () => {
  const before = { ...dealt, foe: { ...dealt.foe, boats: [FOE, 'x'] }, cards: { ...dealt.cards, x: dark(1) } } as DepthsBoard;
  const after = { ...before, foe: { ...before.foe, boats: [FOE], wreck: ['x'] }, cards: { ...before.cards, x: { name: 'Rubber Decoy', kind: 'boat', hull: 1, power: 0, price: [1, 0], waits: true } } } as unknown as DepthsBoard;
  const told = toldTo([{ ...steps[0], board: before }, oneStep({ kind: 'look', targets: ['x'], beats: [{ kind: 'found', target: 'x', does: true }, { kind: 'sunk', target: 'x', card: 'Rubber Decoy' }] }, after)], 1);
  expect(told.turned.map((t) => t?.id)).toEqual([undefined, 'x']); // with what comes of it, and not with the wave that has yet to find her (29)
  expect((told.inside[0].board as unknown as DepthsBoard).cards.x).toMatchObject({ name: 'Rubber Decoy', depth: 3, seen: true, left: 1 });
});

it('a torpedo never stands or goes back, however long they think, and goes the same way until they have answered', () => {
  const goes = (answer: number, dur: number, long = 600) => Array.from({ length: Math.round((answer + dur) * 100) + 1 }, (_, i) => (i / 100 <= answer ? glide(i / 100, calm(long, false)).at : run(glide(answer, calm(long, false)), dur, (i / 100 - answer) / dur)));
  for (const [answer, dur, long] of [[0.3, 0.34], [0.7, 0.55, 220], [20, 0.55]]) {
    const way = goes(answer, dur, long);
    expect([way[0], way[way.length - 1]]).toEqual([0, expect.closeTo(1)]);
    expect(Math.min(...way.slice(1).map((at, i) => at - way[i]))).toBeGreaterThan(0);
  }
  expect(goes(0.45, 0.45).slice(0, 45)).toEqual(goes(2, 0.55).slice(0, 45));
});

// --- Where the boats lie -----------------------------------------------------------------------------------------------------------------

// A boat's numbers lay on the hull of the boat at the next depth, and everybody in a row shrank and slid when one came (24); three boats at the Surface of a
// phone lay in a heap at its left edge (23).
it.each([[1728, 934], [390, 844]])('of a whole match at %i by %i no number lies under another boat, and whoever stands keeps the place until the turn ends or somebody comes into her row', (w, h) => {
  const m = measure(w, h), berths = new Berths();
  let last: { turn: string; all: Map<string, Berth> } | null = null, worst = 0, hidden = 0, lain = 0;
  for (const { board } of steps) {
    const turn = `${board.round} ${board.active}`, all = berths.lay(board, m), boats = [...all.values()];
    for (const b of boats) {
      const was = last?.turn === turn ? last.all.get(b.id) : undefined, row = (all: Map<string, Berth>) => [...all.values()].filter((o) => o.who === b.who && o.depth === b.depth).map((o) => o.id + o.seen).sort().join();
      if (was?.depth === b.depth && row(last!.all) === row(all)) expect([b.x, b.y, b.k]).toEqual([was.x, was.y, was.k]);
    }
    const lie = spread(boats.map((b) => ({ b, at: b, ...numbersOf(b, m, board.light), tall: tall(b, m), grip: b.grip, rank: 0 })), m, []);
    const numbers = (b: Berth) => { const o = lie.get(b.id)!; return { x: b.x + o.x, y: b.y + o.y, w: o.w - 6, h: o.h }; };
    for (const b of boats) {
      const own = numbers(b), others = boats.filter((o) => o !== b);
      hidden += others.flatMap(bodyOf).reduce((n, p) => n + covers(own, p), 0) / (own.w * own.h);
      worst = Math.max(worst, others.reduce((n, o) => n + covers(own, numbers(o)), 0) / (own.w * own.h));
      lain++;
    }
    last = { turn, all };
  }
  expect(hidden / lain).toBeLessThan(0.03);
  expect(worst).toBeLessThan(0.35);
});

// A boat ended up to 66 px past the right edge of a phone: one that came last into a full row, or was longer than its shape had been (24).
it('no boat ends past an edge of the page, and the row leaves water between them', () => {
  const m = measure(390, 844), berths = new Berths(), hull: Partial<Card> = { kind: 'boat', known: true, art: '/pressure_hull_veteran.png', depth: 3 }, mine = ['y0', 'y1', 'y2'];
  const rows = [{ t0: dark(1) }, { t0: dark(1), t1: dark(2) }, { t0: dark(1), t1: boat('B', hull) }, { t0: boat('A', hull), t1: boat('B', hull), t2: boat('C', hull) }] as Record<string, Card>[];
  for (const foe of rows) {
    const cards = { ...Object.fromEntries(mine.map((id) => [id, boat(id, hull)])), ...foe };
    for (const b of berths.lay({ round: 3, active: 'you', light: 0, you: { boats: mine }, foe: { boats: Object.keys(foe) }, cards } as unknown as DepthsBoard, m).values()) {
      expect(b.x - b.long / 2).toBeGreaterThanOrEqual(0);
      expect(b.x + b.long / 2).toBeLessThanOrEqual(m.W);
    }
  }
  const three = [...new Berths().lay({ ...dealt, you: { ...dealt.you, boats: mine }, foe: { ...dealt.foe, boats: [] }, cards: Object.fromEntries(mine.map((id) => [id, boat('Escort Frigate', { art: '' })])) } as unknown as DepthsBoard, m).values()].sort((a, b) => a.x - b.x);
  three.slice(1).forEach((b, i) => expect(b.x - three[i].x).toBeGreaterThan(0.8 * (b.long + three[i].long) / 2));
});

// From the third round on nobody could tell at a look whose boat was whose: the rows of both sides ran through each other (two who saw it for the first time, 29).
it('one line parts the two sides at every depth, and a boat let go beyond it lies on her own side', () => {
  const m = measure(1500, 811), two: Record<string, Card> = { r1: boat('Echo Repeater', { depth: 2, art: '' }), new: boat('Wolf Cub', { depth: 2, art: '' }) };
  const sea = (mine: string[], theirs: Record<string, Card>) => ({ round: 1, active: 'you', light: 0, you: { boats: mine }, foe: { boats: Object.keys(theirs) }, cards: { f0: { ...dealt.cards.f0, depth: 2 }, ...two, ...theirs } }) as unknown as DepthsBoard;
  const lies = (x: number, theirs: Record<string, Card> = {}, mine = ['f0', 'r1']) => {
    const berths = new Berths();
    berths.lay(sea(mine, theirs), m);
    for (const at of [760, x]) { // the first of them is taken back
      berths.put('new', at, m);
      berths.lay(sea([...mine, 'new'], theirs), m);
    }
    return berths.lay(sea([...mine, 'new'], theirs), m);
  };
  expect(Math.abs(lies(600, {}, ['f0']).get('new')!.x - 600)).toBeLessThan(20);
  const all = [...lies(1200, { t0: dark(1, { depth: 2 }), t1: dark(2, { depth: 1 }), t2: dark(3, { depth: 1 }) }).values()], end = (who: string, side: number) => all.filter((b) => b.who === who).map((b) => b.x + (side * b.long) / 2);
  expect(Math.max(...end('you', 1))).toBeLessThan(Math.min(...end('foe', -1)));
});

// A Sea Scout let go where a Wolf Cub lay was put with her stern over its bow, and their Flagship dived onto the dark boat before her, with half a depth of empty water
// beside them (29).
it('two boats of one depth do not touch while there is water beside them', () => {
  const m = measure(1728, 934), art = (name: string) => `card/depths/submarine_fleet/${name}.png`, berths = new Berths();
  const cub = boat('Wolf Cub', { art: art('u_boat_wolf_cub') }), scout = boat('Sea Scout', { art: art('sea_wolf_scout') }), flag = (depth: number): Card => ({ ...dealt.cards.f1, seen: true, known: true, art: art('wolf_at_the_door'), depth: depth as Card['depth'] });
  const sea = (turn: number, mine: string[], depth: number) => ({ round: turn, active: 'you', light: 0, you: { boats: ['f0', ...mine] }, foe: { boats: ['f1', 't0'] }, cards: { f0: { ...dealt.cards.f0, depth: 2 }, f1: flag(depth), t0: dark(1), cub, scout } }) as unknown as DepthsBoard;
  const apart = (all: Map<string, Berth>, a: string, b: string) => { const [x, y] = [all.get(a)!, all.get(b)!].sort((p, q) => p.x - q.x); return y.x - y.long / 2 - (x.x + x.long / 2); };
  berths.lay(sea(1, [], 2), m);
  for (const id of ['cub', 'scout']) { berths.put(id, m.W / 2, m); berths.lay(sea(1, id === 'cub' ? ['cub'] : ['cub', 'scout'], 2), m); }
  const all = berths.lay(sea(1, ['cub', 'scout'], 3), m);
  expect(apart(all, 'cub', 'scout')).toBeGreaterThan(0);
  expect(apart(all, 'f1', 't0')).toBeGreaterThan(-0.05 * all.get('f1')!.long); // whoever stands stays, and half of the sea is hers: a bow may cross by a little
});

// Three Drones came at once, and the third lay across the bow of a Frigate, with free water at the other end of their row (28).
it('boats that come into a full row lie across nobody: there is water left at its far end, or the others make room', () => {
  const m = measure(1500, 811), berths = new Berths(), art = (name: string) => `card/depths/submarine_fleet/${name}.png`, cruiser = { art: art('heavy_cruiser_escort') };
  const row: Record<string, Card> = { f1: { ...dealt.cards.f1, seen: true, known: true, art: art('wolf_at_the_door'), depth: 1 }, b4: boat('Hunter-Killer', cruiser), b6: boat('Hunter-Killer', cruiser), b3: boat('Escort Frigate', { art: art('escort_frigate') }) };
  const three = Object.fromEntries(['t1', 't2', 't3'].map((id) => [id, boat('Drone', { art: art('saber_strike_drone') })]));
  const sea = (theirs: Record<string, Card>) => ({ round: 5, active: 'foe', light: 1, you: { boats: ['f0'] }, foe: { boats: Object.keys(theirs) }, cards: { f0: { ...dealt.cards.f0, depth: 2 }, ...theirs } }) as unknown as DepthsBoard;
  for (const [id, x] of [['f1', 1230], ['b4', 822], ['b6', 1035], ['b3', 1384]] as const) berths.put(id, x, m);
  berths.lay(sea(row), m);
  const all = [...berths.lay(sea({ ...row, ...three }), m).values()].filter((b) => b.depth === 0), size = (b: Berth) => bodyOf(b).reduce((n, p) => n + p.w * p.h, 0);
  for (const a of all) for (const b of all) if (a !== b) expect(bodyOf(a).reduce((n, p) => n + bodyOf(b).reduce((k, q) => k + covers(p, q), 0), 0) / size(a)).toBeLessThan(0.25);
});

// A new player's boats lay 40 px beside their places from the moment the first lesson's strip was gone: only the window's own size was watched (24).
it('the sea is laid anew when the strip of the lesson over it goes, though the window stays as it is', async () => {
  const told: (() => void)[] = []; // who watches the sea itself
  let high = 700;
  vi.stubGlobal('ResizeObserver', class { constructor(readonly of: () => void) {} observe(el: Element) { if (el.querySelector('[data-place]')) told.push(this.of); } disconnect() {} });
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => high);
  open(among(), [end]);
  await screen.findByLabelText('Drone');
  const was = height(4);
  high = 764;
  act(() => told.forEach((tell) => tell()));
  expect(height(4)).toBeGreaterThan(was + 20);
});
