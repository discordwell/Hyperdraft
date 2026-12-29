/**
 * A card that is held up to be read comes from somewhere: out of the hand of whoever plays it, turning over on the way, or up
 * from where it lay. While it is read it goes on toward what it is for (`drift.ts`).
 */
import type { Play } from '../here';
import { GONE, zonesOf } from './compare';
import { deckOf, still } from './motion';
import { thing } from './acting';
import type { Drifts, Point, Way } from './drift';
import type { Board } from '../types';

const DEEP = 'perspective(900px)';

export interface From {
  x: number;
  y: number;
  w: number;
  /** It was hidden there: it comes with its back up. */
  hidden: boolean;
  /** A card was seen there, though not which (`data-leaves` in their hand, a deck): it goes from there, it does not come out of nothing. */
  seen?: boolean;
}

/** Where a card that was pulled hangs when the answer comes. The box it hangs in is put away in the same moment, and is what it was until the page is painted. */
function whereItHung(id: string): DOMRect | undefined {
  const copy = document.querySelector<HTMLElement>(`.t-held > [data-copy-of="${CSS.escape(id)}"]`), box = copy?.parentElement;
  if (!copy || !box) return undefined;
  const { hidden } = box;
  box.hidden = false;
  const rect = copy.getBoundingClientRect();
  box.hidden = hidden;
  return rect;
}

/** Where the card lies that is about to be held up. `w`: how wide it will be. `to`: where it is once it has been: one of yours that goes into the hand and is nowhere to be seen was in the deck.
 * `out`: the beat that shows it says itself out of what it comes (`Beat.drawn_from`). */
export function comesFrom(play: Pick<Play, 'el' | 'landed' | 'board'>, id: string, by: 'you' | 'foe', w: number, to?: string, out?: string): From {
  const seen = (r: DOMRect | undefined): r is DOMRect => !!r?.width;
  const middle = (r: DOMRect, size: number, hidden: boolean): From => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: size, hidden });
  const said = out === undefined ? undefined : play.el(out)?.getBoundingClientRect();
  if (seen(said)) return { ...middle(said, Math.min(said.width, said.height * 0.72), true), seen: true };
  const letGo = play.landed.current;
  if (letGo?.id === id && seen(letGo.rect)) return { ...middle(letGo.rect, letGo.rect.width, !!letGo.hidden), ...(letGo.hidden && { seen: true }) };
  const hangs = whereItHung(id);
  if (seen(hangs)) return middle(hangs, hangs.width, false);
  const lies = play.el(thing(id))?.getBoundingClientRect();
  if (seen(lies)) return middle(lies, lies.width, false);
  const zone = zonesOf(play.board).get(id), pile = zone === undefined || !GONE.test(zone) ? undefined : play.el(`zone:${zone}`)?.getBoundingClientRect(); // it was laid by, and is played from there
  if (seen(pile)) return middle(pile, Math.min(pile.width, pile.height * 0.72), false);
  const deck = by === 'you' && !/hand/i.test(zone ?? '') ? deckOf(play, to) : undefined;
  if (seen(deck)) return { ...middle(deck, Math.min(deck.width, deck.height * 0.72), true), seen: true };
  const leaves = by === 'foe' ? document.querySelector('.t-table [data-leaves]')?.getBoundingClientRect() : undefined;
  if (seen(leaves)) return { ...middle(leaves, Math.min(leaves.width, leaves.height * 0.72), true), seen: true };
  const holds = play.el(`zone:${by}.hand`) ?? (by === 'foe' ? document.querySelector('.t-table [data-their-hand]') : null);
  const hand = [holds, ...(holds?.children ?? [])].map((e) => e?.getBoundingClientRect()).find(seen); // a bunch may have no size of its own
  if (seen(hand)) return middle(hand, Math.min(hand.width, hand.height * 0.72), true);
  return { x: innerWidth / 2, y: by === 'foe' ? -60 : innerHeight + 60, w: w * 0.4, hidden: true };
}

/** The card as whoever uses it has it, where it lies and stays: what comes of it is seen on the board, when it happens. One that is played or
 * turned up, or becomes another, is known only from what the step makes of it. */
export function asPlayed(id: string, before: Board, after: Board): { card: Board['cards'][string] | undefined; board: Board } {
  const was = before.cards[id], is = after.cards[id];
  return was && (!is || (was.name === is.name && zonesOf(before).get(id) === zonesOf(after).get(id))) ? { card: was, board: before } : { card: is, board: after };
}

/** What is moved: the box that stands on the page, the card in it, and its back. */
export interface Parts { box: HTMLElement; face: HTMLElement; back: HTMLElement | null }
/** How it goes on once it is up, and for how long. */
export interface Goes { way: Way; ms: number; as: Drifts }
/** A card held up, on its way. */
export interface Up {
  /** Somebody reads on (the pointer lies on it), or goes on from there. */
  holds: (on: boolean) => void;
  /** Its box has another size or place now: `stand` puts it there, and says the way from there. */
  again: (stand: () => Way) => void;
  ends: () => void;
}

const turned = (y: number, x: number, z = 0): Keyframe => ({ transform: `${DEEP} rotateY(${y}deg) rotateX(${x}deg) rotateZ(${z}deg)`, easing: 'ease-in-out' });
/** What the card itself does on that way, whose direction is (x, y). */
function stirs(as: Drifts, { x, y }: Point): { frames: Keyframe[]; more: KeyframeAnimationOptions } | null {
  const way = x < 0 ? -1 : 1, back = { iterations: Infinity } as const;
  switch (as) {
    case 'heavy': return null;
    case 'slides': return { frames: [turned(0, 0), { ...turned(x * 8, y * -6, x * 1.2) }], more: { duration: 700, fill: 'forwards', easing: 'ease-out' } };
    case 'floats': return { frames: [turned(0, 0), turned(-7 * way, -2.5, -1.4), turned(6 * way, 2, 1.4), turned(0, 0)], more: { duration: 3600, ...back } };
    case 'swings': return { frames: [{ ...turned(0, 0), transformOrigin: '50% -60%' }, { ...turned(0, 0, 1.9 * way), transformOrigin: '50% -60%' }, { ...turned(0, 0, -1.9 * way), transformOrigin: '50% -60%' }, { ...turned(0, 0), transformOrigin: '50% -60%' }], more: { duration: 2600, ...back } };
    case 'blown': return { frames: [turned(0, 0), turned(9 * way, 3, 1.6 * way), turned(-3 * way, -4, -0.8 * way), turned(7 * way, 1, 2.2 * way), turned(-6 * way, 4, -1.4 * way), turned(0, 0)], more: { duration: 2100, ...back } };
  }
}

/** Brings the card up from there within `ms`; it is on its way already as it comes, so that it never stands. `back` is what it shows until it turns over.
 * `from` null: how it comes up is in its game's own CSS, and only what follows is ours. */
export function comesUp({ box, face, back }: Parts, from: From | null, ms: number, { way, ms: lasts, as }: Goes): Up {
  const none: Up = { holds: () => undefined, again: (stand) => void stand(), ends: () => undefined };
  if (still() || typeof box.animate !== 'function') return none;
  if (from) box.style.animation = 'none'; // the frame's own way in, where nothing can be moved like this
  const r = face.getBoundingClientRect(), words = box.querySelector('.t-announce-words'), all: Animation[] = [];
  if (!r.width) return none;
  const runs = (el: Element, frames: Keyframe[], more: KeyframeAnimationOptions) => { const a = el.animate(frames, more); all.push(a); return a; };
  const frames = (): Keyframe[] => {
    if (!from) return [{}, {}];
    const grown = Math.max(0.08, Math.min(1.1, from.w / r.width)), dx = from.x - r.left - r.width / 2 - way.from.x * grown, dy = from.y - r.top - r.height / 2 - way.from.y * grown, leans = Math.max(-9, Math.min(9, -dx / 60));
    // About the middle of its face, which its words below it move away from the middle of the box.
    const b = box.getBoundingClientRect(), about = `${r.left + r.width / 2 - b.left}px ${r.top + r.height / 2 - b.top}px`;
    return [
      { transformOrigin: about, transform: `translate(${dx}px, ${dy}px) scale(${grown}) rotate(${leans}deg)`, opacity: from.hidden && !from.seen ? 0 : 1, easing: 'cubic-bezier(.25, .3, .2, 1)' },
      { transformOrigin: about, opacity: 1, offset: 0.12 },
      { transformOrigin: about, transform: 'none', opacity: 1 },
    ];
  };
  const comes = runs(box, frames(), { duration: ms });
  let goes: Animation | null = null;
  const leads = ({ from: a, to }: Way, at = 0) => {
    goes = runs(box, [{ transform: `translate(${a.x}px, ${a.y}px)` }, { transform: `translate(${to.x}px, ${to.y}px)` }], { duration: lasts, fill: 'both', composite: 'add' });
    goes.currentTime = at;
  };
  leads(way);
  if (words && from) runs(words, [{ opacity: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 1 }], { duration: ms });
  if (from?.hidden && back) {
    // One card with two sides, so that the two can never be seen apart: its back lies behind it, and it comes turned round.
    back.hidden = false;
    face.style.transformStyle = 'preserve-3d';
    runs(face, [{ transform: `${DEEP} rotateY(180deg)` }, { transform: `${DEEP} rotateY(180deg)`, offset: 0.12, easing: 'cubic-bezier(.45, 0, .3, 1)' }, { transform: `${DEEP} rotateY(0deg)`, offset: 0.85 }, { transform: `${DEEP} rotateY(0deg)` }], { duration: ms });
  }
  const flat = () => {
    if (back) back.hidden = true;
    face.style.transformStyle = '';
  };
  let held = false, stir: Animation | null = null;
  comes.onfinish = () => {
    flat();
    const far = Math.hypot(way.to.x - way.from.x, way.to.y - way.from.y) || 1, own = stirs(as, { x: (way.to.x - way.from.x) / far, y: (way.to.y - way.from.y) / far });
    stir = own && runs(face, own.frames, own.more);
    if (held) stir?.pause();
  };
  return {
    holds: (on) => {
      held = on;
      for (const a of [goes, stir]) if (a?.playState === (on ? 'running' : 'paused')) a[on ? 'pause' : 'play'](); // what has ended would begin again
    },
    again: (stand) => {
      const at = Number(goes?.currentTime ?? 0);
      goes?.cancel();
      leads(stand(), at);
      if (held) goes?.pause();
    },
    ends: () => {
      for (const a of all) a.cancel();
      flat();
    },
  };
}
