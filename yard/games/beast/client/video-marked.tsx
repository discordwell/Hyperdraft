// SUBSCRIBERS PICK (mechanics/cage/videos.ts `viewersMark`): what the viewers say of the card they marked, on a tag at its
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
  goes ? { title: "It's used up", line: `Your viewers picked ${name}. Play another card first and ${name} is used up for this fight.` } : { title: "It works twice", line: `Your viewers picked ${name}. Play it first this turn and it does all it says twice. Play another card first and ${name} is used up. Play none and nothing happens to it.` };

/** On a card of the hand, at its upper edge, first in the row its slips lie in (signs.tsx `slipsOnCard`): as low as they are, so the plates above cut nothing off one held up. */
export function Marked(props: { readonly name: string; readonly goes: boolean }) {
  const { name, goes } = props, words = says(name, goes), tip = useTip(words, { focusable: false });
  return (
    <span {...tip} data-marked={goes ? "goes" : "twice"} role="img" aria-label={`${name}: ${words.title}`} className="display" style={{ flex: "none", order: -1, height: 24, boxSizing: "border-box", padding: "0 9px", borderRadius: 7, border: `2px solid ${INK}`, background: goes ? LOST : PICKED, color: goes ? INK : "#fff", fontSize: 20, display: "inline-flex", alignItems: "center", justifyContent: "center", lineHeight: 1, ...comes("50% 100%") }}>
      <style>{COMES}</style>
      {goes ? <Glyph name="exhausted" size={17} /> : "×2"}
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
