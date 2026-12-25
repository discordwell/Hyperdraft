// The noir game's one tuning (2026-12-08, BRIEF 5.19, the owner: "we shouldn't have two selectors for 'sort of more
// powerful' and 'even more powerful'"): extra loose folded into the content and dialled, so beside it the game names
// only its witnesses (deals, witnesses.test.ts), and a save of either tuning it had before continues on this one. The named-tuning mechanism stays in core for the
// harness's other games (DESIGN.md 5.6): it is held here on a test game, noir's content with a test tuning beside it.

import { describe, expect, it } from "vitest";
import type { ActionId, CardId, Game, GameState, LeadId, NamedTuning, RelicId, ShownIntent } from "@yard/core";
import { applyTuning, contentHash, continueRetired, defaultTuning, gameForRun, knownVariant, legalActions, newRun, observe, readVariant, seed, step, tuningFaults, tuningOf, variantFileFaults, variantsOf, withDeals, withNamedTuning } from "@yard/core";
import { noir } from "../src/index.ts";

const BASE: NamedTuning = { name: "base", title: "Base", about: "The content as written.", sets: {} };
const STEP: NamedTuning = { name: "step", title: "Step", about: "A test tuning: Jab hits harder.", sets: { "cards.jab.base.effect.0.amount": 7 } };
const tuned: Game = { ...noir, tunings: { base: noir.content, list: [BASE, STEP] } };
const step1 = withNamedTuning(tuned, "step");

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
    expect(continueRetired(noir, now)).toEqual(now);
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
    expect(continueRetired(game, taken)).toEqual(taken);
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

describe("named tunings, on a test game (the mechanism the harness's other games use)", () => {
  it("lists the default first, which sets nothing, and names a tuning only when the game has it", () => {
    expect(variantsOf(tuned).map((v) => [v.name, v.title, v.isDefault])).toEqual([
      ["base", "Base", true],
      ["step", "Step", false],
    ]);
    expect(defaultTuning(tuned)).toBe("base");
    expect(tuningOf(step1)).toBe("step");
    expect(knownVariant(tuned, "step")).toBe("step");
    expect(knownVariant(tuned, "tight")).toBeNull();
    expect(knownVariant(tuned, "")).toBeNull();
    expect(knownVariant(tuned, null)).toBeNull();
  });

  it("is one game a name: the same tuning twice is the same object, and back to the default is the content as written", () => {
    expect(withNamedTuning(tuned, "step")).toBe(step1);
    expect(withNamedTuning(step1, "step")).toBe(step1);
    expect(withNamedTuning(tuned, "base")).toBe(tuned);
    expect(withNamedTuning(step1, "base").content).toBe(noir.content);
    expect(() => withNamedTuning(tuned, "tight")).toThrow(/no tuning "tight": the game has base, step/);
    expect(() => withNamedTuning(noir, "step")).toThrow(/no tuning "step"|has no named tunings/);
  });

  it("refuses a tuning that would change the content's structure, name a path that is not there, or set what is already so", () => {
    const bad = (sets: NamedTuning["sets"]): NamedTuning => ({ name: "bad", title: "Bad", about: "", sets });
    expect(tuningFaults(noir.content, STEP)).toEqual([]);
    expect(tuningFaults(noir.content, bad({ "cards.jab.base.costs": 2 }))).toEqual(["bad: cards.jab.base.costs does not exist"]);
    expect(tuningFaults(noir.content, bad({ "cards.jab.base.cost": "2" }))[0]).toMatch(/holds a number and cannot take "2"/);
    expect(tuningFaults(noir.content, bad({ "cards.jab.base": 2 }))[0]).toMatch(/holds a object/);
    expect(tuningFaults(noir.content, bad({ "cards.jab.base.cost": 1 }))).toEqual(["bad: cards.jab.base.cost is already 1"]);
    expect(applyTuning(noir.content, bad({ "cards.jab.base.keywords": ["exhaust"] })).cards["jab" as keyof typeof noir.content.cards]!.type).toBe("attack");
    expect(() => applyTuning(noir.content, bad({ "economy.maxHpp": 1 }))).toThrow(/does not exist/);
  });

  it("a run under a tuning records it in its state, hashes the tuned content and plays on gameForRun; the default writes nothing", () => {
    const state = newRun(tuned, { seed: seed(5), difficulty: "hard", tuning: "step" });
    expect(state.run.tuning).toBe("step");
    expect(state.contentHash).toBe(contentHash(step1.content));
    expect(state.contentHash).not.toBe(contentHash(noir.content));
    expect(gameForRun(tuned, state.run)).toBe(step1);
    expect(newRun(step1, { seed: seed(5), difficulty: "hard" })).toEqual(state);
    const obs = observe(step1, state);
    expect(obs.run.tuning).toEqual({ name: "step", title: "Step", isDefault: false });
    const r = step(step1, state, obs.legal[0]!.action);
    expect(r.ok && r.state.run.tuning).toBe("step");
    const plain = newRun(tuned, { seed: seed(5), difficulty: "regular" });
    expect("tuning" in plain.run).toBe(false);
    expect(newRun(tuned, { seed: seed(5), difficulty: "regular", tuning: "base" })).toEqual(plain);
    expect(observe(tuned, plain).run.tuning).toEqual({ name: "base", title: "Base", isDefault: true });
  });

  it("reads a variant file into a named tuning, and refuses a file that is not one, with the reason", () => {
    expect(readVariant("step", { title: STEP.title, about: STEP.about, sets: STEP.sets })).toEqual(STEP);
    expect(variantFileFaults("loose", { title: "Loose", about: "x", sets: {} })).toEqual([]);
    expect(variantFileFaults("Extra Loose", { title: "x", about: "x", sets: {} })[0]).toMatch(/lower-case words/);
    expect(variantFileFaults("x", { title: "", about: "x", sets: {} })).toEqual(["its title is missing"]);
    expect(variantFileFaults("x", { title: "X", about: "x", sets: { "cards.jab.base.cost": { n: 1 } } })[0]).toMatch(/is not a number/);
    expect(variantFileFaults("x", { name: "y", title: "X", about: "x", sets: {} })[0]).toMatch(/not its file's name/);
    expect(variantFileFaults("x", { title: "X", about: "x", sets: {}, odds: 3 })[0]).toMatch(/does not take/);
    expect(() => readVariant("x", null)).toThrow(/holds an object/);
  });
});
