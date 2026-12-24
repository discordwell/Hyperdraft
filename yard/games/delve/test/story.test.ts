// The owner's rule on the story's names (LN12, 2026-12-08): "no identifier in code or content carries the title or the
// hook, so changing either later is cheap". Four Dollars keyed its hook object `four-dollars` and its hook spread into
// everything; delve's first story encoding (T2 round 1, draft-3) keyed its facts by the hook's words. This reads the
// title from the manifest, so it names no title itself, and fails on any key of the bible or the pack that carries one
// of its words. The title is the hook's key words (docs/yard/delve/story/synthesis.md, section 2), so they guard both.
// ADDENDUM-18 (2026-12-20; LN670): the title became the game's id as a word. A word of the title that is the id's is
// the id's where a key starts with it (`delve_wolf`): the id stays when the title changes. Anywhere else in a key it is
// the title's.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";

const manifest = JSON.parse(readFileSync(new URL("../game.json", import.meta.url), "utf8")) as { readonly id: string; readonly title: string };

const SMALL = new Set(["the", "a", "an", "of", "and", "in", "on", "to"]);

/** A name's words, lower case: `boss-1.harm` is boss, harm; `kitFixed` is kit, fixed. */
const wordsOf = (key: string): readonly string[] =>
  key.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 0);

/** Every key the bible gives a thing: people, facts, scenes, groups, objects, the kit's kinds, dated events. */
function bibleKeys(): readonly string[] {
  return [
    ...story.cast.map((p) => p.id),
    ...story.facts.map((f) => f.id),
    ...story.scenes.flatMap((s) => [s.key, ...(s.group === undefined ? [] : [s.group])]),
    ...story.objects.map((o) => o.id),
    ...story.pictures.map((p) => p.key),
    ...(story.collectible?.kinds ?? []),
    ...Object.keys(story.chronology?.events ?? {}),
  ];
}

/** Every key of the pack's content tables (cards, enemies, cases, people, and any table a later stage adds). */
function contentKeys(): readonly string[] {
  return Object.values(game.content as Record<string, unknown>).flatMap((table) =>
    typeof table === "object" && table !== null && !Array.isArray(table) ? Object.keys(table) : [],
  );
}

// 2026-12-23, as asked: "a story that is invisible". The bible keeps every line as the reason nobody says.
describe("the story nobody says", () => {
  const cases = Object.values(game.content.cases);

  it("opens and closes every fight of the three acts in silence, but for one line of the Mason's and one of the King's", () => {
    expect(cases.filter((c) => c.opening !== null).map((c) => [c.name, c.opening!.who.by, c.opening!.says])).toEqual([
      ["The Mason", "enemy", "This stair comes up under your house."],
      // Whichever of his three ways he comes (content/act3/ways.ts).
      ...["The King", "The King in His House", "The King in Gold"].map((name) => [name, "enemy", "You’re building on my roof."]),
    ]);
    expect(cases.filter((c) => c.told !== undefined).map((c) => c.name)).toEqual([]);
  });
});

describe("the story's names (LN12)", () => {
  const title = wordsOf(manifest.title).filter((w) => !SMALL.has(w));
  const id = wordsOf(manifest.id);

  it("reads a title of its own from the manifest", () => {
    expect(title.length).toBeGreaterThan(0);
  });

  it("gives no key of the bible or the pack a word of the title, but the id's at a key's start", () => {
    const carrying = [...bibleKeys(), ...contentKeys()].filter((k) => wordsOf(k).some((w, i) => title.includes(w) && !(i === 0 && id.includes(w))));
    expect(carrying).toEqual([]);
  });
});

// LN12 and LN14 (7): the hook sentence has one home a page can read, beside the title, through the one manifest reader.
// Round 1 left it in prose alone, and the manifest refused any key it did not know.
describe("the hook's home (LN12)", () => {
  it("is the manifest, beside the title, with the short shelf description", () => {
    const m = readManifest("delve");
    expect(m.title).toBe(manifest.title);
    expect(m.hook).toContain("*somebody*");
  });
});
