/** The thieves' turn as the guards see it: all that is theirs comes up out of the water. What they are paid and the cards they draw go from there to
 *  their signs on the wall; a card they have held up goes under, and whoever it is comes up. */
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { say } from '../../audio';
import type { BoardProps } from '../../module';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { Back } from './Face';
import { box, unit, type Rect, type Site } from './plan';
import type { Flight } from './Sent';
import { along, type Point, type Sent } from './sent-ways';
import { sideOf, type Scp } from './types';
import { HIRED, HOUSE, shake } from './tempo';
import { useRounds } from './useRounds';

/** Where the water closes over a thing: a little before whoever stands in it. */
const surface = (s: Pick<Site, 'phone'>): number => (s.phone ? 604 : 864);
const COIN: Record<'desk' | 'phone', Rect> = { desk: [-15, -15, 15, 15], phone: [-6, -6, 6, 6] };
const CARD: Record<'desk' | 'phone', Rect> = { desk: [-30, -42, 30, 42], phone: [-15, -21, 15, 21] };
/** The second and the third set out so much later, and each is that much quicker: all are there in `ms`. In parts of it. */
const APART = 0.12;
const several = (n: number) => Math.min(3, n);

const RING: Keyframe[] = [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.95, transform: 'scale(.7)', offset: 0.16 }, { opacity: 0, transform: 'scale(1.7, 1.9)' }];

export function surfacing({ sent, ms }: Flight): void {
  const at = (part: number) => (ms * part) / 1000;
  for (const one of sent) {
    if (one.what === 'coin') say('coin', { after: at(0.8), pan: -0.6, gain: Math.min(4, one.n - 2) });
    if (one.what === 'draw') say('draw', { after: at(0.25), pan: -0.5 });
  }
  say('wades', { after: at(0), pan: -0.5, gain: 8 });
}

/** Coins or cards on their way up. The cards are all alike: nobody but the thieves knows what they are. */
export function Surfaces({ s, sent, flight }: { s: Site; sent: Sent; flight: Flight }) {
  const { ms } = flight;
  const own = useRef<HTMLDivElement>(null), of = s.phone ? 'phone' : 'desk', y = surface(s), n = 'n' in sent ? several(sent.n) : 0, coin = sent.what === 'coin';
  const from = (i: number) => (s.phone ? (coin ? 208 : 176) + i * 15 : (coin ? 236 : 330) + i * 46);
  useLayoutEffect(() => {
    const all = own.current!, house = all.closest('.scp-house'), at = house?.getBoundingClientRect(), sign = house?.querySelector(coin ? '.scp-theirs .scp-money svg' : '.scp-hidden-hand svg')?.getBoundingClientRect();
    if (!at || !sign || typeof all.animate !== 'function') return;
    const to: Point = [(sign.left + sign.width / 2 - at.left) / s.u, (sign.top + sign.height / 2 - at.top) / s.u, coin ? 0.8 : 0.42, coin ? 300 : 0];
    [...all.querySelectorAll<HTMLElement>('[data-is=up]')].forEach((el, i) => {
      const goes = { duration: ms * (1 - APART * (n - 1)), delay: ms * APART * i, fill: 'both' } as const, k = s.phone ? 0.5 : 1;
      const way = along([[from(i), y + 50 * k, coin ? 0.7 : 0.9, coin ? 0 : -12], [from(i) - 30 * k, y - (coin ? 150 : 170) * k - i * 12 * k, coin ? 1.2 : 1.1, coin ? 120 : 5], to]);
      el.animate(way.map(([x, up, size, turn]) => ({ transform: `translate(${(x * s.u).toFixed(1)}px, ${(up * s.u).toFixed(1)}px) rotate(${turn.toFixed(1)}deg) scale(${size.toFixed(3)})` })), goes);
      el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.96 }, { opacity: 0 }], goes);
    });
    all.querySelectorAll<HTMLElement>('[data-is=ring]').forEach((el, i) => el.animate(RING, { duration: 420, delay: ms * APART * i, easing: 'cubic-bezier(.2, .6, .4, 1)', fill: 'both' }));
    // Once, as it sets out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const each = Array.from({ length: n }, (_, i) => i), w = s.phone ? 17 : 44, h = s.phone ? 5 : 11;
  return (
    <div ref={own} className="scp-sent" data-what={sent.what} aria-hidden>
      <span className="scp-air" style={box([0, 0, s.house.size[0], y])}>
        {each.map((i) => (coin
          ? <i key={i} data-is="up" className="scp-sent-coin" style={{ ...box(COIN[of]), borderWidth: unit(s.phone ? 1.4 : 3) }} />
          : <span key={i} data-is="up" className="scp-sent-card" style={box(CARD[of])}><Back side="thieves" /></span>))}
      </span>
      {each.map((i) => <i key={i} data-is="ring" className="scp-ring" style={box([from(i) - w, y - h, from(i) + w, y + h])} />)}
    </div>
  );
}

/** The card that was held up is at the water (`goesOn` in the frame's motion.tsx). */
const UNDER_MS = 300;
/** What is thrown away goes under here, and so does a card held up. As large as a card is when it gets there. */
const POOL = 'zone:foe.graveyard';
export function Pool({ s, x }: { s: Site; x: number }) {
  const { bind } = usePlay<Scp>(), y = surface(s), [w, h] = s.phone ? [25, 34] : [50, 68];
  return <span ref={bind(POOL)} className="scp-pool" style={box([x - w, y - h, x + w, y + h])} aria-hidden><i className="scp-ring" /></span>;
}

/** Yours comes down: out of the card that was let go, hangs over the water for a moment and drops into it (a film, 2026-12-29: the card was gone and she stood there). */
function dropsIn(el: HTMLElement, id: string, card: DOMRect | undefined): void {
  const to = el.getBoundingClientRect(), { hangs, splash: down, stands } = HIRED, tall = to.height;
  const x = card?.width ? card.x + card.width / 2 - to.x - to.width / 2 : 0, y = card?.width ? card.y + card.height / 2 - to.y - to.height / 2 : -tall;
  el.animate?.([
    { translate: `${x}px ${y}px`, scale: '.55', opacity: 0, easing: 'cubic-bezier(.2, .7, .3, 1)' }, { translate: `${x * 0.5}px ${(y - 0.85 * tall) * 0.5}px`, scale: '.85', opacity: 1, offset: 0.16, easing: 'cubic-bezier(.2, .6, .4, 1)' },
    { translate: `0 ${-0.85 * tall}px`, scale: '1.08', offset: hangs / stands, easing: 'cubic-bezier(.6, 0, 1, .7)' },
    { translate: '0 0', scale: '1', offset: down / stands, easing: 'cubic-bezier(.2, .7, .4, 1)' },
    { translate: `0 ${0.035 * tall}px`, scale: '1.05 .93', offset: (down + stands) / 2 / stands }, { translate: '0 0', scale: '1' },
  ], { duration: stands, fill: 'backwards' }); // no easing over all of it: with one they were in the water long before the splash
  setTimeout(() => {
    if (!el.isConnected) return;
    el.dispatchEvent(new CustomEvent('t-lands', { bubbles: true, detail: { id, heavy: 0.5, x: to.x + to.width / 2, y: to.bottom } })); // heard as what it is by `useLandings`
    const drops = Object.assign(document.createElement('i'), { className: 'scp-drops', innerHTML: DROPS.map(([dx, high, at]) => `<i style="--dx:${dx};--high:${high};--at:${at}"></i>`).join('') });
    el.append(drops);
    setTimeout(() => drops.remove(), 620);
    shake(el, 0.22, 0, HOUSE);
    const leader = el.parentElement?.querySelector<HTMLElement>('.scp-person[style*="--i: 0"] img'); // she looks round at who has come
    leader?.animate?.([{ rotate: '0deg' }, { rotate: '-4deg', offset: 0.3 }, { rotate: '-3deg', offset: 0.6 }, { rotate: '0deg' }], { duration: 520, easing: 'ease-in-out' });
  }, down);
}
/** The water that flies up: how far to the side, how high, and how much later. */
const DROPS = [[-58, 46, 0], [-34, 78, 0.02], [-12, 104, 0], [10, 92, 0.03], [32, 110, 0.01], [50, 62, 0], [66, 38, 0.03]] as const;

/** Somebody new among the thieves comes up out of the drain: out of the card that was held up, where the guards look on, or by themselves, if
 *  they were in nobody's hand (The Anomalous Embassy). What was only a card goes under, and stays there. */
export function useHired(own: RefObject<HTMLElement | null>, board: Scp, { coming, step, lookingBack }: BoardProps<Scp>['table']) {
  const was = useRef(board);
  useLayoutEffect(() => {
    const last = was.current, who = sideOf(board, 'thieves'), before = last[who], acts = coming ?? step;
    was.current = board;
    if (lookingBack || last.cards === board.cards || step?.kind === 'undo') return;
    const held = who === 'foe' && acts?.by === 'foe' && acts.kind === 'play' ? acts.source : null, wet = (after: number) => say('splash', { after: still() ? 0 : after / 1000, pan: -0.4 });
    for (const id of board[who].table) {
      const el = own.current?.querySelector<HTMLElement>(`:is(.scp-person, .scp-gear)[data-thing="${id}"]`), dives = id === held;
      if (el?.matches('.scp-person') && who === 'you' && acts?.by === 'you' && acts.kind === 'play' && acts.source === id && !before.table.includes(id) && !still()) {
        const card = document.querySelector('.t-held:not([hidden]) .t-held-card')?.getBoundingClientRect();
        el.dataset.ownWay = '';
        dropsIn(el, id, card);
        setTimeout(() => { delete el.dataset.ownWay; }, HIRED.stands);
        continue;
      }
      if (!el || before.table.includes(id) || (!dives && (acts?.source === id || el.matches('.scp-gear')))) continue;
      el.dataset.rises = dives ? 'after' : '';
      if (dives) el.dataset.ownWay = POOL;
      wet(dives ? UNDER_MS : 60);
      setTimeout(() => {
        delete el.dataset.rises;
        if (dives) delete el.dataset.ownWay;
      }, dives ? 1250 : 700);
    }
    const spent = held !== null && !before.graveyard.includes(held) && board[who].graveyard.includes(held);
    if (spent && !acts!.targets.length) wet(UNDER_MS);
    if (still() || held === null || !(spent ? !acts!.targets.length : own.current?.querySelector(`.scp-gear[data-rises]`))) return;
    own.current?.querySelector('.scp-pool .scp-ring')?.animate?.(RING, { duration: 640, delay: UNDER_MS, easing: 'cubic-bezier(.2, .6, .4, 1)' });
  });
}

/** While they make up their minds down there, they put their heads together. */
export function useStirs(own: RefObject<HTMLElement | null>, on: boolean) {
  useRounds(on, (nth, next, heard) => {
    const crew = [...own.current?.querySelectorAll<HTMLElement>('.scp-person') ?? []];
    crew.forEach((el, i) => {
      const by = crew.length < 2 ? (nth % 2 ? 2 : -2) : i % 2 ? -2.4 : 2.4, goes = { duration: Math.min(620, next * 0.9), delay: i * 60, easing: 'ease-in-out' };
      el.querySelector('img')?.animate?.([{ rotate: '0deg' }, { rotate: `${by}deg`, offset: 0.42 }, { rotate: '0deg' }], goes);
      if (i === nth % crew.length) el.animate?.([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 0.7, offset: 0.2 }, { opacity: 0, transform: 'scale(1.4, 1.6)' }], { duration: 760, delay: goes.delay, pseudoElement: '::before' });
    });
    if (heard) say('wades', { pan: -0.4, gain: nth });
  });
}
