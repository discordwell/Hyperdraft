// The game's No (2026-12-23): what cannot go sets out, and the current carries it back to where it was, once and home. So
// does all she presses or lets go in vain: a card she cannot play, a control that is shut, a card a place would not have, a
// follower that has to stay (deck.tsx), a fish over a place that is not its (board/scene.ts). Nothing here shakes. The
// great fish at the cleaners' has a No of his own (shop.tsx). Why it is refused is said where it always was.

import { useEffect } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { watchTouch } from "../../../packages/shell/src/audio/touch.ts";
import type { Point, Touched } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { BACK_MS, drags } from "../../../packages/shell/src/ui/drag.ts";

/** Out and home again, in ms; and how far out, in px of the window. */
const MS = 260;
const OUT = 10;

const SVG = "http://www.w3.org/2000/svg";
/** The current from `a` to `b`, `wide` across: three threads of it, each a little after the one before. */
function current(a: Point, b: Point, wide: number, ms: number): void {
  const long = Math.hypot(b.x - a.x, b.y - a.y);
  if (long < 1) return;
  const [ux, uy] = [(b.x - a.x) / long, (b.y - a.y) / long];
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("data-fx", "carried");
  const [x, y, pad] = [Math.min(a.x, b.x), Math.min(a.y, b.y), wide / 2 + 20];
  const [w, h] = [Math.abs(b.x - a.x) + 2 * pad, Math.abs(b.y - a.y) + 2 * pad];
  svg.setAttribute("viewBox", `${x - pad} ${y - pad} ${w} ${h}`);
  svg.style.cssText = `position:fixed;left:${x - pad}px;top:${y - pad}px;width:${w}px;height:${h}px;pointer-events:none;z-index:900;overflow:visible`;
  // Beside its word, and not through it.
  const wave = Math.min(9, 3 + wide * 0.05);
  const thick = Math.min(4.4, 2.2 + wide * 0.014);
  const runs = [-0.5, 0.34, 0.56].flatMap((side, i) => {
    const at = (s: number, off: number): string => `${a.x + ux * s - uy * (wide * side + off)} ${a.y + uy * s + ux * (wide * side + off)}`;
    const d = `M${at(0, 0)}C${at(long * 0.3, wave)} ${at(long * 0.65, -wave)} ${at(long, 0)}`;
    return ([["var(--ink)", thick + 3.4, 0.35], ["#f1ffe9", thick, 0.9]] as const).map(([stroke, width, opacity]) => {
      const p = document.createElementNS(SVG, "path");
      p.setAttribute("d", d);
      p.setAttribute("pathLength", "1");
      p.style.cssText = `fill:none;stroke:${stroke};stroke-width:${width};stroke-linecap:round;opacity:${opacity};stroke-dasharray:.42 2;stroke-dashoffset:.43`;
      svg.append(p);
      return p.animate([{ strokeDashoffset: 0.43, opacity }, { offset: 0.6, opacity }, { strokeDashoffset: -1.01, opacity: 0 }], { duration: ms * 0.84, delay: ms * 0.08 * i, easing: "cubic-bezier(.3,.1,.5,1)", fill: "both" });
    });
  });
  document.body.append(svg);
  void Promise.allSettled(runs.map((r) => r.finished)).then(() => svg.remove());
}

/** It sets out `toward` where it would go (a way of length 1), and is carried back. */
export function carriedBack(el: Element | null, toward: Point): void {
  if (el === null || typeof el.animate !== "function") return;
  const r = el.getBoundingClientRect();
  const goes = (k: number): string => `${toward.x * OUT * k}px ${toward.y * OUT * k}px`;
  el.animate([{ translate: goes(0) }, { translate: goes(1), offset: 0.26, easing: "ease-in-out" }, { translate: goes(-0.35), offset: 0.7 }, { translate: goes(0) }], { duration: MS, easing: "ease-out", composite: "add" });
  const half = Math.abs(toward.x) * (r.width / 2) + Math.abs(toward.y) * (r.height / 2);
  const mid = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  const at = (k: number): Point => ({ x: mid.x + toward.x * k, y: mid.y + toward.y * k });
  current(at(half + 34), at(-half * 0.3), Math.abs(toward.x) * r.height + Math.abs(toward.y) * r.width, MS);
}

const UP: Point = { x: 0, y: -1 };
const RIGHT: Point = { x: 1, y: 0 };

/** The thing a touch was on, as it stands on the page. */
function thingOf(on: Touched): Element | null {
  const id = CSS.escape(on.id);
  return document.querySelector(on.kind === "card" ? `[data-card-uid="${id}"]${on.zone === undefined ? "" : `[data-card-zone="${CSS.escape(on.zone)}"]`}` : `[data-action-key="${id}"], [data-control="${id}"]`);
}

/** Answers whatever is refused on the page. What says No itself is marked `data-short` (shop.tsx). */
export function useCarriedBack(): void {
  const store = useStore();
  useEffect(() => {
    const shell = (): ReturnType<typeof store.getSnapshot>["shell"] => store.getSnapshot().shell;
    return watchTouch(document, drags, () => shell().busy, () => shell().revision, (what, on) => {
      if (what !== "refused" || levelOf(shell().settings.motion) === "off") return;
      const back = drags.getBack();
      if (back?.refused === true && String(back.uid) === on.id) {
        // It flies home by itself (ui/drag.ts): the current is what takes it there.
        const home = thingOf(on)?.getBoundingClientRect();
        const flies = document.querySelector("[data-drag-back]")?.getBoundingClientRect();
        if (home !== undefined && flies !== undefined) current({ x: flies.x + flies.width / 2, y: flies.y + flies.height / 2 }, { x: home.x + home.width / 2, y: home.y + home.height / 2 }, home.width * 0.7, BACK_MS + 60);
        return;
      }
      // A fish is carried back in the water itself (board/live.ts `carries`).
      if (on.id.startsWith("follower:")) return;
      const el = thingOf(on);
      if (el?.closest("[data-short]") === null) carriedBack(el, on.kind === "card" ? UP : RIGHT);
    });
  }, [store]);
}
