// The board's lead facts as data (`LeadView.pays`, `.goesCold`), which the
// screen draws as a coin, a card, a relic and a cold mark (screen R4), say what
// the lead's words say and what the engine then does (rules 100, 115, 118, 120).

import { describe, expect, it } from "vitest";
import type { BoardView, Game, GameState, LeadId, LeadView } from "@yard/core";
import { newRun, observe, relicId, seed, step, withNamedTuning } from "@yard/core";
import { A1_2, A1_7, A1_9, A1_MIDPOINT, THE_JUNGLE_UNDER_THE_VIADUCT, noir } from "../src/index.ts";

const G = noir;

function board(day: number, leads: readonly { readonly lead: LeadId; readonly lastDay: number; readonly soured?: boolean }[], relics: readonly string[] = [], game: Game = G): GameState {
  const s = newRun(game, { seed: seed(11), difficulty: "regular", forced: {} });
  s.screen = { screen: "board" };
  s.run.day = day;
  s.run.leads = leads.map((l) => ({ lead: l.lead, lastDay: l.lastDay, soured: l.soured ?? false }));
  s.run.offered = leads.map((l) => l.lead);
  s.run.relics = relics.map(relicId);
  // A mid-act board: a lead followed and no day off yesterday, so a day off may be taken (rule 109, ruling 22).
  s.run.actLog = { followed: 1, lastOffDuty: 0 };
  return s;
}

const shown = (s: GameState, lead: LeadId, game: Game = G): LeadView => {
  const v = (observe(game, s).screen as BoardView).leads.find((l) => l.lead === lead);
  if (v === undefined) throw new Error(`${lead} is not on the board`);
  return v;
};

/** The pays back in the board's words, as rewardText writes them. */
const inWords = (v: LeadView): string =>
  v.pays
    .map((p) => {
      const parts = [`${p.gold} gold`, ...(p.relic ? ["a relic"] : []), ...(p.card ? ["a card"] : []), ...p.takes.map((t) => (t === "power" ? "a power or a rare card" : "a rare card"))];
      return parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]!}`;
    })
    .join(" or ");

describe("a lead's pays", () => {
  it("say what its words say, for every lead of the content, fresh and soured", () => {
    for (const lead of Object.values(G.content.leads)) {
      for (const soured of [false, true]) {
        const v = shown(board(3, [{ lead: lead.id, lastDay: 4, soured }]), lead.id);
        expect(inWords(v), lead.id).toBe(v.reward);
      }
    }
  });

  // teeth (2026-12-07): and its take, a choice of rares, soured or not (rule 100).
  it("an elite pays gold, a relic, a card and its take of rares; soured, still the relic and the take but no card", () => {
    const fresh = shown(board(3, [{ lead: A1_9, lastDay: 5 }]), A1_9);
    expect(fresh.pays).toEqual([{ gold: G.content.economy.gold.elite, relic: true, card: true, takes: ["rare"] }]);
    expect(fresh.reward).toBe("30 gold, a relic, a card and a rare card");
    expect(shown(board(3, [{ lead: A1_9, lastDay: 5, soured: true }]), A1_9).pays).toEqual([{ gold: G.content.economy.gold.elite, relic: true, card: false, takes: ["rare"] }]);
  });

  // Trunk check B, defect 1: on extra loose the take offers a power first, whatever its rarity (the maintainer's ruling,
  // 2026-12-07, teeth-check), and the lead still called it a rare card.
  it("on extra loose, every elite's take is a power or a rare card, in its data and its words", () => {
    const XL = withNamedTuning(G, "extra-loose");
    const elites = Object.values(XL.content.leads).filter((l) => l.kind === "elite");
    expect(elites.length).toBeGreaterThan(0);
    for (const lead of elites) {
      const v = shown(board(3, [{ lead: lead.id, lastDay: 5 }], [], XL), lead.id, XL);
      expect(v.pays.flatMap((p) => p.takes), lead.id).toEqual(["power"]);
      expect(v.reward, lead.id).toContain("a power or a rare card");
      expect(inWords(v), lead.id).toBe(v.reward);
    }
  });

  it("a split lead whose routes pay alike shows one pay", () => {
    const v = shown(board(3, [{ lead: A1_2, lastDay: 4 }]), A1_2);
    expect(v.routes).toHaveLength(2);
    expect(v.pays).toHaveLength(new Set(v.reward.split(" or ")).size);
  });
});

describe("a lead's goesCold", () => {
  it("names the later case a consequence reaches, and the consequence happens there", () => {
    const s = board(3, [{ lead: A1_7, lastDay: 3 }, { lead: A1_MIDPOINT, lastDay: 11 }]);
    const v = shown(s, A1_7);
    // Act 3's Stop Press reads fire_unanswered too (run-whole.md 2.1).
    expect(v.goesCold).toEqual({ cold: "consequence", says: "The act's midpoint case gains a Goon.", cases: [G.content.cases[THE_JUNGLE_UNDER_THE_VIADUCT]!.name, "Stop Press"] });
    expect(v.cold).toBe("The act's midpoint case gains a Goon.");
    const r = step(G, s, { t: "offDuty", what: "rest" });
    if (!r.ok) throw new Error("rest rejected");
    expect(r.state.run.flags.length).toBeGreaterThan(s.run.flags.length);
  });

  // Run-whole.md 2.2 (2026-12-06): once only a later act reads the flag, the board says the flag's own meaning.
  it("names only a later act's reader once this act's has passed, in the flag's own words", () => {
    const v = shown(board(11, [{ lead: A1_7, lastDay: 11 }, { lead: A1_MIDPOINT, lastDay: 11 }]), A1_7);
    expect(v.goesCold).toEqual({ cold: "consequence", says: "Nobody answered the fire on Tar Street.", cases: ["Stop Press"] });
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
