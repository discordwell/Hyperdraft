// The bible's numbers are the game's. Her Mark 4d (item 4) found the bible's seams healing 80% on Hard where rule 186
// and the content heal 90%, and its Act 1 optional pays at 15 gold and a heal of 5 where the one tuning pays 10 and 3;
// nothing held the bible's numbers to the content, so the integrator's plants of both stayed green. The story checks
// read the bible (story.seams prints its heal, story.optional-step-pays its pays), so a bible that says other numbers
// than the game's misleads them.

import { describe, expect, it } from "vitest";
import { paysOf } from "../../../packages/lint/src/story/content.ts";
import { content } from "../../../packages/content-noir/src/index.ts";
import { story } from "../bible/story.ts";

describe("the bible's numbers (Her Mark 4d)", () => {
  it("heals between acts what the content heals, on Regular and on Hard", () => {
    const heal = content.economy.bossHealMissing;
    expect(story.seams.length).toBe(content.acts.length - 1);
    for (const seam of story.seams) {
      const step = seam.steps.find((s) => s.kind === "heal");
      expect(step, `seam ${seam.from}-${seam.to}`).toEqual({ kind: "heal", regular: heal.regular / 10_000, hard: heal.hard / 10_000 });
    }
  });

  it("pays each optional step what its case pays, and sets what it sets", () => {
    const optionals = Object.values(content.cases).flatMap((c) => (c.optional === null ? [] : [c.optional]));
    const told = story.scenes.flatMap((s) => (s.optional === undefined ? [] : [s.optional]));
    expect(told.length).toBeGreaterThan(0);
    for (const o of told) {
      const built = optionals.filter((b) => b.name === o.name);
      expect(built.length, o.name).toBeGreaterThan(0);
      for (const b of built) {
        const { pays, sets } = paysOf(b.reward);
        expect(pays, o.name).toEqual(o.pays);
        expect([...sets].sort(), o.name).toEqual([...(o.sets ?? [])].sort());
      }
    }
  });
});
