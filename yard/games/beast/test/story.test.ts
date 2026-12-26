// What the Beast's story file (bible/story.ts) has to hold: keys that name a role, Ruth's own line on the first picture, and
// the credit of every entry of the SCP Wiki that the game takes.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { IntroLine } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { TROPHIES } from "../content/relics.ts";

const fileAt = (path: string): string => readFileSync(new URL(path, import.meta.url), "utf8");

const SMALL = new Set(["the", "a", "an", "of", "and", "in", "on", "to"]);
/** A name's words, lower case: `boss-1` is boss; `kitFixed` is kit, fixed. */
const wordsOf = (key: string): readonly string[] => key.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 0 && !SMALL.has(w));

// Delve's LN12 (2026-12-08), kept as every game's rule: ids are the roles that people and facts play, so that changing the
// title or a name later is cheap. The title is read from the manifest, so that no title stands here.
it("gives no key of the story or the pack a word of the title, and no person a key with a name in it", () => {
  const title = wordsOf((JSON.parse(fileAt("../game.json")) as { readonly title: string }).title);
  expect(title.length).toBeGreaterThan(0);
  const carrying = (keys: readonly string[], words: readonly string[]) => keys.filter((k) => wordsOf(k).some((w) => words.includes(w)));
  const own = [...story.cast.map((p) => p.id), ...story.scenes.map((s) => s.key)];
  const pack = Object.values(game.content as Record<string, unknown>).flatMap((t) => (typeof t === "object" && t !== null && !Array.isArray(t) ? Object.keys(t) : []));
  expect(carrying([...own, ...pack], title)).toEqual([]);
  expect(carrying(own, story.cast.flatMap((p) => wordsOf(p.name)))).toEqual([]);
});

// Regression (2026-12-13, somebody's first run): Ruth stood unnamed in the first picture, for the pack gave that screen three
// lines and the client drew a copy of its own without hers.
it("gives each picture of the intro a line or two, and Ruth hers under her name on the first", () => {
  const screens = game.content.intro?.screens ?? [], by = (l: IntroLine): string | null => (typeof l === "string" ? null : l.by);
  expect(screens.map((s) => s.lines.length).filter((n) => n < 1 || n > 2)).toEqual([]);
  expect(screens[0]!.lines.map(by)).toContain(story.cast.find((c) => c.id === "keeper")!.name);
});

// LN198 and LN709 (2026-12-12, 2026-12-21): the licence asks for the credit of every entry the game takes.
describe("the credits", () => {
  const credits = story.strings!.filter((s) => s.path.startsWith("credits/"));

  it("name each entry by its number and title, its authors, the wiki, its page and the licence, here and in the wiki's licence file", () => {
    for (const c of credits.filter((s) => s.path.startsWith("credits/entries/"))) {
      const page = c.path.slice("credits/entries/".length);
      // SCP-2521's entry goes by its signs, for it comes for whoever writes its number down.
      const named = page === "scp-2521" ? `"●●\\|●●●●●\\|●●\\|●"` : page.startsWith("scp-") ? `"${page.toUpperCase()}" \\("[^"]+"\\)` : `"[^"]+"`;
      expect(c.text, c.path).toMatch(new RegExp(`^${named} by .+, from the SCP Wiki, page ${page}, licensed under CC BY-SA 3\\.0\\. `));
    }
    const licence = fileAt("../wiki/LICENCE.md").replace(/\s+/g, " ");
    expect(credits.filter((s) => !licence.includes(`- ${s.text}`)).map((s) => s.path)).toEqual([]);
  });

  // A number that leaves takes its line along (2026-12-24). The Shop's and the furnace's stand in no fight.
  it("have a line for every number that a thing or a trophy goes by, and for no other", () => {
    const things = Object.values(game.content.enemies).flatMap((e) => (e.name.startsWith("●") ? ["scp-2521"] : /^SCP-\d+/.exec(e.name)?.[0].toLowerCase() ?? []));
    const trophies = Object.values(TROPHIES).flatMap((t) => (t.number === undefined ? [] : [t.number.toLowerCase()]));
    const credited = credits.flatMap((s) => /^credits\/entries\/(scp-\d+)$/.exec(s.path)?.[1] ?? []);
    expect(credited.sort()).toEqual([...new Set([...things, ...trophies, "scp-261", "scp-457"])].sort());
  });
});
