// The story's names and its promises that a test can hold (T2's synthesis). Ids are the roles people and facts play,
// never their names, and no identifier in the bible carries the title or the hook, so changing either later is cheap
// (delve's LN12, the owner, 2026-12-08, kept as every game's rule). This reads the title from the manifest, so it names
// no title itself.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { linesOf } from "../../../packages/lint/src/story/index.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";

const manifest = JSON.parse(readFileSync(new URL("../game.json", import.meta.url), "utf8")) as { readonly title: string; readonly hook?: string };
const ownerWords = JSON.parse(readFileSync(new URL("../bible/owner-words.json", import.meta.url), "utf8")) as readonly { readonly text: string; readonly said: string }[];

// WORDS rule 10: a line the owner worded is kept as he wrote it, as a line of its own, so the cold read knows it his.
describe("the owner's words", () => {
  const shown = new Set([...story.scenes.flatMap((s) => linesOf(s).map((l) => l.text)), ...(story.strings ?? []).map((t) => t.text)]);

  it("puts every one of them on a screen exactly as he wrote it", () => {
    expect(ownerWords.filter((w) => !shown.has(w.text)).map((w) => w.text)).toEqual([]);
  });

  it("tells the opening of 2026-12-23 in three captions, and what the Devil says under them", () => {
    const intro = story.scenes.find((s) => s.slot === "intro")!.lines!;
    expect(intro.map((l) => [l.by, l.text])).toEqual([
      ["narrator", "You are a cow and you were eaten by the worst fucking people in the world."],
      ["narrator", "And so you were sent to Human Hell."],
      ["villain", "Now, what am I going to do with you?"],
      ["narrator", "And then you stole a train."],
      ["villain", "That's my engine, ma'am. Step down, and we'll say no more about it."],
    ]);
  });
});

// 2026-12-23, the owner: Hell is a throwaway joke of the opening, and the rest of the game is a western. So its words stand
// on the opening's pages and in his own line for a new driver, and nowhere else a player reads.
describe("Hell", () => {
  const HELL = /\bhell\b|\bdamned\b|\bslaughterhouse|\bunderworld\b|\bimps?\b/i;
  /** Every text of a thing, however deep, with where it stands. */
  const texts = (x: unknown, at: string): readonly (readonly [string, string])[] =>
    typeof x === "string" ? [[at, x]] : typeof x === "object" && x !== null ? Object.entries(x).flatMap(([k, v]) => texts(v, `${at}/${k}`)) : [];

  it("is named by the opening and the stoker's first line alone, in the story, the pack and the game's own card", () => {
    const said = [
      ...story.scenes.flatMap((s) => [[`${s.key}/title`, s.title] as const, ...linesOf(s).map((l) => [s.key, l.text] as const)]),
      ...(story.strings ?? []).map((t) => [t.path, t.text] as const),
      ...story.cast.map((c) => [`cast/${c.id}`, c.name] as const),
      ...texts(game.content, "pack").filter(([, t]) => t.includes(" ")),
      ["hook", manifest.hook ?? ""] as const,
    ];
    expect([...new Set(said.filter(([, t]) => HELL.test(t)).map(([at]) => at.replace(/^pack\/.*/, "pack")))]).toEqual(["a1-intro/title", "a1-intro", "a1-switch", "pack"]);
    const packed = texts(game.content, "pack").filter(([, t]) => t.includes(" ") && HELL.test(t)).map(([, t]) => t);
    expect(new Set(packed)).toEqual(new Set(["Keep the boiler hot, pick up damned souls, and don't stop for anything."]));
  });
});

// LN220: each act's own boss is his, by his names, in his order, and the last act ends on the villain himself, whichever way he fights.
describe("the bosses", () => {
  it("are first the Hangman Express, the Company Town and the Devil Himself, and nobody but the Devil in the last act", () => {
    const own = [1, 2, 3].map((act) => story.spine.bosses.find((b) => b.act === act)!);
    expect(own.map((b) => story.scenes.find((s) => s.key === b.scene)!.title)).toEqual(["The Hangman Express", "The Company Town", "The Devil Himself"]);
    expect(new Set(story.spine.bosses.filter((b) => b.act === 3).map((b) => b.boss))).toEqual(new Set([story.spine.villain]));
  });
});
