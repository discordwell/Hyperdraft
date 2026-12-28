/**
 * The number that flies off another when a blow has landed. Every blow says its own, and never what the ones before it took as
 * well: one that comes while the last still hangs there pushes it up, and it is gone at once.
 */

const GROWS = 1.25; // how large `t-float` in kit.css gets on its way
/** Words that float over the board, moved until they are wholly in the window. */
export function within(el: HTMLElement | null): void {
  if (!el) return;
  const half = el.offsetWidth * GROWS / 2 + 8;
  const x = parseFloat(el.style.left);
  el.style.left = `${Math.max(half, Math.min(window.innerWidth - half, x))}px`;
}

/** Where a difference flies off a number, by its middle: beside it, on the side that is turned away from the thing it belongs to, and never over it. */
export function beside(of: DOMRect, thing: DOMRect | undefined, wide: number): number {
  const away = (wide * GROWS) / 2 + 2, right = of.right + away, left = of.left - away;
  const outward = !thing || of.left + of.width / 2 >= thing.left + thing.width / 2 - 1;
  return outward ? (right + away > window.innerWidth ? left : right) : left - away < 0 ? right : left;
}

/** Hits of one step on one thing that nobody could tell apart, ms: they count up as one. */
const AS_ONE_MS = 120;
const PUSHED_MS = 180;

export interface Flies {
  /** Whose number it is: what flies off the same one next pushes this up. */
  of: string;
  by: number;
  /** Which way is good for whom the number belongs to. Default "up". */
  good?: 'up' | 'down';
  /** 0 to 1: a great blow says it larger. */
  much?: number;
  /** ms from now until the blow lands. */
  late?: number;
  /** The step it comes of. */
  step?: number;
}

const signed = (by: number) => `${by > 0 ? '+' : '\u2212'}${Math.abs(by)}`;

/** Lets `by` fly off a number into `over`, level with `y`; `x` says where, once it is known how wide it is. Returns the number, for a game that takes it along with a thing on its way. */
export function flies(over: HTMLElement, { of, by, good = 'up', much, late = 0, step }: Flies, y: number, x: (wide: number) => number): HTMLElement | undefined {
  const lands = performance.now() + late, before = [...over.querySelectorAll<HTMLElement>('.t-float')].filter((f) => f.dataset.of === of && f.dataset.pushed === undefined);
  const last = before[before.length - 1], one = last && step !== undefined && last.dataset.step === String(step) && Math.abs(lands - Number(last.dataset.lands)) < AS_ONE_MS;
  const float = one ? last : document.createElement('span'), sum = by + (one ? Number(last.dataset.by) : 0);
  if (!sum) {
    if (one) last.remove();
    return undefined;
  }
  Object.assign(float.dataset, { of, by: String(sum), way: (sum > 0) === (good === 'up') ? 'good' : 'bad' });
  float.textContent = signed(sum);
  float.style.animationName = 'none'; // it sets out once it is known how far it may go: a browser that has begun draws the way it was told first, across the words at the top (Magic, 2026-12-28)
  if (much !== undefined) float.style.setProperty('--much', Math.min(1, much + (one ? Number(last.style.getPropertyValue('--much')) || 0 : 0)).toFixed(2));
  if (!one) {
    Object.assign(float.dataset, { lands: String(lands), ...(step !== undefined && { step: String(step) }) });
    float.className = 't-float';
    float.style.top = `${y}px`;
    float.style.animationDelay = `${late}ms`;
    float.onanimationend = () => float.remove();
    over.append(float);
    for (const was of before) up(was, late);
  }
  float.style.left = `${x(float.offsetWidth)}px`;
  within(float);
  besides(over, float);
  underStrip(float);
  float.style.animationName = '';
  return float;
}

const TOLD_MS = 800; // after that the one before is all but gone
/** Two numbers that stand side by side do not say theirs one across the other: what comes later goes a little aside, or, where
 * that would take it off its own number, above the other (Cats on a phone, "+2" on "+2", 2026-12-24). */
function besides(over: HTMLElement, float: HTMLElement): void {
  const { of, lands } = float.dataset, wide = float.offsetWidth * GROWS, tall = float.offsetHeight;
  for (const other of over.querySelectorAll<HTMLElement>('.t-float')) {
    if (other.dataset.of === of || other.dataset.pushed !== undefined || Math.abs(Number(lands) - Number(other.dataset.lands)) > TOLD_MS) continue;
    const x = parseFloat(float.style.left), by = x - parseFloat(other.style.left), top = parseFloat(other.style.top), high = (tall + other.offsetHeight) / 2;
    const lies = (wide + other.offsetWidth * GROWS) / 2 - Math.abs(by);
    if (lies <= 0 || Math.abs(parseFloat(float.style.top) - top) >= high) continue;
    if (by && lies < wide / 2) {
      float.style.left = `${x + Math.sign(by) * lies}px`;
      within(float);
    } else float.style.top = `${top - high}px`;
  }
}

const RISES = 54, EDGE = 6; // px `t-float` in kit.css goes up, and what its outline and its swelling need
/** Off a number that stands high up it rises only as far as there is room: what is written at the top stays free. */
function underStrip(float: HTMLElement): void {
  const strip = document.querySelector('.t-strip')?.getBoundingClientRect().bottom;
  if (!strip) return;
  const room = (float.offsetTop - strip - EDGE) / (Number(getComputedStyle(float).scale) || 1) - float.offsetHeight / 2;
  if (room < RISES) float.style.setProperty('--rises', `${Math.max(0, Math.round(room))}px`);
}

/** The next one lands: it makes room for it, upwards, and is gone. */
function up(float: HTMLElement, late: number): void {
  float.dataset.pushed = '';
  const goes = float.animate?.([{ translate: '-50% -135%', opacity: 0 }], { duration: PUSHED_MS, delay: late, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
  if (goes) goes.onfinish = () => float.remove();
  else float.remove();
}
