// The signs of a price with words of their own: each part beside it, and the splash itself, which says what its number is made
// of (bill-words.ts). They stand on a control (tail.tsx, land.tsx) that is `TAP_WHOLE`: a hold opens them for a finger, whose tap is the control's.

import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { partLine, sumLine, sumTitle } from "./bill-words.ts";
import type { PriceProps } from "./cost.tsx";
import { PART_TITLE, PartSign, Price } from "./cost.tsx";
import type { SeenPart } from "./costs.ts";
import type { End } from "./shape.tsx";

export function PartTold(props: { readonly part: SeenPart; readonly h: number; readonly thing: string | null; readonly star?: number; readonly all: boolean; readonly paper?: boolean; readonly bolt?: boolean; readonly words?: boolean }) {
  const { part } = props.part;
  return <PartSign {...props} attrs={useTip({ title: part.name ?? PART_TITLE[part.why], line: partLine(part) }, { focusable: false })} />;
}

/** `of`: the end whose price it is, null for one that has no words now. Where nothing takes anything the control's own words open on it. */
export function PriceTold(props: Omit<PriceProps, "attrs"> & { readonly of: Pick<End, "after" | "bill" | "gains" | "own"> | null; readonly block: number }) {
  const { of, block, ...price } = props, line = of === null ? null : sumLine(of, block);
  const tip = useTip({ title: of === null ? "" : sumTitle(of, block), line: line ?? "" }, { focusable: false });
  return <Price {...price} attrs={line === null ? {} : { ...tip, "data-sum": "" }} />;
}
