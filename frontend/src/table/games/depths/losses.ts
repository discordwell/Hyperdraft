/** What a blow takes stands over the tower of the boat it struck, where there is only water, goes along with it and is gone in half a second.
 * Blows that fall together count up: three torpedoes of a volley at one each are -1, -2, -3, each as it strikes. One that falls by itself
 * writes its own number: the one before it goes. `sofar`: what its volley has taken with this one, however long that one took (2026-12-24: six torpedoes
 * ended on "-3", where the machine had stood still between them). */
import type { Blow } from './scene/stage';
import type { XY } from './scene/maths';

/** What each torpedo of a volley takes, and which of them is heard: together they are one large blow, on the last. Black Sea Doctrine took 5 of a
 * Flagship's 19 and sounded as five grazes, the smallest there is (2026-12-24). */
export function sharesOf({ n, sinks }: Blow, torpedoes: number): Blow[] {
  const by = (i: number) => Math.floor((n * i) / torpedoes);
  return Array.from({ length: torpedoes }, (_, i) => ({ n: by(i + 1) - by(i), sinks: sinks && i === torpedoes - 1, whole: i === torpedoes - 1 ? n : 0, sofar: by(i + 1) }));
}

interface Water {
  above(id: string): XY | null;
  follow(key: string, el: HTMLElement | null, at?: () => XY | null): void;
}
const TOGETHER_MS = 250; // since the last of them
const STOOD_MS = 90; // it has come up by then (`dp-took` in depths.css)

export function says(board: HTMLElement, water: Water, id: string, by: number, sofar?: number): void {
  if (!by) return;
  const key = `loss:${id}`, before = [...board.querySelectorAll<HTMLElement>('.dp-took')].find((e) => e.dataset.of === id);
  const now = performance.now(), one = before && Number(before.dataset.by) < 0 === by < 0 && (sofar === undefined ? now - Number(before.dataset.at) < TOGETHER_MS : sofar > -by) ? before : undefined;
  const all = sofar === undefined ? by + (one ? Number(one.dataset.by) : 0) : -sofar;
  if (before && !one) before.remove();
  const own = one ?? document.createElement('span'), words = (one?.firstElementChild as HTMLElement | null | undefined) ?? document.createElement('b');
  Object.assign(own.dataset, { of: id, by: String(all), at: String(now), way: all < 0 ? 'bad' : 'good' });
  own.style.setProperty('--much', Math.min(1, Math.abs(all) / 8).toFixed(2));
  if (sofar !== undefined && by < 0) { // of a volley her hull goes down with each, and not with the last
    const plate = board.querySelector<HTMLElement>(`[data-thing="${CSS.escape(id)}"] .dp-hull > .dp-plate b`), had = Number(plate?.dataset.had ?? plate?.textContent);
    if (plate && Number.isFinite(had)) [plate.dataset.had, plate.textContent] = [String(had), String(Math.max(0, had - sofar))];
  }
  words.textContent = `${all > 0 ? '+' : '\u2212'}${Math.abs(all)}`;
  if (one) {
    for (const a of words.getAnimations?.() ?? []) a.currentTime = STOOD_MS;
    return;
  }
  own.className = 'dp-rider dp-took';
  own.append(words);
  own.onanimationend = () => {
    water.follow(key, null);
    own.remove();
  };
  board.append(own);
  const half = words.offsetWidth / 2 + 6; // never over the edge of the window
  let last: XY | null = null; // it stays where a boat was that is gone
  water.follow(key, own, () => {
    const at = water.above(id) ?? last;
    return (last = at && { x: Math.max(half, Math.min(window.innerWidth - half, at.x)), y: at.y });
  });
}
