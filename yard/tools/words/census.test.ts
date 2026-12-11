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

  // Her Mark 4c: a Rewrite's new step name (rule 44) is a string the case band shows, and the census walked none, so the
  // Ball's "Back away from the mirror", the trolleys' "Off at the car barn" and the Last Car's "Off at Crown Hill" were
  // strings a player reads that no entry could hold. A Rewrite that keeps its step's name (it only asks more) shows
  // nothing new and is left out.
  it("walks a Rewrite's step name, and leaves out one that keeps the step's name", () => {
    const ctx = { rows: new Rows(), game: noir, story: noirStory, pics };
    walkContent(ctx);
    const at = new Map(ctx.rows.all.map((r) => [r.key, r.text]));
    expect(at.get("content.cases[the_civic_improvement_ball].rewrites[out_the_side_door].name")).toBe("Back away from the mirror");
    expect(at.get("content.cases[the_last_car_up_the_hill_act3].rewrites[before_the_hill_stop].name")).toBe("Off at Crown Hill");
    expect(at.has("content.cases[ashworth_study].rewrites[the_locked_cabinet].name")).toBe(false);
  });

  // Her Mark 4c (the split's ruling 15): the kit's names are strings a player reads under the pointer (rules 189 to 193):
  // a case's find, the act's carried chalk and the boss's top-up.
  it("walks the kit's names: each find, the carried chalk and the top-up", () => {
    const ctx = { rows: new Rows(), game: noir, story: noirStory, pics };
    walkContent(ctx);
    const at = new Map(ctx.rows.all.map((r) => [r.key, r]));
    expect(at.get("content.cases[the_reading_room].find.name")?.text).toBe("The Trust's books");
    expect(at.get("content.cases[ashworths_mirrors].find.name")?.text).toBe("A service bell");
    expect(at.get("content.acts[2].carried[0].find.name")?.text).toBe("Tuesday's mark");
    expect(at.get("content.acts[2].boss.topUp.chalk")?.text).toBe("Tuesday's mark on the gate");
    expect(ctx.rows.all.filter((r) => /\.find\.name$|\.topUp\.|\.carried\[/.test(r.key)).every((r) => r.act === 3 && r.kind === "label")).toBe(true);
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

// Her Mark 4d: the trunk's log names the hero's health by its own word ("{you ? heroHealthWord(w) : healthWord(w)}").
// The scan read that ternary as no word, so the hit line "you take 6: 2 taken before Block, 4 into Block, 0 off your HP."
// kept two fixed words and left the census, and its table entry had no key to follow.
describe("the client's strings", () => {
  it("reads a game word chosen by who is hit as a word of the sentence", async () => {
    const { clientStrings } = await import("./client.ts");
    const src = [
      "export function f(lines: string[], by: string, you: boolean, hp: number, w: object) {",
      "  lines.push(`${by}${you ? \"you take\" : `${n.unit(e.target)} takes`} ${e.amount}: ${parts}, ${hp} off ${you ? heroHealthWord(w) : healthWord(w)}.`);",
      "}",
      "",
    ].join("\n");
    const found = await clientStrings(join(repo, "yard"), new Map([["packages/protocol/src/narrate.ts", src]]));
    expect(found.filter((s) => s.rel === "packages/protocol/src/narrate.ts").map((s) => s.key)).toEqual(["yard/packages/protocol/src/narrate.ts:2"]);
  });
});
