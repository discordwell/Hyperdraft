// What moves by itself on a page that is a painted picture (the map, a Rest, what a fight pays): the lamp's light, her on her
// stop, and the city's small things as they come (life.ts). It lies on the picture and under everything on it.

import type { ReactNode } from "react";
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
.life-map-beam {
  left: 42%;
  top: -19%;
  width: 31%;
  height: 137%;
  transform-origin: 50% 100%;
  clip-path: polygon(43% 100%, 57% 100%, 95% 0%, 5% 0%);
  background: linear-gradient(to top, rgba(212, 235, 255, .15), rgba(190, 221, 255, .045) 43%, rgba(182, 213, 255, 0));
  mix-blend-mode: screen;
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
  left: 24%;
  top: 35%;
  width: 55%;
  height: 48%;
  transform: translateX(-116%) skewX(-8deg);
  background: repeating-linear-gradient(90deg, rgba(255, 218, 142, 0) 0 4.2%, rgba(255, 218, 142, .075) 4.2% 5.5%, rgba(255, 218, 142, 0) 5.5% 10.5%);
  mix-blend-mode: screen;
  opacity: 0;
  animation: life-cart-lantern 2.6s cubic-bezier(.33, 0, .67, 1) both;
}
.life-map-window {
  left: 72.2%;
  top: 13.7%;
  width: 7.6%;
  height: 21%;
  border-radius: 45% 45% 8% 8%;
  background: rgba(8, 10, 20, .68);
  box-shadow: 0 0 26px rgba(7, 9, 18, .7);
  opacity: 0;
  animation: life-map-window-dark 3.4s ease both;
}
.life-lamp-knock {
  width: 29%;
  height: 29%;
  transform: translate(-50%, -50%) rotate(0deg) scale(.86);
  transform-origin: 50% 18%;
  border-radius: 50%;
  background: radial-gradient(ellipse, rgba(255, 207, 119, .14), rgba(255, 164, 88, .04) 42%, rgba(255, 142, 84, 0) 73%);
  mix-blend-mode: screen;
  opacity: 0;
  animation: life-lamp-knock 3s ease-out both;
}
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
  0% { opacity: 0; transform: rotate(-23deg); }
  12% { opacity: .72; }
  49% { opacity: .86; transform: rotate(0deg); }
  86% { opacity: .48; }
  100% { opacity: 0; transform: rotate(23deg); }
}
@keyframes life-reward-cross {
  0% { opacity: 0; transform: translateX(-81%) skewX(-9deg); }
  14% { opacity: .54; }
  50% { opacity: .72; transform: translateX(0%) skewX(-9deg); }
  86% { opacity: .28; }
  100% { opacity: 0; transform: translateX(81%) skewX(-9deg); }
}
@keyframes life-cart-lantern {
  0% { opacity: 0; transform: translateX(-116%) skewX(-8deg); }
  16% { opacity: .52; }
  52% { opacity: .72; transform: translateX(0%) skewX(-8deg); }
  86% { opacity: .28; }
  100% { opacity: 0; transform: translateX(116%) skewX(-8deg); }
}
@keyframes life-map-window-dark {
  0%, 7% { opacity: 0; }
  14% { opacity: .72; }
  70% { opacity: .72; }
  86% { opacity: .31; }
  100% { opacity: 0; }
}
@keyframes life-lamp-knock {
  0% { opacity: 0; transform: translate(-50%, -50%) rotate(0deg) scale(.86); }
  12% { opacity: .64; transform: translate(-50%, -50%) rotate(-9deg) scale(1); }
  31% { opacity: .54; transform: translate(-50%, -50%) rotate(7deg) scale(1.01); }
  53% { opacity: .34; transform: translate(-50%, -50%) rotate(-4deg) scale(.96); }
  78% { opacity: .13; transform: translate(-50%, -50%) rotate(2deg) scale(.91); }
  100% { opacity: 0; transform: translate(-50%, -50%) rotate(0deg) scale(.87); }
}
@keyframes life-dust-fall {
  0% { opacity: 0; transform: translateY(-18%) scaleY(.25); }
  17% { opacity: .34; }
  58% { opacity: .19; transform: translateY(24%) scaleY(.72); }
  100% { opacity: 0; transform: translateY(92%) scaleY(1); }
}
.life-her { display: block; animation: life-her 3.6s ease-in-out infinite alternate; }
@keyframes life-her { 0% { transform: translateX(-9%) rotate(-2.5deg); } 100% { transform: translateX(9%) rotate(2.5deg); } }
@media (prefers-reduced-motion: reduce) { .life-layer { display: none; } .life-her { animation: none; } }
`;

/** Whether anything may move by itself, by the player's setting. */
const useMoves = (): boolean => levelOf(useSnap().shell.settings.motion) !== "off";

/** Over the picture, as large as it is. */
export function PageLife(props: { readonly on: Exclude<Seen, "fight"> }) {
  const { on } = props, moves = useMoves();
  const [n, setN] = useState<number | null>(null);
  useEffect(() => (moves ? onSmall(setN) : undefined), [moves]);
  if (!moves) return null;
  const small = n === null ? null : thingAt(n, on);
  return (
    <span aria-hidden="true" className="life-layer" data-life={small ?? "none"}>
      <style>{CSS}</style>
      {on === "rest" && <span className="life-rest-pool" style={LAMP} />}
      {small === "light" && <span key={n} className={LIGHT[on]} />}
      {small === "window" && <span key={n} className="life-map-window" />}
      {small === "lamp" && <span key={n} className="life-lamp-knock" style={LAMP} />}
      {small === "lamp" && <span key={`dust-${n}`} className="life-dust" />}
    </span>
  );
}
const LIGHT = { map: "life-map-beam", rest: "life-rest-cart", reward: "life-reward-shine" } as const;

/** She rolls to and fro where she waits. */
export function ToAndFro(props: { readonly children: ReactNode }) {
  return <span className={useMoves() ? "life-her" : undefined}>{props.children}</span>;
}
