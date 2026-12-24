/** The match begins: whoever leads your deck stands as he stood on the wall of the door, as large as the window, falls over on to your side and goes into
 *  the stones; theirs comes down on the other. What stays is the relief in the floor (Relief.tsx). All within the toss of the coin (coin.ts). */
import { say } from '../../audio';
import { pic } from '../../kit/face';
import { still } from '../../kit/motion';
import DOOR from './door.json';
import { chips, dust, jolt } from './grit';
import { flat, laid, type Court, type Point } from './layout';
import { panOf } from './Slab';
import { STONE } from './stone';
import burn from './reliefs/figure-burn.webp';
import dragon from './reliefs/figure-dragon.webp';
import goat from './reliefs/figure-goat.webp';
import monarch from './reliefs/figure-monarch.webp';
import warrior from './reliefs/figure-warrior.webp';
import { SIDES, type Side } from './types';

const FIGURES: Record<string, string> = { warrior, goat, monarch, burn, dragon }, SIZE = 512, STEPS = 16;
/** He stands, falls, and is stone: ms from the first picture. Theirs a little later. */
const STANDS = 130, FALLS = 460, FADES = 430, LATER = { you: 0, foe: 150 }, PRESSES = ['pointerdown', 'keydown'] as const;

const square = (x: number, y: number, size: number): Point[] => [[x, y], [x + size, y], [x + size, y + size], [x, y + size]];
/** Where the door has him: the square of the painting over all of its wall, a step nearer (`.yg-mural`, `[data-going]`; wall.ts). */
function onTheWall(top: number): Point[] {
  const phone = innerWidth <= 700, w = phone ? innerWidth : Math.min(innerWidth * 0.68, innerHeight * 1.16), h = phone ? Math.min(innerWidth * 1.12, innerHeight * 0.56) : innerHeight;
  const size = Math.max(w, h), left = innerWidth - w + (w - size) / 2, up = (h - size) * 0.1, near = 1.07;
  return square(left + (w / 2 - (left - (innerWidth - w))) * (1 - near), up + (h * 0.2 - up) * (1 - near) - top, size * near);
}

/** Puts them there, unseen but for yours; what it gives back lets them fall, and `away` takes them down. */
export function leaders(decks: Record<Side, { id: string }> | undefined): { fall: (court: Court) => void; away: () => void } | null {
  const into = document.querySelector<HTMLElement>('.yg-court');
  if (!into || !decks || still() || typeof into.animate !== 'function' || SIDES.some((s) => !FIGURES[decks[s].id])) return null;
  const top = into.getBoundingClientRect().top, wall = onTheWall(top), timers: ReturnType<typeof setTimeout>[] = [], goes: Animation[] = [];
  const made = SIDES.map((side) => {
    const img = document.createElement('img'), [[, art]] = (DOOR as unknown as Record<string, [string, number][]>)[decks[side].id];
    Object.assign(img, { className: 'yg-leader', src: pic(`ygo/${art}.jpg`, 640), alt: '', decoding: 'sync', width: SIZE, height: SIZE });
    img.style.mask = `url(${FIGURES[decks[side].id]}) 0 0 / 100% 100%`;
    img.style.transform = laid(SIZE, SIZE, wall);
    if (side === 'foe') img.style.opacity = '0';
    into.append(img);
    return { side, img };
  });
  into.dataset.hews = '';
  const away = () => {
    timers.forEach(clearTimeout);
    PRESSES.forEach((press) => document.removeEventListener(press, away));
    delete into.dataset.hews;
    made.forEach(({ img }) => img.remove());
    goes.forEach((a) => a.cancel());
  };
  const fall = (court: Court) => {
    if (!court.relief) return away();
    PRESSES.forEach((press) => document.addEventListener(press, away));
    for (const { side, img } of made) {
      const to = flat(court, court.relief[side]), wide = to[2][0] - to[3][0], [cx, cy] = [(to[0][0] + to[2][0]) / 2, (to[0][1] + to[2][1]) / 2], from = side === 'you' ? wall : square(cx - wide * 0.8, -wide * 1.7, wide * 1.6), at = LATER[side];
      const lies = laid(SIZE, SIZE, to);
      img.style.opacity = '1';
      goes.push(img.animate(Array.from({ length: STEPS + 1 }, (_, i) => { // he goes over ever faster, his feet first
        const t = i / STEPS;
        return { transform: laid(SIZE, SIZE, to.map((p, n): Point => { const k = t ** (n < 2 ? 2.6 : 1.7); return [from[n][0] + (p[0] - from[n][0]) * k, from[n][1] + (p[1] - from[n][1]) * k]; })), offset: t };
      }), { duration: FALLS, delay: STANDS + at, fill: 'both' }));
      goes.push(img.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADES, delay: STANDS + FALLS + at, fill: 'forwards', easing: 'cubic-bezier(.4, 0, .7, 1)' }));
      timers.push(setTimeout(() => {
        img.style.transform = lies;
        const stone = document.querySelector<HTMLElement>(`.yg-relief[data-side=${side}]`), foot = { x: cx, y: cy, w: wide * 1.02, h: (to[2][1] - to[1][1]) * 0.94 };
        if (stone) goes.push(stone.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: getComputedStyle(stone).opacity }], { duration: 700, easing: 'ease-out' }));
        into.dataset.hews = side === 'you' ? 'foe' : 'none';
        say('slam', { gain: side === 'you' ? -5 : -9, pan: panOf(court, cx) });
        dust(foot, side === 'you' ? 1 : 0.7);
        for (const way of [-1, 1]) chips(cx + way * wide * 0.4, to[2][1] - 20 * court.s, [way, -0.3], 0.5, STONE[side]);
        jolt([0, 1], side === 'you' ? 9 : 5);
      }, STANDS + FALLS + at));
    }
    timers.push(setTimeout(away, STANDS + FALLS + FADES + LATER.foe + 300));
  };
  return { fall, away };
}
