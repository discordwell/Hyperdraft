/**
 * From the door into the match (2026-12-24): all that is written fades into the sea, and both Flagships go down to where they lie when it opens.
 * The wait is behind that. It lies on the page's own body, for the page under it changes, and takes no press: who presses is there at once.
 * With less motion there is none.
 */
import { turnsBehind } from '../../../turning';
import { say } from '../../audio';
import { still } from '../../kit/motion';

/** How long they go down and how long it takes to thin out over the table (`depths.css`), and how long it stays at most once nobody speaks of a match any more, ms. */
const DOWN_MS = 820, GONE_MS = 340, FORGOTTEN_MS = 5000;

let own: HTMLElement | null = null, forgotten: ReturnType<typeof setTimeout> | undefined;

/** `to`: the middle of each boat of the door when the match begins, and how wide she is then. */
export function goDown(door: HTMLElement, to: readonly { x: number; y: number; w: number }[]): void {
  clearTimeout(forgotten);
  if (own || still() || document.hidden) return;
  const layer = own = document.createElement('div'), sea = door.querySelector('canvas');
  layer.className = 'dp-descent';
  layer.setAttribute('aria-hidden', 'true');
  if (sea) {
    const copy = layer.appendChild(document.createElement('canvas'));
    Object.assign(copy, { width: sea.width, height: sea.height });
    copy.getContext('2d')?.drawImage(sea, 0, 0);
  }
  const boats = [...door.querySelectorAll<HTMLElement>('.dp-door-boat > img')].map((img) => {
    const r = img.getBoundingClientRect(), boat = layer.appendChild(img.cloneNode() as HTMLElement);
    Object.assign(boat.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px` });
    return { boat, r, turned: img.dataset.dark === undefined ? 1 : -1 };
  });
  for (const { boat, turned } of boats) boat.style.transform = `scaleX(${turned})`;
  document.body.append(layer);
  layer.getBoundingClientRect(); // for one moment all is where it was, or nobody would see them go
  layer.dataset.down = '';
  boats.forEach(({ boat, r, turned }, i) => {
    const { x, y, w } = to[i], k = w / (r.width || 1);
    boat.style.transform = `translate(${x - r.left - r.width / 2}px, ${y - r.top - r.height / 2}px) scale(${k * turned}, ${k})`;
  });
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
  say('dives', { gain: -3 });
}

/** The match has come, and is on the page or about to be: whoever forgets to let the table be seen does not leave the page behind this. */
export function leaveDown(): void {
  clearTimeout(forgotten);
  if (own) forgotten = setTimeout(areDown, FORGOTTEN_MS);
}

/** The table stands under it. */
export function areDown(): void {
  clearTimeout(forgotten);
  const layer = own;
  if (!layer) return;
  own = null;
  turnsBehind(null);
  layer.dataset.gone = '';
  setTimeout(() => layer.remove(), GONE_MS);
}
