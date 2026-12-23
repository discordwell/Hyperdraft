// The run's introduction (intro.ts; B5.24-intro-pictured, L109): two or three pictured screens before the first fight,
// each a drawing made in code and a line or two the bible's people say there, with the villain on the last.

import { describe, expect, it } from "vitest";
import { introScreens } from "../../../../packages/shell/src/game.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { art } from "../art.tsx";
import { INTRO } from "../intro.ts";
import { ART } from "../shape.tsx";

const screens = introScreens(INTRO);
const said = screens.flatMap((s) => s.lines).map((l) => (typeof l === "string" ? { by: null, text: l } : l));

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

  it("names each speaker as the story's cast does, with the villain on the last screen", () => {
    const names = story.cast.map((c) => c.name);
    for (const l of said) expect(names).toContain(l.by);
    expect(screens.at(-1)!.lines).toContainEqual(expect.objectContaining({ by: story.cast.find((c) => c.id === story.spine.villain)?.name }));
  });

  // The owner, 2026-12-23: "There are a lot of words and they just mean nothing."
  it("is said in forty words at the most, all its screens together", () => {
    expect(said.flatMap((l) => l.text.split(/\s+/)).length).toBeLessThanOrEqual(40);
  });

  it("holds who the player is and what she is doing as the pack does", () => {
    expect(INTRO.who).toBe(game.content.intro?.who);
    expect(INTRO.doing).toBe(game.content.intro?.doing);
  });
});
