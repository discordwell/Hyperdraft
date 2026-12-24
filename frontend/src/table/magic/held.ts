/**
 * A card of theirs that is held up to be read goes on towards where it will act (`kit/drift.ts`), and nobody stands under it on
 * its way: the rows make room, and close again as it goes to its place.
 */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { usePlay, type Play } from '../kit';
import type { Box } from '../kit/clear';
import { goesFar, hangsOn, wayOf, type Point } from '../kit/drift';
import { roomFor } from '../kit/Over';
import type { MagicBoard } from './shape';

const GAP = 14, EDGE = 24;
/** The rows are never pressed closer than this to make room. */
const LEAST = 0.7;

/** All that a card lies over while it goes from one place to another. */
export const swept = ({ left, top, width, height }: Box, from: Point, to: Point): Box => ({
  left: left + Math.min(from.x, to.x), top: top + Math.min(from.y, to.y), width: width + Math.abs(to.x - from.x), height: height + Math.abs(to.y - from.y) });

const moved = (transform: unknown): Point => { const m = new DOMMatrix(typeof transform === 'string' ? transform : 'none'); return { x: m.m41, y: m.m42 }; };
/** The same, of one that is held up just now: with its words, from the beginning of its way to the end. */
function sweeps(card: HTMLElement): Box | null {
  const goes = card.getAnimations().map((a) => ({ a, at: a.currentTime })), ways = goes.flatMap(({ a }) => { const effect = a.effect as KeyframeEffect | null; return effect?.composite === 'add' ? [effect.getKeyframes()] : []; });
  for (const { a } of goes) a.currentTime = 1e5; // as it will be, not as it comes
  const all = [card, ...card.children].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
  for (const { a, at } of goes) a.currentTime = at;
  if (!all.length) return null;
  const left = Math.min(...all.map((r) => r.left)), top = Math.min(...all.map((r) => r.top)), box = { left, top, width: Math.max(...all.map((r) => r.right)) - left, height: Math.max(...all.map((r) => r.bottom)) - top };
  const [from, to] = ways.length ? [moved(ways[0][0].transform), moved(ways[0][1].transform)] : [{ x: 0, y: 0 }, { x: 0, y: 0 }];
  return swept(box, { x: from.x - to.x, y: from.y - to.y }, { x: 0, y: 0 }); // it was measured at the end of its way
}

/** What is under way with a card held up, to go on with in the copy that takes its place. */
export interface Going { frames: Keyframe[]; timing: KeyframeAnimationOptions; at: number }
export const goingsOf = (el: Element): Going[] => (el.getAnimations?.() ?? []).flatMap((a) => {
  const effect = a.effect as KeyframeEffect | null;
  return effect ? [{ frames: effect.getKeyframes(), timing: { ...effect.getTiming(), composite: effect.composite } as KeyframeAnimationOptions, at: Number(a.currentTime ?? 0) }] : [];
});
export const takesOver = (el: Element | null, goings: Going[]) => { for (const { frames, timing, at } of goings) if (el && typeof el.animate === 'function') el.animate(frames, timing).currentTime = at; };

/** ms that it goes on for, longer than it ever hangs there. */
const HANGS = 1600;
/** Where a card held up is bound (`Announce` in kit/Over.tsx writes it there). */
export const boundFor = (card: HTMLElement): Point | null => {
  const [x, y] = (card.dataset.goal ?? '').split(' ').map(Number);
  return card.dataset.goal ? { x, y } : null;
};
/** What was read and hangs over the table until it happens goes on from there toward where it acts, over nobody who stands there. */
export function goesOn(card: HTMLElement, goal: Point, { board, el }: Pick<Play<MagicBoard>, 'board' | 'el'>): Animation {
  const own = card.getBoundingClientRect(), all = [own, ...[...card.children].map((e) => e.getBoundingClientRect()).filter((r) => r.width)], left = Math.min(...all.map((r) => r.left)), top = Math.min(...all.map((r) => r.top));
  const home = { left, top, width: Math.max(...all.map((r) => r.right)) - left, height: Math.max(...all.map((r) => r.bottom)) - top }, k = own.width / card.offsetWidth || 1;
  const about = [board.you, board.foe].flatMap((side) => [side.id, ...side.creatures, ...side.others]).flatMap((id) => el(`thing:${id}`)?.getBoundingClientRect() ?? []).filter((r) => r.width);
  const { to } = wayOf(home, goal, about, roomFor(card, home.height), goesFar(own.width, HANGS));
  // Onto its own transform: `translate` is the frame's while it brings it.
  return card.animate([{ transform: 'translate(0, 0)' }, { transform: `translate(${to.x / k}px, ${to.y / k}px)` }], { ...hangsOn(own.width, Math.hypot(to.x, to.y)), fill: 'forwards', composite: 'add' });
}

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
  const { table, board } = usePlay<MagicBoard>(), { coming, shows } = table, last = useRef<string | null>(null), [seen, see] = useState<{ key: string; over: Box } | null>(null);
  const up = coming && shows && (coming.by === 'foe' || table.page?.watch) ? shows.id : null;
  last.current = up ?? last.current;
  // Once it has been played it hangs there until it has happened, unless it is for you to answer: then it lies at the side.
  const key = up ?? (!table.yours && !table.lookingBack && board.stack.some((it) => it.id === last.current) ? last.current : null);
  useEffect(() => {
    const card = key === null ? null : document.querySelector<HTMLElement>(`.t-announce-card[data-card="${CSS.escape(key)}"]`);
    if (!card) return;
    const look = () => { const over = sweeps(card); if (over) see({ key: key!, over }); };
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
      const near = table.querySelector('.mx-near')?.getBoundingClientRect().top ?? innerHeight, spare = Math.max(0, Math.min(...yours.map((e) => near - at(e).top - at(e).height - 4), 60)); // yours give way a little too
      const down = Math.max(0, Math.min(free + spare, over.top + over.height + 4 - top));
      for (const el of theirs) put(el, 0, down);
      for (const el of yours) put(el, 0, Math.max(0, down - free));
      return opened();
    }
    for (const row of lanes.length ? [[...rows.flat(), ...lanes]] : rows) {
      const aside = makesRoom(row.map(at), over, innerWidth);
      row.forEach((el, i) => put(el, aside?.[i].x ?? 0, 0, aside?.[i].scale));
    }
    return opened();
  }, [own, board, over]);
}
