/** The small scenes of the room, each with its sound: a fight on the sill, a cat that comes down somewhere. The page calls them; what they draw is in `act.ts`. */
import { say } from '../../audio';
import { fromNow, still } from '../../kit/motion';
import { asItMoves, burst, flash, lands, moves, shakes, type Shape } from './act';
import { CARRIED, OVER_MS, friendFrom, landsMs, type CatBeat, type Work } from './beats';
import type { Share } from './count';
import { boutOf, hardOf, type Bout } from './fight';
import { COMES_MS, FALLS_MS, heardOf, whenAt, type Count } from './last-count';
import { edgeAt, ringOf, type Layout } from './layout';
import { coatOf } from './paint/coats';
import { frameOf } from './paint/cat';
import type { Breed, CatCard, CatsBoard, PlaceName, Trick, Who } from './types';
import { growlsAt } from './wait';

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

/** Everything of a fight but the two cats themselves: light, fur, the room that gives, and what is heard, all on its contacts; `decided` is called when the last hit lands. What comes back calls off what has not been heard. */
export function fightScene(room: Element | null, bout: Bout, at: Layout, { best, other, winner, hard, decided: isDecided }: { best: CatCard; other: CatCard; winner: Who; hard: number; decided: () => void }): () => void {
  const loser: Who = winner === 'you' ? 'foe' : 'you', layer = layerOf(room), breed: Breed = best.breed, ring = ringOf(at), px = at.k * at.s * ring.grow ** 0.6;
  const [from, to] = [winner, loser].map((who) => ({ x: ring.mid + (who === 'you' ? ring.half : -ring.half), y: ring.y })), way = Math.sign(to.x - from.x), mid = breed === 'scrappy' ? ring.mid : to.x, chest = to.y - 62 * at.standU * at.s * ring.grow;
  const pan = panOf(mid, at), theirs = winner === 'foe';
  const on = still() ? 0.0004 : 0.001; // where nothing moves it is decided sooner, and is heard in the same order
  const heard: Parameters<typeof say>[] = [];
  if (bout.met > 200) heard.push(['growl', { pan: panOf(from.x, at), theirs, gain: 2 }]);
  heard.push(['crouch', { after: bout.met * on, pan: panOf(from.x, at), theirs }]);
  heard.push([breed === 'sneaky' ? 'slink' : 'swipe', { after: Math.max(0, bout.hits[0] * on - (breed === 'sneaky' ? 0.48 : 0.11)), pan, theirs, gain: -4 + 4 * hard }]);
  bout.hits.forEach((ms, i) => {
    const last = i === bout.hits.length - 1, much = last ? hard : 0.2 + 0.2 * hard;
    flash(layerOf(room, true), mid - way * 20 * px, chest, (230 + 260 * much) * px, bout.hold * 3, ms - 12);
    const flies = { x: mid, y: chest, way: breed === 'fluffy' ? -90 : way > 0 ? -28 : -152, wide: breed === 'fluffy' ? 200 : 95, sinks: 80 * px, after: ms + (last ? bout.hold * 0.5 : 0) };
    burst(layer, { ...flies, shape: 'tuft', n: Math.round(3 + 11 * much), ink: furOf(other.key), far: (90 + 170 * much) * px, size: (0.7 + 0.5 * much) * Math.max(0.6, px), ms: 760 });
    if (last && hard > 0.3) burst(layer, { ...flies, shape: 'spark', n: Math.round(2 + 6 * hard), ink: ['#fff6d8', '#ffd978'], wide: 170, far: (110 + 130 * hard) * px, sinks: 10 * px, size: 0.55 * Math.max(0.6, px), ms: 420 });
    if (last && hard > 0.2) burst(layer, { x: to.x, y: to.y - 6 * px, way: -90, wide: 170, shape: 'puff', n: Math.round(2 + 4 * hard), ink: ['#fbf4e2', '#e6d6ba'], far: 80 * px, sinks: -12 * px, size: 0.8 * Math.max(0.6, px), ms: 620, after: ms + bout.hold + 250 });
    shakes(room, (last ? 1 + 8 * hard : 1.6) * Math.max(0.6, px), way, ms);
    const slams = last && hard > 0.78; // a slam is a whole blow by itself; only how a fluffy one strikes is heard with it
    if (slams) heard.push(['slam', { after: ms * on, gain: -6 + 6 * hard, pan, theirs }]);
    if (!slams || breed === 'fluffy') heard.push([breed === 'fluffy' ? 'flop' : 'hit', { after: ms * on, gain: last ? -2 + 3 * hard : -3, pan, theirs }]);
  });
  const decided = bout.hits[bout.hits.length - 1];
  heard.push(['cracks', { after: (decided + bout.hold * 0.6) * on, pan: panOf(to.x, at), theirs }]);
  heard.push([hard > 0.7 ? 'yowl' : 'mew', { after: decided * on + 0.05, pan: panOf(to.x, at), theirs, gain: -2 + 2 * hard }]);
  if (loser === 'you' && hard > 0.4) heard.push(['hurt', { after: decided * on, gain: -6 + 5 * hard }]);
  const curtain = room?.querySelectorAll('.cats-curtain')[loser === 'foe' ? 0 : 1];
  moves(curtain, [0, 1, -0.6, 0.35, -0.18, 0].map((n) => ({ transform: `rotate(${(-way * n * (0.5 + 2.3 * hard)).toFixed(2)}deg)` })), 1100, { delay: decided + bout.hold, easing: 'ease-in-out' });
  // Behind the hedge they duck when one of theirs is thrown, and look out further when it is one of yours.
  room?.querySelectorAll('.cats-ears').forEach((ears, i) => moves(ears, [{ transform: 'none' }, { transform: `translateY(${loser === 'foe' ? 34 * hard : -16}%)`, offset: 0.2 }, { transform: `translateY(${loser === 'foe' ? 26 * hard : -12}%)`, offset: 0.7 }, { transform: 'none' }], 700, { delay: decided + 60 + i * 25, easing: 'ease-out' }));
  let off = false, timer = 0;
  asItMoves(layer, () => {
    if (off) return;
    for (const cue of heard) say(...cue);
    timer = window.setTimeout(isDecided, decided * on * 1000);
  });
  return () => {
    off = true;
    clearTimeout(timer);
  };
}

/** They are asked who comes to meet it. It growls, each time a little higher and sooner than before, and at every growl all of them behind the hedge duck alike: nobody is told who it will be, or whether anybody can. What comes back calls it off. */
export function waitScene(act: HTMLElement, { x, who }: { x: number; who: Who }, at: Layout, pace: number): () => void {
  const room = act.closest('.cats'), px = at.k * at.s;
  const timers = growlsAt(pace).map((ms, i) => setTimeout(() => {
    say('growl', { pan: panOf(x, at), theirs: who === 'foe', pitch: 1.4 * i, gain: -3 + i });
    moves(act.querySelector('.cats-cat'), [0, 1.6, -1.6, 1.4, -1.2, 0.8, 0].map((n) => ({ transform: `translateX(${n * px}px)` })), 240);
    if (who === 'you') room?.querySelectorAll('.cats-ears, .cats-thing[data-where=ears] .cats-act').forEach((one) => moves(one, [{ transform: 'none' }, { transform: `translateY(${(11 + i * 2) * px}px)`, offset: 0.3 }, { transform: 'none' }], 320, { easing: 'ease-out' }));
  }, ms));
  return () => timers.forEach(clearTimeout);
}

interface Down { x: number; y: number; who: Who; where: 'hand' | 'sill' | 'house' | 'ears' | 'gone'; place?: PlaceName; card: CatCard | undefined }

/** A cat has come down: it gives under its weight, and what it comes down on answers. */
export function downScene(thing: HTMLElement, { x, y, who, where, place, card }: Down, at: Layout): void {
  const room = thing.closest('.cats'), layer = layerOf(room), heavy = heavyOf(card), size = where === 'house' && who === 'foe' ? 0.5 : 1, px = at.k * at.s * size, small = Math.max(size * 0.62, px);
  const how = { pan: panOf(x, at), theirs: who === 'foe', gain: -3 + 6 * heavy };
  if (!thing.dataset.bout) lands(thing.querySelector('.cats-act'), heavy); // on the fast pace it strikes out of its jump
  const puffs = (n: number, ink: string[], shape: Shape = 'puff') => {
    for (const way of [-168, -12]) burst(layer, { x: x + (way < -90 ? -26 : 26) * px, y: y - 5 * px, way, wide: 40, shape, n, ink, far: (36 + 50 * heavy) * px, sinks: -8 * px, size: (0.5 + 0.3 * heavy) * small, ms: 480 });
  };
  if (where === 'hand') {
    say('pad', { ...how, gain: how.gain - 2 });
    return;
  }
  if (where === 'sill') {
    puffs(heavy > 0.5 ? 3 : 2, ['#fbf4e2', '#e9dcc0']);
    say('thump', { ...how, gain: -3 + 7 * heavy });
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

/** The blanket is off, and there it sits. */
export function unveilScene(act: Element | null, { x, who, card }: { x: number; who: Who; card: CatCard | undefined }, at: Layout): void {
  say('whisk', { pan: panOf(x, at), theirs: who === 'foe' });
  lands(act, heavyOf(card) * 0.6);
}

const APART = 95; // ms from one cat out of the basket to the next
let free = 0; // when the next may come
/** Out of the basket, in a bow, onto the blanket; one after another. */
export function outOfBasket(thing: HTMLElement, at: Layout): Animation | null {
  const x = at.basket.x - (thing.offsetLeft + thing.offsetWidth / 2), y = at.basket.y - at.basket.w * 0.4 - (thing.offsetTop + thing.offsetHeight * 0.7), high = 90 * at.k * at.s, steps = 8;
  const basket = thing.closest('.cats')?.querySelector('.cats-basket');
  const now = performance.now(), delay = Math.max(0, free - now);
  free = now + delay + APART;
  moves(basket, [0, -5, 4, -2, 0].map((n) => ({ transform: `rotate(${n}deg)` })), 240, { delay });
  return moves(thing, Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, left = 1 - t;
    return { translate: `${(x * left).toFixed(1)}px ${(y * left - high * 4 * t * left).toFixed(1)}px`, scale: String(0.55 + 0.45 * Math.min(1, t * 1.8)), opacity: i ? 1 : 0, zIndex: 36 };
  }), 330 + Math.abs(x) * 0.12, { delay, fill: 'backwards', easing: 'cubic-bezier(.35,.1,.6,1)' });
}

/** So much of its way over the hedge one of theirs looks out first. */
export const LOOKS = 0.38;
/** One of theirs looks over the hedge and jumps onto the sill, growing on the way; `springs` is called as it lets go of the hedge. */
export function overHedge(thing: HTMLElement, at: Layout, ms: number, springs: () => void): Animation | null {
  const { hedge, ears, stand: { foe }, standU, k, s } = at, [cx, cy] = [thing.offsetLeft + thing.offsetWidth / 2, thing.offsetTop + thing.offsetHeight / 2], small = (ears.u * 1.3) / standU, x = ears.x - ears.w * 0.3;
  /** With its feet there, and so large. */
  const stands = (fx: number, fy: number, size: number, zIndex: number, more: Keyframe = {}): Keyframe => ({ translate: `${(fx - cx - size * (foe.x - cx)).toFixed(1)}px ${(fy - cy - size * (foe.y - cy)).toFixed(1)}px`, scale: size.toFixed(3), zIndex, ...more });
  const up = hedge.y + hedge.h * 0.35, high = 70 * k * s;
  const flight = moves(thing, [
    stands(x, hedge.y + hedge.h + 30 * k * s, small, 6, { easing: 'cubic-bezier(.2,.8,.3,1.2)' }), stands(x, up, small, 6, { offset: 0.17 }), stands(x, up, small, 6, { offset: 0.28, easing: 'ease-in' }), stands(x, up + 9 * k * s, small, 6, { offset: LOOKS - 0.01 }),
    ...Array.from({ length: 7 }, (_, i) => {
      const t = i / 6;
      return stands(x + (foe.x - x) * t, up + (foe.y - up) * t - high * 4 * t * (1 - t), small + (1 - small) * t, 40, { offset: LOOKS + (1 - LOOKS) * t });
    }),
  ], ms);
  const springsHeard = () => say('play', { pan: panOf(ears.x, at), theirs: true });
  if (!flight) {
    springsHeard();
    return null;
  }
  moves(thing.closest('.cats')?.querySelector('.cats-hedge'), [0, -4, 3, -1.5, 0].map((n) => ({ transform: `translateY(${n * k * s}px)` })), 260, { easing: 'ease-in-out' });
  setTimeout(() => {
    springs();
    springsHeard();
  }, ms * LOOKS);
  return flight;
}

/** A friend who is brought runs in after who brings her: up out of your basket, over the floor before the blanket in a few bounds, and up to where she lies; theirs comes from behind the hedge and runs along it. */
export function friendComes(thing: HTMLElement, { x, y, who }: { x: number; y: number; who: Who }, at: Layout, ms: number): Animation | null {
  const { hedge, lap, k, s } = at, yours = who === 'you', px = k * s * (yours ? 1 : 0.6), from = friendFrom(who, at), way = Math.sign(x - from.x) || 1, far = Math.abs(x - from.x), room = thing.closest('.cats');
  const [cx, cy] = [thing.offsetLeft + thing.offsetWidth / 2, thing.offsetTop + thing.offsetHeight / 2], floor = (fx: number) => (yours ? edgeAt(lap, fx) - 7 * px : hedge.y - 14 * k * s);
  const [out, up] = [Math.min(150 * px, far * 0.35), Math.min(190 * px, far * 0.45)], bounds = Math.min(3, Math.round((far - out - up) / (200 * px))), run = (far - out - up) * way;
  /** Where her feet are down, how long the way there takes, how high it goes, and in front of what. */
  const feet = [
    { x: from.x, y: from.y, takes: 0, high: 0, z: yours ? 36 : 6 }, { x: from.x + out * way, y: floor(from.x + out * way), takes: 1.35, high: 70 * px, z: yours ? 36 : 6 },
    ...Array.from({ length: bounds }, (_, i) => {
      const fx = from.x + out * way + (run * (i + 1)) / bounds;
      return { x: fx, y: floor(fx), takes: 1, high: 34 * px, z: yours ? 25 : 6 };
    }),
    { x, y, takes: 1.7, high: 62 * px, z: yours ? 36 : 6 },
  ];
  const all = feet.reduce((sum, f) => sum + f.takes, 0), frames: Keyframe[] = [];
  let since = 0;
  feet.slice(1).forEach((to, i) => {
    const was = feet[i];
    for (let n = i ? 1 : 0; n <= 5; n++) {
      const t = n / 5, size = yours && !i ? 0.6 + 0.4 * t : 1, [fx, fy] = [was.x + (to.x - was.x) * t, was.y + (to.y - was.y) * t - to.high * 4 * t * (1 - t)];
      frames.push({ offset: Math.min(1, (since + to.takes * t) / all), translate: `${(fx - cx - size * (x - cx)).toFixed(1)}px ${(fy - cy - size * (y - cy)).toFixed(1)}px`, scale: size.toFixed(2), rotate: `${(way * (t - 0.5) * 16).toFixed(1)}deg`, zIndex: to.z });
    }
    since += to.takes;
    if (i < feet.length - 2) burst(layerOf(room), { x: to.x, y: to.y, way: way > 0 ? -160 : -20, wide: 40, shape: 'puff', n: 2, ink: ['#fbf4e2', '#e9dcc0'], far: 40 * px, sinks: -8 * px, size: 0.5 * Math.max(0.5, px), ms: 380, after: (since / all) * ms });
  });
  const flight = moves(thing, frames, ms, { fill: 'backwards' });
  if (!flight) return null;
  if (yours) moves(room?.querySelector('.cats-basket'), [0, -6, 5, -2, 0].map((n) => ({ transform: `rotate(${n}deg)` })), 280);
  else moves(room?.querySelector('.cats-hedge'), [0, -4, 3, -1.5, 0].map((n) => ({ transform: `translateY(${n * k * s}px)` })), 260, { easing: 'ease-in-out' });
  return fromNow(flight);
}

/** Where the mouth of a cat is that has another one by the scruff, from its feet, px: so far before them, and so far over them. `u`: pixels to a unit. */
export function mouthOf(key: string, u: number, pose: 'sit' | 'leap' = 'sit'): { x: number; y: number } {
  const { head: [x, y], size } = frameOf(key, pose), z = u * size;
  return pose === 'leap' ? { x: (x + 9) * z, y: (y + 17) * z } : { x: (Math.abs(x) + 44) * z, y: (y + 22) * z };
}

/** The one that won takes the other home. */
export interface Carry { best: string; lost: string; /** Their coats. */ coats: { best: string; lost: string }; who: Who; ring: boolean; from: { best: Stood; lost: Stood }; ms: number }
interface Stood { x: number; y: number; /** Pixels to a unit. */ u: number }
/** From where they stand when the fight is over (`ends` of the same bout), or from where they sit. */
export function carryOf(beat: CatBeat, trick: Trick | null, board: CatsBoard, at: Layout): Carry | null {
  const [best, lost] = [beat.cat, beat.takes], [a, b] = [board.cards[best ?? ''], board.cards[lost ?? '']], who = trick?.winner;
  if (!best || !lost || !a || !b || !who) return null;
  const { half, grow, mid, y } = ringOf(at), u = at.standU * at.s, sat = (one: Who): Stood => ({ ...at.stand[one], u }), other: Who = who === 'you' ? 'foe' : 'you', coats = { best: a.key, lost: b.key }, ms = landsMs(beat, trick, at);
  if (!beat.ring) return { best, lost, coats, who, ring: false, from: { best: sat(who), lost: sat(other) }, ms };
  const ends = boutOf(a.breed, ((who === 'you' ? -2 : 2) * half) / grow, hardOf(trick, board), 1000, at.k * at.s, 100 * u, grow, mouthOf(a.key, u).x).ends!, side = who === 'you' ? 1 : -1;
  return { best, lost, coats, who, ring: true, from: { best: { x: mid + side * half + grow * ends.best, y, u: u * grow }, lost: { x: mid - side * half + grow * ends.lost, y, u: u * grow } }, ms };
}

/** One of the two on the way home: the one that won leaps with the other hanging from its mouth, in one bow and at one pace, and lets go of it over its place. `turns` says which way it faces, and from when; `sits`: the other one has not got to it yet. What comes back is its flight. */
export function carriedHome(thing: HTMLElement, { x, y, u }: Stood, { best, coats, ring, from, ms: all }: Carry, home: Record<'best' | 'lost', Stood>, at: Layout, turns: (way: 'left' | 'right' | 'sits') => void): Animation | null {
  const wins = thing.dataset.thing === best, first = ring ? 0 : OVER_MS, ms = wins ? all : first + (all - first) * CARRIED, { best: a, lost: b } = from, to = home.best, k = at.k * at.s;
  const over = Math.sign(b.x - a.x) || 1, near = { x: ring ? a.x : b.x - over * mouthOf(coats.best, a.u).x, y: b.y, u: a.u }, way = Math.sign(to.x - near.x) || over, high = 58 * k + Math.abs(to.x - near.x) * 0.1;
  const [cx, cy] = [thing.offsetLeft + thing.offsetWidth / 2, thing.offsetTop + thing.offsetHeight / 2], ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2) * 0.55 + t * 0.45;
  /** With its feet, or its scruff, there, and so large. */
  const stands = (fx: number, fy: number, size: number, offset: number): Keyframe => ({ offset, translate: `${(fx - cx - (size / u) * (x - cx)).toFixed(1)}px ${(fy - cy - (size / u) * (y - cy)).toFixed(1)}px`, scale: (size / u).toFixed(3), zIndex: wins ? 40 : 41 });
  /** The one that won, `t` of its way from where it has the other. */
  const goes = (t: number): Stood => ({ x: near.x + (to.x - near.x) * t, y: near.y + (to.y - near.y) * t - high * 4 * t * (1 - t), u: near.u + (to.u - near.u) * t });
  const mouth = (t: number) => { const p = goes(t), m = mouthOf(coats.best, p.u, 'leap'); return { x: p.x + way * m.x, y: p.y + m.y - LIFTS * p.u }; };
  const scruff = 96, lies = home.lost, steps = 14, frames: Keyframe[] = [];
  if (first) for (let i = 0; i < 6; i++) { // over to it
    const t = i / 6;
    frames.push(wins ? stands(a.x + (near.x - a.x) * t, a.y - 46 * k * 4 * t * (1 - t), a.u, (first * t) / ms) : stands(b.x, b.y, b.u, (first * t) / ms)); // it sits, and sees it come
  }
  for (let i = 0; i <= steps; i++) {
    const part = i / steps, offset = (first + (ms - first) * part) / ms, t = ease(wins ? part : part * CARRIED);
    if (wins) {
      const p = goes(t);
      frames.push(stands(p.x, p.y, p.u, offset));
      continue;
    }
    const m = mouth(t), takes = Math.min(1, part / 0.14), drops = Math.max(0, (part - 0.76) / 0.24) ** 1.6, held = { x: b.x + (m.x - b.x) * takes, y: b.y - scruff * b.u + (m.y - b.y + scruff * b.u) * takes }, size = b.u + (lies.u - b.u) * t;
    frames.push(stands(held.x + (lies.x - held.x) * drops, held.y + (lies.y - scruff * lies.u * 0.7 - held.y) * drops, size + (lies.u - size) * drops, offset));
  }
  const flight = moves(thing, frames, ms, { fill: 'backwards' });
  if (!flight) return null;
  turns(first ? (!wins ? 'sits' : over > 0 ? 'right' : 'left') : way > 0 ? 'right' : 'left');
  if (first) setTimeout(() => turns(way > 0 ? 'right' : 'left'), first);
  if (wins) say('play', { after: first / 1000, pan: panOf(near.x, at), theirs: from.best.x < from.lost.x });
  else {
    say('mew', { after: first / 1000 + 0.04, pan: panOf(b.x, at), pitch: -4, gain: -5 });
    // It hangs, and lags behind, and swings through as it is let go.
    moves(actOf(thing), [{ transform: 'none' }, { transform: 'none', offset: first / ms }, { transform: `rotate(${way * 24}deg)`, offset: first / ms + (1 - first / ms) * 0.3 }, { transform: `rotate(${way * 13}deg)`, offset: first / ms + (1 - first / ms) * 0.7 }, { transform: `rotate(${way * -12}deg)` }], ms, { easing: 'ease-in-out' });
  }
  return flight;
}
/** So far over its feet a cat is drawn that is in the air, in its units. */
export const LIFTS = 26;

const HOP_MS = 380;
/** So far into its hop a cat is highest, ms: there its number is turned over, if it has another one now. */
export const HOP_UP = 200;
/** When the cat that sits at `i` of `n` hops: as your turn begins from the left to the right; where the couch has changed what they are worth (`couch`), once the cat is down there, from the couch outwards and slower, so that each is seen to get it. */
export const hopMs = (i: number, n: number, couch: boolean): number => (couch ? 130 + (n - 1 - i) * 75 : i * 45);
const hops = (cat: HTMLElement, delay: number) =>
  moves(cat.querySelector('.cats-act'), [{ transform: 'none' }, { transform: 'scale(1.05, .92)', offset: 0.2, easing: 'ease-out' }, { transform: 'translateY(-11%) translateY(-10px) scale(.97, 1.05)', offset: 0.55, easing: 'ease-in' }, { transform: 'scale(1.06, .93)', offset: 0.82 }, { transform: 'none' }], HOP_MS, { delay });

/** The head of a house gets up on its shelf, large, and looks at you: it is its house that is asked. */
function rises(room: Element | null, who: Who, large: number, after: number): void {
  moves(room?.querySelector(`.cats-boss[data-thing=${who}_head] .cats-act`), [
    { transform: 'none' }, { transform: 'scale(1.1, .82)', offset: 0.14, easing: 'cubic-bezier(.2, .8, .3, 1)' }, { transform: `translateY(-5%) scale(${(large * 0.97).toFixed(3)}, ${(large * 1.05).toFixed(3)})`, offset: 0.36 },
    { transform: `scale(${large})`, offset: 0.46 }, { transform: `scale(${large})`, offset: 0.74, easing: 'cubic-bezier(.5, 0, .4, 1)' }, { transform: 'scale(1.05, .95)', offset: 0.92 }, { transform: 'none' },
  ], 720, { delay: after });
  moves(room?.querySelector(`.cats-boss[data-thing=${who}_head] .cats-nod`), [{ transform: 'none' }, { transform: 'none', offset: 0.44 }, { transform: 'rotate(5deg) translateY(-2px)', offset: 0.58 }, { transform: 'none', offset: 0.76 }, { transform: 'none' }], 720, { delay: after });
}
const handOf = (room: Element | null) => [...(room?.querySelectorAll<HTMLElement>('.cats-thing[data-where=hand]') ?? [])].sort((a, b) => a.offsetLeft - b.offsetLeft);
const earsStir = (room: Element | null, after: number) => room?.querySelectorAll('.cats-ears').forEach((ears, i) => moves(ears, [{ transform: 'none' }, { transform: 'translateY(-26%)', offset: 0.4 }, { transform: 'none' }], 380, { delay: after + i * 55, easing: 'ease-in-out' }));

/** A round begins, and a house has the lead, `after` so many ms: its lamp goes on (`Lamp`), its head rises, its three places come alight one after another, for one of them is to be named, and those who may go stir: your hand, or the ears behind the hedge. The arrow comes by itself (`cats-lead`). */
export function leadScene(room: Element | null, who: Who, after: number): void {
  const yours = who === 'you';
  rises(room, who, yours ? 1.34 : 1.8, after + 60);
  say(yours ? 'turn' : 'theirs', { after: (after + 200) / 1000 });
  [...(room?.querySelectorAll<HTMLElement>(`.cats-place${yours ? ':not([data-theirs])' : '[data-theirs]'}`) ?? [])].sort((a, b) => a.offsetLeft - b.offsetLeft).forEach((place, i) => {
    place.style.setProperty('--on', `${after + 160 + i * 90}ms`);
    place.dataset.offers = '';
    setTimeout(() => delete place.dataset.offers, after + 160 + i * 90 + 620);
  });
  if (yours) handOf(room).forEach((cat, i, all) => hops(cat, after + 200 + hopMs(i, all.length, false)));
  else earsStir(room, after + 160);
}

/** You are asked for an answer: the ring falls into its place beside their cat (`cats-meet`), your head of the house gets up, and your cats bob up one after another. */
export function turnScene(room: Element | null): void {
  say('turn', { after: 0.18 });
  rises(room, 'you', 1.2, 40);
  handOf(room).forEach((cat, i, all) => hops(cat, hopMs(i, all.length, false)));
}

/** Steps from one cat of the hand to the next, in half tones. */
const STEPS = [0, 2, 4, 7, 9, 12, 14, 16];
/** The couch does more for a cat of your hand than before, or less, and in `ms` the number on its collar is turned over: it hops, and is heard, higher than the one before it, or lower. `nth`: after how many others. */
export function couchScene(cat: HTMLElement, up: boolean, nth: number, ms: number, at: Layout): void {
  const act = cat.querySelector<HTMLElement>('.cats-act'), tag = cat.querySelector<HTMLElement>('.cats-tag'), px = Math.max(0.6, at.k * at.s), x = cat.offsetLeft + cat.offsetWidth / 2, step = STEPS[Math.min(STEPS.length - 1, nth)];
  hops(cat, Math.max(0, ms - HOP_UP));
  if (up) burst(layerOf(cat.closest('.cats')), { shape: 'spark', n: 6, ink: ['#fff6d8', '#ffd978', '#ffc93c'], x, y: cat.offsetTop + (act?.offsetTop ?? 0) + (tag?.offsetTop ?? 0), way: -90, wide: 230, far: 80 * px, sinks: 8, size: 0.44 * px, ms: 440, after: ms });
  say('better', { after: ms / 1000, pitch: up ? step : -3 - step, gain: up ? 0 : -2, pan: panOf(x, at) });
}

/** A cat as it stands in a house, or its shade there. */
const catIn = (room: Element | null, who: Who, cat: string): HTMLElement | null =>
  room?.querySelector<HTMLElement>(`:is(.cats-thing[data-thing="${cat}"], .cats-shade[data-shade="${cat}"])[data-home^="${who}."]:not([data-ghost])`) ?? room?.querySelector<HTMLElement>(`.cats-thing[data-thing="${cat}"]:not([data-ghost])`) ?? null;

const GOLD = ['#fff6d8', '#ffd978', '#ffc93c'], MOSS = ['#b8cf6a', '#8fae3c', '#6f8f35'];
/** One of those that bring a house many points sits up with what it brings, heard a step higher than the one before it; one that costs it some goes flat, and is heard a step lower. `nth`: after how many others; null: it brings all of them, and has just come down. */
export function countScene(room: Element | null, { who, cat, by }: Share, nth: number | null, at: Layout): void {
  const thing = catIn(room, who, cat), px = at.k * at.s * (who === 'foe' ? 0.6 : 1);
  if (!thing) return;
  const x = thing.offsetLeft + thing.offsetWidth / 2, y = thing.offsetTop;
  if (by < 0) {
    burst(layerOf(room), { shape: 'crumb', n: 4, ink: MOSS, x, y: y + 14 * px, way: -90, wide: 150, far: 60 * px, sinks: 46 * px, size: 0.26 * Math.max(0.5, px), ms: 480 });
    const down = moves(actOf(thing), [{ transform: 'translateY(-3%) scale(.96, 1.06)', easing: 'ease-in' }, { transform: 'scale(1.16, .74)', offset: 0.36, easing: 'cubic-bezier(.2, .8, .3, 1)' }, { transform: 'scale(.99, 1.02)', offset: 0.74 }, { transform: 'none' }], 320);
    if (down) fromNow(down);
    say('count', { pan: panOf(x, at), theirs: who === 'foe', pitch: [9, 7, 4, 2, 0][(nth ?? 0) % 5] - 12 * Math.floor((nth ?? 0) / 5) - (who === 'foe' ? 5 : 0) });
    return;
  }
  burst(layerOf(room), { shape: 'spark', n: nth === null ? 9 : 5, ink: GOLD, x, y: y + 6 * px, way: -90, wide: 210, far: 84 * px, sinks: 10 * px, size: 0.46 * Math.max(0.5, px), ms: 460 });
  if (nth === null) return; // it is heard as it gets to the house (`paidScene`)
  const up = moves(actOf(thing), [{ transform: 'scale(1.1, .72)', easing: 'cubic-bezier(.2, .8, .3, 1)' }, { transform: `translateY(${(-17 * px).toFixed(1)}px) scale(.95, 1.1)`, offset: 0.42, easing: 'ease-in' }, { transform: 'scale(1.05, .94)', offset: 0.76 }, { transform: 'none' }], 270);
  if (up) fromNow(up);
  say('count', { pan: panOf(x, at), theirs: who === 'foe', pitch: [0, 2, 4, 7, 9][nth % 5] + 12 * Math.floor(nth / 5) - (who === 'foe' ? 5 : 0), gain: Math.min(3, nth * 0.6) });
}

/** What a cat has brought flies from over it to the plate of its house, in a bow, faster and faster, and leaves a few sparks on the way. */
export function fliesHome(chip: HTMLElement, from: { x: number; y: number }, who: Who, h: number, at: Layout, ms: number): void {
  const { x, y, h: plate } = at[who].score, [dx, dy] = [x - from.x, y - from.y], far = Math.hypot(dx, dy), high = Math.max(h * 0.9, far * 0.16), steps = 9, room = chip.closest('.cats'), size = Math.min(1.7, (plate * 0.62) / h);
  /** Where it is after `t` of the time, and how large. */
  const way = (t: number) => { const p = t ** 1.7; return [dx * p, dy * p - high * 4 * p * (1 - p), 1 + (size - 1) * p] as const; };
  moves(chip, Array.from({ length: steps + 1 }, (_, i) => {
    const [px, py, z] = way(i / steps);
    return { transform: `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) scale(${z.toFixed(3)}) rotate(${(Math.sign(dx || 1) * 10 * Math.sin((Math.PI * i) / steps)).toFixed(1)}deg)`, opacity: i === steps ? 0 : 1 };
  }), ms, { fill: 'forwards' });
  for (const t of [0.45, 0.65, 0.82]) {
    const [px, py] = way(t);
    burst(layerOf(room), { shape: 'spark', n: 2, ink: ['#fff', '#bcd0ff', '#ffe08a'], x: from.x + px, y: from.y + py, way: 90, wide: 300, far: h * 0.5, sinks: h * 0.3, size: Math.max(0.16, h / 130), ms: 300, after: ms * t });
  }
}

/** Point after point goes onto the plate, so many ms apart, and so many at the most are told one by one. */
export const TICK_MS = 42, TICKS = 9;
/** It is there: the plate of the house takes it point by point, each heard a step higher than the one before it (`since`: after how many others). */
export function paidScene(room: Element | null, who: Who, by: number, since: number, at: Layout): void {
  const { x, y, h } = at[who].score, px = h / 104, theirs = who === 'foe', ticks = Math.min(TICKS, by);
  for (let k = 0; k < ticks; k++) say('tick', { after: (k * TICK_MS) / 1000, pitch: LADDER[Math.min(LADDER.length - 1, since + k)] - (theirs ? 5 : 0), pan: panOf(x, at), theirs, gain: Math.min(3, (since + k) * 0.4) });
  burst(layerOf(room), { shape: 'spark', n: 3 + Math.min(6, by), ink: GOLD, x, y, way: -90, wide: 360, far: 130 * px, sinks: 14 * px, size: 0.62 * Math.max(0.4, px), ms: 460 });
}
/** Nothing more comes: what all of it came to is heard as one, there is light behind yours, and the head of the house hops, the more the higher. */
export function closesScene(room: Element | null, who: Who, sum: number, at: Layout): void {
  const { x, y, h } = at[who].score, theirs = who === 'foe', high = 10 + 3.4 * Math.min(10, sum), head = room?.querySelector(`.cats-boss[data-thing=${who}_head] .cats-act`);
  if (!theirs) flash(layerOf(room, true), x, y, h * (2 + 0.16 * Math.min(10, sum)), 260, 0); // theirs hangs behind that light
  moves(head, hop(high * at.k * at.s * (theirs ? 0.5 : 1)), 340 + 10 * Math.min(10, sum), { iterations: sum >= 8 ? 2 : 1 });
  if (sum >= GREAT) sumScene(room, who, sum, at);
  else say(theirs ? 'theirpoints' : 'points', { pan: panOf(x, at), theirs, gain: Math.min(3, sum - 2) });
}
/** So many points in one go are a great gain. */
const GREAT = 7;

/** All of them are counted: what they come to is heard as one, and shines, or falls. */
export function sumScene(room: Element | null, who: Who, points: number, at: Layout): void {
  const { x, y, h } = at[who].score, px = h / 104;
  if (points < 0) {
    burst(layerOf(room), { shape: 'crumb', n: Math.min(16, 6 - points), ink: MOSS, x, y, way: 90, wide: 200, far: 90 * px, sinks: 120 * px, size: 0.5 * Math.max(0.4, px), ms: 620 });
    say('lost', { pan: panOf(x, at), theirs: who === 'foe', pitch: -5, gain: Math.min(3, -points * 0.4) });
    return;
  }
  burst(layerOf(room), { shape: 'spark', n: Math.min(18, 6 + points), ink: GOLD, x, y, way: -90, wide: 360, far: 190 * px, sinks: 16 * px, size: 0.8 * Math.max(0.4, px), ms: 620 });
  say('sum', { pan: panOf(x, at), theirs: who === 'foe', pitch: who === 'foe' ? -5 : 0, gain: Math.min(3, (points - 4) * 0.3) });
}

/** Who lies there, and the shades of those who count there. */
const homes = (room: Element | null, home: string) => [...(room?.querySelectorAll<HTMLElement>(`:is(.cats-thing, .cats-shade)[data-home^="${home}"]`) ?? [])];
const actOf = (thing: Element) => thing.querySelector('.cats-act');

/** A cat is held over a place of yours: who is there already looks up, and the bowl is touched. */
export function overScene(room: Element | null, place: PlaceName): void {
  homes(room, `you.${place}`).forEach((cat, i) => {
    moves(actOf(cat), [{ transform: 'none' }, { transform: 'translateY(-3px) scale(.98, 1.05)', offset: 0.4 }, { transform: 'none' }], 260, { delay: i * 35, easing: 'ease-out' });
    moves(cat.querySelector('.cats-nod'), [{ transform: 'none' }, { transform: 'translateY(-4px) rotate(-6deg)', offset: 0.3 }, { transform: 'translateY(-4px) rotate(-6deg)', offset: 0.7 }, { transform: 'none' }], 620, { delay: i * 35, easing: 'ease-in-out' });
  });
  if (place === 'bowl') moves(room?.querySelector('.cats-bowl[data-who=you]'), [0, 3, -2.4, 1.2, 0].map((n) => ({ transform: `rotate(${n}deg)` })), 300);
}

/** One sends another away: it gets up towards where that one runs, and so everybody sees whose doing it is. Who drives them off growls at it; else it is a paw. */
export function sendScene(room: Element | null, { sent_by, cat, does }: CatBeat, at: Layout): void {
  const [sends, goes] = [sent_by, cat].map((id) => room?.querySelector<HTMLElement>(`.cats-thing[data-thing="${id}"]:not([data-ghost])`));
  if (!sends) return;
  const mid = (thing: HTMLElement) => thing.offsetLeft + thing.offsetWidth / 2, x = mid(sends), way = goes && mid(goes) < x ? -1 : 1, foe = sends.dataset.home?.startsWith('foe') ?? false;
  const drives = does === 'drives', much = drives ? 1 : 0.6, px = at.k * at.s * (foe ? 0.6 : 1), up = (part: number) => `translate(${(way * 12 * much * part * px).toFixed(1)}px, ${(-20 * much * part * px).toFixed(1)}px) rotate(${(way * 7 * much * part).toFixed(1)}deg)`;
  moves(actOf(sends), [
    { transform: 'scale(1.07, .86)', easing: 'cubic-bezier(.2, .8, .3, 1)' }, { transform: `${up(1)} scale(.96, ${1 + 0.18 * much})`, offset: 0.32 }, { transform: `${up(0.8)} scale(.97, ${1 + 0.15 * much})`, offset: 0.62, easing: 'ease-in' },
    { transform: 'scale(1.06, .92)', offset: 0.84 }, { transform: 'none' },
  ], 520);
  if (drives) burst(layerOf(room), { shape: 'puff', n: 3, ink: ['#fbf4e2', '#e6d6ba'], x: x + way * sends.offsetWidth * 0.4, y: sends.offsetTop + sends.offsetHeight * 0.8, way: way > 0 ? -18 : -162, wide: 60, far: 90 * px, sinks: -8 * px, size: 0.7 * Math.max(0.5, px), ms: 480, after: 90 });
  say(drives ? 'growl' : 'pad', { pan: panOf(x, at), theirs: foe, gain: drives ? 1 : -2 });
}

/** The number that is beaten is knocked off its collar: up in a bow the way of the blow, over and over, down on the sill, where it bounces and lies until the two are gone. `coin`: it stands at the collar. `left`: how long the fight goes on, ms. */
export function knockedOff(coin: HTMLElement, way: number, down: number, hard: number, left: number, at: Layout): void {
  const px = at.k * at.s, far = (112 + 64 * hard) * px * way, high = (84 + 70 * hard) * px, ms = Math.max(620, left), at_ = (part: number) => part / ms;
  const bow = (t: number, x0: number, x1: number, y0: number, y1: number, up: number) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - up * 4 * t * (1 - t)] as const, frames: Keyframe[] = [{ offset: 0, transform: 'scale(1.1)' }, { offset: at_(60), transform: 'scale(1.28, 1.16) rotate(-6deg)' }];
  const put = (since: number, lasts: number, [x0, x1]: [number, number], [y0, y1]: [number, number], up: number, [r0, r1]: [number, number]) => {
    for (let i = 1; i <= 6; i++) { const t = i / 6, [x, y] = bow(t, x0, x1, y0, y1, up); frames.push({ offset: at_(since + lasts * t), transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(r0 + (r1 - r0) * t).toFixed(0)}deg) scale(${(1.28 - 0.28 * Math.min(1, t + (since > 60 ? 1 : 0))).toFixed(2)})` }); }
  };
  put(60, 330, [0, far * 0.8], [0, down], high, [0, 330 * way]);
  put(390, 130, [far * 0.8, far * 0.95], [down, down], high * 0.16, [330 * way, 362 * way]);
  put(520, 80, [far * 0.95, far], [down, down], high * 0.04, [362 * way, 376 * way]);
  if (ms > 640) frames.push({ offset: 1, transform: String(frames[frames.length - 1].transform) });
  moves(coin, frames, ms, { fill: 'both' });
  const x = coin.offsetLeft + far * 0.8;
  say('clink', { after: 0.39, pan: panOf(x, at), gain: 2 * hard });
  say('clink', { after: 0.52, pan: panOf(x, at), gain: -7, pitch: 3 });
}

const LIT = [0, 0.16, 0.72, 1].map((offset, i) => ({ offset, filter: `drop-shadow(0 0 2px rgb(255 251 224 / ${i % 3 ? 1 : 0})) drop-shadow(0 0 ${i % 3 ? 14 : 0}px rgb(255 201 60 / ${i % 3 ? 1 : 0}))`, ...(i % 3 ? { opacity: 1 } : {}) })); // a shade is as clear as the cat for as long
/** A cat does something in the house it does not lie in, or has filled a bowl: it jumps up, and it and its place there (its shade, or the sign of the couch) light up together, so that everybody sees whose doing it is. */
export function didScene(room: Element | null, { cat, side, place }: Work, at: Layout, after = 0): void {
  const does = room?.querySelector<HTMLElement>(`.cats-thing[data-thing="${cat}"]:not([data-ghost])`), there = place === 'couch' ? room?.querySelector<HTMLElement>(`.cats-sign[data-who=${side}][data-place-sign=couch]`) : catIn(room, side, cat);
  if (!does) return;
  for (const one of new Set([does, there])) {
    const act = one && (actOf(one) ?? one), small = one?.dataset.home?.startsWith('foe') ? 1.5 : 1.16;
    moves(act, LIT, 900, { delay: after });
    moves(act, [{ transform: 'none' }, { transform: `scale(${small * 1.06}, ${small * 0.8})`, offset: 0.2, easing: 'cubic-bezier(.2, .8, .3, 1)' }, { transform: `translateY(-14%) scale(${small})`, offset: 0.5, easing: 'ease-in' }, { transform: 'scale(1.06, .92)', offset: 0.84 }, { transform: 'none' }], 420, { delay: after });
  }
  say('did', { after: after / 1000, pan: panOf(does.offsetLeft + does.offsetWidth / 2, at), theirs: does.dataset.home?.startsWith('foe') });
}

/** Everybody at that bowl heaves, three times, and then it comes. As long as the voices `sick` and `splat`. */
export function sickScene(room: Element | null, who: Who, at: Layout): void {
  const { bowl } = at[who], px = at.k * at.s * (who === 'foe' ? 0.6 : 1), layer = layerOf(room), heave = (deep: number): Keyframe[] => [{ transform: `translateY(-2%) scale(${1 - deep * 0.5}, ${1 + deep})` }, { transform: `scale(${1 + deep}, ${1 - deep})` }];
  homes(room, `${who}.bowl`).forEach((cat, i) => moves(actOf(cat), [
    { transform: 'none' }, ...[0.07, 0.1, 0.15].flatMap((deep, n) => heave(deep).map((k, j) => ({ ...k, offset: (n * 250 + (j ? 190 : 80)) / 1300 }))),
    { transform: 'translateY(4%) scale(1.22, .7)', offset: 760 / 1300, easing: 'cubic-bezier(.2,.7,.3,1)' }, { transform: 'scale(.97, 1.04)', offset: 980 / 1300 }, { transform: 'none' },
  ], 1300, { delay: i * 18 }));
  for (const [shape, n, size, ink] of [['crumb', 12, 0.34, ['#8fae3c', '#6f8f35', '#b8cf6a']], ['puff', 5, 0.9, ['#a9c257', '#8fae3c']]] as const) {
    burst(layer, { shape, n, size: size * Math.max(0.5, px), ink, x: bowl.x, y: bowl.y - 60 * px, way: -90, wide: 150, far: 170 * px, sinks: shape === 'crumb' ? 130 * px : -30 * px, ms: 820, after: 720 });
  }
  shakes(room, 5 * Math.max(0.6, px), 1, 730);
}

/** They are well again: up, and a breath of relief. */
export function wellScene(room: Element | null, who: Who): void {
  homes(room, `${who}.bowl`).forEach((cat, i) => moves(actOf(cat), [{ transform: 'none' }, { transform: 'scale(1.08, .86)', offset: 0.25 }, { transform: 'translateY(-14%) scale(.96, 1.08)', offset: 0.55 }, { transform: 'scale(1.05, .92)', offset: 0.82 }, { transform: 'none' }], 460, { delay: i * 60, easing: 'ease-out' }));
}

/** The house that won wakes in so many waves, from the left to the right: who lies down there sits up. */
export const WAVES = 5;
export const waveOf = (x: number, wide: number) => Math.max(0, Math.min(WAVES - 1, Math.floor((x / wide) * WAVES)));
const WAVE_MS = 120;

const loserOf = (winner: Who): Who => (winner === 'you' ? 'foe' : 'you');
const hop = (high: number): Keyframe[] => [{ transform: 'none' }, { transform: 'scale(1.09, .84)', offset: 0.18, easing: 'ease-out' }, { transform: `translateY(${-high}px) scale(.96, 1.07)`, offset: 0.5, easing: 'ease-in' }, { transform: 'scale(1.1, .84)', offset: 0.78, easing: 'ease-out' }, { transform: 'none' }];

/** The last cat of the match lies: the heads of the two houses jump from their shelves to the sill, theirs over the hedge, and each brings the plate with its points, which is turned over on the way. Nobody else stirs from now on. */
export function comesToCount(tally: HTMLElement, at: Layout): void {
  const room = tally.closest('.cats'), { k, s } = at, ms = COMES_MS - 130;
  room?.querySelectorAll('[data-stirs]').forEach((one) => one.removeAttribute('data-stirs'));
  for (const who of ['foe', 'you'] as const) {
    const { x, y } = at.tally[who], { head, score } = at[who], one = tally.querySelector(`[data-who=${who}]`), boss = one?.querySelector('.cats-tally-boss') ?? null, plate = one?.querySelector('.cats-tally-plate'), pan = panOf(x, at), theirs = who === 'foe';
    /** In a bow from where it was to where it is. */
    const way = (fx: number, fy: number, size: number, high: number, from: number): Keyframe[] => [
      { translate: `${fx - x}px ${fy - y}px`, scale: size.toFixed(3) }, { translate: `${fx - x}px ${fy - y}px`, scale: `${(size * 1.08).toFixed(3)} ${(size * 0.84).toFixed(3)}`, offset: from },
      ...Array.from({ length: 8 }, (_, i) => {
        const t = (i + 1) / 8;
        return { translate: `${((fx - x) * (1 - t)).toFixed(1)}px ${((fy - y) * (1 - t) - high * 4 * t * (1 - t)).toFixed(1)}px`, scale: (size + (1 - size) * t).toFixed(3), offset: from + (1 - from) * t };
      }),
    ];
    moves(boss, way(head.x, head.y, head.u / at.tally.u, 110 * k * s, 0.16), ms, { fill: 'backwards' });
    moves(plate, way(score.x, score.y + score.h / 2, score.h / at.tally.plate, 150 * k * s, 0.1), ms + 60, { fill: 'backwards' });
    moves(plate?.querySelector('.cats-plate'), [0.3, 0.42, 0.54].map((offset, i) => ({ offset, transform: i === 1 ? 'scaleX(0)' : 'none' })), ms + 60);
    say('play', { after: 0.06, pan: panOf(head.x, at), theirs, gain: 4 });
    say('thump', { after: ms / 1000, pan, theirs, gain: theirs ? 0 : 3 });
    say('stands', { after: (ms + 60) / 1000, pan, theirs });
    if (boss) setTimeout(() => {
      lands(boss.querySelector('.cats-act'), 0.7);
      for (const side of [-168, -12]) burst(layerOf(room), { x: x + (side < -90 ? -40 : 40) * k * s, y: y - 5 * k * s, way: side, wide: 40, shape: 'puff', n: 3, ink: ['#fbf4e2', '#e9dcc0'], far: 70 * k * s, sinks: -8 * k * s, size: 0.7 * Math.max(0.62, k * s), ms: 420 });
    }, still() ? 0 : ms);
  }
}

/** Tone by tone from the first tick to the last, in half tones. */
const LADDER = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
/** Both houses count at one pace: as long as both do, two strings are heard at every tick; the plate of who has less stands, and only the other string goes on, up to the last. */
export function countsScene(count: Count, { you, foe }: CatsBoard, at: Layout): void {
  const heard = heardOf(count).slice(0, -1); // the last is no tick: it is over there (`toldScene`)
  heard.forEach((n, i) => {
    const pitch = LADDER[Math.min(LADDER.length - 1, Math.floor((i / Math.max(1, heard.length)) * LADDER.length))];
    for (const [who, { score }] of [['you', you], ['foe', foe]] as const) if (n <= score) say('count', { after: whenAt(count, n) / 1000, pitch: pitch - (who === 'foe' ? 5 : 0), pan: panOf(at.tally[who].x, at) * 2, theirs: who === 'foe', gain: (i / heard.length) * 3 });
  });
  const least = you.score < foe.score ? 'you' : 'foe', less = Math.min(you.score, foe.score);
  if (less < count.top) say('stands', { after: Math.max(0.03, whenAt(count, less) / 1000), pan: panOf(at.tally[least].x, at) * 2, pitch: -7, gain: 3 });
}

/** It is over: the last number stands in the light, and in the house that lost the light goes out (`cats-out`). After this nothing moves until it falls (`endScene`). */
export function toldScene(room: Element | null, winner: Who | null, at: Layout, counted = true): void {
  if (counted) for (const who of winner ? [winner] : (['you', 'foe'] as const)) {
    const { x, y } = at.tally[who], { plate } = at.tally;
    flash(layerOf(room, true), x, y - plate * 0.7, plate * 7, 230, 0);
    say('sum', { pan: panOf(x, at), theirs: who === 'foe', pitch: who === 'foe' ? -5 : 0, gain: winner ? 3 : 0 });
  }
  if (winner) say('dark', { after: counted ? 0.03 : 0, pan: winner === 'you' ? PAN_OUT : 0, theirs: winner === 'you', gain: winner === 'you' ? -3 : 0, pitch: winner === 'you' ? 0 : -4 });
}
const PAN_OUT = -0.25;

/** Then it falls: in the house that won everybody sits up, wherever they lie (`wakes` is told which wave of them does), and jumps for joy, the head of the house with them, and the points; in the other they lie low. What comes back calls off what has not come yet. */
export function endScene(room: Element | null, winner: Who, at: Layout, wakes: (wave: number) => void): () => void {
  const loser = loserOf(winner), px = at.k * at.s * (winner === 'foe' ? 0.6 : 1), { you, foe } = at, house = winner === 'you' ? you : foe, tally = room?.querySelector(`.cats-tally-one[data-who=${winner}]`);
  const timers = Array.from({ length: WAVES }, (_, wave) => setTimeout(() => {
    wakes(wave + 1);
    if (wave === 0) say('pad', { pan: panOf(house.couch.x, at), theirs: winner === 'foe' });
    const all = [...homes(room, `${winner}.`), ...(room?.querySelectorAll<HTMLElement>(`[data-thing=${winner}_head]`) ?? [])];
    all.filter((cat) => waveOf(cat.offsetLeft + cat.offsetWidth / 2, at.W) === wave).forEach((cat, i) => moves(actOf(cat), hop((44 + (i % 3) * 9) * px), 450 + (i % 3) * 30, { delay: (i % 3) * 30, iterations: 3 }));
  }, still() ? 0 : wave * WAVE_MS));
  if (tally) for (const [part, high] of [['.cats-act', 62], ['.cats-plate', 34]] as const) moves(tally.querySelector(part), hop(high * at.k * at.s), 470, { iterations: 3 });
  homes(room, `${loser}.`).forEach((cat, i) => moves(actOf(cat), [{ transform: 'none' }, { transform: 'scale(1.05, .86)', offset: 0.3 }, { transform: 'scale(1.03, .92)' }], 700, { delay: 100 + i * 20, easing: 'ease-out', fill: 'forwards' }));
  if (tally) burst(layerOf(room), { shape: 'spark', n: 14, ink: GOLD, x: at.tally[winner].x, y: at.tally[winner].y - at.tally.plate, way: -90, wide: 300, far: 230 * at.k * at.s, sinks: 20 * at.k * at.s, size: 0.8 * Math.max(0.5, at.k * at.s), ms: 700 });
  for (const [i, x] of [house.couch.x + house.couch.w / 2, house.bowl.x, (house.couch.x + house.bowl.x) / 2].entries()) {
    burst(layerOf(room), { shape: 'heart', n: 5, ink: ['#e04b72', '#f08ab0', '#ffd978'], x, y: house.couch.y - 40 * px, way: -90, wide: 110, far: 190 * px, sinks: -50 * px, size: 0.75 * Math.max(0.55, px), ms: 1300, after: 200 + i * 170 });
  }
  return () => timers.forEach(clearTimeout);
}

/** The room is cleared for the next match (again.ts): yours run into the basket, who is nearest to it first, theirs down behind the hedge. `runs` says which way it faces, as it sets off; what comes back has it home again. */
export function runsOff(thing: HTMLElement, { x, y, who, where }: Pick<Down, 'x' | 'y' | 'who' | 'where'>, at: Layout, runs: (way: 'left' | 'right') => void): () => void {
  if (where === 'hand') {
    const gone = moves(thing, [{ opacity: 0 }, { opacity: 0 }], 1, { fill: 'forwards' });
    return () => gone?.cancel();
  }
  const { basket, hedge, k, s } = at, yours = who === 'you' && where !== 'gone', px = k * s, to = yours ? { x: basket.x, y: basket.y - basket.w * 0.42 } : { x: x + (at.win.x + at.win.w / 2 - x) * 0.22, y: hedge.y + hedge.h + 74 * px * 0.6 };
  const [dx, dy] = [to.x - x, to.y - y], far = Math.hypot(dx, dy), delay = yours ? 30 + (far / at.W) * 330 : 20 + ((x * 7) % 130), ms = yours ? 250 + (far / at.W) * 200 : 250, high = yours ? 90 * px : 26 * px, steps = 8;
  const flight = moves(thing, Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return { translate: `${(dx * t).toFixed(1)}px ${(dy * t - high * 4 * t * (1 - t)).toFixed(1)}px`, scale: (1 - (yours ? 0.45 : 0.1) * t).toFixed(3), opacity: i === steps ? 0 : 1, ...(yours ? { zIndex: 36 } : {}) };
  }), ms, { delay, fill: 'forwards', easing: 'cubic-bezier(.35,.1,.6,1)' }), timer = setTimeout(() => runs(dx < 0 ? 'left' : 'right'), delay);
  return () => {
    clearTimeout(timer);
    flight?.cancel();
  };
}

/** And the heads of the two houses leap from the sill back on their shelves, each with its plate, which is turned over on the way: it has nothing on it any more. */
export function backToShelves(tally: HTMLElement, at: Layout): () => void {
  const { k, s } = at, ms = 460, runs: (Animation | null)[] = [], room = tally.closest('.cats');
  say('scurry', { after: 0.03, gain: 2, pan: -0.2 });
  say('scurry', { after: 0.08, pitch: 3, theirs: true });
  for (const who of ['foe', 'you'] as const) {
    const { x, y } = at.tally[who], { head, score } = at[who], one = tally.querySelector(`[data-who=${who}]`), theirs = who === 'foe', pan = panOf(head.x, at);
    const way = (tx: number, ty: number, size: number, high: number): Keyframe[] => Array.from({ length: 10 }, (_, i) => {
      const t = i / 9;
      return { translate: `${((tx - x) * t).toFixed(1)}px ${((ty - y) * t - high * 4 * t * (1 - t)).toFixed(1)}px`, scale: (1 + (size - 1) * t).toFixed(3) };
    });
    const boss = one?.querySelector<HTMLElement>('.cats-tally-boss'), plate = one?.querySelector<HTMLElement>('.cats-tally-plate'), delay = theirs ? 90 : 150;
    runs.push(moves(boss?.querySelector('.cats-act'), [{ transform: 'none' }, { transform: 'scale(1.12, .78)', offset: 0.7, easing: 'cubic-bezier(.2, .8, .3, 1)' }, { transform: 'none' }], delay));
    runs.push(moves(boss, way(head.x, head.y, head.u / at.tally.u, 120 * k * s), ms, { delay, fill: 'forwards', easing: 'cubic-bezier(.35,.1,.6,1)' }), moves(plate, way(score.x, score.y + score.h / 2, score.h / at.tally.plate, 60 * k * s), ms + 40, { delay: delay + 30, fill: 'forwards', easing: 'cubic-bezier(.35,.1,.6,1)' }));
    runs.push(moves(plate?.querySelector('.cats-plate'), [0.3, 0.45, 0.6].map((offset, i) => ({ offset, transform: i === 1 ? 'scaleX(0)' : 'none' })), ms, { delay: delay + 30 }));
    say('play', { after: delay / 1000, pan, theirs, gain: 3 });
    say('thump', { after: (delay + ms) / 1000, pan, theirs, gain: 2 });
    if (boss) setTimeout(() => lands(boss.querySelector('.cats-act'), 0.6), delay + ms);
  }
  moves(room?.querySelector('.cats-basket'), [0, -6, 5, -5, 4, -2, 0].map((n) => ({ transform: `rotate(${n}deg)` })), 520, { delay: 260 });
  return () => runs.forEach((run) => run?.cancel());
}

/** Both have as many: in both houses everybody sits up and looks across, yours first, and somebody asks. */
export function acrossScene(room: Element | null, at: Layout, wakes: (wave: number) => void): () => void {
  wakes(WAVES);
  const middle = at.win.x + at.win.w / 2;
  const timer = setTimeout(() => {
    for (const [who, delay] of [['you', 0], ['foe', 240]] as const) for (const cat of homes(room, `${who}.`)) {
      const way = Math.sign(middle - cat.offsetLeft - cat.offsetWidth / 2) || 1, turn = who === 'you' ? { x: 4 * way, y: -5, by: 9 * way } : { x: 3 * way, y: 5, by: 7 * way }, small = who === 'you' ? at.k * at.s : at.k * at.s * 0.6;
      moves(cat.querySelector('.cats-nod'), [{ transform: 'none' }, { transform: `translate(${turn.x * small}px, ${turn.y * small}px) rotate(${turn.by}deg)` }], 260, { delay, easing: 'cubic-bezier(.3, 1.6, .5, 1)', fill: 'forwards' });
    }
    for (const [who, way] of [['foe', 1], ['you', -1]] as const) moves(room?.querySelector(`.cats-tally-one[data-who=${who}] .cats-nod`), [{ transform: 'none' }, { transform: `translate(${7 * way * at.k * at.s}px, ${3 * at.k * at.s}px) rotate(${11 * way}deg)` }], 260, { delay: who === 'you' ? 0 : 240, easing: 'cubic-bezier(.3, 1.6, .5, 1)', fill: 'forwards' });
    say('turn', { pan: 0.2 });
    say('turn', { after: 0.26, pan: -0.2, pitch: -4, theirs: true });
    say('well', { after: FALLS_MS / 1000 + 0.1, gain: 2 });
  }, 0);
  return () => clearTimeout(timer);
}
