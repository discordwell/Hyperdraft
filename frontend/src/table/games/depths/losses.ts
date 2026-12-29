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

const STRUCK_MS = 700; // the board that is told has it by then
/** Her shield has the new number on the picture of the blow, and what was foreseen of it is gone: it followed 0.3 s later, under the skull of the preview (2026-12-29). Of a volley
 * each takes its own off what stood there as the first of them struck, and not as the volley before did: her hull went up under a blow. */
function takes(board: HTMLElement, id: string, by: number, sofar?: number): void {
  const thing = board.querySelector<HTMLElement>(`[data-thing="${CSS.escape(id)}"]`), plate = thing?.querySelector<HTMLElement>('.dp-hull > .dp-plate b');
  if (!thing || !plate || by > 0) return;
  if (sofar === undefined || sofar === -by || plate.dataset.had === undefined) plate.dataset.had = plate.textContent ?? '';
  const left = Number(plate.dataset.had) - (sofar ?? -by);
  if (Number.isFinite(left)) plate.textContent = String(Math.max(0, left));
  thing.dataset.struck = String(performance.now());
  setTimeout(() => { if (performance.now() - Number(thing.dataset.struck) >= STRUCK_MS - 20) delete thing.dataset.struck; }, STRUCK_MS);
}

export function says(board: HTMLElement, water: Water, id: string, by: number, sofar?: number): void {
  if (!by) return;
  const key = `loss:${id}`, before = [...board.querySelectorAll<HTMLElement>('.dp-took')].find((e) => e.dataset.of === id);
  const now = performance.now(), one = before && Number(before.dataset.by) < 0 === by < 0 && (sofar === undefined ? now - Number(before.dataset.at) < TOGETHER_MS : sofar > -by) ? before : undefined;
  const all = sofar === undefined ? by + (one ? Number(one.dataset.by) : 0) : -sofar;
  if (before && !one) before.remove();
  const own = one ?? document.createElement('span'), words = (one?.firstElementChild as HTMLElement | null | undefined) ?? document.createElement('b');
  Object.assign(own.dataset, { of: id, by: String(all), at: String(now), way: all < 0 ? 'bad' : 'good' });
  own.style.setProperty('--much', Math.min(1, Math.abs(all) / 8).toFixed(2));
  takes(board, id, by, sofar);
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
  const corner = board.querySelector('.dp-foe')?.getBoundingClientRect(), page = board.getBoundingClientRect(); // nor among their counts: a "-1" stood beside their "1" and "23" (2026-12-29)
  let last: XY | null = null; // it stays where a boat was that is gone
  water.follow(key, own, () => {
    const at = water.above(id) ?? last;
    const under = !!corner?.width && !!at && at.y - 20 < corner.bottom - page.top, right = under ? corner!.left - page.left - half : window.innerWidth - half;
    return (last = at && { x: Math.max(half, Math.min(right, at.x)), y: at.y });
  });
}
