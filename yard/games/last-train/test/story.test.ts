// The words the owner gave, where a player reads them.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { linesOf } from "../../../packages/lint/src/story/index.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import { story } from "../bible/story.ts";
import { INTRO } from "../client/intro.ts";
import { game } from "../content/index.ts";
import { FIGHTS, FIGHT_KEYS, fight } from "../content/keys.ts";

const manifest = JSON.parse(readFileSync(new URL("../game.json", import.meta.url), "utf8")) as { readonly title: string; readonly hook?: string };
const ownerWords = JSON.parse(readFileSync(new URL("../bible/owner-words.json", import.meta.url), "utf8")) as readonly { readonly text: string; readonly said: string }[];

// The owner: a line he worded is kept as he wrote it, as a line of its own.
describe("the owner's words", () => {
  const shown = new Set([...story.scenes.flatMap((s) => linesOf(s).map((l) => l.text)), ...(story.strings ?? []).map((t) => t.text)]);

  it("puts every one of them on a screen exactly as he wrote it", () => {
    expect(ownerWords.filter((w) => !shown.has(w.text)).map((w) => w.text)).toEqual([]);
  });

  // The opening of 2026-12-27: his lines in his order, and a picture for each step from the hamburger to the stolen engine.
  it("tells the opening in seven pictures, each step from the hamburger to the stolen engine", () => {
    const intro = story.scenes.find((s) => s.slot === "intro")!.lines!;
    expect(intro.filter((l) => l.when !== undefined)).toHaveLength(INTRO.screens!.length);
    expect(INTRO.screens!.map((s) => s.lines.map(introLine).map((l) => (l.by === null ? l.text : `${l.by}: ${l.text}`)))).toEqual([
      ["You are a cow and you were eaten by the worst fucking people in the world."],
      ["The Devil: You're in hell. Human Hell, to be precise. Cow Heaven was too crowded and, well, you are what you eat.", "The Devil: Though in your case it's kinda the other way round.", "The Devil: Now, what am I going to do with you?"],
      ["Daisy: Hey big guy. Wanna blow this popsicle stand?"],
      ["Clinker: Do you have any idea how hard it is working 996?", "Clinker: As a dom?", "Clinker: I wanna eat grass and smoke weed, not be forced to learn about the politics of Napoleonic-era Sweden and what a Touhou is!"],
      [],
      ["And then you stole a train.", "The man with the watch: Nobody's in the shed from 2:14 to 2:16. We've timed it."],
      ["The Devil: That's my engine, ma'am. Step down, and we'll say no more about it."],
    ]);
  });
});

// The owner, 23 December: Hell is a throwaway joke of the opening, and the rest of the game is a western. So its words stand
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

// The owner, LN220: each act's own boss, by his names, in his order, and the last act ends on the villain himself, whichever way he fights.
describe("the bosses", () => {
  it("are first the Hangman Express, the Company Town and the Devil Himself, and nobody but the Devil in the last act", () => {
    const own = [1, 2, 3].map((act) => story.spine.bosses.find((b) => b.act === act)!);
    expect(own.map((b) => story.scenes.find((s) => s.key === b.scene)!.title)).toEqual(["The Hangman Express", "The Company Town", "The Devil Himself"]);
    expect(new Set(story.spine.bosses.filter((b) => b.act === 3).map((b) => b.boss))).toEqual(new Set([story.spine.villain]));
  });
});

// The owner, LN304, LN308, LN310 and LN313: CowTrain is the railway and CowTrans has the roads and rails, and both are named
// in play, not on the title alone: CowTrans by the first fight every run meets.
it("CowTrain and CowTrans are each named in Act 1, and CowTrans as the first fight opens", () => {
  const act1 = story.scenes.filter((s) => s.act === 1).flatMap((s) => linesOf(s).map((l) => l.text)).join("\n");
  expect(act1).toMatch(/\bCowTrain\b/);
  expect(act1).toMatch(/\bCowTrans\b/);
  const first = FIGHT_KEYS.find((k) => fight(k) === game.content.acts[0].coldOpens[0])!;
  expect(story.scenes.find((s) => s.key === FIGHTS[first].scene)!.opening!.text).toMatch(/\bCowTrans\b/);
});
