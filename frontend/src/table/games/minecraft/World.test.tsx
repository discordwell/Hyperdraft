/** The world's board in the page, on the day a match is opened in the person's own turn. */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { played } from '../../beats';
import { insideOf } from '../../Log';
import MatchPage from '../../Match';
import { fatesOf, zonesOf } from '../../kit/compare';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import { tellingOf } from '../../pace';
import type { Move, Page, Step } from '../../types';
import { SIGNS } from './art';
import { TOLD, usesOf, withSigns } from './signs';
import type { Ground, McBoard, Side } from './board';
import { armored, meets, soonOf } from './beats';
import minecraft from './index';
import { placesOf } from './scene/places';
import { bedPieces } from './scene/stage';
import { rowOf } from './scene/view';
import sound from './sound';
import positions from '../../recorded/minecraft.json';

vi.mock('../../module', async (real) => ({ ...(await real<object>()), loadGame: vi.fn() }));
afterEach(() => vi.unstubAllGlobals());

const ground = (): Ground => ({ depth: 1, gives: { wood: 2 }, gives_deeper: { wood: 3 }, mined: false, mobs: [] });
const side = (id: string, bed: string): Side => ({
  id, health: 20, max_health: 20, oil: 0, oil_limit: 8, materials: { wood: 5, stone: 5, iron: 5, redstone: 0, diamond: 0 }, hand: [], hand_size: 0, library: 9,
  graveyard: [], gear: { weapon: null, armor: null, tool: null }, strike: 1, armor: 0, acted: false, stands: 'home', bed,
  meets: { walks: Array(3).fill(null), climbs: Array(3).fill(null) },
  base: Array.from({ length: 9 }, (_, q) => ({ piece: q === 7 ? bed : null, lit: true })), crafts: { torch: { wood: 1 }, wall: { stone: 2 }, sword: { wood: 1, iron: 2 } },
});
const rest = { name: 'Bed', kind: 'building' as const, health: 6, max_health: 6, lit: true, square: 7, keywords: ['Bed'], says: '', text: '' };
const world: McBoard = {
  turn: 1, active: 'you', clock: { now: 'day', next: 'night', turns_until_next: 4, coming: ['day', 'day', 'day', 'day', 'night', 'night', 'night', 'night'], fog: false, fog_lifts_in: 0, blood_moon: false },
  lanes: ['forest', 'hills', 'cave'].map((name) => ({ name, lit: name !== 'cave', torch: false, you: ground(), foe: ground() })),
  you: side('p1', 't1'), foe: side('p2', 't2'), asked: null, cards: { t1: { ...rest, side: 'you' }, t2: { ...rest, side: 'foe' } },
};
const move = (id: string, more: Partial<Move>): Move => ({
  id, label: id, kind: 'craft', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more,
});
const page: Page = {
  id: 'm1', game: 'minecraft', level: 'hard', decks: { you: { id: 'builder', name: 'Builder' }, foe: { id: 'raider', name: 'Raider' } }, last: 0,
  steps: [{ n: 0, by: null, kind: 'deal', label: '', source: null, targets: [], placement: null, board: world, beats: [], undoes: null }],
  turn: 'you', ask: 'main', undo: { can: false, why: 'Nothing to undo' }, over: null, watch: false, moving: 'you', guest: null,
  moves: [
    ...[0, 1, 2].map((n) => move(`mine${n}`, { kind: 'mine', source: 'p1', placement: `ground${n}` })),
    ...[0, 1, 2].map((n) => move(`hit${n}`, { kind: 'hit', source: 'p1', placement: `base${n}` })),
    ...['lane0', 'lane1', 'lane2', 'sq0', 'sq8'].map((to) => move(`torch-${to}`, { source: 'torch', placement: to })),
    move('sword', { source: 'sword' }), move('end', { kind: 'end_turn' }),
  ],
};

function show(page: Page) {
  vi.mocked(loadGame).mockResolvedValue(minecraft as never);
  markIntro('minecraft');
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(page)));
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
}

async function open(page: Page) {
  show(page);
  await screen.findByLabelText('Craft: Torch');
  await waitFor(() => expect(document.querySelector('[data-thing="torch"]')?.getAttribute('data-can')).toBe('use'));
}

it('everything that can be touched is there when a match opens in your own turn: no list of moves lies over the world', async () => {
  await open(page);
  expect(screen.queryByText('Choose one')).toBeNull();
});

it('a monster that a torch keeps out lights that torch, and no other', async () => {
  const zombie = { name: 'Zombie', kind: 'monster' as const, cost: { wood: 1 }, attack: 2, health: 3, comes: 'dark' as const, keywords: [], says: '', text: '' };
  const board: McBoard = { ...world, lanes: world.lanes.map((l) => ({ ...l, torch: l.name !== 'hills', lit: true })), you: { ...world.you, hand: ['z'], hand_size: 1 }, cards: { ...world.cards, z: zombie } };
  await open({ ...page, steps: [{ ...page.steps[0], board }], moves: [...page.moves, move('no:z', { kind: 'play', source: 'z', targets: ['torch2'], why_not: 'Too bright' })] });
  const lit = () => [...document.querySelectorAll<HTMLElement>('[data-refuses]')].map((e) => e.dataset.place);
  expect(lit()).toEqual([]);
  const card = document.querySelector('[data-thing="z"]')!;
  document.elementFromPoint = () => card;
  for (const type of ['pointerdown', 'pointerup']) fireEvent(card, new PointerEvent(type, { bubbles: true, button: 0, pointerType: 'mouse', pointerId: 1 }));
  await screen.findByText('Too bright'); // on what is read of it, and not a second time beside it
  await waitFor(() => expect(lit()).toEqual(['torch2']));
});

it('who struck last comes out of where it stood to the last page, number and all, and is not there a second time', async () => {
  const golem = { name: 'Iron Golem', kind: 'folk' as const, side: 'you' as const, lane: 'forest', attack: 5, health: 7, max_health: 7, keywords: [], says: '', text: '' };
  const strike = (board: McBoard, by: 'you' | 'foe') => ({
    ...page, last: 1, turn: null, ask: null, moves: [], over: { won: by === 'you', cause: 'health', turns: 1 },
    steps: [{ ...page.steps[0], board }, { ...page.steps[0], n: 1, by, kind: 'strike', label: 'Iron Golem strikes', source: 'g', board }],
  }) as unknown as Page;
  const out = async () => {
    await waitFor(() => expect(document.querySelector('.mc-end')).not.toBeNull(), { timeout: 3000 });
    expect(document.querySelectorAll('.mc-end img')).toHaveLength(0);
    return [...document.querySelectorAll<HTMLElement>('.mc-body[data-out]')].map((e) => e.dataset.thing);
  };
  const cards = { ...world.cards, g: golem, w: { ...golem, name: 'Wolf Pack' } };
  show(strike({ ...world, lanes: world.lanes.map((l, n) => (n ? l : { ...l, you: { ...l.you, mobs: ['g', 'w'] } })), foe: { ...world.foe, health: 0, bed: null }, cards }, 'you'));
  expect(await out()).toEqual(['g']);
  cleanup();
  const inMyBase: McBoard = { ...world, you: { ...world.you, health: 0, base: world.you.base.map((q, n) => (n === 8 ? { ...q, piece: 'g' } : q)) }, cards: { ...cards, g: { ...golem, side: 'foe', lane: null, square: 8 } } };
  show(strike(inMyBase, 'foe'));
  expect(await out()).toEqual(['g']);
});

// Two struck one after another, and the second "−1" lay on the first: one blow was read where there were two (2026-12-24).
it('of two blows on a player the second number takes the place of the first', async () => {
  const seen: string[] = [], there: number[] = [], numbers = () => [...document.querySelectorAll<HTMLElement>('.t-float')];
  new MutationObserver((all) => { for (const n of all.flatMap((m) => [...m.addedNodes])) if (n instanceof HTMLElement && n.matches('.t-float')) { seen.push(n.textContent!); there.push(numbers().length); } }).observe(document.body, { childList: true, subtree: true });
  await open(page);
  const after = { ...world, you: { ...world.you, health: 18 } }, beats = [19, 18].map((left) => ({ is: 'player', side: 'you', n: 1, left }));
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ ...page, last: 1, steps: [{ ...page.steps[0], n: 1, by: 'foe', kind: 'strike', board: after, beats }] })));
  fireEvent.click(document.querySelector('.t-end')!);
  await waitFor(() => expect(seen).toEqual(['−1', '−1']), { timeout: 6000 });
  expect(there).toEqual([1, 1]);
});

it('says of a thing that it is gone when it was destroyed, the Bed too, and not when it went back to a hand', () => {
  const golem = { name: 'Iron Golem', kind: 'folk' as const, attack: 5, health: 7, max_health: 7, keywords: [], says: '', text: '' };
  const before: McBoard = { ...world, lanes: world.lanes.map((l, n) => (n ? l : { ...l, you: { ...l.you, mobs: ['g'] } })), cards: { ...world.cards, g: { ...golem, side: 'you', lane: 'forest' } } };
  const after = (more: Partial<McBoard>): McBoard => ({ ...world, ...more });
  const said = (board: McBoard, ...beats: Record<string, unknown>[]) => insideOf({ ...page.steps[0], n: 1, by: 'foe', kind: 'strike', board, beats } as unknown as Step, before, minecraft as never, page).map((l) => l.says).join('\n');
  const hand = after({ you: { ...world.you, hand: ['g'], hand_size: 1 }, cards: { ...world.cards, g: golem } });
  expect(said(hand, { is: 'hurt', id: 'g', n: 2, left: 5 }, { is: 'home', id: 'g', side: 'you' })).not.toMatch(/gone/i);
  const { t1: _, ...rest } = before.cards;
  const bedless = after({ lanes: before.lanes, you: { ...world.you, bed: null, base: world.you.base.map((q) => ({ ...q, piece: null })) }, cards: rest });
  expect(said(bedless, { is: 'die', id: 't1', name: 'Bed', side: 'you' })).toMatch(/gone: Bed/);
});

it('who is struck strikes back in the same moment, though the core tells it last', () => {
  const mob = (side: 'you' | 'foe', health: number) => ({ name: side, kind: 'folk' as const, side, attack: 3, health, max_health: health, lane: 'hills', keywords: [], says: '', text: '' });
  const stand = (l: Ground, mobs: string[]) => ({ ...l, mobs });
  const before: McBoard = { ...world, lanes: world.lanes.map((l) => (l.name === 'hills' ? { ...l, you: stand(l.you, ['g', 'w']), foe: stand(l.foe, ['z']) } : l)), cards: { ...world.cards, g: mob('you', 3), w: mob('you', 2), z: mob('foe', 2) } };
  const beats = [{ is: 'strike', id: 'g', target: 'z', n: 5 }, { is: 'hurt', id: 'z', n: 2, left: 0 }, { is: 'die', id: 'z' }, { is: 'hurt', id: 't2', n: 3, left: 3 }, { is: 'hurt', id: 'g', n: 3, left: 0 }, { is: 'die', id: 'g' }];
  const [strike, met, fall, on, ...more] = played({ ...page.steps[0], n: 1, by: 'you', kind: 'strike', board: before, beats } as unknown as Step<McBoard>, before, minecraft.beat as never);
  expect(strike.beat).toMatchObject({ kind: 'strike', source: 'g', targets: ['z'], back: 3 });
  expect([met.board.cards.z.health, met.board.cards.g.health]).toEqual([0, 0]);
  expect([(fall.board as McBoard).lanes[1].you.mobs, (fall.board as McBoard).lanes[1].foe.mobs]).toEqual([['w'], []]);
  expect(on.beat).toMatchObject({ kind: 'hurt', targets: ['t2'] });
  expect(more).toEqual([]);
});

it('who blows itself up as it strikes is gone with the blow, and does not come back to fall', () => {
  const creeper = { name: 'Creeper', kind: 'monster' as const, side: 'foe' as const, attack: 6, health: 1, max_health: 1, lane: 'hills', keywords: [], says: '', text: '' };
  const before: McBoard = { ...world, lanes: world.lanes.map((l) => (l.name === 'hills' ? { ...l, you: { ...l.you, mobs: ['g', 'w'] }, foe: { ...l.foe, mobs: ['c'] } } : l)), cards: { ...world.cards, c: creeper, g: { ...creeper, side: 'you', health: 3 }, w: { ...creeper, side: 'you', health: 2 } } };
  const beats = [{ is: 'strike', id: 'c', target: 'you', n: 6 }, { is: 'player', side: 'you', n: 6, left: 14 }, { is: 'hurt', id: 'c', n: 1, left: 0 }, { is: 'die', id: 'c' }, { is: 'hurt', id: 'g', n: 2, left: 1 }, { is: 'hurt', id: 'w', n: 2, left: 0 }, { is: 'die', id: 'w' }];
  const [strike, met, fall, ...more] = played({ ...page.steps[0], n: 1, by: 'foe', kind: 'strike', board: before, beats } as unknown as Step<McBoard>, before, minecraft.beat as never);
  expect(strike.beat).toMatchObject({ kind: 'strike', source: 'c' });
  expect([(met.board as McBoard).you.health, (met.board as McBoard).lanes[1].foe.mobs]).toEqual([14, []]);
  expect([met.board.cards.g.health, met.board.cards.w.health]).toEqual([1, 0]); // and it takes in all who stand there
  expect((fall.board as McBoard).lanes[1].you.mobs).toEqual(['g']);
  expect(more).toEqual([]);
});

it('all who stand in the light when the day comes burn at once', () => {
  const zombie = { name: 'Zombie', kind: 'monster' as const, side: 'foe' as const, attack: 2, health: 3, max_health: 3, lane: 'hills', keywords: [], says: '', text: '' };
  const before: McBoard = { ...world, lanes: world.lanes.map((l) => (l.name === 'hills' ? { ...l, foe: { ...l.foe, mobs: ['a', 'b', 'c'] } } : l)), cards: { ...world.cards, a: zombie, b: zombie, c: zombie } };
  const beats = ['a', 'b', 'c'].flatMap((id) => [{ is: 'burn', id }, { is: 'die', id }]);
  const [burn, fall, ...more] = played({ ...page.steps[0], n: 1, by: 'foe', kind: 'end_turn', board: before, beats } as unknown as Step<McBoard>, before, minecraft.beat as never);
  expect(burn.beat).toMatchObject({ kind: 'burn', targets: ['a', 'b', 'c'] });
  expect((fall.board as McBoard).lanes[1].foe.mobs).toEqual([]);
  expect(more).toEqual([]);
  const hail = [{ is: 'hurt', id: 'a', n: 3, left: 0 }, { is: 'die', id: 'a' }, { is: 'hurt', id: 'b', n: 1, left: 2 }, { is: 'hurt', id: 'c', n: 3, left: 0 }, { is: 'die', id: 'c' }];
  const [hurt, falls, ...rest] = played({ ...page.steps[0], n: 1, by: 'you', kind: 'mine', board: before, beats: hail } as unknown as Step<McBoard>, before, minecraft.beat as never);
  expect(['a', 'b', 'c'].map((id) => hurt.board.cards[id].health)).toEqual([0, 2, 0]); // and so it is with all that falls on a whole lane
  expect((falls.board as McBoard).lanes[1].foe.mobs).toEqual(['b']);
  expect(rest).toEqual([]);
});

it('who does something as it comes stands there before it does it, your own too', () => {
  const mob = (side: 'you' | 'foe', health: number) => ({ name: side, kind: 'monster' as const, side, attack: 6, health, max_health: 6, lane: 'hills', keywords: [], says: '', text: '' });
  const before: McBoard = { ...world, lanes: world.lanes.map((l) => (l.name === 'hills' ? { ...l, foe: { ...l.foe, mobs: ['z'] } } : l)), you: { ...world.you, hand: ['d', 'e'] }, cards: { ...world.cards, z: mob('foe', 3) } };
  const then: McBoard = { ...before, cards: { ...before.cards, d: mob('you', 6) } };
  const told = (...beats: Record<string, unknown>[]) => played({ ...page.steps[0], n: 1, by: 'you', kind: 'play', source: 'd', board: then, beats } as unknown as Step<McBoard>, before, minecraft.beat as never);
  const comes = { is: 'come', id: 'd', side: 'you', place: 'lane1' };
  const [come, hurt] = told(comes, { is: 'hurt', id: 'z', n: 2, left: 1 });
  expect([(come.board as McBoard).lanes[1].you.mobs, (come.board as McBoard).you.hand, come.board.cards.z.health]).toEqual([['d'], ['e'], 3]);
  expect(hurt.board.cards.z.health).toBe(1);
  expect(told(comes)).toEqual([]); // and who only comes is there at once
});

it('the Warden roars before its blow, as it comes and as it strikes, and nothing falls harder', () => {
  const mob = (name: string, side: 'you' | 'foe') => ({ name, kind: 'monster' as const, side, attack: 6, health: 6, max_health: 6, lane: 'hills', keywords: [], says: '', text: '' });
  const stands = (mobs: string[]): McBoard => ({ ...world, lanes: world.lanes.map((l) => (l.name === 'hills' ? { ...l, you: { ...l.you, mobs }, foe: { ...l.foe, mobs: ['z'] } } : l)), cards: { ...world.cards, z: mob('Zombie', 'foe'), ...(mobs.length && { w: mob('Warden', 'you') }) } });
  const heard = (kind: string, before: McBoard, beats: Record<string, unknown>[]) => {
    const step = { ...page.steps[0], n: 1, by: 'you', kind, source: 'w', board: stands(['w']), beats } as unknown as Step<McBoard>;
    let was = before;
    return played(step, before, minecraft.beat as never).map(({ beat, board: after }) => {
      const cues = sound.hears({ is: 'beat', step, beat, before: was, after: after as McBoard, theirs: false, usual: [] });
      was = after as McBoard;
      return cues?.map((c) => c.voice);
    });
  };
  const hurt = { is: 'hurt', id: 'z', n: 2, left: 4 };
  const [comes, all] = heard('play', stands([]), [{ is: 'come', id: 'w', side: 'you', place: 'lane1' }, hurt]);
  expect([comes, all]).toEqual([expect.arrayContaining(['roar']), ['slam']]);
  const [strikes, met] = heard('strike', stands(['w']), [{ is: 'strike', id: 'w', target: 'z', n: 6 }, hurt]);
  expect([strikes, met]).toEqual([expect.arrayContaining(['roar']), ['slam']]);
});

it('a Bed that breaks is gone up to as the blow begins, and the world stands still for half a second before the rest of that blow is told', () => {
  const golem = { name: 'Iron Golem', kind: 'folk' as const, attack: 5, health: 7, max_health: 7, lane: 'hills', keywords: [], says: '', text: '' };
  const wall = { name: 'Wall', kind: 'block' as const, side: 'you' as const, health: 1, max_health: 4, square: 1, keywords: [], says: '', text: '' };
  for (const by of ['foe', 'you'] as const) {
    const [who, bed] = by === 'foe' ? ['you', 't1'] as const : ['foe', 't2'] as const, walled = by === 'foe';
    const before: McBoard = {
      ...world, lanes: world.lanes.map((l) => (l.name === 'hills' ? { ...l, [by]: { ...l[by], mobs: ['g'] } } : l)), cards: { ...world.cards, g: { ...golem, side: by }, w: wall },
      ...(walled && { you: { ...world.you, base: world.you.base.map((s, q) => (q === 1 ? { ...s, piece: 'w' } : s)) } }),
    };
    const beats = [{ is: 'strike', id: 'g', target: 'base', n: 5 }, ...(walled ? [{ is: 'hurt', id: 'w', n: 1, left: 0 }, { is: 'die', id: 'w' }] : []), { is: 'hurt', id: bed, n: 2, left: 0 }, { is: 'die', id: bed }, { is: 'player', side: who, n: 2, left: 18 }];
    const step = { ...page.steps[0], n: 1, by, kind: 'strike', source: 'g', board: before, beats };
    const told = tellingOf([{ ...page.steps[0], board: before }, step] as unknown as Step[], 1, minecraft as never, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 });
    const all = told.inside.map(({ beat }) => beat), last = all.length - 1;
    expect(all.map((b) => !!b.bed)).toEqual([...Array(last).fill(true), false]); // and with the rest of the blow time goes on
    expect(all.map((b) => !!b.breaks)).toEqual(all.map((_, i) => i === last - 1));
    expect(all[0].bed).toEqual({ who, q: 7 });
    expect(all.map((b) => b.drives ?? null)).toEqual(all.map((_, i) => (walled && i === 2 ? 'g' : null))); // past what stood in the way, into the Bed
    expect(told.beats[last - 1] * 1300).toBeGreaterThan(600);
    expect((told.inside[last - 1].board as McBoard)[who].bed).toBeNull();
  }
});

it('whoever falls for good is gone up to as the blow begins, falls when the world has stood still, and is heard to fall then; who wakes in a Bed has none of it', () => {
  const golem = { name: 'Iron Golem', kind: 'folk' as const, attack: 5, health: 7, max_health: 7, lane: 'hills', keywords: [], says: '', text: '' };
  for (const by of ['foe', 'you'] as const) for (const wakes of [false, true]) {
    const who = by === 'foe' ? 'you' as const : 'foe' as const;
    const before: McBoard = {
      ...world, lanes: world.lanes.map((l) => (l.name === 'hills' ? { ...l, [by]: { ...l[by], mobs: ['g'] } } : l)), cards: { ...world.cards, g: { ...golem, side: by } },
      [who]: { ...world[who], health: 2, bed: wakes ? world[who].bed : null },
    };
    const after: McBoard = { ...before, [who]: { ...before[who], health: wakes ? 10 : 0, bed: null } };
    const beats = [{ is: 'strike', id: 'g', target: 'base', n: 5 }, { is: 'player', side: who, n: 5, left: 0 }, ...(wakes ? [{ is: 'wake', side: who, now: 10 }] : [])];
    const step = { ...page.steps[0], n: 1, by, kind: 'strike', source: 'g', board: after, beats };
    const told = tellingOf([{ ...page.steps[0], board: before }, step] as unknown as Step[], 1, minecraft as never, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 });
    const [strikes, met] = told.inside.map(({ beat }) => beat);
    expect([strikes.ends, met.ends, !!met.last]).toEqual(wakes ? [undefined, undefined, false] : [who, who, true]);
    if (wakes) continue;
    const heard = sound.hears({ is: 'beat', step: step as never, beat: met, before, after, theirs: by === 'foe', usual: [] })!;
    expect(heard.map((c) => c.voice)).toEqual([by === 'foe' ? 'hurt' : 'slam', 'last']);
    const still = (heard[1].after ?? 0) * 1000, lasts = told.beats[1] * 1300;
    expect(still).toBeGreaterThan(400);
    expect(lasts - still).toBeGreaterThan(800); // time to fall and lie there
    expect(lasts).toBeLessThan(1500);
  }
});

it('whom a Skinwalker becomes takes one press of the mouse, and a finger sees first what comes of it', async () => {
  const mob = (name: string, side: 'you' | 'foe') => ({ name, kind: 'monster' as const, side, attack: 2, health: 3, max_health: 3, lane: 'hills', keywords: [], says: '', text: '' });
  const board: McBoard = {
    ...world, asked: { seat: 'you', by: 'Skinwalker', options: ['z', 's'] }, cards: { ...world.cards, s: mob('Skinwalker', 'you'), z: mob('Zombie', 'foe') },
    lanes: world.lanes.map((l) => (l.name === 'hills' ? { ...l, you: { ...l.you, mobs: ['s'] }, foe: { ...l.foe, mobs: ['z'] } } : l)),
  };
  for (const [pointerType, presses] of [['mouse', 1], ['touch', 0]] as const) {
    show({ ...page, ask: 'choose', steps: [{ ...page.steps[0], board }], moves: [move('choose:z', { kind: 'choose', targets: ['z'] }), move('choose:s', { kind: 'choose' })] });
    const sent: string[] = [], served = globalThis.fetch;
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (url.endsWith('/move')) sent.push(String(init!.body));
      return url.endsWith('/preview') ? new Response(JSON.stringify({ ok: true, sure: true, board })) : served(url, init);
    });
    await waitFor(() => expect(document.querySelector('[data-thing="z"]')).not.toBeNull());
    const zombie = document.querySelector('[data-thing="z"]')!;
    document.elementFromPoint = () => zombie;
    await new Promise((r) => setTimeout(r, 700)); // the question has been seen
    for (const type of ['pointerdown', 'pointerup']) fireEvent(zombie, new PointerEvent(type, { bubbles: true, button: 0, pointerType, pointerId: 1 }));
    await new Promise((r) => setTimeout(r, 200));
    expect(sent.filter((body) => body.includes('choose:z'))).toHaveLength(presses);
    cleanup();
  }
});

it('they put up torches in one row, a quarter of a second apart, and it is seen who throws them', () => {
  const torch = { name: 'Torch', kind: 'building' as const, health: 1, max_health: 1, side: 'foe' as const, lit: true, keywords: [], says: '', text: '' };
  const steps = [0, 2, 3, 5].reduce<Step<McBoard>[]>((all, q, i) => {
    const { board } = all[i], id = `t1${i}`;
    const next = { ...board, foe: { ...board.foe, base: board.foe.base.map((s, k) => (k === q ? { ...s, piece: id } : s)) }, cards: { ...board.cards, [id]: torch } };
    return [...all, { ...page.steps[0], n: i + 1, by: 'foe', kind: 'craft', source: 'torch', placement: `sq${q}`, board: next, beats: [{ is: 'come', id, name: 'Torch', side: 'foe', place: `foe${q}` }] } as unknown as Step<McBoard>];
  }, [{ ...page.steps[0] } as unknown as Step<McBoard>]);
  let waited = 0;
  const each = steps.slice(1).map((_, i) => {
    const told = tellingOf(steps, i + 1, minecraft as never, { others: (s) => s?.by === 'foe', read: () => true, waited });
    const lasts = told.before + told.stands + told.beats.reduce((a, b) => a + b, 0);
    waited += lasts;
    expect(told.inside.map(({ beat }) => beat.source)).toEqual(['p2']);
    return lasts * 1300;
  });
  for (const ms of each.slice(1)) {
    expect(ms).toBeGreaterThan(180);
    expect(ms).toBeLessThan(290);
  }
});

it('a heart without a Bed has a crack, and one with a Bed has none', async () => {
  await open({ ...page, steps: [{ ...page.steps[0], board: { ...world, foe: { ...world.foe, bed: null } } }] });
  expect([...document.querySelectorAll<HTMLElement>('.mc-life:has(.mc-heart[data-broken])')].map((e) => e.dataset.who)).toEqual(['foe']);
});

it('a Bed flies into its own colours, blue on your side and red on theirs', () => {
  const [blue, red] = (['you', 'foe'] as const).map((who) => bedPieces(who, 36).filter((hex) => Math.max(hex >> 16, hex & 255) > 1.6 * Math.min(hex >> 16, hex & 255) && Math.abs((hex >> 16) - (hex & 255)) > 90).map((hex) => ((hex & 255) > hex >> 16 ? 'blue' : 'red')));
  expect(new Set(blue)).toEqual(new Set(['blue']));
  expect(new Set(red)).toEqual(new Set(['red']));
});

it('a blow of theirs at you is on its way as long as one at your mob, however long their turn has been', () => {
  const mob = { name: 'Iron Golem', kind: 'folk' as const, side: 'foe' as const, attack: 5, health: 7, max_health: 7, lane: 'hills', keywords: [], says: '', text: '' };
  const before: McBoard = { ...world, lanes: world.lanes.map((l) => (l.name === 'hills' ? { ...l, foe: { ...l.foe, mobs: ['g'] } } : l)), cards: { ...world.cards, g: mob } };
  const beats = [{ is: 'strike', id: 'g', target: 'you', n: 5 }, { is: 'player', side: 'you', n: 5, left: 15 }];
  const steps = [{ ...page.steps[0], board: before }, { ...page.steps[0], n: 1, by: 'foe', kind: 'strike', source: 'g', targets: ['p1'], board: { ...before, you: { ...before.you, health: 15 } }, beats }] as unknown as Step[];
  const wait = (waited: number) => tellingOf(steps, 1, minecraft as never, { others: (s) => s?.by === 'foe', read: () => true, waited }).beats[0];
  expect(wait(12)).toBeGreaterThan(0.25);
});

it('a card in the hand of a phone says each kind it costs once, with how many of it, and marks what there is too little of', async () => {
  const wither = { name: 'Wither', kind: 'monster' as const, cost: { iron: 2, redstone: 2 }, attack: 5, health: 5, keywords: ['Flies'], says: '', text: '' };
  const you = { ...world.you, hand: ['w'], hand_size: 1, materials: { wood: 0, stone: 0, iron: 1, redstone: 2, diamond: 0 } };
  await open({ ...page, steps: [{ ...page.steps[0], board: { ...world, you, cards: { ...world.cards, w: wither } } }] });
  const kinds = [...document.querySelectorAll<HTMLElement>('[data-thing="w"] .mc-kind')];
  expect(kinds.map((k) => [k.querySelector('img')!.alt, k.textContent, k.dataset.short !== undefined])).toEqual([['iron', '2', true], ['redstone', '2', false]]);
  const said = () => minecraft.says!(wither as never, 'hand'); // its name is not on it there, so it is told with the words
  vi.stubGlobal('innerWidth', 390);
  expect(said()).toEqual([]);
  vi.stubGlobal('innerWidth', 1728);
  vi.stubGlobal('innerHeight', 934);
  expect(said()).toEqual(['name']);
});

it('a square of a base says whether monsters can come there, and one that is built on is what stands there', async () => {
  const base = world.you.base.map((square, q) => ({ ...square, lit: q !== 0 && q !== 7 }));
  const board: McBoard = { ...world, clock: { ...world.clock, now: 'night', next: 'day' }, you: { ...world.you, base } };
  await open({ ...page, steps: [{ ...page.steps[0], board }] });
  const says = (q: number) => document.querySelector<HTMLElement>(`[data-place="sq${q}"]`)!.dataset.say;
  expect(says(0)).toMatch(/^Dark and empty: a monster of theirs can come here\./);
  expect(says(1)).toMatch(/^Lit: no monster can come here\./);
  expect(says(7)).toBeUndefined();
});

it('the heart and the red corners go by the rules, and not by what happens to stand there', async () => {
  const zombie = { name: 'Sleep-Stealer', kind: 'monster' as const, side: 'foe' as const, attack: 2, health: 3, max_health: 3, inside: true, square: 5, keywords: [], says: '', text: '' };
  const golem = { ...zombie, name: 'Iron Golem', side: 'you' as const, inside: false, square: undefined, lane: 'forest', guards: true };
  const board: McBoard = {
    ...world, cards: { ...world.cards, s: zombie, g: golem }, lanes: world.lanes.map((l, n) => (n ? l : { ...l, you: { ...l.you, mobs: ['g'] } })),
    you: { ...world.you, stands: 'cave', open: false, kept_awake_by: 5, base: world.you.base.map((q, n) => (n === 5 ? { ...q, piece: 's' } : q)) },
    foe: { ...world.foe, stands: 'hills', open: true },
  };
  await open({ ...page, steps: [{ ...page.steps[0], board }] });
  const says = (at: string) => document.querySelector<HTMLElement>(at)!.dataset.say;
  expect(says('[data-thing=p1]')).toMatch(/guards you here/);
  expect(says('[data-thing=p2]')).toMatch(/you can strike them here/);
  const heart = (who: string) => document.querySelector<HTMLElement>(`.mc-life[data-who=${who}] .mc-heart`)!;
  expect([heart('you').dataset.broken, heart('foe').dataset.broken]).toEqual(['', undefined]);
  expect(heart('you').dataset.say).toMatch(/Sleep-Stealer .* at 0 you lose/);
});

it('what the plate under a mob says is the first of what is told of it, once', () => {
  const golem = { name: 'Iron Golem', kind: 'folk' as const, side: 'you' as const, lane: 'forest', attack: 5, health: 3, max_health: 7, keywords: ['Reach'], says: 'Guards.', text: '' };
  const told = (more: object) => minecraft.about!({ ...golem, ...more } as never, 'g', world as never);
  expect(told({}).line).toMatch(/^Attack 5, health 3 of 7/);
  expect(told({ tired: true })).toMatchObject({ line: expect.stringMatching(/^Tired · Attack 5/), terms: ['Tired', 'Reach'] });
  expect(told({ tired: true, frozen: true })).toMatchObject({ line: expect.stringMatching(/^Frozen · Attack 5/), terms: ['Frozen', 'Reach'] });
  for (const word of ['Tired', 'Frozen']) expect(minecraft.terms![word]).toBeTruthy();
  expect(told({ side: undefined, lane: undefined }).line).not.toMatch(/Attack/); // in the hand its face says it
  expect(told({ name: 'Torch', kind: 'block', keywords: ['Glows'] }).line).toBe('Block');
  expect(told({ side: 'foe', says: 'You draw a card.', across: 'They draw a card.' }).text).toBe('They draw a card.'); // one of theirs speaks to you who read it
});

it('no two signs look alike without their colour', () => {
  const squares = (of: string) => new Set(SIGNS[of].flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [y * 20 + x] : []))));
  const apart = (a: Set<number>, b: Set<number>) => Math.min(...[-20, 0, 20].flatMap((dy) => [-1, 0, 1].map((dx) => {
    const both = [...a].filter((n) => b.has(n + dx + dy)).length;
    return 1 - both / (a.size + b.size - both);
  })));
  const all = Object.keys(SIGNS).filter((of) => of !== 'Oil'); // it is the drop
  const alike = all.flatMap((a, i) => all.slice(i + 1).filter((b) => apart(squares(a), squares(b)) < 0.25).map((b) => `${a} ${b}`));
  expect(alike).toEqual([]);
});

it('the wiki draws every sign of the table, and leaves the words of a sentence', () => {
  const all = render(<>{Object.keys(TOLD).map((name) => <p key={name}>{withSigns(`{${name}}`)}</p>)}</>).container;
  expect([...all.querySelectorAll('p')].filter((p) => !p.querySelector('.mc-told > *'))).toEqual([]);
  expect(new Set([...all.querySelectorAll<SVGElement>('[data-sign]')].map((e) => e.dataset.sign))).toEqual(new Set(Object.keys(SIGNS)));
  expect(render(<>{withSigns('Then {nap}it is tired, {gold}or not.')}</>).container.textContent).toBe('Then 2it is tired, 2or not.');
  expect(render(<>{withSigns('1 wood, 2 iron')}</>).container.querySelectorAll('.mc-kind')).toHaveLength(2);
  expect(withSigns('Mine it: 3 wood')).toBe('Mine it: 3 wood');
  expect(render(<>{usesOf('Wolf Pack')}</>).container.querySelectorAll('[data-sign=Quick]')).toHaveLength(1);
  expect(usesOf('Wall')).toBeUndefined();
});

it('the hour and the fog are a sign and a number each, and say what they count', async () => {
  const board: McBoard = { ...world, clock: { ...world.clock, turns_until_next: 1, fog: true, fog_lifts_in: 2 } };
  await open({ ...page, steps: [{ ...page.steps[0], board }] });
  expect([...document.querySelectorAll('.mc-clock')].map((e) => [e.querySelector('svg')!.dataset.sign, e.textContent, e.getAttribute('aria-label')])).toEqual([['moon', '1', 'Night in 1 turn'], ['fog', '2', 'Fog, for 2 turns']]);
});

it('whatever is drawn round the board says what it means, and the stone is a sign of its own on the card that lies on it', async () => {
  const lost = { name: 'Zombie', kind: 'monster' as const, attack: 2, health: 3, keywords: [], says: '', text: '' };
  const board: McBoard = { ...world, you: { ...world.you, oil: 3 }, foe: { ...world.foe, hand_size: 3, library: 23, graveyard: ['l'] }, cards: { ...world.cards, l: lost } };
  await open({ ...page, steps: [{ ...page.steps[0], board }] });
  const mute = [...document.querySelectorAll<HTMLElement>('.mc .mc-niche:not([data-thing]), .mc .mc-gives, .mc .mc-clock, .mc .mc-heart, .mc .mc-count, .mc .mc-stone, .mc .mc-figure, .mc .t-pile:not(.mc-grave), .mc .mc-square')]
    .filter((e) => !e.dataset.say && !e.querySelector('[data-thing]'));
  expect(mute.map((e) => e.outerHTML)).toEqual([]);
  expect(document.querySelector('.mc-oil')!.getAttribute('aria-label')).toBe('Your oil: 3 of 8');
  const stone = document.querySelector<HTMLElement>('.mc-foe .mc-stone')!;
  expect(stone.closest('[data-look]')).not.toBeNull();
  expect([stone.dataset.ownTouch, stone.getAttribute('aria-label')]).toEqual(['', 'Their graveyard: 1']);
  expect(document.querySelector<HTMLElement>('.mc-purse[data-who=you] [data-of=iron]')!.dataset.say).toMatch(/^Mined in the cave.* An Iron Sword costs 2 of it\.$/);
});

/** The first ten minutes of a new player, 2026-12-24: "both mobs of a lane changed places" when one of them had struck. */
it('the mobs of a lane keep their places when one of them has struck, and are drawn there', () => {
  const mob = (tired: boolean) => ({ name: 'Zombie', kind: 'monster' as const, side: 'you' as const, lane: 'hills', attack: 2, health: 3, max_health: 3, tired, keywords: [], says: '', text: '' });
  const places = placesOf(1728, 894);
  const row = (...tired: string[]) => {
    const board: McBoard = { ...world, lanes: world.lanes.map((l, n) => (n === 1 ? { ...l, you: { ...l.you, mobs: ['a', 'b', 'c'] } } : l)), cards: { ...world.cards, ...Object.fromEntries(['a', 'b', 'c'].map((id) => [id, mob(tired.includes(id))])) } };
    return rowOf(board, places, 'you', 1).mobs;
  };
  expect(row('b')).toEqual(row());
  expect(row('c', 'a')).toEqual(row());
});

/** The mouse at a point where `el` lies uppermost. */
function click(el: Element, x: number, y: number) {
  document.elementFromPoint = () => el;
  const at = { bubbles: true, cancelable: true, button: 0, pointerType: 'mouse', pointerId: 1, clientX: x, clientY: y };
  fireEvent(el, new PointerEvent('pointerdown', at));
  fireEvent(window, new PointerEvent('pointerup', at));
}

/** The first ten minutes of a new player, 2026-12-24: red corners lay under a player out of reach, and a click there moved the mob to another lane. */
it('what falls in a base has a skull, and what stands behind it has no sign, though both are met by a strike', () => {
  const wall = { name: 'Wall', kind: 'block' as const, side: 'foe' as const, health: 4, max_health: 4, square: 1, keywords: [], says: '', text: '' };
  for (const { board } of positions as unknown as { board: McBoard }[]) for (const who of ['you', 'foe'] as const) {
    const zones = zonesOf(board);
    for (const { piece } of board[who].base) if (piece && piece !== board[who].bed) expect(zones.get(piece)).toMatch(new RegExp(`^${who}\\.base`));
  }
  const before: McBoard = {
    ...world, you: { ...world.you, meets: { walks: [null, 1, null], climbs: [null, 7, null] } }, cards: { ...world.cards, w: wall },
    foe: { ...world.foe, base: world.foe.base.map((s, q) => (q === 1 ? { ...s, piece: 'w' } : s)) },
  };
  const after: McBoard = { ...world, you: { ...world.you, meets: { walks: [null, 7, null], climbs: [null, 7, null] } } };
  expect([...fatesOf(before, after, minecraft.dies)].map(([id, fate]) => [id, fate.kind])).toEqual([['w', 'dies']]);
});

it('an event of theirs says over whom it is aimed at what it does, while it is held up', () => {
  const golem = { name: 'Iron Golem', kind: 'folk' as const, side: 'you' as const, attack: 5, health: 7, max_health: 7, lane: 'hills', keywords: [], says: '', text: '' };
  const event = (name: string) => ({ name, kind: 'event' as const, keywords: [], says: '', text: '' });
  const before: McBoard = { ...world, cards: { ...world.cards, g: golem }, lanes: world.lanes.map((l) => (l.name === 'hills' ? { ...l, you: { ...l.you, mobs: ['g'] } } : l)) };
  const step = (name: string, after: McBoard, targets = ['g']) => ({ ...page.steps[0], n: 1, by: 'foe', kind: 'play', source: 'e', targets, board: { ...after, cards: { ...after.cards, e: event(name) }, foe: { ...after.foe, graveyard: ['e'] } } }) as unknown as Step<McBoard>;
  const weak = { ...before, cards: { ...before.cards, g: { ...golem, attack: 3, health: 5 } } };
  const hurt = soonOf(before, step('Disfigure', weak))!;
  expect([hurt.fate('g'), hurt.change('g.attack')?.to, hurt.change('g.health')?.to]).toEqual([null, 3, 5]);
  const { g: _, ...rest } = before.cards, gone = { ...before, cards: rest, lanes: world.lanes };
  const dead = soonOf(before, step('Putrefy', gone as McBoard))!;
  expect([dead.fate('g')?.kind, dead.change('g.health')]).toEqual(['dies', null]);
  expect(soonOf(before, step('Goatman’s Hex', weak, []))).toBeNull(); // aimed at nobody
});

it.each(positions.map((p, n) => [n, p] as const))('position %i: whatever has corners is struck by a click on it, and whatever a click strikes has corners', async (_, { board, moves }) => {
  const now = { ...page, steps: [{ ...page.steps[0], board }], moves: moves.map((m) => move(m.id, m as Partial<Move>)) } as unknown as Page;
  const at = board as unknown as McBoard, foe = at.foe.id;
  const sent: string[] = [];
  show(now);
  vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => {
    if (init?.method === 'POST' && /move/.test(_url)) sent.push((JSON.parse(init.body as string) as { move: string }).move);
    return new Response(JSON.stringify(init?.method === 'POST' ? { ...now, refused: 'Not in this test' } : now));
  });
  const all = <E extends HTMLElement>(what: string) => [...document.querySelectorAll<E>(what)];
  const sources = [...new Set(now.moves.filter((m) => m.why_not === null && /strike|hit/.test(m.kind)).map((m) => m.source!))];
  await waitFor(() => expect(all(`[data-thing="${sources[0]}"][data-can=use]`)).toHaveLength(1));
  const nameOf = (e: HTMLElement) => e.dataset.thing ?? e.dataset.place!;
  const theirs = () => all('.mc-body:not([data-ghost])').filter((e) => (e.dataset.thing === foe || at.cards[e.dataset.thing!]?.side === 'foe')).concat(all('.mc-torch, [data-place^=foe]'));
  for (const source of sources) {
    const take = () => { click(all(`[data-thing="${source}"]`)[0], 10, 10); expect(all(`[data-thing="${source}"][data-held]`)).toHaveLength(1); };
    take();
    const marked = new Set(theirs().filter((e) => e.dataset.can === 'spot' || e.dataset.met !== undefined).map(nameOf));
    expect(marked.size).toBeGreaterThan(0);
    fireEvent.keyDown(window, { key: 'Escape' });
    for (const name of theirs().map(nameOf)) {
      // an Iron Golem guards every lane, and down which of them you yourself go to it is asked
      if (now.moves.filter((m) => m.why_not === null && m.source === source && m.targets[0] === name).length > 1) { expect([...marked]).toContain(name); continue; }
      take();
      sent.length = 0;
      click(theirs().find((e) => nameOf(e) === name)!, 700, 400);
      const made = now.moves.find((m) => m.id === sent[0]);
      const said = `${source} on ${name}: ${made?.id}`;
      if (made) {
        expect(made.kind, said).toMatch(/strike|hit/);
        const n = Number(made.placement?.slice(-1)), first = meets(at, 'you', n, at.cards[source]);
        const struck = made.targets[0] ?? (made.placement!.startsWith('torch') ? made.placement! : first === foe ? `foe${n}` : first);
        expect([...marked], said).toContain(struck);
        if (marked.has(name) && !(name === foe && struck.startsWith('foe'))) expect(struck, said).toBe(name);
        await waitFor(() => expect(all(`[data-thing="${sources[0]}"][data-can=use]`)).toHaveLength(1));
      } else {
        expect([...marked], said).not.toContain(name);
        const why = document.querySelector('.t-note')?.textContent;
        expect(now.moves.map((m) => m.why_not), said).toContain(why);
      }
      fireEvent.keyDown(window, { key: 'Escape' });
    }
  }
});

// A strike of 3 at the Miner in Diamond Armor took nothing, and only the heart that had not moved said so afterwards (2026-12-24).
it('knows whose armor takes its share of a strike of yours, and that of nobody who is not struck', () => {
  const dressed = { ...world.foe, armor: 3 }, mob = { name: 'Iron Golem', kind: 'folk' as const, side: 'foe' as const, attack: 5, health: 7, max_health: 7, lane: 'hills', keywords: [], says: '', text: '' };
  const wall: McBoard = { ...world, foe: dressed, you: { ...world.you, armor: 2, meets: { walks: [null, 7, null], climbs: Array(3).fill(null) } }, cards: { ...world.cards, g: mob } };
  const hit = (more: Partial<Move>, then: McBoard = wall) => { const { you, foe } = armored(wall, move('h', { kind: 'hit', source: 'p1', ...more }), then); return [you && 'you', foe && 'foe'].filter(Boolean); };
  expect(hit({ targets: ['p2'] })).toEqual(['foe']);
  expect(hit({ placement: 'base0' })).toEqual(['foe']);
  expect(hit({ placement: 'base1' })).toEqual([]); // it falls on the piece that stands there
  expect(hit({ placement: 'base1' }, { ...wall, foe: { ...dressed, health: 18 } })).toEqual(['foe']); // and goes on to them
  expect(hit({ targets: ['g'] })).toEqual(['you']); // it strikes back
  expect(hit({ kind: 'play', targets: ['p2'] })).toEqual([]);
});

// From turn 5 to 9 four of five cards wanted redstone, and where it comes from stood small over the cave and nowhere else (2026-12-24).
it('lights the place that gives what the card one looks at still lacks', async () => {
  const blaze = { name: 'Blaze', kind: 'monster' as const, cost: { iron: 1, redstone: 1 }, attack: 3, health: 3, comes: 'dark' as const, keywords: [], says: '', text: '' };
  const digs = [{ wood: 2 }, { stone: 2, iron: 1 }, { iron: 1, redstone: 1 }];
  const board: McBoard = { ...world, lanes: world.lanes.map((l, n) => ({ ...l, you: { ...l.you, gives: digs[n] }, foe: { ...l.foe, gives: digs[n] } })), you: { ...world.you, hand: ['z'], hand_size: 1 }, cards: { ...world.cards, z: blaze } };
  await open({ ...page, steps: [{ ...page.steps[0], board }], moves: [...page.moves, move('no:z', { kind: 'play', source: 'z', why_not: 'You need 1 redstone more' })] });
  const lit = () => [...document.querySelectorAll('.mc-gives[data-sought]')].map((e) => [e.closest('[data-place^=ground]')?.getAttribute('data-place'), ...[...e.querySelectorAll('.mc-sought')].map((bit) => bit.getAttribute('alt'))]);
  expect(lit()).toEqual([]);
  const card = document.querySelector('[data-thing="z"]')!;
  document.elementFromPoint = () => card;
  for (const type of ['pointerdown', 'pointerup']) fireEvent(card, new PointerEvent(type, { bubbles: true, button: 0, pointerType: 'mouse', pointerId: 1 }));
  await waitFor(() => expect(lit()).toEqual([['ground2', 'redstone']]));
});

// A Ratman's diamond was one number less on one side and "+1 diamond" on the other, and a card a Whispering Wraith tore slid under the edge (2026-12-24).
it.each([['foe', 'you'], ['you', 'foe']] as const)('what %s takes is seen leaving, with whoever takes it, and is theirs only then', (by, from) => {
  const mob = (name: string) => ({ name, kind: 'monster' as const, side: by, attack: 2, health: 3, max_health: 3, lane: 'hills', keywords: [], says: '', text: '' });
  const wall = (side: 'you' | 'foe', square: number) => ({ name: 'Wall', kind: 'block' as const, side, health: 4, max_health: 4, square, keywords: [], says: '', text: '' });
  const lanes = (torch: boolean) => world.lanes.map((l) => (l.name === 'hills' ? { ...l, torch, [by]: { ...l[by], mobs: ['r'] } } : l));
  const base = (side: Side, piece: string | null) => side.base.map((s, q) => (q === 1 ? { ...s, piece } : s));
  const stuff = (diamond: number) => ({ ...world.you.materials, diamond });
  const before: McBoard = { ...world, lanes: lanes(true), [from]: { ...world[from], materials: stuff(3), hand: from === 'you' ? ['c'] : [], hand_size: 1, base: base(world[from], 'w') }, cards: { ...world.cards, r: mob('Ratman'), w: wall(from, 1), c: mob('Zombie') } };
  const { w: _, ...cards } = before.cards;
  const then: McBoard = { ...before, lanes: lanes(false), [from]: { ...before[from], materials: stuff(1), hand: [], hand_size: 0, graveyard: ['c'], base: base(world[from], null) }, [by]: { ...before[by], materials: stuff(2), base: base(before[by], 'n') }, cards: { ...cards, n: wall(by, 1) } };
  const heard: string[][] = [];
  const told = (...beats: Record<string, unknown>[]) => {
    const step = { ...page.steps[0], n: 1, by, kind: 'end_turn', board: then, beats } as unknown as Step<McBoard>;
    let was = before;
    heard.length = 0;
    return played(step, before, minecraft.beat as never).map(({ beat, board }) => {
      heard.push((sound.hears({ is: 'beat', step, beat, before: was, after: board as McBoard, theirs: by === 'foe', usual: [] }) ?? []).map((c) => c.voice));
      was = board as McBoard;
      return { beat, at: board as McBoard };
    });
  };
  const [rob, gain, ...more] = told({ is: 'rob', by: 'r', side: from, mats: { diamond: 2 } }, { is: 'gain', side: by, mats: { diamond: 2 } });
  expect([rob.beat, gain.beat]).toMatchObject([{ kind: 'rob', source: 'r' }, { kind: 'gain', source: 'r', words: '+2 diamond' }]);
  expect([rob, gain].map(({ at }) => [at[from].materials.diamond, at[by].materials.diamond])).toEqual([[1, 0], [1, 2]]);
  expect([more, heard]).toEqual([[], [['snatch'], ['pocket']]]);

  const [tears] = told({ is: 'discard', id: 'c', name: 'Zombie', side: from, by: 'r' });
  expect([tears.beat, tears.at.cards.c.name, tears.at.you.hand]).toMatchObject([{ kind: 'discard', source: 'r', card: 'c' }, 'Zombie', before.you.hand]); // yours leaves its gap until it is torn

  const [carries, ...then2] = told({ is: 'carry', id: 'w', by: 'r' }, { is: 'die', id: 'w', name: 'Wall', side: from }, { is: 'come', id: 'n', name: 'Wall', side: by, place: by === 'you' ? 'sq1' : 'foe1' });
  expect([carries.beat, then2]).toMatchObject([{ kind: 'carry', source: 'r', block: 'w', lands: 'n' }, []]); // one and the same block, which nobody breaks
  expect([carries.at[from].base[1].piece, carries.at[by].base[1].piece]).toEqual([null, 'n']);

  const [breath, dark, ...rest] = told({ is: 'gust', id: 'r' }, { is: 'die', id: 'w', name: 'Wall', side: from }, { is: 'die', id: 't1', name: 'Bed', side: 'you' }, { is: 'snuff' });
  expect(breath.beat).toMatchObject({ kind: 'gust', source: 'r', blows: ['w', 't1', 'torch1'] });
  expect([dark.beat.kind, dark.at[from].base[1].piece, dark.at.you.bed, dark.at.lanes.some((l) => l.torch), rest]).toEqual(['dark', null, null, false, []]); // and all goes out at once
});

// Four of each in one lane: ten numbers in a row, and nothing said whose they were (2026-12-24).
it('whoever is pointed at, by figure or by numbers, stands out with both, and nobody else', async () => {
  const mob = (side: 'you' | 'foe') => ({ name: 'Zombie', kind: 'monster' as const, side, attack: 2, health: 3, max_health: 3, lane: 'hills', keywords: [], says: '', text: '' });
  const board: McBoard = { ...world, lanes: world.lanes.map((l) => (l.name === 'hills' ? { ...l, you: { ...l.you, mobs: ['a', 'b'] }, foe: { ...l.foe, mobs: ['c'] } } : l)), cards: { ...world.cards, a: mob('you'), b: mob('you'), c: mob('foe') } };
  await open({ ...page, steps: [{ ...page.steps[0], board }] });
  const lit = () => [...document.querySelectorAll<HTMLElement>('.mc [data-lit]')].map((e) => e.dataset.thing);
  const over = (e: Element, type = 'pointerover') => fireEvent(e, new PointerEvent(type, { bubbles: type === 'pointerover', pointerType: 'touch' }));
  const body = (id: string) => document.querySelector(`.mc-body[data-thing=${id}]`)!;
  over(body('b').querySelector('.mc-health')!);
  await waitFor(() => expect(lit()).toEqual(['b']));
  over(body('c').querySelector('.mc-hit')!);
  await waitFor(() => expect(lit()).toEqual(['c']));
  over(document.querySelector('.mc')!, 'pointerleave');
  await waitFor(() => expect(lit()).toEqual([]));
});

// Wolf Pack came back with 1 of 3, and nothing had said so while it hung over the Zombie (the critic, 2026-12-24).
it('whoever is held over somebody who strikes back has what that costs with it: a mob, and you too, also when the armor takes it all', async () => {
  const mob = (side: 'you' | 'foe', health = 3) => ({ name: 'Zombie', kind: 'monster' as const, side, attack: 2, health, max_health: 3, lane: 'hills', keywords: [], says: '', text: '' });
  const lanes = world.lanes.map((l) => (l.name === 'hills' ? { ...l, you: { ...l.you, mobs: ['a'] }, foe: { ...l.foe, mobs: ['z'] } } : l));
  const armor = { name: 'Iron Armor', kind: 'gear' as const, side: 'you' as const, health: 9, keywords: [], says: '', text: '' };
  const board = { ...world, lanes, you: { ...world.you, gear: { ...world.you.gear, armor: 'g' }, armor: 9 }, cards: { ...world.cards, a: mob('you'), z: mob('foe'), g: armor } } as unknown as McBoard;
  const strikes = [move('strike', { kind: 'strike', source: 'a', targets: ['z'] }), move('hit', { kind: 'hit', source: 'p1', targets: ['z'] })];
  const after: Record<string, McBoard> = {
    strike: { ...board, cards: { ...board.cards, a: mob('you', 1), z: mob('foe', 1) } },
    hit: { ...board, you: { ...board.you, health: 18 }, cards: { ...board.cards, z: mob('foe', 2) } },
    held: { ...board, you: { ...board.you, armor: 7 }, cards: { ...board.cards, z: mob('foe', 2) } },
  };
  const costs = async (id: string, then: McBoard) => {
    show({ ...page, steps: [{ ...page.steps[0], board }], moves: [...page.moves, ...strikes] });
    const served = globalThis.fetch;
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => (url.endsWith('/preview') ? new Response(JSON.stringify({ ok: true, sure: true, board: then })) : served(url, init)));
    await waitFor(() => expect(document.querySelector(`[data-thing=${id}]`)?.getAttribute('data-can')).toBe('use'));
    const own = document.querySelector(`[data-thing=${id}]`)!, theirs = document.querySelector('[data-thing=z]')!;
    const point = (type: string, at: Element | Window, clientX: number, clientY: number) => fireEvent(at, new PointerEvent(type, { bubbles: true, button: 0, pointerType: 'mouse', pointerId: 1, clientX, clientY }));
    document.elementFromPoint = () => theirs;
    point('pointerdown', own, 10, 200);
    point('pointermove', window, 40, 100);
    point('pointermove', window, 50, 20);
    await waitFor(() => expect(theirs.querySelector('.t-then')).not.toBeNull());
    const said = own.querySelector('.mc-plate .mc-health .t-then')?.textContent;
    cleanup();
    return said;
  };
  expect([await costs('a', after.strike), await costs('p1', after.hit), await costs('p1', after.held)]).toEqual(['1', '18', '20']);
});

// Putrefy lay in the hand and the Wolf crumbled 30 cm away, with the sound of it before anything was seen; Sheoldred took 2 and did nothing for it (2026-12-24).
it.each(['you', 'foe'] as const)('what an event of %s does passes from its card to whom it is for, and is felt and heard only there', (by) => {
  const on = by === 'you' ? 'foe' : 'you', mob = (name: string) => ({ name, kind: 'folk' as const, side: on, attack: 2, health: 3, max_health: 3, lane: 'hills', keywords: [], says: '', text: '' });
  const event = { name: 'Putrefy', kind: 'event' as const, keywords: [], says: '', text: '' };
  const before = { ...world, [by]: { ...world[by], hand: by === 'you' ? ['e'] : [], hand_size: 1 }, cards: { ...world.cards, ...(by === 'you' && { e: event }), a: mob('Wolf Pack'), b: mob('Zombie') }, lanes: world.lanes.map((l) => (l.name === 'hills' ? { ...l, [on]: { ...l[on], mobs: ['a', 'b'] } } : l)) } as unknown as McBoard;
  const told = (beats: Record<string, unknown>[], gone: string[]) => {
    const after = { ...before, [by]: { ...before[by], hand: [], hand_size: 0, graveyard: ['e'] }, cards: { ...Object.fromEntries(Object.entries(before.cards).filter(([id]) => !gone.includes(id))), e: event }, lanes: before.lanes.map((l) => ({ ...l, [on]: { ...l[on], mobs: l[on].mobs.filter((id) => !gone.includes(id)) } })) } as McBoard;
    const step = { ...page.steps[0], n: 1, by, kind: 'play', source: 'e', targets: ['a'], board: after, beats } as unknown as Step<McBoard>;
    let was = before;
    return played(step, before, minecraft.beat as never).map(({ beat, board }) => {
      const heard = (sound.hears({ is: 'beat', step, beat, before: was, after: board as McBoard, theirs: by === 'foe', usual: [] }) ?? []).map((c) => c.voice);
      was = board as McBoard;
      return { ...beat, heard, lies: (board as McBoard)[by].graveyard.includes('e'), stand: (board as McBoard).lanes[1][on].mobs };
    });
  };
  expect(told([{ is: 'play', id: 'e', side: by, to: 'a' }, { is: 'die', id: 'a', name: 'Wolf Pack', side: on }], ['a'])).toMatchObject([
    { kind: 'cast', source: 'e', targets: ['a'], heard: ['swing'], lies: false, stand: ['a', 'b'] }, { kind: 'die', heard: ['fall'], lies: true, stand: ['b'] }]);
  // and one that is for all of them goes to all of them at once
  expect(told([{ is: 'play', id: 'e', side: by, to: null }, { is: 'hurt', id: 'a', n: 1, left: 2 }, { is: 'hurt', id: 'b', n: 1, left: 2 }], [])[0]).toMatchObject({ kind: 'cast', targets: ['a', 'b'] });
  // an event for nobody throws nothing
  expect(told([{ is: 'play', id: 'e', side: by, to: 'lane0' }], [])).toEqual([]);
  expect(told([{ is: 'reaches', id: 'a', side: by }, { is: 'player', side: by, n: 2, left: 18 }], [])).toMatchObject([{ kind: 'reaches', source: 'a', targets: [world[by].id] }, { kind: 'hurt', n: 2 }]);
});
