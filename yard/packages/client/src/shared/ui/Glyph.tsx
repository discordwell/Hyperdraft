// A code-drawn glyph from the skin's tables (SPEC §9.5), in the current colour.

import type { CardSymbol } from "@yard/core";
import type { GlyphPath, UiGlyph } from "../theme/glyphs.ts";
import { symbolGlyphs, uiGlyphs } from "../theme/glyphs.ts";

// The combat screen's intents and statuses are drawn from its one symbol table (theme/symbols.ts, ui/Sym.tsx).
export type GlyphName = { readonly set: "symbol"; readonly name: CardSymbol } | { readonly set: "ui"; readonly name: UiGlyph };

function pathOf(g: GlyphName): GlyphPath {
  return g.set === "symbol" ? symbolGlyphs[g.name] : uiGlyphs[g.name];
}

export function Glyph(props: { readonly glyph: GlyphName; readonly size?: number; readonly title?: string }) {
  const size = props.size ?? 18;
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
export function Symbols(props: { readonly symbols: readonly CardSymbol[]; readonly size?: number; readonly gap?: number }) {
  return (
    <span className="symbols" style={{ display: "inline-flex", gap: props.gap ?? 2 }} aria-label={props.symbols.join(" ")}>
      {props.symbols.map((s, i) => (
        <Glyph key={i} glyph={{ set: "symbol", name: s }} size={props.size ?? 18} title={s} />
      ))}
    </span>
  );
}
