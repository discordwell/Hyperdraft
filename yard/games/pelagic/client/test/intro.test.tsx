// The run's introduction (intro.ts; B5.24-intro-pictured, L109): two or three pictured screens before the first fight,
// each a drawing made in code and a line or two the bible's people say there, said as they say it, with the villain
// on the last. Held to WORDS.md as the bible is (LN494, LN2061a: plain lines, and fewer of them than the bible's scene).

import { describe, expect, it } from "vitest";
import { introScreens } from "../../../../packages/shell/src/game.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { art } from "../art.tsx";
import { BEGUN, HOME, INTRO, SAID } from "../intro.ts";
import { ART } from "../shape.tsx";

const screens = introScreens(INTRO);
const wordsIn = (s: string): number => s.split(/\s+/).filter(Boolean).length;
const sentences = (s: string): string[] => s.split(/(?<=[.!?])\s+/).filter(Boolean);
const scene = (key: string) => story.scenes.find((s) => s.key === key);

describe("the intro", () => {
  it("is two or three screens, each a picture of its own and a line or two", () => {
    expect(INTRO.screens).toBeDefined();
    expect(screens.length).toBeGreaterThanOrEqual(2);
    expect(screens.length).toBeLessThanOrEqual(3);
    screens.forEach((s, i) => {
      expect(s.picture).toBe(ART.intro(i + 1));
      expect(s.lines.length).toBeGreaterThanOrEqual(1);
      expect(s.lines.length).toBeLessThanOrEqual(3);
    });
  });

  it("draws every picture, made in code (LN2038)", () => {
    for (const s of screens) {
      const drawn = art.picture(s.picture!) ?? art.standIn(s.picture!)({ w: 1672, h: 941 });
      expect(drawn, s.picture!).toMatch(/^<svg|^data:|^blob:|^\//);
    }
  });

  it("says each line as its speaker says it in the bible", () => {
    const off = [...SAID, BEGUN[2], BEGUN[3], HOME].flat().flatMap((s) => {
      const said = (scene(s.scene)?.lines ?? []).filter((l) => l.by === s.by).flatMap((l) => sentences(l.text));
      return sentences(s.text)
        .filter((x) => !said.includes(x))
        .map((x) => `${s.by} in ${s.scene}: "${x}"`);
    });
    expect(off).toEqual([]);
  });

  it("names each speaker as the story's cast does, with the villain on the last screen", () => {
    const cast = new Map(story.cast.map((c) => [c.id, c.name]));
    SAID.flat().forEach((s) => expect(cast.has(s.by), s.by).toBe(true));
    const last = screens.at(-1)!.lines.flatMap((l) => (typeof l === "string" ? [] : [l.by]));
    const villain = story.spine.villain;
    expect(villain).not.toBeNull();
    expect(last).toContain(cast.get(villain ?? ""));
  });

  it("is said in fewer words than the bible's opening scene, each line plain (LN494, LN2045)", () => {
    const told = screens.flatMap((s) => s.lines).map((l) => (typeof l === "string" ? l : l.text));
    const bible = (scene("a1-intro")?.lines ?? []).map((l) => l.text);
    expect(told.reduce((n, l) => n + wordsIn(l), 0)).toBeLessThan(bible.reduce((n, l) => n + wordsIn(l), 0));
    expect(told.filter((l) => (l.match(/\band\b/g) ?? []).length > 1)).toEqual([]);
  });

  it("holds who the player is and what she is doing as the pack does", () => {
    expect(INTRO.who).toBe(game.content.intro?.who);
    expect(INTRO.doing).toBe(game.content.intro?.doing);
  });
});
