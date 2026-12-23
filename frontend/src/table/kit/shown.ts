/**
 * A card that is held up to be read comes from somewhere: out of the hand of whoever plays it, turning over on the way, or up
 * from where it lay. While it is read it moves a little, as one that is held does.
 */
import type { Play } from '../here';
import { GONE, zonesOf } from './compare';
import { still } from './motion';
import { thing } from './acting';

const DEEP = 'perspective(900px)';
const SWAYS_MS = 3600;
/** The animation that takes a held card on its way while it is read (`goesOn`): by this name it is known where it would stand without it. */
export const GOES = 't-goes';

export interface From {
  x: number;
  y: number;
  w: number;
  /** It was hidden there: it comes with its back up. */
  hidden: boolean;
  /** One card of theirs was seen to hang there (`data-leaves`): it goes from there, it does not come out of nothing. */
  seen?: boolean;
}

/** Where the card lies that is about to be held up. `w`: how wide it will be. */
export function comesFrom(play: Pick<Play, 'el' | 'landed' | 'board'>, id: string, by: 'you' | 'foe', w: number): From {
  const seen = (r: DOMRect | undefined): r is DOMRect => !!r?.width;
  const middle = (r: DOMRect, size: number, hidden: boolean): From => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: size, hidden });
  const letGo = play.landed.current;
  if (letGo?.id === id && seen(letGo.rect)) return middle(letGo.rect, letGo.rect.width, false);
  const lies = play.el(thing(id))?.getBoundingClientRect();
  if (seen(lies)) return middle(lies, lies.width, false);
  const zone = zonesOf(play.board).get(id), pile = zone === undefined || !GONE.test(zone) ? undefined : play.el(`zone:${zone}`)?.getBoundingClientRect(); // it was laid by, and is played from there
  if (seen(pile)) return middle(pile, Math.min(pile.width, pile.height * 0.72), false);
  const leaves = by === 'foe' ? document.querySelector('.t-table [data-leaves]')?.getBoundingClientRect() : undefined;
  if (seen(leaves)) return { ...middle(leaves, Math.min(leaves.width, leaves.height * 0.72), true), seen: true };
  const holds = play.el(`zone:${by}.hand`) ?? (by === 'foe' ? document.querySelector('.t-table [data-their-hand]') : null);
  const hand = [holds, ...(holds?.children ?? [])].map((e) => e?.getBoundingClientRect()).find(seen); // a bunch may have no size of its own
  if (seen(hand)) return middle(hand, Math.min(hand.width, hand.height * 0.72), true);
  return { x: innerWidth / 2, y: by === 'foe' ? -60 : innerHeight + 60, w: w * 0.4, hidden: true };
}

/** Brings the card up from there within `ms`, and lets it sway from then on. `back` is what it shows until it turns over. */
export function comesUp({ box, face, back }: { box: HTMLElement; face: HTMLElement; back: HTMLElement | null }, from: From, ms: number): () => void {
  if (still() || typeof box.animate !== 'function') return () => undefined;
  box.style.animation = 'none'; // the frame's own way in, where nothing can be moved like this
  const r = face.getBoundingClientRect(), words = box.querySelector('.t-announce-words'), all: Animation[] = [];
  if (!r.width) return () => undefined;
  const dx = from.x - r.left - r.width / 2, dy = from.y - r.top - r.height / 2, grown = Math.max(0.08, Math.min(1.1, from.w / r.width)), leans = Math.max(-9, Math.min(9, -dx / 60));
  const runs = (el: Element, frames: Keyframe[], more: KeyframeAnimationOptions) => { const a = el.animate(frames, more); all.push(a); return a; };
  // About the middle of its face, which its words below it move away from the middle of the box.
  const b = box.getBoundingClientRect(), about = `${r.left + r.width / 2 - b.left}px ${r.top + r.height / 2 - b.top}px`;
  const comes = runs(box, [
    { transformOrigin: about, transform: `translate(${dx}px, ${dy}px) scale(${grown}) rotate(${leans}deg)`, opacity: from.hidden && !from.seen ? 0 : 1, easing: 'cubic-bezier(.3, .1, .3, 1)' },
    { transformOrigin: about, opacity: 1, offset: 0.12 },
    { transformOrigin: about, transform: `translate(${dx * 0.05}px, ${dy * 0.05 - 10}px) scale(1.05) rotate(${leans * 0.1}deg)`, opacity: 1, offset: 0.78, easing: 'ease-in-out' },
    { transformOrigin: about, transform: 'none', opacity: 1 },
  ], { duration: ms });
  if (words) runs(words, [{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: ms });
  if (from.hidden && back) {
    // One card with two sides, so that the two can never be seen apart: its back lies behind it, and it comes turned round.
    back.hidden = false;
    face.style.transformStyle = 'preserve-3d';
    runs(face, [{ transform: `${DEEP} rotateY(180deg)` }, { transform: `${DEEP} rotateY(180deg)`, offset: 0.12, easing: 'cubic-bezier(.45, 0, .3, 1)' }, { transform: `${DEEP} rotateY(0deg)`, offset: 0.85 }, { transform: `${DEEP} rotateY(0deg)` }], { duration: ms });
  }
  const flat = () => {
    if (back) back.hidden = true;
    face.style.transformStyle = '';
  };
  const way = dx < 0 ? 1 : -1, leaning = (y: number, x: number) => ({ transform: `${DEEP} rotateY(${y * way}deg) rotateX(${x}deg)`, easing: 'ease-in-out' });
  comes.onfinish = () => {
    flat();
    runs(face, [leaning(0, 0), leaning(7, -2.5), leaning(-6, 2), leaning(0, 0)], { duration: SWAYS_MS, iterations: Infinity });
  };
  return () => {
    for (const a of all) a.cancel();
    flat();
  };
}

/** For as long as it is read the card goes on, slower and slower, so many px on its way. */
export function goesOn(box: HTMLElement, { x, y }: { x: number; y: number }, ms: number): Animation | null {
  if (still() || typeof box.animate !== 'function' || !(x || y)) return null;
  return box.animate([{ translate: '0 0' }, { translate: `${x}px ${y}px` }], { id: GOES, duration: ms, easing: 'cubic-bezier(.25, .45, .6, 1)', fill: 'forwards', composite: 'add' });
}

/** Everything that goes on with a held card without an end, and how far it is, for a copy that takes its place (`takesOver`). */
export type Goings = { frames: Keyframe[]; timing: EffectTiming; id: string; at: number }[];
export const goingsOf = (el: Element): Goings => (el.getAnimations?.() ?? []).flatMap((a) => {
  const effect = a.effect as KeyframeEffect | null, timing = effect?.getTiming();
  return effect && timing && (a.id === GOES || timing.iterations === Infinity) ? [{ frames: effect.getKeyframes(), timing, id: a.id, at: Number(a.currentTime ?? 0) }] : [];
});
export function takesOver(el: Element, goings: Goings): void {
  if (typeof el.animate !== 'function') return;
  for (const { frames, timing, id, at } of goings) el.animate(frames, { ...timing, id, composite: id === GOES ? 'add' : 'replace' } as KeyframeAnimationOptions).currentTime = at;
}
/** How far `goesOn` has taken it until now. */
export function goneBy(el: Element): { x: number; y: number } {
  const effect = (el.getAnimations?.() ?? []).find((a) => a.id === GOES)?.effect as KeyframeEffect | null | undefined, part = effect?.getComputedTiming().progress ?? 0;
  const [x = 0, y = 0] = String(effect?.getKeyframes()[1]?.translate ?? '').split(' ').map((n) => parseFloat(n) || 0);
  return { x: x * part, y: y * part };
}
