/**
 * A card let go on one of your creatures. Hold Fast speaks of the creature in front: let go on that one, it was burnt as food while one
 * might still feed this turn, and played once one had (2026-12-24). So every charm, place and crystal is let go here on every creature, on
 * its body and on its cups, before anything is fed and after, as the server says it (`recorded/kindling.json`). And what aims at nobody is
 * played on every body: Bellows, let go on a wing of the vast one in front, was burnt, and the Red Tent, let go on the frame under that wing
 * (2026-12-24).
 */
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import type { Move } from '../../types';
import recorded from '../../recorded/kindling.json';

type Row = [string, string, string | null, string[], number[], string | null];
type Held = Record<string, { card: { kind: string; gives: string[]; acts_on?: string[] }; moves: Row[] }>;
type Where = 'body' | 'cups' | 'wall' | 'frame' | 'bench';
const all = recorded as unknown as Record<string, Held>;

beforeAll(async () => { await loadGame('kindling'); }, 30_000);

let sent: string[], lies: Element | null;
beforeEach(() => {
  sent = [];
  lies = null;
  markIntro('kindling');
  document.elementFromPoint = () => lies;
});
afterEach(() => vi.unstubAllGlobals());

const creature = (id: string, size: string) => ({ name: id, form: 'twiglet', kind: 'creature', size, art: '', text: '', health: 6, full_health: 8, lights: [], attacks: [], powers: [], haunts: [], can_become: [] });
const ghost = { name: 'Ghost', form: 'twiglet', kind: 'ghost', size: 'small', art: '', text: '', gives: ['ember'], haunt: { name: 'Glow', text: '' } };
const benchOf = (name: string) => ({ some: ['y00', 'y01'], none: [], full: ['y00', 'y01', 'y02', 'y03'] })[name.split(',')[0]]!;

/** That position, with these cards in the hand. */
async function sit(name: string, hand: string[], also: { cards?: Record<string, object>; moves?: Partial<Move>[] } = {}) {
  const held = all[name], bench = benchOf(name), side = { candles: 4, deck: 9, used: [] };
  const board = {
    turn: 3, whose: 'you', deciding: 'main', turn_of: 'you', no_attack_yet: false,
    you: { ...side, front: 'x0', bench, ghosts: ['g0'], hand, hand_size: hand.length }, foe: { ...side, front: 'x1', bench: ['y10', 'y11'], ghosts: [], hand_size: 3 },
    cards: {
      ...Object.fromEntries(['x0', 'x1', ...bench, 'y10', 'y11'].map((id) => [id, creature(id, id.startsWith('x') ? 'grown' : 'small')])), g0: ghost,
      ...Object.fromEntries(hand.map((id) => [id, { name: id, form: 'twiglet', art: '', text: '', ...held[id].card }])),
      ...also.cards,
    },
  };
  const moves: Move[] = hand.flatMap((source) => held[source].moves.map(([id, kind, placement, targets, modes, why_not]) => ({ id, label: id, kind, source, targets, modes, placement, why_not, x: null, chance: false, attackers: [], blocks: [] })));
  for (const m of also.moves ?? []) moves.push({ ...moves[0], placement: null, modes: [], why_not: null, ...m });
  const step = { n: 0, by: null, kind: 'deal', label: 'The cards are dealt', source: null, targets: [], placement: null, board, beats: [], undoes: null };
  const page = {
    id: 'm1', game: 'kindling', level: 'hard', decks: { you: { id: 'orchard', name: 'A' }, foe: { id: 'storm', name: 'B' } }, last: 0,
    steps: [step], turn: 'you', ask: 'main', moves, undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/move')) sent.push(JSON.parse(init!.body as string).move);
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board } : page));
  });
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelector('.t-hand-card')).toBeTruthy());
}

/** What is uppermost on a creature, on its body or on its cups: how far up the place where one feeds reaches is read from the page itself. */
function under(id: string, where: Where): Element {
  if (where === 'wall' || where === 'frame' || where === 'bench') return document.querySelector({ wall: '.kin', frame: '.kin-frame', bench: '.kin-over-bench' }[where])!;
  const being = document.querySelector<HTMLElement>(`[data-thing=${id}]`)!, spot = being.closest<HTMLElement>('.kin-spot')!, y = where === 'cups' ? -8 : parseFloat(spot.style.getPropertyValue('--h').slice('calc('.length)) * 0.6;
  const mouth = spot.querySelector<HTMLElement>('.kin-mouth'), part = mouth?.querySelector<HTMLElement>('.kin-part');
  return part && Number(mouth!.style.getPropertyValue('--up')) > y ? part : being;
}

const pointer = (on: Element, type: string, [clientX, clientY]: readonly [number, number], pointerType = 'mouse') => fireEvent(on, new PointerEvent(type, { bubbles: true, cancelable: true, clientX, clientY, button: 0, buttons: type === 'pointerup' ? 0 : 1, pointerType, pointerId: 1, isPrimary: true }));
const SOON = { interval: 2 };
const HAND = [300, 760] as const, THERE = [620, 420] as const;

/** Pull a card out of the hand to there, and let go. What was made of it; what it said meanwhile that letting go would do, at the card or, at
 * the end of a line, at the creature; and what else the creature offered. */
async function drop(card: string, on: string, where: Where) {
  const from = document.querySelector(`.t-hand-card[data-thing="${card}"]`)!;
  lies = from;
  pointer(from, 'pointerdown', HAND);
  lies = document.querySelector('.kin');
  pointer(lies!, 'pointermove', [400, 300]);
  await waitFor(() => expect(document.querySelector('.t-play')).toHaveAttribute('data-holding'), SOON);
  const at = lies = under(on, where);
  fireEvent.pointerEnter(at);
  fireEvent.pointerOver(at);
  pointer(at, 'pointermove', THERE);
  const verbs = [...document.querySelectorAll('.kin-spot .kin-verb')], lets = document.querySelector<HTMLElement>('.kin')!.dataset.lets;
  const says = [...(lets ? [{ feed: 'Feed', play: 'Play', lay: 'Lay' }[lets]!] : []), ...verbs.filter((e) => e.hasAttribute('data-on')).map((e) => e.textContent!)];
  const else_ = verbs.filter((e) => !e.hasAttribute('data-on')).map((e) => e.textContent!);
  pointer(at, 'pointerup', THERE);
  await act(async () => { await new Promise((ok) => setTimeout(ok, 0)); });
  fireEvent.keyDown(document.body, { key: 'Escape' });
  await waitFor(() => expect(document.querySelector('.t-play')).not.toHaveAttribute('data-holding'), SOON);
  const made = sent.shift();
  expect(sent).toEqual([]);
  return { made: made?.split(':')[0] ?? null, says, else_, note: document.querySelector('.t-note')?.textContent ?? null };
}

/** A charm or a place that can be played and asks for nobody. */
const aimless = (held: Held[string]) => held.moves.some(([, kind, placement, targets, , why_not]) => kind === 'play' && why_not === null && placement === null && !targets.length);

const CREATURES = { some: ['x0', 'y00', 'y01'], none: ['x0'], full: ['x0', 'y03'] };
const HAND_OF = 6; // so many cards at a time: a hand of all of them is slow to draw
const FED = 'You have fed this turn';

describe.each(['some', 'none', 'full'] as const)('with %s on the bench', (bench) => {
  /** What each card does, let go there, before and after its side has fed. */
  const both: Record<string, Awaited<ReturnType<typeof drop>>[]> = {};
  it.each(['not fed', 'fed'])('a card does on a creature what it says: %s', async (fed) => {
    const name = `${bench}, ${fed}`, cards = Object.keys(all[name]).filter((card) => all[name][card].moves.some((m) => m[5] === null)); // else it is not taken up
    for (const [n, card] of cards.entries()) {
      if (n % HAND_OF === 0) {
        cleanup();
        await sit(name, cards.slice(n, n + HAND_OF));
      }
      for (const id of CREATURES[bench]) {
        const cups = await drop(card, id, 'cups'), body = await drop(card, id, 'body');
        expect([card, id, cups.made]).toEqual([card, id, fed === 'fed' ? null : 'feed']);
        if (aimless(all[name][card])) expect([card, id, body.made]).toEqual([card, id, 'play']);
        if (body.made === 'play') expect([card, id, body.says, body.else_]).toEqual([card, id, ['Play'], ['Feed']]);
        if (cups.made === 'feed') expect([card, id, cups.says]).toEqual([card, id, ['Feed']]);
        (both[`${card} on ${id}`] ??= []).push(body);
      }
      // An aimed charm says it at one of theirs as well: that was the one place where letting go did something without a word (2026-12-24).
      const theirs = all[name][card].moves.filter(([, kind, , targets, , why_not]) => kind === 'play' && why_not === null && targets.join() === 'x1').length; // several: it asks for what
      if (theirs) expect([card, await drop(card, 'x1', 'body')]).toMatchObject([card, { made: theirs > 1 ? null : 'play', says: ['Play'] }]);
      const wall = await drop(card, '', 'wall');
      if (bench === 'none') expect([card, wall.made]).not.toEqual([card, 'feed']); // the only one there is to feed
      if (!aimless(all[name][card])) continue;
      expect([card, wall.made, wall.says]).toEqual([card, 'play', ['Play']]);
      for (const [on, where] of [['', 'frame'], ['x1', 'body']] as const) expect([card, on, await drop(card, on, where)]).toMatchObject([card, on, { made: 'play', says: ['Play'] }]);
    }
  }, 120_000);

  it('the same drop is never two different acts', () => {
    expect(Object.keys(both).length).toBeGreaterThan(9);
    for (const [what, [before, after]] of Object.entries(both)) if (after?.made && before.made) expect([what, after.made]).toEqual([what, before.made]);
  });
});

it('every place aims at nobody', () => {
  for (const [name, held] of Object.entries(all)) for (const [id, { card, moves }] of Object.entries(held)) if (card.kind === 'place') expect([name, id, aimless({ card, moves })]).toEqual([name, id, true]);
});

it('Hold Fast is played over either creature and fed to its cups, and says why not once one has fed', async () => {
  await sit('some, fed', ['holdfast']);
  expect(await drop('holdfast', 'x0', 'body')).toMatchObject({ made: 'play' });
  expect(await drop('holdfast', 'x0', 'cups')).toMatchObject({ made: null, note: FED });
  expect(await drop('holdfast', 'y00', 'body')).toMatchObject({ made: 'play' });
  expect(await drop('holdfast', 'y00', 'cups')).toMatchObject({ made: null, note: FED });
});

it('its cups are fed and are never the creature itself, also where their light reaches below the place where one feeds', async () => {
  await sit('some, not fed', ['bargain'], { cards: { y00: { ...creature('y00', 'small'), lights: ['ember'] } } });
  const passed = () => { let e = document.querySelector('[data-thing=y00] .kin-cup i'); while (e && getComputedStyle(e).pointerEvents !== 'none') e = e.parentElement; return e !== null; }, wood = document.querySelector('.kin')!;
  expect(passed()).toBe(false); // it is pointed at as the creature is
  lies = document.querySelector('.t-hand-card[data-thing=bargain]');
  pointer(lies!, 'pointerdown', HAND);
  lies = wood;
  pointer(wood, 'pointermove', [400, 300]);
  await waitFor(() => expect(document.querySelector('.t-play')).toHaveAttribute('data-holding'), SOON);
  expect(passed()).toBe(true);
});

it('the card of a creature is fed to the creature it is let go on, wherever on it, and laid beside those who sit there: the word for it stands at the card', async () => {
  await sit('some, not fed', ['twiglet']);
  for (const on of ['x0', 'y00']) for (const where of ['body', 'cups'] as const) expect(await drop('twiglet', on, where)).toMatchObject({ made: 'feed', says: ['Feed'] });
  expect(await drop('twiglet', '', 'bench')).toMatchObject({ made: 'lay', says: ['Lay'] });
  cleanup();
  await sit('some, fed', ['twiglet']);
  expect(await drop('twiglet', 'y00', 'body')).toMatchObject({ made: null, note: FED });
  expect(await drop('twiglet', '', 'bench')).toMatchObject({ made: 'lay', says: ['Lay'] });
});

it('Lamplighter asks whom it lights only where there are two', async () => {
  await sit('none, not fed', ['lamplighter']);
  expect(await drop('lamplighter', '', 'bench')).toMatchObject({ made: 'lay' });
  cleanup();
  await sit('some, not fed', ['lamplighter']);
  expect(await drop('lamplighter', '', 'bench')).toMatchObject({ made: null, says: ['Lay'] });
});

it.each([['the word on the wall', 'button.kin-verb'], ['with a finger also the shadow under it', 'button.kin-cast']])('%s is pressed itself, for whoever can grow stands before it', async (_, what) => {
  const grown = { ...creature('twinbough', 'grown'), form: 'twinbough', needs: ['leaf', 'sun'] };
  const x0 = { ...creature('x0', 'small'), lights: ['leaf', 'sun'], can_become: [{ form: 'twinbough', name: 'Twinbough', short_of: [], ready: true }] };
  await sit('none, fed', ['temper'], { cards: { x0, twinbough: grown }, moves: [{ id: 'grow:x0:twinbough', label: 'Twiglet grows into Twinbough', kind: 'grow', source: 'x0', targets: [], placement: 'form_twinbough' }] });
  expect(document.querySelector<HTMLElement>('[data-thing=x0] .kin-hit')!.style.clipPath).toContain('polygon'); // past his head one touches the wall
  /** As a browser does it: what is pressed takes the focus, unless it says no to that. */
  const touch = (on: HTMLElement) => {
    const event = (type: string) => new PointerEvent(type, { bubbles: true, cancelable: true, clientX: 620, clientY: 300, button: 0, buttons: type === 'pointerup' ? 0 : 1, pointerType: 'touch', pointerId: 1, isPrimary: true, detail: 1 });
    lies = on;
    fireEvent(on, event('pointerdown'));
    fireEvent(on, event('pointerup'));
    if (fireEvent.mouseDown(on)) act(() => on.focus());
    if (on.isConnected) fireEvent(on, event('click'));
  };
  await act(async () => { await new Promise((ok) => setTimeout(ok, 700)); }); // the button on the wall is not new any more
  touch(document.querySelector<HTMLElement>('.kin-step-in')!);
  await waitFor(() => expect(document.querySelector('button.kin-verb')).toHaveTextContent('Grow'));
  touch(document.querySelector<HTMLElement>(what)!); // the second of two quick ones is not meant for it
  expect(sent).toEqual([]);
  await act(async () => { await new Promise((ok) => setTimeout(ok, 320)); });
  touch(document.querySelector<HTMLElement>(what)!);
  await waitFor(() => expect(sent).toEqual(['grow:x0:twinbough']));
});

it('pressing the finger over a creature with a power takes it up, and the cards it asks for are lit', async () => {
  const power = { kind: 'power', source: 'y00', modes: [0] };
  await sit('some, not fed', ['bellows', 'temper'], {
    cards: { y00: { ...creature('y00', 'small'), powers_left: 1, marks: { power: 'It has a power it has not used this turn' } } },
    moves: ['bellows', 'temper'].map((id) => ({ ...power, id: `power:y00:${id}:0`, label: id, targets: [id] })),
  });
  const finger = document.querySelector('[data-thing=y00] .kin-reach')!;
  lies = finger;
  pointer(finger, 'pointerdown', THERE);
  lies = document.querySelector('.kin');
  pointer(lies!, 'pointermove', [560, 300]);
  await waitFor(() => expect(document.querySelector('.t-play')).toHaveAttribute('data-holding'), SOON);
  expect([...document.querySelectorAll('.t-hand-card[data-can=spot]')].map((e) => (e as HTMLElement).dataset.thing)).toEqual(['bellows', 'temper']);
});

/** "Play" stood on a card one had tapped, and a touch on that word put the card back and opened the pile behind it (2026-12-24). The rest of the
 * card puts it back: a tap on a card never spends it (the owner). */
it.each([
  ['bellows', null, 'play:bellows'], ['bellows', '.kin-spot:has([data-thing=y00]) .kin-mouth .kin-part', 'feed:bellows:y00'], ['twiglet', '.kin-over-bench', 'lay:twiglet'], ['firecracker', null, null],
])('%s, tapped, with %s aimed at: a finger on the word does what it says (%s), and one on the card puts it back', async (card, aim, made) => {
  await sit('some, not fed', [card]);
  const on = document.querySelector<HTMLElement>(`.t-hand-card[data-thing=${card}]`)!, word = () => document.querySelector<HTMLElement>('.kin')!.dataset.lets;
  on.getBoundingClientRect = () => new DOMRect(250, HAND[1] - 14, 100, 134); // the word hangs over its upper edge
  const touch = async (what: Element, at: readonly [number, number]) => {
    lies = what;
    pointer(what, 'pointerdown', at, 'touch');
    pointer(what, 'pointerup', at, 'touch');
    await act(async () => { await new Promise((ok) => setTimeout(ok, 380)); }); // no second one of two quick ones
  };
  const middle = [HAND[0], HAND[1] + 60] as const, holding = () => document.querySelector('.t-play')!.hasAttribute('data-holding') || on.dataset.held === 'tap';
  const aimed = async () => {
    await touch(on, middle);
    if (aim) await touch(document.querySelector(aim)!, THERE);
    expect(sent).toEqual([]);
    expect(word()).toBe(made?.split(':')[0]);
    expect(holding()).toBe(true);
  };
  await aimed();
  await touch(on, middle);
  expect(sent).toEqual([]);
  expect(holding()).toBe(false);
  await aimed();
  await touch(on, HAND);
  expect(sent).toEqual(made ? [made] : []);
});
