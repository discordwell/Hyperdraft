// A glyph from the game's table (game.ts `GlyphSet`): an SVG body drawn in a 24-unit box in the current colour, its
// name a tooltip's title and, in label mode, printed under it. A name the table lacks draws a dashed box and is counted
// as an error, so a missing glyph is seen, never a blank.

import type { CSSProperties } from "react";
import { useStore } from "../app/context.tsx";

/** Glyph names the table lacked, for `__yard.errors()`. */
export const glyphErrors: string[] = [];

const MISSING = '<rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2"/>';

export function Glyph(props: { readonly name: string; readonly size?: number; readonly title?: string; readonly style?: CSSProperties }) {
  const glyph = useStore().game.glyphs[props.name];
  const size = props.size ?? 18;
  if (glyph === undefined && !glyphErrors.includes(props.name)) glyphErrors.push(`no glyph "${props.name}"`);
  const title = props.title ?? glyph?.title;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role={title === undefined ? "presentation" : "img"}
      aria-label={title}
      data-glyph={props.name}
      style={{ verticalAlign: "middle", flex: "none", overflow: "visible", ...props.style }}
      dangerouslySetInnerHTML={{ __html: glyph?.svg ?? MISSING }}
    />
  );
}

/** The most one can have of a thing: its glyph small in the outline of a large one, room for more of it (theme/css.ts draws the outline). Nothing where the table lacks it. */
export function MostGlyph(props: { readonly name: string; readonly size: number }) {
  const glyph = useStore().game.glyphs[props.name];
  if (glyph === undefined) return null;
  return <svg width={props.size} height={props.size} viewBox="0 0 24 24" role="presentation" data-glyph={props.name} data-most="" style={{ verticalAlign: "middle", flex: "none", overflow: "visible" }} dangerouslySetInnerHTML={{ __html: `<g>${glyph.svg}</g><g transform="translate(5.8 5.8) scale(0.52)">${glyph.svg}</g>` }} />;
}

/** A glyph's title as the game names it, or the name itself. */
export function useGlyphTitle(name: string): string {
  return useStore().game.glyphs[name]?.title ?? name;
}
