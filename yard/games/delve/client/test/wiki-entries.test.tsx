// The marks the wiki's own words name (../../wiki/events.ts, ../../wiki/entries.ts) are the page's: a stop has the one the map
// draws it by, and a word's sign is one the page has. The wiki's files cannot read them: they load in plain Node.
// From yard/: node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/wiki-entries.test.tsx

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { entries } from "../../wiki/entries.ts";
import { eventKinds, events, stops } from "../../wiki/events.ts";
import { glyphs } from "../glyphs.tsx";
import { mapGlyphs } from "../grid.tsx";

describe("the wiki's marks", () => {
  it("are the map's, for every kind of stop on it", () => {
    const marks: Readonly<Record<string, string>> = mapGlyphs();
    const drawn = Object.entries(game.content.map!.kinds).map(([kind, d]) => [d.word, `glyph:${marks[kind]}`]);
    expect(drawn.length).toBeGreaterThan(4);
    expect(drawn.filter(([word, pic]) => stops.find((s) => s.name === word)?.pic !== pic)).toEqual([]);
  });

  it("are all there", () => {
    const named = [...Object.values(entries.wordSigns!), ...[...events, ...eventKinds, ...stops].flatMap((x) => (x.pic?.startsWith("glyph:") === true ? [x.pic.slice(6)] : []))];
    expect(named.filter((x) => !(x in glyphs))).toEqual([]);
  });
});
