/** Minecraft's board on the first morning, for the page's tests, and whoever they stand on it. */
import type { Move, Page } from '../../types';
import type { Ground, McBoard, McCard, Side } from './board';

const ground = (): Ground => ({ depth: 1, gives: { wood: 2 }, gives_deeper: { wood: 3 }, mined: false, mobs: [] });
const side = (id: string, bed: string): Side => ({
  id, health: 20, max_health: 20, oil: 0, oil_limit: 8, materials: { wood: 5, stone: 5, iron: 5, redstone: 0, diamond: 0 }, hand: [], hand_size: 0, library: 9,
  graveyard: [], gear: { weapon: null, armor: null, tool: null }, strike: 1, armor: 0, acted: false, stands: 'home', bed,
  meets: { walks: Array(3).fill(null), climbs: Array(3).fill(null) },
  base: Array.from({ length: 9 }, (_, q) => ({ piece: q === 7 ? bed : null, lit: true })), crafts: { torch: { wood: 1 }, wall: { stone: 2 }, sword: { wood: 1, iron: 2 } },
});
const rest = { name: 'Bed', kind: 'building' as const, health: 6, max_health: 6, lit: true, square: 7, keywords: ['Bed'], says: '', text: '' };
export const world: McBoard = {
  turn: 1, active: 'you', clock: { now: 'day', next: 'night', turns_until_next: 4, coming: ['day', 'day', 'day', 'day', 'night', 'night', 'night', 'night'], fog: false, fog_lifts_in: 0, blood_moon: false },
  lanes: ['forest', 'hills', 'cave'].map((name) => ({ name, lit: name !== 'cave', torch: false, you: ground(), foe: ground() })),
  you: side('p1', 't1'), foe: side('p2', 't2'), asked: null, cards: { t1: { ...rest, side: 'you' }, t2: { ...rest, side: 'foe' } },
};

/** These mobs in the hills and these cards in the hand of either side: a Zombie 2/3 each, unless `more` says otherwise of one. */
export function stand(you: { hills?: string[]; hand?: string[] } = {}, foe: { hills?: string[] } = {}, more: Record<string, Partial<McCard>> = {}): McBoard {
  const mob = { name: 'Zombie', kind: 'monster', attack: 2, health: 3, max_health: 3, keywords: [], says: '', text: '' } as unknown as McCard;
  const cards = { ...world.cards, ...Object.fromEntries(Object.entries(more).map(([id, m]) => [id, { ...mob, ...m }])) } as Record<string, McCard>;
  for (const [who, ids] of [['you', you.hills], ['foe', foe.hills]] as const) for (const id of ids ?? []) cards[id] = { ...mob, side: who, lane: 'hills', ...more[id] };
  for (const id of you.hand ?? []) cards[id] = { ...mob, ...more[id] };
  return {
    ...world, cards, you: { ...world.you, hand: you.hand ?? [], hand_size: you.hand?.length ?? 0 },
    lanes: world.lanes.map((l) => (l.name === 'hills' ? { ...l, you: { ...l.you, mobs: you.hills ?? [] }, foe: { ...l.foe, mobs: foe.hills ?? [] } } : l)),
  };
}

export const move = (id: string, more: Partial<Move>): Move => ({
  id, label: id, kind: 'craft', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more,
});
export const page: Page = {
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
