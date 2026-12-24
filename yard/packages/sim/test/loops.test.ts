// The search for turns without end (src/loops.ts), with the limit on cards a turn lifted: a turn counts if it goes on at
// no cost and adds something each time round, and it is shrunk to the pieces that make it.

import { describe, expect, it } from "vitest";
import { loopOf, withDeals, withNamedTuning } from "@yard/core";
import type { CardId, Game } from "@yard/core";
import { noir as harrow } from "@yard/content-noir";
import { probe1 } from "../../content-probe/src/index.ts";
import { LoopFinder, applyOverrides, manifestOf } from "../src/index.ts";
import { endlessLines } from "../src/loops-run.ts";
import { noir } from "./fixtures/first-game.ts";

/**
 * The game as it was before the loop ruling: neither card Exhausts, and Black
 * Coffee draws 2 (3 upgraded), as it did until the bill cut it to 1 (2026-12-03).
 */
const before = applyOverrides(noir, {
  tuning: [],
  content: [
    ...["black_coffee", "under_the_table"].flatMap((c) => ["base", "upgraded"].map((f) => ({ path: ["cards", c, f, "keywords"], value: [] }))),
    ...([["base", 2], ["upgraded", 3]] as const).map(([f, n]) => ({ path: ["cards", "black_coffee", f, "effect"], value: [{ op: "setDrunk", n: 0 }, { op: "draw", n }] })),
  ],
});
const endless = (game: Game, ...pieces: string[]): readonly string[] | null => {
  const finder = new LoopFinder(game);
  const got = finder.endless(pieces);
  return got === null ? null : [...finder.shrink(got)!.pieces].sort();
};

describe("a turn without end", () => {
  it("is none where the cards go round and add nothing, and is one beside a card that adds, without the cards it can do without", () => {
    expect(endless(noir, "pick_the_lock", "night_owl")).toBeNull();
    expect(loopOf(noir.content, ["pick_the_lock", "night_owl"])).toBeNull();
    expect(endless(noir, "pick_the_lock", "pick_the_lock", "night_owl", "connections", "duck", "jab")).toEqual(["connections", "jab", "night_owl", "pick_the_lock"]);
  });

  it("was one with two copies of Under the Table, and with Black Coffee and Bourbon, before they took Exhaust, and is none now", () => {
    for (const cards of [["under_the_table", "under_the_table"], ["black_coffee", "bourbon+"]]) {
      expect(loopOf(before.content, cards.map((c) => c.replace("+", "")))).not.toBeNull();
      expect(endless(before, ...cards, "jab")).toEqual(expect.arrayContaining(cards));
      expect(endless(noir, ...cards, "jab")).toBeNull();
    }
  });

  it("is one where each round does damage and makes the foe hit harder, for a foe that falls hits nobody", () => {
    // Two that draw two for nothing, and one that does damage and gives its foe 3 Grit.
    const free = applyOverrides(probe1, { tuning: [], content: ["k13", "k12"].map((c) => ({ path: ["cards", c, "base", "cost"], value: 0 })) });
    expect(free.content.cards["k12" as CardId]).toMatchObject({ base: { effect: [{ op: "damage" }, { op: "applyStatus", status: "grit", target: { sel: "chosen" } }] } });
    expect(endless(free, "k13", "k13")).toBeNull();
    expect(endless(free, "k13", "k13", "k12")).toEqual(["k12", "k13", "k13"]);
  });

  // Harrow's Jimmy, found by hand, 2026-12-23: the search had begun every turn with nothing spent before it.
  it("is one that lives on two cards spent the turn before", () => {
    const back = applyOverrides(probe1, { tuning: [], content: [{ path: ["cards", "k13", "base"], value: { cost: 0, keywords: [], effect: [{ op: "takeBack", free: true }] } }] });
    expect(back.content.cards["k12" as CardId]).toMatchObject({ base: { cost: 1 } });
    expect(endless(back, "k13", "b_look", "k12")).toEqual(["b_look", "k12", "k13"]);
    expect(endless(back, "b_look", "k12")).toBeNull();
  });

  // Found by hand in Only Skating, 2026-12-23: the search had left out every round that costs health.
  it("is told where each round costs health and the damage is enough for the first boss before the health is gone, and not where it is too little", () => {
    const paid = (health: number): LoopFinder => new LoopFinder(applyOverrides(probe1, { tuning: [], content: [
      ...["k13", "k12"].map((c) => ({ path: ["cards", c, "base", "cost"], value: 0 })),
      { path: ["cards", "k12", "base", "effect"], value: [{ op: "damage", amount: 14, times: 1, target: { sel: "chosen" } }, { op: "damage", amount: health, times: 1, target: { sel: "player" } }] },
    ] }));
    const finder = paid(1);
    expect([probe1.content.economy.maxHp, finder.bosses]).toEqual([60, [{ act: 1, hp: 98 }]]);
    const got = finder.shrink(finder.endless(["k13", "k13", "k12"])!)!;
    expect(finder.tell(got)).toMatchObject({ how: "bought", adds: ["1 health", `${59 * 14} damage`, "the boss of act 1 on Hard (98)"] });
    // Two rounds and the third kills her: 42 of 98.
    expect(paid(20).endless(["k13", "k13", "k12"])).toBeNull();
  });
});

describe("Harrow, as a run can have it at the end of Act 1", () => {
  // The starting deck with two of its cards taken out, as many as a run has had out by then, and the two cards that are
  // made better first; and beside it the sets the search found (2026-12-23) that went round and added something in most
  // deals. Two of a card the deck has are that one and a copy.
  const DECK = ["case_file+", "shot_of_rye+", "jab", "jab", "duck", "gumshoe", "snoop", "sweet_talk", "hangover"];
  const FOUND = [
    ["case_file+", "cheap_shot+"], ["case_file+", "fire_escape+"], ["case_file+", "loose_lips"], ["case_file+", "spare_no_expense"], ["case_file+", "weed_out+"], ["case_file+", "run_for_it+"],
    ["three_card_monte+", "connections"], ["night_owl", "night_owl", "lateral_thinking", "cheap_shot+"], ["pick_the_lock", "ace_in_the_hole", "cheap_shot+"],
    ["pick_the_lock", "pick_the_lock+", "relic two_headed_coin"], ["pick_the_lock", "pick_the_lock+", "connections"], ["pick_the_lock", "pick_the_lock+", "relic matchbook"], ["pick_the_lock", "pick_the_lock+", "run_for_it+"], ["pick_the_lock", "pick_the_lock", "spotter"],
    ["ace_in_the_hole", "ace_in_the_hole", "relic two_headed_coin"], ["ace_in_the_hole", "ace_in_the_hole", "fire_escape+", "rough_up"], ["ace_in_the_hole+", "ace_in_the_hole+", "loose_lips+", "loose_lips+"], ["ace_in_the_hole", "ace_in_the_hole+", "three_card_monte+", "inside_man"],
    ["three_card_monte+", "three_card_monte+", "relic matchbook"], ["three_card_monte+", "three_card_monte+", "connections"], ["three_card_monte+", "three_card_monte+", "relic two_headed_coin"],
    ["loose_thread+", "loose_thread+", "relic two_headed_coin"], ["loose_thread+", "loose_thread+", "lateral_thinking", "relic two_headed_coin"], ["loose_thread+", "loose_thread+", "relic matchbook"], ["loose_thread+", "loose_thread+", "connections"],
    ["night_owl", "night_owl", "relic two_headed_coin"], ["night_owl", "night_owl", "relic matchbook"], ["night_owl", "night_owl", "connections"],
    ["clean_slate+", "clean_slate+", "relic two_headed_coin"], ["clean_slate+", "clean_slate+", "relic matchbook"], ["clean_slate+", "clean_slate+", "connections"],
    // One of each: On a Roll's three cards are behind every lap but the first.
    ["on_a_roll+", "night_owl", "cheap_shot+"], ["on_a_roll+", "night_owl", "cheap_shot+", "relic two_headed_coin"], ["on_a_roll+", "on_a_roll+", "cheap_shot+"],
  ];
  // And decks of five to eight cards: a card that draws one for one goes round in those, and pays with whatever pays for a draw.
  const pairOf = (card: string, ...beside: string[]): string[] => [card, card, ...beside, "duck"];
  const THIN = [
    ...["three_card_monte+", "loose_thread+", "night_owl", "clean_slate+"].flatMap((card) => ["relic two_headed_coin", "relic matchbook", "connections"].map((pays) => pairOf(card, pays))),
    pairOf("snoop+", "dead_to_rights"), pairOf("snoop+", "relic field_glasses"), ["palm_a_card+", "palm_a_card+", "clipping", "jab"],
    pairOf("peephole", "long_way_round", "dead_to_rights"), pairOf("spotter", "long_way_round", "relic matchbook"),
    ["three_card_monte+", "palm_a_card+", "connections", "relic two_headed_coin", "jab", "duck"],
    // Of these a count of the rules said that they go round for ever (2026-12-24), and beside most of a starting deck some do.
    ...[["case_file+", "case_file+", "cheap_shot+"], ["pick_the_lock", "pick_the_lock", "cheap_shot+"], ["ace_in_the_hole+", "ace_in_the_hole+", "loose_lips+", "loose_lips+"]].map((own) => [...own, "jab", "jab", "duck"]),
  ];
  const thinGoesRound = (game: Game): readonly string[] => {
    const finder = new LoopFinder(game);
    for (const seed of [1, 2]) finder.measure(seed);
    // Whether a hand they deal has a Clean Slate that draws hangs on every card there is: a card and a spend.
    finder.feeds.set("clean_slate+", 2);
    return THIN.filter((deck) => finder.endless(deck) !== null).map((deck) => deck.join(" & "));
  };
  // Jimmy brings back what was spent last turn, which a turn dealt fresh does not have: these two were.
  const SPENT = ["inside_man", "bad_alibi+"];
  const jimmyGoes = (game: Game): boolean => {
    const finder = new LoopFinder(game);
    finder.measure(1);
    // Its measure had nothing to take back either: two cards.
    finder.feeds.set("jimmy+", 2);
    const deal = finder.begin.bind(finder);
    finder.begin = (pieces, seed) => {
      const s = deal(pieces, seed);
      if (s === null || s.screen.screen !== "encounter") return s;
      s.screen.enc.spentLast = Object.values(s.run.deck).filter((c) => SPENT.includes(`${c.card}${c.tier > 0 ? "+" : ""}`)).map((c) => c.uid);
      return s;
    };
    return [7, 8, 9].filter((seed) => finder.endless(["case_file+", "jab", "gumshoe", "snoop", "hangover", "jimmy+", ...SPENT, "spare_no_expense+"], 6, seed, 80) !== null).length >= 2;
  };
  const goesRound = (game: Game): readonly string[] => {
    const finder = new LoopFinder(game);
    finder.measure(1);
    // In most deals: a set that needs the one lucky order is no way to play. Two Clean Slates have one, for they Exhaust
    // four cards of the deck to come round.
    return FOUND.filter((own) => [7, 8, 9].filter((seed) => finder.endless([...DECK, ...own], 6, seed, 80) !== null).length >= 2).map((own) => own.join(" & "));
  };

  it("lets no set the search found go round and add something, now that a card which draws itself again for nothing is played once a turn", { timeout: 120_000 }, () => {
    expect([goesRound(harrow), thinGoesRound(harrow), jimmyGoes(harrow)]).toEqual([[], [], false]);
  });

  it("would see one: most of them do where those cards come back in their turn", { timeout: 120_000 }, () => {
    const again = Object.values(harrow.content.cards).flatMap((c) =>
      c.type === "junk" ? [] : (["base", "upgraded"] as const).flatMap((f) => (c[f].keywords.includes("onceATurn") ? [{ path: ["cards", c.id, f, "keywords"], value: c[f].keywords.filter((k) => k !== "onceATurn") }] : [])));
    expect(again.length).toBeGreaterThan(0);
    const before = applyOverrides(harrow, { tuning: [], content: again });
    expect(goesRound(before).length).toBeGreaterThan(FOUND.length / 2);
    expect(thinGoesRound(before)).toEqual(THIN.map((deck) => deck.join(" & ")));
    expect(jimmyGoes(before)).toBe(true);
  });
});

describe("the search", () => {
  // The starting card that draws keeps its price when upgraded, or it goes on for ever beside any free blow.
  const pack = applyOverrides(probe1, { tuning: [], content: [{ path: ["cards", "b_look", "upgraded", "cost"], value: 1 }] });
  const { cards } = pack.content;
  const giver = Object.values(cards).find((c) => c.type === "skill" && c.base.cost === 0 && c.base.effect.some((o) => o.op === "gainEnergy"))!;
  const drawer = Object.values(cards).find((c) => c.rarity !== "starter" && c.type === "skill" && c.base.effect.every((o) => o.op === "draw" && o.n === 2))!;
  const found = (game: Game): readonly (readonly string[])[] => {
    const finder = new LoopFinder(game);
    finder.measure(1);
    expect([giver, drawer].map(({ id }) => finder.feeds.has(id) || finder.feeds.has(`${id}+`))).toEqual([true, true]);
    const { all, decks } = finder.search(1, 0, 1);
    // Every feeder alone and beside every other piece, and the first decks of several.
    let n = all - 7_500;
    const out: (readonly string[])[] = [];
    for (const f of decks) {
      if (f !== null) out.push([...new Set(finder.tell(f)!.pieces.map((p) => p.replace("+", "")))].sort());
      if (--n === 0) break;
    }
    return out;
  };

  it("finds a card that gives energy beside one that draws, by playing them, and nothing once the first is played once a fight", { timeout: 120_000 }, () => {
    expect(found(pack)).toContainEqual([giver.id, drawer.id].sort());
    // And where only the plain face of one of them draws.
    expect(found(applyOverrides(pack, { tuning: [], content: [{ path: ["cards", drawer.id, "upgraded", "effect"], value: [{ op: "block", amount: 9 }] }] }))).toContainEqual([giver.id, drawer.id].sort());
    const mended = applyOverrides(pack, { tuning: [], content: ["base", "upgraded"].map((f) => ({ path: ["cards", giver.id, f, "keywords"], value: ["exhaust"] })) });
    expect(found(mended)).toEqual([]);
  });

  it("tries nothing that a deal leaves out of every offer", { timeout: 60_000 }, () => {
    const tunings = withDeals({ base: pack.content, list: [{ name: "as-written", title: "As written", about: "", sets: {} }] }, { without: { name: "Without", face: "One card less.", sets: {}, leaves: [giver.id] } });
    const finder = new LoopFinder(withNamedTuning({ ...pack, tunings }, "deal-without"));
    finder.measure(1);
    const feeds = [...finder.feeds.keys()].map((p) => p.replace("+", ""));
    expect(feeds).toContain(drawer.id);
    expect(feeds).not.toContain(giver.id);
  });

  it("says of a game with rules of its own that it is not looked at", async () => {
    expect(await endlessLines(manifestOf("broadside"), { seconds: 1, workers: 1, seed: 1 })).toEqual([expect.stringContaining("not looked for")]);
  });
});
