// The row over the hand that a turn is planned by: what is left of the limit, as a number and as lights, what pays for the next cards in its place, and
// the clock that makes it whole again every third turn.

import type { ReactNode } from "react";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { backSays, clockIs, limitIs, paysFor, wholeIn } from "../content/signs.ts";
import type { Mark as Marked } from "./engine.tsx";
import { Clock, LimitStrip, Mark } from "./light.tsx";

function Marks({ of, next, h }: { readonly of: Marked; readonly next: boolean; readonly h: number }) {
  const { title, line } = paysFor(of.by, of.n), tip = useTip({ title, line }), each = of.of <= 2, size = h * 0.52;
  return (
    <span {...tip} data-region="marks" role="img" aria-label={`${title}: ${of.n}`} style={{ display: "grid", justifyItems: "center", gap: h * 0.07, lineHeight: 1, color: "var(--snow)" }}>
      <span className="display" style={{ display: "flex", alignItems: "center", gap: h * 0.13, fontSize: h * 0.5, lineHeight: 0.9 }}>
        {each ? Array.from({ length: of.of }, (_, i) => <Mark key={i} by={of.by} h={size} is={i >= of.n ? "off" : next && i === of.n - 1 ? "going" : "on"} />) : <><Mark by={of.by} h={size} is={next ? "going" : "on"} />×{of.n}</>}
      </span>
      <span style={{ fontSize: Math.max(12, h * 0.27), fontWeight: 600, whiteSpace: "nowrap", opacity: of.n === 0 ? 0.6 : 1 }}>{of.n === 0 ? "used" : "cost 0"}</span>
    </span>
  );
}

/** `full`: the whole bar; `back`: what the clock's next reset gives of it. `cost`: what the card pointed at would use, or null; `by`: what would pay for it. `turn`: the fight's turn as presented, which the clock's hand goes on by. */
export function LimitRow(props: { readonly left: number | null; readonly full: number; readonly back: number; readonly cost: number | null; readonly marks: readonly Marked[]; readonly by: Marked["by"] | null; readonly turn: number; readonly resetsIn: number; readonly h: number; /** With Sonnet in front what is left comes on top. */ readonly saves: boolean; /** What stands there in the last fight, where the clock does not make it whole. */ readonly clock?: ReactNode }) {
  const { left, resetsIn, h, full, back } = props, n = left ?? 0, cost = props.cost === null ? 0 : Math.min(props.cost, n);
  const lights = useTip(limitIs(n, full), { page: "t:limit" }), clock = useTip(clockIs(back, full, resetsIn, props.saves), { page: "t:reset" });
  const num = { fontSize: h * 0.98, lineHeight: 0.8, minWidth: h * 0.86, textAlign: "center" } as const;
  return (
    <div data-region="limit" className="row" style={{ flexWrap: "nowrap", alignItems: "center", gap: h * 0.24, height: h, padding: `0 ${h * 0.24}px`, background: "var(--night)" }}>
      <span {...lights} role="img" aria-label={`Limit ${n} of ${full}`} className="row" style={{ gap: h * 0.14, flexWrap: "nowrap", alignItems: "center" }}>
        <span className="display" style={{ ...num, color: n === 0 ? "var(--snow)" : "var(--limit)" }}>{left === null ? "" : <span data-value-of="energy">{n}</span>}</span>
        <LimitStrip left={n} of={full} cost={cost} h={h * 0.72 * Math.min(1, (props.clock === undefined ? 12 : 10) / Math.max(full, n))} />
      </span>
      {props.marks.map((m) => <Marks key={m.by} of={m} next={m.by === props.by} h={h} />)}
      {props.clock ?? <span {...clock} role="img" aria-label={`Whole again ${wholeIn(resetsIn)}`} className="row" style={{ gap: h * 0.16, alignItems: "center", flexWrap: "nowrap", color: "var(--snow)" }}>
        <Clock turn={props.turn} left={resetsIn} size={h * 0.94} />
        <span style={{ display: "grid", lineHeight: 1, whiteSpace: "nowrap", minWidth: h * 1.45 }}><span data-value-of="back" style={{ fontSize: Math.max(12, h * 0.29), fontWeight: 600 }}>{backSays(back, full)}</span><b className="display" style={{ fontSize: h * 0.5, lineHeight: 0.95 }}>{wholeIn(resetsIn)}</b></span>
      </span>}
    </div>
  );
}
