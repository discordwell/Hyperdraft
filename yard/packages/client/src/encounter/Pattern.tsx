// An actor's pattern as glyphs (rule 48: as the rules let a player know it; the wiki prints every pattern): the opener
// in order, then REPEATS and the cycle, or ONE OF and the options, each move as its chips with no numbers (a later
// turn's statuses change those), the move shown now ringed. The inspect panel draws it, and so does the tooltip of
// every enemy (its plate and its figure), every figure waiting for its wave and the Scene's chips. The owner's late
// notes, 2026-12-06, item 10: "only some enemies have the Wiki and the mouseover showing their attack patterns": the
// pattern was the panel's alone, which only an enemy on the board opened; a figure of a wave still to come said "Not in
// the fight yet." and nothing more, and the Scene showed only its move now.

import type { ActionId, PatternMove, PatternView } from "@yard/core";
import { STATUS_SYMBOL } from "../shared/theme/symbols.ts";
import { Sym, SymChip } from "../shared/ui/Sym.tsx";
import type { TipExtra } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import type { IntentContext } from "./chips.ts";
import { countFirst, intentChips } from "./chips.ts";

/** One move: its chips, its words in a tooltip. */
function MoveChips(props: { readonly move: PatternMove; readonly now: boolean; readonly u: number; readonly ctx: IntentContext }) {
  const { move, u } = props;
  const chips = intentChips({ action: move.action, name: move.name, text: move.text, hesitate: false, nothing: null, parts: move.parts }, props.ctx);
  const tip = useTip({ title: move.name, line: `${countFirst(move.text)}.${props.now ? " This is its next move." : ""}`, math: "These numbers don't count statuses, which change them when it acts." }, { reduced: true });
  // On a phone a move is tapped for its words as a tap's size. Regression (unit hermark-phone, verify r2): the inspect
  // panel's moves were pressed in 41 by 37.
  const pad = useTapPad(true);
  return (
    <span {...tip} data-pattern-move={move.action} data-now={props.now ? "true" : undefined} role="img" aria-label={`${move.name}: ${countFirst(move.text)}${props.now ? ", now" : ""}`} style={{ ...pad.style, display: "inline-flex", gap: 3, padding: 3, borderRadius: 7, border: props.now ? "2px solid var(--ink)" : "2px solid transparent" }}>
      {chips.map((c, i) => (
        <SymChip key={i} family={c.family} sym={c.sym} times={c.times} n={null} label={c.tip.title} scale={u * 0.8}>
          {c.riders.map((r) => (
            <Sym key={r.status} name={STATUS_SYMBOL[r.status]} size={Math.max(12, 18 * u)} style={{ marginLeft: 2 }} />
          ))}
        </SymChip>
      ))}
      {pad.node}
    </span>
  );
}

export function PatternRow(props: { readonly pattern: PatternView; readonly now: ActionId | null; readonly u: number; readonly ctx: IntentContext }) {
  const { pattern, u, ctx } = props;
  const now = (mv: PatternMove) => props.now !== null && mv.action === props.now;
  return (
    <div data-inspect-pattern={pattern.then.kind} style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap", ...({ "--cut": "var(--paper)" } as object) }}>
      {pattern.opener.map((mv, k) => (
        <span key={`o${k}`} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          <MoveChips move={mv} now={now(mv)} u={u} ctx={ctx} />
          <Sym name="chevron" size={14} />
        </span>
      ))}
      <span className="display small">{pattern.then.kind === "cycle" ? "REPEATS" : "ONE OF"}</span>
      {pattern.then.moves.map((mv, k) => (
        <span key={`t${k}`} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          {k > 0 && pattern.then.kind === "pick" && <span className="display small">/</span>}
          <MoveChips move={mv} now={now(mv)} u={u} ctx={ctx} />
          {pattern.then.kind === "cycle" && k < pattern.then.moves.length - 1 && <Sym name="chevron" size={14} />}
        </span>
      ))}
    </div>
  );
}

/** A tooltip's pattern, drawn under its words; none for an actor with no pattern (a Scene that does nothing). */
export function patternTip(pattern: PatternView | null, now: ActionId | null, u: number, ctx: IntentContext): TipExtra | undefined {
  if (pattern === null) return undefined;
  const moves = [...pattern.opener, ...pattern.then.moves].map((m) => m.action).join(",");
  return { key: `${pattern.then.kind}:${moves}:${now ?? ""}`, node: <PatternRow pattern={pattern} now={now} u={u} ctx={ctx} /> };
}
