// The story's names. The synthesis's rule (T2): ids are the roles people and facts play, never their names, and no
// identifier in code or content carries the title or the hook, so changing either later is cheap (delve's LN12, the
// owner, 2026-12-08, kept as every game's rule). This reads the title from the manifest, so it names no title itself,
// and fails on any key of the bible or the pack that carries one of its words, or a cast member's name.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";

const manifest = JSON.parse(readFileSync(new URL("../game.json", import.meta.url), "utf8")) as { readonly title: string };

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

describe("the story's names", () => {
  const title = wordsOf(manifest.title).filter((w) => !SMALL.has(w));

  it("reads a title of its own from the manifest", () => {
    expect(title.length).toBeGreaterThan(0);
  });

  it("gives no key of the bible or the pack a word of the title", () => {
    const carrying = [...bibleKeys(), ...contentKeys()].filter((k) => wordsOf(k).some((w) => title.includes(w)));
    expect(carrying).toEqual([]);
  });

  it("keys the cast by role, never by a person's name", () => {
    const names = story.cast.flatMap((p) => wordsOf(p.name).filter((w) => !SMALL.has(w)));
    const carrying = bibleKeys().filter((k) => wordsOf(k).some((w) => names.includes(w)));
    expect(carrying).toEqual([]);
  });
});

describe("the hook's home", () => {
  it("is the manifest, beside the title, as one sentence", () => {
    const m = readManifest("beast");
    expect(m.title).toBe(manifest.title);
    expect(m.hook).toMatch(/^[A-Z][^.]*\.$/);
  });
});

// The loss is the one place the joke turns on the Beast: his cell has never had a lock, and now it has (section 8).
describe("the loss", () => {
  it("is in the bible's strings as story text, so the words checks read it", () => {
    const loss = (story.strings ?? []).filter((s) => s.path.startsWith("loss/"));
    expect(loss.map((s) => s.story)).toEqual([true, true]);
  });
});
