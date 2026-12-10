// The census reads what the game tells (content.ts). Stage 4a gave each act day passages of their own (R8), which the
// census's walk did not read: Act 1's day 9 ("Chalk on my door at dawn...") was a string a player reads that the table
// could never rewrite, and its plan line stayed "planned" though built.
//   pnpm exec vitest run --config tools/words/vitest.config.ts   (from yard/)

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ActNo } from "../../packages/core/src/index.ts";
import { noir, noirStory, tell } from "../../packages/content-noir/src/index.ts";
import { walkContent } from "./content.ts";
import { pictures } from "./pictures.ts";
import { Rows } from "./rows.ts";

const repo = new URL("../../..", import.meta.url).pathname;
const pics = pictures(join(repo, "docs/yard/noir/story-v3/STORY.md"), join(repo, "docs/yard/noir/story-v3/art-list.md"));

describe("the census's walk of the content", () => {
  it("holds every line the office tells on any day of any act", () => {
    const ctx = { rows: new Rows(), game: noir, story: noirStory, pics };
    walkContent(ctx);
    const texts = new Set(ctx.rows.all.map((r) => r.text));
    const told: string[] = [];
    for (const act of [1, 2, 3] as ActNo[]) for (let day = 1; day <= 12; day++) told.push(...tell(noirStory, null, [], [], act, day).office.flatMap((p) => p.lines));
    expect(told.length).toBeGreaterThan(0);
    expect(told.filter((l) => !texts.has(l))).toEqual([]);
  });
});
