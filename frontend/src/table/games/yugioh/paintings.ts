/** Every painting of the match, fetched and decoded before it is shown: a card never stands as a blank stone first. */
import { pic } from '../../kit/face';
import noon from './court.webp';
import low from './court-phone.webp';
import grain from './grain.webp';
import { artWidth } from './first';
import type { DuelBoard } from './types';

const LARGE = 300; // held up to be read
const WHOLE = 640; // all of the painting there is

const kept = new Map<string, HTMLImageElement>();
function want(src: string, twice?: string): Promise<void> {
  if (kept.has(src) || typeof Image === 'undefined') return Promise.resolve();
  const img = new Image();
  if (twice) img.srcset = `${src} 1x, ${twice} 2x`;
  img.src = src;
  kept.set(src, img);
  return typeof img.decode === 'function' ? img.decode().catch(() => { kept.delete(src); }) : Promise.resolve();
}
const card = (art: string, width: number) => want(pic(art, width), width < WHOLE ? pic(art, width * 2) : undefined);

/** The picture of this address, when it is there to be drawn from at once. */
export const ready = (src: string): HTMLImageElement | null => {
  const img = kept.get(src);
  return img?.complete && img.naturalWidth ? img : null;
};

/** The largest there is of a card's painting, to stand over the whole court (towers.ts). */
export const paintingOf = (art: string): HTMLImageElement | null => [WHOLE, LARGE, artWidth(false), artWidth(true)].reduce<HTMLImageElement | null>((had, width) => had ?? ready(pic(art, width)), null);

/** The court itself, before the page that shows it: called when the game is loaded, at the shelf's press or on its door. */
export function layCourt() {
  if (typeof document === 'undefined') return;
  void want(typeof innerWidth === 'number' && innerWidth < 700 ? low : noon);
  void want(grain);
  void document.fonts?.load?.('40px Nib', '0123456789').catch(() => {});
}

/** A picture, unpacked, to be drawn from: asked for once. */
const whole = new Map<string, Promise<HTMLImageElement>>();
export function unpacked(src: string): Promise<HTMLImageElement> {
  const had = whole.get(src);
  if (had) return had;
  const img = new Image(), made = (img.src = src, img.decode().then(() => img));
  whole.set(src, made);
  made.catch(() => whole.delete(src));
  return made;
}

const idle = (then: () => void) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(then, { timeout: 1500 }) : setTimeout(then, 200));
let queue: [string, number][] = [];
let running = false;
async function go() {
  if (running) return;
  running = true;
  while (queue.length) {
    const some = queue.splice(0, 3);
    await Promise.all(some.map(([art, width]) => card(art, width)));
    await new Promise<void>((next) => { idle(next); });
  }
  running = false;
}

const asked = new Set<string>();
/** What lies on the board first, then all that their deck may still bring. */
export function fetchPaintings(board: DuelBoard, phone: boolean) {
  const add = (art: string | undefined, width: number) => {
    if (!art || asked.has(`${art} ${width}`)) return;
    asked.add(`${art} ${width}`);
    queue.push([art, width]);
  };
  for (const width of new Set([artWidth(phone), LARGE])) {
    for (const id of Object.keys(board.cards)) add(board.cards[id].art, width);
    for (const c of board.unseen) add(c.art, width);
  }
  for (const c of [...Object.values(board.cards), ...board.unseen]) if (c.kind === 'monster' && ((c as { tributes?: number }).tributes || Number((c as { atk?: number }).atk) >= 2500)) add(c.art, WHOLE);
  // Whoever may end the match with its next blow stands over the court for it (`finishes` in towers.ts): that one first.
  for (const [side, by] of [['you', 'foe'], ['foe', 'you']] as const) if (board[side].can_lose >= board[side].life) for (const id of board[by].monsters) {
    const art = id && board.cards[id]?.art;
    if (!art || asked.has(`${art} ${WHOLE}`)) continue;
    asked.add(`${art} ${WHOLE}`);
    queue.unshift([art, WHOLE]);
  }
  void go();
}
