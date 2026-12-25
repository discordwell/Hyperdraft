/**
 * From the door into the match (2026-12-24): the match's own cloth unrolls from its rod over everything that is written. The two creatures of the door
 * step out on it, each to its own half, and look at one another for as long as the match is on its way; the page turns behind that. As the table
 * stands, where the same cloth lies, they come undone. It lies on the page's own body, for the page under it changes, and takes no press: who
 * presses is there at once. With less motion there is none.
 */
import type { Who } from '../../types';
import { turnsBehind } from '../../../turning';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { baked } from './cloth/bake';
import { LAND, type Dye } from './cloth/dye';
import { groundOf } from './Cloth';
import type { Layout } from './layout';

/** How long it takes until both stand on it (`door.css`), how long they take to come undone, and how long it hangs at most once nobody speaks of a match any more, ms. */
const DOWN_MS = 1050, FORGOTTEN_MS = 5000, ROWS = 12;
export const UNDONE_MS = 360;

let hung: HTMLElement | null = null, forgotten: ReturnType<typeof setTimeout> | undefined;

/** What is drawn on a canvas does not come along with its copy. */
function copyOf(of: HTMLElement): HTMLElement {
  const copy = of.cloneNode(true) as HTMLElement, sheets = copy.querySelectorAll('canvas');
  of.querySelectorAll('canvas').forEach((from, i) => from.width && sheets[i].getContext('2d')?.drawImage(from, 0, 0));
  return copy;
}

const part = (of: HTMLElement, name: string): HTMLElement => {
  const it = of.appendChild(document.createElement('div'));
  it.className = name;
  return it;
};

/** `top`: how much of the page is the bar over the table. */
export function unrolls(door: HTMLElement | null | undefined, l: Layout, dyes: Record<Who, Dye[]>, top: number): void {
  clearTimeout(forgotten);
  if (hung || !door || still() || document.hidden) return;
  const layer = hung = document.createElement('div'), cloth = baked(groundOf(l, dyes))?.on;
  layer.className = 'ty-fore';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.setProperty('--u', `${l.u}px`);
  layer.style.setProperty('--bar', `${top}px`);
  part(layer, 'ty-fore-bar');
  const lies = part(part(layer, 'ty-fore-cloth'), 'ty-fore-in');
  lies.style.background = `linear-gradient(${LAND[dyes.foe[0]].ground} 50%, ${LAND[dyes.you[0]].ground} 50%)`;
  if (cloth?.width) {
    const sheet = lies.appendChild(document.createElement('canvas'));
    Object.assign(sheet, { width: cloth.width, height: cloth.height });
    sheet.getContext('2d', { alpha: false })?.drawImage(cloth, 0, 0);
  }
  part(layer, 'ty-fore-roll');
  const steps = (['you', 'foe'] as const).flatMap((who) => {
    const it = door.querySelector<HTMLElement>(`.ty-champions[data-side=${who}] .ty-stood:not([data-goes]) .ty-champion`), fig = it?.querySelector<HTMLElement>('.ty-fig');
    if (!it || !fig) return [];
    const r = fig.getBoundingClientRect(), one = layer.appendChild(copyOf(it)), { y } = l.row[who], wide = l.W * l.u;
    const k = Math.min((y * l.u * (who === 'foe' ? 0.92 : 0.5)) / r.height, (wide * (l.phone ? 0.62 : 0.3)) / r.width), x = l.phone ? (who === 'you' ? 0.36 : 0.64) : who === 'you' ? 0.34 : 0.66;
    Object.assign(one.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    one.removeAttribute('data-arriving'); // pressed before it was woven: the match would wait for a copy that never is
    one.style.setProperty('--u', `${(fig.offsetHeight / (parseFloat(fig.dataset.tall ?? '') || 1))}px`);
    return [[one, `translate(${innerWidth * x - r.left - r.width / 2}px, ${top + y * l.u - r.bottom}px) scale(${k.toFixed(3)})`] as const];
  });
  document.body.append(layer);
  door.dataset.left = ''; // they are on the cloth now, and nobody stays behind under it
  layer.getBoundingClientRect(); // for one moment all is where it was, or nobody would see it come
  layer.dataset.down = '';
  for (const [one, to] of steps) one.style.transform = to;
  turnsBehind(new Promise<void>((there) => {
    const now = () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', pressed, true);
      window.removeEventListener('keydown', pressed, true);
      there();
    };
    const pressed = () => {
      layer.dataset.now = '';
      now();
    };
    const timer = setTimeout(now, DOWN_MS);
    window.addEventListener('pointerdown', pressed, true);
    window.addEventListener('keydown', pressed, true);
  }));
  say('unfurl', { gain: 2 });
  say('laid', { after: 0.56 });
}

/** The match has come, and is on the page or about to be: whoever forgets to let the table be seen does not leave the page behind this. */
export function stays(): void {
  clearTimeout(forgotten);
  if (hung) forgotten = setTimeout(rolledOut, FORGOTTEN_MS);
}

/** The table stands under it. */
export function rolledOut(): void {
  clearTimeout(forgotten);
  const layer = hung;
  if (!layer) return;
  hung = null;
  document.querySelector<HTMLElement>('.t-door[data-left]')?.removeAttribute('data-left');
  turnsBehind(null);
  layer.dataset.gone = '';
  if (layer.dataset.now === undefined) say('unravel', { gain: -4 });
  for (const one of layer.querySelectorAll<HTMLElement>('.ty-champion')) one.animate?.([{ clipPath: 'inset(-20% -30% -6% -30%)' }, { clipPath: 'inset(100% -30% -6% -30%)' }], { duration: UNDONE_MS, easing: `steps(${ROWS})`, fill: 'forwards' });
  setTimeout(() => layer.remove(), layer.dataset.now === undefined ? UNDONE_MS : 0);
}
