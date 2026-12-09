// What a card's rules text marks (game.ts `CardFace.text`): each keyword the game defines (`GameWords.keywords`)
// prints in small caps with its meaning a tooltip away, and each `{glyph:<name>}` is drawn as the game's glyph, its
// title the tooltip. Pure, so a test reads it without a browser.

export type Keyword = { readonly name: string; readonly meaning: string };

export type TextPart =
  | { readonly t: "text"; readonly text: string }
  | { readonly t: "keyword"; readonly text: string; readonly keyword: Keyword }
  | { readonly t: "glyph"; readonly name: string };

const GLYPH = /\{glyph:([a-z0-9][a-z0-9-]*)\}/g;

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The keywords in a run of text, leftmost first and longest first where two start together, never overlapping. */
export function keywordsIn(text: string, keywords: Readonly<Record<string, string>>): { readonly start: number; readonly end: number; readonly keyword: Keyword }[] {
  const hits: { start: number; end: number; keyword: Keyword }[] = [];
  const names = Object.keys(keywords).sort((a, b) => b.length - a.length);
  for (const name of names) {
    // A word on its own, any case, with a plural s.
    const re = new RegExp(`(?<![\\w-])${escape(name)}s?(?![\\w-])`, "gi");
    for (const m of text.matchAll(re)) {
      const start = m.index;
      const end = start + m[0].length;
      if (hits.some((h) => start < h.end && h.start < end)) continue;
      hits.push({ start, end, keyword: { name, meaning: keywords[name]! } });
    }
  }
  return hits.sort((a, b) => a.start - b.start);
}

/** Rules text as parts to draw: plain runs, keywords and glyphs, in reading order. */
export function textParts(text: string, keywords: Readonly<Record<string, string>>): TextPart[] {
  const out: TextPart[] = [];
  let at = 0;
  for (const m of text.matchAll(GLYPH)) {
    out.push(...wordParts(text.slice(at, m.index), keywords));
    out.push({ t: "glyph", name: m[1]! });
    at = m.index + m[0].length;
  }
  out.push(...wordParts(text.slice(at), keywords));
  return out;
}

function wordParts(text: string, keywords: Readonly<Record<string, string>>): TextPart[] {
  const out: TextPart[] = [];
  let at = 0;
  for (const h of keywordsIn(text, keywords)) {
    if (h.start > at) out.push({ t: "text", text: text.slice(at, h.start) });
    out.push({ t: "keyword", text: text.slice(h.start, h.end), keyword: h.keyword });
    at = h.end;
  }
  if (at < text.length) out.push({ t: "text", text: text.slice(at) });
  return out;
}

/** The text as a screen reader and a word count read it: each glyph by its title. */
export function plainText(text: string, title: (glyph: string) => string): string {
  return text.replace(GLYPH, (_, name: string) => title(name));
}
