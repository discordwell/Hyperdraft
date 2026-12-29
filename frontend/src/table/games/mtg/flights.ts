/** A card on its way over the cloth, in one piece from where it was last seen: a land to the blossom it opens as, a creature to
 *  where it is woven, a spell at whom it is aimed at. */
import { copyOf, fromNow } from '../../kit/motion';
import { INK } from './cloth/dye';
import type { Bit } from '../../magic/bits';

/** A strip of cloth taken off the page as it was, and where it was, upright. */
export interface Laid {
  strip: HTMLElement;
  rect: DOMRect;
}

export const upright = (el: HTMLElement): DOMRect => {
  const r = el.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
  return new DOMRect(r.left + (r.width - w) / 2, r.top + (r.height - h) / 2, w, h);
};
export function stripOf(face: HTMLElement, by: string): HTMLElement {
  const strip = document.createElement('span');
  strip.className = 'ty-item';
  strip.dataset.by = by;
  strip.dataset.next = '';
  const copy = copyOf(face);
  for (const picture of copy.querySelectorAll<HTMLElement>('canvas')) picture.style.width = picture.style.height = '100%'; // the strip may be larger than it lay there
  strip.append(copy);
  return strip;
}
/** Where a card is in this moment: held up to be read, let go of over the table, or lying in the hand. To be asked before the page is drawn anew. */
export function lifted(id: string, lies: HTMLElement | null, by: string): Laid | null {
  const own = CSS.escape(id), find = (at: string) => document.querySelector<HTMLElement>(at);
  const card = find(`.t-announce-card[data-card="${own}"] .t-announce-face`) ?? find(`.t-held[data-card="${own}"]:not([hidden]) .t-held-card`) ?? find(`[data-hangs="${own}"]`) ?? lies, face = card?.querySelector<HTMLElement>('.ty-face');
  return card && face && card.offsetWidth ? { strip: stripOf(face, by), rect: upright(card) } : null;
}
/** Lays the strip over the cloth, where it was. */
export function laysOn({ strip, rect }: Laid, on: HTMLElement, home: DOMRect): void {
  Object.assign(strip.style, { left: `${rect.left - home.left}px`, top: `${rect.top - home.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
  on.append(strip);
}

const PARTS = 12;
interface Way {
  dx: number;
  dy: number;
  /** Pixels over the straight line. */
  high: number;
}
/** It leaves at once and goes faster and faster. */
const gone = (t: number) => t ** 1.7;
const at = ({ dx, dy, high }: Way, t: number): [number, number] => { const e = gone(t); return [dx * e, dy * e - high * 4 * e * (1 - e)]; };

export const FOLDS = 300;
/** A land folds up on its way to its tree, and is a bud when it gets there. */
export function folds(laid: Laid, on: HTMLElement, home: DOMRect, to: DOMRect): Way {
  const { strip, rect } = laid, dx = to.left + to.width / 2 - rect.left - rect.width / 2, dy = to.top + to.height / 2 - rect.top - rect.height / 2, way = { dx, dy, high: Math.min(130, Math.hypot(dx, dy) * 0.2) }, small = to.width / rect.width, lean = dx < 0 ? -1 : 1;
  laysOn(laid, on, home);
  strip.animate(Array.from({ length: PARTS + 1 }, (_, i): Keyframe => {
    const t = i / PARTS, [x, y] = at(way, t);
    return { transform: `translate(${x}px, ${y}px) rotate(${lean * 200 * t ** 2.2}deg) scale(${1 + (small - 1) * t ** 0.8})`, opacity: t === 1 ? 0 : 1 };
  }), { duration: FOLDS, fill: 'forwards' }).onfinish = () => strip.remove();
  return way;
}
/** The thread it draws behind it, from where it was. */
export const sewn = (x: number, y: number, way: Way, ms: number, colour: string, wide = 5): Bit => ({
  after: 0, lives: ms + 160,
  draw(c, t) {
    const head = Math.min(1, t / ms), tail = Math.max(0, (t - 130) / ms);
    if (tail >= head) return;
    c.beginPath();
    for (let i = 0; i <= PARTS; i++) {
      const q = tail + (head - tail) * (i / PARTS), [dx, dy] = at(way, q);
      c.lineTo(x + dx, y + dy + Math.sin(q * 26) * 5 * (1 - i / PARTS));
    }
    for (const [ink, w] of [[INK, wide + 3], [colour, wide]] as const) {
      c.strokeStyle = ink;
      c.lineWidth = w;
      c.stroke();
    }
  },
});

/** The card of a spell draws back and goes at whom it is aimed at. There the board changes, and the frame takes it on to its pile from where it is. */
export function throws(card: HTMLElement, to: { x: number; y: number }, { wind, lands }: { wind: number; lands: number }): void {
  if (typeof card.animate !== 'function') return;
  // It may still be on its way to where it hangs: it goes on from where it is seen, and not from there.
  const was = card.getBoundingClientRect();
  for (const a of card.getAnimations()) if (Number.isFinite(Number(a.effect?.getComputedTiming().endTime ?? 0))) a.finish();
  const r = card.getBoundingClientRect(), x0 = was.left + was.width / 2 - r.left - r.width / 2, y0 = was.top + was.height / 2 - r.top - r.height / 2, ex = to.x - r.left - r.width / 2, ey = to.y - r.top - r.height / 2;
  const dx = ex - x0, dy = ey - y0, far = Math.hypot(dx, dy), near = far < 90, back = Math.min(34, far * 0.12), ux = far ? dx / far : 0, uy = far ? dy / far : 0;
  const lean = Math.max(-10, Math.min(10, ux * 14)), k = near ? 0.82 : Math.max(0.4, Math.min(0.62, 100 / r.width)), time = { duration: lands, fill: 'forwards' as const }, draws = { offset: wind / lands, easing: 'cubic-bezier(.6,0,1,.6)' }, easing = 'cubic-bezier(.2,.7,.3,1)';
  // Where it was let go of over whom it is aimed at, it is lifted and driven in.
  card.animate([{ translate: `${x0}px ${y0}px`, easing }, { translate: near ? `${x0}px ${y0 - 34}px` : `${x0 - ux * back}px ${y0 - uy * back}px`, ...draws }, { translate: `${ex}px ${ey}px` }], time);
  card.animate([{ transform: `scale(${was.width / r.width || 1})`, easing }, { transform: near ? 'rotate(-5deg) scale(1.16)' : `rotate(${-lean * 0.7}deg) scale(1.07)`, ...draws }, { transform: `rotate(${lean}deg) scale(${k})` }], { ...time, composite: 'add' });
}

/** How long the banner of whoever falls by a blow is on its way into the middle, ms. */
export const UP = 320, CLOTH = 0.45 /* of a banner's height; the rest is its pole */;
/** Who is up, and when they go home. */
const up = new WeakMap<HTMLElement, { great: boolean; goes: () => void; timer: ReturnType<typeof setTimeout> }>();
/** Nobody falls in a corner of the window, and nobody is struck there: the banner comes into the middle of the cloth, large, is struck there and breaks there, and goes home when the light comes back, `until` ms from now. `way`: so soon it has to be there.
 *  (Two who saw another game anew, 2026-12-29: "the last blow a small star in a corner"; this one's was cut off by the edge.) It stands there for whoever asks where it is from now on, and is drawn on its way.
 *  `at`: where its middle is to be, by how wide it is then; else in the middle of the cloth. `great`: the blow that ends the match. Any other brings it as well, less large, and one that follows finds it there (2026-12-29: "an ordinary blow at a life lands on a small die in the corner"). */
export function stepsUp(banner: HTMLElement, over: DOMRect, mine: boolean, until: number, plates: Iterable<HTMLElement>, way = UP, great = true, at?: (wide: number) => number): void {
  const is = up.get(banner);
  if (is && (is.great || !great)) {
    clearTimeout(is.timer);
    is.timer = setTimeout(is.goes, until);
    return;
  }
  const from = is && { translate: banner.style.translate, scale: banner.style.scale }; // it is up already, and now it is the last
  if (is) clearTimeout(is.timer);
  Object.assign(banner.style, { translate: '', scale: '' });
  const r = banner.getBoundingClientRect();
  if (!r.width || typeof banner.animate !== 'function') return;
  // Its cloth is what one looks at, the upper part of it; the pole may stand out of the window.
  const much = great ? 1 : 0.72, k = Math.max(1, Math.min(3, (over.width * (over.width < over.height ? 0.56 : 0.26) * much) / r.width, (over.height * 0.36 * much) / (r.height * CLOTH))), home = { translate: '0 0', scale: '1' };
  const wide = r.width * k, x = Math.max(over.left + wide / 2 + 4, Math.min(over.right - wide / 2 - 4, at?.(wide) ?? over.left + over.width / 2));
  const there = { translate: `${x - r.left - r.width / 2}px ${over.top + over.height * (mine ? 0.56 : 0.34) - r.top - r.height / 2 + r.height * k * (0.5 - CLOTH / 2)}px`, scale: String(k) };
  banner.dataset.ends = banner.dataset.ownWay = ''; // the frame leaves it alone
  Object.assign(banner.style, there);
  // The numbers of who stands there lie over all the cloth, and would lie on it.
  const lies = banner.getBoundingClientRect(), foot = lies.top + lies.height * (over.width < over.height ? 1 : CLOTH + 0.1);
  for (const plate of plates) {
    const p = plate.getBoundingClientRect();
    if (p.right > lies.left && p.left < lies.right && p.bottom > lies.top && p.top < foot) plate.animate([{ opacity: 1 }, { opacity: 0, offset: 0.12 }, { opacity: 0, offset: 0.92 }, { opacity: 1 }], { duration: until });
  }
  queueMicrotask(() => fromNow(banner.animate([from ?? home, there], { duration: Math.min(UP, way), easing: 'cubic-bezier(.3,.9,.3,1)' })));
  const goes = () => {
    up.delete(banner);
    Object.assign(banner.style, { translate: '', scale: '' });
    banner.animate([there, home], { duration: 420, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => { delete banner.dataset.ends; delete banner.dataset.ownWay; };
  };
  up.set(banner, { great, goes, timer: setTimeout(goes, until) });
}

/** When a card that is pulled out of your hand is with the one who takes it, and until when it is held there to be known, ms. */
export const PULL = { lifts: 150, there: 400, held: 880, over: 1080 };
/** It is pulled up out of the hand to whoever takes it, is seen there, and is gone into them. */
export function pulls(rest: HTMLElement, to: DOMRect): void {
  for (const a of rest.getAnimations()) {
    a.onfinish = a.oncancel = null;
    a.cancel();
  }
  const r = rest.getBoundingClientRect(), { lifts, there, held, over } = PULL, by = to.left + to.width / 2 < window.innerWidth / 2 ? 1 : -1; // beside its taker, on the side with room
  const dx = to.left + to.width / 2 + by * (to.width + r.width) * 0.42 - r.left - r.width / 2, dy = Math.max(r.height * 0.56 + 40, to.top + to.height * 0.62) - r.top - r.height / 2;
  const pose = (ms: number, transform: string, more: Keyframe = {}): Keyframe => ({ offset: ms / over, transform, opacity: 1, ...more });
  rest.dataset.flung = '';
  rest.style.zIndex = '45';
  rest.animate([
    pose(0, 'none', { easing: 'cubic-bezier(.2,.7,.3,1)' }), pose(lifts, `translate(${dx * 0.03}px, ${-r.height * 0.3}px) rotate(${by * 3}deg) scale(1.04)`, { easing: 'cubic-bezier(.6,0,.2,1)' }),
    pose(there, `translate(${dx}px, ${dy}px) rotate(${by * -4}deg)`, { easing: 'linear' }), pose(held, `translate(${dx}px, ${dy - 5}px) rotate(${by * -3}deg)`, { easing: 'cubic-bezier(.6,0,1,.6)' }),
    pose(over, `translate(${to.left + to.width / 2 - r.left - r.width / 2}px, ${to.top + to.height / 2 - r.top - r.height / 2}px) scale(.12)`, { opacity: 0.4 }),
  ], { duration: over, fill: 'forwards' }).onfinish = () => rest.remove();
}

/** How long one that is sent home is on its way, ms. */
export const HOME = 480;
/** It is plucked off the cloth and gone into the hand it belongs to, where a card more lies from then on. `after`: nothing before that. */
export function goesHome(rest: HTMLElement, card: HTMLElement, after: number): void {
  for (const a of rest.getAnimations()) {
    a.onfinish = a.oncancel = null;
    a.cancel();
  }
  const r = rest.getBoundingClientRect(), to = card.getBoundingClientRect(), small = to.width / r.width, plucked = 0.24, way = { dx: to.left + to.width / 2 - r.left - r.width / 2, dy: to.top + to.height / 2 - r.top - r.height / 2, high: 26 };
  rest.style.zIndex = '45';
  rest.animate([
    { transform: 'none', easing: 'cubic-bezier(.2,.8,.3,1)' },
    ...Array.from({ length: PARTS + 1 }, (_, i): Keyframe => {
      const t = i / PARTS, [x, y] = at(way, t);
      return { offset: plucked + (1 - plucked) * t, transform: `translate(${x}px, ${y - 16 * (1 - t)}px) rotate(${(way.dx < 0 ? -1 : 1) * (4 + 10 * t)}deg) scale(${1.07 + (small - 1.07) * t ** 1.3})` };
    }),
  ], { duration: HOME, delay: after, fill: 'forwards' }).onfinish = () => rest.remove();
  card.animate([{ opacity: 0, offset: 0 }, { opacity: 0, translate: '0 18%', offset: 0.99 }, { opacity: 1, translate: '0 18%', offset: 1 }], { duration: after + HOME }).onfinish = () => card.animate([{ translate: '0 18%' }, { translate: '0 0' }], { duration: 160, easing: 'ease-out' });
}

/** A spell at a life is spent where it hangs, or where it went in: on its way to its pile it flew over the number one was to read (a filmer, 2026-12-29). */
export function spends(rest: HTMLElement): void {
  for (const a of rest.getAnimations()) {
    a.onfinish = a.oncancel = null;
    a.cancel();
  }
  rest.dataset.flung = '';
  rest.animate([
    { opacity: 1, transform: 'none', filter: 'none' }, { opacity: 1, transform: 'scale(1.06)', filter: 'brightness(1.6) saturate(.6)', offset: 0.3 }, { opacity: 0, transform: 'scale(.86)', filter: 'brightness(2.2) saturate(.2)' },
  ], { duration: 380, easing: 'ease-out', fill: 'forwards' }).onfinish = () => rest.remove();
}

/** What a spell counters is cut in two where it lies, and its halves fall apart. */
export function cuts(rest: HTMLElement, after: number): void {
  for (const a of rest.getAnimations()) {
    a.onfinish = a.oncancel = null;
    a.cancel();
  }
  const other = copyOf(rest);
  rest.after(other);
  for (const [half, side] of [[rest, -1], [other, 1]] as const) {
    half.style.clipPath = side < 0 ? 'polygon(-20% -20%, 74% -20%, 26% 120%, -20% 120%)' : 'polygon(74% -20%, 120% -20%, 120% 120%, 26% 120%)';
    half.animate([
      { transform: 'none', opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: `translate(${side * 22}px, ${side * 4}px) rotate(${side * 5}deg)`, opacity: 1, offset: 0.3, easing: 'cubic-bezier(.5,0,1,.7)' },
      { transform: `translate(${side * 58}px, 170px) rotate(${side * 24}deg)`, opacity: 0 },
    ], { duration: 620, delay: Math.max(0, after), fill: 'forwards' }).onfinish = () => half.remove();
  }
}
