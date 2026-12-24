import type { ReactNode } from "react";

/**
 * Drawn under a tooltip's words (a pattern as glyphs, a list). `key` says when it changed, so an open tooltip redraws it.
 * `wide`: how wide the explanation may stand for it, where its rows want a line each and the words' own width breaks them,
 * in px at a sentence of 14 (`asWide` in Tip.tsx). In a file of its own, since ../game.ts reads it too, and a project that
 * compiles no page cannot read a .tsx.
 */
export type TipExtra = { readonly key: string; readonly node: ReactNode; readonly wide?: number };
