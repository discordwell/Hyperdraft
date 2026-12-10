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
import type { Row } from "./rows.ts";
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

  // Her Mark 4b: Act 2's late case (rule 107) has no lead card, so a walk by the leads, cold opens and bosses missed the
  // Last Rally; and a step's line (rule 175) was in no row: Dunne's shout and Hale's line over the paymaster's book.
  it("walks an act's late case and a step's line", () => {
    const ctx = { rows: new Rows(), game: noir, story: noirStory, pics };
    walkContent(ctx);
    const at = new Map(ctx.rows.all.map((r) => [r.key, r.text]));
    expect(at.get("content.cases[union_hall_the_last_rally].name")).toBe("The Last Rally");
    expect(at.get("content.cases[union_hall_the_last_rally].beats[1].steps[the_mens_debts].line.says")).toBe("Go on, sit down in Number Nine! I hope you drown down there.");
    expect(at.get("content.cases[sluice_gate_nine].beats[0].steps[the_payroll_book].line.says")).toBe("Mr. Ashworth has been very generous to this city.");
  });
});

// Her Mark 4b: the plan's lines were read against the strings walked before them, and the names (enemies, their moves,
// people, flags) are walked after, so a plan line built as a name (Hale's and the Divers' moves) stayed "planned" beside
// its built row. census.ts reads the names first for the plan.
describe("the plan's lines", () => {
  it("leaves out a line the game shows as a name: the Divers' Stand Between", async () => {
    const { walkPlan } = await import("./plan.ts");
    const built: Row = { key: "content.enemies[diver].pattern.actions[stand_between].name", text: "Stand Between", words: 2, kind: "intent name", screen: "", who: null, when: "", picture: null, status: "built", act: 2 };
    const planned = (names: readonly Row[]): string[] => {
      const rows = new Rows();
      walkPlan(rows, join(repo, "docs/yard/noir/story-v3/STORY.md"), pics, names);
      return rows.all.filter((r) => r.text === "Stand Between").map((r) => r.status);
    };
    expect(planned([])).toEqual(["planned"]);
    expect(planned([built])).toEqual([]);
  });
});
