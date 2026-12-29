/**
 * What a mark or a button says of itself where no table reads it (a door, the shelf, the last page): the words of its `data-tells`, on a small plate
 * beside it. A mark tells at once, to a mouse and to a finger, until the next touch; a button to a mouse that rests on it, and to a finger that holds it,
 * which then presses nothing. (They had a `title`: whoever pointed at a mark and pressed it saw nothing, 2026-12-27, and three new players of three asked
 * what "Road" was, 2026-12-29.)
 */
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactPortal, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { PRESS_MS } from './reading';
import './record.css';

const RESTS_MS = 260; // on a button; a mouse on its way to another passes it

export interface Told<T extends HTMLElement> {
  own: RefObject<T>;
  on: {
    onPointerOver: (e: ReactPointerEvent) => void;
    onPointerLeave: (e: ReactPointerEvent) => void;
    onClickCapture: (e: ReactMouseEvent) => void;
    onContextMenu: (e: ReactMouseEvent) => void;
  };
  label: ReactPortal | null;
}

/** `touched`: a finger may ask too. */
export function useTold<T extends HTMLElement>(touched = true): Told<T> {
  const own = useRef<T>(null), [told, tell] = useState<{ words: string; at: Element } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(), held = useRef(false);
  const ask = (target: EventTarget | null) => {
    const at = target instanceof Element && own.current?.contains(target) ? target.closest('[data-tells]') : null;
    return at && { at, words: at.getAttribute('data-tells')! };
  };
  const soon = (then: () => void, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(then, ms);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!touched) return;
    const touch = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      clearTimeout(timer.current);
      held.current = false;
      const now = ask(e.target);
      if (now?.at.matches('button')) {
        tell(null);
        return soon(() => {
          held.current = true;
          tell(now);
        }, PRESS_MS);
      }
      tell((was) => (now?.at === was?.at ? null : now));
    };
    const lets = (e: PointerEvent) => e.pointerType !== 'mouse' && clearTimeout(timer.current);
    const rolls = (e: PointerEvent) => { // the finger was there to move the page (who only holds it is sent one too, by `reading.ts`)
      if (!e.isTrusted) return;
      clearTimeout(timer.current);
      tell(null);
    };
    window.addEventListener('pointerdown', touch);
    window.addEventListener('pointerup', lets);
    window.addEventListener('pointercancel', rolls);
    return () => {
      window.removeEventListener('pointerdown', touch);
      window.removeEventListener('pointerup', lets);
      window.removeEventListener('pointercancel', rolls);
    };
  }, [touched]);
  return {
    own,
    on: {
      onPointerOver: (e) => {
        if (e.pointerType !== 'mouse') return;
        const now = ask(e.target);
        if (now?.at.matches('button')) soon(() => tell(now), RESTS_MS);
        else tell(now);
      },
      onPointerLeave: (e) => {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(timer.current);
        tell(null);
      },
      onClickCapture: (e) => {
        if (held.current) { // it was held to be read
          held.current = false;
          e.preventDefault();
          e.stopPropagation();
        } else {
          const now = ask(e.target);
          clearTimeout(timer.current);
          if (now?.at.matches('button')) tell(null);
          else if (now && e.detail) tell(now); // a mark that is pressed says what it is, also to a mouse that was there already
        }
      },
      onContextMenu: (e) => { if (held.current) e.preventDefault(); },
    },
    label: told && createPortal(<span key={told.words} ref={(el) => beside(el, told.at)} className="t-record-told">{told.words}</span>, told.at.closest('.t-table') ?? document.body),
  };
}

const GAP = 8, NARROW = 168; // px; and so wide it is at the least, where that finds it a free place
/** At its mark, inside the page (on a phone it was cut off after "Won on R", 2026-12-27), where it lies on nothing that is written there: under it, over it, or beside it, narrower if
 * need be. On the last page it lay on the sentence above and on the edge of "Again" (Clankers), and at a door on the name of the game ("Cat" was left of "Cats"; 2026-12-29). */
function beside(el: HTMLElement | null, at: Element): void {
  if (!el) return;
  const mark = at.getBoundingClientRect(), { clientWidth: wide, clientHeight: high } = document.documentElement;
  // Of what is written its letters count, whatever element holds them, and not its box: a heading's goes on across the page. Nor does it lie on a button or on another mark.
  const page = at.closest('.t-table') ?? document.body, seen = (e: Element) => e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false;
  const written: DOMRect[] = [...page.querySelectorAll('button, a, [data-tells]')].filter((e) => !e.contains(at) && !at.contains(e) && seen(e)).map((e) => e.getBoundingClientRect());
  const text = document.createTreeWalker(page, NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let n = text.nextNode(); n; n = text.nextNode()) {
    if (!n.nodeValue!.trim() || el.contains(n) || !seen(n.parentElement!) || n.parentElement!.closest('.t-record-words')) continue; // the last is only for who has it read aloud
    range.selectNodeContents(n);
    const size = parseFloat(getComputedStyle(n.parentElement!).fontSize); // a line's box is up to twice as high as its letters (Cats' name: 62 px for 32)
    for (const r of range.getClientRects?.() ?? []) written.push(new DOMRect(r.left, r.top + r.height / 2 - size * 0.38, r.width, size * 0.76));
  }
  const row = [...(at.closest('.t-record')?.querySelectorAll('.t-record-last, .t-record-now') ?? [])].map((e) => e.getBoundingClientRect()).filter((r) => r.width), from = Math.min(mark.left, ...row.map((r) => r.left)), to = Math.max(mark.right, ...row.map((r) => r.right)); // beside one mark stands the next: beside all of them there is room
  const lies = (x: number, y: number, w: number, h: number) => written.reduce((sum, r) => sum + Math.max(0, Math.min(x + w, r.right) - Math.max(x, r.left)) * Math.max(0, Math.min(y + h, r.bottom) - Math.max(y, r.top)), 0);
  let best: { x: number; y: number; most: string; covers: number } | null = null;
  for (const most of ['', `${NARROW}px`]) {
    el.style.maxWidth = most;
    const { width: w, height: h } = el.getBoundingClientRect(), along = Math.max(GAP, Math.min(wide - GAP - w, mark.left)), level = Math.max(GAP, Math.min(high - GAP - h, mark.top + (mark.height - h) / 2));
    for (const [x, y] of [[along, mark.bottom + GAP], [along, mark.top - GAP - h], [to + GAP, level], [from - GAP - w, level]]) {
      if (x < GAP || y < GAP || x + w > wide - GAP || y + h > high - GAP) continue;
      const covers = lies(x, y, w, h);
      if (!best || covers < best.covers) best = { x, y, most, covers };
    }
    if (best?.covers === 0) break;
  }
  const { x, y, most } = best ?? { x: GAP, y: GAP, most: '' };
  Object.assign(el.style, { maxWidth: most, left: `${x}px`, top: `${y}px` });
}
