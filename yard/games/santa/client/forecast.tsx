// What a foe does until the clock resets, over its head: this turn large, the turns after it small beside it in their order, and at the
// end of the row the reset itself, a window that is lit.

import type { CSSProperties } from "react";
import type { FigureId, Intent } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Sign } from "../content/signs.ts";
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

function Whole({ is, u }: { readonly is: Sign; readonly u: number }) {
  const tip = useTip(is, { page: "t:reset" });
  return <span {...tip} role="img" aria-label={is.title} style={{ display: "inline-flex" }}><LimitStrip left={1} of={1} h={18 * u} /></span>;
}

/** About how wide the row is that says these, in px, for whoever has to know before it is drawn whether two rows have room beside each other. */
export function rowWide(now: Intent | null, then: readonly Later[], u: number): number {
  const small = Math.max(0.78, u / 1.6), digits = (c: Intent["chips"][number]): number => `${c.n ?? ""}${(c.times ?? 1) > 1 ? `x${c.times}` : ""}`.length;
  const first = (now?.chips ?? []).map((c) => (31 + 8 * digits(c)) * u), after = then.map((t) => ((t.intent?.chips ?? []).length === 0 ? 10 * small + 13 : 10 * small + 4 + t.intent!.chips.slice(0, 4).reduce((n, c, i) => n + 17 * small + 9.5 * digits(c) * small + (i > 0 ? 5 * small : 0), 0)));
  if (then.every((t) => (t.intent?.chips ?? []).length === 0) && first.length === 0) return now?.unread === true ? 40 * u : 0;
  return [...first, ...after, ...(then.length > 0 ? [18 * small] : [])].reduce((n, w) => n + w + 4, -4);
}

export function Forecast(props: { readonly figure: FigureId; readonly now: Intent | null; readonly then: readonly Later[]; readonly whole: Sign | null; readonly u: number; readonly style: CSSProperties }) {
  const small = Math.max(0.78, props.u / 1.6);
  // One that does nothing in any of these turns has nothing over it: a drawer of the cupboard that another drawer acts for.
  if ((props.now === null || (props.now.chips.length === 0 && !props.now.unread)) && props.then.every((t) => t.intent === null || t.intent.chips.length === 0)) return null;
  return (
    <div data-region="forecast" className="row" style={{ position: "absolute", transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", flexWrap: "nowrap", alignItems: "flex-end", gap: 4, ...props.style }}>
      <IntentRow figure={props.figure} intent={props.now} u={props.u} style={{ flex: "none" }} />
      {props.then.map((t) => <Then key={t.when} at={t} u={small} />)}
      {props.whole !== null && <Whole is={props.whole} u={small} />}
    </div>
  );
}
