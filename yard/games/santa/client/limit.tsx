// The row over the hand that a turn is planned by: what is left of the limit, as a number and as lights, what pays for the next cards in its place, and
// the clock that makes it whole again every third turn.

import type { ReactNode } from "react";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { LeftOver } from "../content/things.ts";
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

/** What there is over a whole limit, beside it: its number, and its lights small in two rows, at most `wide` px of them. */
function Over({ n, cost, h, wide }: { readonly n: number; readonly cost: number; readonly h: number; readonly wide: number }) {
  const across = Math.ceil(n / 2), small = Math.min(h * 0.42, wide / across / 0.96), row = (from: number) => Math.min(across, n - from);
  return (
    <span data-region="over" aria-hidden="true" className="row" style={{ flexWrap: "nowrap", alignItems: "center", gap: h * 0.16, height: h * 1.3, padding: `0 ${h * 0.2}px`, border: "2px solid var(--limit)", background: "var(--ink)" }}>
      <span className="display" style={{ fontSize: h * 1.05, lineHeight: 0.8, color: "var(--limit)" }}>+{n}</span>
      <span style={{ display: "grid", justifyItems: "start" }}>{[0, across].filter((from) => from < n).map((from) => <LimitStrip key={from} left={row(from)} of={row(from)} h={small} cost={Math.max(0, Math.min(row(from), cost - (n - from - row(from))))} style={{ padding: 1 }} />)}</span>
    </span>
  );
}

/** `full`: the whole bar; `back`: what the clock's next reset gives of it, `fills`: what a present does. `cost`: what the card pointed at would use, or null; `by`: what would pay for it. `turn`: the fight's turn as presented, which the clock's hand goes on by. */
export function LimitRow(props: { readonly left: number | null; readonly full: number; readonly back: number; readonly fills: number; readonly cost: number | null; readonly marks: readonly Marked[]; readonly by: Marked["by"] | null; readonly turn: number; readonly resetsIn: number; readonly phone: boolean; readonly h: number; /** What a reset does with those it finds. */ readonly over: LeftOver; /** Tokens that came in as the last fight began, until the clock resets. */ readonly sent: number; /** What stands there in the last fight, where the clock does not make it whole. */ readonly clock?: ReactNode }) {
  const { left, resetsIn, h, full, back } = props, n = left ?? 0, cost = props.cost === null ? 0 : Math.min(props.cost, n);
  const lights = useTip(limitIs(n, full, props.over, props.sent), { page: "t:token" }), clock = useTip(clockIs(back, full, props.fills, resetsIn, props.over), { page: "t:reset" });
  // Ten lights and what is over them take the room of twelve, or of ten beside the last fight's clock; on a phone each mark but the first takes two of it, or the clock's words lie under the buttons.
  const over = Math.max(0, n - full), room = (props.clock === undefined ? 12 : 10) - (props.phone ? 2 * Math.max(0, props.marks.length - 1) : 0), each = h * 0.72 * Math.min(1, over > 0 ? room / (full + 5.5) : room / full);
  const num = { fontSize: h * 0.98, lineHeight: 0.8, minWidth: h * 0.86, textAlign: "center" } as const;
  return (
    <div data-table="" data-region="limit" className="row" style={{ flexWrap: "nowrap", alignItems: "center", gap: h * 0.24, height: h, ...(props.phone ? { flex: "0 1 auto", minWidth: 0 } : {}), padding: `0 ${h * 0.24}px`, background: "var(--night)" }}>
      <span {...lights} role="img" aria-label={`${n} of ${full} tokens`} className="row" style={{ gap: h * 0.14, flexWrap: "nowrap", alignItems: "center", ...(props.phone ? { flex: "0 1 auto", minWidth: 0 } : {}) }}>
        <span className="display" style={{ ...num, color: n === 0 ? "var(--snow)" : "var(--limit)" }}>{left === null ? "" : <span data-value-of="energy">{n}</span>}</span>
        <LimitStrip left={Math.min(n, full)} of={full} cost={Math.max(0, cost - over)} h={each} shrinks={props.phone} />
        {over > 0 && <Over n={over} cost={Math.min(over, cost)} h={each} wide={each * 3.2} />}
      </span>
      {props.marks.map((m) => <Marks key={m.by} of={m} next={m.by === props.by} h={h} />)}
      {props.clock ?? <span {...clock} role="img" aria-label={`The clock resets ${wholeIn(resetsIn)}`} className="row" style={{ gap: h * 0.16, alignItems: "center", flexWrap: "nowrap", color: "var(--snow)" }}>
        <Clock turn={props.turn} left={resetsIn} size={h * 0.94} />
        <span style={{ display: "grid", lineHeight: 1, whiteSpace: "nowrap", minWidth: h * 1.45 }}><span data-value-of="back" style={{ fontSize: Math.max(12, h * 0.29), fontWeight: 600 }}>{backSays(back, full, props.over)}</span><b className="display" style={{ fontSize: h * 0.5, lineHeight: 0.95 }}>{wholeIn(resetsIn)}</b></span>
      </span>}
    </div>
  );
}
