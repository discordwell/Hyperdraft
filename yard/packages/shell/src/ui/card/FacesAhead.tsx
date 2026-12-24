// Faces a page still to come will draw, set in their sizes while the page before it stands. A face's words are tried at one
// size after another until they stand in it, and the page is laid out anew for each try: 15 to 45 ms a card, so a hand that
// came, a reward and a stall's shelves had the picture standing still for 70 to 230 ms (measured 2026-12-24). What was found
// is kept by all a face is drawn from (Card.tsx `fits`), so the page that draws the same one finds it.
//
// They stand on the page unseen, one card in each idle moment, and none is there once the last is set.

import type { CSSProperties, ComponentType } from "react";
import { useEffect, useRef, useState } from "react";
import { useFontsIn } from "../fonts.ts";
import type { CardProps } from "./Card.tsx";
import { Kept } from "./kept.ts";

/** A face as its page will draw it: what its words are set by, and nothing it answers to. */
export type FaceAhead = Pick<CardProps, "face" | "w" | "h" | "tips" | "kindWord" | "short" | "reads" | "textLeast" | "windowMost" | "wordsClear">;

/** The faces set already, by what they were set from. */
const set = new Kept<true>(800);
const nameOf = (face: FaceAhead, fonts: number): string => JSON.stringify([face, fonts, globalThis.devicePixelRatio]);

const UNSEEN: CSSProperties = { position: "absolute", left: 0, top: 0, width: 0, height: 0, overflow: "hidden", visibility: "hidden", contain: "strict", pointerEvents: "none" };

/** `faces` may grow while it stands; for the faces of another page it is given another key. `card`: the game's own card. */
export function FacesAhead(props: { readonly faces: readonly FaceAhead[]; readonly card: ComponentType<CardProps> }) {
  const { faces, card: Card } = props, fonts = useFontsIn();
  const [{ at, stands }, go] = useState({ at: 0, stands: false }), face = faces[at];
  // A font that came late sets every face anew, and these may be what it came for.
  const had = useRef(fonts);
  useEffect(() => {
    if (had.current !== fonts) go({ at: 0, stands: false });
    had.current = fonts;
  }, [fonts]);
  useEffect(() => {
    if (face === undefined || typeof requestIdleCallback !== "function") return;
    const call = requestIdleCallback(() => {
      if (stands) set.set(nameOf(face, fonts), true);
      let next = stands ? at + 1 : at;
      while (next < faces.length && set.get(nameOf(faces[next]!, fonts)) !== undefined) next += 1;
      go({ at: next, stands: next < faces.length });
    });
    return () => cancelIdleCallback(call);
  }, [faces, face, at, stands, fonts]);
  if (face === undefined || !stands) return null;
  return <div aria-hidden="true" inert data-faces-ahead="" style={UNSEEN}><Card key={at} {...face} face={{ ...face.face, uid: 0 }} /></div>;
}
