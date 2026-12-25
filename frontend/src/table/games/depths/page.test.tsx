/** Depths in its real page, without the water: what a finger does on it, and what the boats' numbers say. */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { toldAt } from '../../kit/signs';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import { forecast, savedBy, type Looks } from './forecast';
import type { DepthsBeat } from './beats';
import type { Card, DepthsBoard } from './board-state';
import { steps as played } from './match-played';
import type { Held } from './scene/stage';

vi.mock('./scene/stage', () => ({ Stage: class { start() {} stop() {} opens() {} set() {} follow() {} settle() {} raise() {} carry() {} lands() {} darkIn() { return 0; } foresee() {} berth() { return null; } where() { return null; } no() {} tipAt() { return null; } } }));
beforeAll(async () => { await loadGame('depths'); }, 30_000);
afterEach(() => vi.unstubAllGlobals());

const dealt = played[0].board;
const move = (kind: string, source: string | null, label: string, placement: string | null = null) => (
  { id: source ? `${kind}:${source}` : kind, label, kind, source, targets: [], modes: [], placement, x: null, why_not: null, chance: false, attackers: [], blocks: [] });
const rise = move('rise', 'f0', 'Your Flagship rises to Periscope', 'depth_1');
const dive = move('dive', 'f0', 'Your Flagship dives to Deep', 'depth_3');

/** What lies under a point of the water: of a depth, whatever in it is as wide as that. */
function under(x: number, y: number): Element {
  const wide = (el: Element) => parseFloat((el as HTMLElement).style.width) >= x;
  for (const place of document.querySelectorAll<HTMLElement>('[data-place^=depth_]')) {
    const top = parseFloat(place.style.top);
    if (y >= top && y < top + parseFloat(place.style.height)) return [...place.children].find(wide) ?? (wide(place) ? place : document.querySelector('.dp')!);
  }
  return document.querySelector('.dp')!;
}

/** Opens a match on a phone that stands like this, and gives the moves the page sends. */
function open(board: DepthsBoard, moves: ReturnType<typeof move>[]): string[] {
  vi.stubGlobal('innerWidth', 390);
  vi.stubGlobal('innerHeight', 844);
  markIntro('depths');
  const sent: string[] = [];
  const step = { n: 0, by: null, kind: 'deal', label: 'The cards are dealt', source: null, targets: [], placement: null, board, beats: [], undoes: null };
  const page = {
    id: 'm1', game: 'depths', level: 'hard', decks: { you: { id: 'wolfpack', name: 'Wolfpack' }, foe: { id: 'silent', name: 'Silent Hunter' } }, last: 0,
    steps: [step], turn: 'you', ask: 'main', moves, undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/move')) sent.push(JSON.parse(init!.body as string).move);
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board } : page));
  });
  document.elementFromPoint = under;
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  return sent;
}
const point = (type: string, on: Element | Window, x: number, y: number) =>
  fireEvent(on, new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerType: 'touch', pointerId: 1 }));
const tap = (on: Element, x: number, y: number) => {
  point('pointerdown', on, x, y);
  point('pointerup', window, x, y);
};
/** The Flagship, once it can be taken up, and a height in the water of a depth. */
async function flagship(): Promise<HTMLElement> {
  const boat = await screen.findByLabelText('Flagship Fenris');
  await waitFor(() => expect(boat.dataset.can).toBe('use'));
  return boat;
}
const height = (depth: number) => parseFloat(document.querySelector<HTMLElement>(`[data-place=depth_${depth}]`)!.style.top) + 40;

// On 2026-12-22 a boat that was pulled a depth up on a phone and let go on the right half of the screen went back without a word.
it.each([60, 180, 230, 330, 380])('a boat let go at a depth it can go to goes there, wherever across the screen: %i', async (x) => {
  const sent = open(dealt, [rise]);
  const boat = await flagship();
  const y = height(1);
  point('pointerdown', boat, 100, y + 110);
  point('pointermove', window, (100 + x) / 2, y + 50);
  point('pointermove', window, x, y);
  point('pointerup', window, x, y);
  await waitFor(() => expect(sent).toEqual(['rise:f0']));
});

// On 2026-12-24 a player whose Sonar was spent saw only the way up, and thought that there was no way down.
it('shows the way down with its price where the Sonar for it is missing, and says so to who goes there', async () => {
  const sea = { ...dealt, cards: { ...dealt.cards, f0: { ...dealt.cards.f0, dive: 1 } } }, why = 'Diving costs 1 Sonar. You have 0';
  const sent = open(sea, [rise, { ...dive, why_not: why as never }]);
  const boat = await flagship(), down = () => document.querySelector<HTMLElement>('[data-place=depth_3]')!;
  tap(boat, 100, height(2));
  await waitFor(() => expect(down().querySelector('.dp-step [data-is=sonar]')?.textContent).toBe('1'));
  expect(down().dataset.poor).toBeDefined();
  expect(document.querySelector('[data-place=depth_1] .dp-step [data-is=sonar]')).toBeNull();
  await act(async () => tap(document.querySelector('.dp')!, 200, height(3)));
  expect(document.querySelector('.t-note')?.textContent).toBe(why);
  expect(sent).toEqual([]);
});

// On 2026-12-23 a player took the dive that a first tap shows for done, ended the turn, and had not dived.
it('says on a phone that what is shown is not done yet, until the second tap does it', async () => {
  const sent = open(dealt, [rise, dive]);
  tap(await flagship(), 100, height(2));
  const sea = document.querySelector('.dp')!;
  await act(async () => tap(sea, 200, height(3)));
  const sign = document.querySelector<SVGElement>('.dp-step .dp-again'); // a sign where the second tap falls, and what it says to a held finger
  expect(sign?.dataset.say).toMatch(/nothing has happened yet: tap again to dive/i);
  expect(document.querySelector('.dp-hint')).toBeNull();
  expect(sent).toEqual([]);
  await act(async () => tap(sea, 200, height(3)));
  await waitFor(() => expect(sent).toEqual(['dive:f0']));
});

// critic-14e, 2026-12-24: a shape paid for with Sonar wore two equal discs, "1 1".
it('what was paid for a shape in the dark is no disc: that is what a look at it costs', async () => {
  const sea = { ...dealt, cards: { ...dealt.cards, x1: { name: '', kind: 'dark', depth: 2, look: 1, paid: [0, 1], seen: false } as unknown as Card }, foe: { ...dealt.foe, boats: [...dealt.foe.boats, 'x1'] } };
  open(sea, [move('end', null, 'End turn')]);
  await waitFor(() => expect(document.querySelector('[data-thing=x1] .dp-paid')).not.toBeNull());
  const shape = document.querySelector<HTMLElement>('[data-thing=x1]')!;
  expect(shape.querySelectorAll('[data-is=sonar]')).toHaveLength(1);
  expect(shape.querySelector('.dp-paid')?.getAttribute('aria-label')).toBe('Paid: 1 Sonar');
});

const boat = (name: string, more: Partial<Card>): Card => ({ ...dealt.cards.f0, flagship: false, name, power: 1, hull: 1, left: 1, depth: 0, seen: true, ...more });
const shot = { damage: 1, loss: 0, hull_left: { f1: 24 }, guards: {} };
const among = (more: Partial<DepthsBoard> = {}): DepthsBoard => ({
  ...dealt, ...more, you: { ...dealt.you, boats: ['f0', 'd1', 'w1', 's1'] },
  cards: { ...dealt.cards, f0: { ...dealt.cards.f0, power: 1 }, d1: boat('Drone', { fresh: true, aims: { f1: shot } }), w1: boat('Escort Frigate', { fresh: true, waits: true }), s1: boat('Wolf Cub', { loaded: false }) },
});

// On 2026-12-23 a player with an enemy in sight ended a turn with three Drones unfired, and lost by one hull: a boat that may
// fire at once looked like one launched that turn that must wait.
it('tells a boat that can fire now from one that must wait and from one that has fired', async () => {
  open(among(), [move('end', null, 'End turn')]);
  await screen.findByLabelText('Drone');
  const looks = ['d1', 'w1', 's1', 'f0'].map((id) => document.querySelector(`[data-thing=${id}] [data-is=power]`)!.outerHTML);
  expect(new Set(looks).size).toBe(4);
});

it('does not call their turn yours while you are asked who guards', async () => {
  open(among({ active: 'foe', shot: { from: 'f1', to: 'f0', power: 2, damage: 2, hull_left: { f0: 23 }, seen: true, look: 0, guards: {} } }), [move('let', null, 'Let it hit')]);
  await screen.findByLabelText('Drone');
  await waitFor(() => expect(document.querySelector('.t-strip-said')?.textContent).toBeTruthy());
  expect(document.querySelector('.t-strip-said')?.textContent).not.toMatch(/your turn/i);
});

// On 2026-12-23 the 23 beside a hull of 25 went away while the other side thought about stepping in, and the hull fell a second later.
it('what a torpedo of yours will do stands beside the hull until it hits, and goes when another boat takes it', () => {
  const [me, them] = [dealt.you.flagship, dealt.foe.flagship];
  const board = { ...dealt, shot: { from: me, to: them, power: 2, damage: 2, hull_left: { [them]: 23 }, seen: true, look: 1, guards: {} } } as DepthsBoard;
  const held = { move: { kind: 'fire' }, from: dealt, board: { ...dealt, shot: null }, change: () => null, fate: () => null } as unknown as Looks['preview'];
  const left = (beat: Partial<DepthsBeat> | null) => forecast({ board, aim: null, preview: held, table: { coming: null, step: null, steps: [] } }, null, beat as DepthsBeat | null).get(them);
  expect(left(null)).toBe(23);
  expect(left({ kind: 'guard', from: them })).toBe(23);
  expect(left({ kind: 'guard', from: 'f9' })).toBeUndefined();
  // On 2026-12-23 a boat saved like that wore "25 to 23", or a skull, again as soon as the guard was hit.
  expect(left({ kind: 'hurt', to: 'f9' })).toBeUndefined();
  expect(left({ kind: 'sunk', to: 'f9' })).toBeUndefined();
});

// On 2026-12-24 a silent shot at a Flagship said "12 to 12" and did 1: another boat had just taken the shot before it, and the Flagship counted as saved
// for the next one too. Every shot of a played match, right after each thing that can have come before it.
it('the number over the target is what the torpedo does if nobody steps in, whatever has come before', () => {
  let shots = 0;
  for (const { board } of played) {
    for (const from of board.you.boats) {
      for (const [to, { damage }] of Object.entries(board.cards[from].aims ?? {})) {
        const aim = { ...shot, damage, hull_left: { [to]: Math.max(0, board.cards[to].left! - damage) } }; // the match was kept before the rules said that themselves
        const held = { id: from, card: { ...board.cards[from], aims: { [to]: aim } }, target: to, sent: false } as unknown as Held;
        const hung = { ...board, shot: { from, to, power: 1, damage: 1, hull_left: {}, seen: true, look: 0, guards: {} } } as DepthsBoard;
        const by = board.foe.boats.find((id) => id !== to) ?? 'f9';
        const was = { from: hung, move: { kind: 'fire' }, board, change: () => null, fate: () => null } as unknown as Looks['preview'];
        for (const kind of ['fire', 'let', 'guard', 'alone', 'look']) {
          const steps = [{ n: 0, board: hung, beats: [] }, { n: 1, kind, board, beats: kind === 'guard' ? [{ kind: 'guard', source: by, target: from }] : [] }] as unknown as Looks['table']['steps'];
          const table = { coming: null, step: steps[1], steps };
          const looks: Looks = { board, aim: `thing:${to}`, preview: null, table };
          expect([...forecast(looks, held, null)]).toEqual(Object.entries(aim.hull_left));
          expect(savedBy(looks, held)).toBeNull();
          // And once the server has looked at it too: what it says of a hull stands, also where a boat sinks.
          const sees = { ...was, from: board, change: (path: string) => { const left = aim.hull_left[path.split('.')[0]]; return path.endsWith('.left') && left > 0 ? { to: left } : null; }, fate: (id: string) => (aim.hull_left[id] === 0 ? { kind: 'dies' } : null) } as unknown as Looks['preview'];
          expect(forecast({ ...looks, preview: sees }, held, null)).toEqual(new Map(Object.entries(aim.hull_left)));
          expect(savedBy({ ...looks, preview: sees }, null)).toBeNull(); // an order in the hand, or End turn
          // With nothing in the hand the one that was saved is well.
          if (kind === 'guard') expect(savedBy({ ...looks, preview: was }, null)).toBe(to);
          shots++;
        }
      }
    }
  }
  expect(shots).toBeGreaterThan(50);
});

// On 2026-12-23 five numbers and a cross stood under the thumb that aimed, and what stood free above said only what the distance took.
it('says over the finger what a shot comes to and what it may cost, and leaves the boat under it bare', async () => {
  const aim = { damage: 2, loss: 1, hull_left: { f1: 23 }, guards: { f1: { takes: 2, back: 3, hull_left: { f0: (dealt.cards.f0.left ?? 25) - 3 } } } };
  const seen = { ...dealt, cards: { ...dealt.cards, f0: { ...dealt.cards.f0, aims: { f1: aim } }, f1: { ...dealt.cards.f1, seen: true, known: true, left: 25, hull: 25 } } };
  const sent = open(seen, [{ ...move('fire', 'f0', 'Flagship fires'), targets: ['f1'] as never[] }]);
  tap(await flagship(), 100, height(2));
  const target = document.querySelector<HTMLElement>('[data-thing=f1]')!;
  document.elementFromPoint = () => target;
  await act(async () => tap(target, 300, height(2)));
  expect(document.querySelector('.dp-comes')?.getAttribute('aria-label')).toMatch(/hull 25, would be 23\. .* may lose 3/);
  expect(target.dataset.told).toBeDefined();
  expect(sent).toEqual([]);
});

/** A Sea Scout in the hand, at the Surface or at Deep, and so many shapes at Deep that she may find; touched or taken up. */
async function scout(shapes: string[]) {
  const id = dealt.you.hand[0], cards = Object.fromEntries(shapes.map((t, i) => [t, { name: `Contact ${8 + i}`, kind: 'dark', depth: 3, seen: false, known: false, contact: 8 + i, look: 3, paid: [1, 0] } as Card]));
  const sea = { ...dealt, foe: { ...dealt.foe, boats: [...dealt.foe.boats, ...shapes] }, cards: { ...dealt.cards, ...cards, [id]: { ...dealt.cards[id], name: 'Sea Scout', kind: 'boat', art: 'sea_wolf_scout', price: [1, 0], top: 0, floor: 3 } as Card } };
  const sent = open(sea, [0, 3].flatMap((depth) => shapes.map((t) => ({ ...move('launch', id, 'Launch Sea Scout', `depth_${depth}`), id: `launch:${depth}:${t}`, targets: [t] as never[] }))));
  const card = await waitFor(() => { const el = document.querySelector<HTMLElement>(`.t-hand-card[data-thing="${id}"]`)!; expect(el.dataset.can).toBe('use'); return el; });
  const on = (t: string) => document.querySelector<HTMLElement>(`[data-thing=${t}]`)!, open_ = (t: string) => on(t).querySelector('.dp-eye[data-open]') !== null;
  shapes.forEach((t, i) => { const left = 180 + 90 * i, top = height(3) - 20; on(t).getBoundingClientRect = () => ({ left, top, width: 60, height: 40, right: left + 60, bottom: top + 40 }) as DOMRect; });
  await act(async () => tap(card, 100, 700));
  const water = document.querySelector('.dp')!;
  return { sent, open: open_, on, touch: (x: number, depth: number) => act(async () => tap(water, x, height(depth))) };
}

// On 2026-12-23 a Sea Scout let go at the Surface asked for her target without a sign: the shapes still wore the price of a look, which this one costs nobody.
it('opens an eye on every shape that a launch may find, in place of the price of a look', async () => {
  const { touch, open, on, sent } = await scout(['t8', 't9']);
  await touch(100, 0);
  expect(on('t9').querySelector('.dp-look')).not.toBeNull(); // it is not in the water yet
  await touch(100, 0);
  expect([open('t8'), open('t9')]).toEqual([true, true]);
  expect(on('t9').querySelector('.dp-look')).toBeNull();
  expect(sent).toEqual([]);
});

// On 2026-12-24 the critic touched their Flagship to have her found, and was asked "Find which?", though she was the only one there was to find.
it('a Sea Scout finds the boat that was touched, or the only one there is, once its eye has opened', async () => {
  let at = await scout(['t8', 't9']);
  await at.touch(300, 3); // on the second of them
  expect([at.open('t8'), at.open('t9')]).toEqual([false, true]);
  expect(at.sent).toEqual([]);
  await at.touch(300, 3);
  await waitFor(() => expect(at.sent).toEqual(['launch:3:t9']));
  cleanup();
  at = await scout(['t8']);
  await at.touch(100, 0); // open water: there is no other
  expect(at.open('t8')).toBe(true);
  expect(at.sent).toEqual([]);
  await at.touch(100, 0);
  await waitFor(() => expect(at.sent).toEqual(['launch:0:t8']));
});

// On 2026-12-24 a player on a phone touched the large glass that had come over a shadow, in its middle, and it went home with nothing spent: it
// lies above the shape's own box, and only that box had the second touch. It is the first thing the tutorial asks for.
it('the glass that lies large over a shape is touched wherever it is, and looks', async () => {
  const shape = { name: 'Contact 9', kind: 'dark', depth: 3, seen: false, known: false, contact: 9, look: 1, paid: [1, 0] } as Card;
  const sent = open({ ...dealt, foe: { ...dealt.foe, boats: [...dealt.foe.boats, 't9'] }, cards: { ...dealt.cards, t9: shape } }, [{ ...move('look', null, 'Look at Contact 9'), id: 'look:t9', targets: ['t9'] as never[] }]);
  const lies = await waitFor(() => { const el = document.querySelector<HTMLElement>('[data-thing=t9]')!; expect(el.dataset.dark).toBeDefined(); return el; });
  const box = (el: Element, left: number, top: number, size: number) => { el.getBoundingClientRect = () => ({ left, top, width: size, height: size, right: left + size, bottom: top + size }) as DOMRect; };
  box(lies, 180, 500, 40);
  await act(async () => tap(lies, 200, 520));
  const glass = document.querySelector('.dp-lens')!, water = document.querySelector('.dp')!;
  box(glass, 140, 420, 120);
  expect(sent).toEqual([]);
  await act(async () => tap(water, 200, 480)); // its middle, above the shape
  await waitFor(() => expect(sent).toEqual(['look:t9']));
});

// On 2026-12-24 "Put back" stood where one asks what to do next, while a launched Sea Scout waited for the boat she is to find.
it('asks for the target of what lies in the water already, where the button stands, and Undo takes it up again', async () => {
  const id = dealt.you.hand[0], shapes = Object.fromEntries(['t8', 't9'].map((t, i) => [t, { name: `Contact ${8 + i}`, kind: 'dark', depth: 3, seen: false, known: false, contact: 8 + i, look: 3 } as Card]));
  const sea = { ...dealt, foe: { ...dealt.foe, boats: [...dealt.foe.boats, 't8', 't9'] }, cards: { ...dealt.cards, ...shapes, [id]: { ...dealt.cards[id], name: 'Sea Scout', kind: 'boat', art: 'sea_wolf_scout', price: [1, 0], top: 0, floor: 3 } as Card } };
  const sent = open(sea, [...['t8', 't9'].map((t) => ({ ...move('launch', id, 'Launch Sea Scout', 'depth_0'), id: `launch:${id}:${t}`, targets: [t] as never[] })), move('end', null, 'End turn')]);
  const card = await waitFor(() => { const el = document.querySelector<HTMLElement>(`.t-hand-card[data-thing="${id}"]`)!; expect(el.dataset.can).toBe('use'); return el; });
  const big = () => document.querySelector<HTMLElement>('.t-controls .t-end')!;
  expect(big().textContent).toBe('End turn');
  await act(async () => tap(card, 100, 700));
  expect(big().textContent).toBe('Put back');
  const water = document.querySelector('.dp')!;
  await act(async () => tap(water, 200, height(0)));
  await act(async () => tap(water, 200, height(0)));
  expect(big().textContent).toBe('Find which?');
  expect(screen.queryByText('Put back')).toBeNull();
  await act(async () => { fireEvent.click(document.querySelector('.t-controls .t-undo')!); });
  expect(big().textContent).toBe('End turn');
  expect(sent).toEqual([]);
});

/** 2026-12-24: only the words of a Doctrine told what it does each turn: how much of it comes next stood nowhere. */
it('shows as a number what an order and a boat will do by themselves next, and what it is to a held finger', async () => {
  const order = (next: Card['next']) => ({ ...dealt.cards[dealt.you.hand[0]], name: 'Black Sea Doctrine', kind: 'standing', next }) as Card, sea = among();
  sea.cards = { ...sea.cards, o1: order({ hits: 2 }), o2: order({ hits: 1, most: 3 }), d1: { ...sea.cards.d1, next: { power: 1 } } };
  open({ ...sea, you: { ...sea.you, standing: ['o1'] }, foe: { ...sea.foe, standing: ['o2'] } }, [move('end', null, 'End turn')]);
  await screen.findByLabelText('Drone');
  const [mine, foe] = ['o1', 'o2'].map((id) => document.querySelector<HTMLElement>(`[data-thing=${id}] .dp-hits`)!);
  expect([mine.textContent, foe.textContent]).toEqual(['2', '1–3']);
  expect(mine.dataset.say).toBe('At the end of your turn: 2 damage to their Flagship, by the boats that are dark now.');
  expect(foe.dataset.say).toMatch(/^At the end of their turn: 1 to 3 damage to your Flagship/);
  expect(document.querySelector('[data-thing=d1] .dp-soon')?.textContent).toBe('+1');
});

// On 2026-12-23 a Coastal Raider held over the Surface showed the 2 of its card, and lay there with 4.
it('a boat held over a depth has the power and the hull it will have there', async () => {
  const id = dealt.you.hand[0], there = [{ power: 4, left: 3, loaded: true, seen: true }, { power: 2, left: 1, loaded: true, seen: true }, null, null, null];
  const sea = { ...dealt, cards: { ...dealt.cards, [id]: { ...dealt.cards[id], name: 'Coastal Raider', kind: 'boat', art: 'coastal_raider', price: [2, 0], power: 2, hull: 3, top: 0, floor: 1, there } as Card } };
  open(sea, [0, 1].map((depth) => ({ ...move('launch', id, 'Launch Coastal Raider', `depth_${depth}`), id: `launch:${id}:${depth}` })));
  const card = await waitFor(() => { const el = document.querySelector<HTMLElement>(`.t-hand-card[data-thing="${id}"]`)!; expect(el.dataset.can).toBe('use'); return el; });
  await act(async () => tap(card, 100, 700));
  for (const depth of [0, 1]) {
    await act(async () => tap(document.querySelector('.dp')!, 200, height(depth)));
    expect([...document.querySelectorAll('.dp-ghost .dp-plate')].map((e) => e.textContent)).toEqual([there[depth]!.left, there[depth]!.power].map(String));
  }
});

// On 2026-12-23 two explanations lay on each other at the sun, the glass and the torpedoes, a finger had only their names there, and the pennants, the shields and the numbers of the other side said nothing.
it('every sign beside the boats says what it means, with its number', async () => {
  open(among(), [move('end', null, 'End turn')]);
  await screen.findByLabelText('Drone');
  const { you, foe, cap } = dealt, says = (at: string) => { const e = document.querySelector<HTMLElement>(at)!; return `${e.getAttribute('aria-label')} | ${e.dataset.say}`; };
  expect(says('.dp-sun')).toMatch(/^The light: Surface \| Everything down to the Surface lies in the light/);
  expect(says('.dp-dial')).toBe(`${you.sonar} Sonar | It pays for looking and for diving. ${you.sonar_a_turn} more each turn, up to ${cap}.\nTo look, pull the glass onto a dark shape.`);
  expect(says('.dp-rack')).toBe(`${you.torpedoes} Torpedoes | They pay for boats and orders. ${you.torpedoes_a_turn} more each turn, up to ${cap}.`);
  const names = [...document.querySelectorAll('.dp-foe > [role=img]')].map((e) => e.getAttribute('aria-label'));
  expect(names).toEqual([`Cards in their hand: ${foe.hand_size}`, `Their Sonar: ${foe.sonar}`, `Their Torpedoes: ${foe.torpedoes}`]);
  expect(says('[data-place=depth_2] .dp-mark')).toMatch(/^Mid \| Two depths below the Surface\. A shot loses 1 power for each depth on its way\./);
  fireEvent.click(document.querySelector('.dp-dial')!);
  expect(document.querySelector('.t-note')).toBeNull();
});

it('the sign of the wrecks is told as that, whatever lies on top, and a press opens them', async () => {
  open({ ...among(), you: { ...among().you, wreck: ['s1'], boats: [] } }, [move('end', null, 'End turn')]);
  const mine = await screen.findByRole('img', { name: 'Your wrecks: 1' }), foe = screen.getByRole('button', { name: 'Their wrecks: 0' });
  document.elementFromPoint = () => mine;
  mine.getBoundingClientRect = () => ({ left: 0, top: 0, width: 20, height: 20 }) as DOMRect;
  expect(toldAt(document.body, 0, 0, true, () => true)).toEqual({ sign: mine });
  expect([mine, foe].map((e) => e.dataset.say)).toEqual(['Your wrecks: 1. Boats that have sunk, and orders that have done their work. Press it to see them.', 'Boats that have sunk, and orders that have done their work.']);
  fireEvent.click(mine);
  expect(await screen.findByRole('dialog')).toBeInTheDocument();
});

const theirs = (guards: Record<string, unknown>, seen = true) => among({ active: 'foe', shot: { from: 'f1', to: 'f0', power: 4, damage: 3, hull_left: { f0: 22 }, seen, look: 2, guards } as never });
const shield = (id: string) => document.querySelector<SVGElement>(`[data-thing=${id}] .dp-guard`);

// On 2026-12-23 a boat wore the shield of one that can step in when nobody could, because the shot came from the dark; and nothing said what the shield is.
it('a shield says what comes of it when that boat steps in, and another shield that they must first find who fired', async () => {
  const guards = { d1: { takes: 4, back: 0, hull_left: { d1: 0 } }, w1: { takes: 3, back: 2, hull_left: { w1: 1 } }, f0: { takes: 3, back: 1, hull_left: { f0: 22 } } };
  open(theirs(guards), [{ ...move('guard', 'd1', 'Drone guards'), targets: ['f1'] as never[] }, move('let', null, 'Let it hit')]);
  await screen.findByLabelText('Drone');
  expect(['d1', 'w1', 'f0', 's1'].map((id) => shield(id)?.dataset.say)).toEqual([
    'It can step in: it sinks, and fires nothing back.', 'It can step in: it takes 3, and fires back with 2.', 'It can guard itself: it takes 3, and fires back with 1.', undefined]);
  cleanup();
  open(theirs(guards, false), [{ ...move('look', null, 'Look'), targets: ['f1'] as never[] }, move('let', null, 'Let it hit')]);
  await screen.findByLabelText('Drone');
  expect(shield('w1')?.dataset).toMatchObject({ who: 'later', say: 'It can step in once you have found who fired.' });
  expect(document.querySelector('.dp-hint')).toBeNull();
});

// critic-14e, 2026-12-24: their first shot at my Flagship was a question with one good answer, and took two presses.
it('a boat that is hit in any case and can only fire back does so at one press, and its shield and the dashed hull of theirs say that before', async () => {
  const guards = { f0: { takes: 3, back: 1, hull_left: { f0: 22, f1: 24 } } }, board = theirs(guards);
  Object.assign(board.cards, { f1: { ...board.cards.f1, seen: true, known: true, left: 25, hull: 25 } });
  const asked = [{ ...move('guard', 'f0', 'Your Flagship guards'), targets: ['f1'] as never[] }, move('let', null, 'Let it hit')];
  const sent = open(board, asked), mine = await flagship();
  expect(shield('f0')?.dataset.who).toBe('back');
  expect(document.querySelector('[data-thing=f1] .dp-maybe')?.textContent).toBe('24');
  expect(document.querySelector<HTMLElement>('[data-thing=f1] .dp-maybe')?.dataset.say).toBe('If yours fires back, this one may be left with 24 hull.');
  await act(async () => { await new Promise((done) => setTimeout(done, 400)); }); // the question has been seen
  await act(async () => tap(mine, 100, 300));
  await waitFor(() => expect(sent).toEqual(['guard:f0']));
  cleanup();
  const both = theirs({ ...guards, w1: { takes: 3, back: 2, hull_left: { w1: 1 } } }); // another could step in: which of them is asked as ever
  const now = open(both, [...asked, { ...move('guard', 'w1', 'Escort Frigate guards'), targets: ['f1'] as never[] }]), again = await flagship();
  await act(async () => { await new Promise((done) => setTimeout(done, 400)); });
  await act(async () => tap(again, 100, 300));
  expect(now).toEqual([]);
});

it('says how one guards at the first shot, and never again', async () => {
  localStorage.clear();
  const guards = { w1: { takes: 3, back: 2, hull_left: { w1: 1 } } }, asked = [{ ...move('guard', 'w1', 'Escort Frigate guards'), targets: ['f1'] as never[] }, move('let', null, 'Let it hit')];
  open(theirs(guards), asked);
  await waitFor(() => expect(document.querySelector('.dp-hint')?.textContent).toMatch(/pull a marked boat into its way/i));
  cleanup();
  localStorage.setItem('hyperdraft:depths:guarded', 'true');
  open(theirs(guards), asked);
  await screen.findByLabelText('Drone');
  expect(shield('w1')).not.toBeNull();
  expect(document.querySelector('.dp-hint')).toBeNull();
});

// On 2026-12-24 a new player lost a match with a boat beside the Flagship that had fired, and so could not guard: nothing had said so. And a critic read
// the same shield on both sides as one thing: during a shot it says who may step in now, and only theirs wear it; mine say it as the turn is about to end.
it('while I aim only theirs wear a shield; my boats that can guard on their turn wear one as End turn is touched, and what it means is told once', async () => {
  localStorage.clear();
  const aim = { ...shot, guards: { f1: { takes: 1, back: 2, hull_left: { f0: 20 } } } }, sea = among();
  Object.assign(sea.cards, { f0: { ...sea.cards.f0, steps_in: true, aims: { f1: aim } }, d1: { ...sea.cards.d1, steps_in: false }, w1: { ...sea.cards.w1, steps_in: true }, s1: { ...sea.cards.s1, steps_in: false }, f1: { ...sea.cards.f1, seen: true, known: true, left: 25, hull: 25 } });
  const worn = () => ['f0', 'w1', 'd1', 's1', 'f1'].filter((id) => shield(id) && shield(id)!.dataset.goes === undefined);
  open(sea, [{ ...move('fire', 'f0', 'Flagship fires'), targets: ['f1'] as never[] }, move('end', null, 'End turn')]);
  const boat = await flagship();
  expect(worn()).toEqual([]);
  const ends = await screen.findByText('End turn');
  await act(async () => { point('pointerdown', ends, 340, 800); });
  expect(worn()).toEqual(['f0', 'w1']);
  await act(async () => { point('pointercancel', ends, 340, 800); });
  expect(worn()).toEqual([]);
  tap(boat, 100, height(2));
  expect(worn()).toEqual([]);
  expect(document.querySelector('.dp-hint')).toBeNull();
  const target = document.querySelector<HTMLElement>('[data-thing=f1]')!;
  document.elementFromPoint = () => target;
  await act(async () => tap(target, 300, height(2)));
  expect(worn()).toEqual(['f1']);
  expect(document.querySelector('.dp-hint')?.textContent).toMatch(/one that has fired cannot/i);
  cleanup();
  localStorage.setItem('hyperdraft:depths:aimed', 'true');
  open(sea, [{ ...move('fire', 'f0', 'Flagship fires'), targets: ['f1'] as never[] }]);
  tap(await flagship(), 100, height(2));
  document.elementFromPoint = () => document.querySelector('[data-thing=f1]');
  await act(async () => tap(document.querySelector('[data-thing=f1]')!, 300, height(2)));
  expect(shield('f1')).not.toBeNull();
  expect(document.querySelector('.dp-hint')).toBeNull();
});

// On 2026-12-24 the whole hull of a boat in the dark took the finger, and a dive let go on its tower was refused as a shot; and after that one let go on its numbers.
it('a hull that cannot be fired at gives way to a depth the held boat can go to, and to nothing else', async () => {
  const deep = { ...dealt, cards: { ...dealt.cards, f1: { ...dealt.cards.f1, depth: 3 } } };
  const sent = open(deep, [dive]);
  const boat = await flagship(), theirs = document.querySelector<HTMLElement>('[data-thing=f1]')!, y = height(3);
  expect(theirs.querySelector('.dp-shape')).not.toBeNull();
  document.elementFromPoint = (x, y) => theirs.querySelector('.dp-shape') ?? (theirs.dataset.gives === undefined ? theirs.querySelector('.dp-tags') : under(x, y)); // depths.css lets the pointer through all of it then
  point('pointerdown', boat, 100, y - 110);
  point('pointermove', window, 200, y - 50);
  point('pointermove', window, 300, y);
  await act(async () => { point('pointerup', window, 300, y); });
  await waitFor(() => expect(sent).toEqual(['dive:f0']));
  cleanup();
  open(deep, [rise]); // not to where it lies: all of the hull is there to say why it cannot be fired at
  tap(await flagship(), 100, height(2));
  expect(document.querySelector('[data-place=depth_1] .dp-step')).not.toBeNull();
  expect(document.querySelector('[data-thing=f1] .dp-shape')).not.toBeNull();
});

// On 2026-12-24 a touch in the middle of a Flagship lit the shadow 33.8 px from it instead, as the boats rocked, and the dive that was to follow went
// into open water. Shown its depth, she slides under the finger, and the same touch once more is still the dive.
it('a finger on a boat takes up that boat, however near a shadow lies, and two touches on a depth send it there', async () => {
  const shape = { name: 'Contact 9', kind: 'dark', depth: 2, seen: false, known: false, contact: 9, look: 1, paid: [1, 0] } as Card;
  const sent = open({ ...dealt, foe: { ...dealt.foe, boats: [...dealt.foe.boats, 't9'] }, cards: { ...dealt.cards, t9: shape } }, [dive, rise, { ...move('look', null, 'Look at Contact 9'), id: 'look:t9', targets: ['t9'] as never[] }]);
  const boat = await flagship(), y = height(2), box = (el: Element, left: number, top: number, width: number, tall: number) => { el.getBoundingClientRect = () => ({ left, top, width, height: tall, right: left + width, bottom: top + tall }) as DOMRect; };
  box(boat, 62, y - 23, 134, 46);
  box(document.querySelector('[data-thing=t9]')!, 100, y - 60, 140, 40);
  document.elementFromPoint = () => boat;
  await act(async () => tap(boat, 128, y));
  expect(boat.dataset.held).toBe('tap');
  document.elementFromPoint = under;
  await act(async () => tap(under(97, height(3)), 97, height(3)));
  expect(document.querySelector('[data-place=depth_3] .dp-again')).not.toBeNull();
  expect(sent).toEqual([]);
  document.elementFromPoint = () => boat;
  await act(async () => tap(boat, 97, height(3)));
  await waitFor(() => expect(sent).toEqual(['dive:f0']));
});

// On 2026-12-24 a silent shot took three touches: the pull, "Stay dark", and "Tap again".
it('of a boat that can stay dark, the touch on "Stay dark" or on "Be seen" is the shot', async () => {
  const sea = among(), both = [0, 1].map((dark) => ({ ...move('fire', 'f0', dark ? 'Flagship fires, 1 Sonar' : 'Flagship fires'), id: `fire:f0:f1${dark ? ':dark' : ''}`, targets: ['f1'] as never[], modes: [dark] as never[], chance: true }));
  Object.assign(sea.cards, { f0: { ...sea.cards.f0, aims: { f1: shot } }, f1: { ...sea.cards.f1, seen: true, known: true, left: 25, hull: 25 } });
  for (const [word, id] of [['Stay dark', 'fire:f0:f1:dark'], ['Be seen', 'fire:f0:f1']]) {
    const sent = open(sea, [...both, move('end', null, 'End turn')]);
    tap(await flagship(), 100, height(2));
    document.elementFromPoint = () => document.querySelector('[data-thing=f1]');
    await act(async () => tap(document.querySelector('[data-thing=f1]')!, 300, height(2)));
    if (!screen.queryByText(word)) await act(async () => tap(document.querySelector('[data-thing=f1]')!, 300, height(2)));
    const disc = (await screen.findByText(word)).closest('button')!;
    point('pointerdown', disc, 100, 500);
    fireEvent.click(disc, { detail: 1, clientX: 100, clientY: 500 });
    await waitFor(() => expect(sent).toEqual([id]));
    cleanup();
  }
});

// On 2026-12-24 a new player's boats lay 40 px beside their places from the moment the first lesson's strip was gone: only the window's own size was watched.
it('the sea is laid anew when the strip of the lesson over it goes, though the window stays as it is', async () => {
  let tell = () => {}, high = 700;
  vi.stubGlobal('ResizeObserver', class { constructor(of: () => void) { tell = of; } observe() {} disconnect() {} });
  const tall = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => high);
  try {
    open(among(), [move('end', null, 'End turn')]);
    await screen.findByLabelText('Drone');
    const floor = () => parseFloat(document.querySelector<HTMLElement>('[data-place=depth_4]')!.style.top);
    const was = floor();
    high = 764;
    act(() => tell());
    expect(floor()).toBeGreaterThan(was + 20);
  } finally { tall.mockRestore(); }
});
