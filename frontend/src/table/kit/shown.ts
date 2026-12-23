/**
 * A card that is held up to be read comes from somewhere: out of the hand of whoever plays it, turning over on the way, or up
 * from where it lay. While it is read it moves a little, as one that is held does.
 */
import type { Play } from '../here';
import { still } from './motion';
import { thing } from './acting';

const TURNS = 0.42; // of the way it shows its back
const DEEP = 'perspective(900px)';
const SWAYS_MS = 3600;

export interface From {
  x: number;
  y: number;
  w: number;
  /** It was hidden there: it comes with its back up. */
  hidden: boolean;
}

/** Where the card lies that is about to be held up. `w`: how wide it will be. */
export function comesFrom(play: Pick<Play, 'el' | 'landed'>, id: string, by: 'you' | 'foe', w: number): From {
  const seen = (r: DOMRect | undefined): r is DOMRect => !!r?.width;
  const middle = (r: DOMRect, size: number, hidden: boolean): From => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: size, hidden });
  const letGo = play.landed.current;
  if (letGo?.id === id && seen(letGo.rect)) return middle(letGo.rect, letGo.rect.width, false);
  const lies = play.el(thing(id))?.getBoundingClientRect();
  if (seen(lies)) return middle(lies, lies.width, false);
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
  runs(box, [
    { transformOrigin: about, transform: `translate(${dx}px, ${dy}px) scale(${grown}) rotate(${leans}deg)`, opacity: from.hidden ? 0 : 1, easing: 'cubic-bezier(.3, .1, .3, 1)' },
    { transformOrigin: about, opacity: 1, offset: 0.12 },
    { transformOrigin: about, transform: `translate(${dx * 0.05}px, ${dy * 0.05 - 10}px) scale(1.05) rotate(${leans * 0.1}deg)`, opacity: 1, offset: 0.78, easing: 'ease-in-out' },
    { transformOrigin: about, transform: 'none', opacity: 1 },
  ], { duration: ms });
  if (from.hidden && back) {
    // Both turn as one, the back on top until they stand on edge: a face that began on edge would be painted too late.
    const turns = [{ transform: `${DEEP} rotateY(0deg)`, easing: 'cubic-bezier(.4, 0, .9, .6)' }, { transform: `${DEEP} rotateY(90deg)`, offset: TURNS, easing: 'step-end' },
      { transform: `${DEEP} rotateY(-90deg)`, offset: TURNS + 0.001, easing: 'cubic-bezier(.2, .7, .3, 1)' }, { transform: `${DEEP} rotateY(0deg)` }];
    back.hidden = false;
    Object.assign(back.style, { left: `${face.offsetLeft}px`, top: `${face.offsetTop}px`, width: `${face.offsetWidth}px`, height: `${face.offsetHeight}px` });
    runs(face, turns, { duration: ms });
    runs(back, turns, { duration: ms });
    runs(back, [{ opacity: 1, easing: 'step-end' }, { opacity: 0, offset: TURNS }, { opacity: 0 }], { duration: ms, fill: 'forwards' }).onfinish = () => { back.hidden = true; };
  }
  if (words) runs(words, [{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: ms });
  const way = dx < 0 ? 1 : -1, leaning = (y: number, x: number) => ({ transform: `${DEEP} rotateY(${y * way}deg) rotateX(${x}deg)`, easing: 'ease-in-out' });
  runs(face, [leaning(0, 0), leaning(7, -2.5), leaning(-6, 2), leaning(0, 0)], { duration: SWAYS_MS, delay: ms, iterations: Infinity });
  return () => {
    for (const a of all) a.cancel();
    if (back) back.hidden = true;
  };
}
