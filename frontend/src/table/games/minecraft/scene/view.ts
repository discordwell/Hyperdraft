/** A board as a scene: who stands where, in what light. No WebGL here. */
import type { Who } from '../../../types';
import { MOBS, blasts, comingOf, known, type Coming, type McBoard, type McCard } from '../board';
import { plateFor, standIn } from './crowd';
import type { Fig } from './folk.js';
import { hero, type Worn } from './folk2.js';
import type { P3 } from './gl.js';
import type { Places } from './places';
import type { SKY } from './sky.js';
import { cube, lodeFig, thing } from './things.js';
import './things2.js';
import { U } from './vox.js';

export type How = 'stand' | 'guard' | 'sit' | 'work' | 'strike' | 'walk' | 'held' | 'roar' | 'cheer';
export interface Actor {
  id: string;
  fig: Fig;
  at: P3;
  yaw: number;
  how: How;
  size: number;
  squash?: number[];
  /** How it comes and goes: folk drop in, monsters rise out of the ground, things are set down and break. */
  as: 'folk' | 'monster' | 'thing';
  /** 0 to 1; a ghost of what would come is half there. */
  fade?: number;
  tint?: number[];
  /** Blocks above the ground. */
  up: number;
  shadow: number;
  /** 0 a feather, 1 a tower: how it comes down. */
  weight: number;
  /** One of the largest: they come in a way of their own. */
  comes?: Coming;
}

export type Hour = keyof typeof SKY;
export interface View {
  actors: Actor[];
  hour: Hour;
  station: number;
  fog: boolean;
  /** Lamps: a place and how far its light reaches. */
  lamps: number[][];
  /** Lit squares after dark. */
  pools: { at: P3; lane: number }[];
  /** Dark empty squares of your base, where something looks out. */
  eyes: number[];
  caveLit: boolean;
  /** What stands in the way of light. */
  solid: { lo: P3; hi: P3 }[];
}

export const figOf = (card: McCard): Fig =>
  thing(card.name, card.side === 'foe' ? 1 : 0, MOBS.has(card.kind) ? 0 : 1 - (card.health ?? 1) / (card.max_health || 1));

export function wornBy(board: McBoard, who: Who): Worn {
  const name = (slot: 'weapon' | 'armor' | 'tool') => {
    const id = board[who].gear?.[slot];
    return id ? board.cards[id]?.name ?? slot : undefined;
  };
  return { weapon: name('weapon'), armor: name('armor'), tool: name('tool') };
}

/** How somebody strikes: each in the way it is made for. */
export type Blow = 'slash' | 'charge' | 'slam' | 'swoop' | 'blink' | 'blast' | 'arrow' | 'fire' | 'snow' | 'beam';
const BLOWS: Record<string, Blow> = {
  'Skeleton Archer': 'arrow', 'Pillager Patrol': 'arrow', 'Village Watchtower': 'arrow', Blaze: 'fire', 'Ender Dragon': 'fire', Wither: 'fire',
  'Snow Golem': 'snow', 'Elder Guardian': 'beam', 'Atraxa, Grand Unifier': 'beam', 'The Old Watcher': 'beam', Enderman: 'blink', 'The Man from the Fog': 'blink', 'Shadow Crawler': 'blink', 'Lost Soul': 'blink',
  'Iron Golem': 'slam', Warden: 'slam', 'Vorinclex, Voice of Hunger': 'slam', 'Sheoldred, the Whispering One': 'charge', 'Shulker Sentry': 'charge',
};
export function blowOf(card: McCard | undefined): Blow {
  if (!known(card)) return 'slash';
  if (blasts(card)) return 'blast';
  return BLOWS[card.name] ?? (card.keywords.includes('Flies') ? 'swoop' : /beast|spider/.test(figOf(card).kind ?? '') ? 'charge' : 'slash');
}

/** Of so many in a lane each is a little smaller. */
const sizeOf = (card: McCard, places: Places, crowd: number) => places.size.folk * (BIG[card.name] ?? 1) * (crowd > 3 ? 0.88 : crowd > 2 ? 0.92 : 1);
/** How far off the ground it stands. */
export const upOf = (card: McCard, fig: Fig) => (card.keywords.includes('Flies') ? (card.tired ? 0.12 : 0.42) : fig.kind === 'float' ? 0.1 : 0);
const BIG: Record<string, number> = { Ravager: 0.86, 'Panda Forager': 0.92, 'Ender Dragon': 0.86, 'Vorinclex, Voice of Hunger': 0.8, 'Sheoldred, the Whispering One': 0.86, Warden: 0.86, Enderman: 0.94, 'The Man from the Fog': 0.9, 'Cave Dweller': 0.94, 'Elder Guardian': 0.9 };
const FLAT = new Set(['Bed', 'Farm Plot', 'Torch']);
const TALL = new Set(['Village Watchtower']);
const LAMPS = new Set(['Torch', 'Furnace', 'Beacon']);

/** Seen from behind, numbers this far under each other are on lines of their own. */
const LINE = 19;
export const GHOST = '~';
/** A player hid the monster on the square behind them, and their number lay on its health (27 December 2026): they stand a step farther out. In a crowd there is no room for it. */
export const aside = (board: McBoard, who: Who, n: number) => board.lanes[n][who].mobs.length < 3 && !!board[who].base[n].piece && !board[who].base[n].piece!.startsWith(GHOST);
export const homeOf = (board: McBoard, places: Places, who: Who): P3 => places.home(who, aside(board, who, 1));
/** Where the mobs of a side stand in a lane, in the order they came: the same whoever of them is tired, and wherever its player is. */
function feetOf(board: McBoard, places: Places, who: Who, n: number) {
  const ids = board.lanes[n][who].mobs.filter((id) => known(board.cards[id])), player = places.out(who, n, ids.length, aside(board, who, n));
  const at = standIn(places, who, n, ids.map((id) => { const card = board.cards[id], fig = figOf(card); return { fig, size: sizeOf(card, places, ids.length), up: upOf({ ...card, tired: false }, fig) }; }), player);
  return { ids, at, player, feet: at.map((p) => places.cam.project(p)) };
}
/** The numbers of a side in a lane. Each pair stands under whose it is, before a lane on a wide screen all on one line; only where they could not be read there every second one goes a
 * line higher (`high`), at the feet of who stands behind: three pairs lay on one another (27 December 2026), and on two lines one could not tell whose they were (29 December 2026).
 * `room`: how far apart those of two of them are that stand on one line. */
function numbersOf(places: Places, feet: readonly (readonly number[])[]) {
  const roomOf = (up: readonly boolean[]) => Math.min(...feet.flatMap(([x, y], i) => feet.slice(i + 1).flatMap((other, k) => (
    (places.phone ? Math.abs(other[1] - y) < LINE : up[i] === up[i + 1 + k]) ? [Math.abs(other[0] - x)] : []))));
  const one = feet.map(() => false);
  if (places.phone || roomOf(one) >= plateFor(places).legible) return { high: one, room: roomOf(one) };
  const along = feet.map((_, i) => i).sort((a, b) => feet[a][0] - feet[b][0]), every = [0, 1].map((odd) => feet.map((_, i) => along.indexOf(i) % 2 === odd));
  const down = every.map((some) => { const ys = feet.flatMap(([, y], i) => (some[i] ? [y] : [])); return ys.reduce((a, b) => a + b, 0) / ys.length; });
  const high = every[down[0] < down[1] ? 0 : 1];
  return { high, room: roomOf(high) };
}
/** Everybody of a side in a lane: its mobs, and its player when they are out there. */
export function rowOf(board: McBoard, places: Places, who: Who, n: number): { mobs: { id: string; at: P3; high: boolean }[]; player: P3 | null; room: number } {
  const own = feetOf(board, places, who, n), other = feetOf(board, places, who === 'you' ? 'foe' : 'you', n);
  let { high, room } = numbersOf(places, own.feet);
  if (!places.phone && own.ids.length && other.ids.length) { // where the last of yours and of theirs meet over the brook they draw closer too, or theirs take the other line
    const { whole, legible } = plateFor(places), theirs = numbersOf(places, other.feet), way = who === 'you' ? 1 : -1;
    const nearest = (feet: typeof own.feet, to: number) => feet.reduce((best, [x], i) => (x * to > feet[best][0] * to ? i : best), 0);
    const [a, b] = [nearest(own.feet, way), nearest(other.feet, -way)], gap = Math.abs(own.feet[a][0] - other.feet[b][0]);
    if (high[a] === theirs.high[b] && gap < whole) {
      if (gap >= legible) room = Math.min(room, gap);
      else if (who === 'foe') high = high.map((up) => !up);
    }
  }
  return { mobs: own.ids.map((id, i) => ({ id, at: own.at[i], high: high[i] })), room, player: board[who].stands === board.lanes[n].name ? own.player : null };
}

const heft = (n: number, most: number) => Math.min(1, n / most);

export interface Seen { decks: Partial<Record<Who, string>>; ghosts?: ReadonlySet<string>; /** The lanes whose torch burns low: the move in the hand would put it out. */ fails?: readonly number[] }

/** `light` is the board the light is taken from: the previewed one while a torch or a night is in the hand. */
export function viewOf(board: McBoard, light: McBoard, places: Places, { decks, ghosts, fails }: Seen): View {
  const { phone, size } = places;
  const actors: Actor[] = [];
  const { clock } = light;
  const dark = clock.now === 'night' || clock.fog;
  const lamps: number[][] = [];
  const solid: View['solid'] = [];
  const ghost = (id: string) => (ghosts?.has(id) ? 0.55 : undefined);

  const mobAt = (id: string, card: McCard, at: P3, who: Who, crowd = 1) => {
    const fig = figOf(card);
    const flies = card.keywords.includes('Flies');
    actors.push({
      id, fig, at, yaw: places.yaw(who), how: card.frozen || (card.tired && !flies) ? 'sit' : 'guard', size: sizeOf(card, places, crowd),
      as: card.kind === 'monster' ? 'monster' : 'folk', fade: card.hidden ? 0.5 : ghost(id), tint: card.frozen ? [0.62, 0.86, 1.25] : card.tired ? [0.8, 0.8, 0.86] : undefined,
      up: upOf(card, fig), shadow: 0.38, weight: flies ? 0.1 : heft((card.attack ?? 0) + (card.max_health ?? card.health ?? 0), 14), comes: comingOf(card),
    });
  };

  (['you', 'foe'] as const).forEach((who) => {
    const side = board[who];
    board.lanes.forEach((_, n) => {
      const { mobs } = rowOf(board, places, who, n);
      mobs.forEach(({ id, at }) => mobAt(id, board.cards[id], at, who, mobs.length));
    });
    side.base.forEach((square, q) => {
      const card = square.piece ? board.cards[square.piece] : undefined;
      if (!square.piece || !known(card)) return;
      const at = places.square(who, q);
      if (MOBS.has(card.kind)) return mobAt(square.piece, card, at, card.side ?? who);
      const fig = figOf({ ...card, side: card.side ?? who });
      const flat = FLAT.has(card.name);
      actors.push({
        id: square.piece, fig, at, yaw: phone ? -90 : 0, how: 'stand', size: size.built, squash: phone ? [1, TALL.has(card.name) ? 0.4 : flat ? 0.95 : size.tall, 1] : undefined,
        as: 'thing', fade: ghost(square.piece), up: 0, shadow: fig.vox && card.name !== 'Farm Plot' ? fig.vox.w / 32 * 1.25 : 0, weight: flat ? 0.15 : heft(card.max_health ?? card.health ?? 0, 10),
      });
      if (LAMPS.has(card.name) && !clock.fog) lamps.push([at[0], at[1] + (card.name === 'Torch' ? 0.95 : 0.8), at[2] + (card.name === 'Torch' ? 0.05 : 0.45), card.name === 'Torch' ? 2.7 : 2.2]);
      if (fig.vox && !flat) {
        const a = fig.vox.w / 32 * 0.8;
        const c = fig.vox.d / 32 * 0.8;
        solid.push({ lo: [at[0] - a, at[1], at[2] - c], hi: [at[0] + a, at[1] + Math.min(fig.vox.h, TALL.has(card.name) ? 4 : 14) / U, at[2] + c] });
      }
    });
    board.lanes.forEach((lane, n) => {
      const { depth, mined } = lane[who];
      actors.push({
        id: `ground-${who}-${n}`, fig: lodeFig(n, Math.min(3, depth), who === 'you' ? 0 : 1), at: places.node(who, n), yaw: phone ? -90 : 0, how: 'stand', size: size.node,
        tint: mined ? [0.6, 0.6, 0.68] : undefined, as: 'thing', up: 0, shadow: phone ? 0.3 : 0.5, weight: 0.4,
      });
    });
    const out = board.lanes.findIndex((lane) => lane.name === side.stands);
    const mines = out >= 0 && board.lanes[out][who].mined;
    actors.push({
      id: side.id, fig: hero(decks[who], wornBy(board, who), who === 'foe'), at: (out < 0 ? null : rowOf(board, places, who, out).player) ?? homeOf(board, places, who), yaw: places.yaw(who) * (who === 'you' && !phone ? 0.8 : 1),
      how: out < 0 ? 'stand' : mines ? 'work' : 'guard', size: size.you, as: 'folk', up: 0, shadow: 0.46, weight: 0.45,
    });
  });

  light.lanes.forEach((lane, n) => {
    if (!lane.torch || clock.fog) return;
    const at = places.torch(n), low = fails?.includes(n) ? 0.6 : 1;
    actors.push({ id: `torch${n}`, fig: thing('Lamp'), at, yaw: phone ? -90 : 0, how: 'stand', size: phone ? 0.85 : 1, as: 'thing', fade: board.lanes[n].torch ? undefined : 0.55, tint: low < 1 ? [0.5, 0.45, 0.5] : undefined, up: 0, shadow: 0.2, weight: 0.1 });
    lamps.push(phone ? [at[0], at[1] + 0.9, at[2] + 0.2, 3.1 * low] : [at[0] + 0.2, at[1] + 1, at[2] + 0.02, 3.1 * low]);
  });
  // a light in the hand: what the move would light and nothing standing there says so yet
  (['you', 'foe'] as const).forEach((who) => light[who].base.forEach((square, q) => {
    if (light === board || !square.piece || square.piece === board[who].base[q].piece || !LAMPS.has(light.cards[square.piece]?.name)) return;
    const at = places.square(who, q);
    lamps.unshift([at[0], at[1] + 0.95, at[2] + 0.05, 2.7]);
  }));

  const pools: View['pools'] = [];
  const eyes: number[] = [];
  if (dark) (['you', 'foe'] as const).forEach((who) => light[who].base.forEach((square, q) => {
    if (square.lit) pools.push({ at: places.square(who, q), lane: q % 3 });
    else if (who === 'you' && !square.piece && !board.you.base[q].piece) eyes.push(q);
  }));
  const gone = Math.max(0, 4 - clock.turns_until_next);
  return {
    actors, lamps, pools, eyes, solid, fog: clock.fog, station: clock.now === 'day' ? Math.min(3, gone) : 4 + Math.min(3, gone),
    hour: clock.fog ? (clock.now === 'night' ? 'fognight' : 'fog') : clock.now === 'night' ? (clock.blood_moon ? 'blood' : 'night') : gone === 0 ? 'morning' : gone >= 3 ? 'dusk' : 'day', caveLit: light.lanes[2].lit,
  };
}

export const cubeOf = (stuff: string) => cube(stuff, 6);
