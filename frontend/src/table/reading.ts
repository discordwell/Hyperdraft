/**
 * Holding a card up to be read, and having a sign explained: a hover, a right click, the keyboard's focus, and a long press on a sign or
 * on a card drawn in a panel. (On a thing of the board a long press is one of what a finger may turn out to be doing: `play.tsx`.)
 */
import { useEffect, type MutableRefObject } from 'react';
import type { Grip, Look } from './here';
import { TABLE, type Spot } from './kit/acting';
import { overRow } from './kit/read';
import { toldAt, boxOf, hushed, signOn, tappedAt, within, type Asked } from './kit/signs';

const REST_MS = 24; // a mouse that has not gone further than `REST` px in this time has come to rest on what it points at
const SIGN_MS = 260; // a sign is asked, and not only passed over
const REST = 4;
const SLIPS = 10; // px a finger that holds a sign may wander
const MEANT = 12; // px: a hand that has just pressed trembles, one that goes further points at something
export const PRESS_MS = 430;
const SLOW_MS = 750; // on a button that has nothing to say: until then it is a slow press and does it; who looks at what it would do holds it longer (2026-12-24)

/** The card an element is about: a thing of the board, or one drawn in a panel (`data-look`). */
const readable = (el: Element | null): { id: string; at: HTMLElement } | null => {
  const at = el?.closest<HTMLElement>('[data-thing], [data-look]');
  const id = at?.dataset.thing ?? at?.dataset.look;
  return at && id ? { id, at } : null;
};
/** The hand's cards as they lie while none is up. Null before the page has measured them, and where a game lays them otherwise (Magic's first hand stands in two rows on a phone). */
export const rowOf = (hand: Element | null) => {
  const cards = [...hand?.querySelectorAll<HTMLElement>('.t-hand-card[data-lies]:not([data-ghost])') ?? []], lies = cards.map((c) => Number(c.dataset.lies)), r = hand?.getBoundingClientRect();
  if (!r || lies.length < 2 || lies[1] <= lies[0]) return null;
  const card = cards[0].offsetWidth, middle = r.left + r.width / 2;
  // Between its place and where it has gone aside for the one that is up: further than a card is wide, and it was no row any more (Pokémon, 2026-12-29: the card that was read took the press meant for its neighbour).
  const there = ({ left, width }: DOMRect, i: number) => {
    const at = left + width / 2 - middle, x = parseFloat(cards[i].style.getPropertyValue('--x')), aside = Number.isNaN(x) ? lies[i] : x;
    return at > Math.min(lies[i], aside) - card && at < Math.max(lies[i], aside) + card;
  };
  return cards.map((c) => c.getBoundingClientRect()).every(there) ? { cards, lies, card, middle } : null;
};
/** The card of a hand that is meant at `x`, whichever of them lies uppermost there: the one whose place in the row that is. The one that is up covers others' places,
 * and one that had come up on the way stayed so over the place of the next (2026-12-24: the Archivist was laid instead of the Answer Box). */
export const meantOf = (card: HTMLElement, x: number): HTMLElement => {
  const row = card.matches('.t-hand-card') ? rowOf(card.closest('[data-hand]')) : null;
  return row?.cards.includes(card) ? row.cards[overRow(row.lies, row.card, x - row.middle)] : card;
};
/** What takes its own touch; the rest of a thing is `play.tsx`'s. */
export const OWN = 'button, a, input, select, [data-own-touch]';
/** Held as long as one likes, by its nature. */
const FIELD = 'input, select, textarea';
/** Pressed beside a sheet that a finger holds open: that closes it, and what lies there under its shade can be held in the same touch, to be read next. The card of the hand
 * that is read is not seen, and keeps a mouse on it as wide as its sheet: where another of the hand is seen under it, that one is meant (Depths, 2026-12-27). */
export const besideRead = (e: PointerEvent): Element | null => {
  if (e.pointerType === 'mouse' || !(e.target as Element).matches?.('.t-read-shade')) return null;
  const [first, ...rest] = document.elementsFromPoint(e.clientX, e.clientY).filter((el) => !el.closest('.t-read-shade, .t-read'));
  if (!first?.matches('.t-hand-card[data-read]')) return first ?? null;
  return rest.find((el) => el.closest('.t-hand-card') && !first.contains(el)) ?? (within(first.getBoundingClientRect(), e.clientX, e.clientY, 0) ? first : rest[0] ?? null);
};
/** What is read of what was found at a point. */
export const lookOf = (it: Asked, pinned: boolean): Look => ('sign' in it ? { id: '', at: it.sign, pinned } : { id: it.id, at: it.at, on: signOn(it), pinned });
export const dataset = (el: Element | null, name: string) => el?.closest<HTMLElement>(`[data-${name}]`)?.dataset[name] ?? null;

/** Among the cards of the hand, and not only on the bench they lie on: whoever went from a card to a dial beside them left it standing up as if it were chosen (2026-12-27). */
const inHand = (el: Element): boolean => {
  const hand = el.closest('[data-hand]');
  return !!hand && !hand.querySelector('.t-hand');
};

export function useReading({ parts: [mount, panels], live, pointer, isCard, setLooking, setRaised, drop, taps }: {
  /** The board, and what lies over it. */
  parts: [HTMLElement | null, HTMLElement | null];
  live: MutableRefObject<{ hold: unknown; by?: Grip | null; aim?: Spot | null; looking: Look | null }>;
  /** There is something to read of this id. */
  isCard: (id: string) => boolean;
  pointer: MutableRefObject<{ x: number; y: number; touch: boolean }>;
  setLooking: (look: Look | null) => void;
  setRaised: (id: string | null) => void;
  drop: () => void;
  /** Nothing else hears a tap of a finger there (on a table `play.tsx` does): on a sign it is told what that says. */
  taps?: boolean;
}): void {
  useEffect(() => {
    const parts = [mount, panels].filter((p): p is HTMLElement => p !== null);
    const page = mount?.closest<HTMLElement>('.t-table') ?? null; // with the strip at its head
    /** `x`: where the mouse is. */
    const cardAt = (el: Element | null, x?: number) => {
      const under = readable(el), card = under && x !== undefined && !live.current.hold ? readable(meantOf(under.at, x)) : under;
      return card && isCard(card.id) ? card : null;
    };
    const asked = (x: number, y: number, touch: boolean) => (page && Number.isFinite(x) ? toldAt(page, x, y, touch, isCard) : null); // a card can be focused before any mouse has moved
    /** What the mouse points at while that is told of: a sign, or what a card wears outside of itself (a mob's plate). Nothing: a card is read that is itself under the mouse. */
    let on: Element | null = null;
    const show = (it: Asked) => {
      on = 'sign' in it ? it.sign : it.on;
      setLooking(lookOf(it, false));
    };
    /** What is drawn uppermost where the mouse has come to rest, whatever it lets the pointer through to. */
    const tell = () => {
      const { hold, by, aim, looking } = live.current;
      if (looking?.pinned || looking?.at?.matches('.t-hand-card')) return;
      const it = asked(at.x, at.y, false), way = !!it && 'sign' in it && it.sign.matches('.t-choice [data-say]'); // which of the ways, once it has been let go
      if (hold && !way && (by === 'drag' || (aim && aim !== TABLE))) return; // what is being aimed at has its own answer there
      if (hold && it && !('sign' in it)) return; // some signs stand only while a card is taken up (Depths' shields): a mouse at rest can ask them too
      if (it && ('sign' in it ? it.sign !== looking?.at : it.id !== looking?.id || signOn(it) !== (looking.on ?? null))) show(it);
    };
    /** Still on it, and nothing else has come to lie over it there. */
    const stays = (x: number, y: number) => {
      const box = on?.isConnected ? boxOf(on) : null;
      return !!box && within(box, x, y);
    };
    const hush = hushed();
    let asks: ReturnType<typeof setTimeout> | undefined;
    let hover: ReturnType<typeof setTimeout> | undefined;
    let press: ReturnType<typeof setTimeout> | undefined;
    let pressed = false; // the click that ends a long press is not one
    let next: string | null = null; // the card a hover is about to open
    let waits = 0;
    const stop = () => {
      clearTimeout(hover);
      waits++;
      next = null;
    };
    /**
     * A card opens as soon as the mouse rests on it. One of the hand makes its neighbours move aside: opened on the way over it, it would
     * lie under the place that the mouse was sent to. For the same reason the one that is open stays so until the mouse rests on another.
     */
    const soon = (card: ReturnType<typeof readable>) => {
      const s = live.current;
      if (card && next === card.id && !s.hold) return;
      stop();
      if (s.looking?.pinned) return;
      next = card && !s.hold ? card.id : null;
      const open = () => {
        next = null;
        const t = live.current;
        if (!card || t.hold || t.looking?.pinned || !card.at.isConnected) return;
        if (dataset(card.at, 'hand') !== null) setRaised(card.id);
        const it = card.at.matches('.t-hand-card') ? null : asked(at.x, at.y, false);
        if (it && ('sign' in it || it.id !== card.id)) return show(it); // that lies over it
        on = null;
        setLooking({ ...card, pinned: false });
      };
      if (card && !s.hold && s.looking?.id === card.id) return stop();
      const beside = card?.at.matches('.t-hand-card') && s.looking?.at?.matches('.t-hand-card');
      if (s.looking && s.looking.id !== card?.id && !beside && !(s.looking.id === '' && !card)) setLooking(null); // whether it still is on a sign, `move` says
      if (!card || s.hold) return;
      const mine = ++waits;
      const rests = (x: number, y: number) => {
        // A page tells of the mouse once in a picture it draws: a slow one is given two of them, or every mouse seems to rest.
        hover = setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => {
          if (mine === waits) (Math.hypot(at.x - x, at.y - y) > REST ? rests(at.x, at.y) : open());
        })), REST_MS);
      };
      rests(at.x, at.y);
    };
    // A board that changes under a mouse lying still is not a mouse that points at something.
    const at = { x: NaN, y: NaN };
    /** Where the mouse lay when another view came under it (`newView`), until it has moved on. */
    let quiet: { x: number; y: number } | null = null;
    const move = (e: PointerEvent) => {
      Object.assign(at, { x: e.clientX, y: e.clientY });
      if (quiet && e.pointerType === 'mouse') {
        if (Math.hypot(at.x - quiet.x, at.y - quiet.y) <= MEANT) return;
        quiet = null;
        if (e.target instanceof Element && !e.buttons && !e.target.closest('[data-own-touch]')) soon(cardAt(e.target, at.x));
      }
      if (rests?.pointer === e.pointerId && Math.hypot(e.clientX - rests.x, e.clientY - rests.y) > SLIPS) up();
      if (e.pointerType === 'mouse') signs(e);
      // Put back, it is under the mouse still: it is read again as soon as that moves.
      const s = live.current;
      if (e.pointerType === 'mouse' && e.target instanceof Element && !e.buttons && !s.hold && !s.looking) {
        const card = cardAt(e.target, at.x);
        if (card?.at.matches('.t-hand-card')) soon(card);
      }
      const raised = s.looking?.at;
      if (e.type === 'pointermove' && e.pointerType === 'mouse' && e.target instanceof Element && !e.buttons && !s.hold && !s.looking?.pinned && raised?.matches('.t-hand-card') && e.target.closest('.t-hand-card')) soon(cardAt(e.target, at.x));
    };
    const changed = () => {
      clearTimeout(asks);
      stop();
      on = null;
      setRaised(null);
      if (Number.isFinite(at.x)) quiet = { ...at };
      if (live.current.looking && !live.current.looking.pinned) setLooking(null);
    };
    /** A sign is told of when the mouse has come to rest on it, and until it leaves it. */
    const signs = (e: PointerEvent) => {
      clearTimeout(asks);
      const { looking } = live.current, target = e.target instanceof Element && page?.contains(e.target) ? e.target : null;
      hush(target);
      if (looking?.pinned) return;
      if (!looking) on = null;
      else if (!on && looking.id === '') on = looking.at ?? null; // the mouse had gone on before the page showed it: it closes all the same
      if (on) {
        if (target && !e.buttons && stays(at.x, at.y)) return;
        on = null;
        const card = target && !e.buttons ? cardAt(target, at.x) : null;
        if (card?.id !== looking?.id) {
          setLooking(null);
          if (card) soon(card);
        }
      }
      if (target && !e.buttons) asks = setTimeout(tell, SIGN_MS);
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || quiet) return;
      const target = e.target as Element;
      const still = e.clientX === at.x && e.clientY === at.y;
      if (!inHand(target)) setRaised(null);
      const card = cardAt(target, e.clientX), same = card?.id;
      if (on && !e.buttons && dataset(target, 'hand') === null && stays(e.clientX, e.clientY)) {
        const it = asked(e.clientX, e.clientY, false);
        if (it && ('sign' in it ? it.sign : it.on) === on) return; // it lies over whatever the pointer is let through to
      }
      if (still && same !== undefined && (same === next || same === live.current.looking?.id)) return; // the card came up under it
      soon(e.buttons || still || target.closest('[data-own-touch]') ? null : card);
    };
    const out = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      setRaised(null);
      soon(null);
    };
    /** Pressed beside the board and its panels (the log's button): what a hover was about to open must not lie over what that opens. */
    const leave = (e: PointerEvent) => {
      clearTimeout(asks);
      if (e.pointerType === 'mouse' && live.current.looking?.id === '' && !live.current.looking.pinned) setLooking(null);
      if (!parts.some((part) => part.contains(e.target as Node))) soon(null);
    };
    const focus = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target.matches?.(':focus-visible') && target.dataset.thing !== undefined) soon(cardAt(target));
    };
    /** A finger that lies still since it went down. */
    let rests: { pointer: number; x: number; y: number; at: number } | null = null;
    const down = (e: PointerEvent) => {
      stop();
      up();
      pressed = false;
      pointer.current.touch = e.pointerType !== 'mouse';
      if (e.pointerType === 'mouse') return;
      const target = besideRead(e) ?? (e.target as Element), card = cardAt(target), { clientX: x, clientY: y, pointerId, pointerType } = e;
      if (!target.closest(FIELD)) rests = { pointer: pointerId, x, y, at: e.timeStamp };
      const thing = target.closest<HTMLElement>('[data-thing], [data-look]')?.dataset.thing !== undefined && !!card, onBoard = !!mount?.contains(target) && dataset(target, 'thing') !== null; // also what is fixed to a thing, a gun on a robot
      if ((thing || onBoard) && !target.closest(OWN)) return; // `play.tsx`: it may yet be pulled
      press = setTimeout(() => {
        press = undefined;
        const it = asked(x, y, true);
        if (!it && !card) return;
        pressed = true;
        pointer.current = { x, y, touch: true };
        target.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId, pointerType })); // whatever it went down on: letting go does nothing more
        setLooking(it ? lookOf(it, true) : { ...card!, pinned: true });
      }, PRESS_MS);
    };
    const up = () => {
      clearTimeout(press);
      press = undefined;
      rests = null;
    };
    /** Held as long as a finger that asks, and lifted: that is no tap, whatever lies there and whether or not it had something to say. */
    const lifted = (e: PointerEvent) => {
      if (rests?.pointer !== e.pointerId || live.current.looking?.pinned) return;
      const button = !pressed && (e.target as Partial<Element>).closest?.('button');
      if (e.timeStamp - rests.at < (button ? SLOW_MS : PRESS_MS)) return;
      up();
      pressed = true;
      e.stopImmediatePropagation();
      e.target!.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: e.pointerId, pointerType: e.pointerType }));
    };
    const click = (e: MouseEvent) => {
      if (!pressed) {
        const on = e.target as Element, it = taps && pointer.current.touch && !live.current.hold && !live.current.looking && page && !on.closest(`${OWN}, [data-look]`) ? tappedAt(page, e.clientX, e.clientY, isCard) : null;
        if (it && 'sign' in it) setLooking(lookOf(it, true));
        return;
      }
      pressed = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const menu = (e: MouseEvent) => {
      const card = cardAt(e.target as Element, pointer.current.touch ? undefined : e.clientX);
      if (!card && !mount?.contains(e.target as Element)) {
        if (pressed) e.preventDefault(); // a held finger has had its answer
        return; // a link in a panel keeps its own
      }
      e.preventDefault();
      if (live.current.hold) drop();
      else if (!pointer.current.touch) { // a long press has done it already
        stop();
        const it = card?.at.matches('.t-hand-card') ? null : asked(e.clientX, e.clientY, false);
        setLooking(it ? lookOf(it, true) : card && { ...card, pinned: true });
      }
    };
    for (const part of parts) {
      part.addEventListener('pointerover', over);
      part.addEventListener('pointerleave', out);
      part.addEventListener('focusin', focus);
    }
    page?.addEventListener('t-view', changed);
    page?.addEventListener('pointerdown', down);
    page?.addEventListener('contextmenu', menu);
    page?.addEventListener('click', click, true);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', move);
    window.addEventListener('pointerdown', leave);
    window.addEventListener('pointerup', lifted, true);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      stop();
      clearTimeout(asks);
      up();
      hush(null);
      page?.removeEventListener('t-view', changed);
      page?.removeEventListener('pointerdown', down);
      page?.removeEventListener('contextmenu', menu);
      page?.removeEventListener('click', click, true);
      for (const part of parts) {
        part.removeEventListener('pointerover', over);
        part.removeEventListener('pointerleave', out);
        part.removeEventListener('focusin', focus);
      }
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', move);
      window.removeEventListener('pointerdown', leave);
      window.removeEventListener('pointerup', lifted, true);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    // `live` and `pointer` are refs, the setters are React's own.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mount, panels, drop]);
}
