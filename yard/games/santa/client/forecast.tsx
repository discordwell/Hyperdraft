// What a foe does until the limit is whole again, over its head: this turn large, the turns after it small beside it in their order, and at the
// end of the row the reset itself, a window that is lit.

import type { CSSProperties } from "react";
import type { FigureId, Intent } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { LimitStrip } from "./light.tsx";

/** One turn after this one: what the foe does in it, and the engine's words for it. */
export type Later = { readonly when: string; readonly intent: Intent | null; readonly says: string };

const box = (u: number): CSSProperties => ({ display: "inline-flex", alignItems: "center", gap: 5 * u, height: 26 * u, padding: `0 ${5 * u}px`, background: "var(--game-shade)", color: "var(--ink)", border: "2px solid var(--ink)", fontSize: 18 * u, lineHeight: 1 });

function Then({ at, u }: { readonly at: Later; readonly u: number }) {
  const tip = useTip({ title: at.when, line: at.says });
  const chips = at.intent?.chips ?? [];
  return (
    <span {...tip} data-region="then" role="img" aria-label={`${at.when}: ${at.says}`} className="display" style={box(u)}>
      {chips.length === 0 && <i style={{ width: 9, height: 3, background: "currentColor", opacity: 0.7 }} />}
      {chips.slice(0, 4).map((c, i) => <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 2, ...(c.glyph === "hit" ? { color: "var(--game-red-dark)" } : {}), ...(c.idle === true ? { opacity: 0.45 } : {}) }}><Glyph name={c.glyph} size={15 * u} />{c.n === null ? "" : c.times > 1 ? `${c.times}×${c.n}` : c.n}</span>)}
    </span>
  );
}

function Whole({ when, u }: { readonly when: string; readonly u: number }) {
  const tip = useTip({ title: "Then your limit is whole", line: `The clock makes it whole ${when}, whatever is left of it.` }, { page: "t:reset" });
  return <span {...tip} role="img" aria-label="Then your limit is whole" style={{ display: "inline-flex" }}><LimitStrip left={1} of={1} h={18 * u} /></span>;
}

export function Forecast(props: { readonly figure: FigureId; readonly now: Intent | null; readonly then: readonly Later[]; readonly whole: string | null; readonly u: number; readonly style: CSSProperties }) {
  const small = Math.max(0.78, props.u / 1.6);
  // One that does nothing in any of these turns has nothing over it: a drawer of the cupboard that another drawer acts for.
  if ((props.now === null || (props.now.chips.length === 0 && !props.now.unread)) && props.then.every((t) => t.intent === null || t.intent.chips.length === 0)) return null;
  return (
    <div data-region="forecast" className="row" style={{ position: "absolute", transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", flexWrap: "nowrap", alignItems: "flex-end", gap: 4, ...props.style }}>
      <IntentRow figure={props.figure} intent={props.now} u={props.u} style={{ flex: "none" }} />
      {props.then.map((t) => <Then key={t.when} at={t} u={small} />)}
      {props.whole !== null && <Whole when={props.whole} u={small} />}
    </div>
  );
}
