// A step card in the case band (SPEC §5.7, §4.2 `StepView`). Only the lit step
// is paper with the lamp over it; a filled one is paper with a DONE stamp;
// every other is ink with paper text, so it reads "not yet". Rings fill as
// symbols land: a ring whose token is still flying stays empty until it lands.
// A spend preview fills rings with a dotted outline and puts a dotted DONE on
// a step it would fill. `onFill` prints at the foot, after a rule line.

import type { CardSymbol, StepView } from "@yard/core";
import { SYMBOLS } from "@yard/core";
import type { CSSProperties } from "react";
import { useSyncExternalStore } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { plainLine } from "../shared/ui/flags.ts";
import { Emphasis } from "./emphasis.tsx";
import { fxOf } from "./fx/fx.ts";

const WORDS = new Set<string>([...SYMBOLS, "wild"]);

/** Step text with each symbol word drawn as its glyph ("2 of [lens] or [book]"). */
export function SymbolText(props: { readonly text: string; readonly size?: number }) {
  const parts = props.text.split(/\b(boot|lens|lips|key|book|wild)\b/);
  return (
    <span>
      {parts.map((p, i) => (WORDS.has(p) ? <Glyph key={i} glyph={{ set: "symbol", name: p as CardSymbol }} size={props.size ?? 17} title={p} /> : <span key={i}>{p}</span>))}
    </span>
  );
}

export function Rings(props: { readonly size: number | null; readonly placed: number; readonly ghost: number; readonly px?: number }) {
  if (props.size === null) return null;
  const px = props.px ?? 15;
  return (
    <span className="rings" aria-label={`${props.placed} of ${props.size} placed`} style={{ display: "inline-flex", gap: 4, flexWrap: "wrap" }}>
      {Array.from({ length: props.size }, (_, i) => {
        const filled = i < props.placed;
        const ghost = !filled && i < props.ghost;
        return <span key={i} className="enc-ring" data-ring-index={i} data-ring={filled ? "filled" : ghost ? "ghost" : "empty"} data-preview={ghost ? "true" : undefined} style={{ width: px, height: px }} />;
      })}
    </span>
  );
}

/** Clock ticks of a Survive step, one filled per survived turn (request K3 gives the total). */
function Ticks(props: { readonly n: number }) {
  return (
    <span className="enc-line" aria-label={`survived ${props.n} enemy turn${props.n === 1 ? "" : "s"}`} style={{ fontSize: "var(--fs-xs)" }}>
      <Glyph glyph={{ set: "ui", name: "clock" }} size={14} />
      SURVIVED {props.n}
    </span>
  );
}

export function StepCard(props: {
  readonly step: StepView;
  /** The current step as presented (the observation's `current` runs ahead during a replay). */
  readonly lit: boolean;
  readonly index: number;
  /** Presented progress, which can lag the observation during a replay. */
  readonly placed: number;
  readonly survived: number;
  readonly filled: boolean;
  readonly ghostPlaced: number | null;
  readonly ghostDone: boolean;
  readonly rewritten: boolean;
  readonly narrow: boolean;
  readonly style: CSSProperties;
}) {
  const store = useStore();
  const fx = fxOf(store);
  useSyncExternalStore(fx.subscribe, fx.getVersion, fx.getVersion);
  const meanings = useSnap().obs?.run.flagMeanings ?? {};
  const s = props.step;
  const lit = props.lit && !props.filled;
  const landing = fx.incoming(s.key);
  const placed = Math.max(0, props.placed - landing);
  const stamp = fx.stampOf(s.key);
  // Done, current or waiting: skin A prints the first two on paper and the last on ink; skin B fills them yellow, cream in
  // a red ring, and slate, as B3's case track colours its discs.
  const tone = props.filled ? "done" : lit ? "now" : "wait";
  return (
    <div
      data-step-key={s.key}
      data-current={lit ? "true" : undefined}
      data-filled={props.filled ? "true" : undefined}
      className="enc-step"
      data-tone={tone}
      role="group"
      aria-label={`Step ${props.index + 1}, ${s.name}: ${s.text}. ${props.filled ? "Done." : lit ? "Current." : "Waiting."}${s.onFill === null ? "" : ` ${plainLine(s.onFill, meanings)}`}`}
      style={{ ...props.style, padding: props.narrow ? "4px 6px" : "6px 8px", display: "flex", flexDirection: "column", gap: props.narrow ? 2 : 4, overflow: "hidden", position: "absolute" }}
      onContextMenu={(e) => {
        e.preventDefault();
        store.inspect({ kind: "step", key: s.key });
      }}
      // A stop on Tab's way between the run bar and the stage (SPEC §6.12, §6.13); Enter opens its panel.
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key !== "Enter") return;
        e.stopPropagation();
        store.inspect({ kind: "step", key: s.key });
      }}
    >
      {lit && (
        <span style={{ position: "absolute", right: 6, top: 4 }} aria-hidden="true">
          <Glyph glyph={{ set: "ui", name: "lamp" }} size={props.narrow ? 16 : 20} />
        </span>
      )}
      {props.rewritten && (
        <span className="display small" data-rewritten="true" style={{ position: "absolute", right: lit ? 28 : 6, top: 4, border: "var(--stroke-hair) solid currentColor", padding: "0 4px" }}>
          REWRITTEN
        </span>
      )}
      <div className="display" style={{ fontSize: props.narrow ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1, paddingRight: lit ? 22 : 0 }}>
        {props.index + 1} {s.name}
      </div>
      <div style={{ fontSize: props.narrow ? "var(--fs-xs)" : "var(--fs-sm)", lineHeight: 1.2 }}>
        <SymbolText text={s.text} size={props.narrow ? 15 : 17} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: props.narrow ? 16 : 20 }}>
        <Rings size={s.size} placed={placed} ghost={props.ghostPlaced ?? 0} px={props.narrow ? 13 : 15} />
        {props.survived > 0 && <Ticks n={props.survived} />}
        {(props.filled || props.ghostDone) && (
          <span
            className="display"
            data-done={props.filled ? "true" : "preview"}
            data-preview={props.filled ? undefined : "true"}
            style={{ marginLeft: "auto", padding: "0 6px", border: `var(--stroke) ${props.filled ? "solid" : "dotted"} currentColor`, fontSize: props.narrow ? "var(--fs-md)" : "var(--fs-lg)", transform: `rotate(-5deg) scale(${props.filled ? stamp : 1})`, outline: "none" }}
          >
            DONE
          </span>
        )}
      </div>
      {s.onFill !== null && (
        <div data-on-fill="true" style={{ fontSize: props.narrow ? "var(--fs-2xs)" : "var(--fs-xs)", lineHeight: 1.2, borderTop: "var(--stroke-hair) solid currentColor", marginTop: "auto", paddingTop: 2, overflow: "hidden" }}>
          <Emphasis text={s.onFill} />
        </div>
      )}
    </div>
  );
}
