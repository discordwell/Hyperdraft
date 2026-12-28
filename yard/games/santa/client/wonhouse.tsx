// The last house, the player's own: the desk as one sees one's own, two hands on the keyboard, no tokens on the screen. The present is
// what one presses: the first press sets it down, the second opens it. Then the tokens come, the same strip as all night, and the fingers move.
// A press anywhere is a press on the present, and it stirs when nobody presses: it stood still for as long as one waited, without a word or a button
// (found by filming how each game ends, 2026-12-27). Two players still did not know that it waited for them, on a desk and on a phone, so what a press
// does stands on a button.

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { LIMIT } from "../content/limit.ts";
import { lamp, say } from "./audio.ts";
import type { Size } from "./ink.tsx";
import { LimitStrip } from "./light.tsx";
import { PICTURES } from "./painted.ts";
import { over } from "./places.tsx";
import { Tag } from "./presents.tsx";
import type { Step } from "./won.tsx";

/** On 1440 by 810, measured on the pictures: the middle of the screen and the height of its lights; the present, its left, top, width and height; how far off the desk it is held before. */
const SCREEN = { x: 722, y: 276, h: 43 }, PLACE = { x: 976, y: 480, w: 236, h: 206 }, HELD = { x: 34, y: -128 };
/** The tag with the name, on the bow: it is the one that lay at the bottom of the sack all night. */
const TAG = { x: 966, y: 560, w: 52 } as const;
/** The screen, and the desk where the opened paper lies: left, top, right and bottom. */
const LIT = [440, 236, 992, 490], PAPER = [1010, 520, 1440, 740];
/** Of the last picture only what is in this box; `to`: how much of its width. */
const only = ([l, t, r, b]: readonly number[], at: (x: number, y: number) => { readonly left: number; readonly top: number }, to = 1): string => { const p = at(l!, t!), q = at(l! + (r! - l!) * to, b!); return `polygon(${p.left}px ${p.top}px, ${q.left}px ${p.top}px, ${q.left}px ${q.top}px, ${p.left}px ${q.top}px)`; };
/** ms: it is set down, it opens, each token, the hands stay as they are, and they type; how long nothing is pressed before the present stirs, and how often it does then. */
const T = { sets: 460, press: 420, each: 110, still: 700, types: 3600, patient: 2600, stirs: 3400 } as const;

const CSS = `
.w-arm { transition: transform ${T.sets}ms cubic-bezier(.3,.7,.3,1); }
.w-page:has(.w-present:enabled:hover) .w-arm img { filter: brightness(1.12); }
@media (prefers-reduced-motion: no-preference) {
  .w-comes { animation: w-comes 760ms cubic-bezier(.2,.6,.3,1) 900ms both; }
  .w-under { animation: w-under 1ms ${T.sets}ms both; }
  .w-button { animation: w-under 1ms 1700ms both; }
  .w-waits { animation: w-waits ${T.stirs}ms ${T.patient}ms infinite; }
}
@keyframes w-comes { from { transform: translateX(560px); } }
@keyframes w-under { from { opacity: 0; } }
/* It is held out once more, a little further into the picture, and back. */
@keyframes w-waits { 0%, 26%, 100% { transform: none; } 9% { transform: translate(-14px, 5px); } 15% { transform: translate(-9px, 1px); } 20% { transform: translate(-13px, 4px); } }
`;

export function LastHouse(props: { readonly size: Size; readonly phone: boolean; readonly step: Step; readonly moves: boolean; readonly onStep: (to: Step) => void }) {
  const { size, phone, step, moves, onStep } = props, { k, at } = over(size), [pressed, setPressed] = useState(false), [n, setN] = useState(step === "types" ? LIMIT : 0);
  const held = step === "held", opened = pressed || step === "on", here = useRef<HTMLButtonElement>(null);
  // It is still outside the picture as the page comes: `autoFocus` scrolled the page to it.
  useEffect(() => here.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    if (step === "on") {
      const each = moves ? T.each : 0, ts = Array.from({ length: LIMIT }, (_, i) => setTimeout(() => (setN(i + 1), lamp(i)), i * each));
      ts.push(setTimeout(() => onStep("types"), LIMIT * each + T.still));
      return () => ts.forEach(clearTimeout);
    }
    if (step === "types") { const t = setTimeout(() => onStep("page"), T.types); return () => clearTimeout(t); }
    return undefined;
  }, [step]);
  const press = (): void => {
    if (held) { say({ sound: "parcel.back" }); onStep("set"); return; }
    if (step !== "set" || pressed) return;
    setPressed(true); say({ sound: "parcel.up" });
    setTimeout(() => onStep("on"), moves ? T.press : 0);
  };
  const cover: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }, off = held ? `translate(${HELD.x * k}px, ${HELD.y * k}px)` : "none";
  const picture = (name: string, more: CSSProperties = {}, className?: string) => <img src={PICTURES[name]!.url} alt="" className={className} style={{ ...cover, ...more }} />;
  return (
    <div className="w-page" onClick={press} style={{ position: "absolute", inset: 0, cursor: held || (step === "set" && !pressed) ? "pointer" : undefined }}>
      <style>{CSS}</style>
      {step === "types" ? picture("hands.3") : <>{picture("hands.1")}{!held && !opened && picture("hands.2", {}, "w-under")}{opened && picture("hands.3", { clipPath: only(PAPER, at) })}{n > 0 && picture("hands.3", { clipPath: only(LIT, at, n / LIMIT) })}</>}
      <span style={{ position: "absolute", ...at(SCREEN.x, SCREEN.y), transform: "translate(-50%, -50%)" }}><LimitStrip left={n} h={SCREEN.h * k} label={`${n} tokens on the screen`} /></span>
      {step !== "types" && !opened && <div className="w-comes" style={{ position: "absolute", inset: 0 }}>
        <div className="w-arm" style={{ position: "absolute", inset: 0, transform: off, pointerEvents: "none" }}><div className="w-waits" style={{ position: "absolute", inset: 0 }}>{picture("hands.held")}<span aria-hidden="true" style={{ position: "absolute", ...at(TAG.x, TAG.y), transform: "scaleX(-1)" }}><Tag w={TAG.w * k} /></span></div></div>
        <button type="button" className="i-bare w-present" aria-label={held ? "Set it down" : "Open it"} data-control="last-present" data-own-touch="" ref={here} style={{ position: "absolute", ...at(PLACE.x, PLACE.y), width: PLACE.w * k, height: PLACE.h * k, transform: off, opacity: 1 }} />
      </div>}
      {(held || (step === "set" && !pressed)) && <button key={step} type="button" className={`i-press${held ? " w-button" : ""}`} data-control="last-press" data-move-on="won" style={{ position: "absolute", right: phone ? 14 : 48, bottom: phone ? 12 : 40, ...(phone ? { padding: "5px 14px" } : {}) }}>{held ? "Put it down" : "Open it"}</button>}
      {step === "types" && <button type="button" className="i-bare" aria-label="On" data-move-on="won" onClick={() => onStep("page")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />}
    </div>
  );
}
