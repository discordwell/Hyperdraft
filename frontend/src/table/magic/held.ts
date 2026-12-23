/**
 * A card of theirs that is held up to be read. For as long as one reads it goes on, slowly, towards where it will act, and nobody
 * stands under it: the rows make room, and close again as it goes to its place.
 */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { usePlay } from '../kit';
import type { Box } from '../kit/clear';
import { standing } from '../kit/Over';
import { goesOn } from '../kit/shown';
import type { MagicBoard } from './shape';

const FAR = 42, FAR_SMALL = 16, GOES_MS = 1900; // px, and for how long; it has been read before that
const GAP = 14, EDGE = 24;
/** The rows are never pressed closer than this to make room. */
const LEAST = 0.7;

/** So many px from the middle of `card` straight towards a point. */
export function wayTo(card: Box, to: { x: number; y: number }, far: number): { x: number; y: number } {
  const x = to.x - card.left - card.width / 2, y = to.y - card.top - card.height / 2, all = Math.hypot(x, y);
  return all < 1 ? { x: 0, y: 0 } : { x: Math.round((x / all) * Math.min(far, all)), y: Math.round((y / all) * Math.min(far, all)) };
}

/** All it lies over from where it stands to where it goes. */
export const swept = ({ left, top, width, height }: Box, { x, y }: { x: number; y: number }): Box => ({ left: left + Math.min(0, x), top: top + Math.min(0, y), width: width + Math.abs(x), height: height + Math.abs(y) });

export interface Aside { x: number; scale: number }
/** How far each in a row goes to the side so that none stands under the card, in a window so wide; closer together when there is no more room. Null: nobody has to. */
export function makesRoom(row: readonly Box[], card: Box, wide: number): Aside[] | null {
  const under = row.filter((r) => r.left < card.left + card.width + GAP && r.left + r.width > card.left - GAP && r.top < card.top + card.height && r.top + r.height > card.top);
  if (!under.length) return null;
  const from = Math.min(...row.map((r) => r.left)), to = Math.max(...row.map((r) => r.left + r.width)), right = card.left + card.width / 2 < wide / 2;
  const [free0, free1] = right ? [card.left + card.width + GAP, Math.max(wide - EDGE, to)] : [Math.min(EDGE, from), card.left - GAP];
  const scale = Math.min(1, (free1 - free0) / (to - from)), begins = right ? Math.max(free0, from) : Math.min(free1 - (to - from) * scale, from), shift = Math.min(0, free1 - begins - (to - from) * scale);
  if (scale < LEAST) return null;
  return row.map((r) => ({ x: begins + shift + (r.left + r.width / 2 - from) * scale - r.left - r.width / 2, scale }));
}

/** What a card of theirs that is held up lies over until it goes to its place, in px of the window; null while there is none. */
export function useHeldUp(): Box | null {
  const { table, board, el } = usePlay<MagicBoard>(), { coming, shows } = table, last = useRef<string | null>(null), [seen, see] = useState<{ key: string; over: Box } | null>(null);
  const up = coming && shows && (coming.by === 'foe' || table.page?.watch) ? shows.id : null;
  last.current = up ?? last.current;
  // Once it has been played it hangs there until it has happened, unless it is for you to answer: then it lies at the side.
  const key = up ?? (!table.yours && !table.lookingBack && board.stack.some((it) => it.id === last.current) ? last.current : null);
  useEffect(() => {
    const card = key === null ? null : document.querySelector<HTMLElement>(`.t-announce-card[data-card="${CSS.escape(key)}"]`);
    if (!card) return;
    const stands = standing(card), small = innerWidth < 700, at = coming?.targets.filter((t) => t !== key).flatMap((t) => el(`thing:${t}`)?.getBoundingClientRect() ?? []).find((r) => r.width);
    // Whom it is aimed at; and without that, the rows of the table.
    const way = wayTo(stands, at ? { x: at.left + at.width / 2, y: at.top + at.height / 2 } : { x: innerWidth * (small ? 0.5 : 0.62), y: innerHeight * 0.3 }, small ? FAR_SMALL : FAR), goes = goesOn(card, way, GOES_MS);
    const look = () => see({ key: key!, over: swept(standing(card), goes ? way : { x: 0, y: 0 }) });
    look();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(look); // it grows once its picture is there
    watch.observe(card);
    return () => watch.disconnect();
    // One card, one way.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return key !== null && seen?.key === key ? seen.over : null;
}

/** The rows of a table that stand in the page as they are laid out step aside for it, and are back where they belong before anything is measured that goes there. */
export function useStepsAside(own: RefObject<HTMLElement>, board: unknown, over: Box | null): void {
  const was = useRef(board), stood = useRef(new Map<HTMLElement, Box>());
  useLayoutEffect(() => {
    const table = own.current, now = was.current !== board;
    was.current = board;
    if (!table) return;
    const close = () => {
      table.dataset.closes = ''; // whoever moves things from step to step takes them from where they were, and has to find them where they belong
      for (const el of stood.current.keys()) el.style.translate = el.style.scale = '';
      stood.current.clear();
      void table.offsetWidth;
    };
    const opens = () => { delete table.dataset.closes; };
    const opened = () => { const done = requestAnimationFrame(opens); return () => { cancelAnimationFrame(done); opens(); }; };
    if (!over) {
      if (!stood.current.size) return;
      if (now) close();
      else for (const el of stood.current.keys()) el.style.translate = el.style.scale = '';
      stood.current.clear();
      return opened();
    }
    if (now && stood.current.size) close();
    const at = (el: HTMLElement): Box => {
      if (!stood.current.has(el)) stood.current.set(el, el.getBoundingClientRect());
      return stood.current.get(el)!;
    };
    const rows = [...table.querySelectorAll<HTMLElement>('.mx-row')].map((r) => [...r.children] as HTMLElement[]), lanes = [...table.querySelectorAll<HTMLElement>('.mx-lanes > *')];
    const put = (el: HTMLElement, x: number, y: number, scale = 1) => Object.assign(el.style, { translate: x || y ? `${x.toFixed(1)}px ${y.toFixed(1)}px` : '', scale: scale === 1 ? '' : scale.toFixed(3) });
    if (innerWidth < 700) { // there it lies over them, and they step down from under it, as far as there is room before yours
      const [theirs, yours] = rows;
      if (lanes.length || !theirs?.length) return;
      const top = Math.min(...theirs.map((e) => at(e).top)), foot = Math.max(...theirs.map((e) => at(e).top + at(e).height)), free = Math.min(innerHeight, ...yours.map((e) => at(e).top)) - foot - 6;
      const down = Math.max(0, Math.min(free, over.top + over.height + 6 - top));
      for (const el of theirs) put(el, 0, down);
      return opened();
    }
    for (const row of lanes.length ? [[...rows.flat(), ...lanes]] : rows) {
      const aside = makesRoom(row.map(at), over, innerWidth);
      row.forEach((el, i) => put(el, aside?.[i].x ?? 0, 0, aside?.[i].scale));
    }
    return opened();
  }, [own, board, over]);
}
