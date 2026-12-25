// Bible part 4 sections 8.3 to 8.5: the case and neutral relics, the
// Fence-only relics and the boss relics. Each relic's text is rendered from its
// data and compared with the bible's, and each is played through the real noir
// rules in a small hand-built state that shows its amounts, targets and timing.

import { describe, expect, it } from "vitest";
import type { GameState, RelicDef, RelicId } from "@yard/core";
import { cardUid, createLog, economyValue, endDay, giveRelic, leadDef, leadLifespan, legalActions, newRun, observe, openStudy, parseSpendPayload, relicText, rollFenceStock, seed, spendAction } from "@yard/core";
import { neutralRelics } from "../src/relics/neutral.ts";
import { fenceRelics } from "../src/relics/fence.ts";
import { bossRelics } from "../src/relics/boss.ts";
import { A1_6 } from "../src/index.ts";
import { act, ADVANCER, attackCard, notSample, BITER, caseOf, caseShape, DUMMY, edit, enc, end, flatEvents, gameWith, noir, play, POST, setHand, skill, start, sym, symbolsGoal } from "./verify/helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };
const lipsStep = (key: string, n = 1) => ({ key, goals: [symbolsGoal(n, "lips")] as never });

const cards = [
  sym("r_boot", "boot"),
  sym("r_lens", "lens"),
  sym("r_lips", "lips"),
  sym("r_book", "book"),
  sym("r_four", "boot", "lens", "lips", "key"),
  sym("r_five", "boot", "lens", "lips", "key", "book"),
  skill("r_exh", ["book"], [], 0, ["exhaust"]),
  skill("r_energy2", [], [{ op: "gainEnergy", n: 2 }]),
  skill("r_cost2", [], [], 2),
  skill("r_fill1", ["wild"], [{ op: "fill", n: 1 }]),
  skill("r_opt2", ["wild"], [{ op: "fill", n: 2, on: "optional" }]),
  // For the doubled pool's relics: a hit on every enemy once for each enemy, a Bleeding, a scry.
  attackCard("r_sweep", ["boot"], [{ op: "damage", amount: 5, times: { base: 0, per: 1, of: { count: "enemies" } }, target: { sel: "allEnemies" } }]),
  skill("r_bleed", ["lips"], [{ op: "applyStatus", status: "bleeding", stacks: 5, target: { sel: "chosen" } }]),
  skill("r_scry2", ["lens"], [{ op: "scry", n: 2 }]),
];

const cases = [
  caseOf("r_post", { enemies: [POST], steps: [big] }),
  caseOf("r_one", { enemies: [POST], steps: [lipsStep("a")] }),
  caseOf("r_three_lips", { enemies: [POST], steps: [lipsStep("a", 3)] }),
  caseOf("r_ab", { enemies: [POST], steps: [lipsStep("a"), big] }),
  // For the Floor: no step takes a boot, so spent boots are lost, not held for a later step (rule 28), and the Floor comes.
  caseOf("r_ab_floor", { enemies: [POST], steps: [lipsStep("a"), { key: "big", goals: [symbolsGoal(40, "lens", "key", "book")] as never }] }),
  caseOf("r_two_posts", { enemies: [POST, POST], steps: [lipsStep("a"), big] }),
  caseOf("r_three", { enemies: [DUMMY, DUMMY, POST], steps: [big] }),
  caseOf("r_two", { enemies: [DUMMY, POST], steps: [big] }),
  caseOf("r_biter", { enemies: [BITER], steps: [big] }),
  caseOf("r_opt", { enemies: [POST], steps: [big], optional: { key: "o" as never, name: "o", goal: symbolsGoal(2, "book") as never, reward: [] } }),
  caseOf("r_rival", { enemies: [ADVANCER], steps: [big], rival: { name: "R", meter: 6, advancedBy: [ADVANCER], result: [] } }),
];

/** This file's relics; part 1's samples are checked in content-plan.test.ts. */
const ours: RelicDef[] = [...neutralRelics, ...fenceRelics, ...bossRelics].filter(notSample);
// The game's own relics are in the pack already, some of them wrapped (src/relics/later.ts): each once.
const G = gameWith({ cases, cards, relics: ours.filter((r) => noir.content.relics[r.id] === undefined) });

const pad = Array.from({ length: 12 }, () => "r_book");
const begin = (c: string, first: string[], relics: string[] = [], hp?: number): GameState =>
  start(G, { case: c, deck: [...first, ...pad], relics, ...(hp === undefined ? {} : { hp }) });

const handUids = (s: GameState) => enc(s).piles.hand.map((h) => h.uid);
const spendAll = (s: GameState, uids: number[]) => act(G, s, spendAction(uids.map(cardUid)));
const blockGained = (events: ReturnType<typeof act>["events"]) =>
  flatEvents(events).filter((e) => e.e === "block" && (e["unit"] as { unit: string }).unit === "player" && (e["delta"] as number) > 0).map((e) => e["delta"]);
const healed = (events: ReturnType<typeof act>["events"]) =>
  flatEvents(events).filter((e) => e.e === "hp" && (e["delta"] as number) > 0).map((e) => e["delta"]);
const encView = (s: GameState) => {
  const v = observe(G, s).screen;
  if (v.view !== "encounter") throw new Error(`not in an encounter: ${v.view}`);
  return v;
};
const widestSpend = (s: GameState) => Math.max(...legalActions(G, s).map((l) => (l.action.t === "endTurn" ? parseSpendPayload(l.action.payload)!.spend.length : 0)));
const offers = (s: GameState) => (s.screen.screen === "reward" && s.screen.queue[0]?.choice === "card" ? s.screen.queue[0].options.length : -1);
const wildsOf = (events: ReturnType<typeof act>["events"], e: "floor" | "hunch") => flatEvents(events).find((x) => x.e === e)?.["wilds"] ?? 0;
const hp = (s: GameState) => enc(s).enemies.map((e) => e.hp);
/** Stacks of a status put on each enemy in these events, by the enemy's uid (1-based place), 0 where none. */
const applied = (events: ReturnType<typeof act>["events"], status: string, enemies: number) =>
  Array.from({ length: enemies }, (_, i) =>
    flatEvents(events)
      .filter((e) => e.e === "status" && e["status"] === status && (e["unit"] as { unit: string; uid?: number }).unit === "enemy" && (e["unit"] as { uid: number }).uid === i + 1 && (e["delta"] as number) > 0)
      .reduce((n, e) => n + (e["delta"] as number), 0),
  );
const scryShown = (s: GameState) => {
  const p = enc(s).pending?.choice;
  return p?.choice === "scryPlace" ? p.revealed.length : 0;
};

// ---------------------------------------------------------------------------

describe("text: every relic prints the bible's text", () => {
  const designed: Record<string, string> = {
    pawn_ticket: "At the start of each case, gain 1 energy.",
    rabbits_foot: "Whenever a symbol you spend fits nothing, gain 2 Block.",
    umbrella: "The first time you are hit in a case, gain 8 Block first.",
    ashtray: "At the end of your turn, Exhaust the leftmost card left in your hand. At the start of your turn, if 3 or more cards are Exhausted this case, gain 1 energy.",
    telephone_slug: "Whenever a step fills, next turn, gain 1 energy.",
    ward_bosss_card: "At the start of turn 2, apply 2 Shaken to all enemies.",
    dime_novel: "Whenever the optional step fills, heal 6. When you close a case, heal 2.",
    rubber_stamp: "When you spend 2 or more cards and none fits, you get 2 wilds, not 1.",
    getaway_car: "At the start of turn 3, apply 3 Shaken to all enemies. Whenever a step fills, apply 1 Shaken to all enemies.",
    union_card: "At the start of your turn, if there are 3 or more enemies, draw 1 card.",
    thermos: "Unused energy carries over to your next turn, up to 10.",
    typewriter: "If you played 1 or fewer cards this turn, your spend limit is 1 higher.",
    loaded_dice: "Spend just 1 card, and you get 1 wild with it.",
    pawnbrokers_loupe: "Card rewards offer 1 more card.",
    forged_library_card: "Study upgrades 3 cards, not 2.",
    wanted_poster: "Leads stay open 1 day longer.",
    shoeshine_kit: "When you close a case, heal 3.",
    smoked_glasses: "Gain 1 more energy each turn. You cannot see enemy intents.",
    desk_drawer: "Your hand is not discarded at the end of your turn.",
    retainer: "Gain 1 more energy each turn. Card rewards offer 1 fewer card.",
    // The words table's name for an off-duty action (noirWords.dayOff, 2026-12-09): the calendar's and the relic's word.
    late_hours: "Gain 1 more energy each turn. You may take 1 fewer day off in each act.",
    violin_case: "Gain 1 more energy each turn. Your spend limit is 1 lower.",
    blank_check: "Your spend limit is 1 higher. At the start of each case, apply 1 Grit to all enemies.",
    lamp_pin: "Draw 2 more cards each turn. Your spend limit is 1 lower. Hunch never happens.",
    // With no run it says what it is on Hard too, where a Rest heals more for anybody without it (2026-12-25).
    float: "You heal no HP when you close a case. On Hard a Rest heals 30% of your HP, not 45%. At the start of each case, Fill 2.",
    // The doubled pool (2026-12-19), as the renderer prints it (T4).
    gossip_column: "Whenever you spend 2 or more cards and none fits, apply 2 Shaken to all enemies.",
    gold_tooth: "Whenever an enemy is defeated or flees on your turn, Fill 1.",
    sap_gloves: "At the end of your turn, if you have 5 or more Block, deal 5 damage to all enemies.",
    roll_of_nickels: "At the end of your turn, if you played 4 or more cards this turn, apply 2 Exposed to all enemies.",
    pullman_ticket: "You may take 1 more day off in each act.",
    old_badge: "Gain 1 more energy each turn. Whenever you scry, scry 2 more. Draw 1 fewer card each turn.",
    revolver: "Your boot symbols are wild. Hunch never happens.",
  };

  it("covers 16 case and neutral, 6 Fence-only and 10 boss relics, with the bible's rarities", () => {
    expect(Object.keys(designed).sort()).toEqual(ours.map((r) => r.id).sort());
    expect([neutralRelics, fenceRelics, bossRelics].map((rs) => rs.filter(notSample).length)).toEqual([16, 6, 10]);
    expect(fenceRelics.every((r) => r.rarity === "fence")).toBe(true);
    expect(bossRelics.every((r) => r.rarity === "boss")).toBe(true);
    const rarity = Object.fromEntries(neutralRelics.filter(notSample).map((r) => [r.id, r.rarity]));
    expect(rarity).toEqual({
      pawn_ticket: "common", rabbits_foot: "common", umbrella: "common", ashtray: "uncommon",
      telephone_slug: "uncommon", ward_bosss_card: "uncommon", dime_novel: "uncommon", rubber_stamp: "uncommon", getaway_car: "uncommon", union_card: "uncommon",
      thermos: "rare", typewriter: "rare",
      gossip_column: "common", gold_tooth: "rare", sap_gloves: "uncommon", roll_of_nickels: "common",
    });
  });

  it.each(ours.map((r) => [r.name, r] as const))("%s", (_name, def) => {
    expect(relicText({ game: G, combat: null }, def)).toBe(designed[def.id]);
  });
});

describe("8.3 case and neutral relics", () => {
  // tune-fights (2026-12-06): reworked; 10 gold a case was worth nothing in a fight and -1.3 HP over Act 1.
  it("Pawn Ticket: turn 1 starts with 4 energy, turn 2 with 3", () => {
    let s = begin("r_post", ["r_boot"], ["pawn_ticket"]);
    expect(enc(s).player.energy).toBe(4);
    s = end(G, s);
    expect(enc(s).player.energy).toBe(3);
    expect(enc(begin("r_post", ["r_boot"])).player.energy).toBe(3);
  });

  it("Rabbit's Foot: each spent symbol that fits nothing gives 2 Block; one that fits gives none", () => {
    const foot = (c: string, deck: string[]) => blockGained(spendAll(setHand(begin(c, deck, ["rabbits_foot"]), [1, 2]), [1, 2]).events);
    expect(foot("r_ab_floor", ["r_boot", "r_boot"])).toEqual([2, 2]);
    expect(foot("r_three_lips", ["r_lips", "r_boot"])).toEqual([2]);
    expect(foot("r_three_lips", ["r_lens", "r_boot"])).toEqual([2, 2]);
    expect(foot("r_three_lips", ["r_lips", "r_lips"])).toEqual([]);
  });

  // Regression: its Block came as the case started, where nobody hits on turn 1, and was gone before anybody could.
  it("Umbrella: 8 Block before the first hit of the case, whichever turn it lands, and none before the next", () => {
    const quiet = begin("r_biter", ["r_boot"], ["umbrella"]), bare = begin("r_biter", ["r_boot"]);
    expect(enc(quiet).player.block).toBe(0);
    const waits = (x: GameState) => edit(x, (y) => { for (const e of enc(y).enemies) if (e.intent !== null) e.intent = { ...e.intent, hesitate: true }; });
    const late = (x: GameState) => { const t2 = end(G, waits(x)), t3 = end(G, t2); return [t2.run.hp, t3.run.hp, end(G, t3).run.hp]; };
    expect([late(quiet), late(bare)]).toEqual([[70, 70, 67], [70, 67, 64]]);
    // What the page says will land counts it.
    expect([encView(quiet).incoming.lost, encView(bare).incoming.lost]).toEqual([0, 3]);
  });

  it("Ashtray: 1 energy at the start of a turn once 3 cards are Exhausted; 2 are not enough", () => {
    const three = end(G, play(G, play(G, play(G, begin("r_post", ["r_exh", "r_exh", "r_exh"], ["ashtray"]), 1), 2), 3));
    expect(enc(three).player.energy).toBe(4);
    // One is played, and one is the leftmost left in the hand.
    const two = end(G, play(G, begin("r_post", ["r_exh", "r_exh"], ["ashtray"]), 1));
    expect([enc(two).piles.exhausted, enc(two).player.energy]).toEqual([[1, 2], 3]);
  });

  it("Ashtray: the leftmost card left in the hand is Exhausted as the turn ends, Junk too; a hand with none left burns nothing", () => {
    const s = setHand(begin("r_post", ["bruise", "r_lens", "r_boot"], ["ashtray"]), [1, 2, 3]);
    expect(enc(end(G, s, [3])).piles.exhausted).toEqual([1]);
    expect(enc(end(G, setHand(begin("r_post", ["r_lens", "r_boot"], ["ashtray"]), [1, 2]), [1])).piles.exhausted).toEqual([2]);
    expect(enc(end(G, setHand(begin("r_post", ["r_lens", "r_boot"], ["ashtray"]), [1, 2]), [1, 2])).piles.exhausted).toEqual([]);
  });

  it("Telephone Slug: a filled step gives 1 energy next turn only, shown until it happens", () => {
    let s = play(G, begin("r_ab", ["r_fill1"], ["telephone_slug"]), 1);
    expect(caseShape(s)).toEqual(["done", "0/40"]);
    expect([enc(s).player.energy, encView(s).nextTurn]).toEqual([3, ["Next turn: gain 1 energy"]]);
    s = end(G, s);
    expect(enc(s).player.energy).toBe(4);
    expect(enc(end(G, s)).player.energy).toBe(3);
  });

  it("Telephone Slug: a step filled by spending at the end of the turn pays on the next; no step filled, no energy", () => {
    expect(enc(end(G, setHand(begin("r_ab", ["r_lips"], ["telephone_slug"]), [1]), [1])).player.energy).toBe(4);
    expect(enc(end(G, setHand(begin("r_ab", ["r_boot"], ["telephone_slug"]), [1]), [1])).player.energy).toBe(3);
  });

  // tune-fights (2026-12-06): reworked; two boxes off a rival's meter on turn 3 was worth nothing measurable.
  it("Ward Boss's Card: every enemy has 2 Shaken from turn 2, one stack gone after each enemy turn", () => {
    const shaken = (relics: string[]) => { const turns = [begin("r_biter", ["r_boot"], relics)]; for (let i = 0; i < 3; i++) turns.push(end(G, turns.at(-1)!)); return turns.map((s) => enc(s).enemies[0]!.statuses.shaken); };
    expect([shaken(["ward_bosss_card"]), shaken([])]).toEqual([[0, 2, 1, 0], [0, 0, 0, 0]]);
  });

  it("Dime Novel: filling the optional step heals 6; filling a case step heals nothing", () => {
    const opt = play(G, begin("r_opt", ["r_opt2"], ["dime_novel"], 50), 1);
    expect([enc(opt).progress.optional?.filled, opt.run.hp]).toEqual([true, 56]);
    const { state } = spendAll(setHand(begin("r_ab", ["r_lips"], ["dime_novel"], 50), [1]), [1]);
    expect([caseShape(state), state.run.hp]).toEqual([["done", "0/40"], 50]);
  });

  it("Dime Novel: closing a case heals 2 after the case's heal", () => {
    const { state, events } = spendAll(setHand(begin("r_one", ["r_lips"], ["dime_novel"], 50), [1]), [1]);
    expect([healed(events), state.run.hp]).toEqual([[5, 2], 57]);
  });

  it("Rubber Stamp: the Floor gives 2 wilds when 2 cards are spent, and 1 when Loaded Dice lets 1 card do it", () => {
    expect(wildsOf(spendAll(setHand(begin("r_ab_floor", ["r_boot", "r_boot"], ["rubber_stamp"]), [1, 2]), [1, 2]).events, "floor")).toBe(2);
    expect(wildsOf(spendAll(setHand(begin("r_ab_floor", ["r_boot", "r_boot"]), [1, 2]), [1, 2]).events, "floor")).toBe(1);
    expect(wildsOf(spendAll(setHand(begin("r_ab_floor", ["r_boot"], ["rubber_stamp", "loaded_dice"]), [1]), [1]).events, "floor")).toBe(1);
    const both = end(G, setHand(begin("r_ab_floor", ["r_boot", "r_boot"], ["rubber_stamp"]), [1, 2]), [1, 2]);
    expect(caseShape(both)).toEqual(["done", "1/40"]);
  });

  it("Getaway Car: turn 3 starts with 3 Shaken on every enemy, and no turn before it", () => {
    const shaken = (s: GameState) => enc(s).enemies.map((e) => e.statuses.shaken);
    const two = end(G, begin("r_two_posts", ["r_boot"], ["getaway_car"]));
    expect([shaken(two), shaken(end(G, two)), shaken(end(G, end(G, two)))]).toEqual([[0, 0], [3, 3], [2, 2]]);
  });

  it("Getaway Car: a filled step applies 1 Shaken to every enemy; no fill, no Shaken", () => {
    const s = play(G, begin("r_two_posts", ["r_fill1"], ["getaway_car"]), 1);
    expect(enc(s).enemies.map((e) => e.statuses.shaken)).toEqual([1, 1]);
    const none = play(G, begin("r_post", ["r_fill1"], ["getaway_car"]), 1);
    expect(enc(none).enemies.map((e) => e.statuses.shaken)).toEqual([0]);
  });

  it("Union Card: 3 enemies on the board draw 1 more card at the start of the turn; 2 do not", () => {
    expect(handUids(begin("r_three", [], ["union_card"])).length).toBe(6);
    expect(handUids(begin("r_two", [], ["union_card"])).length).toBe(5);
  });

  it("Union Card: read each turn, so killing down to 2 enemies stops it", () => {
    const s = edit(begin("r_three", [], ["union_card"]), (c) => void (enc(c).enemies = enc(c).enemies.filter((e) => e.uid !== 1)));
    expect(handUids(end(G, s)).length).toBe(5);
  });

  it("Thermos: unused energy carries over up to 10 and rule 13 adds the turn's 3", () => {
    expect(enc(end(G, play(G, begin("r_post", ["r_energy2"], ["thermos"]), 1))).player.energy).toBe(5 + 3);
    expect(enc(end(G, play(G, begin("r_post", ["r_cost2"], ["thermos"]), 1))).player.energy).toBe(1 + 3);
    expect(enc(end(G, play(G, begin("r_post", ["r_energy2"]), 1))).player.energy).toBe(3);
    expect(encView(begin("r_post", [], ["thermos"])).energyCarry).toBe(3);
  });

  it("Typewriter: 0 or 1 cards played gives a third spend, read live, and a second play takes it back", () => {
    let s = begin("r_post", ["r_boot", "r_lens", "r_lips", "r_book", "r_boot"], ["typewriter"]);
    expect(widestSpend(s)).toBe(3);
    s = play(G, s, 1);
    expect(widestSpend(s)).toBe(3);
    s = play(G, s, 2);
    expect(widestSpend(s)).toBe(2);
  });
});

describe("8.4 Fence-only relics", () => {
  it("they are sold at the Fence at the common price", () => {
    const state = newRun(G, { seed: seed(5), difficulty: "regular" });
    const fenceIds = new Set<RelicId>(fenceRelics.map((r) => r.id));
    state.run.relics = Object.values(G.content.relics).filter((r) => r.rarity !== "boss" && !fenceIds.has(r.id)).map((r) => r.id);
    const stock = rollFenceStock(G, state.run);
    // The boss relic he keeps under the counter has a price of its own.
    const shelf = stock.relics.filter((r) => G.content.relics[r.relic]!.rarity !== "boss");
    expect(shelf.every((r) => fenceIds.has(r.relic) && r.price === G.content.economy.relicPrice.common)).toBe(true);
    expect(shelf.length).toBe(3);
  });

  it("Loaded Dice: 1 card spent that fits comes with a wild; 2 cards spent do not", () => {
    const dice = (c: string, spend: number[]) => { const r = spendAll(setHand(begin(c, ["r_lips", "r_lips"], ["loaded_dice"]), [1, 2]), spend); return [wildsOf(r.events, "floor"), caseShape(r.state)]; };
    expect(dice("r_three_lips", [1])).toEqual([1, ["2/3"]]);
    expect(dice("r_three_lips", [1, 2])).toEqual([0, ["2/3"]]);
    expect(dice("r_three_lips", [])).toEqual([0, ["0/3"]]);
  });

  it("Loaded Dice: what waits for a turn on which none fits hears it when the 1 card did not fit, and not when it did", () => {
    const shaken = (first: string) => applied(spendAll(setHand(begin("r_ab_floor", [first], ["loaded_dice", "gossip_column"]), [1]), [1]).events, "shaken", 1);
    expect([shaken("r_boot"), shaken("r_lips")]).toEqual([[2], [0]]);
  });

  it("Loaded Dice: 1 spent card that places nothing makes the Floor give a wild; without it, nothing", () => {
    const { state, events } = spendAll(setHand(begin("r_ab_floor", ["r_boot"], ["loaded_dice"]), [1]), [1]);
    expect([wildsOf(events, "floor"), caseShape(state)]).toEqual([1, ["done", "0/40"]]);
    const plain = spendAll(setHand(begin("r_ab", ["r_boot"]), [1]), [1]);
    expect([wildsOf(plain.events, "floor"), caseShape(plain.state)]).toEqual([0, ["0/1", "0/40"]]);
  });

  it("Pawnbroker's Loupe: a card reward offers 4 cards", () => {
    expect(offers(end(G, setHand(begin("r_one", ["r_lips"], ["pawnbrokers_loupe"]), [1]), [1]))).toBe(4);
    expect(offers(end(G, setHand(begin("r_one", ["r_lips"]), [1]), [1]))).toBe(3);
  });

  it("Forged Library Card: Study opens with 3 upgrades to make", () => {
    const state = newRun(G, { seed: seed(3), difficulty: "regular" });
    const sim = { game: G, state, log: createLog(false) };
    openStudy(sim);
    expect(state.screen).toMatchObject({ screen: "study", left: 2 });
    giveRelic(sim, "forged_library_card" as RelicId);
    openStudy(sim);
    expect(state.screen).toMatchObject({ screen: "study", left: 3 });
  });

  it("Wanted Poster: new leads stay open 1 day longer, and leads already open gain the day", () => {
    const state = newRun(G, { seed: seed(3), difficulty: "regular" });
    state.run.leads = [{ lead: A1_6, lastDay: 5, soured: false }];
    const base = leadLifespan(G, state.run, leadDef(G.content, A1_6));
    giveRelic({ game: G, state, log: createLog(false) }, "wanted_poster" as RelicId);
    expect([state.run.leads[0]!.lastDay, leadLifespan(G, state.run, leadDef(G.content, A1_6))]).toEqual([6, base + 1]);
  });

  it("Shoeshine Kit: closing a case heals 3 after the case's heal", () => {
    const { state, events } = spendAll(setHand(begin("r_one", ["r_lips"], ["shoeshine_kit"], 50), [1]), [1]);
    expect([healed(events), state.run.hp]).toEqual([[5, 3], 58]);
  });
});

describe("8.5 boss relics", () => {
  it("Smoked Glasses: 4 energy a turn, and enemy intents are hidden and left out of Incoming", () => {
    const s = begin("r_biter", ["r_boot"], ["smoked_glasses"]);
    const v = encView(s);
    expect([enc(s).player.energy, v.intentsHidden, v.enemies.map((e) => e.intent), v.incoming.total]).toEqual([4, true, [null], 0]);
    expect(enc(end(G, s)).player.energy).toBe(4);
    expect(end(G, s).run.hp).toBe(67);
  });

  it("Desk Drawer: the hand stays, Junk included, and each turn draws its 5", () => {
    let s = begin("r_post", ["bruise", "r_lens", "r_lips", "r_boot"], ["desk_drawer"]);
    expect(handUids(s)).toEqual([1, 2, 3, 4, 5]);
    s = end(G, s, [3]);
    expect(handUids(s)).toEqual([1, 2, 4, 5, 6, 7, 8, 9, 10]);
    expect(enc(s).piles.discard).toEqual([3]);
  });

  it("Retainer: 4 energy a turn, and a card reward offers 2 cards", () => {
    expect(enc(begin("r_post", ["r_boot"], ["retainer"])).player.energy).toBe(4);
    expect(offers(end(G, setHand(begin("r_one", ["r_lips"], ["retainer"]), [1]), [1]))).toBe(2);
  });

  it("Late Hours: 4 energy a turn, and the next act starts with 3 off-duty actions", () => {
    expect(enc(begin("r_post", ["r_boot"], ["late_hours"])).player.energy).toBe(4);
    const act1 = G.content.acts[0];
    const twoActs = { ...G, content: { ...G.content, acts: [act1, { ...act1, act: 2 }] as const } };
    const state = newRun(twoActs, { seed: seed(3), difficulty: "regular" });
    const sim = { game: twoActs, state, log: createLog(false) };
    giveRelic(sim, "late_hours" as RelicId);
    state.run.day = twoActs.content.economy.daysPerAct;
    endDay(sim);
    expect([state.run.act, state.run.offDutyLeft, economyValue(twoActs, state.run, "offDutyPerAct")]).toEqual([2, 3, 3]);
  });

  it("Violin Case: 4 energy a turn and a spend limit of 1", () => {
    const s = begin("r_post", ["r_boot", "r_lens"], ["violin_case"]);
    expect([enc(s).player.energy, encView(s).spendLimit, widestSpend(s)]).toEqual([4, 1, 1]);
  });

  it("Blank Check: a spend limit of 3, and every enemy starts each case with 1 Grit", () => {
    const s = begin("r_three", ["r_boot", "r_lens", "r_lips"], ["blank_check"]);
    expect([encView(s).spendLimit, widestSpend(s)]).toEqual([3, 3]);
    expect(enc(s).enemies.map((e) => e.statuses.grit)).toEqual([1, 1, 1]);
  });

  it("Lamp Pin: 7 cards drawn, a spend limit of 1, and no Hunch even on all 5 symbols", () => {
    const s = begin("r_post", ["r_four"], ["lamp_pin"]);
    expect([handUids(s).length, encView(s).spendLimit]).toEqual([7, 1]);
    // What the clip counts to (client SpendClip.tsx `wildRow`): above 5, no wild comes.
    expect(encView(s).mech?.["case"]).toMatchObject({ hunch: 6 });
    expect(wildsOf(spendAll(setHand(s, [1]), [1]).events, "hunch")).toBe(0);
    expect(wildsOf(spendAll(setHand(begin("r_post", ["r_four"]), [1]), [1]).events, "hunch")).toBe(1);
    const five = setHand(begin("r_post", ["r_five"], ["lamp_pin"]), [1]);
    expect(wildsOf(spendAll(five, [1]).events, "hunch")).toBe(0);
    expect(wildsOf(spendAll(setHand(begin("r_post", ["r_five"]), [1]), [1]).events, "hunch")).toBe(2);
  });

  it("Head Start: Fill 2 at the start of each case, and no heal when the case closes", () => {
    expect(caseShape(begin("r_post", ["r_boot"], ["float"]))).toEqual(["2/40"]);
    const s = begin("r_three_lips", ["r_lips"], ["float"], 50);
    expect(caseShape(s)).toEqual(["2/3"]);
    const { state, events } = spendAll(setHand(s, [1]), [1]);
    expect([state.screen.screen, healed(events), state.run.hp]).toEqual(["reward", [], 50]);
    expect(end(G, setHand(begin("r_one", ["r_lips"], [], 50), [1]), [1]).run.hp).toBe(55);
  });
});

// ---------------------------------------------------------------------------
// The doubled pool's case, neutral, Fence and boss relics (2026-12-19), each played against its printed text.

describe("doubled pool: 8.3 case and neutral relics", () => {
  it("Gossip Column: a turn the Floor gives a wild puts 2 Shaken on every enemy; a turn with no Floor puts none", () => {
    // Two boots the lips step cannot take: the Floor's wild, and 2 Shaken on each of the two enemies.
    const floor = spendAll(setHand(begin("r_two_posts", ["r_boot", "r_boot"], ["gossip_column"]), [1, 2]), [1, 2]);
    expect([wildsOf(floor.events, "floor"), applied(floor.events, "shaken", 2)]).toEqual([1, [2, 2]]);
    expect(applied(spendAll(setHand(begin("r_ab", ["r_lips", "r_boot"], ["gossip_column"]), [1, 2]), [1, 2]).events, "shaken", 1)).toEqual([0]);
  });

  it("Gold Tooth: each enemy defeated on your turn is Fill 1", () => {
    expect(caseShape(play(G, begin("r_three", ["r_sweep"], ["gold_tooth"]), 1))).toEqual(["2/40"]);
    expect(caseShape(play(G, begin("r_three", ["r_sweep"]), 1))).toEqual(["0/40"]);
  });

  it("Gold Tooth: an enemy defeated in the enemy turn fills nothing", () => {
    const s = end(G, play(G, begin("r_two", ["r_bleed"], ["gold_tooth"]), 1, 1));
    expect([enc(s).enemies.length, caseShape(s)]).toEqual([1, ["0/40"]]);
  });

  it("Sap Gloves: a turn that ends with 5 Block or more deals 5 damage to every enemy; 4 deals nothing", () => {
    const block = (n: number) => end(G, edit(begin("r_three", ["r_boot"], ["sap_gloves"]), (c) => void (enc(c).player.block = n)));
    expect(hp(block(5))).toEqual([195]);
    expect(hp(block(4))).toEqual([5, 5, 200]);
  });

  it("Sap Gloves: it reads your Block as the turn's end-of-turn effects happen, before the Block your spend gives (rule 21)", () => {
    // Filing System in play and 4 Block; Roundhouse (Spent: gain 4 Block) and a boot spent. Filing System gives 2 for
    // each: 12 Block before the enemies act, all of it after Sap Gloves read 4.
    const s = edit(play(G, begin("r_three", ["filing_system", "roundhouse", "r_boot"], ["sap_gloves"]), 1), (c) => void (enc(c).player.block = 4));
    const r = spendAll(s, [2, 3]);
    const mine = flatEvents(r.events).filter((e) => e.e === "block" && (e["unit"] as { unit: string }).unit === "player" && (e["delta"] as number) > 0);
    expect(mine.map((e) => e["after"])).toEqual([8, 10, 12]);
    expect(hp(r.state)).toEqual([5, 5, 200]);
    // The same spend from 5 Block: Sap Gloves reads 5 and the Dummies fall.
    expect(hp(spendAll(edit(s, (c) => void (enc(c).player.block = 5)), [2, 3]).state)).toEqual([195]);
  });

  it("Roll of Nickels: a turn of 4 cards played puts 2 Exposed on every enemy as it ends; 3 cards, none", () => {
    const played = (n: number) => {
      let s = begin("r_three", ["r_boot", "r_lens", "r_lips", "r_book", "r_boot"], ["roll_of_nickels"]);
      for (let i = 1; i <= n; i++) s = play(G, s, i);
      return applied(spendAll(s, []).events, "exposed", 3);
    };
    expect(played(4)).toEqual([2, 2, 2]);
    expect(played(3)).toEqual([0, 0, 0]);
  });
});

describe("doubled pool: 8.4 Fence-only relics", () => {
  it("Pullman Ticket: sold only at the Fence, and the next act starts with 5 days off", () => {
    expect(G.content.relics["pullman_ticket" as RelicId]!.rarity).toBe("fence");
    const act1 = G.content.acts[0];
    const twoActs = { ...G, content: { ...G.content, acts: [act1, { ...act1, act: 2 }] as const } };
    const daysOff = (relics: RelicId[]) => {
      const state = newRun(twoActs, { seed: seed(3), difficulty: "regular" });
      const sim = { game: twoActs, state, log: createLog(false) };
      for (const r of relics) giveRelic(sim, r);
      state.run.day = twoActs.content.economy.daysPerAct;
      endDay(sim);
      return [state.run.act, state.run.offDutyLeft, economyValue(twoActs, state.run, "offDutyPerAct")];
    };
    expect(daysOff(["pullman_ticket" as RelicId])).toEqual([2, 5, 5]);
    expect(daysOff([])).toEqual([2, 4, 4]);
    // Late Hours takes the day it gives.
    expect(daysOff(["pullman_ticket", "late_hours"] as RelicId[])).toEqual([2, 4, 4]);
  });

  // The doubled pool's review (2026-12-20): bought at the Fence it gave nothing in that act, and nothing at all in the
  // last act, since the days off are counted out as an act starts.
  it("Pullman Ticket gained in an act gives its day off in that act too, the last act included", () => {
    const left = (relics: RelicId[], taken: number, act: number) => {
      const state = newRun(G, { seed: seed(3), difficulty: "regular" });
      state.run.act = act as typeof state.run.act;
      state.run.offDutyLeft -= taken;
      const sim = { game: G, state, log: createLog(false) };
      for (const r of relics) giveRelic(sim, r);
      return state.run.offDutyLeft;
    };
    const last = G.content.acts[G.content.acts.length - 1]!.act;
    for (const act of [1, last]) {
      expect(left([], 1, act), `act ${act}`).toBe(3);
      expect(left(["pullman_ticket" as RelicId], 1, act), `act ${act}`).toBe(4);
      // Late Hours takes the day it gives, and with every day off taken leaves none, not fewer.
      expect(left(["pullman_ticket", "late_hours"] as RelicId[], 1, act), `act ${act}`).toBe(3);
      expect(left(["late_hours" as RelicId], 4, act), `act ${act}`).toBe(0);
    }
  });
});

describe("doubled pool: 8.5 boss relics", () => {
  it("Old Badge: 4 energy a turn, each scry shows 2 more cards, and each turn draws 4", () => {
    expect(enc(begin("r_post", ["r_boot"], ["old_badge"])).player.energy).toBe(4);
    let s = begin("r_post", ["r_scry2", "r_boot", "r_boot", "r_boot", "r_boot"], ["old_badge"]);
    expect(handUids(s)).toEqual([1, 2, 3, 4]);
    expect(scryShown(play(G, s, 1))).toBe(4);
    expect(scryShown(play(G, begin("r_post", ["r_scry2"]), 1))).toBe(2);
    s = end(G, s);
    expect(handUids(s)).toHaveLength(4);
  });

  it("Revolver: a boot symbol is wild, so a boot card fills a lips step; and no Hunch even on all 5 symbols", () => {
    expect(caseShape(spendAll(setHand(begin("r_ab", ["r_boot"], ["revolver"]), [1]), [1]).state)).toEqual(["done", "0/40"]);
    expect(caseShape(spendAll(setHand(begin("r_ab", ["r_boot"]), [1]), [1]).state)).toEqual(["0/1", "0/40"]);
    expect(wildsOf(spendAll(setHand(begin("r_post", ["r_five"], ["revolver"]), [1]), [1]).events, "hunch")).toBe(0);
    expect(wildsOf(spendAll(setHand(begin("r_post", ["r_five"]), [1]), [1]).events, "hunch")).toBe(2);
  });
});
