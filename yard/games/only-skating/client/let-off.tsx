// A debt let go: what the dark gods say to it goes over the whole sky, out of a can, in one pull from left to right. It
// stands long enough to be read while their collector walks off under it, and then the same words stand small where
// everything said stands, until she acts (fight.tsx `saidLines`). Any press that acts ends both.

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Img } from "../../../packages/shell/src/ui/Img.tsx";
import { OWNER_LINE } from "../mechanics/debt/said.ts";
import { PACE } from "./pace.ts";
import type { Said } from "./shape.tsx";
import { PALETTE } from "./skin/inks.ts";
import { measured, picture, word } from "./sprayed.tsx";

/** What they say, in their own paint, run down in three places: the owner's line is as wide as the sky, and the others are in letters as large, or a little larger where they are short. */
const SPRAYED = { w: 1640, h: 160 } as const;
const HIGH = 84, GAP = 0.19, LARGER = 1.25;
const sprayed = new Map<string, { readonly src: string; readonly w: number }>();
function lineOn(text: string): { readonly src: string; readonly w: number } {
  let it = sprayed.get(text);
  if (it === undefined) {
    const { wide, stems } = measured(text, 24, HIGH, GAP), w = text === OWNER_LINE ? SPRAYED.w : wide + 48, at = (share: number): number => stems[Math.round(share * (stems.length - 1))] ?? 24;
    const runs = text === OWNER_LINE ? "M184 110v30M741 106v38M1262 108v26" : [...new Set([0.12, 0.5, 0.86].map(at))].map((x, i) => `M${x} ${108 - (i % 2) * 2}v${[30, 38, 26][i]}`).join("");
    sprayed.set(text, (it = { w, src: picture(w, SPRAYED.h, 1.4, 10, [[10, word(text, 24, 20, HIGH, GAP)], [3.5, runs]], PALETTE.violet) }));
  }
  return it;
}

/**
 * How long the can takes over it, how long it stands and how long it takes to go, ms at Normal. On a phone the sky is no
 * higher than they are, so it lies over her and all of them: there it is gone before the first of them strikes her.
 */
const SKY = { comes: 480, stands: { desk: 1600, phone: 560 }, goes: 220 } as const;
type On = keyof typeof SKY.stands;
/** So many ms at the pace of the page (pace.ts): none of it is seen where nothing moves. */
const paced = (ms: number): string => `calc(var(--short, 0ms) * ${ms / PACE.short})`;
const SHUT = "inset(-20% 104% -20% -4%)", OPEN = "inset(-20% -4% -20% -4%)";
/** Over the words of a run that is won it goes up to the sky's edge: they lay on it (a stranger's run, 2027-01-01: "good hit. go away." could only just be read). */
const FRAMES = `@keyframes skate-let-off { from { clip-path: ${SHUT} } to { clip-path: ${OPEN} } }
@keyframes skate-let-off-goes { to { opacity: 0 } }
@keyframes skate-said-then { from { opacity: 0 } }
:root:has([data-region="decided"]) [data-let-off] { top: 4px !important; scale: 0.74; transform-origin: 0 0 }
:root:has([data-region="decided"]) [data-debt-gone] { display: none !important }`;

const sprays = (said: Said | null | undefined): said is Said => said?.ev === "letGo" || said?.ev === "beaten";
/** From its start to when it begins to go. */
const until = (on: On): number => SKY.comes + SKY.stands[on];
/** How long the replay keeps the next debt's daemon out for it: he brings a line of his own, which takes its place. */
export const LET_OFF_MS = until("desk");

/** How large it is said in plain words, in shares of the page's width; and never smaller than this. */
const PLAIN = { f: 0.021, least: 17 } as const;
/** What it means: on the sky too, in the hand of the page. Regression (a stranger's first debt, 2027-01-01): "nobody told me in so many words that it was settled." */
function Plain(props: { readonly text: string; readonly wide: number; readonly top: number; readonly style: CSSProperties }) {
  const f = Math.max(PLAIN.least, Math.round(props.wide * PLAIN.f));
  return (
    <span data-debt-gone="" className="display" style={{ position: "absolute", left: 0, width: props.wide, top: props.top, display: "flex", justifyContent: "center", alignItems: "center", gap: Math.round(f * 0.4), whiteSpace: "nowrap", color: "var(--paper)", textShadow: "0 1px 3px var(--ink)", fontSize: f, lineHeight: 1, pointerEvents: "none", zIndex: "var(--z-live)", ...props.style }}>
      <span style={{ display: "inline-flex", color: PALETTE.violet }}>
        <Glyph name="debt" size={Math.round(f * 1.15)} />
      </span>
      {props.text}
    </span>
  );
}

/** The words over the sky of `stage`, `top` of its height down: what the god says to a debt he lets go, and in plain words that it is gone; of one who was beaten, that alone. */
export function LetOff(props: { readonly said: Said | null | undefined; readonly on: On; readonly stage: Rect; readonly wide: number; readonly top: number }) {
  const { said } = props;
  if (!sprays(said)) return null;
  const comes: CSSProperties = { animation: `skate-let-off ${paced(SKY.comes)} linear both, skate-let-off-goes ${paced(SKY.goes)} linear ${paced(until(props.on))} forwards` }, y = props.stage.y + props.stage.h * props.top;
  if (said.ev === "beaten")
    return (
      <>
        <style>{FRAMES}</style>
        {said.told !== undefined && <Plain key={said.n} text={said.told} wide={props.wide} top={Math.round(y + 20)} style={comes} />}
      </>
    );
  const line = lineOn(said.told ?? OWNER_LINE), k = (props.wide * 0.86) / SPRAYED.w, scale = Math.min((props.wide * 0.86) / line.w, k * LARGER), w = Math.round(line.w * scale), h = Math.round(SPRAYED.h * scale);
  return (
    <>
      <style>{FRAMES}</style>
      <Img key={said.n} data-let-off="" src={line.src} style={{ position: "absolute", left: Math.round((props.wide - w) / 2), top: Math.round(y), width: w, height: h, maxWidth: "none", transform: "rotate(-1.6deg)", pointerEvents: "none", zIndex: "var(--z-live)", ...comes }} />
      {said.who !== undefined && <Plain key={`plain:${said.n}`} text={`You owe ${said.who.replace(/^The /, "the ")} nothing any more.`} wide={props.wide} top={Math.round(y + h)} style={comes} />}
    </>
  );
}

/** What is said small waits until the sky is clear of the same words. */
export const saidThen = (said: Said | null | undefined, on: On): CSSProperties => (sprays(said) ? { animation: `skate-said-then ${paced(SKY.goes)} linear ${paced(until(on))} both` } : {});
