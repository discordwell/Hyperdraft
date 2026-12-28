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

/** On a card of the hand, over its upper edge, in the row its slips lie in (signs.tsx `slipsOnCard`); `aside`: one lies there already, so it is a tag before it, clear of the plates above. */
export function Marked(props: { readonly name: string; readonly goes: boolean; readonly aside: boolean }) {
  const { name, goes, aside } = props, words = says(name, goes), tip = useTip(words, { focusable: false }), fill = goes ? LOST : PICKED, color = goes ? INK : "#fff";
  const box: CSSProperties = aside
    ? { flex: "none", order: -1, height: 24, boxSizing: "border-box", padding: "0 7px", borderRadius: 7, border: `2px solid ${INK}`, background: fill, fontSize: 18 }
    : { position: "absolute", left: "50%", top: -12, width: 46, height: 35, marginLeft: -23, paddingBottom: 9, boxSizing: "border-box", zIndex: 1, fontSize: 20 };
  return (
    <span {...tip} data-marked={goes ? "goes" : "twice"} role="img" aria-label={`${name}: ${words.title}`} className="display" style={{ ...box, display: "inline-flex", alignItems: "center", justifyContent: "center", lineHeight: 1, color, ...comes("50% 100%") }}>
      <style>{COMES}</style>
      {!aside && (
        <svg viewBox="0 0 52 40" width="46" height="35" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
          <path d="M9 2H43A7 7 0 0 1 50 9V22A7 7 0 0 1 43 29H33L26 38L19 29H9A7 7 0 0 1 2 22V9A7 7 0 0 1 9 2Z" fill={fill} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      )}
      <span style={{ position: "relative", display: "inline-flex" }}>{goes ? <Glyph name="exhausted" size={aside ? 16 : 19} /> : "×2"}</span>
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
