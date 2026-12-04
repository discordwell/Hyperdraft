// A code-drawn glyph from the skin's tables (SPEC §9.5), in the current colour.

import type { CardSymbol, StatusId } from "@yard/core";
import type { GlyphPath, IntentGlyph, UiGlyph } from "../theme/glyphs.ts";
import { intentGlyphs, symbolGlyphs, uiGlyphs } from "../theme/glyphs.ts";
import { STATUS_SYMBOL } from "../theme/symbols.ts";
import { Sym } from "./Sym.tsx";

export type GlyphName =
  | { readonly set: "symbol"; readonly name: CardSymbol }
  | { readonly set: "status"; readonly name: StatusId }
  | { readonly set: "intent"; readonly name: IntentGlyph }
  | { readonly set: "ui"; readonly name: UiGlyph };

function pathOf(g: Exclude<GlyphName, { readonly set: "status" }>): GlyphPath {
  switch (g.set) {
    case "symbol":
      return symbolGlyphs[g.name];
    case "intent":
      return intentGlyphs[g.name];
    case "ui":
      return uiGlyphs[g.name];
  }
}

export function Glyph(props: { readonly glyph: GlyphName; readonly size?: number; readonly title?: string }) {
  const size = props.size ?? 18;
  // A status is drawn from the combat screen's one symbol table (theme/symbols.ts), as its chips draw it.
  if (props.glyph.set === "status") return <Sym name={STATUS_SYMBOL[props.glyph.name]} size={size} {...(props.title === undefined ? {} : { label: props.title })} style={{ verticalAlign: "middle" }} />;
  const p = pathOf(props.glyph);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role={props.title === undefined ? "presentation" : "img"} aria-label={props.title} style={{ verticalAlign: "middle", flex: "none" }}>
      {p.solid !== undefined ? (
        <path d={p.solid} fill="currentColor" fillRule="evenodd" />
      ) : (
        <path d={p.d} fill={p.fill === true ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

/** A row of symbol glyphs, each with its name for screen readers. */
export function Symbols(props: { readonly symbols: readonly CardSymbol[]; readonly size?: number }) {
  return (
    <span className="symbols" style={{ display: "inline-flex", gap: 2 }} aria-label={props.symbols.join(" ")}>
      {props.symbols.map((s, i) => (
        <Glyph key={i} glyph={{ set: "symbol", name: s }} size={props.size ?? 18} title={s} />
      ))}
    </span>
  );
}
