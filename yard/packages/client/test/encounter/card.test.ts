// The card face (SPEC §5.6): the text is the observation's, every word the
// wiki defines prints as a keyword, and a keyword's definition is the wiki's
// own sentence for it, read from the same rules data the wiki builds from.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { keyword, keywordsIn } from "../../src/shared/ui/card/keywords.ts";
import { framePath } from "../../src/shared/ui/card/Card.tsx";
import { assets, enc, render, s1, tagsWith } from "./helpers.ts";

const rules = JSON.parse(readFileSync(new URL("../../../wiki/data/rules.json", import.meta.url), "utf8")) as { rules: { n: number; text: string }[] };
const ruleText = (n: number): string => rules.rules.find((r) => r.n === n)!.text.replace(/\*\*/g, "");

describe("the card face", () => {
  it("quotes the wiki's defining rule for each keyword a card prints", () => {
    const hits = keywordsIn("Gain 1 energy. Drink. Exhaust.");
    expect(hits.map((h) => h.keyword.name)).toEqual(["Drink", "Exhaust"]);
    expect(hits[0]!.keyword.rules).toEqual([{ n: 80, text: ruleText(80) }]);
    expect(hits[1]!.keyword.rules).toEqual([{ n: 6, text: ruleText(6) }]);
    expect(hits[1]!.keyword.page).toBe("keywords/exhaust.html");
    // Words with one defining rule the bible does not bold: Habit (rule 5) and Spent: (rule 10).
    expect(keyword("Habit")!.rules[0]).toEqual({ n: 5, text: ruleText(5) });
    expect(keywordsIn("Spent: Fill 1.").map((h) => h.keyword.name)).toEqual(["Spent", "Fill"]);
    // Statuses are defined too, and link to their status page.
    expect(keyword("Shaken")!.page).toBe("statuses/shaken.html");
  });

  it("prints the observation's text untouched, with its keywords marked", async () => {
    await assets();
    const { store } = s1();
    const markup = render(store);
    for (const c of enc(store).hand) expect(markup.replace(/<[^>]+>/g, "")).toContain(c.text);
    expect(tagsWith(markup, { "data-keyword": "Drink" }).length).toBeGreaterThan(0);
    expect(tagsWith(markup, { "data-keyword": "Block" }).length).toBeGreaterThan(0);
  });

  it("draws the type as a shape: an Attack cuts a corner, Junk tears its bottom", () => {
    expect(framePath("attack", 152, 212, 3)).toContain("L150.5 17");
    expect(framePath("skill", 152, 212, 3)).toBe("M1.5 1.5H150.5V210.5H1.5Z");
    expect(framePath("junk", 152, 212, 3).match(/L/g)!.length).toBeGreaterThan(8);
  });
});
