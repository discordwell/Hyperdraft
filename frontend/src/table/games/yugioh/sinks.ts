/** The match begins: whoever leads your deck stands as he stood on the wall of the door, as large as the window, falls over on to your side and goes into
 *  the stones; theirs comes down on the other. What stays is the relief in the floor (Relief.tsx). All within the toss of the coin (coin.ts). */
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { chips, dust, jolt } from './grit';
import eye from './eye.json';
import { flat, laid, type Block, type Court, type Point } from './layout';
import { FIGURES, SIZE, address, fiveOf } from './leaders';
import { panOf } from './Slab';
import { FLOOR } from './stone';
import { SIDES, type Side } from './types';

const STEPS = 24;
/** He stands, falls, and is stone: ms from the first picture. Theirs a little later. */
const STANDS = 130, FALLS = 500, FADES = 430, LATER = { you: 0, foe: 150 }, PRESSES = ['pointerdown', 'keydown'] as const;

const square = (x: number, y: number, size: number): Point[] => [[x, y], [x + size, y], [x + size, y + size], [x, y + size]];
/** Where the door has him: the square of the painting over all of its wall, a step nearer (`.yg-mural`, `[data-going]`; wall.ts). */
function onTheWall(top: number): Point[] {
  const phone = innerWidth <= 700, w = phone ? innerWidth : Math.min(innerWidth * 0.68, innerHeight * 1.16), h = phone ? Math.min(innerWidth * 1.12, innerHeight * 0.56) : innerHeight;
  const size = Math.max(w, h), left = innerWidth - w + (w - size) / 2, up = (h - size) * 0.1, near = 1.07;
  return square(left + (w / 2 - (left - (innerWidth - w))) * (1 - near), up + (h * 0.2 - up) * (1 - near) - top, size * near);
}

/** He falls on to his back, his feet first: how high they are at this part of the way (1: as high as he begins), and how far he still leans (radians). */
const LEANS = 0.95, FEET = 0.82;
const heightAt = (t: number) => 1 - Math.min(1, t / FEET) ** 2.1, leanAt = (t: number) => LEANS * (1 - Math.max(0, (t - 0.42) / 0.58) ** 2);
/** Over the place where he will lie, so high and leaning so far, as the eye of the court sees him; `cast`: the shadow of that on the floor. */
function over(court: Court, b: Block, y: number, lean: number, cast = false): Point[] {
  const [az, el] = eye.sun.noon, foot = b.z + b.d / 2, up = y + Math.sin(lean) * b.d, back = foot - Math.cos(lean) * b.d;
  const at = (x: number, high: number, z: number) => (cast ? court.project(x - (Math.sin(az) * high) / Math.tan(el), 0, z - (Math.cos(az) * high) / Math.tan(el)) : court.project(x, high, z)), [left, right] = [b.x - b.w / 2, b.x + b.w / 2];
  return [at(left, up, back), at(right, up, back), at(right, y, foot), at(left, y, foot)];
}

/** Puts them there, unseen but for yours; what it gives back lets them fall, and `away` takes them down. */
export function leaders(decks: Record<Side, { id: string }> | undefined): { fall: (court: Court) => void; away: () => void } | null {
  const into = document.querySelector<HTMLElement>('.yg-court');
  if (!into || !decks || still() || typeof into.animate !== 'function' || SIDES.some((s) => !FIGURES[decks[s].id])) return null;
  const top = into.getBoundingClientRect().top, wall = onTheWall(top), timers: ReturnType<typeof setTimeout>[] = [], goes: Animation[] = [];
  const made = SIDES.map((side) => {
    const img = document.createElement('img'), [[, art]] = fiveOf(decks[side].id);
    Object.assign(img, { className: 'yg-leader', src: address(art), alt: '', decoding: 'sync', width: SIZE, height: SIZE });
    img.style.mask = `url(${FIGURES[decks[side].id]}) 0 0 / 100% 100%`;
    img.style.transform = laid(SIZE, SIZE, wall);
    if (side === 'foe') img.style.opacity = '0';
    const shade = document.createElement('i');
    shade.className = 'yg-leader yg-leader-shade';
    Object.assign(shade.style, { width: `${SIZE}px`, height: `${SIZE}px`, mask: img.style.mask });
    into.append(shade, img);
    return { side, img, shade };
  });
  into.dataset.hews = '';
  const away = () => {
    timers.forEach(clearTimeout);
    PRESSES.forEach((press) => document.removeEventListener(press, away));
    delete into.dataset.hews;
    made.forEach(({ img, shade }) => [img, shade].forEach((e) => e.remove()));
    goes.forEach((a) => a.cancel());
  };
  const fall = (court: Court) => {
    if (!court.relief || made.some(({ img }) => !img.complete)) return away(); // his painting has not come: his shadow alone would fall
    PRESSES.forEach((press) => document.addEventListener(press, away));
    for (const { side, img, shade } of made) {
      const b = court.relief[side], to = flat(court, b), wide = to[2][0] - to[3][0], [cx, cy] = [(to[0][0] + to[2][0]) / 2, (to[0][1] + to[2][1]) / 2], high = b.w * (side === 'you' ? 1 : 1.6), at = LATER[side];
      const lies = laid(SIZE, SIZE, to), way = { duration: FALLS, delay: STANDS + at, fill: 'backwards' } as const, steps = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
      img.style.opacity = '1';
      img.style.transform = lies;
      goes.push(img.animate(steps.map((t) => { // yours comes off the wall of the door on the way
        const own = over(court, b, high * heightAt(t), leanAt(t)), off = side === 'you' ? Math.max(0, 1 - t / 0.55) ** 2 : 0;
        return { transform: laid(SIZE, SIZE, own.map((p, n): Point => [p[0] + (wall[n][0] - p[0]) * off, p[1] + (wall[n][1] - p[1]) * off])), offset: t };
      }), way));
      goes.push(shade.animate(steps.map((t) => ({ transform: laid(SIZE, SIZE, over(court, b, high * heightAt(t), leanAt(t), true)), opacity: Math.min(1, t * 3), offset: t })), way));
      goes.push(img.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADES, delay: STANDS + FALLS + at, fill: 'forwards', easing: 'cubic-bezier(.4, 0, .7, 1)' }));
      timers.push(setTimeout(() => {
        const stone = document.querySelector<HTMLElement>(`.yg-relief[data-side=${side}]`), foot = { x: cx, y: cy, w: wide * 1.02, h: (to[2][1] - to[1][1]) * 0.94 };
        into.dataset.hews = side === 'you' ? 'foe' : 'none'; // before it is asked how he lies there: until now he was not to be seen
        if (stone) goes.push(stone.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: getComputedStyle(stone).opacity }], { duration: 700, easing: 'ease-out' }));
        say('slam', { gain: side === 'you' ? -5 : -9, pan: panOf(court, cx) });
        dust(foot, side === 'you' ? 1 : 0.7, 0, true);
        for (const way of [-1, 1]) chips(cx + way * wide * 0.4, to[2][1] - 20 * court.s, [way, -0.3], 0.5, FLOOR[side]);
        jolt([0, 1], side === 'you' ? 9 : 5);
      }, STANDS + FALLS + at));
    }
    timers.push(setTimeout(away, STANDS + FALLS + FADES + LATER.foe + 300));
  };
  return { fall, away };
}
