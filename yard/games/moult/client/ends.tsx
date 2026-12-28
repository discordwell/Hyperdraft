// What ending the turn costs her, as the page says it: on End turn, on her bar and in the words of the moult, all from one count
// (mechanics/ends.ts). A player stood before three men with a dozen signs and could not tell it at a glance (2026-12-23).

import type { CSSProperties, ReactNode } from "react";
import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { EndCost, Range } from "../mechanics/ends.ts";

/** "9", or "9 to 14" where it hangs on what she cannot know; what mends her costs her nothing. */
export function healthLost(c: Range, to = " to "): string {
  const least = Math.max(0, c.least), most = Math.max(0, c.most);
  return least === most ? `${most}` : `${least}${to}${most}`;
}
/** The Shell she wakes with: "9", or "9–14". */
export const wakesWith = (shell: Range): string => healthLost(shell, "\u2013");
/** "you wake with 9 Shell and lose 12 health", and the Might that goes with it; "you lose 4 health and win" where that ends the fight. */
function costsHer(c: EndCost): string {
  if (c.dies !== null) return c.dies === "yes" ? `you die${c.takes === undefined ? "" : `: it takes ${healthLost(c.takes)} health`}` : "you may die";
  const wakes = c.won === true || c.shell === undefined ? [] : [`wake with ${c.shell.most === 0 ? "no" : healthLost(c.shell)} Shell`], might = c.might === undefined ? [] : [`${healthLost(c.might)} Might`];
  const lost = [...(c.most > 0 || (c.won !== true && might.length === 0 && wakes.length === 0) ? [`${healthLost(c)} health`] : []), ...might];
  return `you ${[...wakes, ...(lost.length === 0 ? [] : [`lose ${lost.join(" and ")}`]), ...(c.won === true ? ["win"] : [])].join(" and ")}`;
}

/** On the control itself, by her heart, or by the glyph of Might; null where it costs none. As short as can be: the corner of the leaf has room for seven letters. */
function onEndTurn(c: EndCost): string | null {
  if (c.dies !== null) return c.dies === "yes" ? "You die" : "May die";
  return less(c);
}
/** What her turn's end does to her, on pointing at End turn; null where there is nothing to tell, and the control needs no words. */
const endNote = (c: EndCost | null): string | null => (c === null || (c.dies === null && c.shell === undefined && c.won !== true && less(c) === null && (c.might === undefined || less(c.might) === null)) ? null : `Press it now and ${costsHer(c)}.`);
/** `onPeek`: while it is pointed at, held by a finger or has the focus, she stands on the page as she will when she wakes, as the moult's control shows what a moult does. */
export function EndButton(props: { readonly cost: EndCost | null; readonly onPeek: (on: boolean) => void; readonly actionKey: ActionKey | null; readonly className?: string; readonly attrs: Readonly<Record<string, string>>; readonly style: CSSProperties; readonly children: ReactNode }): ReactNode {
  const { cost, onPeek, ...rest } = props, line = endNote(cost), tip = useTip({ title: "End turn", line: line ?? "" }), can = props.actionKey !== null, on = () => onPeek(can), off = () => onPeek(false);
  return (
    <span onPointerEnter={on} onPointerDown={on} onPointerLeave={off} onPointerCancel={off} onFocus={(e) => onPeek(can && e.target.matches(":focus-visible"))} onBlur={off} style={{ display: "contents" }}>
      {/* With a note open a finger's tap here ends the turn all the same (kit rule 1 would only shut the note): a turn can be undone. */}
      <ActionButton {...rest} attrs={{ ...rest.attrs, "data-tip-through": "" }} tip={line === null ? null : tip} moveOn="end-turn" control="end-turn" onPressed={off} />
    </span>
  );
}
const less = (c: Range): string | null => (c.most <= 0 ? null : `${c.least === c.most ? "\u2212" : ""}${healthLost(c, "\u2013")}`);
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
