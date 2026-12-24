// One thing among others in RULES: its picture, its name under it, and the way to its page (front.tsx, thing.tsx).

import type { ReactNode } from "react";
import type { TipProps } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import { useCardTip } from "../meant.ts";
import type { PgFace } from "../shape.tsx";
import { THING } from "../shape.tsx";
import { bodyTag, costMarks } from "../skin.tsx";
import { Figure } from "../stays.tsx";

type Thing = { readonly name: string; readonly tip: TipProps; readonly page: string; readonly kind: "sign" | "foe" | "kin" | "card" | "keepsake" | "unknown"; readonly children: ReactNode };
/** One thing of a drawer. */
export const Cell = (props: Thing) => (
  <button type="button" {...props.tip} data-lore-cell={props.kind} aria-label={props.name} onClick={() => openWiki(props.page)}>
    {props.children}
    <span data-lore-name="">{props.name}</span>
  </button>
);

/** A card: who it is, what it costs and its body. Pointed at it says its words, or `says`, why it stands where it does. */
export function CardCell(props: { readonly face: PgFace; readonly says?: string | undefined }) {
  const { face, says } = props;
  const words = useCardTip({ card: face.card, name: face.title, text: face.text }, { small: true, acts: true });
  const why = useTip({ title: face.title, line: says ?? "" }, { page: THING.card(face.card), acts: true });
  const tip = says === undefined ? words : why;
  return (
    <Cell kind="card" name={face.title} page={THING.card(face.card)} tip={tip}>
      <span aria-hidden="true" data-lore-figure=""><Figure card={face.card} w={104} h={70} /></span>
      <span aria-hidden="true" data-lore-marks="">{costMarks(face)}{face.head?.body != null && bodyTag(face.head.body, { borderRadius: 5, padding: "3px 5px", fontSize: 16 })}</span>
    </Cell>
  );
}
