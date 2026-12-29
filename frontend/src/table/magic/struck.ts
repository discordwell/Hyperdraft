/**
 * Whoever is struck comes out of its corner to where one looks, large and whole, takes the blow there, and goes home when no other follows. Of two who filmed the draft
 * anew each wrote it (2026-12-29): the life that was hit was a stone of 40 px behind the strip, and its loss lay over its name. When it comes and goes is the same for both games of
 * Magic (`rowOf`, `STANDS`); what comes is a copy of its dress here, and the banner itself on the other table (`stepsUp`).
 */
import type { Beat } from '../types';
import { still } from '../kit/motion';
import type { Hit } from './strikes';

/** Blow after blow on one life is a row: the how-manieth `beat` number `at` of a fight is of it, and of how many. */
export function rowOf(beats: readonly Partial<Beat>[], at: number, life: string): { nth: number; of: number } {
  const hits = (i: number) => (beats[i] as { kind?: string; blows?: Hit[] } | undefined)?.blows?.some(([, to]) => to === life) ?? false;
  let from = at, to = at;
  while (hits(from - 1)) from--;
  while (hits(to + 1)) to++;
  return { nth: at - from, of: to - from + 1 };
}
/** So long it stands there after a blow for `n`, ms: what a great one took is looked at a little longer. */
export const stands = (n: number): number => 430 + Math.min(260, n * 32);
/** What a blow for `n` weighs for one who `had` so much life: at 20 its number, less for one with more and more for one with less (6 of 13 is a great one, 6 of 40 is not), and never more than 3 over it. */
export const weightOf = (n: number, had: number): number => Math.min(n + 3, (n + (20 * n) / Math.max(1, had)) / 2);
/** For the eye and for the ear: one hardly notices it, one feels it, and one that nobody forgets. */
export type Hard = 'nick' | 'hurt' | 'maim';
export const hardOf = (n: number, had: number): Hard => { const weight = weightOf(n, had); return weight < 2.5 ? 'nick' : weight < 6 ? 'hurt' : 'maim'; };

/** What it took flies up beside whoever is struck, the larger the more it is. `at`: on `over`; `high`: how high the number is that stands there. */
export function took(over: HTMLElement | null, at: { x: number; y: number }, high: number, n: number, after: number): void {
  // Put there when it is due, as the life is: laid ready with a delay it was seen a tenth of a second before the life fell on a busy machine.
  if (after > 0) return void setTimeout(() => took(over, at, high, n, 0), after);
  const number = document.createElement('b');
  if (!over || typeof number.animate !== 'function') return;
  number.className = 'mx-took';
  number.textContent = `−${n}`;
  Object.assign(number.style, { left: `${at.x}px`, top: `${at.y}px`, fontSize: `${high * (0.9 + Math.min(1.3, n * 0.14))}px` });
  over.append(number);
  number.animate(still() ? [{ opacity: 1 }, { opacity: 1 }] : [{ opacity: 0, scale: '.4' }, { opacity: 1, scale: '1.25', offset: 0.12 }, { scale: '1', offset: 0.24 }, { opacity: 1, translate: '0 0', offset: 0.7 }, { opacity: 0, translate: '0 -34px' }], { duration: stands(n) + 260 }).onfinish = () => number.remove();
}

/** The frame lets the number of what changed fly up where the life stands at other times: not while this says it, where it is struck. */
export function hush(stat: HTMLElement | null, ms = 1400): void {
  if (!stat) return;
  stat.dataset.fades = '';
  setTimeout(() => { delete stat.dataset.fades; }, ms);
}

export interface Place { x: number; y: number; w: number; h: number }
interface Out { id: string; el: HTMLElement; die: HTMLElement; was: HTMLElement; at: Place; great: boolean; timer?: ReturnType<typeof setTimeout> }

/** Where whoever is struck stands in the draft's dining car. `over`: the sheet that lies over the table. */
export class Stage {
  private out: Out | null = null;
  constructor(private over: () => HTMLElement | null) {}

  /** The one that stands there now, if it is `id`: where, and what of it feels a blow. */
  at = (id: string): Place | null => (this.out?.id === id ? this.out.at : null);
  body = (id: string): HTMLElement | null => (this.out?.id === id ? this.out.el : null);
  die = (): HTMLElement | null => this.out?.die ?? null;

  /** `player` comes, in `ms`. `great`: the blow that ends the match, and it stays. Null: it cannot (a page that draws nothing). */
  comes(player: HTMLElement | null, id: string, mine: boolean, great: boolean, ms: number): Place | null {
    const over = this.over(), life = player?.querySelector<HTMLElement>('.mx-life'), stone = life?.querySelector<HTMLElement>('.dr-die'), home = over?.getBoundingClientRect(), same = this.out?.id === id ? this.out : null;
    if (same && (!great || same.great)) {
      clearTimeout(same.timer);
      return same.at;
    }
    const from = (same?.die ?? stone)?.getBoundingClientRect();
    if (!over || !life || !stone || !home || !from?.width || typeof stone.animate !== 'function') return null;
    this.clears();
    const low = home.height < 460, wide = home.height * (great ? (low ? 0.36 : 0.25) : low ? 0.25 : 0.17), x = home.width / 2, y = home.height * (great ? 0.355 : mine ? (low ? 0.5 : 0.56) : low ? 0.37 : 0.29);
    const el = document.createElement('span'), die = stone.cloneNode(true) as HTMLElement, who = great ? null : player!.querySelector<HTMLElement>('.dc-foe')?.cloneNode(true) as HTMLElement | undefined;
    el.className = 'mx-struck';
    die.classList.add('mx-great-die');
    if (who) el.append(who);
    el.append(die);
    Object.assign(el.style, { left: `${x - wide / 2}px`, top: `${y - wide / 2}px`, width: `${wide}px`, height: `${wide}px` });
    el.style.setProperty('--wide', `${wide}px`);
    over.append(el);
    life.style.visibility = 'hidden';
    const bust = player!.querySelector<HTMLElement>('.dc-foe');
    if (who && bust) bust.style.visibility = 'hidden';
    this.out = { id, el, die, was: life, great, at: { x, y, w: wide, h: wide } };
    if (!still()) {
      const { width, left, top } = from, at = (k: number, up = 0) => `translate(${(left + width / 2 - home.left - x) * k}px, ${(top + width / 2 - home.top - y) * k - up}px) scale(${1 + (width / wide - 1) * k})`;
      el.animate([{ transform: at(1), easing: 'cubic-bezier(.2,.7,.3,1)' }, { transform: `${at(0, 0)} scale(1.07)`, offset: 0.78 }, { transform: 'none' }], { duration: ms, fill: 'backwards' });
    }
    return this.out.at;
  }

  /** What is left of it is on the stone, `after` ms from now: it runs down to that, and stops there with a jerk. */
  counts(from: number, to: number, after: number): void {
    const number = this.out?.die.querySelector('b');
    if (!number) return;
    const n = from - to, steps = still() || n <= 1 ? 1 : Math.min(n, 9), each = Math.min(46, 300 / steps);
    number.textContent = `${from}`;
    for (let i = 1; i <= steps; i++) setTimeout(() => { number.textContent = `${Math.round(from + ((to - from) * i) / steps)}`; }, still() ? 0 : after + (i - 1) * each);
    if (!still()) number.animate([{ scale: '1' }, { scale: `${1.25 + Math.min(0.5, n * 0.06)}`, offset: 0.25 }, { scale: '1' }], { duration: 260 + steps * each, delay: after, easing: 'ease-out' });
  }

  breaks(after: number): void {
    const die = this.out?.die;
    if (die) setTimeout(() => { die.dataset.broken = ''; }, still() ? 0 : after);
  }

  /** It goes back to its corner, `after` ms from now, unless it is struck again before that. */
  goes(after: number): void {
    const out = this.out;
    if (!out || out.great) return;
    clearTimeout(out.timer);
    out.timer = setTimeout(() => {
      const to = out.was.querySelector<HTMLElement>('.dr-die')?.getBoundingClientRect(), from = out.die.getBoundingClientRect();
      if (still() || !to?.width || !from.width) return this.clears();
      const way = out.el.animate([{ transform: 'none' }, { transform: `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height / 2 - from.top - from.height / 2}px) scale(${to.width / from.width})` }], { duration: 240, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
      way.onfinish = () => { if (this.out === out) this.clears(); };
    }, after);
  }

  /** The table is as it was. */
  clears(): void {
    const out = this.out;
    if (!out) return;
    clearTimeout(out.timer);
    out.el.remove();
    out.was.style.removeProperty('visibility');
    out.was.closest('.mx-player')?.querySelector<HTMLElement>('.dc-foe')?.style.removeProperty('visibility');
    this.out = null;
  }
}
