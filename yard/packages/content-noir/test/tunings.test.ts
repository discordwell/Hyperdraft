// The noir game's one tuning (2026-12-08, BRIEF 5.19, the owner: "we shouldn't have two selectors for 'sort of more
// powerful' and 'even more powerful'"): extra loose folded into the content and dialled, so beside it the game names
// only its witnesses (deals, witnesses.test.ts), and a save of either tuning it had before continues on this one. The named-tuning mechanism stays in core for the
// harness's other games (DESIGN.md 5.6): it is held here on a test game, noir's content with a test tuning beside it.

import { describe, expect, it } from "vitest";
import type { ActionId, CardId, Game, GameState, LeadId, RelicId, ShownIntent } from "@yard/core";
import { contentHash, continueRetired, defaultTuning, gameForRun, knownVariant, legalActions, newRun, observe, seed, step, tuningOf, variantsOf, withDeals } from "@yard/core";
import { noir } from "../src/index.ts";

describe("the noir game", () => {
  it("has one tuning, its content as written: nothing on the new-run page offers another, and the rest are witnesses", () => {
    expect([defaultTuning(noir), tuningOf(noir)]).toEqual(["as-told", "as-told"]);
    expect(variantsOf(noir).map((v) => v.name)).toEqual(["as-told"]);
    expect(noir.tunings!.list.slice(1).every((t) => t.deal !== undefined)).toBe(true);
    expect(knownVariant(noir, "extra-loose")).toBeNull();
    expect(knownVariant(noir, "loose")).toBeNull();
    const state = newRun(noir, { seed: seed(5), difficulty: "hard" });
    expect("tuning" in state.run).toBe(false);
    expect(observe(noir, state).run.tuning).toMatchObject({ isDefault: true });
    expect(gameForRun(noir, state.run)).toBe(noir);
  });

  // teeth (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"): the loft's interest, which grows.
  it.each([["the_ledger_cage", 4], ["the_roofs", 4], ["sorkins_vault", 6]] as const)("%s counts down to turn %i, then gives the Ragman 2 Grit and 1 more every turn", (id, from) => {
    const p = noir.content.cases[id as keyof typeof noir.content.cases]!.scene.pattern!;
    expect(p.opener.map((a) => p.actions.find((x) => x.id === a)!.name)).toEqual(Array.from({ length: from - 1 }, (_, i) => `Interest due in ${from - 1 - i}`));
    expect(p.then.kind === "cycle" ? p.then.order.map((a) => p.actions.find((x) => x.id === a)!.effect) : null).toEqual([[{ op: "applyStatus", status: "grit", stacks: { base: 2 - from, per: 1, of: { count: "turn" } }, target: { sel: "named", enemy: "ragman" } }]]);
  });
});

describe("a save of a tuning the game no longer has", () => {
  const moved = (s: GameState, hash: string, tuning?: string): GameState => {
    const { tuning: _t, ...run } = s.run;
    return { ...s, contentHash: hash, run: tuning === undefined ? run : { ...run, tuning } };
  };
  const now = newRun(noir, { seed: seed(8), difficulty: "hard" });

  it("continues on the one tuning: its hash becomes the game's and the tuning it named goes; the rest of the state is kept", () => {
    for (const r of noir.retired!) {
      const old = moved(now, r.contentHash, r.name ?? undefined);
      const back = continueRetired(noir, old);
      expect(back, r.contentHash).toEqual(now);
      expect(back!.contentHash).toBe(contentHash(noir.content));
    }
    // The two tunings of 2026-12-08, and the two builds hosted before the doubled pool (2026-12-20): the release pin and
    // the build the site serves.
    expect(noir.retired!.map((r) => [r.name, r.contentHash])).toEqual(expect.arrayContaining([
      [null, "6e7f6337d7459390"],
      ["extra-loose", "585e444188bcfbd9"],
      [null, "4212ffca37cc7226"],
      [null, "20155c758bc85603"],
    ]));
  });

  it("a run of any other build goes on too, for this game; a game that does not say so takes the listed ones alone", () => {
    const old = moved(now, "another-build");
    expect(continueRetired(noir, old)).toEqual(now);
    const { anyBuild: _any, ...listed } = noir;
    expect(continueRetired(listed, old)).toBeNull();
    expect(continueRetired(noir, now)).toBeNull();
  });

  it("is only one of the retired hashes under the tuning that hash was", () => {
    expect(continueRetired(noir, moved(now, "585e444188bcfbd9"))).toBeNull();
    expect(continueRetired(noir, moved(now, "6e7f6337d7459390", "extra-loose"))).toBeNull();
    expect(continueRetired(noir, moved(now, "4212ffca37cc7226", "extra-loose"))).toBeNull();
  });

  // Regression (the one-tuning check, 2026-12-08): Her Mark renamed the relic four_dollars to float, so a loose save that
  // held it was continued and then threw "unknown relic four_dollars" when the title showed it. It is another build's.
  it("is another build's when it names a card or relic the content no longer has", () => {
    const old = moved(now, "6e7f6337d7459390");
    expect(continueRetired(noir, old)).not.toBeNull();
    expect(continueRetired(noir, { ...old, run: { ...old.run, relics: ["four_dollars" as RelicId] } })).toBeNull();
    const [uid, c] = Object.entries(old.run.deck)[0]!;
    expect(continueRetired(noir, { ...old, run: { ...old.run, deck: { ...old.run.deck, [uid]: { ...c, card: "a_card_renamed" as CardId } } } })).toBeNull();
  });

  // Regression (the Beast's lead and yardkit, 2026-12-22): most runs of a game with deals are taken with one, and each was refused.
  it("goes on under the deal it was taken with, and is another build's when the game no longer has that deal", () => {
    const tunings = withDeals({ base: noir.content, list: [{ name: "base", title: "Base", about: "As written.", sets: {} }] }, { "four-cards": { name: "Four Cards", face: "A shorter hand. A longer night.", sets: { "tuning.draw": 4 } } });
    const game: Game = { ...noir, tunings };
    const taken = newRun(game, { seed: seed(8), difficulty: "hard", tuning: "deal-four-cards" });
    expect(taken.run.tuning).toBe("deal-four-cards");
    expect(continueRetired(game, moved(taken, "another-build", "deal-four-cards"))).toEqual(taken);
    expect(continueRetired(game, taken)).toBeNull();
    // The Beast asks under the deal, with its name taken off: the deal stays.
    expect(continueRetired(gameForRun(game, taken.run), moved(taken, "another-build"))).toEqual(taken);
    expect(continueRetired(game, moved(taken, "another-build", "deal-gone"))).toBeNull();
  });

  // Regression (Mothlight's runs of 2026-12-22, 07:00): a run opened, and threw "unknown lead" as its fight was won.
  it("is another build's when a lead it has still to follow is gone, and not for one behind it", () => {
    const old = moved(now, "another-build");
    const gone = "a_lead_gone" as LeadId;
    expect(continueRetired(noir, { ...old, run: { ...old.run, leads: [...old.run.leads, { lead: gone, lastDay: 9, soured: false }] } })).toBeNull();
    expect(continueRetired(noir, { ...old, run: { ...old.run, nextLead: gone } })).toBeNull();
    expect(continueRetired(noir, { ...old, run: { ...old.run, offered: [...old.run.offered, gone] } })).not.toBeNull();
  });

  // Regression (Last Train's lead, 2026-12-22): 130 of 158 of its runs of that morning lacked what a module keeps since.
  it("starts anew what a module did not keep yet, and gives back nothing where the run plays without it", () => {
    const own = noir.rules.mechanics.defining;
    const keeps = (needs: boolean): Game => ({ ...noir, rules: { ...noir.rules, mechanics: { ...noir.rules.mechanics, defining: {
      ...own,
      init: (es, run) => ({ ...(own.init === undefined ? {} : (own.init(es, run) as object)), bells: [3] }),
      hooks: { ...own.hooks, afterDraw: (es, s) => { if (needs && (s as { bells?: readonly number[] }).bells!.length > 9) throw new Error("no"); own.hooks.afterDraw?.(es, s); } },
    } } } });
    const bells = (g: Game): unknown => {
      const s = continueRetired(g, moved(now, "another-build"))!;
      return s.screen.screen === "encounter" ? (s.screen.enc.mech?.[own.id] as { bells?: unknown } | undefined)?.bells : "no fight";
    };
    expect(bells(keeps(true))).toEqual([3]);
    expect(bells(keeps(false))).toBeUndefined();
  });

  // Regression (Pelagic's lead, 2026-12-22): 13 of 82 old fights were refused, for a move renamed since they were saved.
  it("has a foe about to make a move that is gone make the one its pattern has there now", () => {
    let s = now;
    const seen = new Set<string>();
    for (let turn = 1; turn <= 5 && s.screen.screen === "encounter"; turn++) {
      const { enc } = s.screen;
      for (const e of enc.enemies) if (e.intent !== null) seen.add(e.intent.action);
      const gone = <T extends { readonly intent: ShownIntent | null }>(x: T): T => (x.intent === null ? x : { ...x, intent: { ...x.intent, action: "a_move_renamed" as ActionId } });
      const old = moved({ ...s, screen: { ...s.screen, enc: { ...enc, enemies: enc.enemies.map(gone), scene: gone(enc.scene) } } }, "another-build");
      expect(continueRetired(noir, old), `turn ${turn}`).toEqual(s);
      const end = legalActions(noir, s).find((l) => l.action.t === "endTurn")!;
      const r = step(noir, s, end.action);
      if (!r.ok) throw new Error("the turn did not end");
      s = r.state;
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it("is another build's when it can be shown and not played on", () => {
    const old = moved(now, "another-build");
    const own = noir.rules.mechanics.defining;
    const broken: Game = { ...noir, rules: { ...noir.rules, mechanics: { ...noir.rules.mechanics, defining: { ...own, hooks: { ...own.hooks, afterDraw: () => { throw new Error("a count this build keeps and that one did not"); } } } } } };
    expect(old.screen.screen).toBe("encounter");
    expect(() => observe(broken, old)).not.toThrow();
    expect(continueRetired(noir, old)).not.toBeNull();
    expect(continueRetired(broken, old)).toBeNull();
  });
});
