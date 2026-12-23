// The line said over the stage as a fight opens (said.ts): the opening line of the story's scene each fight the pack
// deals plays, every word of it kept, in breaths a caption holds with its speaker's name (screen.dress: CAPTION_WORDS).
// Regression (T7 r1 verifier finding 1): no fight's line reached the screen. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/said.test.tsx

import { introLine, introScreens } from "../../../../packages/shell/src/game.ts";
import { INTRO } from "../intro.ts";
import { describe, expect, it } from "vitest";
import { CAPTION_WORDS } from "../../../../packages/shell/src/page.ts";
import { story } from "../../bible/story.ts";
import { FIGHTS, FIGHT_KEYS, fight } from "../../content/keys.ts";
import { captionBreaths, cutWithin, openingOf } from "../said.ts";

const words = (s: string): number => s.split(/\s+/).filter((w) => w !== "").length;

describe("a fight's opening line", () => {
  it("is said for every fight the pack deals whose scene opens on a spoken line, whole, within a caption's words", () => {
    const said: string[] = [];
    for (const k of FIGHT_KEYS) {
      const line = story.scenes.find((s) => s.key === FIGHTS[k].scene)?.opening;
      const got = openingOf(fight(k) as string);
      if (line === undefined || line.text === "" || line.by === "narrator") {
        expect(got, k).toEqual([]);
        continue;
      }
      said.push(k);
      expect(got.length, k).toBeGreaterThan(0);
      expect(got[0]!.by, k).not.toBeNull();
      expect(got.slice(1).every((b) => b.by === null), k).toBe(true);
      expect(got.map((b) => b.text).join(" "), k).toBe(line.text);
      for (const b of got) expect(words(b.text) + (b.by === null ? 0 : words(b.by)), `${k}: "${b.text}"`).toBeLessThanOrEqual(CAPTION_WORDS);
    }
    // The rest open on their picture alone.
    expect(said).toEqual(["a1_heelers", "a1_hangman", "a2_town", "a3_devil"]);
  });

  it("cuts a long sentence at its comma nearest the middle", () => {
    expect(cutWithin("In this country we hang horse thieves, and that goes for the iron horse.", 10)).toEqual(["In this country we hang horse thieves,", "and that goes for the iron horse."]);
    expect(captionBreaths("Clinker", "Heelers! They're going for the back wheels.")).toEqual([
      { by: "Clinker", text: "Heelers!" },
      { by: null, text: "They're going for the back wheels." },
    ]);
  });
});

// T7 r1 p1, looker-rules 2: the intro drew two pictures of the bible's three and cut the Devil's desk, so no screen
// said her name or her lot number before the losing line "Back in line, nine hundred and four." and Hard's Ear Tag.
describe("the run's introduction", () => {
  it("tells the bible's opening scene whole, in order, and the talk the act begins on after it: every line of a1-intro and a1-call on its screens, her name and her lot number among them", () => {
    const told = ["a1-intro", "a1-call"].flatMap((key) => story.scenes.find((s) => s.key === key)!.lines!);
    const said = introScreens(INTRO).flatMap((s) => s.lines.map(introLine).map((l) => l.text));
    expect(said).toEqual(told.map((l) => l.text));
    expect(introScreens(INTRO).length).toBeLessThanOrEqual(4);
    const lines = introScreens(INTRO).flatMap((s) => s.lines.map(introLine));
    expect(lines.some((l) => l.by === "Daisy" && l.text === "Daisy.")).toBe(true);
    expect(lines.some((l) => l.text.includes("lot nine hundred and four"))).toBe(true);
  });
});
