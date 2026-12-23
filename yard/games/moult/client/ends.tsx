// What ending the turn costs her, as the page says it: on End turn, on her bar and in the words of the moult, all from one count
// (mechanics/ends.ts). A player stood before three men with a dozen signs and could not tell it at a glance (2026-12-23).

import type { CSSProperties, ReactNode } from "react";
import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { EndCost } from "../mechanics/ends.ts";

/** "9", or "9 to 14" where it hangs on what she cannot know; what mends her costs her nothing. */
export function healthLost(c: Pick<EndCost, "least" | "most">, to = " to "): string {
  const least = Math.max(0, c.least), most = Math.max(0, c.most);
  return least === most ? `${most}` : `${least}${to}${most}`;
}
/** "you lose 9 health", and the Might that goes with it, or that alone. */
export const costsHer = (c: EndCost): string => (c.dies === "yes" ? "you die" : c.dies === "maybe" ? "you may die" : `you lose ${[...(c.might === undefined || c.most > 0 ? [`${healthLost(c)} health`] : []), ...(c.might === undefined ? [] : [`${healthLost(c.might)} Might`])].join(" and ")}`);

/** On the control itself, by her heart, or by the glyph of Might; null where it costs none. As short as can be: the corner of the leaf has room for seven letters. */
export function onEndTurn(c: EndCost): string | null {
  if (c.dies !== null) return c.dies === "yes" ? "You die" : "May die";
  return less(c);
}
/** What the number on End turn means, on pointing at it; null where it has none, and the control needs no words. */
export const endNote = (c: EndCost | null): string | null => (c === null || (c.dies === null && less(c) === null && (c.might === undefined || less(c.might) === null)) ? null : `Press it now and ${costsHer(c)}.`);
export function EndButton(props: { readonly cost: EndCost | null; readonly actionKey: ActionKey | null; readonly className?: string; readonly attrs: Readonly<Record<string, string>>; readonly style: CSSProperties; readonly children: ReactNode }): ReactNode {
  const { cost, ...rest } = props, line = endNote(cost), tip = useTip({ title: "End turn", line: line ?? "" });
  return <ActionButton {...rest} tip={line === null ? null : tip} moveOn="end-turn" control="end-turn" />;
}
const less = (c: Pick<EndCost, "least" | "most">): string | null => (c.most <= 0 ? null : `${c.least === c.most ? "\u2212" : ""}${healthLost(c, "\u2013")}`);
/** The leaf's corner has no room beside the one number for the other, the phone's control none above it; and both are smaller there. */
export function OnEndTurn(props: { readonly cost: EndCost | null; /** How large, px; else as the control. */ readonly size?: number }): ReactNode {
  const { cost } = props, says = cost === null ? null : onEndTurn(cost), might = cost === null || cost.dies !== null || cost.might === undefined ? null : less(cost.might);
  const both = says !== null && might !== null, size = Math.round((props.size ?? 24) * (both ? 0.8 : 1));
  if (says === null && might === null) return null;
  const row = (text: string, glyph: string | null): ReactNode => <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>{text}{glyph !== null && <Glyph name={glyph} size={Math.round(size * 0.9)} />}</span>;
  return (
    <span data-region="end-costs" role="img" aria-label={`Now ${costsHer(cost!)}.`} style={{ display: "inline-flex", whiteSpace: "nowrap", ...(props.size === undefined ? { gap: 6, ...(both ? { fontSize: "0.8em" } : {}) } : { flexDirection: "column", alignItems: "flex-end", gap: 1, fontSize: size }) }}>
      {might !== null && row(might, "grit")}{says !== null && row(says, cost!.dies === null ? "health" : null)}
    </span>
  );
}
