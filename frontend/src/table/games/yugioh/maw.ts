/** One swallows another (Thousand-Eyes Restrict): an eye opens in its stone, a cord lashes out of it, and what it takes is torn loose and
 *  drawn along the cord into the pupil, which shuts on it. It drops out below as the small card a moment later (Passing.tsx). */
import { say } from '../../audio';
import { copyOf, fromNow, still } from '../../kit/motion';
import { chips, dust, footOf, jolt } from './grit';
import type { Tone } from './Slab';
import { STONE } from './stone';

/** Parts of its beat: the cord is there, the stone gives way, and the eye shuts on it. */
const LASHED = 0.17, LOOSE = 0.33, SHUTS = 0.76;
/** How far into its sound the eye shuts, in s (sound.ts). */
const GULPS = 0.44;

/** Cut with straight edges, as everything on the court. */
const EYE = `<svg viewBox="-100 -62 200 124" preserveAspectRatio="none">
  <path fill="#150714" d="M-98 3L-64 -30L-22 -52L26 -50L66 -28L98 3L62 33L18 52L-28 49L-66 28Z"/>
  <g class="yg-iris"><path fill="#7d1026" d="M-46 0L-34 -33L0 -47L34 -33L46 0L34 33L0 47L-34 33Z"/><path fill="#f0482c" d="M-37 0L-27 -27L0 -38L27 -27L37 0L27 27L0 38L-27 27Z"/>
  <path fill="#ffd45a" d="M-46 0L-24 -8L-20 -24L-4 -20L0 -47L6 -20L22 -23L24 -7L46 0L24 8L20 24L5 20L0 47L-5 20L-21 23L-24 8Z"/><path class="yg-pupil" fill="#08030c" d="M-7 0L-5 -27L0 -36L5 -27L7 0L5 27L0 36L-5 27Z"/></g>
  <path fill="none" stroke="#e0b04a" stroke-width="5" d="M-98 3L-64 -30L-22 -52L26 -50L66 -28L98 3L62 33L18 52L-28 49L-66 28Z"/></svg>`;
/** The small ones that open round it, in hundredths of the stone. */
const MORE: readonly [x: number, y: number, wide: number][] = [[13, 15, 20], [86, 20, 17], [18, 84, 16], [82, 83, 21], [50, 9, 14]];

function eyeOn(top: HTMLElement, x: number, y: number, wide: number, ms: number, opens: number): void {
  const eye = document.createElement('i');
  eye.className = 'yg-eye';
  eye.innerHTML = EYE;
  Object.assign(eye.style, { left: `${x}%`, top: `${y}%`, width: `${wide}%` });
  top.append(eye);
  const goes = fromNow(eye.animate([
    { transform: 'translate(-50%, -50%) scaleY(0)', offset: 0 }, { transform: 'translate(-50%, -50%) scaleY(0)', offset: opens, easing: 'cubic-bezier(.2, .9, .3, 1.2)' },
    { transform: 'translate(-50%, -50%) scaleY(1)', offset: opens + 0.13 }, { transform: 'translate(-50%, -50%) scaleY(1)', offset: SHUTS - 0.02, easing: 'cubic-bezier(.6, 0, 1, .6)' },
    { transform: 'translate(-50%, -50%) scaleY(.05)', offset: SHUTS + 0.06 }, { transform: 'translate(-50%, -50%) scaleY(.05)', offset: 0.94 }, { transform: 'translate(-50%, -50%) scaleY(0)' },
  ], { duration: ms }));
  goes.onfinish = goes.oncancel = () => eye.remove();
  const pupil = eye.querySelector('.yg-pupil');
  if (pupil) fromNow(pupil.animate([{ transform: 'scaleX(1)', offset: 0 }, { transform: 'scaleX(1)', offset: LOOSE, easing: 'ease-in' }, { transform: 'scaleX(4.4)', offset: SHUTS }, { transform: 'scaleX(4.4)' }], { duration: ms }));
}

/** The card that was held up to be read is that monster: it goes home into its stone, and there the eye opens. */
function home(eater: string, to: DOMRect, ms: number): void {
  const up = document.querySelector<HTMLElement>(`.t-announce-card[data-card="${CSS.escape(eater)}"]`), face = up?.querySelector<HTMLElement>('.t-announce-face'), from = face?.getBoundingClientRect(), over = document.querySelector('.t-moving');
  if (!up || !face || !from?.width || !over) return;
  const copy = copyOf(face);
  Object.assign(copy.style, { position: 'fixed', left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`, margin: '0', transform: 'none', animation: 'none' });
  copy.className = 't-goes-on';
  over.append(copy);
  up.style.visibility = 'hidden';
  const goes = fromNow(copy.animate([
    { translate: '0 0', scale: '1', opacity: 1 },
    { translate: `${to.left + to.width / 2 - from.left - from.width / 2}px ${to.top + to.height / 2 - from.top - from.height / 2}px`, scale: String(to.width / from.width), opacity: 1, offset: 0.86 },
    { translate: `${to.left + to.width / 2 - from.left - from.width / 2}px ${to.top + to.height / 2 - from.top - from.height / 2}px`, scale: String(to.width / from.width), opacity: 0 },
  ], { duration: ms, easing: 'cubic-bezier(.4, 0, .5, 1)' }));
  goes.onfinish = goes.oncancel = () => copy.remove();
}

/** What is heard of it; the picture may stand still. */
export const gulp = (ms: number, pan: number, theirs: boolean): void => say('swallow', { after: Math.max(0, (ms * SHUTS) / 1000 - GULPS), pan, theirs });

/** `copy`: the frame's picture of who is gone, where it stood. `body`: of the one that swallows it, whose id is `eater`. */
export function swallow(copy: HTMLElement, eater: string, body: HTMLElement, ms: number): void {
  const node = copy.cloneNode(true) as HTMLElement, own = node.querySelector<HTMLElement>('.yg-body'), top = node.querySelector<HTMLElement>('.yg-top'), into = body.querySelector<HTMLElement>('.yg-top');
  const r = copy.getBoundingClientRect(), stone = into?.getBoundingClientRect(), over = copy.parentElement;
  if (still() || !own || !top || !into || !over || !stone?.width || !r.width || typeof node.animate !== 'function') return;
  delete node.dataset.gone;
  delete node.dataset.aimed;
  copy.style.visibility = 'hidden';
  const from = { x: r.left + r.width / 2, y: r.top + r.height / 2 }, x = stone.left + stone.width / 2 - from.x, y = stone.top + stone.height / 2 - from.y, far = Math.hypot(x, y) || 1, [ux, uy] = [x / far, y / far], way = ux < 0 ? -1 : 1;

  home(eater, stone, ms * LASHED * 0.9);
  eyeOn(into, 50, 50, 88, ms, 0.05);
  MORE.forEach(([a, b, wide], i) => eyeOn(into, a, b, wide, ms, 0.09 + i * 0.025));
  // It draws itself up, pulls, and swells as it goes down.
  fromNow(body.animate([
    { translate: '0 0', scale: '1' }, { translate: `${ux * 5}px ${uy * 5}px`, scale: '1.03', offset: LASHED }, { translate: `${ux * 11}px ${uy * 11}px`, scale: '1.05 .98', offset: LOOSE, easing: 'cubic-bezier(.5, 0, .8, .6)' },
    { translate: `${-ux * 9}px ${-uy * 9}px`, scale: '1.04', offset: SHUTS }, { translate: '0 0', scale: '1.13 1.1', offset: SHUTS + 0.09, easing: 'ease-in-out' }, { translate: '0 0', scale: '1' },
  ], { duration: ms, easing: 'ease-out' }));

  // The cord: out of the eye, taut while the stone still holds, and in again with what hangs on it.
  const cord = document.createElement('i'), thick = Math.max(6, r.width * 0.12), pull = 'cubic-bezier(.55, 0, .85, .5)', turn = `rotate(${Math.atan2(-y, -x).toFixed(3)}rad)`;
  cord.className = 'yg-lash';
  Object.assign(cord.style, { left: `${from.x + x}px`, top: `${from.y + y - thick / 2}px`, width: `${far}px`, height: `${thick}px` });
  fromNow(cord.animate([
    { transform: `${turn} scale(0, 1)`, offset: 0 }, { transform: `${turn} scale(0, 1)`, offset: 0.09, easing: 'cubic-bezier(.2, .7, .4, 1)' }, { transform: `${turn} scale(1, 1)`, offset: LASHED },
    { transform: `${turn} scale(1, .55)`, offset: LOOSE, easing: pull }, { transform: `${turn} scale(0, 1.3)`, offset: SHUTS }, { transform: `${turn} scale(0, 1.3)` },
  ], { duration: ms, fill: 'forwards' }));
  over.append(cord, node);

  const dark = document.createElement('i'), time = { duration: ms, fill: 'both' } as const;
  dark.className = 'yg-white yg-night';
  top.append(dark);
  fromNow(dark.animate([{ opacity: 0 }, { opacity: 0, offset: LOOSE + 0.12 }, { opacity: 0.85, offset: SHUTS }, { opacity: 0.85 }], time));
  node.style.transformOrigin = '50% 50%';
  const at = (k: number, up = 0) => `${(x * k).toFixed(1)}px ${(y * k - up).toFixed(1)}px`, small = Math.min(0.12, (stone.width * 0.16) / r.width);
  fromNow(node.animate([
    { translate: '0 0', rotate: '0deg', scale: '1', offset: 0 }, { translate: '0 0', rotate: '0deg', scale: '1', offset: LASHED, easing: 'cubic-bezier(.1, .8, .3, 1)' },
    // It holds on, on one corner, and then no longer.
    { translate: at(0.03, 3), rotate: `${5 * way}deg`, scale: '1.02', offset: LASHED + 0.045 }, { translate: at(-0.012), rotate: `${-4 * way}deg`, scale: '1', offset: LASHED + 0.09 },
    { translate: at(0.05, 10), rotate: `${9 * way}deg`, scale: '1.07', offset: LOOSE, easing: pull },
    { translate: at(1), rotate: `${230 * way}deg`, scale: String(small), opacity: 1, offset: SHUTS }, { translate: at(1), rotate: `${230 * way}deg`, scale: String(small), opacity: 0, offset: SHUTS + 0.02 },
    { translate: at(1), rotate: `${230 * way}deg`, scale: String(small), opacity: 0 },
  ], time));
  for (const part of own.querySelectorAll<HTMLElement>('.yg-edge, .yg-passed')) part.style.visibility = 'hidden'; // its number has gone out already
  for (const shade of own.querySelectorAll('.yg-shade')) fromNow(shade.animate([{ opacity: 1 }, { opacity: 1, offset: LASHED }, { opacity: 0, offset: LOOSE }, { opacity: 0 }], time));

  const foot = footOf(copy), mouth = footOf(into), tone = STONE[(node.dataset.tone ?? 'you') as Tone] ?? STONE.you;
  setTimeout(() => { // torn out of its hollow
    dust(foot, 0.6);
    if (foot) chips(foot.x, foot.y, [ux * 0.5, uy], 0.3, tone);
    jolt([ux, uy], 5);
  }, ms * (LASHED + 0.03));
  setTimeout(() => {
    if (mouth) chips(mouth.x, mouth.y, [0, 0], 0.2, ['#e0b04a', '#f0482c', ...tone]);
    jolt([ux, uy], 7);
  }, ms * SHUTS);
  setTimeout(() => {
    node.remove();
    cord.remove();
  }, ms);
}
