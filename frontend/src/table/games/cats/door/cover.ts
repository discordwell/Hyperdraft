/**
 * The room as they leave it lies over the page while that turns from the door to the match, and thins out over the same room
 * there: nothing blinks, and what a match has on its walls comes in softly. It takes no press.
 */
import { turnsBehind } from '../../../../turning';

const THINS_MS = 260, FORGOTTEN_MS = 5000;
let own: HTMLElement | null = null, forgotten: ReturnType<typeof setTimeout> | undefined;

/** The room as it stands, painted things and all. */
export function pictureOf(room: HTMLElement): HTMLElement {
  const copy = room.cloneNode(true) as HTMLElement, from = room.querySelectorAll('canvas');
  copy.querySelectorAll('canvas').forEach((c, i) => {
    if (from[i].width && from[i].height) c.getContext('2d')?.drawImage(from[i], 0, 0);
  });
  return copy;
}

export function covers(room: HTMLElement): void {
  if (own) return;
  for (const run of room.getAnimations?.({ subtree: true }) ?? []) { // whoever is still on the way is there now
    const { endTime, iterations } = run.effect?.getComputedTiming() ?? {};
    if (iterations !== 1 || typeof endTime !== 'number' || !Number.isFinite(endTime)) continue;
    run.finish();
    try {
      run.commitStyles();
    } catch { /* it is of something that is not drawn */ }
  }
  const box = room.getBoundingClientRect(), copy = pictureOf(room);
  own = document.createElement('div');
  own.className = 'cats-cover';
  own.setAttribute('aria-hidden', 'true');
  Object.assign(copy.style, { position: 'absolute', left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
  const strip = room.closest('.t-door')?.querySelector('.t-door-nav') ?? room.closest('.t-play')?.querySelector('.t-strip');
  if (strip) own.style.background = `linear-gradient(${getComputedStyle(strip).backgroundColor} 0 0) top / 100% ${box.top}px no-repeat`;
  own.append(copy);
  document.body.append(own);
}

/** They are all on the way out of this room: the page turns behind it when they are away, so many ms from now, or as soon as somebody presses. */
export function leavesFor(room: HTMLElement, ms: number): void {
  turnsBehind(new Promise<void>((away) => {
    const now = () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', now, true);
      window.removeEventListener('keydown', now, true);
      if (room.isConnected) covers(room);
      away();
    };
    const timer = setTimeout(now, ms);
    window.addEventListener('pointerdown', now, true);
    window.addEventListener('keydown', now, true);
  }));
}

/** The match has come, or is about to: whoever forgets to take it away does not leave the page under it. */
export function leaves(): void {
  clearTimeout(forgotten);
  if (own) forgotten = setTimeout(uncovers, FORGOTTEN_MS);
}

/** The match stands under it. */
export function uncovers(): void {
  clearTimeout(forgotten);
  const was = own;
  own = null;
  if (!was) return;
  was.dataset.thins = '';
  setTimeout(() => was.remove(), THINS_MS);
}
