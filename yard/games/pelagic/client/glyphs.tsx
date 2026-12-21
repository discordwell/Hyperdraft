import type { GlyphSet } from "../../../packages/shell/src/game.ts";
import { marks } from "../skin/marks.ts";
import { terms } from "../wiki/terms.ts";
import { GLYPHS, type GlyphName } from "./shape.tsx";

const names = new Map<string, string>(terms.terms.map(t => [t.id, t.name]));
const term: Partial<Record<GlyphName, string>> = {
  hidden: "dark", bite: "marens-bite", fall: "the-fall", gang: "gang-page", tend: "tend-order",
};
const words: Partial<Record<GlyphName, string>> = {
  generic: "Any mana", health: "Health", depth: "Depth", map: "Map", block: "Block", dies: "Dies",
  "stop-fight": "Fight", "stop-hard": "Hard fight", "stop-shop": "Shop", "stop-last": "Boss",
};

function glyph(id: GlyphName) {
  const key = term[id] ?? id.replace(/^stop-/, "");
  const title = names.get(key) ?? words[id] ?? id;
  return { svg: marks[id], title: title.charAt(0).toUpperCase() + title.slice(1) };
}

export const glyphs: GlyphSet = {
  ...Object.fromEntries(GLYPHS.map(id => [id, glyph(id)])),
  unread: glyph("hidden"),
  left: { svg: marks.left, title: "Left behind" },
  waits: { svg: marks.waits, title: "Waiting" },
};
