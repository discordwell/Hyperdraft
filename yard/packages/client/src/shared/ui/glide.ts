// Pieces of a screen that a new window size moves further than the size itself explains glide to their new places
// instead of jumping there (the owner, 2026-12-06, BRIEF 5.13: resizing "just kind of awkwardly pops in"). Most of
// the layout is continuous in the window's size (layout/screens.ts `between`), but a few things change in steps: the
// card reward and the Fence put their side column under the rest below 1280 wide (run/style.ts), Study's grid fits
// one card more or fewer per row, a line of text wraps one word sooner. Dragging a window's edge across such a step
// moved those pieces 100 px or more in one frame. Now, in the commit that lays out a new window size, every piece is
// measured against where the last commit put it, and one that moved more than the window's change explains is drawn
// from where it was and eased to where it is (a FLIP), 260 ms; nothing else animates. Off under reduced motion, at
// Instant and on a frozen page (the graphics loop's photographs).

import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import type { Viewport } from "../app/viewport.ts";
import { useViewport } from "../app/viewport.ts";

/** The pieces measured: every region, and the cells of the grids that rearrange under 1280 wide. */
const PIECES = "[data-region], .reward-grid > *, .fence-grid > *, .over-grid > *, .study-grid > *, .remove-grid > *";

export const GLIDE_MS = 260;

/** CSS pixels of the window a piece may move on its own, and how far per pixel the window changed, before it glides. */
const SLACK = 1;
const PER_PX = 1.2;

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

function boxOf(r: DOMRect): Box {
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}

/** Whether a piece that stood at `a` and stands at `b` moved further than a window change of `d` CSS pixels explains. */
export function unexplained(a: Box, b: Box, d: number): boolean {
  const allow = SLACK + PER_PX * d;
  return Math.abs(a.x + a.w / 2 - (b.x + b.w / 2)) > allow || Math.abs(a.y + a.h / 2 - (b.y + b.h / 2)) > allow;
}

/** Glides the pieces under `root` that a new window size moved by a step (see the header). `on`: motion is allowed. */
export function useGlide(root: RefObject<HTMLElement | null>, on: boolean): void {
  const v = useViewport();
  const last: Last = useRef(null);
  useLayoutEffect(() => {
    // After the commit's own follow-ups (a chip row or a line placed by measuring itself re-renders at once), still
    // before paint: each piece where this frame shows it.
    queueMicrotask(() => glide(root.current, v, on, last));
  });
}

type Last = { current: { readonly v: Viewport; readonly at: WeakMap<Element, Box> } | null };

/** Measures every piece where this frame shows it and glides each that the new size moved by a step. */
function glide(el: HTMLElement | null, v: Viewport, on: boolean, last: Last): void {
  if (el === null || !el.isConnected) return;
  const pieces = [...el.querySelectorAll(PIECES)];
  const at = new WeakMap<Element, Box>();
  for (const p of pieces) at.set(p, boxOf(p.getBoundingClientRect()));
  const was = last.current;
  last.current = { v, at };
  if (was === null || !on || document.documentElement.dataset["frozen"] !== undefined) return;
  if (was.v.w === v.w && was.v.h === v.h && was.v.dpr === v.dpr) return;
  const d = Math.abs(v.w - was.v.w) + Math.abs(v.h - was.v.h);
  // A piece already moving (its own glide, a pin dropping in) or inside one is left to it.
  const moving = document.getAnimations().flatMap((a) => (a.playState === "running" && a.effect instanceof KeyframeEffect && a.effect.target instanceof Element ? [a.effect.target] : []));
  const gliding: Element[] = [];
  for (const p of pieces) {
    if (!(p instanceof HTMLElement) || moving.some((m) => m.contains(p)) || gliding.some((g) => g.contains(p))) continue;
    const a = was.at.get(p);
    const b = at.get(p)!;
    if (a === undefined || b.w === 0 || b.h === 0 || a.w === 0 || a.h === 0 || !unexplained(a, b, d)) continue;
    // One with a transform of its own (a fanned card, a lifted lead) keeps it: a glide would override it.
    if (getComputedStyle(p).transform !== "none") continue;
    // The element's own scale on the screen (the design box's, and any scaled parent's), to move it in its own pixels.
    const k = p.offsetWidth === 0 ? 1 : b.w / p.offsetWidth;
    const sx = Math.min(2, Math.max(0.5, a.w / b.w));
    const sy = Math.min(2, Math.max(0.5, a.h / b.h));
    p.animate(
      [
        { transform: `translate(${(a.x - b.x) / k}px, ${(a.y - b.y) / k}px) scale(${sx}, ${sy})`, transformOrigin: "0 0" },
        { transform: "none", transformOrigin: "0 0" },
      ],
      { duration: GLIDE_MS, easing: "cubic-bezier(.2, .8, .2, 1)" },
    );
    gliding.push(p);
  }
}
