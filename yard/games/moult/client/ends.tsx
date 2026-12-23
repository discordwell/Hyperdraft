// What ending the turn costs her, as the page says it: on End turn, on her bar and in the words of the moult, all from one count
// (mechanics/ends.ts). A player stood before three men with a dozen signs and could not tell it at a glance (2026-12-23).

import type { ReactNode } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { EndCost } from "../mechanics/ends.ts";

/** "9", or "9 to 14" where it hangs on what she cannot know; what mends her costs her nothing. */
export function healthLost(c: EndCost, to = " to "): string {
  const least = Math.max(0, c.least), most = Math.max(0, c.most);
  return least === most ? `${most}` : `${least}${to}${most}`;
}
/** "you lose 9 health". */
export const costsHer = (c: EndCost): string => (c.dies === "yes" ? "you die" : c.dies === "maybe" ? "you may die" : `you lose ${healthLost(c)} health`);

/** On the control itself, by her heart; null where it costs nothing. As short as can be: the corner of the leaf has room for seven letters. */
export function onEndTurn(c: EndCost): string | null {
  if (c.dies !== null) return c.dies === "yes" ? "You die" : "May die";
  return c.most <= 0 ? null : `${c.least === c.most ? "\u2212" : ""}${healthLost(c, "\u2013")}`;
}
export function OnEndTurn(props: { readonly cost: EndCost | null; /** How large, px; else as the control. */ readonly size?: number }): ReactNode {
  const { cost, size } = props, says = cost === null ? null : onEndTurn(cost);
  return says === null ? null : (
    <span data-region="end-costs" role="img" aria-label={`Now ${costsHer(cost!)}.`} style={{ display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap", ...(size === undefined ? {} : { fontSize: size }) }}>
      {says}{cost!.dies === null && <Glyph name="health" size={Math.round((size ?? 24) * 0.9)} />}
    </span>
  );
}
