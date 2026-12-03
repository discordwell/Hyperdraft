// A step card in the case band (SPEC §5.7, §4.2 `StepView`): the lit step is
// paper with the lamp over it, every other unfilled step ink with paper text.
// Rings fill as symbols land; a spend preview fills rings dotted and puts a
// dotted DONE on a step it would fill. `onFill` prints at the foot.

import type { CardSymbol, StepView } from "@yard/core";
import { SYMBOLS } from "@yard/core";
import type { CSSProperties } from "react";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { Stamp } from "../shared/ui/Stamp.tsx";
import { useStore } from "../shared/app/context.tsx";

const WORDS = new Set<string>([...SYMBOLS, "wild"]);

/** Step text with each symbol word drawn as its glyph ("2 of [lens] or [book]"). */
export function SymbolText(props: { readonly text: string }) {
  const parts = props.text.split(/\b(boot|lens|lips|key|book|wild)\b/);
  return (
    <span>
      {parts.map((p, i) => (WORDS.has(p) ? <Glyph key={i} glyph={{ set: "symbol", name: p as CardSymbol }} size={16} title={p} /> : <span key={i}>{p}</span>))}
    </span>
  );
}

export function Rings(props: { readonly size: number | null; readonly placed: number; readonly ghost: number }) {
  if (props.size === null) return null;
  return (
    <span className="rings" aria-label={`${props.placed} of ${props.size}`} style={{ display: "inline-flex", gap: 3 }}>
      {Array.from({ length: props.size }, (_, i) => {
        const filled = i < props.placed;
        const ghost = !filled && i < props.ghost;
        return <span key={i} data-ring={filled ? "filled" : ghost ? "ghost" : "empty"} data-preview={ghost ? "true" : undefined} style={{ width: 14, height: 14, borderRadius: "50%", border: `var(--stroke-hair) ${ghost ? "dotted" : "solid"} currentColor`, background: filled ? "currentColor" : "transparent" }} />;
      })}
    </span>
  );
}

export function StepCard(props: {
  readonly step: StepView;
  readonly index: number;
  /** Presented progress, which can lag the observation during a replay. */
  readonly placed: number;
  readonly survived: number;
  readonly filled: boolean;
  readonly ghostPlaced: number | null;
  readonly ghostDone: boolean;
  readonly style: CSSProperties;
}) {
  const store = useStore();
  const s = props.step;
  const lit = s.current && !props.filled;
  return (
    <div
      data-step-key={s.key}
      data-current={lit ? "true" : undefined}
      className={lit || props.filled ? "paper" : "ink"}
      style={{ ...props.style, border: "var(--stroke) solid var(--paper)", padding: 6, display: "flex", flexDirection: "column", gap: 4, overflow: "hidden" }}
      onContextMenu={(e) => {
        e.preventDefault();
        store.inspect({ kind: "step", key: s.key });
      }}
    >
      <div className="display" style={{ fontSize: "var(--fs-lg)", lineHeight: 1 }}>
        {props.index + 1} {s.name}
      </div>
      <div style={{ fontSize: "var(--fs-sm)" }}>
        <SymbolText text={s.text} />
      </div>
      <Rings size={s.size} placed={props.placed} ghost={props.ghostPlaced ?? 0} />
      {props.survived > 0 && <span className="small">SURVIVED {props.survived}</span>}
      {props.filled ? <Stamp text="DONE" /> : props.ghostDone ? <Stamp text="DONE" dotted /> : null}
      {s.onFill !== null && (
        <div style={{ fontSize: "var(--fs-xs)", borderTop: "var(--stroke-hair) solid currentColor", marginTop: "auto" }} data-on-fill="true">
          {s.onFill}
        </div>
      )}
    </div>
  );
}
