// The manual: every rule, under the owner's word count, nothing past Act 1,
// and Markdown that keeps each rule's number.

import { describe, expect, it } from "vitest";
import { loadSource } from "../src/game.ts";
import { buildManual, laterActNames, manualMarkdown, rulesLeftOut, wordCount } from "../src/manual.ts";
import { buildModel } from "../src/model.ts";
import { loadNoExample, loadRules } from "../src/rules.ts";

const source = loadSource();
const model = buildModel(source.game, loadRules(), source.examples, loadNoExample());
const manual = buildManual(model);
const md = manualMarkdown(manual);

describe("the manual", () => {
  it("quotes every rule in a topic section, and the timing rules again under Order of play", () => {
    expect(rulesLeftOut(manual, model)).toEqual([]);
    const order = manual.sections.find((s) => s.id === "order-of-play")!;
    const listed = order.blocks.flatMap((b) => (b.kind === "rules" ? b.rules.map((r) => r.n) : []));
    expect(listed).toEqual(model.book.rules.filter((r) => r.order).map((r) => r.n));
  });

  // Encounter v2 (2026-12-04): the opening line, the waves, the cleared room, passing by fighting and the bystanders
  // read as one chapter, and a retired rule, kept only for its number, is not printed.
  it("reads the waves, passing by fighting and the bystanders as one chapter, and prints no retired rule", () => {
    const waves = manual.sections.find((s) => s.id === "waves")!;
    expect(waves.title).toBe("Waves, passing by fighting and bystanders");
    expect(waves.blocks.flatMap((b) => (b.kind === "rules" ? b.rules.map((r) => r.n) : []))).toEqual([175, 176, 177, 178, 179, 180, 181, 182, 184]);
    expect(md).toContain("- **Bystanders:** Rule 184, under Waves, passing by fighting and bystanders.");
    expect(md).not.toContain("(Retired");
    for (const n of [36, 50, 84, 153, 159]) expect(md, `rule ${n}`).not.toContain(`- **${n}.** `);
  });

  it("stays under 12,000 words (owner, 2026-12-03)", () => {
    expect(wordCount(md)).toBeLessThan(12000);
  });

  it("names no case or enemy met only after Act 1", () => {
    expect(laterActNames(model).filter((n) => md.includes(n))).toEqual([]);
    expect(laterActNames(model).length).toBeGreaterThan(0);
  });

  // Regression: an ordered Markdown list renumbers its items, so rule 151 after rule 11 rendered as 12.
  it("writes each rule with its own number, not as an ordered list", () => {
    expect(md).toContain("- **151.** A symbol that an effect makes wild");
    expect(md).not.toMatch(/^151\. /m);
  });

  it("lists every card and relic, and every Act 1 enemy", () => {
    for (const c of model.cards) expect(md, c.def.name).toContain(`| ${c.def.name} |`);
    for (const r of model.relics) expect(md, r.def.name).toContain(`| ${r.def.name} |`);
    for (const e of model.enemies.filter((x) => x.def.acts.includes(1))) expect(md, e.def.name).toContain(`| ${e.def.name} |`);
  });

  // Tier 2 pilot 1, missing information 1: twelve newcomers read rule 102's three acts and played on for acts this build does not have.
  it("says when the build has fewer than three acts, and which boss's case wins the run", () => {
    expect(model.game.content.acts.map((a) => a.act)).toEqual([1]);
    expect(md).toContain("- **This build:** Act 1 only: the run is won when you close the Act 1 boss's case and take its rewards. The rules are written for all three acts (rule 102).");
  });

  // Tier 2 pilot 1, missing information 12: rule 48 puts each Scene's pattern on its wiki page, which a newcomer never sees.
  it("lists what every Act 1 Scene with a pattern does, beside its case", () => {
    const acting = model.cases.filter((c) => c.def.act === 1 && c.scene.behaviour !== null);
    // Eight since encounter v2's A2 (2026-12-04) turned the Scenes that staged arrivals into waves.
    expect(acting.length).toBeGreaterThan(5);
    // One Scene that does the same in several cases is one row naming them all (teeth, 2026-12-07: the Ragman's Loft).
    const rows = md.split("\n").filter((l) => l.startsWith("| "));
    for (const c of acting) expect(rows.some((r) => r.startsWith(`| ${c.scene.name} | `) && r.split(" | ")[1]!.split(", ").includes(c.def.name)), c.def.name).toBe(true);
    expect(rows.filter((r) => r.startsWith("| The Ragman's Loft | "))).toEqual(["| The Ragman's Loft | Sorkin's Vault, The Ledger Cage, The Roofs | From turn 6 on: Interest: the Ragman gains 1 Grit. On other turns it does nothing. |"]);
  });

  it("counts words, not Markdown marks", () => {
    expect(wordCount("| A | B |\n|---|---|\n- **12.** Two words")).toBe(5);
  });
});
