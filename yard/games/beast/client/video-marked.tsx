// SUBSCRIBERS PICK (mechanics/cage/videos.ts `viewersMark`): what the viewers say of the card they marked, in a bubble at its
// upper edge: that it works twice, and while another card is held, that it is used up. The same on a phone's tab.

import type { CSSProperties } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { PALETTE } from "./skin.tsx";

const INK = PALETTE.ink, PICKED = "#ff3b45", LOST = PALETTE.sheet;
const COMES = "@keyframes beast-viewers-mark { from { transform: scale(0); } 70% { transform: scale(1.25); } }";
const comes = (from: string): CSSProperties => ({ animation: "beast-viewers-mark 320ms ease-out", transformOrigin: from });

/** What pointing at it says; `goes`: another card is held, and playing that one uses this one up. */
const says = (name: string, goes: boolean): { readonly title: string; readonly line: string } =>
  goes ? { title: "It's used up", line: `Your viewers picked ${name}. Play another card first and it's used up for this fight.` } : { title: "It works twice", line: `Your viewers picked ${name}. Play it first this turn and it does all it says twice. Play another card first and it's used up.` };

/** On a card of the hand, over its upper edge; `aside`: at its corner, as low as the slip that stands there already and without its point, clear of the plates above. */
export function Marked(props: { readonly name: string; readonly goes: boolean; readonly aside: boolean }) {
  const { name, goes, aside } = props, words = says(name, goes), tip = useTip(words, { focusable: false }), fill = goes ? LOST : PICKED;
  const h = aside ? 28 : 35;
  return (
    <span {...tip} data-marked={goes ? "goes" : "twice"} role="img" aria-label={`${name}: ${words.title}`} style={{ position: "absolute", left: aside ? 10 : "50%", top: aside ? -21 : -29, width: 46, height: h, marginLeft: -23, zIndex: 1, ...comes("50% 100%") }}>
      <style>{COMES}</style>
      <svg viewBox={`0 0 52 ${aside ? 31.5 : 40}`} width="46" height={h} aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
        <path d={`M9 2H43A7 7 0 0 1 50 9V22A7 7 0 0 1 43 29${aside ? "" : "H33L26 38L19 29"}H9A7 7 0 0 1 2 22V9A7 7 0 0 1 9 2Z`} fill={fill} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
      <span className="display" style={{ position: "absolute", left: 0, right: 0, top: 2, height: 24, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, lineHeight: 1, color: goes ? INK : "#fff" }}>{goes ? <Glyph name="exhausted" size={19} /> : "×2"}</span>
    </span>
  );
}

/** How wide the same is on a phone's tab, at its foot. */
export const MARKED_W = 27;
export function MarkedTab(props: { readonly name: string; readonly goes: boolean; readonly right: number }) {
  const { goes } = props;
  return (
    <span data-marked={goes ? "goes" : "twice"} role="img" aria-label={`${props.name}: ${says(props.name, goes).title}`} className="display" style={{ position: "absolute", right: props.right, bottom: 1, width: MARKED_W, height: 18, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 5, border: `1.5px solid ${INK}`, background: goes ? LOST : PICKED, color: goes ? INK : "#fff", fontSize: 14, lineHeight: 1, ...comes("50% 100%") }}>
      <style>{COMES}</style>
      {goes ? <Glyph name="exhausted" size={13} /> : "×2"}
    </span>
  );
}
