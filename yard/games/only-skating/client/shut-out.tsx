// What whoever steps in next shuts out of her next turn, told of before the landing that lets him in: on those of her cards
// that he will hit, wherever they lie then. A landing throws the hand away, so most of them lie in the pile she draws from
// (mechanics/line/shuts.ts): it wears how many. A card is told of so in what it wears once it is shut out, with loose
// edges and with the clock of her next turn before it; a landing pointed at that lets him in puts it on in full.
// Regression (somebody's first won run, 2026-12-24): the sign beside NEXT was read over, and the turn after two spins in her hand
// were dark: "that came out of nowhere".

import type { CSSProperties } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { LineView, Shuts, SpotArrival } from "../mechanics/types.ts";
import { KIND_NAME, type Stamp, notYet } from "./line.tsx";
import type { End, GlyphName } from "./shape.tsx";
import { u } from "./unit.ts";

/** What one who steps in does, by the sign his own kind wears for it (foe-signs.ts `MECH_GLYPH`). A rope with no kind yet is on none of the four. */
const DEED_GLYPH: Readonly<Record<SpotArrival["does"], GlyphName>> = { lift: "shorthanded", rope: "no-trick", collect: "collect", frame: "framed", fee: "fee", hush: "hush", heckle: "heckled", grab: "grabbed" };
/** The sign of what he does. */
export const deedGlyph = (d: Pick<SpotArrival, "does" | "kind">): GlyphName => (d.kind === undefined ? DEED_GLYPH[d.does] : `no-${d.kind}`);

/** `sure`: a landing is pointed at that lets him in. */
export type ShutsOut = { readonly glyph: GlyphName; readonly at: Shuts; readonly does: SpotArrival; readonly sure: boolean };
export const shutsNext = (line: Pick<LineView, "nextDoes" | "nextShuts"> | undefined, pointed: Pick<End, "arrives"> | undefined): ShutsOut | null =>
  line?.nextDoes == null || line.nextShuts === null ? null : { glyph: deedGlyph(line.nextDoes), at: line.nextShuts, does: line.nextDoes, sure: pointed?.arrives !== undefined };

const spinsOff = (d: SpotArrival): string => `who steps in ropes ${d.kind === undefined ? "them" : KIND_NAME[d.kind].many} off`;
/** On a card of her hand that stays in it and that he will hit; null on any other. */
export const stampNext = (s: ShutsOut | null, uid: number): Stamp | null => (s?.at.hand.includes(uid) === true ? said(s) : null);
/** On a card of her hand that the Receiver takes for the landing pointed at: it lies in that line too. It goes before whatever else the card is stamped with, for she counts on that card. */
export const stampKept = (pointed: Pick<End, "fromHand"> | undefined, uid: number): Stamp | null => (pointed?.fromHand?.includes(uid) === true ? { glyph: "seized", says: null, line: "It's in this line too: land it, and the Receiver takes this card out of your hand until your next turn ends.", next: "will" } : null);
/** On a card of one of the piles, as they are looked through. */
export const listedShut = (s: ShutsOut | null, of: "draw" | "played", uid: number): Stamp | null => (s?.at[of].includes(uid) === true ? said(s) : null);
function said(s: ShutsOut): Stamp {
  const line = s.does.does === "rope" ? `Clear the room and you can't play it next turn: ${spinsOff(s.does)}.` : "Clear the room and your first trick next turn scores nothing: who steps in has seen it coming.";
  return { glyph: s.glyph, says: null, line, next: s.sure ? "will" : "may", ...(s.sure && s.does.does === "rope" ? { barred: true } : {}) };
}

/** How many of a pile's cards he shuts out, and what that is under the pointer; null for none. */
export function pileShuts(s: ShutsOut | null, of: "draw" | "discard"): PileShuts | null {
  const n = s?.at[of === "draw" ? "draw" : "played"].length ?? 0;
  if (s === null || n === 0) return null;
  return { glyph: s.glyph, n, sure: s.sure, says: `Clear the room and you can't play ${n === 1 ? "one" : String(n)} of them next turn: ${of === "draw" ? "" : "they are shuffled back in, and "}${spinsOff(s.does)}.` };
}
export type PileShuts = { readonly glyph: GlyphName; readonly n: number; readonly sure: boolean; readonly says: string };

/** On a pile, over its upper edge, or at its lower one (`low`), where LAND lies over that one: her next turn's clock, the sign, and how many. */
export function PileTag(props: { readonly of: PileShuts; readonly f: number; readonly low?: boolean }) {
  const { of, f } = props, size: CSSProperties = { width: u(f), height: u(f) };
  return (
    <span data-shuts={of.n} {...(of.sure ? { "data-sure": "" } : {})} aria-hidden="true" className="display" style={{ position: "absolute", left: "50%", top: props.low === true ? "100%" : 0, transform: `translate(-50%, ${props.low === true ? -14 : -62}%) rotate(-4deg)${of.sure ? " scale(1.18)" : ""}`, display: "inline-flex", alignItems: "center", gap: u(f * 0.12), padding: `${u(1)} ${u(f * 0.24)}`, fontSize: u(f), lineHeight: 1, whiteSpace: "nowrap", zIndex: 1, ...notYet(of.sure ? "will" : "may") }}>
      <Glyph name="turns" style={{ ...size, opacity: 0.8 }} />
      <Glyph name={of.glyph} style={size} />
      {of.n}
    </span>
  );
}
