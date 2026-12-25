// The board's lead facts as data (`LeadView.pays`, `.goesCold`), which the
// screen draws as a coin, a card, a relic and a cold mark (screen R4), say what
// the lead's words say and what the engine then does (rules 100, 115, 118, 120).

import { describe, expect, it } from "vitest";
import type { BoardView, GameState, LeadId, LeadView } from "@yard/core";
import { leadId, newRun, observe, relicId, seed, step } from "@yard/core";
import { A1_2, A1_7, A1_9, A1_MIDPOINT, THE_JUNGLE_UNDER_THE_VIADUCT, noir } from "../src/index.ts";

const G = noir;

function board(day: number, leads: readonly { readonly lead: LeadId; readonly lastDay: number; readonly soured?: boolean }[], relics: readonly string[] = []): GameState {
  const s = newRun(G, { seed: seed(11), difficulty: "regular", forced: {} });
  s.screen = { screen: "board" };
  s.run.day = day;
  s.run.leads = leads.map((l) => ({ lead: l.lead, lastDay: l.lastDay, soured: l.soured ?? false }));
  s.run.offered = leads.map((l) => l.lead);
  s.run.relics = relics.map(relicId);
  // Whoever was in the office this morning has had his answer.
  s.run.called = [{ id: "", way: "", act: s.run.act, day }];
  // A mid-act board: a lead followed and no day off yesterday, so a day off may be taken (rule 109, ruling 22).
  s.run.actLog = { followed: 1, lastOffDuty: 0 };
  return s;
}

const shown = (s: GameState, lead: LeadId): LeadView => {
  const v = (observe(G, s).screen as BoardView).leads.find((l) => l.lead === lead);
  if (v === undefined) throw new Error(`${lead} is not on the board`);
  return v;
};

const and = (parts: readonly string[]): string => (parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]!}`);

/** A take's one choice in words, card by card: "a card of 5: a power, a rare and 3 at elite odds". */
const takeWords = (slots: readonly string[]): string => {
  const n = (s: string) => slots.filter((x) => x === s).length;
  const kinds = [...(n("power") ? [n("power") === 1 ? "a power" : `${n("power")} powers`] : []), ...(n("rare") ? [n("rare") === 1 ? "a rare" : `${n("rare")} rares`] : []), ...(n("elite") ? [`${n("elite")} at elite odds`] : [])];
  return `a card of ${slots.length}: ${and(kinds)}`;
};

/** The pays back in the board's words, as rewardText writes them. */
const inWords = (v: LeadView): string =>
  v.pays.map((p) => and([...(p.goldRange !== undefined ? [`$${p.goldRange.min} to $${p.goldRange.max}`] : p.gold > 0 || !(p.card || p.relic || p.gives !== undefined) ? [`$${p.gold}`] : []), ...(p.relic ? ["a relic"] : []), ...(p.card ? ["a card"] : []), ...(p.owes === undefined ? [] : ["a favor"]), ...(p.gives ?? []), ...p.takes.map((t) => takeWords(t.slots))])).join(" or ");

/** An elite's gold: a range, and the middle of it for what reads one number. */
const ELITE_GOLD = { gold: 34, goldRange: { min: 28, max: 40 } };

describe("a lead's pays", () => {
  it("say what its words say, for every lead of the content, fresh and soured", () => {
    for (const lead of Object.values(G.content.leads)) {
      for (const soured of [false, true]) {
        const v = shown(board(3, [{ lead: lead.id, lastDay: 4, soured }]), lead.id);
        // A case that pays by how it ends says each way (act1-fights.test.ts reads them).
        if (v.pays.every((p) => p.says === undefined)) expect(inWords(v), lead.id).toBe(v.reward);
      }
    }
  });

  // teeth (2026-12-07): and its take, soured or not (rule 100). The one tuning (2026-12-08, BRIEF 5.19): an elite's own card
  // joins its take, one choice of five; soured, it pays no card of its own, and the take is alone.
  it("an elite pays gold, a relic and its take, one choice of a power, a rare and 3 at elite odds; soured, the take alone", () => {
    const fresh = shown(board(3, [{ lead: A1_9, lastDay: 5 }]), A1_9);
    expect(fresh.pays).toEqual([{ ...ELITE_GOLD, relic: true, card: false, takes: [{ tier: "power", slots: ["power", "rare", "elite", "elite", "elite"] }] }]);
    expect(fresh.reward).toBe("$28 to $40, a relic and a card of 5: a power, a rare and 3 at elite odds");
    const soured = shown(board(3, [{ lead: A1_9, lastDay: 5, soured: true }]), A1_9);
    expect(soured.pays).toEqual([{ ...ELITE_GOLD, relic: true, card: false, takes: [{ tier: "power", slots: ["power", "rare", "rare"] }] }]);
    expect(soured.reward).toBe("$28 to $40, a relic and a card of 3: a power and 2 rares");
  });

  // Trunk check B, defect 1: the take offers a power first, whatever its rarity (the maintainer's ruling, 2026-12-07,
  // teeth-check), and the lead had called it a rare card.
  it("every elite's take offers a power first, in its data and its words", () => {
    const elites = Object.values(G.content.leads).filter((l) => l.kind === "elite");
    expect(elites.length).toBeGreaterThan(0);
    for (const lead of elites) {
      const v = shown(board(3, [{ lead: lead.id, lastDay: 5 }]), lead.id);
      expect(v.pays.flatMap((p) => p.takes.map((t) => t.tier)), lead.id).toEqual(["power"]);
      expect(v.reward, lead.id).toContain("a card of 5: a power, a rare and 3 at elite odds");
      expect(inWords(v), lead.id).toBe(v.reward);
    }
  });

  it("a split lead whose routes pay alike shows one pay", () => {
    const v = shown(board(3, [{ lead: A1_2, lastDay: 4 }]), A1_2);
    expect(v.routes).toHaveLength(2);
    expect(v.pays).toHaveLength(new Set(v.reward.split(" or ")).size);
    expect(v.routePays).toBeUndefined();
  });

  it("a split lead whose routes don't says each route's own by its name, and each opens its own case", () => {
    const AIR = leadId("a2_47_air");
    const s = board(3, [{ lead: AIR, lastDay: 6 }]);
    s.run.act = 2;
    // Whoever calls in this act has been.
    s.run.called = (G.content.callers?.list ?? []).map((c) => ({ id: c.id, way: "", act: c.act, day: 0 }));
    const v = shown(s, AIR);
    expect(v.routes).toEqual(["To the trunk", "To the strongroom"]);
    expect(v.routePays!.map((ways) => ways.map((p) => [p.says, p.goldRange!.max, p.relic]))).toEqual([
      [["What the divers came for", 20, true], ["The hold", 20, false], ["The first deck", 20, false]],
      [["The strongroom", 45, true], ["What the divers came for", 20, false], ["The hold", 20, false], ["The first deck", 20, false]],
    ]);
    expect(v.reward).toMatch(/^To the trunk: What the divers came for: .*\. To the strongroom: The strongroom: \$35 to \$45/);
    const into = ([0, 1] as const).map((route) => { const r = step(G, s, { t: "follow", lead: AIR, route }); return r.ok && r.state.screen.screen === "encounter" ? r.state.screen.enc.caseId : null; });
    expect(into).toEqual(["air", "air_to_the_strongroom"]);
  });
});

describe("a lead's goesCold", () => {
  it("names the later case a consequence reaches, and the consequence happens there", () => {
    const s = board(3, [{ lead: A1_7, lastDay: 3 }, { lead: A1_MIDPOINT, lastDay: 11 }]);
    const v = shown(s, A1_7);
    // Act 3's Stop Press reads fire_unanswered too (run-whole.md 2.1).
    expect(v.goesCold).toEqual({ cold: "consequence", says: "One of the men who set it turns up at a big case later.", cases: [G.content.cases[THE_JUNGLE_UNDER_THE_VIADUCT]!.name, "Stop the Presses"] });
    expect(v.cold).toBe("One of the men who set it turns up at a big case later.");
    const r = step(G, s, { t: "offDuty", what: "rest" });
    if (!r.ok) throw new Error("rest rejected");
    expect(r.state.run.flags.length).toBeGreaterThan(s.run.flags.length);
  });

  // Run-whole.md 2.2 (2026-12-06): once only a later act reads the flag, the board says the flag's own meaning.
  it("names only a later act's reader once this act's has passed, in the flag's own words", () => {
    const v = shown(board(11, [{ lead: A1_7, lastDay: 11 }, { lead: A1_MIDPOINT, lastDay: 11 }]), A1_7);
    expect(v.goesCold).toEqual({ cold: "consequence", says: "Nobody answered the fire on Tar Street.", cases: ["Stop the Presses"] });
    expect(v.cold).toBe("Nobody answered the fire on Tar Street.");
  });

  it("sours for the days a soured lead is open, a relic's day included", () => {
    expect(shown(board(5, [{ lead: A1_9, lastDay: 5 }]), A1_9).goesCold).toEqual({ cold: "sours", days: 2 });
    expect(shown(board(5, [{ lead: A1_9, lastDay: 5 }], ["wanted_poster"]), A1_9).goesCold).toEqual({ cold: "sours", days: 3 });
    const r = step(G, board(5, [{ lead: A1_9, lastDay: 5 }], ["wanted_poster"]), { t: "offDuty", what: "rest" });
    if (!r.ok) throw new Error("rest rejected");
    expect(r.state.run.leads.find((l) => l.lead === A1_9)).toEqual({ lead: A1_9, lastDay: 8, soured: true });
  });

  it("is never for the midpoint", () => {
    expect(shown(board(4, [{ lead: A1_MIDPOINT, lastDay: 11 }]), A1_MIDPOINT).goesCold).toEqual({ cold: "never" });
  });
});
