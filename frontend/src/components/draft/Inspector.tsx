/**
 * A card's full text, on right-click or a held touch (PLAN §3.2 rule 3): name, cost, current numbers,
 * rules text, each keyword's reminder text, and the flavor, which is in the DOM only while the panel
 * is open. Escape and a click outside close it. It never covers the primary buttons: `placePanel`
 * moves it off every element marked `data-primary-action`. Its root carries `data-inspector`, so the
 * word counter leaves it out.
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, TouchEvent as ReactTouchEvent } from 'react';
import { createPortal } from 'react-dom';
import type { GameModeId } from '../brand/modes';
import { glossaryHref } from './KeywordTip';

/** The fields of `InspectableCard` (hooks/useCardInspector.ts), so a board can fill it from what it has, plus keywords. */
export interface InspectorCard {
  id: string;
  name: string;
  /** Full rules text. */
  text?: string;
  cost?: string;
  /** The current numbers, not the printed ones ("3/5", "HP 60/130"). */
  stats?: string;
  subtitle?: string;
  artUrl?: string | null;
  engine?: string;
  flavor?: string;
  /** More current numbers, as label and value. */
  meta?: Array<{ label: string; value: string }>;
  keywords: { term: string; reminder: string }[];
}

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Where to put a panel of `size` opened at `at`: inside the viewport, at least `gap` from every box
 * in `avoid`, and not over the anchor point. The first choice is below and right of the anchor; then
 * it flips to the other corners; then it shifts beside a box or to a viewport edge, as near the
 * anchor as it can. When nothing is free it takes the place that covers the least of the boxes.
 *
 * The candidates are complete: if any free place exists, one has an x at the viewport's edge or
 * beside a box's edge, and a y the same way, so every such pair is tried.
 */
export function placePanel(at: Point, size: Size, viewport: Size, avoid: readonly Box[], gap = 8): Point {
  const fitX = (x: number) => Math.max(gap, Math.min(x, viewport.width - size.width - gap));
  const fitY = (y: number) => Math.max(gap, Math.min(y, viewport.height - size.height - gap));
  const xs = [at.x + gap, at.x - gap - size.width, -Infinity, Infinity];
  const ys = [at.y + gap, at.y - gap - size.height, -Infinity, Infinity];
  for (const b of avoid) {
    xs.push(b.left - gap - size.width, b.left + b.width + gap);
    ys.push(b.top - gap - size.height, b.top + b.height + gap);
  }
  const overlap = (p: Point) =>
    avoid.reduce((sum, b) => {
      const w = Math.min(p.x + size.width, b.left + b.width + gap) - Math.max(p.x, b.left - gap);
      const h = Math.min(p.y + size.height, b.top + b.height + gap) - Math.max(p.y, b.top - gap);
      return w > 0 && h > 0 ? sum + w * h : sum;
    }, 0);
  const covers = (p: Point) => at.x >= p.x && at.x <= p.x + size.width && at.y >= p.y && at.y <= p.y + size.height;
  const distance = (p: Point) =>
    Math.hypot(Math.max(p.x - at.x, 0, at.x - p.x - size.width), Math.max(p.y - at.y, 0, at.y - p.y - size.height));

  let best: Point = { x: fitX(xs[0]), y: fitY(ys[0]) };
  let bestScore = [Infinity, Infinity, Infinity, Infinity];
  for (let j = 0; j < ys.length; j++) {
    for (let i = 0; i < xs.length; i++) {
      const p = { x: fitX(xs[i]), y: fitY(ys[j]) };
      // The four corners at the anchor, in order of preference, when the viewport did not move them.
      const corner = i < 2 && j < 2 && p.x === xs[i] && p.y === ys[j] ? i + 2 * j : 4;
      const score = [overlap(p), covers(p) ? 1 : 0, corner, distance(p)];
      const first = score.findIndex((v, k) => v !== bestScore[k]);
      if (first >= 0 && score[first] < bestScore[first]) {
        best = p;
        bestScore = score;
      }
    }
  }
  return best;
}

export interface InspectorTarget {
  card: InspectorCard;
  /** The viewport point the panel opens from. */
  at: Point;
}

export const LONG_PRESS_MS = 500;
/** How far a held touch may drift and still count as not moving. */
const MOVE_TOLERANCE = 10;

export interface FaceHandlers {
  onContextMenu: (e: ReactMouseEvent) => void;
  onTouchStart: (e: ReactTouchEvent) => void;
  onTouchMove: (e: ReactTouchEvent) => void;
  onTouchEnd: (e: ReactTouchEvent) => void;
  onTouchCancel: () => void;
}

/** The open card, and the handlers a board spreads on each card face: `<div {...inspector.bind(card)}>`. */
export function useInspector(): {
  target: InspectorTarget | null;
  bind: (card: InspectorCard) => FaceHandlers;
  close: () => void;
} {
  const [target, setTarget] = useState<InspectorTarget | null>(null);
  const press = useRef<{ timer: ReturnType<typeof setTimeout>; start: Point; fired: boolean } | null>(null);

  const endPress = useCallback(() => {
    if (press.current) clearTimeout(press.current.timer);
    const ended = press.current;
    press.current = null;
    return ended;
  }, []);

  useEffect(() => () => void endPress(), [endPress]);

  const close = useCallback(() => setTarget(null), []);

  const bind = (card: InspectorCard): FaceHandlers => ({
    onContextMenu: (e) => {
      e.preventDefault();
      setTarget({ card, at: { x: e.clientX, y: e.clientY } });
    },
    onTouchStart: (e) => {
      endPress();
      if (e.touches.length !== 1) return;
      const start = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      const held = {
        start,
        fired: false,
        timer: setTimeout(() => {
          held.fired = true;
          setTarget({ card, at: start });
        }, LONG_PRESS_MS),
      };
      press.current = held;
    },
    onTouchMove: (e) => {
      const held = press.current;
      const touch = e.touches[0];
      if (!held || held.fired || !touch) return;
      if (Math.hypot(touch.clientX - held.start.x, touch.clientY - held.start.y) > MOVE_TOLERANCE) endPress();
    },
    onTouchEnd: (e) => {
      // A held touch that opened the panel must not also click the card.
      if (endPress()?.fired) e.preventDefault();
    },
    onTouchCancel: () => void endPress(),
  });

  return { target, bind, close };
}

export interface InspectorProps {
  target: InspectorTarget | null;
  onClose: () => void;
  /** When given, each keyword links to its entry in this game's wiki glossary. */
  game?: GameModeId;
}

const rectOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
};

export function Inspector({ target, onClose, game }: InspectorProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<Point | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useLayoutEffect(() => {
    if (!target || !panelRef.current) return;
    const { width, height } = rectOf(panelRef.current);
    const avoid = Array.from(document.querySelectorAll('[data-primary-action]')).map(rectOf);
    setAt(placePanel(target.at, { width, height }, { width: window.innerWidth, height: window.innerHeight }, avoid));
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    const onPointerDown = (e: Event) => {
      if (!panelRef.current?.contains(e.target as Node)) onCloseRef.current();
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [target]);

  if (!target) return null;
  const { card } = target;
  const place = at ?? target.at;

  return createPortal(
    <div
      ref={panelRef}
      data-inspector=""
      role="dialog"
      aria-label={card.name}
      style={{ position: 'fixed', left: place.x, top: place.y }}
      className="z-[65] max-h-[80vh] w-72 overflow-y-auto rounded-lg border border-gray-600 bg-gray-900 p-4 text-sm text-gray-100 shadow-2xl"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-base font-bold text-white">{card.name}</h2>
        {card.cost && <span className="font-mono text-xs text-gray-300">{card.cost}</span>}
      </div>
      {(card.subtitle || card.stats) && (
        <div className="mt-1 flex gap-3 text-xs text-gray-400">
          {card.subtitle && <span>{card.subtitle}</span>}
          {card.stats && <span className="font-semibold tabular-nums text-gray-200">{card.stats}</span>}
        </div>
      )}
      {card.meta && card.meta.length > 0 && (
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 text-xs">
          {card.meta.map((row) => (
            <div key={row.label} className="contents">
              <dt className="text-gray-400">{row.label}</dt>
              <dd className="tabular-nums text-gray-100">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {card.text && <p className="mt-3 whitespace-pre-wrap leading-snug">{card.text}</p>}
      {card.keywords.length > 0 && (
        <dl className="mt-3 space-y-1 text-xs">
          {card.keywords.map((k) => (
            <div key={k.term}>
              <dt className="inline font-semibold">
                {game ? (
                  <a href={glossaryHref(game, k.term)} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted">
                    {k.term}
                  </a>
                ) : (
                  k.term
                )}
              </dt>{' '}
              <dd className="inline text-gray-300">{k.reminder}</dd>
            </div>
          ))}
        </dl>
      )}
      {card.flavor && <p className="mt-3 text-xs italic text-gray-400">{card.flavor}</p>}
    </div>,
    document.body,
  );
}
