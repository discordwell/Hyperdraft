// The row over the hand that a turn is planned by: what is left of the limit, as a number and as lights, and the clock that makes it whole again
// every third turn.

import type { ReactNode } from "react";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { LIMIT, WINDOW } from "../content/limit.ts";
import { Clock, LimitStrip, wholeIn } from "./light.tsx";

/** `cost`: what the card pointed at would use, or null. `turn`: the fight's turn as presented, which the clock's hand goes on by. */
export function LimitRow(props: { readonly left: number | null; readonly cost: number | null; readonly turn: number; readonly resetsIn: number; readonly h: number; /** What stands there in the last fight, where the clock does not make it whole. */ readonly clock?: ReactNode }) {
  const { left, resetsIn, h } = props, n = left ?? 0, cost = props.cost === null ? 0 : Math.min(props.cost, n);
  const lights = useTip({ title: `Your limit: ${n} of ${LIMIT}`, line: `Cards use it up. It does not come back as your turn ends, but whole every ${WINDOW} turns.` }, { page: "t:limit" });
  const clock = useTip({ title: `Whole again ${wholeIn(resetsIn)}`, line: "The clock makes your limit whole then, whatever is left of it." }, { page: "t:reset" });
  const num = { fontSize: h * 0.98, lineHeight: 0.8, minWidth: h * 0.86, textAlign: "center" } as const;
  return (
    <div data-region="limit" className="row" style={{ flexWrap: "nowrap", alignItems: "center", gap: h * 0.24, height: h, padding: `0 ${h * 0.24}px`, background: "var(--night)" }}>
      <span {...lights} role="img" aria-label={`Limit ${n} of ${LIMIT}`} className="row" style={{ gap: h * 0.14, flexWrap: "nowrap", alignItems: "center" }}>
        <span className="display" style={{ ...num, color: n === 0 ? "var(--snow)" : "var(--limit)" }}>{left === null ? "" : <span data-value-of="energy">{n}</span>}</span>
        <LimitStrip left={n} cost={cost} h={h * 0.72 * Math.min(1, 12 / Math.max(LIMIT, n))} />
      </span>
      {props.clock ?? <span {...clock} role="img" aria-label={`Whole again ${wholeIn(resetsIn)}`} className="row" style={{ gap: h * 0.16, alignItems: "center", flexWrap: "nowrap", color: "var(--snow)" }}>
        <Clock turn={props.turn} left={resetsIn} size={h * 0.94} />
        <span style={{ display: "grid", lineHeight: 1, whiteSpace: "nowrap", minWidth: h * 1.45 }}><span style={{ fontSize: Math.max(12, h * 0.29), fontWeight: 600 }}>all {LIMIT} back</span><b className="display" style={{ fontSize: h * 0.5, lineHeight: 0.95 }}>{wholeIn(resetsIn)}</b></span>
      </span>}
    </div>
  );
}
