// The coins between his counter and a thing's mouth (mechanics/cage/foes/lizard.ts; 2026-12-24): they leave the counter as SCP-1779 opens its mouth, one
// after another, and as a door shuts on it they come back out, twice as many. The counter counts each time (`CageTold.purse`).
// Regression (played, 2026-12-24): what was coughed up and what the other two ate was settled in one number at the turn's end, 93 before and 93 after, so
// neither the theft nor the prize was ever seen.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { useMoves } from "./door.tsx";
import type { CageTold } from "./shape.tsx";
import { VALUE } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";
import type { Stand } from "./table.tsx";

/** How long one coin is on its way into a mouth and back out of one, how long after the one before it goes, and when whoever gives them back is in its cell and has its mouth open (skin/foe-acts.ts), in ms at Normal; and the most of them that are drawn. */
export const COINS = { in: 330, out: 420, next: 55, opens: 400, most: 8 } as const;
/** When the first coin given back is in his counter, in ms: it counts then (beats.tsx). */
export const COINS_HOME = COINS.opens + COINS.out - 60;

const CSS = `@keyframes beast-coin-x { from { transform: translateX(0); } to { transform: translateX(var(--to-x)); } }
@keyframes beast-coin-y { 0% { transform: translateY(0); animation-timing-function: cubic-bezier(.2,.7,.5,1); } 45% { transform: translateY(var(--top)); animation-timing-function: cubic-bezier(.5,0,.8,.4); } 100% { transform: translateY(var(--to-y)); } }
@keyframes beast-coin-turns { from { transform: scaleX(1); } 25% { transform: scaleX(.12); } 50% { transform: scaleX(1); } 75% { transform: scaleX(.12); } to { transform: scaleX(1); } }
@keyframes beast-coin-seen { 0%, 99% { opacity: 1; } 100% { opacity: 0; } }`;

/** One coin: round, gold and thick. */
const COIN: CSSProperties = { display: "block", width: 22, height: 22, margin: "-11px 0 0 -11px", boxSizing: "border-box", borderRadius: "50%", background: `radial-gradient(circle at 36% 30%, #fff3b0 0 14%, #ffd23a 30%, #e39b12 88%)`, border: `2px solid ${PALETTE.ink}`, boxShadow: "inset 0 0 0 2.5px #f7b91e, inset 0 0 0 3.5px #a86a08" };

/** Where a thing's mouth stands on the page, low at the front of it. */
export const mouthOf = (s: Stand | undefined): { readonly x: number; readonly y: number } | null => (s === undefined ? null : { x: s.feet.x - 0.75 * s.height, y: s.feet.y - 0.42 * s.height });

/** `mouth`: where the mouth of whoever eats or gives them stands on the page, or null for one that is off it. Nothing with motion off: the counter alone counts. */
export function CoinsFly(props: { readonly coins: NonNullable<CageTold["coins"]> | undefined; readonly mouth: { readonly x: number; readonly y: number } | null }) {
  const { coins, mouth } = props;
  const moves = useMoves();
  const pace = speedFactor[useSnap().shell.settings.speed];
  const here = useRef<HTMLSpanElement>(null);
  const [purse, setPurse] = useState<{ readonly x: number; readonly y: number } | null>(null);
  useLayoutEffect(() => {
    const own = here.current?.getBoundingClientRect(), at = document.querySelector(`[data-value-of="${VALUE.prize}"]`)?.getBoundingClientRect();
    if (own === undefined || own.width === 0 || at === undefined) return setPurse(null);
    const k = 100 / own.width;
    setPurse({ x: (at.x + at.width / 2 - own.x) * k, y: (at.y + at.height / 2 - own.y) * k });
  }, [coins?.nth]);
  if (coins === undefined || !moves || mouth === null) return null;
  const into = coins.n < 0, [from, to] = into ? [purse, mouth] : [mouth, purse];
  const ms = (into ? COINS.in : COINS.out) * pace;
  return (
    <>
      <style>{CSS}</style>
      <span ref={here} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: 100, height: 1, visibility: "hidden", pointerEvents: "none" }} />
      {from !== null && to !== null && Array.from({ length: Math.min(COINS.most, Math.abs(coins.n)) }, (_, i) => {
        const wait = ((into ? 0 : COINS.opens) + i * COINS.next) * pace, off = ((i * 37) % 23) - 11;
        const y = to.y - from.y, top = Math.min(0, y) - 70 - 5 * Math.abs(off);
        return (
          <span key={`${coins.nth}-${i}`} data-coin={into ? "in" : "out"} aria-hidden="true" style={{ position: "absolute", left: from.x, top: from.y, zIndex: "var(--z-live)", pointerEvents: "none", "--to-x": `${to.x - from.x}px`, "--to-y": `${y}px`, "--top": `${top}px`, animation: `beast-coin-x ${ms}ms linear ${wait}ms both, beast-coin-seen ${ms}ms linear ${wait}ms both` } as CSSProperties}>
            <span style={{ display: "block", animation: `beast-coin-y ${ms}ms linear ${wait}ms both` }}>
              <span style={{ ...COIN, animation: `beast-coin-turns ${ms * 0.7}ms linear ${wait}ms 2` }} />
            </span>
          </span>
        );
      })}
    </>
  );
}
