// What lies on a card of the deck that is not of the card: the mark of the Berth it rides in, and the Devil's bill of
// sale nailed on it.

import { asText } from "../../../packages/shell/src/theme/text.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { BERTH } from "../content/keys.ts";
import { INK, LAMP } from "./chart.tsx";
import { BILL } from "./road.tsx";
import { Standing } from "./staged.tsx";
import { asTextTo } from "./text.ts";

/** Room under a card for the foot of its Berth's mark. */
export const BERTH_FOOT = 14;

/**
 * On a card of the deck that rides in a Berth: the Berth's picture and its carriage, over the card's foot, so two copies
 * of a card are told apart where one of them is worked on or sold (a player's look, 2026-12-21). `short`: the picture
 * and the carriage's number alone.
 */
export function BerthMark(props: { readonly flatcar: number; readonly name: string; readonly short?: boolean; readonly at?: { readonly right?: number; readonly left?: number; readonly bottom: number } }) {
  const tip = useTip({ title: `Rides on carriage ${props.flatcar}`, line: `${props.name} is there in every fight, coupled free from the first turn.` });
  return (
    <span {...tip} data-berth-mark={props.flatcar} role="img" aria-label={`Rides on carriage ${props.flatcar}`} className="display" style={{ position: "absolute", ...(props.at ?? { right: 6, bottom: 2 - BERTH_FOOT }), height: 24, display: "inline-flex", alignItems: "center", gap: 5, padding: "0 8px 0 0", borderRadius: 12, background: LAMP, color: INK, border: `2px solid ${INK}`, fontSize: props.short === true ? asText(12) : asTextTo(15.5, 18), whiteSpace: "nowrap", zIndex: 1 }}>
      <span style={{ width: 20, height: 20, borderRadius: "50%", overflow: "hidden", flex: "none" }}>
        <Art artKey={`relic/${BERTH}`} w={20} h={20} fit="cover" alt="" />
      </span>
      {props.short === true ? props.flatcar : `CARRIAGE ${props.flatcar}`}
    </span>
  );
}

/** What his bill of sale on a card says. */
export const BILL_WORDS = { title: "The Devil's bill of sale", line: "He takes this card and a carriage for good as Act 3 starts." } as const;
export const BILL_IS_ON = `${BILL_WORDS.title} is on this card`;
/**
 * One of his bills of sale nailed on a card, over the corner of its picture, clear of its name and words. `h`: the card's
 * height; `low`: a phone's small card, whose name takes the row under its cost. Regression (a player's run, 2026-12-23): it hung below the picture of a card with many words, over the first two
 * lines of them.
 */
export function BillOn(props: { readonly h: number; readonly tips?: false; readonly low?: boolean }) {
  const tip = useTip(BILL_WORDS);
  return (
    <span {...(props.tips === false ? {} : tip)} data-bill="" role="img" aria-label={BILL_IS_ON} style={{ position: "absolute", right: "4%", top: props.low === true ? "42%" : "16%", display: "block", transform: "rotate(7deg)", zIndex: 1 }}>
      <Standing art={BILL} h={Math.round(props.h * 0.2)} />
    </span>
  );
}
