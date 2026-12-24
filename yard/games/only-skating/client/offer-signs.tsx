// What her parts change about the cards she is offered, on a desk's page: each part's picture and what it does here in signs,
// over the way past the cards, its words under the pointer. As lines of words over the cards they made the cards smaller and
// pushed them down (2026-12-24). On a phone they are still said over the cards (pops.tsx `OfferNotes`).

import type { ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useDesignBox } from "../../../packages/shell/src/app/box.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import type { PartKey } from "../content/keys.ts";
import { mostKind } from "../mechanics/line/data.ts";
import { KIND_WORD } from "../mechanics/line/say.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import { Deed, DeedSign } from "./cost.tsx";
import type { CardChoice } from "./pops.tsx";
import { ART, kindGlyph } from "./shape.tsx";
import { Costs } from "./shop.tsx";
import { ROUND } from "./slip.tsx";
import { u, unitOf } from "./unit.ts";

type Relics = Observation["run"]["relics"];

export function OfferSigns(props: { readonly run: Observation["run"]; readonly choice: CardChoice }) {
  const { run, choice } = props, kind = mostKind(run.deck.flatMap((c) => game.content.cards[c.card] ?? []));
  return (
    <>
      {choice.all === true && <PartSign part="shopping_cart" relics={run.relics}><Deed h={SIGN.h}><DeedSign name="deck" />+{choice.options.length}</Deed></PartSign>}
      <PartSign part="dumpster_key" relics={run.relics}><Deed h={SIGN.h}><DeedSign name="deck" />−1</Deed><Costs n={LINE_TUNING.parts.keyCoin} /></PartSign>
      <PartSign part="no_skating_sign" relics={run.relics} says={`No tricks here but ${KIND_WORD[kind].many}.`}><Deed h={SIGN.h}><DeedSign name={kindGlyph(kind)} /></Deed></PartSign>
    </>
  );
}

/** In px of the page as drawn (unit.ts): a part's picture, and its signs beside it. */
const SIGN = { d: 52, h: 34 } as const;
/** One part of hers and its signs; nothing where she does not hold it. */
function PartSign(props: { readonly part: PartKey; readonly relics: Relics; readonly says?: string; readonly children: ReactNode }) {
  const held = props.relics.find((r) => r.relic === (props.part as string)), box = useDesignBox(), px = SIGN.d * (box === null ? 1 : unitOf(box));
  const tip = useTip({ title: held?.name ?? "", line: [held?.text ?? "", props.says ?? ""].join(" ").trim() }, { page: `r:${props.part}` });
  return held === undefined ? null : (
    <span {...tip} data-part-note={props.part} role="img" aria-label={held.name} style={{ display: "inline-flex", alignItems: "center", gap: u(8), pointerEvents: "auto", whiteSpace: "nowrap" }}>
      <span aria-hidden="true" style={{ flex: "none", width: u(SIGN.d), height: u(SIGN.d) }}><Art artKey={ART.part(held.relic)} w={px} h={px} fit="contain" style={ROUND} /></span>
      {props.children}
    </span>
  );
}
