/**
 * The room as they leave it lies over the page while that turns from the door to the match, and thins out over the same room
 * there: nothing blinks, and what a match has on its walls comes in softly. It takes no press.
 */
const THINS_MS = 260, FORGOTTEN_MS = 5000;
let own: HTMLElement | null = null, forgotten: ReturnType<typeof setTimeout> | undefined;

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
  const box = room.getBoundingClientRect(), copy = room.cloneNode(true) as HTMLElement, from = room.querySelectorAll('canvas');
  copy.querySelectorAll('canvas').forEach((c, i) => {
    if (from[i].width && from[i].height) c.getContext('2d')?.drawImage(from[i], 0, 0);
  });
  own = document.createElement('div');
  own.className = 'cats-cover';
  own.setAttribute('aria-hidden', 'true');
  Object.assign(copy.style, { position: 'absolute', left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
  const strip = room.closest('.t-door')?.querySelector('.t-door-nav');
  if (strip) own.style.background = `linear-gradient(${getComputedStyle(strip).backgroundColor} 0 0) top / 100% ${box.top}px no-repeat`;
  own.append(copy);
  document.body.append(own);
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
