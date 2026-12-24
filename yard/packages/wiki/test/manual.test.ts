// The manual: every rule, under the owner's word count, nothing past Act 1,
// and Markdown that keeps each rule's number.

import { describe, expect, it } from "vitest";
import { loadSource } from "../src/game.ts";
import { buildManual, laterActMentions, laterActNames, manualMarkdown, rulesLeftOut, wordCount } from "../src/manual.ts";
import { buildModel } from "../src/model.ts";
import { loadNoExample, loadRules } from "../src/rules.ts";
import { cardPage } from "../src/site/pages.ts";

const source = loadSource();
const model = buildModel(source, loadRules(), source.examples, loadNoExample());
const manual = buildManual(model);
const md = manualMarkdown(manual);

describe("the manual", () => {
  it("quotes every rule once, in a topic section", () => {
    expect(rulesLeftOut(manual, model)).toEqual([]);
    const quoted = manual.sections.flatMap((s) => s.blocks.flatMap((b) => (b.kind === "rules" ? b.rules.map((r) => r.n) : [])));
    expect(new Set(quoted).size).toBe(quoted.length);
  });

  // Encounter v2 (2026-12-04): the opening line, the waves, the cleared room, passing by fighting and the bystanders
  // read as one chapter, and a retired rule, kept only for its number, is not printed.
  it("reads the waves, passing by fighting and the bystanders as one chapter, and prints no retired rule", () => {
    const waves = manual.sections.find((s) => s.id === "waves")!;
    expect(waves.title).toBe("Waves, passing by fighting and bystanders");
    expect(waves.blocks.flatMap((b) => (b.kind === "rules" ? b.rules.map((r) => r.n) : []))).toEqual([175, 176, 177, 178, 179, 180, 181, 182, 184]);
    // The glossary prints a term's own line where it is short, else points to its rule (Her Mark 4a, 2026-12-09: under 12,000 words).
    expect(md).toContain("- **Bystander:** Somebody in the picture who isn't in the fight.");
    expect(md).toContain("- **184.** **Bystanders:** a person in the picture who is not in the fight");
    expect(md).not.toContain("(Retired");
    for (const n of [36, 50, 84, 153, 159]) expect(md, `rule ${n}`).not.toContain(`- **${n}.** `);
  });

  it("stays under 12,000 words (owner, 2026-12-03)", () => {
    expect(wordCount(md)).toBeLessThan(12000);
  });

  it("names no case or enemy met only after Act 1", () => {
    expect(laterActMentions(model, md)).toEqual([]);
    expect(laterActNames(model).length).toBeGreaterThan(0);
  });

  // Regression (2026-12-22): Pelagic's Carmine's Biggest, an enemy of Act 1, failed the manual for naming Carmine of Act 3.
  it("lets an Act 1 enemy's own name hold a later one's, and still hears the later one named alone", () => {
    const later = laterActNames(model)[0]!;
    const first = model.enemies.find((e) => e.def.acts.includes(1))!;
    const called = { ...model, enemies: [...model.enemies, { ...first, def: { ...first.def, name: `${later}'s Dog` } }] };
    expect(laterActMentions(called, `${later}'s Dog bites.`)).toEqual([]);
    expect(laterActMentions(called, `${later} bites, and ${later}'s Dog.`)).toContain(later);
    // One that stands in Act 1 too, under the same name, is met there.
    const both = { ...model, enemies: [...model.enemies, { ...first, def: { ...first.def, name: later } }] };
    expect(laterActNames(both)).not.toContain(later);
  });

  // Regression: an ordered Markdown list renumbers its items, so rule 151 after rule 11 rendered as 12.
  it("writes each rule with its own number, not as an ordered list", () => {
    expect(md).toContain("- **151.** An effect may make a symbol wild");
    expect(md).not.toMatch(/^151\. /m);
  });

  it("lists every card, every relic a run can meet in Act 1 but those an answer at the office leaves for a case or two, and every Act 1 enemy", () => {
    for (const c of model.cards) expect(md, c.def.name).toContain(`| ${c.def.name} |`);
    for (const r of model.relics) expect(md.includes(`| ${r.def.name} |`), r.def.name).toBe(r.def.place?.at !== "caller" && r.def.acts?.includes(1) !== false);
    for (const e of model.enemies.filter((x) => x.def.acts.includes(1))) expect(md, e.def.name).toContain(`| ${e.def.name} |`);
  });

  // The doubled pool (2026-12-20): with each card's text and upgrade the manual was 12,854 words at 138 cards, and would
  // be about 15,700 at 212; without them it is under 10,000, and the card's own page gives both.
  it("names each card's type, cost and symbols, and leaves its text and upgrade to the card's page", () => {
    const tables = manual.sections.find((s) => s.id === "cards")!.blocks.filter((b) => b.kind === "table");
    for (const t of tables) expect(t.kind === "table" && t.head).toEqual(["Card", "Type", "Cost", "Symbols"]);
    const plain = (h: string) => h.replace(/<[^>]*>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ");
    for (const c of model.cards) {
      const page = plain(cardPage(model, c));
      expect(page, c.def.name).toContain(c.text);
      if (c.upgraded !== null) expect(page, `${c.def.name} upgraded`).toContain(c.upgraded);
    }
  });

  // Tier 2 pilot 1, missing information 1: twelve newcomers read rule 102's three acts and played on for acts this build does not have.
  // All three acts are built (2026-12-06), so the manual says nothing about a shorter build.
  it("says nothing of a shorter build once all three acts are built", () => {
    expect(model.game.content.acts.map((a) => a.act)).toEqual([1, 2, 3]);
    expect(md).not.toContain("**This build:**");
  });

  // Tier 2 pilot 1, missing information 12: rule 48 puts each Scene's pattern on its wiki page, which a newcomer never sees.
  it("lists what every Act 1 Scene with a pattern does, beside its case", () => {
    const acting = model.cases.filter((c) => c.def.act === 1 && c.scene.behaviour !== null);
    // Eight since encounter v2's A2 (2026-12-04) turned the Scenes that staged arrivals into waves.
    expect(acting.length).toBeGreaterThan(5);
    // One Scene that does the same in several cases is one row naming them all (teeth, 2026-12-07: the Ragman's Loft).
    const rows = md.split("\n").filter((l) => l.startsWith("| "));
    for (const c of acting) expect(rows.some((r) => r.startsWith(`| ${c.scene.name} | `) && r.split(" | ")[1]!.split(", ").includes(c.def.name)), c.def.name).toBe(true);
    // By the words table's names (2026-12-09): the Roofs' room is named for itself, and so is the vault's (the words
    // build's cold look: the vault's forecast named the loft), so the loft's row names its own case.
    expect(rows.filter((r) => r.startsWith("| The Ragman's Loft | "))).toEqual(["| The Ragman's Loft | The Ragman's Loft | From turn 4 on: Interest: the Ragman gains 1 Grit for each turn after turn 2. On other turns it does nothing. |"]);
    expect(rows.filter((r) => r.startsWith("| The Ragman's Vault | "))).toHaveLength(1);
  });

  it("counts words, not Markdown marks", () => {
    expect(wordCount("| A | B |\n|---|---|\n- **12.** Two words")).toBe(5);
  });
});
