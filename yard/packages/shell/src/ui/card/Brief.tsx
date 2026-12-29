// A face with no room for its words: a hand laid narrower than its rules read at, or a phone's, a finger high. What is
// left is what tells one card from another: its picture, its cost on the picture's corner, its name whole under it, and
// its foot (the game's band: a creature's numbers, a source's colour). Its words are one point or one tap away, on the
// hand's peek. A name that fits at no step is left off, never cut (2026-12-22: a game's nine cards in hand were white strips,
// and a phone's were heads whose names lost their last letters).

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { CardFace } from "../../game.ts";
import { Art } from "../Art.tsx";
import { useFontsIn } from "../fonts.ts";
import { Glyph } from "../Glyph.tsx";
import { largerNames } from "./larger.ts";
import type { NameStep } from "./name.ts";
import { nameBox, plusesOf, syllables, titleOf } from "./name.ts";

/** Under this height a face is low (a phone's hand): its foot stands on the picture's corner, not in a row of its own. */
export const LOW = 90;
/** From this width a low face's cost and foot stand side by side at its top; narrower, the foot goes under. */
const ABREAST = 52;
const FOOT = 26;
/** Between a name and the frame at its two sides, where a face is not low, in px. */
const CLEAR = 2;

const step = (px: number, wrap = false, more: Partial<NameStep> = {}): NameStep => ({ px, wrap, ...more });
const TIGHT = { track: "-0.04em" } as const;
/** The name's sizes in the order tried: one line, two, then a long word broken at a syllable. None under 11 px, a phone's least. */
export const BRIEF_NAMES: Readonly<Record<"low" | "tall", readonly NameStep[]>> = {
  // A second line takes half a low face's picture, so one line is drawn close before it is broken.
  low: [step(12), step(11), step(11, false, TIGHT), step(11, true), step(11, true, TIGHT), step(11, true, { ...TIGHT, syllables: true })],
  tall: [step(14), step(13), step(12), step(13, true), step(12, true), step(11), step(11, true), step(11, true, TIGHT), step(11, true, { ...TIGHT, syllables: true })],
};

/** The words of a name, a long one with the breaks a line may take (name.ts `syllables`). */
const said = (title: string, s: NameStep): string => (s.syllables === true ? title.split(" ").map(syllables).join(" ") : title);

/** `grow`: how many times the normal size its name is tried at first (larger.ts). */
export function BriefFace(props: { readonly face: CardFace; readonly w: number; readonly h: number; readonly grow: number; readonly cost: ReactNode; readonly foot: ReactNode }) {
  const { face: f, w, h, grow, foot } = props;
  const low = h < LOW;
  const edge = low ? 3 : 4;
  const fonts = useFontsIn();
  const key = `${titleOf(f)}|${w}|${h}|${grow}|${fonts}`;
  const [fit, setFit] = useState({ key: "", step: 0 });
  const now = fit.key === key ? fit.step : 0;
  const name = useRef<HTMLSpanElement>(null);
  const tight = low && w < ABREAST;
  const s = largerNames(BRIEF_NAMES[low ? "low" : "tall"], grow)[now];
  // The name comes first, then the cost: on a narrow low face a name of two lines leaves the picture's corner too low for
  // the foot as well, and the foot waits for the tap that shows the card whole.
  const footed = foot !== null && !(tight && s?.wrap === true);
  useLayoutEffect(() => {
    const el = name.current;
    if (el === null) return;
    // Regression (a phone player, 2026-12-28): a name a pixel too long stood in the frame of its card, the last letter cut.
    const fits = el.scrollWidth <= el.clientWidth + (low ? 1 : 0) && el.scrollHeight <= el.clientHeight + 1;
    if (!fits) setFit({ key, step: now + 1 });
    else if (fit.key !== key) setFit({ key, step: now });
  }, [key, now]);
  const inner = w - 2 * edge;
  const line: CSSProperties = s === undefined ? {} : { ...nameBox(s), ...(low ? { paddingTop: 1, paddingBottom: 1, lineHeight: 1.05 } : { marginInline: CLEAR }), maxHeight: (s.wrap ? 2.3 : 1.2) * s.px + 0.3 * s.px, textAlign: "center", fontSize: s.px, fontWeight: 750, letterSpacing: s.track ?? 0, textTransform: "none" };
  return (
    <>
      <div style={{ position: "absolute", left: edge, right: edge, top: edge, bottom: low || foot === null ? edge : FOOT + edge, display: "flex", flexDirection: "column", overflow: "hidden", borderRadius: low ? 5 : 3 }}>
        {/* No taller than it is wide: a picture is twice as wide as high, and a tall window would show only its middle. */}
        <div className="card-window" style={{ position: "relative", flex: "1 1 0", minHeight: 0, ...(low ? {} : { maxHeight: Math.round(inner * 0.9) }), overflow: "hidden", ...(low ? { border: "none" } : { borderRadius: 3 }) }}>
          {f.art !== null ? <Art artKey={f.art} w={inner} h={Math.round(inner / 2)} style={{ position: "absolute", inset: 0 }} /> : f.glyph !== null && <Glyph name={f.glyph} size={Math.round(inner * 0.4)} />}
          {low && footed && <span style={{ position: "absolute", right: 0, ...(tight ? { bottom: 0 } : { top: 0 }), display: "inline-flex" }}>{foot}</span>}
        </div>
        {s !== undefined && (
          <span ref={name} className="display" data-card-name="true" data-fit-name={s.at} style={{ flex: "none", ...line }}>
            {said(f.title, s)}
            {plusesOf(f)}
          </span>
        )}
      </div>
      <span style={{ position: "absolute", left: edge - 1, top: edge - 1, display: "inline-flex", ...(low ? { zoom: 0.88 } : {}) }}>{props.cost}</span>
      {!low && foot !== null && (
        <div className="card-band" style={{ height: FOOT }}>
          {foot}
        </div>
      )}
    </>
  );
}
