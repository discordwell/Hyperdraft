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

  it("counts words, not Markdown marks", () => {
    expect(wordCount("| A | B |\n|---|---|\n- **12.** Two words")).toBe(5);
  });
});
