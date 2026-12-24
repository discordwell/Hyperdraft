// What moves by itself on a page that is a painted picture (a Rest, what a fight pays): the lamp's light and the
// city's small things as they come (life.ts). It lies on the picture, under the dark a page lays over that and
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
@media (prefers-reduced-motion: reduce) { .life-layer { display: none; } }
`;

/** Whether anything may move by itself, by the player's setting. */
const useMoves = (): boolean => levelOf(useSnap().shell.settings.motion) !== "off";

/** Over the picture, as large as it is. `lamp`: a Rest's picture again, for the lamp in it to swing. */
export function PageLife(props: { readonly on: Exclude<Seen, "fight">; readonly lamp?: ReactNode }) {
  const { on, lamp } = props, moves = useMoves();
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
      {small === "light" && on === "reward" && <span key={n} className="life-reward-shine" />}
      {small === "lamp" && <span key={`dust-${n}`} className="life-dust" />}
    </span>
  );
}
