/** Who begins: a coin of stone, pale on your side and red on theirs, goes up from the water, turns over and over, and comes down on the side of whoever
 *  has the first turn. It is in the air while both hands are dealt; a press or a key lets it fall at once. */
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { chips, dust, jolt } from './grit';
import type { Court } from './layout';
import { STONE } from './stone';
import type { Side } from './types';

/** From the first picture of the match until it is over: nobody does anything before that (`opening`). */
export const TOSSED = 1350;
const PRESSES = ['pointerdown', 'keydown'] as const, FLIES = 1000, LIES = 420, GOES = 260, TURNS = 5, SPIRAL = Array.from({ length: 81 }, (_, i) => {
  const a = (i / 80) * Math.PI * 6.2, r = 2 + (i / 80) * 33;
  return `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join('L');

/** `told`: it lies there, and everybody may know. */
export function toss(court: Court, who: Side, told: () => void): void {
  const into = document.querySelector<HTMLElement>('.yg-court');
  if (!into) return told();
  const z = who === 'you' ? 150 : -170, [x0, y0] = court.project(0, 0, 0), [x, y] = court.project(0, 0, z), [near] = court.project(100, 0, z), w = Math.min(190 * court.s * (court.phone ? 1.25 : 1), (near - x) * 2.4);
  const holder = document.createElement('i'), disc = document.createElement('i'), shade = document.createElement('i');
  Object.assign(holder, { className: 'yg-coin' });
  holder.dataset.side = who;
  Object.assign(holder.style, { left: `${x - w / 2}px`, top: `${y - w / 2}px`, width: `${w}px`, height: `${w}px` });
  shade.className = 'yg-coin-shade';
  disc.className = 'yg-coin-disc';
  disc.innerHTML = [-2, -1, 0, 1, 2].map((k) => `<b style="transform: translateZ(${(k * w * 0.022).toFixed(1)}px)"></b>`).join('')
    + (['you', 'foe'] as const).map((side) => `<b data-face="${side}" style="transform: ${side === 'you' ? '' : 'rotateX(180deg) '}translateZ(${(w * 0.056).toFixed(1)}px)"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><path d="M${SPIRAL}"/></svg></b>`).join('');
  holder.append(shade, disc);
  into.append(holder);
  const lies = who === 'you' ? 48 : 48 + 180;
  disc.style.transform = `rotateX(${lies}deg)`;
  const away = () => holder.remove();
  if (still() || typeof holder.animate !== 'function') {
    told();
    return void setTimeout(away, TOSSED);
  }
  const high = Math.min(330 * court.s, y0 * 0.72), up = `${x0 - x}px ${y0 - y}px`;
  const goes = [
    disc.animate([ // up it goes ever more slowly, and down ever faster
      { translate: up, scale: '.34', transform: `rotateX(${lies - 360 * TURNS}deg) rotateY(-24deg)`, easing: 'cubic-bezier(.15, .6, .5, 1)' },
      { translate: `${(x0 - x) / 2}px ${(y0 - y) / 2 - high}px`, scale: '1.62', transform: `rotateX(${lies - 360 * TURNS * 0.42}deg) rotateY(14deg)`, offset: 0.52, easing: 'cubic-bezier(.5, 0, .85, .4)' },
      { translate: '0 0', scale: '1', transform: `rotateX(${lies}deg) rotateY(0deg)` },
    ], { duration: FLIES, fill: 'backwards' }),
    shade.animate([{ translate: up, scale: '.3', opacity: 0.6 }, { translate: `${(x0 - x) / 2}px ${(y0 - y) / 2}px`, scale: '1.3', opacity: 0.18, offset: 0.52, easing: 'ease-in' }, { translate: '0 0', scale: '1', opacity: 0.85 }], { duration: FLIES, fill: 'backwards' }),
  ];
  say('coin');
  let down = false;
  const lands = () => {
    if (down) return;
    down = true;
    PRESSES.forEach((press) => document.removeEventListener(press, skip));
    say('coinlands');
    told();
    const foot = { x, y, w: w * 1.05, h: w * 0.7 };
    dust(foot, 0.6);
    chips(x, y, [0, who === 'you' ? 1 : -1], 0.2, STONE[who]);
    jolt([0, 1], 5);
    holder.animate([{ translate: '0 0' }, { translate: '0 -9%', offset: 0.35 }, { translate: '0 0' }], { duration: 170, easing: 'ease-in-out' });
    const ends = holder.animate([{ opacity: 1, scale: '1' }, { opacity: 0, scale: '.9' }], { duration: GOES, delay: LIES, fill: 'both', easing: 'ease-in' });
    ends.onfinish = ends.oncancel = away;
  };
  const skip = () => goes.forEach((a) => a.finish());
  goes[0].onfinish = lands;
  PRESSES.forEach((press) => document.addEventListener(press, skip));
}
