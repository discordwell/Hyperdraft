/** The small scenes of the room, each with its sound: a fight on the sill, a cat that comes down somewhere. The page calls them; what they draw is in `act.ts`. */
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { burst, flash, lands, moves, shakes, type Shape } from './act';
import type { Bout } from './fight';
import type { Layout } from './layout';
import { coatOf } from './paint/coats';
import type { Breed, CatCard, PlaceName, Who } from './types';

/** Where in the room something is heard: a little to its side. */
export const panOf = (x: number, at: Layout) => ((x / at.W) * 2 - 1) * 0.6;
/** Bits fly before the cats, a light stands behind them. */
const layerOf = (room: Element | null | undefined, behind = false) => room?.querySelector(`.cats-fx${behind ? '' : ':not('}[data-behind]${behind ? '' : ')'}`) ?? null;

/** How heavy a cat comes down, 0 to 1: by its number and its size. */
export const heavyOf = (card: CatCard | undefined): number => (card ? Math.max(0.08, Math.min(1, ((card.number - 1) / 11) * (coatOf(card.key).size ?? 1))) : 0.4);

const furOf = (key: string): string[] => {
  const { coat, stripe, bib } = coatOf(key);
  return [coat, coat, stripe ?? coat, bib ?? coat];
};

/** Everything of a fight but the two cats themselves: light, fur, the room that gives, and what is heard, all on its contacts. */
export function fightScene(room: Element | null, bout: Bout, at: Layout, { best, other, winner, hard }: { best: CatCard; other: CatCard; winner: Who; hard: number }): void {
  const loser: Who = winner === 'you' ? 'foe' : 'you', layer = layerOf(room), px = at.k * at.s, breed: Breed = best.breed;
  const from = at.stand[winner], to = at.stand[loser], way = Math.sign(to.x - from.x), mid = breed === 'scrappy' ? (from.x + to.x) / 2 : to.x, chest = to.y - 62 * at.standU * at.s;
  const pan = panOf(mid, at), theirs = winner === 'foe';
  const on = still() ? 0 : 0.001; // where nothing moves nothing is waited for
  say('crouch', { pan: panOf(from.x, at), theirs });
  say(breed === 'sneaky' ? 'slink' : 'swipe', { after: Math.max(0, bout.hits[0] * on - (breed === 'sneaky' ? 0.48 : 0.11)), pan, theirs, gain: -4 + 4 * hard });
  bout.hits.forEach((ms, i) => {
    const last = i === bout.hits.length - 1, much = last ? hard : 0.2 + 0.2 * hard;
    flash(layerOf(room, true), mid - way * 20 * px, chest, (230 + 260 * much) * px, bout.hold * 3, ms - 12);
    const flies = { x: mid, y: chest, way: breed === 'fluffy' ? -90 : way > 0 ? -28 : -152, wide: breed === 'fluffy' ? 200 : 95, sinks: 80 * px, after: ms + (last ? bout.hold * 0.5 : 0) };
    burst(layer, { ...flies, shape: 'tuft', n: Math.round(3 + 11 * much), ink: furOf(other.key), far: (90 + 170 * much) * px, size: (0.7 + 0.5 * much) * Math.max(0.6, px), ms: 760 });
    if (last && hard > 0.3) burst(layer, { ...flies, shape: 'spark', n: Math.round(2 + 6 * hard), ink: ['#fff6d8', '#ffd978'], wide: 170, far: (110 + 130 * hard) * px, sinks: 10 * px, size: 0.55 * Math.max(0.6, px), ms: 420 });
    if (last && hard > 0.2) burst(layer, { x: to.x, y: to.y - 6 * px, way: -90, wide: 170, shape: 'puff', n: Math.round(2 + 4 * hard), ink: ['#fbf4e2', '#e6d6ba'], far: 80 * px, sinks: -12 * px, size: 0.8 * Math.max(0.6, px), ms: 620, after: ms + bout.hold + 250 });
    shakes(room, (last ? 1 + 8 * hard : 1.6) * Math.max(0.6, px), way, ms);
    say(breed === 'fluffy' ? 'flop' : 'hit', { after: ms * on, gain: last ? -7 + 7 * hard : -9, pan, theirs });
    if (last && hard > 0.78) say('slam', { after: ms * on, gain: -6 + 6 * hard, pan, theirs });
  });
  const decided = bout.hits[bout.hits.length - 1];
  say(hard > 0.7 ? 'yowl' : 'mew', { after: decided * on + 0.05, pan: panOf(to.x, at), theirs, gain: -2 + 2 * hard });
  if (loser === 'you' && hard > 0.4) say('hurt', { after: decided * on, gain: -6 + 5 * hard });
  const curtain = room?.querySelectorAll('.cats-curtain')[loser === 'foe' ? 0 : 1];
  moves(curtain, [0, 1, -0.6, 0.35, -0.18, 0].map((n) => ({ transform: `rotate(${(-way * n * (0.5 + 2.3 * hard)).toFixed(2)}deg)` })), 1100, { delay: decided + bout.hold, easing: 'ease-in-out' });
  // Behind the hedge they duck when one of theirs is thrown, and look out further when it is one of yours.
  room?.querySelectorAll('.cats-ears').forEach((ears, i) => moves(ears, [{ transform: 'none' }, { transform: `translateY(${loser === 'foe' ? 34 * hard : -16}%)`, offset: 0.2 }, { transform: `translateY(${loser === 'foe' ? 26 * hard : -12}%)`, offset: 0.7 }, { transform: 'none' }], 700, { delay: decided + 60 + i * 25, easing: 'ease-out' }));
}

interface Down { x: number; y: number; who: Who; where: 'hand' | 'sill' | 'house' | 'ears' | 'gone'; place?: PlaceName; card: CatCard | undefined }

/** A cat has come down: it gives under its weight, and what it comes down on answers. */
export function downScene(thing: HTMLElement, { x, y, who, where, place, card }: Down, at: Layout): void {
  const room = thing.closest('.cats'), layer = layerOf(room), heavy = heavyOf(card), size = where === 'house' && who === 'foe' ? 0.5 : 1, px = at.k * at.s * size, small = Math.max(size * 0.62, px);
  const how = { pan: panOf(x, at), theirs: who === 'foe', gain: -5 + 6 * heavy };
  if (!thing.dataset.bout) lands(thing.querySelector('.cats-act'), heavy); // on the fast pace it strikes out of its jump
  const puffs = (n: number, ink: string[], shape: Shape = 'puff') => {
    for (const way of [-168, -12]) burst(layer, { x: x + (way < -90 ? -26 : 26) * px, y: y - 5 * px, way, wide: 40, shape, n, ink, far: (36 + 50 * heavy) * px, sinks: -8 * px, size: (0.5 + 0.3 * heavy) * small, ms: 480 });
  };
  if (where === 'hand') {
    say('pad', { ...how, gain: how.gain - 4 });
    return;
  }
  if (where === 'sill') {
    puffs(heavy > 0.5 ? 3 : 2, ['#fbf4e2', '#e9dcc0']);
    say('thump', how);
    return;
  }
  if (where !== 'house' || !place) return;
  // The others there are jolted, the nearest first.
  for (const one of room?.querySelectorAll<HTMLElement>(`.cats-thing[data-home="${who}.${place}"]`) ?? []) {
    if (one === thing) continue;
    const far = Math.hypot(one.offsetLeft + one.offsetWidth / 2 - x, one.offsetTop + one.offsetHeight - y), up = (place === 'couch' ? 12 : 5) * (0.5 + heavy) * px * Math.max(0.35, 1 - far / (520 * px));
    moves(one.querySelector('.cats-act'), [{ transform: 'none' }, { transform: `translateY(${-up.toFixed(1)}px) scale(.98, 1.03)`, offset: 0.35, easing: 'ease-in' }, { transform: 'scale(1.05, .93)', offset: 0.7 }, { transform: 'none' }], 330, { delay: 30 + far * 0.12, easing: 'ease-out' });
  }
  if (place === 'couch') {
    puffs(2, ['#fff6e6', '#ffe9ef']);
    say('couch', how);
  } else if (place === 'sunbeam') {
    burst(layer, { x, y: y - 18 * px, way: -90, wide: 130, shape: 'crumb', n: 7 + Math.round(5 * heavy), ink: ['#fff3bd', '#ffe27a', '#fffbe6'], far: 120 * px, sinks: -46 * px, size: 0.2 * small, ms: 1500 });
    say('sun', how);
  } else {
    const bowl = room?.querySelector(`.cats-bowl[data-who=${who}]`), { bowl: b } = at[who], side = x < b.x ? 1 : -1;
    moves(bowl, [0, 5, -4, 2.4, -1.2, 0].map((n) => ({ transform: `rotate(${n * side * (0.6 + 0.7 * heavy)}deg)` })), 460, { easing: 'ease-in-out' });
    burst(layer, { x: b.x, y: b.y - 74 * px, way: -90, wide: 100, shape: 'crumb', n: 5 + Math.round(5 * heavy), ink: ['#c98a48', '#a9642f', '#e0ad5c'], far: 90 * px, sinks: 96 * px, size: 0.26 * small, ms: 640 });
    say('munch', how);
  }
}

/** Out of the basket, in a bow, onto the blanket. */
export function outOfBasket(thing: HTMLElement, at: Layout): Animation | null {
  const x = at.basket.x - (thing.offsetLeft + thing.offsetWidth / 2), y = at.basket.y - at.basket.w * 0.4 - (thing.offsetTop + thing.offsetHeight * 0.7), high = 90 * at.k * at.s, steps = 8;
  const basket = thing.closest('.cats')?.querySelector('.cats-basket');
  moves(basket, [0, -5, 4, -2, 0].map((n) => ({ transform: `rotate(${n}deg)` })), 240);
  return moves(thing, Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, left = 1 - t;
    return { translate: `${(x * left).toFixed(1)}px ${(y * left - high * 4 * t * left).toFixed(1)}px`, scale: String(0.55 + 0.45 * Math.min(1, t * 1.8)), zIndex: 36 };
  }), 330 + Math.abs(x) * 0.12, { easing: 'cubic-bezier(.35,.1,.6,1)' });
}

/** Whose turn it is stirs: your cats bob up one after another, or the ears behind the hedge do. */
export function turnScene(room: Element | null, yours: boolean): void {
  say(yours ? 'turn' : 'theirs', { after: yours ? 0.18 : 0 });
  if (!yours) {
    room?.querySelectorAll('.cats-ears').forEach((ears, i) => moves(ears, [{ transform: 'none' }, { transform: 'translateY(-26%)', offset: 0.4 }, { transform: 'none' }], 380, { delay: i * 55, easing: 'ease-in-out' }));
    return;
  }
  const hand = [...(room?.querySelectorAll<HTMLElement>('.cats-thing[data-where=hand]') ?? [])].sort((a, b) => a.offsetLeft - b.offsetLeft);
  hand.forEach((cat, i) => moves(cat.querySelector('.cats-act'), [{ transform: 'none' }, { transform: 'scale(1.05, .92)', offset: 0.2, easing: 'ease-out' }, { transform: 'translateY(-11%) translateY(-10px) scale(.97, 1.05)', offset: 0.55, easing: 'ease-in' }, { transform: 'scale(1.06, .93)', offset: 0.82 }, { transform: 'none' }], 380, { delay: i * 45 }));
}
