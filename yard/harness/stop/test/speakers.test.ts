// Who says a line the cast does not name, on the stop page's telling (BRIEF 5.22; WORDS.md rule 7: nothing of the
// workshop reaches a page the owner reads). The first game's page read "Someone" for 34 lines by people its cast does not
// name, and a note under the box quoted each one's workshop id ("road_kid", "harbor_cop"). Each is now shown by the
// words the game itself gives them (a line's own words for its speaker, the scene's words over their picture, the game's
// name for them), else by where they first speak, and the ids are in the maintainer's part.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { storyHeadOf, toldOf } from "../story.ts";
import { writeStopPage } from "../write.ts";
import { HARNESS, runAtStop } from "./fixture.ts";

describe("the first game's telling", () => {
  it("shows no line by Someone and no workshop id of a speaker; each id is in the maintainer's part", async () => {
    const m = readManifest("four-dollars");
    const t = (await storyHeadOf(m, m.id, 2, 0)).head.told;
    if ("missing" in t) throw new Error(t.missing);
    const lines = t.text.split("\n");
    expect(lines.filter((l) => /^ {2}Someone\b/.test(l))).toEqual([]);
    expect(t.speakers.length).toBeGreaterThan(20);
    // A workshop id ("road_kid") is in no line; an id that is also the game's word for them ("super") is its word.
    for (const s of t.speakers) {
      if (s.id.includes("_")) expect(t.text, s.id).not.toContain(s.id);
      expect(lines.some((l) => l.startsWith(`  ${s.shown}`))).toBe(true);
    }
    // The game's own words, where it has them: the scene's over the picture, the game's name for a voice, a line's own.
    const by = new Map(t.speakers.map((s) => [s.id, s]));
    expect(by.get("super")).toMatchObject({ shown: "The super", from: "the scene's words" });
    expect(by.get("landlady")).toMatchObject({ shown: "The landlady", from: "the game's name" });
    expect(by.get("the dock boss")).toMatchObject({ shown: "The dock boss", from: "the line's own words" });
    expect(by.get("night_man")).toMatchObject({ shown: "A night man", from: "the scene's words" });
    // Else by where they first speak: the road kid speaks in three scenes, first at the water tower.
    expect(by.get("road_kid")).toMatchObject({ shown: "A voice", from: "where they speak" });
    expect(lines.filter((l) => l.startsWith("  The voice from Chalk on the Water Tower: ")).length).toBe(2);

    const f = runAtStop(2, { game: "four-dollars" });
    try {
      const html = readFileSync((await writeStopPage({ dir: f.dir, n: 2, now: "2026-12-10T13:00:00.000Z", harness: HARNESS, manifest: m, runs: [] })).file, "utf8");
      const part = (id: string) => html.slice(html.indexOf(`<section id="${id}">`), html.indexOf("</section>", html.indexOf(`<section id="${id}">`)));
      expect(part("told")).not.toContain("road_kid");
      expect(part("told")).not.toContain("Not shown with a name");
      expect(part("maintainer")).toContain("road_kid");
      expect(part("maintainer")).toContain("harbor_cop");
    } finally {
      f.remove();
    }
  }, 120_000);
});

describe("a planted telling", () => {
  const scene = (key: string, day: number, title: string, lines: readonly { by: string; text: string }[], shows?: readonly { picture: string; as?: string }[]) => ({ key, act: 1, day, slot: "pool", title, lines, ...(shows ? { shows } : {}) });
  const bible = {
    spine: { villain: null },
    cast: [{ id: "p-keeper", name: "the Keeper", role: "detective" }],
    pictures: [{ key: "person.p-guard", members: ["the gate guard"] }],
    scenes: [
      scene("k-1", 1, "The Tower Door", [{ by: "p-stranger", text: "Nobody comes up here." }, { by: "p-other", text: "Except us." }]),
      scene("k-2", 2, "The Gate", [{ by: "p-guard", text: "Halt." }, { by: "the ferryman", text: "Two coins." }], [{ picture: "person.p-guard" }]),
      scene("k-3", 3, "The Roof", [{ by: "p-stranger", text: "Back again." }, { by: "p-cook", text: "Soup's on." }]),
    ],
  };
  const t = toldOf({ title: "The Lamp" }, bible as never, new Map(), "x", { people: { "p-cook": { name: "The cook" } } });
  if ("missing" in t) throw new Error(t.missing);

  it("names each by the game's words, else by where they first speak, and keeps the ids out of the text", () => {
    const lines = t.text.split("\n");
    for (const l of ["  A voice: Nobody comes up here.", "  Another voice: Except us.", "  The gate guard: Halt.", "  The ferryman: Two coins.", "  The voice from The Tower Door: Back again.", "  The cook: Soup's on."]) expect(lines).toContain(l);
    for (const id of ["p-stranger", "p-other", "p-guard", "p-cook"]) expect(t.text).not.toContain(id);
    expect(t.speakers.map((s) => [s.id, s.shown, s.from])).toEqual([
      ["p-stranger", "A voice", "where they speak"],
      ["p-other", "Another voice", "where they speak"],
      ["p-guard", "The gate guard", "the scene's words"],
      ["the ferryman", "The ferryman", "the line's own words"],
      ["p-cook", "The cook", "the game's name"],
    ]);
  });
});
