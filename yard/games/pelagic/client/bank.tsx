// A bank of the ground her hand stands in (skin/shore.ts, ground.tsx), come up at the foot of a page between two hunts under
// what is said there in ink: who stays home for a card (stays.tsx), and the note of who does (deck.tsx). (2026-12-23, the
// owner's side: "Give it the same sand under it as the hand has, so that it is read at once.")

import { useMemo } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { DRAWINGS } from "./later.tsx";
import { depthOf } from "./shape.tsx";

/** Under all that lies in the element round it, `w` by `h` as it is drawn and as large as that element is. `open`: it comes in over the page's left edge. */
export function Bank(props: { readonly o: Observation; readonly w: number; readonly h: number; readonly open: boolean }) {
  const { o, w, h, open } = props;
  const act = depthOf(o);
  const { it } = useLater(DRAWINGS);
  const art = useMemo(() => it?.bank(act, w, h, open) ?? "", [it, act, w, h, open]);
  return <span aria-hidden="true" data-bank="" style={{ position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none" }} dangerouslySetInnerHTML={{ __html: art }} />;
}
