// What a foe's marks say when they are pointed at.

import { describe, expect, it } from "vitest";
import { encounterOf, traitChips } from "../table.tsx";
import { fights } from "./fights.ts";

const sentences = (tip: string): readonly string[] => tip.split(/(?<=[.!?])\s+/);

describe("a foe's marks", () => {
  // The Headsman's said "If its blow reaches your health and leaves you under 15, you are dead." at both ends of one tip (2026-12-23).
  it("say each sentence once", () => {
    const twice = fights(1).flatMap((f) => f.seen.flatMap((o) => encounterOf(o)!.enemies.flatMap((e) => {
      // What comes next turn may be said in the words of its rule.
      const all = traitChips(e).flatMap((c) => (c.glyph === "next" ? [] : sentences(c.tip)));
      return all.filter((x, i) => all.indexOf(x) !== i).map((x) => `${e.name}: ${x}`);
    })));
    expect([...new Set(twice)]).toEqual([]);
  });
});
