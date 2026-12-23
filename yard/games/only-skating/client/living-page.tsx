// What moves by itself on a page that is a painted picture (the map, a Rest, what a fight pays): the lamp's light, her on her
// stop, and the city's small things as they come (life.ts). It lies on the picture, under the dark a page lays over that and
// under everything on it.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { Seen } from "./life.ts";
import { onSmall, thingAt } from "./life.ts";

/** Where the lamp hangs in a Rest's picture (skin/hide.ts), as shares of it. */
const LAMP = { left: "50%", top: "27%" } as const;

const CSS = `
.life-layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.life-layer > * {
  position: absolute;
  pointer-events: none;
}
.life-rest-pool {
  width: 42%;
  height: 35%;
  transform: translate(-50%, -50%);
  transform-origin: 50% 52%;
  border-radius: 50%;
  background: radial-gradient(ellipse, rgba(255, 207, 119, .16) 0%, rgba(255, 181, 100, .085) 34%, rgba(255, 142, 84, 0) 74%);
  mix-blend-mode: screen;
  filter: blur(9px);
  opacity: .88;
  animation: life-rest-breathe 3.8s ease-in-out infinite;
}
.life-sky {
  inset: 0;
  container-type: size;
}
.life-plate {
  left: 50%;
  top: 50%;
  width: max(100cqw, 177.78cqh);
  height: max(100cqh, 56.25cqw);
  transform: translate(-50%, -50%);
}
.life-sky span { position: absolute; }
.life-map-beam {
  left: calc(var(--x) - 8%);
  bottom: calc(100% - var(--y));
  width: 16%;
  height: 58%;
  transform-origin: 50% 100%;
  background: conic-gradient(from -9deg at 50% 100%, rgba(214, 236, 255, 0) 0deg, rgba(214, 236, 255, .7) 6deg, rgba(236, 246, 255, .9) 9deg, rgba(214, 236, 255, .7) 12deg, rgba(214, 236, 255, 0) 18deg, rgba(214, 236, 255, 0) 360deg);
  mask-image: linear-gradient(to top, #000, rgba(0, 0, 0, .55) 55%, transparent);
  opacity: 0;
  animation: life-map-search 2.6s cubic-bezier(.33, 0, .67, 1) both;
}
.life-reward-shine {
  left: -11%;
  top: 36%;
  width: 122%;
  height: 27%;
  transform: translateX(-81%) skewX(-9deg);
  background: linear-gradient(90deg, rgba(211, 232, 255, 0), rgba(207, 229, 255, .075) 42%, rgba(234, 244, 255, .14) 50%, rgba(207, 229, 255, .04) 58%, rgba(211, 232, 255, 0));
  mix-blend-mode: screen;
  opacity: 0;
  animation: life-reward-cross 2.6s cubic-bezier(.33, 0, .67, 1) both;
}
.life-rest-cart {
  left: 0;
  top: 17%;
  width: 34%;
  height: 72%;
  background: radial-gradient(closest-side, rgba(255, 214, 146, .3), rgba(255, 190, 116, .13) 48%, rgba(255, 170, 96, 0));
  mix-blend-mode: screen;
  opacity: 0;
  animation: life-cart-lantern 2.6s linear both;
}
.life-map-window {
  left: 56.6%;
  top: 21.4%;
  width: 7.9%;
  height: 6%;
  --wall: rgb(24, 28, 39);
  background: linear-gradient(90deg, var(--wall) 0 18%, transparent 18% 40%, var(--wall) 40% 60%, transparent 60% 81%, var(--wall) 81%);
  animation: life-map-window-dark 3.4s linear both;
}
.life-lamp {
  inset: 0;
  clip-path: inset(15.1% 0 0 0);
}
.life-lamp span {
  position: absolute;
  inset: 0;
  transform-origin: 50% 15.1%;
}
.life-lamp-hangs {
  mask-image: radial-gradient(ellipse 5.4% 20% at 50% 25%, #000 72%, transparent);
  animation: life-lamp-sways 3.8s ease-in-out infinite;
}
.life-lamp-knocked { animation: life-lamp-knocked 3s ease-in-out; }
.life-dust {
  left: 49.7%;
  top: 14%;
  width: .7%;
  height: 23%;
  transform: translateY(-18%) scaleY(.25);
  transform-origin: 50% 0;
  border-radius: 50%;
  background: linear-gradient(to bottom, rgba(190, 184, 164, 0), rgba(190, 184, 164, .12) 35%, rgba(190, 184, 164, 0));
  opacity: 0;
  animation: life-dust-fall 3s ease-out both;
}
@keyframes life-rest-breathe {
  0%, 100% { opacity: .65; transform: translate(-50%, -50%) rotate(-2deg) scale(.94); }
  50% { opacity: .92; transform: translate(-50%, -50%) rotate(2deg) scale(1.04); }
}
@keyframes life-map-search {
  0% { opacity: 0; transform: rotate(-34deg); }
  16%, 82% { opacity: 1; }
  100% { opacity: 0; transform: rotate(24deg); }
}
@keyframes life-reward-cross {
  0% { opacity: 0; transform: translateX(-81%) skewX(-9deg); }
  14% { opacity: .54; }
  50% { opacity: .72; transform: translateX(0%) skewX(-9deg); }
  86% { opacity: .28; }
  100% { opacity: 0; transform: translateX(81%) skewX(-9deg); }
}
@keyframes life-cart-lantern {
  0% { opacity: 0; transform: translateX(-50%); }
  25%, 75% { opacity: 1; }
  100% { opacity: 0; transform: translateX(245%); }
}
@keyframes life-map-window-dark {
  0% { clip-path: inset(0 100% 0 0); animation-timing-function: step-end; }
  2% { clip-path: inset(0 66% 0 0); animation-timing-function: step-end; }
  11% { clip-path: inset(0 33% 0 0); animation-timing-function: step-end; }
  20%, 84% { clip-path: inset(0); opacity: 1; }
  100% { clip-path: inset(0); opacity: 0; }
}
@keyframes life-lamp-sways {
  0%, 100% { transform: rotate(-1.4deg); }
  50% { transform: rotate(1.4deg); }
}
@keyframes life-lamp-knocked {
  0%, 100% { transform: rotate(0deg); }
  9% { transform: rotate(-5deg); }
  31% { transform: rotate(4.2deg); }
  54% { transform: rotate(-2.8deg); }
  77% { transform: rotate(1.5deg); }
}
@keyframes life-dust-fall {
  0% { opacity: 0; transform: translateY(-18%) scaleY(.25); }
  17% { opacity: .34; }
  58% { opacity: .19; transform: translateY(24%) scaleY(.72); }
  100% { opacity: 0; transform: translateY(92%) scaleY(1); }
}
.life-her { display: block; width: 100%; height: 100%; animation: life-her 3.6s ease-in-out infinite alternate; }
@keyframes life-her { 0% { transform: translateX(-9%) rotate(-2.5deg); } 100% { transform: translateX(9%) rotate(2.5deg); } }
@media (prefers-reduced-motion: reduce) { .life-layer { display: none; } .life-her { animation: none; } }
`;

/** Whether anything may move by itself, by the player's setting. */
const useMoves = (): boolean => levelOf(useSnap().shell.settings.motion) !== "off";

/** Where a searchlight stands under the open sky of an act's picture, as shares of it. */
const SKY: Readonly<Record<number, { readonly x: string; readonly y: string }>> = { 1: { x: "45%", y: "37%" }, 2: { x: "46%", y: "43%" }, 3: { x: "50%", y: "46%" } };

/** Over the picture, as large as it is. `sky`: the act whose picture it is, where that has one; `lamp`: a Rest's picture again, for the lamp in it to swing. */
export function PageLife(props: { readonly on: Exclude<Seen, "fight">; readonly sky?: number; readonly lamp?: ReactNode }) {
  const { on, lamp } = props, moves = useMoves(), sky = props.sky === undefined ? undefined : SKY[props.sky];
  const [n, setN] = useState<number | null>(null);
  useEffect(() => (moves ? onSmall(setN) : undefined), [moves]);
  if (!moves) return null;
  const small = n === null ? null : thingAt(n, on);
  return (
    <span aria-hidden="true" className="life-layer" data-life={small ?? "none"}>
      <style>{CSS}</style>
      {lamp !== undefined && (
        <span className="life-lamp">
          <span className={small === "lamp" ? "life-lamp-knocked" : undefined}>
            <span className="life-lamp-hangs">{lamp}</span>
          </span>
        </span>
      )}
      {on === "rest" && <span className="life-rest-pool" style={LAMP} />}
      {small === "light" && on === "rest" && <span key={n} className="life-rest-cart" />}
      {small === "light" && on !== "rest" && sky === undefined && <span key={n} className="life-reward-shine" />}
      {sky !== undefined && (
        <span className="life-sky">
          <span className="life-plate">
            {small === "light" && <span key={n} className="life-map-beam" style={{ "--x": sky.x, "--y": sky.y } as CSSProperties} />}
            {small === "window" && <span key={n} className="life-map-window" />}
          </span>
        </span>
      )}
      {small === "lamp" && <span key={`dust-${n}`} className="life-dust" />}
    </span>
  );
}

/** She rolls to and fro where she waits. */
export function ToAndFro(props: { readonly children: ReactNode }) {
  return <span className={useMoves() ? "life-her" : undefined}>{props.children}</span>;
}
