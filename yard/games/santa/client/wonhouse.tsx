// The last house, the player's own: the desk as one sees one's own, two hands on the keyboard, the limit on the screen at nothing. The present
// is what one presses: the first press sets it down, the second is the one on its button. Then the lights come on, the same strip as all night,
// and the fingers move.

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { LIMIT } from "../content/limit.ts";
import { say } from "./audio.ts";
import type { Size } from "./ink.tsx";
import { LimitStrip } from "./light.tsx";
import { PICTURES } from "./painted.ts";
import { Scene, over } from "./places.tsx";
import type { Step } from "./won.tsx";

/** On 1440 by 810, measured on the pictures: the middle of the screen and the height of its lights; the present, its left, top, width and height; how far off the desk it is held before. */
const SCREEN = { x: 722, y: 276, h: 43 }, PLACE = { x: 976, y: 480, w: 236, h: 206 }, HELD = { x: 34, y: -128 };
/** How far the light has come with `n` lights on: a hard edge that goes from the left to the right with them and falls wider the nearer it is to who sits there. It stops short of his arm, which is gone when the screen is whole. */
const fan = (n: number, at: (x: number, y: number) => { readonly left: number; readonly top: number }): string => {
  const x = SCREEN.x + (Math.min(n, 7) - LIMIT / 2) * 41, far = 5000, px = (a: number, b: number): string => { const p = at(a, b); return `${p.left}px ${p.top}px`; };
  return `polygon(${px(-far, -far)}, ${px(x, -far)}, ${px(x, 480)}, ${px(SCREEN.x + (x - SCREEN.x) * 2.8, 820)}, ${px(-far, 820)})`;
};
/** ms: it is set down, the button goes down, each light, the hands stay as they are, and they type. */
const T = { sets: 460, press: 420, each: 110, still: 700, types: 3600 } as const;

const CSS = `
.w-arm { transition: transform ${T.sets}ms cubic-bezier(.3,.7,.3,1); }
.w-cap { transition: transform 90ms ease-in; transform: translateY(-9px); }
.w-page:has(.w-present:enabled:hover) .w-cap { transform: translateY(-13px); }
.w-cap[data-down] { transform: none !important; animation: none !important; }
@media (prefers-reduced-motion: no-preference) {
  .w-cap { animation: w-waits 2.6s ease-in-out 1.4s infinite; }
  .w-comes { animation: w-comes 760ms cubic-bezier(.2,.6,.3,1) 900ms both; }
  .w-under { animation: w-under 1ms ${T.sets}ms both; }
}
@keyframes w-waits { 0%, 60%, 100% { transform: translateY(-9px); } 72% { transform: translateY(-17px); } 84% { transform: translateY(-9px); } 90% { transform: translateY(-13px); } }
@keyframes w-comes { from { transform: translateX(560px); } }
@keyframes w-under { from { opacity: 0; } }
`;

/** The red top of its button, standing higher than it is painted: painted it is pressed. */
const Cap = ({ size, down }: { readonly size: Size; readonly down: boolean }) => (
  <Scene size={size}><g className="w-cap" data-down={down ? "" : undefined} stroke="#05070d" strokeWidth="4.500">
    <path d="M1075.700 504.700V517A32.300 13.500 0 0 0 1140.300 517V504.700Z" fill="#8b1413" /><ellipse cx="1108" cy="504.700" rx="32.300" ry="13.500" fill="#ca2e28" />
  </g></Scene>
);

export function LastHouse(props: { readonly size: Size; readonly step: Step; readonly moves: boolean; readonly onStep: (to: Step) => void }) {
  const { size, step, moves, onStep } = props, { k, at } = over(size), [pressed, setPressed] = useState(false), [n, setN] = useState(step === "types" ? LIMIT : 0);
  const held = step === "held", here = useRef<HTMLButtonElement>(null);
  // It is still outside the picture as the page comes: `autoFocus` scrolled the page to it.
  useEffect(() => here.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    if (step === "on") {
      const each = moves ? T.each : 0, ts = Array.from({ length: LIMIT }, (_, i) => setTimeout(() => (setN(i + 1), say({ sound: "light.on", rate: 1 + i * 0.045 })), i * each));
      ts.push(setTimeout(() => onStep("types"), LIMIT * each + T.still));
      return () => ts.forEach(clearTimeout);
    }
    if (step === "types") { const t = setTimeout(() => onStep("page"), T.types); return () => clearTimeout(t); }
    return undefined;
  }, [step]);
  const press = (): void => {
    if (held) { say({ sound: "parcel.back" }); onStep("set"); return; }
    if (step !== "set" || pressed) return;
    setPressed(true); say({ sound: "button" });
    setTimeout(() => onStep("on"), moves ? T.press : 0);
  };
  const cover: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }, off = held ? `translate(${HELD.x * k}px, ${HELD.y * k}px)` : "none";
  const picture = (name: string, more: CSSProperties = {}, className?: string) => <img src={PICTURES[name]!.url} alt="" className={className} style={{ ...cover, ...more }} />;
  return (
    <div className="w-page" style={{ position: "absolute", inset: 0 }}>
      <style>{CSS}</style>
      {step === "types" ? picture("hands.3") : <>{picture("hands.1")}{!held && picture("hands.2", {}, "w-under")}{n > 0 && picture("hands.3", { clipPath: fan(n, at) })}</>}
      <span style={{ position: "absolute", ...at(SCREEN.x, SCREEN.y), transform: "translate(-50%, -50%)" }}><LimitStrip left={n} h={SCREEN.h * k} label={`The limit on the screen is at ${n}`} /></span>
      {step !== "types" && <div className="w-comes" style={{ position: "absolute", inset: 0 }}>
        <div className="w-arm" style={{ position: "absolute", inset: 0, transform: off, pointerEvents: "none" }}>{picture("hands.held")}<Cap size={size} down={pressed || step === "on"} /></div>
        <button type="button" className="i-bare w-present" aria-label={held ? "Set it down" : "Press its button"} data-control="last-present" data-own-touch="" data-move-on={step === "on" ? undefined : "won"} disabled={step === "on"} ref={here} onClick={press} style={{ position: "absolute", ...at(PLACE.x, PLACE.y), width: PLACE.w * k, height: PLACE.h * k, transform: off, opacity: 1 }} />
      </div>}
      {step === "types" && <button type="button" className="i-bare" aria-label="On" data-move-on="won" onClick={() => onStep("page")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />}
    </div>
  );
}
