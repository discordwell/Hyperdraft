/**
 * From the door into the match (2026-12-24): what is written falls away, whoever stands there leaps up out of the picture, and the land stays
 * and has the sky of the first morning: it is the one the two come down onto when the match begins. All of it is a likeness of the door on the page's own body, for the page
 * under it changes, and the wait is behind the empty land. It takes no press: who presses is there at once. With less motion there is none.
 */
import { turnsBehind } from '../../../turning';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { placesOf } from './scene/places';
import { paintBackdrop } from './scene/stage';

/** Until the land is empty and until it has thinned out over the match (`door.css`), and how long it stays at most once nobody speaks of a match any more, ms. */
const EMPTY_MS = 640, GONE_MS = 320, FORGOTTEN_MS = 5000;

let own: HTMLElement | null = null, forgotten: ReturnType<typeof setTimeout> | undefined;

/** The page as it is this moment: what is painted is painted again, and what moves is where it was. */
function likeness(page: HTMLElement): HTMLElement {
  const copy = page.cloneNode(true) as HTMLElement, layer = document.createElement('div'), of = [...page.querySelectorAll('*')], to = [...copy.querySelectorAll('*')];
  layer.className = 'mc-leaves';
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  layer.append(copy);
  document.body.append(layer);
  of.forEach((el, i) => {
    if (el instanceof HTMLCanvasElement && el.width && el.height) (to[i] as HTMLCanvasElement).getContext('2d')?.drawImage(el, 0, 0);
    const moves = el.getAnimations?.() ?? [], again = moves.length ? to[i].getAnimations() : [];
    for (const move of moves) {
      const same = again.find((a) => (a as CSSAnimation).animationName === (move as CSSAnimation).animationName);
      if (same) same.currentTime = move.currentTime;
    }
  });
  for (const el of copy.querySelectorAll('[disabled]')) el.removeAttribute('disabled'); // they are pressed, and go as they were
  return layer;
}

/** The sky the match begins under comes over the door's. */
function morning(copy: HTMLElement): void {
  const sky = document.createElement('canvas'), strip = parseFloat(getComputedStyle(copy.firstElementChild!).getPropertyValue('--t-strip')) || 0;
  sky.className = 'mc-leaves-sky';
  if (sky.getContext('2d')) paintBackdrop(sky, { hour: 'morning', station: 0 }, placesOf(window.innerWidth, window.innerHeight - strip));
  copy.querySelector('.mc-door-land')?.before(sky);
}

export function leaves(page: HTMLElement): void {
  clearTimeout(forgotten);
  if (own || still() || document.hidden) return;
  const layer = own = likeness(page);
  morning(layer);
  layer.getBoundingClientRect(); // for one moment all is where it was, or nobody would see them go
  layer.dataset.goes = '';
  layer.querySelectorAll<HTMLElement>('[data-light]').forEach((lit) => { lit.dataset.light = 'day'; });
  say('lift', { after: 0.1, gain: 3, pan: -0.3 });
  say('lift', { after: 0.18, gain: 2, pan: 0.3 });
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
    const timer = setTimeout(now, EMPTY_MS);
    window.addEventListener('pointerdown', pressed, true);
    window.addEventListener('keydown', pressed, true);
  }));
}

/** The match has come, and is on the page or about to be: whoever forgets to let the land be seen does not leave the page behind this. */
export function leftBehind(): void {
  clearTimeout(forgotten);
  if (own) forgotten = setTimeout(arrived, FORGOTTEN_MS);
}

/** The match stands under it. */
export function arrived(): void {
  clearTimeout(forgotten);
  const layer = own;
  if (!layer) return;
  own = null;
  turnsBehind(null);
  layer.dataset.gone = '';
  setTimeout(() => layer.remove(), GONE_MS);
}
