// Bible part 1 section 6: every sample card (base and upgraded), relic and
// enemy, played through the real `step` with exact amounts and targets.

import { describe, expect, it } from "vitest";
import type { CaseDef, GameState, PatternDef, TextCtx } from "@yard/core";
import { actionText, cardDef, cardId, caseDef, caseId, enemyDef, enemyId, legalActions, observe, parseSpendPayload, spendAction } from "@yard/core";
import { act, caseOf, caseShape, edit, enc, end, flatEvents, gameWith, play, POST, scryKeep, scryKeepAll, scryShows, setHand, start, symbolsGoal } from "./helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const arena = caseOf("v_arena", { enemies: [POST, POST], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
const noTargets = caseOf("v_empty", { enemies: [], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
const g = gameWith({ cases: [arena, noTargets] });

const FILLER = ["jab", "duck", "jab", "duck", "snoop", "sweet_talk", "duck", "jab", "duck", "jab", "duck", "jab"];

/** The card under test is uid 1, in the hand with four fillers; enemies 1 and 2 have 200 HP and never act. */
function withCard(card: string, upgraded = false, opts: { relics?: string[]; deck?: string[]; case?: string } = {}): GameState {
  return start(g, { case: opts.case ?? "v_arena", deck: [{ card, upgraded }, ...(opts.deck ?? FILLER)], relics: opts.relics ?? [] });
}

const hp = (s: GameState, uid: number) => enc(s).enemies.find((e) => e.uid === uid)!.hp;
const hand = (s: GameState) => enc(s).piles.hand.map((h) => h.uid as number);
const where = (s: GameState, uid: number) => {
  const p = enc(s).piles;
  if (p.discard.includes(uid as never)) return "discard";
  if (p.exhausted.includes(uid as never)) return "exhausted";
  if (p.habits.includes(uid as never)) return "habits";
  if (p.hand.some((h) => h.uid === uid)) return "hand";
  return "other";
};
const cost = (id: string, upgraded: boolean) => {
  const d = cardDef(g.content, cardId(id));
  if (d.type === "junk") throw new Error("junk");
  return (upgraded ? d.upgraded : d.base).cost;
};

describe("section 6.1 starter cards", () => {
  it.each([[false, 6], [true, 11]])("Jab (upgraded %s) deals %i to the chosen enemy only, costs 1", (up, n) => {
    const s = play(g, withCard("jab", up), 1, 2);
    expect([hp(s, 1), hp(s, 2)]).toEqual([200, 200 - n]);
    expect(enc(s).player.energy).toBe(2);
    expect(where(s, 1)).toBe("discard");
  });
  it.each([[false, 5], [true, 9]])("Duck (upgraded %s) gains %i Block, costs 1", (up, n) => {
    const s = play(g, withCard("duck", up), 1);
    expect(enc(s).player.block).toBe(n);
    expect(enc(s).player.energy).toBe(2);
  });
  it.each([[false, 9, 1], [true, 14, 2]])("Rough Up (upgraded %s) deals %i then applies %i Exposed, costs 2", (up, n, x) => {
    const s = play(g, withCard("rough_up", up), 1, 1);
    expect(hp(s, 1)).toBe(200 - n);
    expect(enc(s).enemies[0]!.statuses.exposed).toBe(x);
    expect(enc(s).player.energy).toBe(1);
  });
  it.each([[false, 3], [true, 5]])("Snoop (upgraded %s) scries %i, then draws 1 from the window", (up, n) => {
    let s = play(g, withCard("snoop", up), 1);
    expect(scryShows(s)).toHaveLength(n);
    s = scryKeepAll(g, s);
    expect(enc(s).pending).toBeNull();
    // Cards 6.. were revealed in order and kept in order; the first one is drawn.
    expect(hand(s)).toEqual([2, 3, 4, 5, 6]);
    expect(enc(s).piles.window).toEqual(Array.from({ length: n - 1 }, (_, i) => 7 + i));
  });
  it.each([[false, 2], [true, 3]])("Sweet Talk (upgraded %s) applies %i Shaken", (up, n) => {
    const s = play(g, withCard("sweet_talk", up), 1, 2);
    expect(enc(s).enemies[1]!.statuses.shaken).toBe(n);
    expect(enc(s).enemies[0]!.statuses.shaken).toBe(0);
  });
  it("Shot of Rye gains 1 energy and adds 1 Drunk, costs 0; upgraded also draws 1", () => {
    let s = play(g, withCard("shot_of_rye"), 1);
    expect([enc(s).player.energy, enc(s).player.drunk, hand(s).length]).toEqual([4, 1, 4]);
    s = play(g, withCard("shot_of_rye", true), 1);
    expect([enc(s).player.energy, enc(s).player.drunk, hand(s).length]).toEqual([4, 1, 5]);
  });
  it("Case File draws 2 for 1 energy; upgraded draws 3 for 0", () => {
    let s = play(g, withCard("case_file"), 1);
    expect([enc(s).player.energy, hand(s)]).toEqual([2, [2, 3, 4, 5, 6, 7]]);
    s = play(g, withCard("case_file", true), 1);
    expect([enc(s).player.energy, hand(s)]).toEqual([3, [2, 3, 4, 5, 6, 7, 8]]);
  });
  it.each([[false, 4], [true, 7]])("Gumshoe (upgraded %s) deals %i and gains as much Block", (up, n) => {
    const s = play(g, withCard("gumshoe", up), 1, 1);
    expect([hp(s, 1), enc(s).player.block]).toEqual([200 - n, n]);
  });
  it("starter symbols: boot 3, lens 3, key 3, lips 2, book 1 over the 10-card deck", () => {
    const counts: Record<string, number> = {};
    for (const id of g.content.starterDeck) {
      const d = cardDef(g.content, id);
      if (d.type === "junk") continue;
      for (const s of d.symbols) counts[s] = (counts[s] ?? 0) + 1;
    }
    expect(counts).toEqual({ boot: 3, lens: 3, key: 3, lips: 2, book: 1 });
  });
});

describe("section 6.2 reward cards", () => {
  it.each([[false, 3], [true, 4]])("Flurry (upgraded %s) hits %i four times, each hit with Grit and Exposed worked out on its own", (up, n) => {
    let s = withCard("flurry", up);
    s = edit(s, (c) => {
      enc(c).player.statuses.grit = 1;
      enc(c).enemies[0]!.statuses.exposed = 1;
    });
    const r = act(g, s, { t: "play", card: 1 as never, target: 1 as never });
    const hits = flatEvents(r.events).filter((e) => e.e === "hit").map((e) => e["amount"]);
    const each = Math.floor(((n + 1) * 3) / 2);
    expect(hits).toEqual([each, each, each, each]);
  });
  // 2026-12-06, BRIEF 5.10: Heavy Blade, Grit counted by the card and again by rule 65.
  it.each([[false, 0, 15], [false, 3, 27], [true, 0, 20], [true, 3, 38]])("Haymaker (upgraded %s) at %i Grit deals %i for 2 energy", (up, grit, n) => {
    const s = play(g, edit(withCard("haymaker", up), (c) => { enc(c).player.statuses.grit = grit; }), 1, 1);
    expect([hp(s, 1), enc(s).player.energy]).toEqual([200 - n, 1]);
  });
  it("Haymaker spent places its boot and gains 1 Grit at the end of the turn", () => {
    const r = act(g, withCard("haymaker"), spendAction([1] as never));
    expect([enc(r.state).player.statuses.grit, caseShape(r.state)]).toEqual([1, ["1/40"]]);
  });
  it.each([[false, 3, "exhausted"], [true, 4, "discard"]])("Knuckle Up (upgraded %s) gains %i Grit and goes to the %s pile; Grit adds to each later attack hit", (up, n, pile) => {
    let s = withCard("knuckle_up", up, { deck: ["jab", ...FILLER] });
    s = play(g, s, 1);
    expect(enc(s).player.statuses.grit).toBe(n);
    expect(where(s, 1)).toBe(pile);
    s = play(g, s, 2, 1);
    expect(hp(s, 1)).toBe(200 - 6 - n);
  });
  it.each([[false, 4], [true, 5]])("Bar Brawl (upgraded %s) deals %i to every enemy three times", (up, n) => {
    const s = play(g, withCard("bar_brawl", up), 1);
    expect([hp(s, 1), hp(s, 2)]).toEqual([200 - 3 * n, 200 - 3 * n]);
  });
  // 2026-12-06, BRIEF 5.10: 1 plus the Drunk, then doubled; rule 68 reads the Grit after the first gain. It costs 1 on
  // both faces (the one tuning's dial, 2026-12-08), so the upgrade's energy pays it back.
  it("Dutch Courage costs 1, gains 1 Grit plus the Drunk, doubles the Grit and Exhausts; upgraded also gains 1 energy", () => {
    const drunk = (s: GameState, grit = 0) => edit(s, (c) => { enc(c).player.drunk = 3; enc(c).player.statuses.grit = grit; });
    let s = play(g, drunk(withCard("dutch_courage")), 1);
    expect([enc(s).player.statuses.grit, enc(s).player.energy, where(s, 1)]).toEqual([8, 2, "exhausted"]);
    s = play(g, drunk(withCard("dutch_courage", true), 2), 1);
    expect([enc(s).player.statuses.grit, enc(s).player.energy, where(s, 1)]).toEqual([12, 3, "exhausted"]);
    s = play(g, withCard("dutch_courage"), 1);
    expect(enc(s).player.statuses.grit).toBe(2);
  });
  it.each([[false, 4], [true, 6]])("Canvass (upgraded %s) scries %i and draws nothing", (up, n) => {
    let s = play(g, withCard("canvass", up), 1);
    expect(scryShows(s)).toHaveLength(n);
    s = scryKeep(g, s, [...scryShows(s)].reverse());
    expect(enc(s).pending).toBeNull();
    expect(enc(s).piles.window.length).toBe(n);
    expect(hand(s)).toEqual([2, 3, 4, 5]);
  });
  // 2026-12-06, BRIEF 5.10: it counts every card your scries have revealed this encounter, not the window.
  it.each([[false, 2], [true, 3]])("Paper Trail (upgraded %s) deals 3, plus %i for each card scried this encounter", (up, per) => {
    expect(hp(play(g, withCard("paper_trail", up), 1, 1), 1)).toBe(200 - 3);
    let s = play(g, withCard("paper_trail", up, { deck: ["canvass", ...FILLER] }), 2);
    s = scryKeep(g, s, []);
    expect(enc(s).piles.window.length).toBe(0);
    s = play(g, s, 1, 1);
    expect(hp(s, 1)).toBe(200 - 3 - 4 * per);
  });
  it.each([[false, 8], [true, 12]])("Smoking Gun (upgraded %s) deals %i, and its symbols are spent without using the spend limit", (up, n) => {
    let s = play(g, withCard("smoking_gun", up), 1, 1);
    expect(hp(s, 1)).toBe(200 - n);
    // Spend two more cards (Jab boot, Duck key): 4 symbols with Smoking Gun's boot and lens,
    // listed in rule 1 order (the first version pinned the order of the cards).
    const r = act(g, s, spendAction([2, 3] as never));
    expect(flatEvents(r.events).find((e) => e.e === "spent")).toMatchObject({ symbols: ["boot", "boot", "lens", "key"] });
    expect(caseShape(r.state)).toEqual(["4/40"]);
  });
  it("Bluff changes the chosen enemy's intent to Hesitate and Exhausts; upgraded costs 0", () => {
    const bit = caseOf("v_bluff", { enemies: [enemyBy("verify_biter"), enemyBy("verify_biter")], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
    const gb = gameWith({ cases: [bit] });
    let s = start(gb, { case: "v_bluff", deck: ["bluff", ...FILLER] });
    s = play(gb, s, 1, 1);
    expect(enc(s).enemies.map((e) => e.intent?.hesitate)).toEqual([true, false]);
    expect(where(s, 1)).toBe("exhausted");
    expect(enc(s).player.energy).toBe(2);
    s = end(gb, s, []);
    expect(s.run.hp).toBe(67);
    expect(cost("bluff", true)).toBe(0);
  });
  it.each([[false, 5], [true, 8]])("Size Him Up (upgraded %s) applies %i Bleeding", (up, n) => {
    const s = play(g, withCard("mark", up), 1, 1);
    expect(enc(s).enemies[0]!.statuses.bleeding).toBe(n);
  });
  it("Rumor Mill applies 2 Shaken and 2 Exposed to every enemy; costs 2, upgraded 1", () => {
    let s = play(g, withCard("rumor_mill"), 1);
    expect(enc(s).enemies.map((e) => [e.statuses.shaken, e.statuses.exposed])).toEqual([[2, 2], [2, 2]]);
    expect(enc(s).player.energy).toBe(1);
    s = play(g, withCard("rumor_mill", true), 1);
    expect(enc(s).player.energy).toBe(2);
  });
  it("Con Artist stays in play and deals 5 (not an attack) to an enemy each time you apply a status to it; costs 1, upgraded 0", () => {
    let s = withCard("con_artist", false, { deck: ["rumor_mill", "sweet_talk", "duck", "duck", ...FILLER] });
    s = edit(s, (c) => { enc(c).player.energy = 10; enc(c).player.statuses.grit = 5; enc(c).enemies[0]!.statuses.exposed = 3; });
    s = play(g, s, 1);
    expect(where(s, 1)).toBe("habits");
    expect(enc(s).player.energy).toBe(9);
    s = play(g, s, 3, 1);
    // Rule 64: Habit damage is not an attack, so Grit and Exposed do not change it.
    expect(hp(s, 1)).toBe(195);
    s = play(g, s, 2);
    // Two statuses on each enemy: 2 more hits of 5 each.
    expect([hp(s, 1), hp(s, 2)]).toEqual([185, 190]);
    expect(cost("con_artist", true)).toBe(0);
  });
  it("rule 79: with Con Artist, each status's 3 damage lands before the next status is applied", () => {
    let s = withCard("con_artist", false, { deck: ["rumor_mill", "duck", "duck", "duck", ...FILLER] });
    s = edit(s, (c) => { enc(c).player.energy = 10; });
    s = play(g, s, 1);
    const r = act(g, s, { t: "play", card: 2 as never, target: null });
    const who = (e: { [k: string]: unknown }) => ((e["unit"] ?? e["target"]) as { uid: number }).uid;
    const seq = flatEvents(r.events).filter((e) => e.e === "status" || e.e === "hit").map((e) => `${e.e}:${who(e)}`);
    expect(seq).toEqual(["status:1", "hit:1", "status:2", "hit:2", "status:1", "hit:1", "status:2", "hit:2"]);
  });
  it.each([[false, 5], [true, 6]])("Every Angle (upgraded %s) deals %i plus as much again per different status on the target", (up, n) => {
    let s = withCard("every_angle", up);
    s = edit(s, (c) => { const st = enc(c).enemies[0]!.statuses; st.shaken = 2; st.bleeding = 3; st.grit = 1; });
    s = play(g, s, 1, 1);
    expect(hp(s, 1)).toBe(200 - (n + 3 * n));
  });
  it.each([[false, 1, 2], [true, 2, 3]])("Pick the Lock (upgraded %s) draws %i, or %i when Paired", (up, plain, pairedN) => {
    let s = play(g, setHand(withCard("pick_the_lock", up), [1, 2, 3, 4, 5], []), 1);
    expect(hand(s).length).toBe(4 + plain);
    s = play(g, setHand(withCard("pick_the_lock", up), [1, 2, 3, 4, 5], [1]), 1);
    expect(hand(s).length).toBe(4 + pairedN);
  });
  it.each([[false, 7], [true, 10]])("Inside Man (upgraded %s) gains %i Block, and 1 energy only when Paired", (up, n) => {
    let s = play(g, setHand(withCard("inside_man", up), [1, 2, 3, 4, 5], []), 1);
    expect([enc(s).player.block, enc(s).player.energy]).toEqual([n, 2]);
    s = play(g, setHand(withCard("inside_man", up), [1, 2, 3, 4, 5], [1]), 1);
    expect([enc(s).player.block, enc(s).player.energy]).toEqual([n, 3]);
  });
  it("Grease Palm raises the spend limit by 1 for this turn only and draws 1; upgraded costs 0", () => {
    let s = play(g, withCard("grease_palm"), 1);
    expect(enc(s).player.energy).toBe(2);
    expect(hand(s).length).toBe(5);
    s = end(g, s, [2, 3, 4]);
    expect(caseShape(s)).toEqual(["3/40"]);
    // Next turn the limit is 2 again (rule 24).
    expect(maxSpend(s)).toBe(2);
  });
  it.each([[false, 8], [true, 11]])("Double Cross (upgraded %s) deals %i, and as much again when Paired", (up, n) => {
    let s = play(g, setHand(withCard("double_cross", up), [1, 2, 3, 4, 5], []), 1, 1);
    expect(hp(s, 1)).toBe(200 - n);
    s = play(g, setHand(withCard("double_cross", up), [1, 2, 3, 4, 5], [1]), 1, 1);
    expect(hp(s, 1)).toBe(200 - 2 * n);
  });
  it.each([[false, 2], [true, 3]])("Ace in the Hole (upgraded %s) is Pocket and draws %i when Paired, nothing otherwise", (up, n) => {
    let s = play(g, setHand(withCard("ace_in_the_hole", up), [1, 2, 3, 4, 5], []), 1);
    expect(hand(s).length).toBe(4);
    s = play(g, setHand(withCard("ace_in_the_hole", up), [1, 2, 3, 4, 5], [1]), 1);
    expect(hand(s).length).toBe(4 + n);
    // Pocket: kept at the end of the turn when not spent.
    s = end(g, withCard("ace_in_the_hole", up), []);
    expect(hand(s)[0]).toBe(1);
  });
  it("Master Plan stays in play and makes each drawn card Paired; costs 2, upgraded 1", () => {
    let s = withCard("master_plan", false, { deck: ["case_file", "duck", "duck", "duck", "jab", "book_only", ...FILLER].filter((x) => x !== "book_only") });
    s = play(g, s, 1);
    expect(where(s, 1)).toBe("habits");
    s = play(g, s, 2);
    expect(enc(s).piles.hand.slice(-2).map((h) => h.paired)).toEqual([true, true]);
    expect(cost("master_plan", true)).toBe(1);
  });
  it.each([[false, 2], [true, 3]])("Cross-Reference (upgraded %s) draws %i", (up, n) => {
    const s = play(g, withCard("cross_reference", up), 1);
    expect(hand(s).length).toBe(4 + n);
  });
  it.each([[false, 1], [true, 2]])("Deduce (upgraded %s) Fills %i and Exhausts", (up, n) => {
    const s = play(g, withCard("deduce", up), 1);
    expect(caseShape(s)).toEqual([`${n}/40`]);
    expect(where(s, 1)).toBe("exhausted");
  });
  // 2026-12-06, BRIEF 5.10: hits, not one hit, so each carries Grit.
  it.each([[false, 4], [true, 5]])("Theory (upgraded %s) hits %i once, plus once per different symbol among the other cards in hand", (up, per) => {
    // Other cards: Jab [boot], Gumshoe [lens, key], Bathtub Gin [wild], Jab [boot]: boot, lens, key: 4 hits.
    const deck = ["jab", "gumshoe", "bathtub_gin", "jab", ...FILLER];
    expect(hp(play(g, withCard("theory", up, { deck }), 1, 1), 1)).toBe(200 - 4 * per);
    const gritty = edit(withCard("theory", up, { deck }), (c) => { enc(c).player.statuses.grit = 2; });
    expect(hp(play(g, gritty, 1, 1), 1)).toBe(200 - 4 * (per + 2));
  });
  it("Eureka stays in play and gives each Hunch 1 more wild; costs 1, upgraded 0", () => {
    let s = withCard("eureka", false, { deck: ["cross_reference", "rumor_mill", "duck", "duck", ...FILLER] });
    s = play(g, s, 1);
    // Spend Cross-Reference [book, lens, key] and Rumor Mill [lips, book]: 4 kinds, Hunch 1 + Eureka 1.
    const r = act(g, s, spendAction([2, 3] as never));
    expect(flatEvents(r.events).find((e) => e.e === "hunch")).toMatchObject({ wilds: 2 });
    expect(caseShape(r.state)).toEqual(["7/40"]);
    expect(cost("eureka", true)).toBe(0);
  });
  it("Bourbon gains 2 energy and adds 1 Drunk; upgraded also draws 1", () => {
    let s = play(g, withCard("bourbon"), 1);
    expect([enc(s).player.energy, enc(s).player.drunk, hand(s).length]).toEqual([5, 1, 4]);
    s = play(g, withCard("bourbon", true), 1);
    expect([enc(s).player.energy, enc(s).player.drunk, hand(s).length]).toEqual([5, 1, 5]);
  });
  it("Bathtub Gin gains 3 energy, adds 2 Drunk and Exhausts; upgraded does not Exhaust", () => {
    let s = play(g, withCard("bathtub_gin"), 1);
    expect([enc(s).player.energy, enc(s).player.drunk, where(s, 1)]).toEqual([6, 2, "exhausted"]);
    s = play(g, withCard("bathtub_gin", true), 1);
    expect([enc(s).player.energy, enc(s).player.drunk, where(s, 1)]).toEqual([6, 2, "discard"]);
  });
});

function maxSpend(s: GameState): number {
  return Math.max(...legalActions(g, s).map((a) => (a.action.t === "endTurn" ? parseSpendPayload(a.action.payload)!.spend.length : 0)));
}

function enemyBy(id: string) {
  return id as never;
}

describe("section 6.3 relics", () => {
  const deck = ["jab", "duck", "snoop", "case_file", "sweet_talk", "jab", "duck", "duck", "jab", "duck"];
  const at = (relics: string[], d = deck) => start(g, { case: "v_arena", deck: d, relics });

  it("Brass Knuckles: 2 Grit at the start of each encounter, so Jab deals 8", () => {
    let s = at(["brass_knuckles"]);
    expect(enc(s).player.statuses.grit).toBe(2);
    s = play(g, s, 1, 1);
    expect(hp(s, 1)).toBe(192);
  });
  it("Pocket Loupe: Snoop scries 4", () => {
    let s = play(g, at(["pocket_loupe"]), 3);
    expect(scryShows(s)).toHaveLength(4);
    s = scryKeepAll(g, s);
    expect(enc(s).pending).toBeNull();
  });
  it("Rap Sheet: 1 energy at turn start only when Exposed, Shaken and Bleeding are each on some enemy", () => {
    const set = (s: GameState, statuses: [number, number, number]) => edit(s, (c) => {
      const [x, sh, b] = statuses;
      enc(c).enemies[0]!.statuses.exposed = x;
      enc(c).enemies[1]!.statuses.shaken = sh;
      enc(c).enemies[1]!.statuses.bleeding = b;
    });
    expect(enc(end(g, set(at(["rap_sheet"]), [2, 2, 2]), [])).player.energy).toBe(4);
    expect(enc(end(g, set(at(["rap_sheet"]), [1, 2, 2]), [])).player.energy).toBe(3);
  });
  it("Matchbook: 2 Block whenever a drawn card becomes Paired", () => {
    // Turn 1 hand: Jab [boot], Jab [boot] -> one pair as the second Jab is drawn.
    const s = at(["matchbook"], ["jab", "jab", "duck", "snoop", "sweet_talk", ...FILLER]);
    expect(enc(s).player.block).toBe(2);
  });
  it("Little Black Book: book symbols are wild, so Case File's book fills a key step", () => {
    const keyCase = caseOf("v_key", { enemies: [POST], steps: [{ key: "k", goals: [symbolsGoal(2, "key")] as never }, { key: "z", goals: [symbolsGoal(9, "boot")] as never }] });
    const gk = gameWith({ cases: [keyCase] });
    let s = start(gk, { case: "v_key", deck: ["case_file", "duck", "jab", "jab", "jab", ...FILLER], relics: ["little_black_book"] });
    s = end(gk, s, [1, 2]);
    expect(caseShape(s)).toEqual(["done", "0/9"]);
  });
  it("Press Card: Fill 1 at the start of each encounter", () => {
    expect(caseShape(at(["press_card"]))).toEqual(["1/40"]);
  });
  it("Hip Flask: the first Drink card each encounter adds no Drunk, the second does", () => {
    let s = at(["hip_flask"], ["shot_of_rye", "bourbon", "duck", "duck", "duck", ...FILLER]);
    s = play(g, s, 1);
    expect(enc(s).player.drunk).toBe(0);
    s = play(g, s, 2);
    expect(enc(s).player.drunk).toBe(1);
  });
  // Changed for drinking's third design (2026-12-04): "Attack cards that will miss cost 1 more energy and hit."
  it("Iron Liver: a Jab marked to miss is played for 2 energy, not 1, and hits; without it, it costs 1 and misses", () => {
    const marked = (relics: string[]) => edit(at(relics), (c) => { enc(c).piles.hand[0]!.miss = true; });
    const plain = play(g, marked([]), 1, 1);
    expect([enc(plain).player.energy, hp(plain, 1)]).toEqual([3 - 1, 200]);
    const liver = marked(["iron_liver"]);
    const v = observe(g, liver).screen;
    expect(v.view === "encounter" && [v.hand[0]!.miss, v.hand[0]!.cost]).toEqual(["paid", 2]);
    expect(legalActions(g, liver).some((a) => a.key.startsWith("endTurn:1"))).toBe(true);
    const s = play(g, liver, 1, 1);
    expect([enc(s).player.energy, hp(s, 1)]).toEqual([3 - 2, 194]);
  });
  it("Gin Mill: 4 energy each turn, and Drunk 5 at the start of each encounter, 4 as turn 1 starts (part 4 section 0)", () => {
    const s = at(["gin_mill"]);
    expect([enc(s).player.energy, enc(s).player.drunk, enc(s).turnState.drunkRead]).toEqual([4, 4, 5]);
  });
  it("Desk Sergeant's Ledger: spend limit 3, and 4 cards drawn each turn", () => {
    let s = at(["desk_sergeants_ledger"]);
    expect(hand(s).length).toBe(4);
    s = end(g, s, [1, 2, 3]);
    expect(caseShape(s)).toEqual(["3/40"]);
    expect(hand(s).length).toBe(4);
  });
});

describe("section 6.4 enemies", () => {
  const DUCKS = Array<string>(10).fill("duck");
  function fight(enemies: string[], turns: number, picks: { actor: number; turn: number; action: string }[] = [], rival: CaseDef["rival"] = null) {
    const c = caseOf(`v_${enemies.join("_")}`, { enemies: enemies as never, steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }], rival });
    const ge = gameWith({ cases: [c] });
    let s = start(ge, { case: c.id, deck: DUCKS, picks });
    const log: { hp: number; intents: (string | undefined)[]; enemies: number }[] = [];
    for (let t = 0; t < turns; t++) {
      const o = observe(ge, s);
      if (o.screen.view !== "encounter") break;
      log.push({ hp: s.run.hp, intents: o.screen.enemies.map((e) => e.intent?.text), enemies: enc(s).enemies.length });
      s = end(ge, s, []);
    }
    return { log, s };
  }

  it("Sewer Rat: 5 HP, always bites for 2", () => {
    const { log } = fight(["sewer_rat"], 3);
    expect(log.map((l) => l.hp)).toEqual([70, 68, 66]);
    expect(log.map((l) => l.intents[0])).toEqual(["Bite 2", "Bite 2", "Bite 2"]);
  });
  // tune-attrition (2026-12-05), the maintainer's ruling 17: he grows each time he swings.
  it("Mugger: 32 HP, swings for 3 plus its Grit and gains 2 Grit each time", () => {
    const { log, s } = fight(["mugger"], 4);
    expect(log.map((l) => l.intents[0])).toEqual(["Swing: 3 damage and gains 2 Grit", "Swing: 5 damage and gains 2 Grit", "Swing: 7 damage and gains 2 Grit", "Swing: 9 damage and gains 2 Grit"]);
    expect(log.map((l) => l.hp)).toEqual([70, 67, 62, 55]);
    expect(enc(s).enemies[0]!.maxHp).toBe(32);
  });
  it("Pickpocket: 18 HP, Jostle 5, then Duck Away (6 Block) and Jostle in turn", () => {
    const { log, s } = fight(["pickpocket"], 5);
    expect(log.map((l) => l.intents[0])).toEqual(["Jostle 5", "Duck Away: gains 6 Block", "Jostle 5", "Duck Away: gains 6 Block", "Jostle 5"]);
    expect(log.map((l) => l.hp)).toEqual([70, 65, 65, 60, 60]);
    expect(enc(s).enemies[0]!.maxHp).toBe(18);
  });
  it("Goon: 18 HP; punches or grabs at even odds, never grabbing twice in a row (odds.test.ts holds the shares); a grab is 3 damage and 2 Exposed on you", () => {
    for (let seedN = 0; seedN < 40; seedN++) {
      const c = caseOf("v_goon", { enemies: ["goon" as never], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
      const ge = gameWith({ cases: [c] });
      let s = start(ge, { case: "v_goon", deck: DUCKS });
      s = edit(s, (x) => { (x.run as { seed: number }).seed = seedN * 7919 + 13; });
      let prev = "";
      for (let t = 0; t < 8; t++) {
        const id = enc(s).enemies[0]!.intent!.action as string;
        expect(prev === "grab" && id === "grab").toBe(false);
        prev = id;
        s = end(ge, s, []);
      }
    }
    const { log } = fight(["goon"], 3, [{ actor: 1, turn: 1, action: "grab" }, { actor: 1, turn: 2, action: "punch" }]);
    // Grab: 3 damage; Exposed 2 drops to 1 at the end of your turn, so the punch is 7 x 1.5 = 10.
    expect(log.map((l) => l.hp)).toEqual([70, 67, 57]);
  });
  // tune-fights (2026-12-06): Call the Boys brings a Goon only while none stands (up to 1, was 2).
  it("Big Sal: 72 HP (the maintainer's ruling 3's 36, grown x1.4 by tune-cards and again by extra loose, 2026-12-06); Shakedown 8, then Call the Boys (a Goon, up to 1), Count the Money (10 Block, 4 Grit), Shakedown", () => {
    const { log, s } = fight(["big_sal"], 6, [{ actor: 2, turn: 3, action: "punch" }, { actor: 2, turn: 4, action: "punch" }, { actor: 2, turn: 5, action: "punch" }]);
    expect(log[0]!.intents[0]).toBe("Shakedown 8");
    expect(log[1]!.intents[0]).toContain("Goon");
    expect(log[2]!.intents[0]).toBe("Count the Money: gains 10 Block and 4 Grit");
    expect(log[3]!.intents[0]).toBe("Shakedown 12");
    expect(log.map((l) => l.enemies)).toEqual([1, 1, 2, 2, 2, 2]);
    expect(enc(s).enemies[0]!.maxHp).toBe(72);
    // Up to 1 Goon: with a Goon already there, Call the Boys brings none.
    const full = fight(["big_sal", "goon"], 3);
    expect(full.log.map((l) => l.enemies)).toEqual([2, 2, 2]);
  });
  // Encounter v2 batch B2 (2026-12-04): his second action turns the study's lamps down.
  it("The Butler: 18 HP, advances its meter by 1, turns the lamps down, then advances it each turn, and never attacks", () => {
    // Rule 155: Feeds the Fire shows only while there is a meter for it to fill, so this case gives the Butler one.
    const { log, s } = fight(["butler"], 3, [], { name: "R", meter: 9, advancedBy: ["butler" as never], result: [] });
    expect(log.map((l) => l.hp)).toEqual([70, 70, 70]);
    expect(log.map((l) => l.intents[0])).toEqual(["Feed the Fire: Advance 1", 'Turn Down the Lamps: Advance 1 and "Search the study" now asks 4 of lens', "Feed the Fire: Advance 1"]);
    expect(enc(s).enemies[0]!.maxHp).toBe(18);
  });
  // Act3-staged.md section 2.1 (2026-12-06): 40 HP and Hymnal 9, from the committed sample's 34 and 6; 48 HP since Her
  // Mark 5, Act 3 (2026-12-12), Act 3's regulars a fifth more health; Hymnal 11 since Her Mark 5's whole run (2026-12-12),
  // Act 3's hits a quarter more.
  it("Chorister: 48 HP; Hold the Note (every enemy 1 Grit), then Hymnal 11 and Hold the Note in turn", () => {
    const { log, s } = fight(["chorister", "sewer_rat"], 4);
    expect(log.map((l) => l.intents[0])).toEqual(["Hold the Note: every enemy gains 1 Grit", "Hymnal 12", "Hold the Note: every enemy gains 1 Grit", "Hymnal 13"]);
    expect(enc(s).enemies.map((e) => e.statuses.grit)).toEqual([2, 2]);
    expect(enc(s).enemies[0]!.maxHp).toBe(48);
  });
});

// The text mismatches of VERIFY.md section 3: what the player sees, against
// the bible's printed wording.
describe("sections 6.4 and 6.5 text, as the bible prints it", () => {
  const outOfFight: TextCtx = { game: g, combat: null };
  const actionOf = (pattern: PatternDef | null, id: string) => pattern!.actions.find((a) => a.id === id)!;
  const deck = Array<string>(10).fill("duck");

  it("Big Sal's Call the Boys keeps its name: 'Call the Boys: 1 Goon arrives', with the cap outside a fight", () => {
    const sal = enemyDef(g.content, enemyId("big_sal"));
    expect(actionText(outOfFight, actionOf(sal.pattern, "call_the_boys"), "enemy")).toBe("Call the Boys: 1 Goon arrives, up to 1 Goon");
    // Big Sal with no Goon standing: the cap does not bind, so the intent reads as the arrival alone.
    const office = caseOf("v_sal_office", { enemies: ["big_sal"] as never, steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
    const gs = gameWith({ cases: [arena, noTargets, office] });
    let s = start(gs, { case: "v_sal_office", deck });
    s = end(gs, s, []);
    const o = observe(gs, s);
    if (o.screen.view !== "encounter") throw new Error("not in the fight");
    expect(o.screen.enemies[0]!.intent?.text).toBe("Call the Boys: 1 Goon arrives");
    // The Scene's arrivals still read as the arrival alone (section 7.2).
    const cellar = start(g, { case: "wine_cellar", deck, picks: [{ actor: "scene", turn: 1, action: "one_rat" }] });
    const oc = observe(g, cellar);
    if (oc.screen.view !== "encounter") throw new Error("not in the cellar");
    expect(oc.screen.scene.intent?.text).toBe("1 Sewer Rat arrives");
  });

  it('the Ashworth Study prints its rival result and optional reward: "The locked cabinet" now asks 3 of book, and set *letter_burned*; sets *cufflink*', () => {
    const s = start(g, { case: "ashworth_study", deck });
    const o = observe(g, s);
    if (o.screen.view !== "encounter") throw new Error("not in the study");
    expect(o.screen.meter?.result).toBe('"The locked cabinet" now asks 3 of book, and set *letter_burned*');
    expect(o.screen.optional?.reward).toBe("gives 10 gold and sets *cufflink*");
  });

  it("the Ashworth Study: the Butler turns the lamps down on his second action, shown a turn ahead; the Scene does nothing", () => {
    let s = start(g, { case: "ashworth_study", deck });
    const scene: (string | null)[] = [];
    const butler: (string | null)[] = [];
    for (let t = 1; t <= 4; t++) {
      const o = observe(g, s);
      if (o.screen.view !== "encounter") throw new Error("not in the study");
      scene.push(o.screen.scene.intent?.text ?? null);
      butler.push(o.screen.enemies.find((e) => e.enemy === "butler")?.intent?.text ?? null);
      s = end(g, s, []);
    }
    expect(scene).toEqual([null, null, null, null]);
    expect(butler).toEqual(["Feed the Fire: Advance 1", 'Turn Down the Lamps: Advance 1 and "Search the study" now asks 4 of lens', "Feed the Fire: Advance 1", "Feed the Fire: Advance 1"]);
  });

  // Encounter v2 6.3 (2026-12-04; the owner: "I don't want a timer."): the fire's number changes when the door opens, never by the turn.
  // The words table (2026-12-09) names the two moves apart: the smoke while the door is shut, the flames once it opens.
  it("Smoke Over Tar Street: 'Smoke: 5 damage to you', and 'Flames: 8 damage to you' once the door is open; in the fight 5, 5, 5 while it is shut", () => {
    const fire = caseDef(g.content, caseId("smoke_over_tar_street")).scene.pattern;
    expect(actionText(outOfFight, actionOf(fire, "fire"), "scene")).toBe("Smoke: 5 damage to you");
    expect(actionText(outOfFight, actionOf(fire, "fire_through_the_door"), "scene")).toBe("Flames: 8 damage to you");
    let s = start(g, { case: "smoke_over_tar_street", deck });
    const shown: (string | undefined)[] = [];
    for (let t = 1; t <= 3; t++) {
      const o = observe(g, s);
      if (o.screen.view !== "encounter") throw new Error("not on Tar Street");
      shown.push(o.screen.scene.intent?.text);
      s = end(g, s, []);
    }
    expect(shown).toEqual(["Smoke: 5 damage to you", "Smoke: 5 damage to you", "Smoke: 5 damage to you"]);
  });
});
