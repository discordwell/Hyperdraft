import type { GlyphSet } from "../../../packages/shell/src/game.ts";
import { marks } from "../skin/marks.ts";
import { terms } from "../wiki/terms.ts";
import { GLYPHS, type GlyphName } from "./shape.tsx";

const names = new Map<string, string>(terms.terms.map(t => [t.id, t.name]));
const term: Partial<Record<GlyphName, string>> = {
  fall: "the-fall", stones: "mana-stones",
};
const words: Partial<Record<GlyphName, string>> = {
  "glow-drift": "Glow or Drift", "glow-heat": "Glow or Heat", "drift-heat": "Drift or Heat", "any-colour": "Any colour", generic: "Any mana", hidden: "Not known", health: "Health", depth: "Depth", map: "Map", gang: "The Gang", dies: "Dies", draws: "Cards to draw", round: "Round",
  circles: "Circles", hunts: "Hunts", frenzies: "Frenzies", wakes: "Wakes", sword: "His sword", lamp: "Her light", clasp: "Her arms", air: "Goes up for air",
  crowd: "Your followers", biggest: "Your biggest", smallest: "Your smallest", away: "Swims away", life: "Its health", ring: "Its ring", dive: "Dives",
  "stop-fight": "Fight", "stop-hard": "Hard fight", "stop-shop": "Shop", "stop-last": "Boss",
};

function glyph(id: GlyphName) {
  const key = term[id] ?? id.replace(/^stop-/, "");
  // A term that takes a number is named without it: the number stands beside the mark.
  const title = (names.get(key) ?? words[id] ?? id).replace(/ N$/, "");
  return { svg: marks[id], title: title.charAt(0).toUpperCase() + title.slice(1) };
}

export const glyphs: GlyphSet = {
  ...Object.fromEntries(GLYPHS.map(id => [id, glyph(id)])),
  unread: glyph("dark"),
  // The shell's name for the money of a run (kept/Kept.tsx).
  gold: glyph("catch"),
  left: { svg: marks.left, title: "Left behind" },
  waits: { svg: marks.waits, title: "Waiting" },
};
