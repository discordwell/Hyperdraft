// The scaling measure's parts (BRIEF 5.24; harness unit HJ-A): scalers read from content as data, a fight read to a set
// turn, and the judgement (self-starting, arranged, rides, dead; routes merged; shares of the strongest player's wins).

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardDef, CardFace, Game } from "@yard/core";
import { cardId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { touching } from "../src/scalers.ts";
import type { HandRead, Reading, RoutesMeasured, ScalerRead } from "../src/index.ts";
import { ROUTE_SHAPE, cardScaler, curveOf, gainOf, handShare, judge, labJob, lateByFight, likeness, readingOf, rides, routesOf, scalersOf, shaped, startOf, verdictOf, windowMean } from "../src/index.ts";

const cards = noir.content.cards as Readonly<Record<string, CardDef>>;
const scalerOf = (id: string) => cardScaler(noir, cards[id]!, null);

describe("scalers, read from content as data", () => {
  it("includes Block sources when looking for partners for a Block payoff", () => {
    expect(touching(noir, ["jab", "duck"], ["block"], null)).toEqual(["duck"]);
  });
  it("finds what grows with a count the game keeps, and what a lasting trigger feeds", () => {
    // An amount per a status's stacks; a hit repeated against a status that adds to every hit; a repeat per cards played.
    // A card may read more besides, as Harrow gives it more to do.
    expect(scalerOf("haymaker")?.reads).toContain("statusStacks:grit");
    expect(scalerOf("flurry")?.reads).toContain("statusStacks:grit");
    expect(scalerOf("combination")?.reads).toContain("playedThisTurn");
    // A lasting trigger at each turn's start that adds to a kept count reads the turns that pass.
    expect(scalerOf("bad_temper")).toMatchObject({ reads: expect.arrayContaining(["turns"]), adds: ["statusStacks:grit"] });
    expect(scalerOf("the_long_con")).toMatchObject({ reads: expect.arrayContaining(["turns"]), adds: ["statusStacks:bleeding"] });
    // On a recurring event, it reads that event's tally.
    expect(scalerOf("mean_drunk")?.reads).toContain("on:drinkPlayed");
  });

  it("calls nothing a scaler that grows with no count: a flat card, a one-time gain, a trigger a fight fires once", () => {
    expect(scalerOf("jab")).toBeNull();
    // A card of the test's own: the first game's Knuckle Up gained a flat Grit until it came to read who is about to swing.
    const jab = cards["jab"] as ActionCardDef;
    const gain = (n: number): CardFace => ({ cost: 1, keywords: [], effect: [{ op: "gainGrit", n }] });
    expect(cardScaler(noir, { ...jab, id: cardId("a_flat_gain"), type: "skill", base: gain(2), upgraded: gain(3) }, null)).toBeNull();
    const census = scalersOf(noir, Object.keys(cards));
    const relics = census.scalers.filter((s) => s.kind === "relic").map((s) => s.id);
    expect(relics).not.toContain("brass_knuckles");
    expect(relics).toContain("lead_pipe");
    expect(census.unread).toEqual([]);
  });

  it("reads a module's card only through its module's statement, and lists it unread without one", () => {
    const own = { ...cards["jab"]!, id: "a_module_card", mech: { anything: { ops: [] } } } as unknown as CardDef;
    const game: Game = { ...noir, content: { ...noir.content, cards: { ...noir.content.cards, [own.id]: own } } };
    const cardsOnly = (c: ReturnType<typeof scalersOf>) => ({ scalers: c.scalers.filter((s) => s.kind === "card"), unread: c.unread });
    expect(cardsOnly(scalersOf(game, [own.id], null))).toEqual({ scalers: [], unread: [own.id] });
    const said = cardsOnly(scalersOf(game, [own.id], (_g, c) => (c.id === own.id ? ["its own number"] : [])));
    expect(said.unread).toEqual([]);
    expect(said.scalers).toMatchObject([{ id: own.id, reads: ["its own number"], by: "module" }]);
  });
});

describe("a card with its counts held at nothing", () => {
  it("reads each amount at its base, a repeated hit as one hit of the same total, and drops a lasting trigger", () => {
    const held = shaped(noir, { masks: ["haymaker", "flurry", "bad_temper", "combination"].map((card) => ({ card, mode: "flat" as const })), stress: 1 });
    const face = (id: string) => (held.content.cards as Readonly<Record<string, CardDef>>)[id]! as unknown as { base: { effect: unknown[]; passives?: { triggers: unknown[] } } };
    expect(face("haymaker").base.effect[0]).toMatchObject({ op: "damage", amount: 15 });
    expect(face("flurry").base.effect[0]).toMatchObject({ op: "damage", amount: 12, times: 1 });
    expect(face("bad_temper").base.passives?.triggers).toEqual([]);
    expect(face("combination").base.effect[0]).toMatchObject({ op: "damage", times: 1, amount: 0 });
    expect(cardScaler(held, (held.content.cards as Readonly<Record<string, CardDef>>)["haymaker"]!, null)).toBeNull();
  });
});

describe("a fight read to a set turn", () => {
  it("stops as the next turn starts, neither won nor lost, its damage counted to that turn", async () => {
    const start = startOf(noir, "hard");
    const job = { game: { module: "@yard/content-noir", export: "noir" }, shape: { masks: [], stress: 10 }, pilot: { bot: { bot: "greedy" as const }, rules: [] }, build: start.build };
    const [out] = await labJob({ ...job, gauntlet: { fights: [{ case: "sorkins_vault", difficulty: "hard", hp: start.hp * 10, turns: 3 }], shuffles: 1, seedBase: 1, death: 0 } });
    expect(out).toMatchObject({ won: false, stopped: true, turns: 3 });
    expect(out!.dealt.length).toBeLessThanOrEqual(3);
    expect(lateByFight([out!], [1, 3])[0]).toBeGreaterThan(0);
  }, 60_000);
});

// ---- the judgement, on readings made by hand --------------------------------------------------------------------

const LINE = 2.5;
/** The share of filler hands that may start a scaler (the target `bold.spike-proved`'s value). */
const SHARE = 0.2;
const r = (g: number): Reading => ({ deck: [], curve: { dealt: [], fights: [] }, late: 10 * g, early: 10, growth: g, own: g, lo: g, hi: g });
/** `n` hands, `k` of them taking the scaler over the line (and none clearing it without the scaler). */
const handsOf = (k: number, n = 24): HandRead[] => Array.from({ length: n }, (_, i) => ({ with: i < k ? LINE + 0.5 : 1.5, without: 1.2 }));
const read = (id: string, partners: string[], g: { alone: number; filler: number; partners: number; without: number; hands?: HandRead[] }, multiplies: ScalerRead["multiplies"] = null): ScalerRead => ({
  scaler: { id, kind: "card", reads: ["a count"], adds: [], by: "ops", how: "" },
  alone: r(g.alone),
  filler: { draws: [], with: r(g.filler), without: r(1), hands: g.hands ?? handsOf(0) },
  partners: { cards: partners, with: r(g.partners), without: r(g.without), candidates: 1, among: "not self-starting" },
  multiplies,
  cost: null,
});
const measured = (reads: ScalerRead[], decks: string[][] = []): RoutesMeasured => ({
  tool: "discover:routes",
  game: "x",
  line: LINE,
  contentHash: "h",
  difficulty: "hard",
  shape: ROUTE_SHAPE,
  pilot: "t2",
  fights: [],
  census: { scalers: reads.map((x) => x.scaler), unread: [] },
  starter: ["s"],
  base: r(1),
  reads,
  runs: { player: "p", players: [{ name: "p", runs: decks.length, wins: decks.length }], runs: decks.length, wins: decks.length, decks: decks.map((cards, seed) => ({ seed, won: true, act: 3, cards: ["s", ...cards], added: cards })) },
});

describe("the judgement", () => {
  it("calls a scaler self-starting when it clears the line alone or among filler, arranged when only its partners take it over", () => {
    expect(verdictOf(read("a", [], { alone: 3, filler: 1, partners: 3, without: 1 }), LINE, SHARE).verdict).toBe("self-starting");
    // Among filler it clears the line, pooled, though not alone: the pool's cards start it (HP-A; "self-starting" before).
    expect(verdictOf(read("a", ["p"], { alone: 1, filler: 2.6, partners: 4, without: 1 }), LINE, SHARE).verdict).toBe("pool-fed");
    expect(verdictOf(read("a", ["p"], { alone: 1, filler: 1.2, partners: 4, without: 1 }), LINE, SHARE).verdict).toBe("arranged");
    expect(verdictOf(read("a", ["p"], { alone: 1, filler: 1.2, partners: 2, without: 1 }), LINE, SHARE).verdict).toBe("dead");
    // Partners that clear the line without it: it adds to their route, not a route of its own.
    expect(verdictOf(read("a", ["p"], { alone: 1, filler: 1.2, partners: 4, without: 3 }), LINE, SHARE).verdict).toBe("rides");
    // No route of its own, but it lifts a self-starting scaler: it rides that one.
    const v = verdictOf(read("a", [], { alone: 1, filler: 1, partners: 1, without: 1 }, { id: "t", growth: 6, gain: 20, lo: 5 }), LINE, SHARE);
    expect(v).toMatchObject({ verdict: "rides", rides: "t" });
    // It clears the line alone, but as well with its counts held at nothing: its size carries it, not a count.
    const big = read("a", [], { alone: 3, filler: 1, partners: 3, without: 1 });
    expect(verdictOf({ ...big, flat: { alone: r(2.8), filler: r(1) } }, LINE, SHARE).verdict).toBe("strong");
    expect(verdictOf({ ...big, flat: { alone: r(1.2), filler: r(1) } }, LINE, SHARE).verdict).toBe("self-starting");
    // Under the line by its reading, but its interval reaches it: at the line, read again on more fights.
    const close = read("a", ["p"], { alone: 2.4, filler: 1, partners: 4, without: 1 });
    expect(verdictOf({ ...close, alone: { ...close.alone, hi: 2.6 } }, LINE, SHARE)).toMatchObject({ verdict: "arranged", near: true });
    expect(verdictOf(close, LINE, SHARE).near).toBe(false);
  });

  // HP-A, the owner's test (BRIEF 5.24): "that guy just kind of scales by itself"; "you want them to have more than one
  // way". Filler is read hand by hand over many hands, and the share of hands that start a scaler decides beside the
  // hands pooled, so the verdict does not turn on which few hands the tool drew.
  it("fails a scaler that needs nothing arranged, passes one that needs its partners, and says plainly when any three of the pool's cards are its partners", () => {
    expect(verdictOf(read("a", [], { alone: 3, filler: 3, partners: 3, without: 1, hands: handsOf(24) }), LINE, SHARE).verdict).toBe("self-starting");
    const needs = verdictOf(read("a", ["p", "q"], { alone: 1.2, filler: 1.4, partners: 4, without: 1, hands: handsOf(1) }), LINE, SHARE);
    expect(needs).toMatchObject({ verdict: "arranged", hands: { started: 1, read: 24 } });
    expect(needs.hands.hi).toBeLessThan(SHARE);
    const any = verdictOf(read("a", ["p"], { alone: 1.2, filler: 2.4, partners: 4, without: 1, hands: handsOf(20) }), LINE, SHARE);
    expect(any.verdict).toBe("pool-fed");
    expect(any.why).toMatch(/^its partners are the pool's own cards: 20 of 24 hands of three drawn at random from the pool take it over the line by themselves \(83%, interval 68% to 92% against 20%\), so a deck need arrange nothing/);
    // Starting on some hands only, with the hands pooled under the line: a third is not shown under a fifth.
    expect(verdictOf(read("a", ["p"], { alone: 1.2, filler: 2.0, partners: 4, without: 1, hands: handsOf(8) }), LINE, SHARE).verdict).toBe("pool-fed");
    // Two hands of 24 are not shown under a fifth (the interval reaches 22%); four of 48 are (17%).
    expect(verdictOf(read("a", ["p"], { alone: 1, filler: 1, partners: 4, without: 1, hands: handsOf(2) }), LINE, SHARE).verdict).toBe("pool-fed");
    expect(verdictOf(read("a", ["p"], { alone: 1, filler: 1, partners: 4, without: 1, hands: handsOf(4, 48) }), LINE, SHARE).verdict).toBe("arranged");
    // A pool-fed route asks nothing of the player: no arranged route.
    const j = judge(measured([read("a", ["p"], { alone: 1, filler: 2, partners: 4, without: 1, hands: handsOf(12) })]), LINE, 4, SHARE);
    expect([j.separate, j.poolFed, j.routes.map((x) => x.kind)]).toEqual([0, ["a"], ["self-starting"]]);
  });

  it("counts a hand to a scaler only when the deck without it stays under the line", () => {
    // The starter's own scaler, fed by the hand, clears the line with or without this one: not this one's start.
    const other = Array.from({ length: 24 }, () => ({ with: 3.2, without: 3.0 }));
    expect(handShare(other, LINE).started).toBe(0);
    const x = read("a", [], { alone: 1.4, filler: 3.2, partners: 1.4, without: 1.5, hands: other });
    expect(verdictOf({ ...x, filler: { ...x.filler, without: r(3.0) } }, LINE, SHARE).verdict).toBe("dead");
  });

  it("reads the share of hands with its 90% Wilson interval", () => {
    expect(handShare([], LINE)).toMatchObject({ started: 0, read: 0, lo: 0, hi: 1 });
    const none = handShare(handsOf(0), LINE);
    expect([none.share, Number(none.hi.toFixed(3))]).toEqual([0, 0.101]);
    const third = handShare(handsOf(24, 72), LINE);
    expect(third.lo).toBeGreaterThan(SHARE);
  });

  it("merges routes that need the same partners, or where one feeds the other, and folds a rider into the route it rides", () => {
    const v = (id: string, verdict: "self-starting" | "arranged" | "rides" | "dead", partners: string[], rides: string | null = null) =>
      ({ id, reads: [], verdict, partners, filler: 0, growth: { alone: 0, partners: 0, filler: 0, without: 0 }, rides, near: false, hands: handShare([], LINE), why: "" }) as const;
    const routes = routesOf([v("a", "arranged", ["p", "q"]), v("b", "arranged", ["p", "q"]), v("c", "arranged", ["z"]), v("t", "self-starting", ["d"]), v("d", "rides", [], "t"), v("e", "dead", [])]);
    expect(routes.map((x) => x.scalers)).toEqual([["a", "b"], ["c"], ["d", "t"]]);
    // One shared partner of three is not "the same partners".
    expect(routesOf([v("a", "arranged", ["p", "q", "r"]), v("b", "arranged", ["p", "x", "y"])]).length).toBe(2);
    expect(routesOf([v("a", "arranged", ["b"]), v("b", "arranged", ["z"])]).length).toBe(1);
  });

  it("reads each route's share of the strongest player's wins, and how alike two winning decks are", () => {
    const reads = [read("a", ["p"], { alone: 1, filler: 1, partners: 4, without: 1 }), read("b", ["q"], { alone: 1, filler: 1, partners: 4, without: 1 })];
    const decks = [["a", "p"], ["a", "p"], ["b", "q"], ["a"]];
    const j = judge(measured(reads, decks), LINE, 4, SHARE);
    expect(j.separate).toBe(2);
    expect(j.routes.map((x) => [x.id, x.share])).toEqual([["a", 0.5], ["b", 0.25]]);
    expect(j.largest).toEqual({ route: "a", share: 0.5 });
    expect(j.sameness?.pairs).toBe(6);
    expect(likeness(["a", "p"], ["a", "p"])).toBe(1);
    expect(likeness(["a", "p", "x"], ["a"])).toBeCloseTo(1 / 3);
    // A self-starting route is ridden by holding the scaler that starts it.
    expect(rides(["t"], { scalers: ["d", "t"], partners: [], kind: "self-starting", starts: ["t"] })).toBe(true);
    expect(rides(["d"], { scalers: ["d", "t"], partners: [], kind: "self-starting", starts: ["t"] })).toBe(false);
  });

  // Ask T3-rides-by-damage (the second game): its starter holds the scaler and one partner, so every deck read as
  // riding the arranged route by construction; a partner counts only beyond the copies the starter deals.
  // Bug 2026-12-11: every deck was told as riding a route whose parts the starter already holds.
  it("reads a deck as riding an arranged route only with a partner beyond the starter's own copies", () => {
    const route = { scalers: ["d"], partners: ["c"], kind: "arranged" as const, starts: [] };
    expect(rides(["c", "d", "x"], route, ["x"])).toBe(false);
    expect(rides(["c", "c", "d"], route, ["c"])).toBe(true);
    const reads = [read("d", ["c"], { alone: 1, filler: 1, partners: 4, without: 1 })];
    const m = measured(reads, [["x"], ["x"], ["c"], ["y"]]);
    const starter = { ...m, runs: { ...m.runs!, decks: m.runs!.decks.map((d) => ({ ...d, cards: [...d.cards, "d", "c"].sort() })) } };
    expect(judge(starter, LINE, 4, SHARE).routes.find((x) => x.id === "d")!.share).toBe(0.25);
  });

  it("reads no share under the least decks, or from a player that took no card", () => {
    const reads = [read("a", ["p"], { alone: 1, filler: 1, partners: 4, without: 1 })];
    expect(judge(measured(reads, [["a", "p"]]), LINE, 4, SHARE).unshared).toMatch(/under the 4/);
    expect(judge(measured(reads, [[], [], [], []]), LINE, 4, SHARE).unshared).toMatch(/took no card/);
    expect(judge(measured(reads, [[], [], [], []]), LINE, 4, SHARE).largest).toBeNull();
  });
});

describe("the readings", () => {
  it("read growth from the base's early turns, and a partner's gain beyond its own worth fight by fight", () => {
    const outs = [{ won: false, hpLeft: 0, hpLost: 0, turns: 9, uses: {}, dealt: [10, 10, 10, 20, 20, 20, 30, 30, 30] }];
    const c = curveOf(outs);
    expect(windowMean(c, [1, 3])).toBe(10);
    const x = readingOf([], outs, 5, ROUTE_SHAPE);
    expect(x.growth).toBe(6);
    expect(x.own).toBe(3);
    const g = gainOf([30, 32, 28], [10, 11, 9], [12, 12, 12], [2, 2, 2]);
    expect(g.mean).toBeCloseTo(10);
    expect(g.lo).toBeGreaterThan(0);
  });
});

describe("a card's word to a module, read as the module's data (ask T3-card-mech)", () => {
  it("a mech operation sized by a core count is a scaler by core's reading; one the module words is unread until the module states it", async () => {
    const { herdGame, LASSO, CALLOUT, WAGER } = await import("../../sim/test/contract/herd.ts");
    const census = scalersOf(herdGame, [LASSO, CALLOUT, WAGER]);
    expect(census.scalers.map((s) => [s.id, s.by, s.reads])).toEqual([[LASSO, "ops", ["playedThisTurn"]]]);
    expect(census.unread).toEqual([CALLOUT, WAGER].sort());
    const said = scalersOf(herdGame, [LASSO, CALLOUT, WAGER], (_g, c) => (c.id === WAGER ? ["wagers"] : []));
    expect(said.unread).toEqual([]);
    expect(said.scalers.map((s) => [s.id, s.by])).toEqual([[LASSO, "ops"], [WAGER, "module"]]);
  });
});
