/**
 * Holding a card up to be read: a hover, a right click, the keyboard's focus, and a long press on a card drawn in a panel.
 * (On the board a long press is one of the things a finger may turn out to be doing: `play.tsx`.)
 */
import { useEffect, type MutableRefObject } from 'react';
import type { Look } from './here';

const HOVER_MS = 380;
const REST_MS = 40; // a mouse that has not gone further than `REST` px in this time has come to rest on what it points at
const REST = 4;
export const PRESS_MS = 430;

/** The card an element is about: a thing of the board, or one drawn in a panel (`data-look`). */
const readable = (el: Element | null): { id: string; at: HTMLElement } | null => {
  const at = el?.closest<HTMLElement>('[data-thing], [data-look]');
  const id = at?.dataset.thing ?? at?.dataset.look;
  return at && id ? { id, at } : null;
};
export const dataset = (el: Element | null, name: string) => el?.closest<HTMLElement>(`[data-${name}]`)?.dataset[name] ?? null;

export function useReading({ parts: [mount, panels], live, pointer, setLooking, setRaised, drop, own }: {
  /** The board, and what lies over it. */
  parts: [HTMLElement | null, HTMLElement | null];
  live: MutableRefObject<{ hold: unknown; looking: Look | null }>;
  pointer: MutableRefObject<{ touch: boolean }>;
  setLooking: (look: Look | null) => void;
  setRaised: (id: string | null) => void;
  drop: () => void;
  /** The game has a reader of its own stuff (`GameModule.says`): a card of the hand comes up at once, anything else as soon as the mouse rests on it. */
  own: boolean;
}): void {
  useEffect(() => {
    const parts = [mount, panels].filter((p): p is HTMLElement => p !== null);
    let hover: ReturnType<typeof setTimeout> | undefined;
    let press: ReturnType<typeof setTimeout> | undefined;
    let pressed = false; // the click that ends a long press is not one
    let next: string | null = null; // the card a hover is about to open
    const soon = (card: ReturnType<typeof readable>) => {
      clearTimeout(hover);
      const s = live.current;
      if (s.looking?.pinned) return;
      next = card && !s.hold ? card.id : null;
      const open = () => {
        next = null;
        const t = live.current;
        if (card && !t.hold && !t.looking?.pinned && card.at.isConnected) setLooking({ ...card, pinned: false });
      };
      if (own && card && !s.hold) {
        if (s.looking?.id === card.id) return;
        if (card.at.matches('.t-hand-card')) return open();
      }
      if (s.looking && s.looking.id !== card?.id) setLooking(null);
      if (!card || s.hold) return;
      const rests = (x: number, y: number) => {
        hover = setTimeout(() => (Math.hypot(at.x - x, at.y - y) > REST ? rests(at.x, at.y) : open()), REST_MS);
      };
      if (own) rests(at.x, at.y);
      else hover = setTimeout(open, HOVER_MS);
    };
    // A board that changes under a mouse lying still is not a mouse that points at something.
    const at = { x: NaN, y: NaN };
    const move = (e: PointerEvent) => {
      Object.assign(at, { x: e.clientX, y: e.clientY });
      // Put back, it is under the mouse still: it is read again as soon as that moves.
      const s = live.current;
      if (own && e.pointerType === 'mouse' && e.target instanceof Element && !e.buttons && !s.hold && !s.looking) {
        const card = readable(e.target);
        if (card?.at.matches('.t-hand-card')) soon(card);
      }
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target as Element;
      const still = e.clientX === at.x && e.clientY === at.y;
      setRaised(dataset(target, 'hand') !== null ? dataset(target, 'thing') : null);
      const same = readable(target)?.id;
      if (still && same !== undefined && (same === next || same === live.current.looking?.id)) return; // the card came up under it
      soon(e.buttons || still || target.closest('[data-own-touch]') ? null : readable(target));
    };
    const out = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      setRaised(null);
      soon(null);
    };
    /** Pressed beside the board and its panels (the log's button): what a hover was about to open must not lie over what that opens. */
    const leave = (e: PointerEvent) => {
      if (!parts.some((part) => part.contains(e.target as Node))) soon(null);
    };
    const focus = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target.matches?.(':focus-visible') && target.dataset.thing !== undefined) soon(readable(target));
    };
    const down = (e: PointerEvent) => {
      clearTimeout(hover);
      pressed = false;
      pointer.current.touch = e.pointerType !== 'mouse';
      const card = readable(e.target as Element);
      if (e.pointerType === 'mouse' || !card || card.at.dataset.look === undefined) return;
      press = setTimeout(() => {
        pressed = true;
        setLooking({ ...card, pinned: true });
      }, PRESS_MS);
    };
    const up = () => clearTimeout(press);
    const click = (e: MouseEvent) => {
      if (!pressed) return;
      pressed = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const menu = (e: MouseEvent) => {
      const card = readable(e.target as Element);
      if (!card && !mount?.contains(e.target as Element)) return; // a link in a panel keeps its own
      e.preventDefault();
      if (live.current.hold) drop();
      else if (!pointer.current.touch) { // a long press has done it already
        clearTimeout(hover);
        setLooking(card && { ...card, pinned: true });
      }
    };
    for (const part of parts) {
      part.addEventListener('pointerover', over);
      part.addEventListener('pointerleave', out);
      part.addEventListener('focusin', focus);
      part.addEventListener('pointerdown', down);
      part.addEventListener('contextmenu', menu);
      part.addEventListener('click', click, true);
    }
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', move);
    window.addEventListener('pointerdown', leave);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      clearTimeout(hover);
      clearTimeout(press);
      for (const part of parts) {
        part.removeEventListener('pointerover', over);
        part.removeEventListener('pointerleave', out);
        part.removeEventListener('focusin', focus);
        part.removeEventListener('pointerdown', down);
        part.removeEventListener('contextmenu', menu);
        part.removeEventListener('click', click, true);
      }
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', move);
      window.removeEventListener('pointerdown', leave);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    // `live` and `pointer` are refs, the setters are React's own.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mount, panels, drop, own]);
}
