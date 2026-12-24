// A card of a list on a phone (CardsBeside.tsx): a line as wide as its column and as tall as its words, for a face small
// enough to stand in rows there would say them too small to read. Its picture, its cost, its name, how many there are, and
// all it says. The card itself stands large beside the lines once a tap has asked for it.

import type { ReactNode } from "react";
import type { CardFace } from "../game.ts";
import { useStore } from "../app/context.tsx";
import { Art } from "./Art.tsx";
import { LISTED_WORDS } from "./CardList.tsx";
import { RulesText } from "./card/Card.tsx";
import { wordsOf } from "./card/faces.ts";
import { titleOf } from "./card/name.ts";
import { Glyph } from "./Glyph.tsx";
import { useTextPx } from "./text-px.ts";

/** The least a line is wide and tall, and its picture, px of the page's design. */
export const LINE = { least: 236, tall: 60, pic: 40 } as const;

/** `n`: how many there are of it. `says`: what the list says of it, under its words. */
export function CardLine(props: { readonly face: CardFace; readonly n?: number | undefined; readonly selected?: boolean | undefined; readonly says?: ReactNode }) {
  const { face, n = 1 } = props, slots = useStore().skin.card;
  // A line is as tall as its words, so they stand as large as the player has the page's.
  const px = useTextPx(), words = px(LISTED_WORDS);
  const cost = face.cost === null ? null : slots?.cost !== undefined ? slots.cost(face, { form: "phone", w: LINE.pic * 2 }) : <span className="card-cost display" style={{ width: 24, height: 24, fontSize: 15 }}>{face.cost}</span>;
  return (
    <span
      data-card-line={face.title}
      style={{ display: "flex", gap: 8, width: "100%", minHeight: LINE.tall, boxSizing: "border-box", padding: 6, textAlign: "left", background: "var(--card)", color: "var(--on-card)", border: "var(--stroke) solid var(--card-frame)", borderRadius: 10, ...(props.selected === true ? { outline: "var(--stroke) solid var(--focus)", outlineOffset: 1 } : {}) }}
    >
      <span aria-hidden="true" style={{ flex: "none", width: LINE.pic, height: LINE.pic, borderRadius: 6, overflow: "hidden", display: "grid", placeItems: "center" }}>
        {face.art !== null ? <Art artKey={face.art} w={LINE.pic} h={LINE.pic} /> : <Glyph name={face.glyph ?? "card"} size={30} />}
      </span>
      <span style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span className="display" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: words, lineHeight: 1.15 }}>
          {cost !== null && <span style={{ position: "relative", flex: "none", display: "inline-flex" }}>{cost}</span>}
          <span style={{ flex: "1 1 0", minWidth: 0, overflowWrap: "anywhere" }}>{titleOf(face)}</span>
          {n > 1 && <Many n={n} />}
        </span>
        <span className="card-text" data-words="rules" style={{ fontFamily: "var(--font-body)", fontSize: words, lineHeight: 1.2, whiteSpace: "pre-line" }}>
          <RulesText text={wordsOf(face)} size={words} tips={false} />
        </span>
        {props.says != null && <span style={{ fontSize: px(13), lineHeight: 1.2, opacity: 0.8 }}>{props.says}</span>}
      </span>
    </span>
  );
}

/** How many there are of a listed card. */
export const Many = (props: { readonly n: number }) => (
  <span data-many={props.n} aria-label={`${props.n} of them`} style={{ flex: "none", letterSpacing: 0 }}>
    ×{props.n}
  </span>
);
