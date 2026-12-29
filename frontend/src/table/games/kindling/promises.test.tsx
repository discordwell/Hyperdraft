/** What the page of Kindling promises. Above each test: what a player met, and when. */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { answer, place, question, thing } from '../../kit/acting';
import { tellOf, toldAt } from '../../kit/signs';
import MatchPage from '../../Match';
import { PACE_MS } from '../../pace';
import { markIntro } from '../../memory';
import { loadGame, type GameModule } from '../../module';
import recorded from '../../recorded/kindling.json';
import grown from '../../recorded/kindling-grows.json';
import type { Move, Step, Who } from '../../types';
import { flight } from './beat';
import { measure } from './figures';
import { DESK } from './layout';
import { candlesOf } from './Story';
import type { KinBoard } from './types';
import { inside, tell } from './words';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };

let game: GameModule<KinBoard>;
beforeAll(async () => { game = (await loadGame('kindling')) as unknown as GameModule<KinBoard>; }, 30_000);

let sent: string[], lies: Element | null, ahead: number;
beforeEach(() => {
  [sent, lies, ahead] = [[], null, 0];
  const now = performance.now.bind(performance);
  vi.spyOn(performance, 'now').mockImplementation(() => now() + ahead);
  markIntro('kindling');
  document.elementFromPoint = () => lies;
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); Reflect.deleteProperty(document, 'elementsFromPoint'); });

const $ = <E extends HTMLElement>(sel: string) => document.querySelector<E>(sel);
const $$ = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];
const moveOf = (id: string, kind: string, more: Partial<Move> = {}): Move => ({ id, label: id, kind, source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more });
const creature = (name: string, size = 'small', more: object = {}) => ({ name, form: 'twiglet', kind: 'creature', size, art: '', text: '', health: 6, full_health: 8, lights: [] as string[], attacks: [] as object[], powers: [], haunts: [], can_become: [] as object[], ...more });
const side = (front: string, bench: string[]) => ({ candles: 4, deck: 9, used: [], ghosts: [], hand_size: 3, front, bench });

/** The page of a match in which it is your turn on this board. */
async function open(board: object, moves: Move[], beats: object[] = []) {
  const step = { n: 0, by: null, kind: 'deal', label: 'The cards are dealt', source: null, targets: [], placement: null, board, beats, undoes: null };
  const page = {
    id: 'm1', game: 'kindling', level: 'hard', decks: { you: { id: 'orchard', name: 'A' }, foe: { id: 'storm', name: 'B' } }, last: 0, steps: [step], turn: 'you', ask: 'main',
    moves: [...moves, moveOf('end', 'end_turn')], undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/move')) sent.push(JSON.parse(init!.body as string).move);
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board } : page));
  });
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect($('.kin-being')).toBeTruthy());
}
const position = (cards: object, more: object = {}, you: object = {}) => ({ turn: 3, whose: 'you', deciding: 'main', turn_of: 'you', no_attack_yet: false, you: { ...side('x0', ['y00']), hand: [], ...you }, foe: side('x1', ['y10']), cards: { x0: creature('x0'), y00: creature('y00'), x1: creature('x1'), y10: creature('y10'), ...cards }, ...more });

function point(type: string, on: Element, [clientX, clientY]: readonly [number, number], by: string) {
  lies = on;
  fireEvent(on, new PointerEvent(type, { bubbles: true, cancelable: true, clientX, clientY, button: 0, buttons: type === 'pointerup' ? 0 : 1, pointerType: by, pointerId: 1, isPrimary: true, detail: 1 }));
}
const HAND = [300, 760] as const, THERE = [620, 420] as const;
/** Pressed and let go where it lies, long after the press before. */
function tap(on: Element, by = 'touch', at: readonly [number, number] = THERE) {
  ahead += 1000;
  for (const type of ['pointerdown', 'pointerup', 'click']) point(type, on, at, by);
}
const holding = () => $('.t-play')!.hasAttribute('data-holding');

// --- A card let go on a creature ---------------------------------------------------------------------------------------------------------

type Row = [string, string, string | null, string[], number[], string | null];
const hands = recorded as unknown as Record<string, Record<string, { card: { kind: string }; moves: Row[] }>>;
/** What the rules say of these cards, as recorded, somebody on the bench. */
async function deal(fed: boolean, hand: string[], front = 'grown') {
  const held = hands[`some, ${fed ? 'fed' : 'not fed'}`], bench = ['y00', 'y01'];
  const cards = Object.fromEntries(hand.map((id) => [id, { name: id, form: 'twiglet', art: '', text: '', ...held[id].card }]));
  await open(position({ x0: creature('x0', front), y01: creature('y01'), y11: creature('y11'), g0: { ...creature('g0'), kind: 'ghost', gives: ['ember'], haunt: { name: 'Glow', text: '' } }, ...cards }, { foe: side('x1', ['y10', 'y11']) }, { bench, ghosts: ['g0'], hand, hand_size: hand.length }),
    hand.flatMap((source) => held[source].moves.map(([id, kind, placement, targets, modes, why_not]) => moveOf(id, kind, { source, placement, targets, modes, why_not }))));
  await waitFor(() => expect($('.t-hand-card')).toBeTruthy());
}
/** What is uppermost there: a creature's body, or its cups, as high as the page itself lets one feed. */
function under(id: string, where: 'body' | 'cups'): Element {
  const being = $(`[data-thing=${id}]`)!, spot = being.closest<HTMLElement>('.kin-spot')!, mouth = spot.querySelector<HTMLElement>('.kin-mouth'), part = mouth?.querySelector('.kin-part');
  const y = where === 'cups' ? -8 : parseFloat(spot.style.getPropertyValue('--h').slice('calc('.length)) * 0.6;
  return part && Number(mouth!.style.getPropertyValue('--up')) > y ? part : being;
}
const word = () => $('.kin')!.dataset.lets ?? $('.kin-lets')?.textContent?.toLowerCase() ?? null;
/** Pulled out of the hand to there and let go: what the page said that this does, and what it did. `then`: what is done before the card is put back. */
async function drop(card: string, there: () => Element, then?: () => void) {
  point('pointerdown', $(`.t-hand-card[data-thing="${card}"]`)!, HAND, 'mouse');
  point('pointermove', $('.kin')!, [400, 300], 'mouse');
  await waitFor(() => expect(holding()).toBe(true), { interval: 2 });
  const at = there();
  fireEvent.pointerEnter(at);
  fireEvent.pointerOver(at);
  point('pointermove', at, THERE, 'mouse');
  const says = word();
  point('pointerup', at, THERE, 'mouse');
  await act(async () => { await new Promise((ok) => setTimeout(ok, 0)); });
  if (then) await act(async () => { then(); await new Promise((ok) => setTimeout(ok, 0)); });
  fireEvent.keyDown(document.body, { key: 'Escape' });
  await waitFor(() => expect(holding()).toBe(false), { interval: 2 });
  const made = sent.splice(0);
  expect(made.length).toBeLessThan(2);
  return { says, made: made[0]?.split(':')[0] ?? null };
}

// On one of your own creatures every card is food, wherever on it, in front, on the bench, large or small, fed already or not, but for one that also does something
// to this very one: neither is guessed then, and two seals ask. A charm was burnt that was meant to be played (2026-12-24), Hold Fast and Harvest were played that were
// meant to be food (2026-12-27 and 29), Bad Bargain, let go on Moonwing to feed it, felled it and lost the match, and Sudden Spring and Prism were burnt (2026-12-29).
it('a card let go on one of your creatures is fed to it, or asks where it could also be played on it, and is played at the seal over its head', async () => {
  const own = ['x0', 'y00'], cardsOf = hands['some, not fed'];
  const does = (card: string, id: string) => ((cardsOf[card].card as { acts_on?: string[] }).acts_on ?? []).includes(id) || cardsOf[card].moves.some(([, kind, , targets]) => kind === 'play' && (targets[0] === id || (targets.length === 2 && targets[1] === id && !own.includes(targets[0]))));
  const toOne = Object.keys(cardsOf).filter((card) => own.some((id) => does(card, id)));
  expect(toOne).toEqual(expect.arrayContaining(['bargain', 'holdfast', 'harvest', 'spring', 'secondhelping', 'homesick', 'wake', 'fingers', 'pourover']));
  const seal = (id: string) => $(`.kin-spot:has([data-thing=${id}]) .t-place.kin-seal`), asked = (what: string, id: string) => $(`.kin-both:not([hidden]) [data-thing=${what}_${id}]`);
  for (const [fed, front] of [[false, 'grown'], [true, 'grown'], [false, 'vast']] as const) {
    const cards = fed || front === 'vast' ? ['bargain', 'holdfast', 'secondhelping', 'workshop'] : [...toOne, 'bellows', 'workshop'];
    await deal(fed, cards, front);
    for (const card of cards) {
      for (const id of own) {
        const both = !fed && does(card, id), stood: boolean[] = [];
        // Fed already: nothing is left to ask, and it is played (Hold Fast, twice in two matches of a new player, 2026-12-29). But Bad Bargain fells her, which nobody means who has forgotten that he has fed.
        const plays = fed && does(card, id) && !(cardsOf[card].card as { fells_own?: boolean }).fells_own;
        expect([card, id, fed, await drop(card, () => under(id, 'body'), () => stood.push(!!asked('feed', id), !!asked('play', id)))]).toEqual([card, id, fed, plays ? { says: 'play', made: 'play' } : fed || both ? { says: null, made: null } : { says: 'feed', made: 'feed' }]);
        expect([card, id, stood]).toEqual([card, id, [both, both]]);
      }
    }
    for (const card of ['bargain', 'secondhelping']) expect([card, await drop(card, () => seal('x0')!)]).toEqual([card, { says: 'play', made: 'play' }]);
    if (!fed) {
      // One touch on one of the two does it, and one anywhere else puts the card back.
      for (const [card, id, by] of [['bargain', 'x0', 'touch'], ['secondhelping', 'y00', 'mouse'], ['holdfast', 'x0', 'touch']]) {
        for (const what of ['feed', 'play']) expect([card, by, (await drop(card, () => under(id, 'body'), () => tap(asked(what, id)!, by))).made]).toEqual([card, by, what]);
      }
      // `drop` ends with Escape, which would put it back too: here the board itself has to.
      point('pointerdown', $('.t-hand-card[data-thing="bargain"]')!, HAND, 'mouse');
      point('pointermove', under('x0', 'body'), THERE, 'mouse');
      await waitFor(() => expect(holding()).toBe(true), { interval: 2 });
      point('pointerup', under('x0', 'body'), THERE, 'mouse');
      await waitFor(() => expect(asked('feed', 'x0')).toBeTruthy(), { interval: 2 });
      fireEvent.click($('.kin-both-away')!);
      await waitFor(() => expect(holding()).toBe(false), { interval: 2 });
      expect(sent).toEqual([]);
    }
    expect((await drop('bellows' in cardsOf && cards.includes('bellows') ? 'bellows' : 'workshop', () => under('y00', 'cups'))).made).toBe(fed ? null : 'feed');
    for (const card of ['holdfast', 'workshop']) expect([card, await drop(card, () => $('.kin-frame')!)]).toEqual([card, { says: 'play', made: 'play' }]);
    cleanup();
  }
}, 60_000);

// A tap on his line told of the front, one on his picture took hold of the candles behind the bill, and nobody was chosen (2026-12-29).
it('who begins is chosen by touching his line in the question that names him, and nothing is touched through it', async () => {
  const cards = { moss: creature('Mossling'), eight: creature('Eightlet') };
  await open({ ...position(cards, {}, { front: null, bench: [], hand: ['moss', 'eight'] }), deciding: 'open' }, ['moss', 'eight'].map((source) => moveOf(`open:${source}`, 'open', { source })));
  await waitFor(() => expect(document.querySelectorAll('.kin-bill li').length).toBe(2));
  const line = () => [...document.querySelectorAll('.kin-bill li')].find((e) => e.textContent!.includes('Mossling'))!;
  tap($('.kin-bill > b')!);
  await act(async () => { await new Promise((ok) => setTimeout(ok, 0)); });
  expect([sent.splice(0), $('.t-read, .t-note')]).toEqual([[], null]);
  tap(line().querySelector('b')!);
  await waitFor(() => expect(sent.splice(0)).toEqual(['open:moss']));
});

// The mark went as the mouse left the card, "Attack" became "Put back" under it, and the press called off an attack that would have won (2026-12-29).
it('what was chosen in the panel of an attack stays chosen on the way to the bell, past every other card', async () => {
  const used = ['u0', 'u1', 'u2'];
  await open(position({ x0: creature('x0'), x1: creature('x1'), y00: creature('y00'), y10: creature('y10'), ...Object.fromEntries(used.map((id) => [id, creature(id)])) }, { foe: side('x1', ['y10']) }, { used }),
    used.map((id) => moveOf(`attack:${id}`, 'attack', { source: 'x0', targets: ['x1', id] })));
  await waitFor(() => expect($('[data-thing=x0]')).toBeTruthy());
  tap($('[data-thing=x0]')!, 'mouse');
  await waitFor(() => expect(holding()).toBe(true));
  tap($('[data-thing=x1]')!, 'mouse');
  await waitFor(() => expect(document.querySelectorAll('.t-choice [data-move]').length).toBe(3));
  const card = (id: string) => $(`.t-choice [data-move="attack:${id}"]`)!, bell = () => $('.t-end')!;
  const mouse = (on: Element, leaves?: Element) => act(() => {
    if (leaves) fireEvent.pointerLeave(leaves, { pointerType: 'mouse' });
    fireEvent.pointerMove(on, { pointerType: 'mouse', clientX: 10 + used.length, clientY: 90 });
  });
  await act(async () => { await new Promise((ok) => setTimeout(ok, 420)); }); // the tap that brought the panel up is none on a card of it
  mouse(card('u1'));
  tap(card('u1'), 'mouse');
  await waitFor(() => expect(bell().textContent).toBe('Attack'));
  mouse(card('u2'), card('u1'));
  mouse(bell(), card('u2'));
  expect(bell().textContent).toBe('Attack');
  tap(bell(), 'mouse');
  await waitFor(() => expect(sent.splice(0)).toEqual(['attack:u1']));
});

// It shone with the last candle burning, nobody in front and a creature in the hand: ringing it then lost the match (2026-12-29).
it('the bell shines when nothing is left to do, and not while nobody stands in front and somebody could', async () => {
  const hand = { twiglet: { ...creature('twiglet'), kind: 'creature' } }, bare = position(hand, {}, { front: null, bench: [], hand: ['twiglet'] });
  for (const [moves, shines] of [[[moveOf('lay', 'lay', { source: 'twiglet', placement: 'front' })], false], [[], true]] as const) {
    await open(bare, [...moves]);
    await waitFor(() => expect($('.kin-still')).toBeTruthy());
    expect($('.kin-still')!.hasAttribute('data-none')).toBe(shines);
    cleanup();
  }
});

it('what aims at theirs is played on them, and a creature is laid where a ring is free', async () => {
  for (const fed of [false, true]) {
    await deal(fed, ['firecracker', 'twiglet']);
    expect(await drop('firecracker', () => under('x1', 'body'))).toEqual({ says: 'play', made: 'play' });
    expect(await drop('twiglet', () => $('.kin-over-bench')!)).toEqual({ says: 'lay', made: 'lay' });
    expect((await drop('twiglet', () => under('y00', 'body'))).made).toBe(fed ? null : 'feed');
    cleanup();
  }
});

// Mirewyrm, pulled onto the one in front to change places with it, stood there with his jaws round it (2026-12-29).
it('one that swallows its own does so at the seal, and changes places everywhere else', async () => {
  await open(position({ y00: creature('Mirewyrm', 'vast', { swallows: true }) }), [moveOf('step', 'step', { source: 'y00', placement: 'front' }), moveOf('gulp', 'power', { source: 'y00', targets: ['x0'] })]);
  const pull = async (there: () => Element) => {
    point('pointerdown', $('[data-thing=y00]')!, HAND, 'mouse');
    point('pointermove', $('.kin')!, [400, 300], 'mouse');
    await waitFor(() => expect(holding()).toBe(true), { interval: 2 });
    for (const type of ['pointermove', 'pointerup']) point(type, there(), THERE, 'mouse');
    await waitFor(() => expect(sent.length).toBe(1));
    return sent.pop();
  };
  expect(await pull(() => $('[data-thing=x0]')!)).toBe('step');
  cleanup();
  await open(position({ y00: creature('Mirewyrm', 'vast', { swallows: true }) }), [moveOf('step', 'step', { source: 'y00', placement: 'front' }), moveOf('gulp', 'power', { source: 'y00', targets: ['x0'] })]);
  expect(await pull(() => $('.kin-spot:has([data-thing=x0]) .kin-seal')!)).toBe('gulp');
});

/** Whether an element whose box is so large is pressed at a point of that box: read off the path it is clipped by. */
function takesAt(e: HTMLElement, [w, h]: readonly [number, number], [x, y]: readonly [number, number]): boolean {
  const size = (said: string, whole: number) => Function(`return ${said.replace(/var\(--u\)/g, '1').replace(/calc/g, '').replace(/([\d.]+)%/g, `($1 * ${whole / 100})`)}`)() as number;
  const path = /^polygon\((?:evenodd, )?(.*)\)$/.exec(e.style.clipPath)?.[1].split(/,\s*/).map((at) => { const [, l, t] = /^(calc\(.*?\)+|[\d.]+%?) (.*)$/.exec(at)!; return [size(l, w), size(t, h)]; });
  if (!path) return x >= 0 && x <= w && y >= 0 && y <= h;
  return path.reduce((is, [ax, ay], i) => { const [bx, by] = path[(i || path.length) - 1]; return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !is : is; }, false);
}

// Three Halberds, let go on the one free place of the bench, was fed to Highsun: her box reached over it (2026-12-27).
it.each(['highsun', 'threesister', 'grandroot'])('the last place of the bench is free also beside a vast one in front (%s)', async (form) => {
  await open(position({ x0: creature('Vast', 'vast', { form }), halberds: creature('Three Halberds') }, {}, { hand: ['halberds'] }), [moveOf('lay', 'lay', { source: 'halberds', placement: 'bench' }), moveOf('feed', 'feed', { source: 'halberds', placement: 'mouth_x0' })]);
  tap($('.t-hand-card[data-thing=halberds]')!, 'mouse', HAND);
  await waitFor(() => expect($('.kin-mouth')).toBeTruthy());
  const { front, bench, tall } = DESK.half.you, wide = tall.vast * measure(form).r, [x, y] = [bench(3)[0] - front[0], bench(3)[1] - front[1]];
  const being = $('[data-thing=x0]')!, part = being.closest('.kin-spot')!.querySelector<HTMLElement>('.kin-mouth .kin-part')!, up = tall.vast;
  for (const over of [20, 60, 100]) {
    const at = [x + wide / 2, y + up - over] as const;
    expect([over, takesAt(being.querySelector('.kin-hit')!, [wide, up], at), takesAt(part, [wide, up + DESK.part.front[1]], at)]).toEqual([over, false, false]);
  }
});

// Call the Pack, let go in the middle of the table, was burnt by the tip of Monsoon Wyrm's wing; and Rustguard's lit face, seen between Webmother's legs, took no touch
// (2026-12-29). Where a creature is, is where its paper is; and for what is played on the wall a giant's wings are wall.
it('the wing of a giant is wall for what is played there, and a gap in a figure is no part of it', async () => {
  const at = (el: Element, form: string, tall: number, dx: number, up: number, down = 0) => takesAt(el as HTMLElement, [tall * measure(form).r, tall + down], [(tall * measure(form).r) / 2 + dx, tall - up]);
  for (const [kind, wing] of [['place', false], ['creature', true]] as const) {
    await open(position({ x0: creature('Wyrm', 'vast', { form: 'monsoon' }), c: { ...creature('c'), kind } }, {}, { hand: ['c'] }), [...(kind === 'place' ? [moveOf('play', 'play', { source: 'c' })] : []), moveOf('feed', 'feed', { source: 'c', placement: 'mouth_x0' })]);
    tap($('.t-hand-card[data-thing=c]')!, 'mouse', HAND);
    await waitFor(() => expect($('.kin-mouth .kin-part')).toBeTruthy());
    const part = $('.kin-mouth .kin-part')!, down = DESK.part.front[1], tall = DESK.half.you.tall.vast;
    expect([kind, at(part, 'monsoon', tall, 0, 240, down), at(part, 'monsoon', tall, 230, 290, down)]).toEqual([kind, true, wing]);
    cleanup();
  }
  await open(position({ x0: creature('Webmother', 'grown', { form: 'webmother' }) }), []);
  const hit = $('[data-thing=x0] .kin-hit')!, tall = DESK.half.you.tall.grown;
  expect([at(hit, 'webmother', tall, 0, tall * 0.45), at(hit, 'webmother', tall, 0, tall * 0.98)]).toEqual([true, false]);
});

// Downy, held over the front, had a glass of light at his feet: the one his card gives when it is burnt (2026-12-27).
it('a card that is seen on the table holds no light there for the one it gives', async () => {
  await open(position({ x0: creature('Downy', 'small', { lights: undefined, gives: ['sun'] }) }), []);
  expect($$('[data-thing=x0] .kin-cup')).toEqual([]);
});

// "Play" stood on a card one had tapped, and a touch on that word put the card back (2026-12-24). The rest of the card puts it back: a tap on a card
// never spends it (the owner).
it.each([['bellows', null, 'play:bellows'], ['bellows', '.kin-spot:has([data-thing=y00]) .kin-mouth .kin-part', 'feed:bellows:y00'], ['twiglet', '.kin-over-bench', 'lay:twiglet']])('%s, tapped, aimed at %s: a finger on the word does it, and one on the card puts it back', async (card, aim, made) => {
  await deal(false, [card]);
  const on = $(`.t-hand-card[data-thing=${card}]`)!, middle = [HAND[0], HAND[1] + 60] as const;
  on.getBoundingClientRect = () => new DOMRect(250, HAND[1] - 14, 100, 134); // the word hangs over its upper edge
  const aimed = () => {
    tap(on, 'touch', middle);
    if (aim) tap($(aim)!);
    expect([word(), sent]).toEqual([made.split(':')[0], []]);
  };
  aimed();
  tap(on, 'touch', middle);
  expect([word(), sent]).toEqual([null, []]);
  aimed();
  tap(on, 'touch', HAND);
  await waitFor(() => expect(sent).toEqual([made]));
});

// --- Growing -----------------------------------------------------------------------------------------------------------------------------

// A full shadow did nothing when it was clicked: its button took no pointer (2026-12-23), so the page has its styles here. A press on its wing went to the box
// round a shadow of theirs, and a mouse that saw "Grow" there pressed once and went on to attack with who had not grown (2026-12-27).
it.each([['mouse', false], ['touch', false], ['touch', true]])('a shadow whose cups are full is stepped into by a press on it once one has seen what comes of it, or by its creature (%s, the creature first: %s)', async (by, first) => {
  const styles = document.head.appendChild(document.createElement('style'));
  styles.textContent = process.getBuiltinModule('fs').readFileSync('src/table/games/kindling/kindling.css', 'utf8');
  const x0 = creature('Twiglet', 'small', { lights: ['leaf', 'sun'], can_become: [{ form: 'twinbough', name: 'Twinbough', short_of: [], ready: true }] });
  await open(position({ x0, twinbough: creature('Twinbough', 'grown', { form: 'twinbough', needs: ['leaf', 'sun'] }) }), [moveOf('grow', 'grow', { source: 'x0', placement: 'form_twinbough' })]);
  await waitFor(() => expect($('.kin-form[data-open]')).toBeTruthy());
  const takes = (e: Element): string => getComputedStyle(e).pointerEvents || (e.parentElement ? takes(e.parentElement) : 'auto');
  const reached = () => $$('.kin-form[data-open] .kin-hit').reverse().find((e) => takes(e) !== 'none')!;
  expect($$('.kin-form').map(takes)).toEqual(['none']); // the box round it takes nothing
  if (first) tap($('[data-thing=x0]')!, by, HAND); else if (by === 'mouse') point('pointermove', reached(), THERE, by); else tap(reached(), by);
  await waitFor(() => expect(first ? holding() : !!screen.queryByText('Grow')).toBe(true));
  expect(sent).toEqual([]);
  tap(reached(), by);
  await waitFor(() => expect(sent).toEqual(['grow']));
  styles.remove();
});

// The same press on a shadow grew one creature at once and only showed another, by how long the mouse had lain there (2026-12-28).
it('a mouse steps into a shadow with its first press, however soon it comes', async () => {
  const x0 = creature('Twiglet', 'small', { lights: ['leaf', 'sun'], can_become: [{ form: 'twinbough', name: 'Twinbough', short_of: [], ready: true }] });
  await open(position({ x0, twinbough: creature('Twinbough', 'grown', { form: 'twinbough', needs: ['leaf', 'sun'] }) }), [moveOf('grow', 'grow', { source: 'x0', placement: 'form_twinbough' })]);
  await waitFor(() => expect($('.kin-form[data-open] .kin-step-in')).toBeTruthy());
  ahead += 1000; // the button has long been there
  tap($('.kin-step-in')!, 'mouse');
  await waitFor(() => expect(sent).toEqual(['grow']));
});

// "Grow" came up under the mouse, and a press on it as soon as it was there did nothing (2026-12-29).
it('a mouse that presses the word on the wall grows whoever it is about', async () => {
  const x0 = creature('Twiglet', 'small', { lights: ['leaf', 'sun'], can_become: [{ form: 'twinbough', name: 'Twinbough', short_of: [], ready: true }] });
  await open(position({ x0, twinbough: creature('Twinbough', 'grown', { form: 'twinbough', needs: ['leaf', 'sun'] }) }), [moveOf('grow', 'grow', { source: 'x0', placement: 'form_twinbough' })]);
  await waitFor(() => expect($('.kin-form[data-open] .kin-step-in')).toBeTruthy());
  point('pointermove', $('.kin-step-in')!, THERE, 'mouse');
  const word = await waitFor(() => screen.getByText('Grow'), { interval: 2 });
  for (const type of ['pointerdown', 'pointerup', 'click']) point(type, word, THERE, 'mouse');
  await waitFor(() => expect(sent).toEqual(['grow']));
});

// What looms behind one of the bench lies over the foot of his shadow on the wall: a finger there, to grow him, took him up instead (2026-12-28).
it('a press beside one of the bench who can grow is not a press on him', async () => {
  const styles = document.head.appendChild(document.createElement('style'));
  styles.textContent = process.getBuiltinModule('fs').readFileSync('src/table/games/kindling/kindling.css', 'utf8');
  const y00 = creature('Twiglet', 'small', { lights: ['leaf', 'sun'], can_become: [{ form: 'twinbough', name: 'Twinbough', short_of: [], ready: true }] });
  await open(position({ y00, twinbough: creature('Twinbough', 'grown', { form: 'twinbough', needs: ['leaf', 'sun'] }) }), [moveOf('grow', 'grow', { source: 'y00', placement: 'form_twinbough' })]);
  expect(getComputedStyle($('[data-thing=y00] .kin-looms')!).pointerEvents).toBe('none');
  styles.remove();
});

// A Rattle stood in front with all it needed and the wall told of another one; Coinfang on the bench could grow and nothing said so (2026-12-24).
it('whoever can grow is seen without a pointer, in front and on the bench, yours and theirs', async () => {
  const all = Object.entries(grown as unknown as Record<string, { board: KinBoard; beats: object[]; can: Record<Who, string[]> }>);
  for (const kind of [/yours: front.*another fed last/, /yours: bench.*vast in front/, /theirs: front and bench/]) {
    const { board, beats, can } = all.find(([name]) => kind.test(name))![1];
    await open(board, [], beats);
    for (const who of ['you', 'foe'] as const) {
      const front = board[who].front!, wall = [...document.querySelectorAll<HTMLElement>(`.kin-form[data-who=${who}][data-open]`)].map((e) => e.dataset.look);
      const forms = (can[who].includes(front) ? [front] : can[who]).map((id) => board.cards[id].can_become!.filter((b) => b.ready).map((b) => b.look ?? b.form)); // who is in front has the wall before all others
      if (forms.length) expect(forms).toContainEqual(wall); else expect(wall).toEqual([]);
      const looms = [...document.querySelectorAll<HTMLElement>(`.kin-being[data-who=${who}]`)].filter((e) => e.querySelector('.kin-looms')).map((e) => e.dataset.thing);
      expect(looms.sort()).toEqual(can[who].filter((id) => id !== front).sort());
    }
    cleanup();
  }
});

// --- Attacking ---------------------------------------------------------------------------------------------------------------------------

// The Wake, let go on who should eat the ghost, said only "Choose what it goes for, or put it back" (a new player, 2026-12-28).
it('a charm that brings something to one of yours is let go on either of the two first', () => {
  const on = { you: { front: 'a', bench: ['b'] }, foe: { front: 'f', bench: ['g'] }, cards: {} } as unknown as KinBoard;
  const ends = (pairs: [string, string][], ...spots: string[]) => {
    const all = game.moves!(pairs.map((targets) => moveOf(targets.join(' to '), 'play', { source: 'card', targets })), on);
    let hold = { source: 'card', picked: [] as readonly string[] };
    for (const spot of spots) {
      const got = answer(all, hold, spot.startsWith('on_') ? place(spot) : thing(spot), undefined, (m) => game.sole!(m, on));
      if (got?.kind !== 'more') return got?.kind === 'move' ? got.move.id : got;
      hold = got.hold as typeof hold;
    }
    return [...question(all, hold).spots.keys()];
  };
  const wake: [string, string][] = [['g0', 'a'], ['g0', 'b'], ['g1', 'a'], ['g1', 'b']], pour: [string, string][] = [['a', 'b'], ['b', 'a']];
  expect(ends(wake, 'on_b')).toEqual([thing('g0'), thing('g1')]);
  expect(ends(wake, 'on_b', 'g1')).toBe('g1 to b');
  expect(ends(wake, 'g1', 'b')).toBe('g1 to b');
  expect(ends(wake.slice(0, 2), 'on_b')).toBe('g0 to b');
  expect(ends(pour, 'on_a')).toBe('a to b'); // from the one it is let go on, as it says
});

// Only the one in front took the pull: Alley Reaper, who strikes others, was sent at him for 0, and Forked Lightning asked for its second one (2026-12-24).
it('a blow is pulled onto whoever it strikes, in front or on the bench', () => {
  const [f, b1, b2] = ['f', 'b1', 'b2'].map(thing), blow = (id: string, targets: string[]) => moveOf(id, 'attack', { source: 'a', targets, modes: [0] });
  const pulls = (moves: Move[], also?: string[]) => {
    const on = { you: { front: 'a', bench: [] }, foe: { front: 'f', bench: ['b1', 'b2'] }, cards: { a: { attacks: [{ name: 'x', also }] } } } as unknown as KinBoard, all = game.moves!(moves, on), hold = { source: 'a', picked: [] };
    return Object.fromEntries([...question(all, hold).spots.keys()].map((spot) => { const got = answer(all, hold, spot, undefined, (m) => game.sole!(m, on)); return [spot, got?.kind === 'move' ? got.move.id : got?.kind ?? '']; }));
  };
  expect(pulls([blow('hurt', ['b2'])])).toEqual({ [b2]: 'hurt' });
  expect(pulls([blow('with b1', ['f', 'b1']), blow('with b2', ['f', 'b2'])])).toEqual({ [f]: 'more', [b1]: 'with b1', [b2]: 'with b2' });
  expect(pulls([blow('rain', ['f'])], ['b1', 'b2'])).toEqual({ [f]: 'rain', [b1]: 'rain', [b2]: 'rain' });
});

// A paw of 5 held a star of 4 over a heart of 4, and one of 6 a star of 8 over somebody who would be healed and go back a size (a new player, 2026-12-28).
it('the star over whom one is about to strike says what the paw says', async () => {
  const attacks = [{ name: 'Forget', cost: 0, damage: 6, says: '' }], x0 = creature('Nobody', 'small', { attacks });
  await open(position({ x0, x1: creature('Leaffall', 'grown', { health: 12, full_health: 12 }) }), [moveOf('attack', 'attack', { source: 'x0', targets: ['x1'], modes: [0] })]);
  const after = position({ x0, x1: creature('Twiglet', 'small', { health: 4, full_health: 9 }) }), fetched = fetch;
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => (url.endsWith('/preview') ? new Response(JSON.stringify({ ok: true, sure: true, board: after })) : fetched(url, init)));
  point('pointerdown', $('[data-thing=x0]')!, [300, 400], 'mouse');
  point('pointermove', $('.kin')!, [500, 400], 'mouse');
  await waitFor(() => expect(holding()).toBe(true));
  point('pointermove', $('[data-thing=x1]')!, THERE, 'mouse');
  await waitFor(() => expect($('[data-thing=x1] .kin-blow')?.textContent).toBe('6'));
  expect($('[data-thing=x1] .kin-less')).toBeTruthy(); // and the smaller one it would be stands before it
});

// Nothing said that a strike ends the turn (2026-12-23), and a tap on the lit bell put the attack back (2026-12-24).
it.each(['mouse', 'touch'])('a strike held over the enemy says that it ends the turn, and the lit bell makes it (%s)', async (by) => {
  await open(position({ x0: creature('Sizzle', 'small', { attacks: [{ name: 'Spit', cost: 0, damage: 3, n: 3 }] }) }), [moveOf('attack', 'attack', { source: 'x0', targets: ['x1'], modes: [0] })]);
  const aims = () => $('.kin')!.getAttribute('data-aims'), [mine, theirs, table] = [$('[data-thing=x0]')!, $('[data-thing=x1]')!, $('.kin')!];
  point('pointerdown', mine, [300, 400], by);
  point('pointermove', table, [500, 400], by);
  await waitFor(() => expect(holding()).toBe(true));
  expect(aims()).toBeNull();
  point('pointermove', theirs, [800, 400], by);
  await waitFor(() => expect(aims()).toBe('attack'));
  expect($('.kin-tools')!.dataset.say).toMatch(/ends your turn/);
  point('pointermove', table, [500, 400], by);
  point('pointerup', table, [500, 400], by);
  await waitFor(() => expect(holding()).toBe(false));
  expect(sent).toEqual([]);
  if (by === 'mouse') return;
  tap(mine);
  await waitFor(() => expect(holding()).toBe(true));
  tap(theirs);
  await waitFor(() => expect(aims()).toBe('attack'));
  expect(sent).toEqual([]);
  fireEvent.click($('.t-end')!);
  await waitFor(() => expect(sent).toEqual(['attack']));
});

// On a phone the paw of their creature in front said "Their front is empty": the finger got the place behind it (2026-12-23).
it('a paw is told by what it says, and not by the creature or the place behind it', async () => {
  const board = position({ x1: creature('Cackle', 'small', { attacks: [{ name: 'Spit', cost: 0, damage: 3, says: 'Its attack does 3.' }], marks: {} }) });
  await open(board, []);
  const paw = $('[data-thing=x1] .kin-paw b')!, behind = $('[data-place=front_foe], .kin-front')!;
  document.elementsFromPoint = () => [paw, ...['.kin-num', '.kin-at', '.kin-being'].map((s) => paw.closest(s)!), behind];
  const at = toldAt($('.t-table')!, 0, 0, true, (id) => id in board.cards);
  expect(at && 'sign' in at && tellOf(at.sign).text).toBe('Its attack does 3.');
});

// "You attack Nightreader with Alley Reaper for 0" stood over a blow that had brought down another one on their bench (2026-12-24).
it('the line of an attack names who was hit and who fell, whoever it was sent at', () => {
  const board = { cards: { a: { name: 'Skyfork' }, f: { name: 'Mossling' }, b1: { name: 'Rattle' } } } as unknown as KinBoard, hurt = (id: string, n: number, by = 'a') => ({ kind: 'hurt', id, n, by });
  const said = (...beats: object[]) => tell({ kind: 'attack', by: 'you', source: 'a', targets: ['f'], placement: null, label: '', board, beats: [{ kind: 'attack', id: 'a', on: 'f', n: 0 }, ...beats] } as unknown as Step<KinBoard>, board);
  expect(said(hurt('f', 4), hurt('b1', 2), { kind: 'fall', id: 'b1', side: 'foe' })).toBe('brings down Rattle and deals 4 to Mossling with Skyfork');
  expect(said(hurt('f', 4), { kind: 'turn', who: 'foe' }, hurt('b1', 2, 'me'))).toBe('attacks Mossling with Skyfork for 4'); // what comes after the turn is no part of it
});

// "Twinbough goes back to It" (a new player, 2026-12-27): no board has a card for what it was before.
it('a creature that shrinks goes back to one with a name, also when it falls by that', () => {
  const b = { kind: 'shrink', id: 'x0', form: 'twiglet' }, before = { cards: { x0: { name: 'Twinbough' } } } as unknown as KinBoard;
  const said = (name: string) => inside(b, { kind: 'play', targets: ['x0'], placement: null, beats: [b], board: { cards: { x0: { name } } } } as unknown as Step<KinBoard>, before).says;
  expect(said('Twiglet')).toBe('Twinbough goes back to Twiglet');
  expect(said('Ghost of Twiglet')).toBe('Twinbough goes back to Twiglet');
});

// "Highsun put out four candles", and it was a Highsun for all six: there had been two (a new player, 2026-12-27).
it('the last page counts the candles of two creatures of one name together', () => {
  const half = (front: string, candles: number) => ({ candles, front, bench: [] });
  const board = (front: string, left: number) => ({ you: half(front, 3), foe: half('y', left), cards: { [front]: { name: 'Highsun', form: 'highsun', kind: 'creature' } } });
  const blow = (n: number, front: string, out: number, left: number) => ({ n, by: 'you', kind: 'attack', source: front, targets: [], placement: null, undoes: null, board: board(front, left), beats: [{ kind: 'candles', who: 'foe', n: out, left }] });
  const steps = [{ n: 0, by: null, kind: 'deal', source: null, targets: [], undoes: null, beats: [], board: board('a', 6) }, blow(1, 'a', 2, 4), blow(2, 'a', 2, 2), blow(3, 'b', 0, 2), blow(4, 'b', 2, 0)];
  expect(candlesOf(steps as unknown as Step<KinBoard>[]).most).toMatchObject({ name: 'Highsun', candles: 6, of: 2 });
  // One is lit again and another creature puts it out: "six" and the last by somebody else made seven of six (2026-12-28).
  const lit = { ...blow(3, 'a', 0, 2), by: 'foe', kind: 'play', beats: [{ kind: 'relight', who: 'foe', left: 2 }] }, last = blow(4, 'c', 2, 0);
  last.board.cards.c = { name: 'Furnace Wyrm', form: 'furnace', kind: 'creature' };
  expect(candlesOf([...steps.slice(0, 2), blow(2, 'a', 3, 1), lit, last] as unknown as Step<KinBoard>[]).most).toMatchObject({ name: 'Highsun', candles: 4, of: 1 });
});

// Their creature said "your deck" and meant theirs (2026-12-23).
it('a card of theirs speaks to you', () => {
  expect(game.about!({ ...creature('Bookdrop'), text: 'your deck', across: 'their deck' } as never, 'x1', { cards: {} } as unknown as KinBoard).text).toBe('their deck');
});

// Late in a long turn a flight asked for a time before it began, and the table tripped (2026-12-23).
it('nothing sets off before the moment it flies in, however short that is', () => {
  for (let ms = 0; ms <= 1200; ms += 5) expect(flight(ms, 0.45, 160, 300).sets).toBeGreaterThanOrEqual(0);
});

// Counted against a blow and not against the pace, the breath after a giant was five seconds of a table where nothing happened (2026-12-29).
it('the table is a giant\'s for a breath the first time it comes, and never long', () => {
  const board = (turn_of: Who) => ({ ...position({ y10: creature('Old Ruin', 'vast', { form: 'oldruin' }) }), turn_of }) as unknown as KinBoard;
  const step = (n: number) => ({ n, by: 'foe', kind: 'grow', source: 'y10', board: board('foe'), beats: [{ kind: 'grow', id: 'y10', form: 'oldruin' }] }) as unknown as Step<KinBoard>;
  const ms = (n: number) => game.leaves!(step(n), board('foe'), undefined) * PACE_MS;
  expect([ms(4) > 500, ms(4) < 1000, ms(9)]).toEqual([true, true, 0]);
});

// Jack of Knives strikes and goes back to the hand: a star with 3 stood on him and his heart was marked down, as if the attack would cost him that (2026-12-29).
it('one that goes home by its own blow is not shown as wounded', async () => {
  const jack = creature('Jack of Knives', 'grown', { form: 'jack', health: 7, attacks: [{ name: 'Punchline', cost: 0, damage: 6, times: 1, text: '' }] });
  await open(position({ x0: jack }), [moveOf('hit', 'attack', { source: 'x0', targets: ['x1'], modes: [0] })]);
  const board = position({ x0: creature('Rattle', 'small', { form: 'rattle', health: 4 }), x1: creature('x1', 'small', { health: 1 }) }, {}, { front: null, hand: ['x0'] }), first = fetch;
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => (url.endsWith('/preview') ? new Response(JSON.stringify({ ok: true, sure: true, board })) : first(url, init)));
  tap($('[data-thing=x0]')!, 'mouse', HAND);
  await waitFor(() => expect(holding()).toBe(true));
  fireEvent.pointerEnter($('[data-thing=x1]')!);
  point('pointermove', $('[data-thing=x1]')!, THERE, 'mouse');
  await waitFor(() => expect($('[data-thing=x1] .kin-blow')).toBeTruthy());
  expect([$('[data-thing=x0] .kin-blow'), $('[data-thing=x0] .kin-will')]).toEqual([null, null]);
});
