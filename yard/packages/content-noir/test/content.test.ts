// Content integrity and the static authoring lints of bible part 1 section 5.
// Unit: noir content (U6) extends this to every lint it can check statically.

import { describe, expect, it } from "vitest";
import type { Effect, Op } from "@yard/core";
import { OPS_ALLOWED_IN } from "@yard/core";
import { content } from "../src/index.ts";

/** Every operation in an effect, `if` branches included. */
function opsIn(effect: Effect): Op[] {
  return effect.flatMap((op) => (op.op === "if" ? [op, ...opsIn(op.then), ...opsIn(op.else)] : [op]));
}

describe("noir content", () => {
  it("every id it references exists", () => {
    const missing: string[] = [];
    const need = (table: object, id: string, where: string) => {
      if (!(id in table)) missing.push(`${where}: ${id}`);
    };
    for (const id of content.starterDeck) need(content.cards, id, "starterDeck");
    need(content.cards, content.hardJunk, "hardJunk");
    for (const c of Object.values(content.cases)) {
      for (const slot of c.enemies) need(content.enemies, slot.enemy, `case ${c.id}`);
      for (const lead of c.followUps) need(content.leads, lead, `case ${c.id} followUps`);
    }
    for (const lead of Object.values(content.leads)) {
      const cases = lead.target.kind === "case" ? [lead.target.case] : lead.target.routes.map((r) => r.case);
      for (const id of cases) need(content.cases, id, `lead ${lead.id}`);
    }
    for (const act of content.acts) {
      for (const id of act.coldOpens) need(content.cases, id, `act ${act.act} coldOpens`);
      need(content.cases, act.boss.fallback, `act ${act.act} boss`);
      for (const v of act.boss.variants) need(content.cases, v.case, `act ${act.act} boss variant`);
      for (const id of [act.midpoint, ...act.elites, ...act.pool, ...act.street]) need(content.leads, id, `act ${act.act}`);
    }
    expect(missing).toEqual([]);
  });

  it("cards use only card operations, and Drink at most once", () => {
    const bad: string[] = [];
    for (const card of Object.values(content.cards)) {
      if (card.type === "junk") continue;
      for (const face of [card.base, card.upgraded]) {
        const ops = opsIn(face.effect);
        for (const op of ops) if (!(OPS_ALLOWED_IN.card as readonly string[]).includes(op.op)) bad.push(`${card.id}: ${op.op}`);
        if (ops.filter((op) => op.op === "drink").length > 1) bad.push(`${card.id}: two drink ops`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("lint 9: Pocket appears on at most 4 cards", () => {
    const pocket = Object.values(content.cards).filter((c) => c.type !== "junk" && (c.base.keywords.includes("pocket") || c.upgraded.keywords.includes("pocket")));
    expect(pocket.length).toBeLessThanOrEqual(4);
  });

  it("lint 2: a case's last step asks for 2+ symbols or is a Defeat or Survive step (the wine cellar excepted)", () => {
    const bad = Object.values(content.cases)
      .filter((c) => c.id !== "wine_cellar")
      .filter((c) => {
        const last = c.steps[c.steps.length - 1]!;
        return last.goals.every((g) => g.goal === "symbols" && g.count < 2);
      })
      .map((c) => c.id);
    expect(bad).toEqual([]);
  });

  it("the starter deck has 10 cards and 12 symbols covering all five", () => {
    const symbols = content.starterDeck.flatMap((id) => {
      const card = content.cards[id];
      return card === undefined || card.type === "junk" ? [] : [...card.symbols];
    });
    expect(content.starterDeck.length).toBe(10);
    expect(symbols.length).toBe(12);
    expect(new Set(symbols)).toEqual(new Set(["boot", "lens", "lips", "key", "book"]));
  });
});
