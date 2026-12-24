// The first seconds of a run: the lift, and the sign that has just been hung on it; then one stands far enough back to see the two with their piano and the house they
// have to go up; then up its front, to the map. The sentence of the game in one look, for whoever reads nothing (12-24). Any press ends it. Whoever has seen it
// sees only the house, for as long as a page takes to turn. Who hung the sign stands in ../under.md.

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Size } from "../../../packages/shell/src/game.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { whole } from "./art.tsx";
import { INK } from "./skin.tsx";
import { itself } from "./sound.ts";

/** The painting (../art/street.py), and where in it the lift is, the nail over its doors, the sign with its nail in it, and the two with the piano. */
const STREET = { w: 1774, h: 887, lift: [262, 700], nail: [307.5, 659], sign: { x: 262.5, y: 655, w: 84, h: 100 } } as const;
/** In ms: how long one looks at the lift, how long it takes to stand back, how long one looks up, and how long to go up. */
export const BEGINS = { lift: 1000, back: 1300, looks: 700, up: 700 } as const;
const LONG = BEGINS.lift + BEGINS.back + BEGINS.looks + BEGINS.up, SHORT = 260 + BEGINS.up;

const STYLE = `
@keyframes pid-swings { 0% { rotate: 15deg } 16% { rotate: -11deg } 34% { rotate: 8deg } 52% { rotate: -5.5deg } 70% { rotate: 3deg } 86% { rotate: -1.4deg } 100% { rotate: 0deg } }
@keyframes pid-stands-back { from { transform: var(--near) } to { transform: var(--far) } }
html[data-turn-from="title"][data-turn-to="run"]:has([data-region="begins"])::view-transition-old(root) { animation: pid-gives-way var(--turn-ms) both; }
html[data-turn-from="title"][data-turn-to="run"]:has([data-region="begins"]) [data-region="app"] { animation: none; }
@keyframes pid-gives-way { to { opacity: 0 } }
@keyframes pid-looks-up { from { translate: 0 0; opacity: 1 } 70% { opacity: 1 } to { translate: 0 46%; opacity: 0 } }
`;

/** Where the picture lies on the page: all of it seen, with its foot at the page's; and so near that the lift fills it. */
function looks({ w, h }: Size): { readonly near: string; readonly far: string } {
  const far = Math.max(w / STREET.w, h / STREET.h), near = Math.max(far * 1.6, (h * 0.8) / 235), [x, y] = STREET.lift;
  const at = (k: number, cx: number, cy: number): string => `translate(${Math.min(0, Math.max(w - STREET.w * k, w / 2 - cx * k)).toFixed(1)}px, ${Math.min(0, Math.max(h - STREET.h * k, h / 2 - cy * k)).toFixed(1)}px) scale(${k.toFixed(4)})`;
  return { near: at(near, x, y + 25), far: at(far, 830, STREET.h) };
}

/** `over`: it is seen, or was ended by a press. */
function Street({ size, long, pace, over }: { readonly size: Size; readonly long: boolean; readonly pace: number; readonly over: () => void }) {
  const { near, far } = looks(size), { sign, nail } = STREET, ms = (n: number): string => `${Math.round(n * pace)}ms`, all = long ? LONG : SHORT;
  const done = useRef(over);
  done.current = over;
  useEffect(() => {
    if (long) itself({ sound: "press", gain: 2 }, ...[180, 640, 1120].map((after, i) => ({ sound: "slips", after: after * pace, gain: -3 * i, rate: 1.25 - 0.08 * i })));
    const at = setTimeout(() => done.current(), all * pace);
    // The press that ends it does nothing else: under it are the doors of the first floor.
    const ends = (e: Event): void => (e.stopPropagation(), e.preventDefault(), done.current());
    addEventListener("keydown", ends, true);
    return () => (clearTimeout(at), removeEventListener("keydown", ends, true));
  }, [long, all, pace]);
  const moves: CSSProperties = long ? { transform: near, animation: `pid-stands-back ${ms(BEGINS.back)} cubic-bezier(.55, 0, .15, 1) ${ms(BEGINS.lift)} both` } : { transform: far };
  return (
    <div data-region="begins" aria-hidden="true" onPointerDown={(e) => (e.stopPropagation(), e.preventDefault())} onClick={(e) => (e.stopPropagation(), over())} style={{ position: "absolute", inset: 0, zIndex: 40, overflow: "hidden", background: INK.sky, animation: `pid-looks-up ${ms(BEGINS.up)} cubic-bezier(.5, 0, .8, .5) ${ms(all - BEGINS.up)} both` }}>
      <style>{STYLE}</style>
      <div style={{ position: "absolute", left: 0, top: 0, width: STREET.w, height: STREET.h, transformOrigin: "0 0", willChange: "transform", ["--near" as string]: near, ["--far" as string]: far, ...moves }}>
        <img src={whole("bg.house") ?? undefined} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: STREET.w, height: STREET.h, maxWidth: "none" }} />
        <div style={{ position: "absolute", left: sign.x, top: sign.y, width: sign.w, height: sign.h, transformOrigin: `${nail[0] - sign.x}px ${nail[1] - sign.y}px`, filter: "drop-shadow(-1px 2px 0 rgb(40 34 60 / .45))", ...(long ? { animation: `pid-swings ${ms(2600)} ease-in-out both` } : {}) }}>
          <img src={whole("street.sign") ?? undefined} alt="" draggable={false} style={{ width: "100%", height: "100%", display: "block" }} />
          <span className="display" style={{ position: "absolute", left: 6, top: 47, width: 70, rotate: "-9.4deg", textAlign: "center", fontSize: 13.5, lineHeight: "15px", fontWeight: 700, letterSpacing: ".02em", color: INK.lacquer }}>OUT OF<br />ORDER</span>
        </div>
      </div>
    </div>
  );
}

/** Over the map as a run begins, while nothing has been done in it. Not on a page under test hooks, whose first press is the map's. */
export function Begins({ size, fresh }: { readonly size: Size; readonly fresh: boolean }) {
  const store = useStore(), { settings } = useSnap().shell, pace = levelOf(settings.motion) === "off" ? 0 : speedFactor[settings.speed];
  const [shows, set] = useState(() => fresh && pace > 0 && !hooked() && (store.currentSession()?.revision ?? 1) === 0);
  const [long] = useState(() => store.past.last.length === 0);
  return shows ? <Street size={size} long={long} pace={pace} over={() => set(false)} /> : null;
}
const hooked = (): boolean => typeof location !== "undefined" && ((said) => said.has("hooks") && !said.has("begins"))(new URLSearchParams(location.search));
