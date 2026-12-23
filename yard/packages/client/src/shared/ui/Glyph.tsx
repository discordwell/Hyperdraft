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

/** One symbol that does not count now: faint, with a stroke through it. */
export function StruckSymbol(props: { readonly name: CardSymbol; readonly size?: number }) {
  const size = props.size ?? 18;
  return (
    <span data-struck={props.name} role="img" aria-label={`${props.name}, dead this turn`} style={{ position: "relative", display: "inline-flex", flex: "none" }}>
      <span style={{ display: "inline-flex", opacity: 0.4 }}>
        <Glyph glyph={{ set: "symbol", name: props.name }} size={size} />
      </span>
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
        <path d="M3 21 L21 3" style={{ stroke: "var(--hot)", strokeWidth: 3.4, strokeLinecap: "round" }} />
      </svg>
    </span>
  );
}

/**
 * A row of symbol glyphs, each with its name for screen readers; the ones a room's rule does not count now after them,
 * struck. `was`: the symbols the card shows now, when this is its upgrade's foot, so the ones it gains are marked new.
 */
export function Symbols(props: { readonly symbols: readonly CardSymbol[]; readonly struck?: readonly CardSymbol[] | undefined; readonly was?: readonly CardSymbol[] | undefined; readonly size?: number; readonly gap?: number; /** Those the open step takes: each on yellow. */ readonly lit?: ReadonlySet<CardSymbol> | undefined }) {
  const had = [...(props.was ?? props.symbols)];
  const gained = props.symbols.map((s) => {
    const at = had.indexOf(s);
    if (at >= 0) had.splice(at, 1);
    return at < 0;
  });
  return (
    <span className="symbols" style={{ display: "inline-flex", gap: props.gap ?? 2 }} aria-label={props.symbols.join(" ")}>
      {props.symbols.map((s, i) => {
        const plain = <Glyph key={i} glyph={{ set: "symbol", name: s }} size={props.size ?? 18} title={s} />;
        const glyph = props.lit?.has(s) !== true ? plain : (
          <span key={i} className="sym-lit" data-lit={s}>
            {plain}
          </span>
        );
        return gained[i] === true ? (
          <mark key={i} className="up-new" data-up="symbol" style={{ display: "inline-flex" }}>
            {glyph}
          </mark>
        ) : (
          glyph
        );
      })}
      {props.struck?.map((s, i) => (
        <StruckSymbol key={`struck-${i}`} name={s} size={props.size ?? 18} />
      ))}
    </span>
  );
}
