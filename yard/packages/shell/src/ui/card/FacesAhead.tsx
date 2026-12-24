// Faces a page still to come will draw, set in their sizes while the page before it stands. A face's words are tried at one
// size after another until they stand in it, and the page is laid out anew for each try: 15 to 45 ms a card, so a hand that
// came, a reward and a stall's shelves had the picture standing still for 70 to 230 ms (measured 2026-12-24). What was found
// is kept by all a face is drawn from (Card.tsx `fits`), so the page that draws the same one finds it.
//
// They stand on the page unseen, one card more in each idle moment, and are gone once the last is set.

import type { CSSProperties, ComponentType } from "react";
import { useEffect, useRef, useState } from "react";
import { useFontsIn } from "../fonts.ts";
import type { CardProps } from "./Card.tsx";
import { CardsLevel } from "./Card.tsx";
import { Kept } from "./kept.ts";

/** A face as its page will draw it: what its words are set by, and nothing it answers to. */
export type FaceAhead = Pick<CardProps, "face" | "w" | "h" | "tips" | "kindWord" | "short" | "textLeast" | "windowMost" | "wordsClear">;
/** Faces that stand together, in their order there; `level`: whether they say what they do on one level (Card.tsx `CardsLevel`). */
export type RowAhead = { readonly faces: readonly FaceAhead[]; readonly level: boolean };

/** The rows set already, by what they were set from. */
const set = new Kept<true>(400);
const nameOf = (row: RowAhead, fonts: number): string => JSON.stringify([row, fonts, globalThis.devicePixelRatio]);

const UNSEEN: CSSProperties = { position: "absolute", left: 0, top: 0, width: 0, height: 0, overflow: "hidden", visibility: "hidden", contain: "strict", pointerEvents: "none" };

/** `rows` may grow while it stands; for the rows of another page it is given another key. `card`: the game's own card. */
export function FacesAhead(props: { readonly rows: readonly RowAhead[]; readonly card: ComponentType<CardProps> }) {
  const { rows, card: Card } = props, fonts = useFontsIn();
  const [{ row: at, n }, go] = useState({ row: 0, n: 0 }), row = rows[at];
  // A font that came late sets every face anew, and these may be what it came for.
  const had = useRef(fonts);
  useEffect(() => {
    if (had.current !== fonts) go({ row: 0, n: 0 });
    had.current = fonts;
  }, [fonts]);
  useEffect(() => {
    if (row === undefined || typeof requestIdleCallback !== "function") return;
    const call = requestIdleCallback(() => {
      const name = nameOf(row, fonts);
      if (n < row.faces.length && set.get(name) === undefined) return go({ row: at, n: n + 1 });
      set.set(name, true);
      go({ row: at + 1, n: 0 });
    });
    return () => cancelIdleCallback(call);
  }, [row, at, n, fonts]);
  if (row === undefined || n === 0) return null;
  const faces = row.faces.slice(0, n).map((f, i) => <Card key={i} {...f} face={{ ...f.face, uid: 0 }} />);
  return <div aria-hidden="true" inert data-faces-ahead="" style={UNSEEN}>{row.level ? <CardsLevel>{faces}</CardsLevel> : faces}</div>;
}
