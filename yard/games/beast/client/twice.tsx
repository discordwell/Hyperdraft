// The card a copy would be of (2026-12-22; content/copy-room.ts), whole, and a second one looking out from behind it: what
// he played last in the Copy Room. It stands beside the Wrong Copy on the desk, so before he lets a card go he sees that
// it would be this one, and that the one before it would not.

import type { Observation } from "../../../packages/core/src/index.ts";
import { Card } from "./pictured.tsx";
import { PALETTE } from "./skin.tsx";
import { faceOf } from "./table.tsx";
import { small } from "./views.tsx";

/** How wide it stands, and how far the second one looks out. */
const W = 104, H = 148, OUT = 9;

export function Twice(props: { readonly uid: number; readonly o: Observation }) {
  const card = props.o.run.deck.find((c) => c.uid === props.uid);
  if (card === undefined) return null;
  return (
    <span data-twice={props.uid} aria-hidden="true" style={{ position: "relative", display: "inline-block", width: W + OUT, height: H + OUT, flex: "none", whiteSpace: "normal", lineHeight: "normal" }}>
      <span style={{ position: "absolute", left: OUT, top: 0, width: W, height: H, borderRadius: 6, boxSizing: "border-box", background: PALETTE.paper, border: `2px solid ${PALETTE.ink}` }} />
      <span style={{ position: "absolute", left: 0, top: OUT, display: "flex" }}>
        <Card face={small(faceOf(card, card.uid, props.o), W)} w={W} h={H} zone="twice" tips={false} kindWord={false} />
      </span>
    </span>
  );
}
