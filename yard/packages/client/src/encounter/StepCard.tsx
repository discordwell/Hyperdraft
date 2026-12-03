// A step card in the case band (SPEC §5.7, §4.2 `StepView`). Only the lit step
// is paper with the lamp over it; a filled one is paper with a DONE stamp;
// every other is ink with paper text, so it reads "not yet". Rings fill as
// symbols land: a ring whose token is still flying stays empty until it lands.
// A spend preview fills rings with a dotted outline and puts a dotted DONE on
// a step it would fill. `onFill` prints at the foot, after a rule line.

import type { CardSymbol, StepView } from "@yard/core";
import { SYMBOLS } from "@yard/core";
import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { useFontsIn } from "../shared/ui/fonts.ts";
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
      {s.onFill !== null && <OnFill text={s.onFill} narrow={props.narrow} size={`${props.style.width}x${props.style.height}|${props.filled}`} />}
    </div>
  );
}

/** The on-fill line's sizes, largest first. */
const ON_FILL = { wide: ["var(--fs-xs)", "11px", "10px"], narrow: ["var(--fs-2xs)", "10px"] } as const;

/**
 * A step's on-fill line at its foot, after a rule. It steps its size down to fit the room the card leaves, and past
 * the smallest it ends on whole lines with an ellipsis; the step's label and its panel hold the whole line.
 * Regression (2026-12-03, VERIFY-client-b): under a DONE stamp, "When it fills, every Jungle Buzzard flees..." ran
 * 6 px past its card's foot at 1440 and two lines past it at 1280, cut through the letters.
 */
function OnFill(props: { readonly text: string; readonly narrow: boolean; readonly size: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const fonts = useFontsIn();
  const sizes = props.narrow ? ON_FILL.narrow : ON_FILL.wide;
  const key = `${props.text}|${props.narrow}|${props.size}|${fonts}`;
  const [fit, setFit] = useState<{ readonly key: string; readonly at: number; readonly lines: number | null }>({ key: "", at: 0, lines: null });
  const now = fit.key === key ? fit : { key, at: 0, lines: null };
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return;
    if (fit.key !== key) return setFit({ key, at: 0, lines: null });
    if (now.lines !== null || el.scrollHeight <= el.clientHeight + 1) return;
    if (now.at < sizes.length - 1) return setFit({ ...now, at: now.at + 1 });
    const text = el.firstElementChild as HTMLElement | null;
    const line = parseFloat(getComputedStyle(el).lineHeight) || 12;
    const room = el.clientHeight - 2 - (text?.offsetTop ?? 0) + el.offsetTop;
    setFit({ ...now, lines: Math.max(1, Math.floor(room / line)) });
  });
  return (
    <div ref={ref} data-on-fill="true" data-fit={now.at} data-lines={now.lines ?? undefined} style={{ fontSize: sizes[now.at], lineHeight: 1.2, borderTop: "var(--stroke-hair) solid currentColor", marginTop: "auto", paddingTop: 2, overflow: "hidden", minHeight: 0 }}>
      <span style={now.lines === null ? undefined : { display: "-webkit-box", WebkitLineClamp: now.lines, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
        <Emphasis text={props.text} />
      </span>
    </div>
  );
}
