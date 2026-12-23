// A card in a list: made better, sold, taken out, a pile, the deck (2026-12-23, as asked: every card of a list is read
// without pointing at it). A list draws each card with all it says or it scrolls; it never draws one smaller, and never
// part of what one says. On a desk that is the card itself at `LISTED`, on a phone a strip of its picture and its words.

import type { CSSProperties, ReactNode } from "react";
import type { CardView, Observation } from "../../../packages/core/src/index.ts";
import type { CardFace, Size } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Still } from "./card.tsx";
import { cardFrame, pinnedOf, voxel } from "./skin.tsx";
import type { Faced } from "./table.tsx";
import { faceOf } from "./table.tsx";

/** On the control that is a listed card: it says what the card does itself, so it has a label and no tooltip, which would lie over the rest of the list. */
export const LISTS = { "data-listed": "" } as const;

/** The least a card is drawn at in a desk's list: every card at every level says all it says here at the hand's size, under a picture (test/face-room.test.tsx). */
export const LISTED = { w: 160, h: 224 } as const satisfies Size;

/** The least a strip is tall, its picture's width, and its words' size, in px. */
export const STRIP = { least: 64, pic: 54, name: 15, words: 15.5 } as const;

/** What a card's face says as one line: its first thing, and the rest on from it as a sentence goes on. */
export function lineOf({ first = "", text }: Pick<CardFace, "first" | "text">): { readonly first: string; readonly rest: string } {
  const rest = text.replaceAll("\n", " ");
  const on = first === "" || rest === "" ? "" : /^[a-z]/.test(rest) ? " " : /^[A-Z]/.test(rest) ? ". " : ", ";
  return { first, rest: `${on}${rest}` };
}

/** A card as a strip, as wide as its place and as tall as its words: its picture in the frame of its metal, with the notches of its level, its name, how many just like it there are, and all it says. `children`: what the list says of it under that. */
export function Strip(props: { readonly card: CardView; readonly o: Observation; readonly alike?: number; readonly dim?: boolean; readonly children?: ReactNode }) {
  const { card: c } = props;
  const { face } = faceOf(c, c.uid as unknown as number, props.o);
  const { first, rest } = lineOf(face);
  const dim: CSSProperties = props.dim === true ? { opacity: 0.6 } : {};
  return (
    <span data-strip={c.card} style={{ display: "flex", width: "100%", height: "100%", minHeight: STRIP.least, boxSizing: "border-box", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke) solid var(--card-frame)", borderRadius: 8, overflow: "hidden", textAlign: "left", letterSpacing: "normal", ...cardFrame(c.tier) }}>
      <span style={{ position: "relative", flex: "none", width: STRIP.pic, display: "grid", placeItems: "center", overflow: "hidden", ...dim }}>
        <Still card={c.card} w={STRIP.pic} h={STRIP.least} sign={<Glyph name={face.glyph ?? "card"} size={36} />} />
        {/* The notches hang where a whole face has them, under its name; here from the picture's top. */}
        {face.pinned !== undefined && <span style={{ position: "absolute", left: 6, top: -36 }}>{voxel.card.pinned?.(face.pinned, 157)}</span>}
      </span>
      <span className="col" style={{ flex: "1 1 0", minWidth: 0, justifyContent: "center", gap: 1, padding: "4px 8px" }}>
        <span className="display" style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: STRIP.name, lineHeight: 1.1, ...dim }}>
          <span>{c.name}</span>
          {(props.alike ?? 1) > 1 && <span data-alike={String(props.alike)} aria-label={`${props.alike} in your deck`}>×{props.alike}</span>}
        </span>
        <span data-words="rules" style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: STRIP.words, lineHeight: 1.18, ...dim }}>
          <b className="display">{first}</b>
          {rest}
        </span>
        {props.children}
      </span>
    </span>
  );
}

/** A raised face that marks what it says anew, read against the card as it is. */
export const markedNew = (raised: Faced, is: Faced): Faced => ({ ...raised, face: { ...raised.face, was: { cost: null, text: is.face.text, ...(is.face.first === undefined ? {} : { first: is.face.first }) } } });
