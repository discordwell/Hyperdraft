// Who calls in Act 3 (fights.md 9), and what an answer does to the cases after it: a thing for your next case or two does
// what it says there and goes by itself.

import { describe, expect, it } from "vitest";
import type { Game, GameState, RelicId } from "@yard/core";
import { buildExampleState, caseId, caseSteps, leadId, legalActions, observe, relicId } from "@yard/core";
import { SAL_MASKED } from "../src/act3/enemies.ts";
import { SAL_TAKEN } from "../src/act3/flags.ts";
import { end, noir as real, start } from "./verify/helpers.ts";
import { CLEAR, act, fight, list, morningsOf, noir, says, seen, waves, won } from "./callers-kit.ts";

const morning = morningsOf(3, leadId("a3_65_the_client_wants_to_go"));

describe("callers in Act 3", () => {
  it("one is there on the first morning, and each says a price or a gift for every answer", () => {
    for (const c of list.filter((x) => x.act === 3 && x.on?.answered === undefined)) {
      const s = morning(c.id, { relics: ["umbrella" as RelicId], favors: ["kid_donnelly" as never], leftBehind: { cards: [CLEAR], relics: ["thermos" as RelicId] } });
      const o = observe(noir, s).screen;
      const at = o.view === "board" ? o.caller : undefined;
      expect(at?.name).toBe(c.name);
      for (const w of at!.ways) expect([w.label, w.gets.length > 0, w.key !== null]).toEqual([w.label, true, true]);
    }
  });

  it("the black cloth holds the first to come in back a turn, in every case", () => {
    const [plain, later] = [fight("the_midnight_reading", []), fight("the_midnight_reading", ["black_cloth"])].map(waves);
    expect(later).toEqual(plain!.map((t, i) => (i === 0 ? (t as number) + 1 : t)));
  });

  it("but not whoever somebody calls, as it says: the Recorder's Lamplighter is there the turn after he finds your page", () => {
    const [plain, cloth] = [[], ["black_cloth"]].map((relics) => {
      const s = start(real, { case: "every_death_in_harrow", deck: Array<string>(12).fill("duck"), hp: 900, difficulty: "hard", relics });
      expect(seen(s).enemies[0]!.intent?.action).toBe("finds_your_page");
      return { due: waves(s), comes: seen(end(real, s)).enemies.length - seen(s).enemies.length };
    });
    expect(cloth!.due).not.toEqual(plain!.due);
    expect([plain!.comes, cloth!.comes]).toEqual([1, 1]);
    expect(says(fight("the_midnight_reading", ["black_cloth"]), "black_cloth")).toContain("but not if somebody calls them or you clear the room");
  });

  // Regression (2026-12-24): with everybody down who would hit you, the Lamplighter came with your next turn on Hard,
  // cloth or no cloth.
  it("and whoever comes sooner because the room has gone quiet comes a turn later too; a room you clear has them at once", () => {
    const sweep = (id: string, relics: string[]) => {
      const s = start(noir, { case: id, deck: Array<string>(12).fill(CLEAR), hp: 900, difficulty: "hard", relics });
      const t = act(s, legalActions(noir, s).find((l) => l.action.t === "play")!.key);
      if (t.screen.screen !== "encounter") throw new Error("the fight is over");
      return { due: waves(t)[0], came: t.screen.enc.waves[0]!.came };
    };
    expect([[], ["black_cloth"]].map((relics) => sweep("every_death_in_harrow", relics))).toEqual([{ due: 2, came: 0 }, { due: 3, came: 0 }]);
    expect(sweep("rats_in_the_coal_cellar_act3", ["black_cloth"]).came).toBe(1);
  });

  it("with your light out nobody new comes in and no intent is shown; it goes after the case", () => {
    const s = fight("the_midnight_reading", ["a_dark_window"]);
    expect(waves(s)).toEqual([]);
    expect(seen(s).enemies.every((e) => e.intent === null)).toBe(true);
  });

  // Alderman Ashworth comes through the glass as his house's second beat opens and Graves comes to his own door on turn 2:
  // kept out like anybody else, they left the last case and an elite's that nobody could win or lose.
  it("and whoever a Defeat step names comes all the same, so every case can be closed", () => {
    const wilds = { ...noir, content: { ...noir.content, cards: { ...noir.content.cards, [CLEAR]: { ...noir.content.cards[CLEAR]!, symbols: ["wild"] } } } } as Game;
    const named = Object.values(noir.content.cases).filter((c) => c.act === 3 && caseSteps(c).some((x) => x.goals.length === 1 && x.goals[0].goal === "defeat" && !c.enemies.some((e) => e.enemy === (x.goals[0] as { enemy: unknown }).enemy)));
    expect(named.map((c) => c.id)).toEqual(expect.arrayContaining(["ashworths_mirrors", "the_ashworth_house_bell_candle"]));
    for (const c of named) expect(["cracked", "passed"], c.id).toContain(won(fight(c.id, ["a_dark_window"], {}, wilds), wilds).run.lastEncounter?.way);
  });

  it("the broken mirror lasts two cases, says how many are left, and keeps a beaten man down", () => {
    const run = morning("the_mirror_in_the_hall");
    let s = act(run, ":break");
    expect([s.run.hp, says(s, "a_broken_mirror")]).toEqual([30, "In your next 2 cases, whoever goes down stays down."]);
    s.run.worn = { ["a_broken_mirror" as RelicId]: 1 };
    expect(says(s, "a_broken_mirror")).toBe("In your next case, whoever goes down stays down.");
    const up = (f: GameState) => seen(f).enemies.flatMap((e) => (e.traits ?? []).map((t) => t.id)).includes("gets_up");
    expect([up(fight("the_wake_for_augie_sloane", [])), up(fight("the_wake_for_augie_sloane", ["a_broken_mirror"]))]).toEqual([true, false]);
    s = fight("grudge_night", ["a_broken_mirror", "phone_off_the_hook"]);
    // Everybody beaten, twice over: the phone is used up by the first case, the mirror by the second.
    s = won(s);
    expect(s.run.relics).toEqual(["a_broken_mirror"]);
    expect(s.run.worn).toEqual({ a_broken_mirror: 1 });
    // Two men at 9 gold, twice.
    expect(s.run.gold).toBe(36);
  });

  it("Dot's way with a lock shows on the cards: a key is there twice", () => {
    const key = Object.values(noir.content.cards).find((c) => c.type !== "junk" && c.symbols.length === 1 && c.symbols[0] === "key")!;
    const s = buildExampleState(noir, { case: caseId("the_toll_on_hill_road"), difficulty: "regular", act: 3, hp: 900, gold: 0, deck: Array.from({ length: 12 }, (_, i) => ({ label: `c${i}`, card: key.id, upgraded: false })), relics: [relicId("dots_way_with_a_lock")], flags: [], shuffles: [], picks: [], enemies: {} });
    expect(seen(s).hand[0]!.symbols).toEqual(["key", "key"]);
  });

  it("two days go by with their leads and all your health is back; a friend sold is gone", () => {
    const s = morning("the_rent", { favors: ["kid_donnelly" as never] });
    expect(act(s, ":days").run).toMatchObject({ day: 5, hp: s.run.maxHp });
    const sold = act(s, ":friend");
    expect([sold.screen.screen, sold.run.favors]).toEqual(["reward", []]);
    expect(legalActions(noir, morning("the_rent", { day: 9 as never })).map((l) => l.key).some((k) => k.endsWith(":days"))).toBe(false);
  });

  it("Sorkin lays out the best cards you left behind, upgraded, and what was left is kept from every reward", () => {
    let s = act(morning("sorkin_shuts_up_shop", { leftBehind: { cards: [CLEAR], relics: [] } }), ":card");
    s = act(s, `takeCard:${CLEAR}`);
    expect(Object.values(s.run.deck).find((c) => c.card === CLEAR)).toMatchObject({ tier: 1 });
    const pick = act(morning("the_rent", { favors: ["kid_donnelly" as never] }), ":friend");
    const offered = legalActions(noir, pick).flatMap((l) => (l.action.t === "takeRelic" ? [l.action.relic] : []));
    expect(act(pick, `takeRelic:${offered[0]}`).run.leftBehind).toEqual({ cards: [], relics: offered.slice(1) });
  });

  it("across the street there is a fight, and the same morning after it", () => {
    const at = morning("the_lit_window", { hp: 900, maxHp: 900 });
    for (const c of Object.values(at.run.deck)) (c as { card: typeof CLEAR }).card = CLEAR;
    let s = act(at, ":over");
    expect(seen(s).case.name).toBe("The Other Mr. Sloane");
    s = won(s);
    for (let i = 0; i < 9 && s.screen.screen !== "board"; i++) s = act(s, legalActions(noir, s)[0]!.key);
    expect([s.screen.screen, s.run.day, s.run.closed]).toEqual(["board", 3, ["the_other_mr_sloane"]]);
  });

  it("told where he is, they bring Big Sal to the last case", () => {
    const s = act(morning("big_sal_on_the_landing"), ":tell");
    expect([s.run.gold, s.run.flags.includes(SAL_TAKEN)]).toEqual([410, true]);
    const last = fight("pruitt_against_the_ashworth_trust", [], { flags: [SAL_TAKEN] });
    expect(seen(last).enemies.map((e) => e.enemy)).toContain(SAL_MASKED);
  });
});
