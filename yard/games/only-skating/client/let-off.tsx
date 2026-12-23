// A debt let go: what the dark gods say to it goes over the whole sky, out of a can, in one pull from left to right. It
// stands long enough to be read twice while their collector walks off under it, and then the same words stand small where
// everything said stands, until she acts (fight.tsx `saidLines`). Any press that acts ends both.

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { OWNER_LINE } from "../mechanics/debt/observe.ts";
import { PACE } from "./pace.ts";
import type { Said } from "./shape.tsx";
import { PALETTE } from "./skin/inks.ts";
import { picture, word } from "./sprayed.tsx";

/** Their line to the letter, in their own paint, run down in three places. */
const SPRAYED = { w: 1640, h: 160 } as const;
const LET_OFF = picture(SPRAYED.w, SPRAYED.h, 1.4, 10, [[10, word(OWNER_LINE, 24, 20, 84, 0.19)], [3.5, "M184 110v30M741 106v38M1262 108v26"]], PALETTE.violet);

/** How long the can takes over it, how long it stands and how long it takes to go, ms at Normal. */
const SKY = { comes: 480, stands: 1600, goes: 220 } as const;
const ALL = SKY.comes + SKY.stands + SKY.goes;
const share = (ms: number): string => `${Math.round((1000 * ms) / ALL) / 10}%`;
/** So many ms at the pace of the page (pace.ts): none of it is seen where nothing moves. */
const paced = (ms: number): string => `calc(var(--short, 0ms) * ${ms / PACE.short})`;
const FRAMES = `@keyframes skate-let-off { 0% { clip-path: inset(-20% 104% -20% -4%); opacity: 1 } ${share(SKY.comes)} { clip-path: inset(-20% -4% -20% -4%) } ${share(SKY.comes + SKY.stands)} { clip-path: inset(-20% -4% -20% -4%); opacity: 1 } 100% { clip-path: inset(-20% -4% -20% -4%); opacity: 0 } }
@keyframes skate-said-then { from { opacity: 0 } }`;

const sprays = (said: Said | null | undefined): said is Said => said?.ev === "letGo";

/** The words over the sky of `stage`, `top` of its height down. */
export function LetOff(props: { readonly said: Said | null | undefined; readonly stage: Rect; readonly wide: number; readonly top: number }) {
  if (!sprays(props.said)) return null;
  const w = Math.round(props.wide * 0.86), h = Math.round((w * SPRAYED.h) / SPRAYED.w);
  return (
    <>
      <style>{FRAMES}</style>
      <img key={props.said.n} data-let-off="" src={LET_OFF} alt="" draggable={false} style={{ position: "absolute", left: Math.round((props.wide - w) / 2), top: Math.round(props.stage.y + props.stage.h * props.top), width: w, height: h, maxWidth: "none", transform: "rotate(-1.6deg)", pointerEvents: "none", zIndex: "var(--z-live)", animation: `skate-let-off ${paced(ALL)} linear both` }} />
    </>
  );
}

/** What is said small waits until the sky is clear of the same words. */
export const saidThen = (said: Said | null | undefined): CSSProperties => (sprays(said) ? { animation: `skate-said-then ${paced(SKY.goes)} linear ${paced(SKY.comes + SKY.stands)} both` } : {});
