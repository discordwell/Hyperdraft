// The rules marked (order) in bible part 1 section 2: 13, 21, 51, 52, 53, 65,
// 68, 69, 95, 96, 115, 138 and 140. Each test is the smallest state whose
// outcome differs between the stated order and a plausible wrong one.

import { describe, expect, it } from "vitest";
import type { EnemyDef, GameState, Op, RelicDef, Trigger } from "@yard/core";
import { actionId, cardUid, eliteDays, enemyId, leadId, newRun, observe, relicId, seed, stepKey } from "@yard/core";
import { act, caseOf, caseShape, DUMMY, edit, enc, end, flatEvents, gameWith, noir, play, POST, setHand, skill, start, sym, symbolsGoal } from "./helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };

function relic(id: string, triggers: Trigger[]): RelicDef {
  return { id: relicId(id), name: id, rarity: "common", passives: { triggers, statics: [] } };
}
function pattern(effect: Op[]) {
  const a = { id: actionId("act"), name: "Act", effect };
  return { actions: [a] as [typeof a], opener: [], then: { kind: "cycle" as const, order: [a.id] as [typeof a.id] }, swaps: [] };
}
function enemyDef(id: string, hp: number, effect: Op[], triggers: Trigger[] = []): EnemyDef {
  return { id: enemyId(id), name: id, acts: [1], role: "test", hp, pattern: pattern(effect), triggers };
}
const drunkAmount = { base: 0, per: 1, of: { count: "drunk" as const } };

// Relics and a Habit whose effects reveal the order they ran in.
const relics: RelicDef[] = [
  relic("v_hand_block", [{ on: "turnStart", when: null, effect: [{ op: "block", amount: { base: 0, per: 1, of: { count: "differentSymbols", in: "otherCards" } } }] }]),
  relic("v_set3", [{ on: "turnStart", when: null, effect: [{ op: "setDrunk", n: 3 }] }]),
  relic("v_grit_drunk", [{ on: "turnStart", when: null, effect: [{ op: "gainGrit", n: drunkAmount }] }]),
  relic("v_start_grit_drunk", [{ on: "encounterStart", when: null, effect: [{ op: "gainGrit", n: drunkAmount }] }]),
  relic("v_start_junk", [{ on: "encounterStart", when: null, effect: [{ op: "addJunk", card: "bruise" as never, to: "drawTop" }] }]),
  relic("v_start_block", [{ on: "encounterStart", when: null, effect: [{ op: "block", amount: 7 }] }]),
];
const habitSet1 = {
  id: "v_habit_set1" as never, name: "Set1", rarity: "common" as const, archetype: "neutral" as const, type: "habit" as const, symbols: ["book"] as never,
  base: { cost: 0, keywords: [], effect: [], passives: { triggers: [{ on: "turnStart", when: null, effect: [{ op: "setDrunk", n: 1 }] }], statics: [] } },
  upgraded: { cost: 0, keywords: [], effect: [], passives: { triggers: [{ on: "turnStart", when: null, effect: [{ op: "setDrunk", n: 1 }] }], statics: [] } },
} as never;

const enemies: EnemyDef[] = [
  enemyDef("v_hold", 50, [{ op: "applyStatus", status: "grit", stacks: 1, target: { sel: "allEnemies" } }]),
  enemyDef("v_hit3", 50, [{ op: "attack", amount: 3, times: 1 }]),
  enemyDef("v_hit9", 50, [{ op: "attack", amount: 9, times: 1 }]),
  enemyDef("v_guard", 50, [{ op: "gainBlock", amount: 6, target: { sel: "self" } }]),
  enemyDef("v_frail", 3, [{ op: "attack", amount: 10, times: 1 }]),
  enemyDef("v_caller", 50, [{ op: "summon", enemy: enemyId("v_hit3"), count: 1, upTo: null }]),
  enemyDef("v_watch", 200, [], [{ on: "anyStepFilled", when: null, effect: [{ op: "applyStatus", status: "grit", stacks: 1, target: { sel: "allEnemies" } }] }]),
];
const E = (id: string) => enemyId(id);

const sceneGrit = { name: "Gritty", pattern: pattern([{ op: "applyStatus", status: "grit", stacks: 1, target: { sel: "allEnemies" } }]) };

const cases = [
  caseOf("o_post", { enemies: [POST], steps: [big] }),
  caseOf("o_heat", { enemies: [E("v_hit3")], heatTurn: 1, steps: [big] }),
  caseOf("o_rowlr", { enemies: [E("v_hold"), E("v_hit3")], steps: [big] }),
  caseOf("o_rowrl", { enemies: [E("v_hit3"), E("v_hold")], steps: [big] }),
  caseOf("o_scene", { enemies: [E("v_hit3")], scene: sceneGrit, steps: [big] }),
  caseOf("o_guard", { enemies: [E("v_guard")], steps: [big] }),
  caseOf("o_frail", { enemies: [E("v_frail")], steps: [big] }),
  caseOf("o_hit9", { enemies: [E("v_hit9")], steps: [big] }),
  caseOf("o_caller", { enemies: [E("v_caller")], steps: [big] }),
  caseOf("o_survive", { enemies: [E("v_hit3")], steps: [{ key: "s", goals: [{ goal: "survive", turns: 2 }] as never }] }),
  caseOf("o_defeat_two", { enemies: [DUMMY, POST], steps: [{ key: "d", goals: [{ goal: "defeat", enemy: DUMMY }] as never }] }),
  caseOf("o_one_lips", { enemies: [POST], steps: [{ key: "a", goals: [symbolsGoal(1, "lips")] as never }] }),
  caseOf("o_onfill_rewrite", {
    enemies: [POST],
    steps: [
      { key: "a", goals: [symbolsGoal(1, "lips")] as never, onFill: [{ op: "rewriteStep", step: { step: "key", key: stepKey("b") }, to: { name: "b2", goals: [symbolsGoal(2, "lens")], onFill: [], startProgress: [] } as never }] },
      { key: "b", goals: [symbolsGoal(2, "key")] as never },
      { key: "c", goals: [symbolsGoal(9, "boot")] as never },
    ],
  }),
  caseOf("o_onfill_summon", {
    enemies: [E("v_watch")],
    steps: [
      { key: "a", goals: [symbolsGoal(1, "lips")] as never, onFill: [{ op: "summon", enemy: DUMMY, count: 1, upTo: null }] },
      { key: "c", goals: [symbolsGoal(9, "boot")] as never },
    ],
  }),
  // Step a starts full from a flag (rule 141) and fills as the encounter settles, bringing an enemy.
  caseOf("o_settle_summon", {
    enemies: [POST],
    steps: [
      { key: "a", goals: [symbolsGoal(1, "lips")] as never, startProgress: [{ flag: "cufflink", amount: 1 }], onFill: [{ op: "summon", enemy: DUMMY, count: 1, upTo: null }] },
      { key: "c", goals: [symbolsGoal(9, "boot")] as never },
    ],
  }),
  caseOf("o_press_summon", {
    enemies: [POST],
    steps: [
      { key: "a", goals: [symbolsGoal(1, "lips")] as never, onFill: [{ op: "summon", enemy: DUMMY, count: 1, upTo: null }] },
      { key: "c", goals: [symbolsGoal(9, "boot")] as never },
    ],
  }),
];
const cards = [sym("v_lips", "lips"), sym("v_lens", "lens"), sym("v_key", "key"), sym("v_boot", "boot"), habitSet1];
const g = gameWith({ cases, cards, relics, enemies });

const DUCKS = Array<string>(10).fill("duck");
const hp = (s: GameState) => s.run.hp;

describe("rule 13: Block, Bleeding, Drunk, energy, draw, then start-of-turn effects (relics in the order got, then Habits)", () => {
  it("Block is removed before the draw, so a Block gained from a draw pair stays (Matchbook)", () => {
    // Turn 2 draws Jab, Jab, Duck, Duck, Duck: three pairs, 6 Block, which must survive the turn start.
    let s = start(g, { case: "o_post", deck: ["duck", "duck", "duck", "duck", "duck", "jab", "jab", "duck", "duck", "duck"], relics: ["matchbook"] });
    s = edit(s, (c) => { enc(c).player.block = 9; });
    s = end(g, s, []);
    expect(enc(s).player.block).toBe(6);
  });
  it("Bleeding is lost before the draw: a lethal bleed ends the encounter with no draw", () => {
    let s = start(g, { case: "o_post", deck: DUCKS, hp: 3 });
    s = edit(s, (c) => { enc(c).player.statuses.bleeding = 3; });
    const r = act(g, s, { t: "endTurn", spend: [], optionalFirst: false });
    expect(r.state.screen.screen).toBe("over");
    expect(flatEvents(r.events).filter((e) => e.e === "cardMoved" && e["to"] === "hand")).toEqual([]);
  });
  it("Drunk drops before start-of-turn effects read it", () => {
    let s = start(g, { case: "o_post", deck: DUCKS, relics: ["v_grit_drunk"] });
    s = edit(s, (c) => { enc(c).player.drunk = 2; enc(c).player.statuses.grit = 0; });
    s = end(g, s, []);
    expect(enc(s).player.drunk).toBe(1);
    expect(enc(s).player.statuses.grit).toBe(1);
  });
  it("energy is set before start-of-turn effects, so Rap Sheet's energy is kept", () => {
    let s = start(g, { case: "o_post", deck: DUCKS, relics: ["rap_sheet"] });
    s = edit(s, (c) => { const st = enc(c).enemies[0]!.statuses; st.exposed = 2; st.shaken = 2; st.bleeding = 2; });
    s = end(g, s, []);
    expect(enc(s).player.energy).toBe(4);
  });
  it("cards are drawn before start-of-turn effects, which see the new hand", () => {
    // Turn 2's hand: Jab [boot], Gumshoe [lens, key], Sweet Talk [lips], Case File [book, lens], Duck [key]: 5 kinds.
    const s = end(g, start(g, { case: "o_post", deck: [...Array<string>(5).fill("duck"), "jab", "gumshoe", "sweet_talk", "case_file", "duck"], relics: ["v_hand_block"] }), []);
    expect(enc(s).player.block).toBe(5);
  });
  it("relics run in the order got: setDrunk 3 then Grit = Drunk gives 3; the other order gives 0", () => {
    const first = start(g, { case: "o_post", deck: DUCKS, relics: ["v_set3", "v_grit_drunk"] });
    expect(enc(first).player.statuses.grit).toBe(3);
    const second = start(g, { case: "o_post", deck: DUCKS, relics: ["v_grit_drunk", "v_set3"] });
    expect(enc(second).player.statuses.grit).toBe(0);
  });
  it("Habits run after relics: a Habit setting Drunk 1 has the last word over a relic setting 3", () => {
    let s = start(g, { case: "o_post", deck: ["v_habit_set1", ...DUCKS.slice(1)], relics: ["v_set3"] });
    s = play(g, s, 1);
    s = end(g, s, []);
    expect(enc(s).player.drunk).toBe(1);
  });
});

describe("rule 21: spend, Hunch, placement, Floor, discard but Pocket, then your Exposed and Shaken drop", () => {
  it("your Exposed drops by 1 at the end of your turn, before the enemy attacks", () => {
    let s = start(g, { case: "o_heat", deck: DUCKS });
    s = edit(s, (c) => { const e = enc(c); (e as { heatTurn: number }).heatTurn = 99; e.player.statuses.exposed = 1; });
    s = end(g, s, []);
    expect(hp(s)).toBe(67);
  });
  it("Hunch wilds are placed with the spend, and the Floor is checked after placement", () => {
    let s = start(g, { case: "o_one_lips", deck: ["case_file", "gumshoe", "rough_up", ...DUCKS.slice(3)] });
    // Case File [book, lens] + Gumshoe [lens, key]: 3 kinds, no Hunch; nothing fits lips, so the Floor's wild closes it.
    const r = act(g, s, { t: "endTurn", spend: [cardUid(1), cardUid(2)], optionalFirst: false });
    const order = flatEvents(r.events).map((e) => e.e).filter((e) => ["spent", "hunch", "placed", "floor", "symbolsLost"].includes(e));
    expect(order).toEqual(["spent", "symbolsLost", "floor", "placed"]);
    expect(r.state.screen.screen).toBe("reward");
  });
  it("Pocket cards stay and the rest of the hand is discarded", () => {
    let s = start(g, { case: "o_post", deck: ["ace_in_the_hole", ...DUCKS.slice(1)] });
    s = end(g, s, []);
    expect(enc(s).piles.hand.map((h) => h.uid)).toEqual([1, 6, 7, 8, 9, 10]);
  });
});

describe("rule 50: every encounter shows its Heat turn", () => {
  it("the cellar shows Heat on turn 5 to the player", () => {
    const o = observe(noir, start(noir, { case: "wine_cellar", deck: DUCKS }));
    if (o.screen.view !== "encounter") throw new Error("no encounter");
    expect(o.screen.heatTurn).toBe(5);
  });
  it("every case shows the Heat turn it states, on every turn", () => {
    for (const c of Object.values(noir.content.cases)) {
      let s = start(noir, { case: c.id, deck: DUCKS });
      for (let t = 0; t < 2 && s.screen.screen === "encounter"; t++) {
        const o = observe(noir, s);
        if (o.screen.view !== "encounter") break;
        expect([c.id, o.screen.heatTurn]).toEqual([c.id, c.heatTurn]);
        s = end(noir, s, []);
      }
    }
  });
});

describe("rule 51: Heat, then each enemy left to right, then the Scene", () => {
  it("Heat's Grit comes before the enemies act", () => {
    const s = end(g, start(g, { case: "o_heat", deck: DUCKS }), []);
    expect(hp(s)).toBe(66);
  });
  it("enemies act left to right: a Grit giver on the left raises the attacker on its right this turn", () => {
    expect(hp(end(g, start(g, { case: "o_rowlr", deck: DUCKS }), []))).toBe(66);
    expect(hp(end(g, start(g, { case: "o_rowrl", deck: DUCKS }), []))).toBe(67);
  });
  it("the Scene acts after the enemies", () => {
    const s = end(g, start(g, { case: "o_scene", deck: DUCKS }), []);
    expect(hp(s)).toBe(67);
    expect(enc(s).enemies[0]!.statuses.grit).toBe(1);
  });
});

describe("rule 52: an enemy's Block is removed, then it bleeds, then it acts", () => {
  it("Block gained by its own intent survives into your turn", () => {
    const s = end(g, start(g, { case: "o_guard", deck: DUCKS }), []);
    expect(enc(s).enemies[0]!.block).toBe(6);
  });
  it("an enemy's Block is removed when it acts", () => {
    let s = start(g, { case: "o_post", deck: DUCKS });
    s = edit(s, (c) => { enc(c).enemies[0]!.block = 9; });
    expect(enc(end(g, s, [])).enemies[0]!.block).toBe(0);
  });
  it("an enemy that bleeds to death does not act", () => {
    let s = start(g, { case: "o_frail", deck: DUCKS });
    s = edit(s, (c) => { enc(c).enemies[0]!.statuses.bleeding = 3; });
    const r = act(g, s, { t: "endTurn", spend: [], optionalFirst: false });
    expect(hp(r.state)).toBe(70);
  });
});

describe("rule 54: an enemy that arrives joins the right end and first acts on the next enemy turn", () => {
  it("a Biter brought by an enemy's intent does not bite on the turn it arrives", () => {
    let s = start(g, { case: "o_caller", deck: DUCKS });
    s = end(g, s, []);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["v_caller", "v_hit3"]);
    expect(hp(s)).toBe(70);
    s = end(g, s, []);
    // Turn 2: the first Biter bites 3; the second one, new this turn, does not.
    expect(hp(s)).toBe(67);
  });
});

describe("rule 53: after the Scene, Survive gains 1, enemies' Exposed and Shaken drop, then next intents show", () => {
  it("Survive 2 fills at the end of enemy turn 2, after the enemy has acted on that turn", () => {
    let s = start(g, { case: "o_survive", deck: DUCKS });
    s = end(g, s, []);
    expect(caseShape(s)).toEqual(["s1/2"]);
    expect(hp(s)).toBe(67);
    s = end(g, s, []);
    expect(s.screen.screen).toBe("reward");
    expect(s.run.lastEncounter?.turns).toBe(2);
    expect(hp(s)).toBe(69);
  });
  it("an enemy's Shaken drops by 1 after the enemy turn, not before it acts", () => {
    let s = start(g, { case: "o_hit9", deck: DUCKS });
    s = edit(s, (c) => { enc(c).enemies[0]!.statuses.shaken = 1; });
    s = end(g, s, []);
    // 9 x 0.75 = 6.75 -> 6, then Shaken 1 -> 0.
    expect(hp(s)).toBe(64);
    expect(enc(s).enemies[0]!.statuses.shaken).toBe(0);
  });
});

describe("rule 65: number, + Grit, x1.5 Exposed, x0.75 Shaken, round down once, then Block", () => {
  it("Grit is added before the Exposed multiplier: (3 + 1) x 1.5 = 6, not 3 x 1.5 + 1 = 5", () => {
    let s = start(g, { case: "o_heat", deck: DUCKS });
    s = edit(s, (c) => { const e = enc(c); (e as { heatTurn: number }).heatTurn = 99; e.enemies[0]!.statuses.grit = 1; e.player.statuses.exposed = 2; });
    expect(hp(end(g, s, []))).toBe(64);
  });
  it("rounding happens once: 9 x 1.5 x 0.75 = 10.125 -> 10, not (13) x 0.75 -> 9", () => {
    let s = start(g, { case: "o_hit9", deck: DUCKS });
    s = edit(s, (c) => { const e = enc(c); e.enemies[0]!.statuses.shaken = 1; e.player.statuses.exposed = 2; });
    expect(hp(end(g, s, []))).toBe(60);
  });
  it("Block absorbs the rounded hit", () => {
    let s = start(g, { case: "o_hit9", deck: DUCKS });
    s = edit(s, (c) => { const e = enc(c); e.enemies[0]!.statuses.shaken = 1; });
    s = play(g, s, 1);
    // Block 5 against 6.
    expect(hp(end(g, s, []))).toBe(69);
  });
});

describe("rule 68: parts in the order written, several targets left to right", () => {
  it("Bar Brawl's hits land left to right on each pass", () => {
    const c = caseOf("o_two_posts", { enemies: [POST, POST], steps: [big] });
    const gg = gameWith({ cases: [c] });
    const s = start(gg, { case: "o_two_posts", deck: ["bar_brawl", ...DUCKS.slice(1)] });
    const r = act(gg, s, { t: "play", card: cardUid(1), target: null });
    const targets = flatEvents(r.events).filter((e) => e.e === "hit").map((e) => (e["target"] as { uid: number }).uid);
    expect(targets).toEqual([1, 2, 1, 2]);
  });
  it("Rough Up deals its damage before it applies Exposed (9, not 13)", () => {
    const s = play(g, start(g, { case: "o_post", deck: ["rough_up", ...DUCKS.slice(1)] }), 1, 1);
    expect(enc(s).enemies[0]!.hp).toBe(191);
  });
});

describe("rule 69: after each hit, your 0 HP first, then defeated enemies and their Defeat steps, then victory", () => {
  it("at 0 HP the encounter is lost even though the same hit completes the case", () => {
    let s = start(g, { case: "o_defeat_two", deck: ["jab", ...DUCKS.slice(1)] });
    s = edit(s, (c) => { c.run.hp = 0; });
    const r = act(g, s, { t: "play", card: cardUid(1), target: 1 as never });
    expect(r.state.run.lastEncounter?.result).toBe("loss");
  });
  it("a kill that completes the last Defeat step wins at once", () => {
    const s = play(g, start(g, { case: "o_defeat_two", deck: ["jab", ...DUCKS.slice(1)] }), 1, 1);
    expect(s.run.lastEncounter?.result).toBe("victory");
  });
});

describe("rule 95: shuffle, clear, start-of-encounter effects in the order got, first intents, then turn 1", () => {
  it("the draw pile is formed before start-of-encounter effects: a card put on top is drawn first", () => {
    const s = start(g, { case: "o_post", deck: DUCKS, relics: ["v_start_junk"] });
    const first = enc(s).piles.hand[0]!.uid;
    expect(s.run.deck[first]!.card).toBe("bruise");
  });
  it("start-of-encounter effects run in the order got", () => {
    expect(enc(start(g, { case: "o_post", deck: DUCKS, relics: ["gin_mill", "v_start_grit_drunk"] })).player.statuses.grit).toBe(3);
    expect(enc(start(g, { case: "o_post", deck: DUCKS, relics: ["v_start_grit_drunk", "gin_mill"] })).player.statuses.grit).toBe(0);
  });
  it("intents are shown after start-of-encounter effects: an enemy brought by Press Card's Fill shows an intent on turn 1", () => {
    const s = start(g, { case: "o_press_summon", deck: DUCKS, relics: ["press_card"] });
    expect(caseShape(s)).toEqual(["done", "0/9"]);
    expect(enc(s).enemies.map((e) => e.intent === null)).toEqual([false, false]);
  });
  it("intents are shown after the case settles: an enemy brought by a step that starts full (rule 141) shows an intent on turn 1", () => {
    const s = start(g, { case: "o_settle_summon", deck: DUCKS, flags: ["cufflink"] });
    expect(caseShape(s)).toEqual(["done", "0/9"]);
    expect(enc(s).enemies.map((e) => e.intent === null)).toEqual([false, false]);
    expect(observe(g, s).screen).toMatchObject({ enemies: [{ name: "Post" }, { name: "Dummy" }] });
  });
  it("Block from a start-of-encounter effect is kept through turn 1 and removed as turn 2 starts (rule 13)", () => {
    const s = start(g, { case: "o_post", deck: DUCKS, relics: ["v_start_block"] });
    expect(enc(s).player.block).toBe(7);
    expect(enc(end(g, s, [])).player.block).toBe(0);
  });
});

describe("rule 96: heal, gold, relic, card choice, then follow-up leads join", () => {
  it("the cellar's follow-up joins only after the card choice", () => {
    // The cellar edited to its last step, so one lips closes it.
    let w = start(noir, { case: "wine_cellar", deck: ["sweet_talk", ...DUCKS.slice(1)], hp: 60 });
    w = edit(w, (c) => { for (const st of enc(c).progress.steps.slice(0, 3)) st.filled = true; });
    const r = act(noir, w, { t: "endTurn", spend: [cardUid(1)], optionalFirst: false });
    expect(r.state.run.hp).toBe(65);
    expect(r.state.run.gold).toBe(114);
    expect(r.state.screen.screen).toBe("reward");
    expect(r.state.run.leads.map((l) => l.lead)).not.toContain(leadId("a1_2_employers_letter"));
    const after = act(noir, r.state, { t: "skipCard" }).state;
    expect(after.run.leads.map((l) => l.lead)).toContain(leadId("a1_2_employers_letter"));
  });
});

describe("rule 115: from day 3, leads past their last day go cold, then the day's new lead arrives", () => {
  it("an expired follow-up leaves before the new lead arrives, so no other lead is evicted", () => {
    let s = newRun(noir, { seed: seed(7), difficulty: "regular" });
    const elites = eliteDays(noir, s.run);
    const day = [5, 6, 7, 8, 9].find((d) => !elites.includes(d + 1) && d + 1 !== 4)!;
    s = edit(s, (c) => {
      c.screen = { screen: "board" };
      c.run.day = day;
      c.run.offDutyLeft = 4;
      c.run.leads = [
        { lead: leadId("a1_2_employers_letter"), lastDay: day, soured: false },
        { lead: leadId("a1_1_wine_cellar"), lastDay: day + 2, soured: false },
        { lead: leadId("a1_6_ninth_street"), lastDay: day + 3, soured: false },
        { lead: leadId("a1_7_tar_street"), lastDay: day + 4, soured: false },
      ];
      c.run.offered = [leadId("a1_1_wine_cellar"), leadId("a1_6_ninth_street"), leadId("a1_7_tar_street"), leadId("a1_2_employers_letter")];
    });
    s = act(noir, s, { t: "offDuty", what: "rest" }).state;
    const open = s.run.leads.map((l) => l.lead as string);
    expect(open.slice(0, 3)).toEqual(["a1_1_wine_cellar", "a1_6_ninth_street", "a1_7_tar_street"]);
    expect(open.length).toBe(4);
  });
});

describe("rule 138: a step's on-fill effect happens before the remaining symbols move on", () => {
  it("step 1's on-fill rewrites step 2 to lens, and this turn's lens then fills it", () => {
    let s = start(g, { case: "o_onfill_rewrite", deck: ["v_lips", "v_lens", "v_lens", ...DUCKS.slice(3)] });
    s = edit(s, (c) => { enc(c).encounterSpendDelta = 1; });
    s = end(g, s, [1, 2, 3]);
    expect(caseShape(s)).toEqual(["done", "done", "0/9"]);
  });
});

describe("rule 140: 'when any step fills' happens after the step's own on-fill effect", () => {
  it("an enemy arriving from the on-fill effect is there for the Grit the watcher gives every enemy", () => {
    const s = end(g, start(g, { case: "o_onfill_summon", deck: ["v_lips", ...DUCKS.slice(1)] }), [1]);
    expect(enc(s).enemies.map((e) => e.statuses.grit)).toEqual([1, 1]);
  });
});

void setHand;
void skill;
