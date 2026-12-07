// Rules 80-84 (Drink), 85-90 (scry and the window) and 91-94 (pairs).

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { cardUid, legalAction, legalActions, observe, progressSteps, step } from "@yard/core";
import { accepted, act, BARTENDER, caseOf, edit, enc, end, flatEvents, gameWith, noir, play, POST, scryKeep, setHand, skill, start, sym, symbolsGoal } from "./helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };
const cards = [
  sym("v_none"), sym("v_boot", "boot"), sym("v_lens", "lens"), sym("v_lips", "lips"), sym("v_key", "key"), sym("v_wild", "wild"),
  skill("v_scry1", ["book"], [{ op: "scry", n: 1 }]),
  skill("v_scry3", ["book"], [{ op: "scry", n: 3 }]),
  skill("v_paired_block", ["boot"], [{ op: "if", cond: { cond: "paired" }, then: [{ op: "block", amount: 9 }], else: [{ op: "block", amount: 1 }] }]),
  skill("v_draw1", ["key"], [{ op: "draw", n: 1 }]),
];
const cases = [
  caseOf("d_post", { enemies: [POST], steps: [big] }),
  caseOf("d_bar", { enemies: [BARTENDER], steps: [big] }),
  caseOf("d_junk", { enemies: ["verify_junker" as never], steps: [big] }),
];
const junker = { id: "verify_junker" as never, name: "Junker", acts: [1], role: "test", hp: 50, pattern: { actions: [{ id: "j" as never, name: "Junk", effect: [{ op: "addJunk", card: "bruise", to: "drawTop" }] }], opener: [], then: { kind: "cycle", order: ["j"] }, swaps: [] }, triggers: [] } as never;
const g = gameWith({ cases, cards, enemies: [junker] });
const NONE = Array<string>(10).fill("v_none");
const deck = (...first: string[]) => [...first, ...NONE.slice(first.length)];
const drunk = (s: GameState) => enc(s).player.drunk;
const setDrunk = (s: GameState, n: number) => edit(s, (c) => { enc(c).player.drunk = n; });
const canPlay = (s: GameState, uid: number) => legalActions(g, s).some((a) => a.action.t === "play" && a.action.card === uid);
const maxSpend = (s: GameState) => Math.max(...legalActions(g, s).map((a) => (a.action.t === "endTurn" ? a.action.spend.length : 0)));

describe("rules 80-84: Drink", () => {
  it("rule 80: Drink adds 1, Drink 2 adds 2", () => {
    expect(drunk(play(g, start(g, { case: "d_post", deck: deck("shot_of_rye") }), 1))).toBe(1);
    expect(drunk(play(g, start(g, { case: "d_post", deck: deck("bathtub_gin") }), 1))).toBe(2);
  });
  it("rule 81: at Drunk 10 a Drink card cannot be played; below it any can", () => {
    const s = start(g, { case: "d_post", deck: deck("shot_of_rye", "bathtub_gin") });
    expect([canPlay(setDrunk(s, 9), 1), canPlay(setDrunk(s, 10), 1)]).toEqual([true, false]);
    expect([canPlay(setDrunk(s, 9), 2), canPlay(setDrunk(s, 10), 2)]).toEqual([true, false]);
    expect(step(g, setDrunk(s, 10), { t: "play", card: cardUid(1), target: null }).ok).toBe(false);
  });
  it("rule 82: Drunk drops by 1 at the start of your turn, never below 0", () => {
    expect(drunk(end(g, setDrunk(start(g, { case: "d_post", deck: deck() }), 3), []))).toBe(2);
    expect(drunk(end(g, start(g, { case: "d_post", deck: deck() }), []))).toBe(0);
  });
  it("rule 83: Drunk is 0 again in the next encounter", () => {
    let s = start(noir, { case: "wine_cellar", deck: ["sweet_talk", "duck", "duck", "duck", "duck", "duck", "duck", "duck", "duck", "duck"] });
    s = edit(s, (c) => { for (const st of progressSteps(enc(c).progress).slice(0, 3)) st.filled = true; enc(c).player.drunk = 3; });
    s = act(noir, s, { t: "endTurn", spend: [cardUid(1)], optionalFirst: false }).state;
    s = act(noir, s, { t: "skipCard" }).state;
    expect(s.screen.screen).toBe("board");
    const follow = legalActions(noir, s).find((a) => a.action.t === "follow");
    expect(follow).toBeDefined();
    s = act(noir, s, follow!.action).state;
    expect(drunk(s)).toBe(0);
  });
  // 2026-12-03: rule 84 is retired; the bill (rules 165-172) costs the next turn, never this turn's spends.
  it("rule 84 retired: spend limit 2 at Drunk 2, 3 and 4; Grease Palm adds 1 at Drunk 4", () => {
    const s = start(g, { case: "d_post", deck: deck("grease_palm", "v_boot", "v_boot", "v_boot", "v_boot", "v_boot") });
    expect([2, 3, 4].map((d) => maxSpend(setDrunk(s, d)))).toEqual([2, 2, 2]);
    expect(maxSpend(play(g, setDrunk(s, 4), 1))).toBe(3);
  });
  it("rule 10: a spent Drink adds no Drunk and gives no energy", () => {
    const s = end(g, start(g, { case: "d_post", deck: deck("shot_of_rye") }), [1]);
    expect([drunk(s), enc(s).player.energy]).toEqual([0, 3]);
  });
  it("rule 143: Drunk added by an enemy never goes above 10", () => {
    let s = setDrunk(start(g, { case: "d_bar", deck: deck() }), 10);
    s = end(g, s, []);
    // 10, +1 capped at 10, then -1 at the start of turn 2.
    expect(drunk(s)).toBe(9);
    const r = act(g, setDrunk(start(g, { case: "d_bar", deck: deck() }), 10), { t: "endTurn", spend: [], optionalFirst: false });
    expect(flatEvents(r.events).filter((e) => e.e === "drunk").map((e) => e["after"])).toEqual([9]);
  });
});

describe("rules 85-90: scry and the window", () => {
  const shows = (s: GameState) => {
    const o = observe(g, s);
    if (o.screen.view !== "encounter" || o.screen.pending?.choice !== "scryPlace") return null;
    return { window: o.screen.pending.window.map((c) => c.uid as number), revealed: o.screen.pending.revealed.map((c) => c.uid as number), shuffledAt: o.screen.pending.shuffledAt };
  };
  it("rule 85: the window is shown in what the player sees", () => {
    let s = play(g, start(g, { case: "d_post", deck: deck("v_scry1") }), 1);
    s = scryKeep(g, s, [6]);
    const o = observe(g, s);
    if (o.screen.view !== "encounter") throw new Error("no encounter");
    expect(o.screen.window.map((c) => c.uid)).toEqual([6]);
  });
  it("rule 86: scry reveals its cards at once; one answer puts each anywhere in the window or into the discard pile", () => {
    let s = play(g, start(g, { case: "d_post", deck: deck("v_scry3") }), 1);
    expect(shows(s)).toEqual({ window: [], revealed: [6, 7, 8], shuffledAt: null });
    s = scryKeep(g, s, [7, 6]);
    expect(enc(s).piles.window).toEqual([7, 6]);
    expect(enc(s).piles.discard).toEqual([8, 1]);
  });
  // 2026-12-06, BRIEF 5.12: the owner's example. Before, the second scry showed only card 9 and its answers were
  // "scryPlace:0" to ":2" and ":discard" for that card alone: the cards the first scry kept could not move.
  it("rule 87, the owner's example: scry 3, keep 2 rearranged, discard 1, then scry 3 shows 5 cards, the first 2 in their places", () => {
    let s = start(g, { case: "d_post", deck: [...deck("v_scry3", "v_scry3"), "v_none", "v_none"] });
    s = play(g, s, 1);
    s = scryKeep(g, s, [7, 6]);
    expect(enc(s).piles.discard).toEqual([8, 1]);
    s = play(g, s, 2);
    expect(shows(s)).toEqual({ window: [7, 6], revealed: [9, 10, 11], shuffledAt: null });
    // The discarded card is gone: no answer may name it.
    expect(accepted(g, s, { t: "scryPlace", window: [cardUid(8)] })).toBe(false);
    // The new cards go in between the first ones, and a card the first scry kept may be discarded now.
    s = scryKeep(g, s, [9, 7, 11]);
    expect(enc(s).piles.window).toEqual([9, 7, 11]);
    expect(enc(s).piles.discard).toEqual([8, 1, 6, 10, 2]);
  });
  it("rule 87: scry 3 then scry 1 shows the three kept cards with the fourth, and any order of them is an answer", () => {
    let s = start(g, { case: "d_post", deck: deck("v_scry3", "v_scry1") });
    s = play(g, s, 1);
    s = scryKeep(g, s, [6, 7, 8]);
    s = play(g, s, 2);
    expect(shows(s)).toEqual({ window: [6, 7, 8], revealed: [9], shuffledAt: null });
    // The screen lists the cards as shown, each discarded alone, and each moved to the front; any other order is legal too.
    expect(legalActions(g, s).map((a) => a.key)).toEqual([
      "scryPlace:6,7,8,9", "scryPlace:7,8,9", "scryPlace:6,8,9", "scryPlace:6,7,9", "scryPlace:6,7,8", "scryPlace:7,6,8,9", "scryPlace:8,6,7,9", "scryPlace:9,6,7,8",
    ]);
    expect(legalAction(g, s, "scryPlace:8,9,6")?.action).toEqual({ t: "scryPlace", window: [8, 9, 6] });
    expect(legalAction(g, s, "scryPlace:8,8")).toBeNull();
    s = scryKeep(g, s, [6, 9, 7, 8]);
    expect(enc(s).piles.window).toEqual([6, 9, 7, 8]);
  });
  it("rule 88: you draw from the front of the window first", () => {
    let s = start(g, { case: "d_post", deck: deck("v_scry1", "v_draw1") });
    s = play(g, s, 1);
    s = scryKeep(g, s, [6]);
    s = edit(s, (c) => { const p = enc(c).piles; p.window = [p.unseen.pop()!, ...p.window] as never; });
    // Window is now [10, 6]: the draw takes 10.
    s = play(g, s, 2);
    expect(enc(s).piles.hand.at(-1)?.uid).toBe(10);
  });
  it("rule 89: a card put on top of the draw pile joins the front of the window", () => {
    let s = play(g, start(g, { case: "d_junk", deck: deck("v_scry1") }), 1);
    s = scryKeep(g, s, [6]);
    s = end(g, s, []);
    // The Bruise went on top, in front of the seen card 6, and both were drawn first on turn 2.
    const hand = enc(s).piles.hand.map((h) => s.run.deck[h.uid]!.card as string);
    expect(hand[0]).toBe("bruise");
    expect(enc(s).piles.hand[1]?.uid).toBe(6);
  });
  // 2026-12-06, BRIEF 5.12 (the owner): "when my draw pile is too small, scrying should force a shuffle."
  it("rule 90: a scry larger than the unseen cards left shuffles the discard pile in below and reveals on, the window kept on top", () => {
    // Shuffle 2's order, top first, as deck indices: cards 9, 7, 10.
    let s = start(g, { case: "d_post", deck: deck("v_scry3"), shuffles: [[8, 6, 9]] });
    s = edit(s, (c) => { const p = enc(c).piles; p.window = [6] as never; p.unseen = [8] as never; p.discard = [9, 7, 10] as never; });
    const r = act(g, s, { t: "play", card: cardUid(1), target: null });
    s = r.state;
    expect(enc(s).shuffles).toBe(2);
    expect(shows(s)).toEqual({ window: [6], revealed: [8, 9, 7], shuffledAt: 1 });
    expect(enc(s).piles.unseen).toEqual([10]);
    expect(enc(s).piles.discard).toEqual([]);
    expect(flatEvents(r.events).filter((e) => e.e === "shuffled").map((e) => e["from"])).toEqual(["discard"]);
    // What this scry discards goes to the discard pile after the shuffle, so it is not among the shuffled.
    s = scryKeep(g, s, [7, 6]);
    expect([enc(s).piles.window, enc(s).piles.unseen, enc(s).piles.discard]).toEqual([[7, 6], [10], [8, 9, 1]]);
  });
  it("rules 86, 90: with nothing unseen and an empty discard pile, a scry reveals nothing and shows the window to order", () => {
    // Regression (scry look, defect 5, 2026-12-06): such a scry did nothing, so the window could not be reworked.
    let s = start(g, { case: "d_post", deck: deck("v_scry1", "v_scry1") });
    s = edit(s, (c) => { const p = enc(c).piles; p.window = p.unseen.splice(0) as never; });
    const win = [...enc(s).piles.window];
    expect(win.length).toBeGreaterThan(1);
    s = play(g, s, 1);
    expect(enc(s).pending?.choice).toEqual({ choice: "scryPlace", revealed: [], shuffledAt: null });
    // The screen names the card that scries, so its words can be read while the window is arranged (scry look, defect 3).
    const o = observe(g, s);
    if (o.screen.view !== "encounter" || o.screen.pending?.choice !== "scryPlace") throw new Error("a scry should show");
    expect([o.screen.pending.by?.uid, o.screen.pending.window.length, o.screen.pending.revealed]).toEqual([1, win.length, []]);
    s = scryKeep(g, s, [...win].reverse());
    expect(enc(s).piles.window).toEqual([...win].reverse());
    expect(enc(s).shuffles).toBe(1);
  });
});

describe("rules 91-94: pairs", () => {
  const paired = (s: GameState) => enc(s).piles.hand.filter((h) => h.paired).map((h) => h.uid as number);
  it("rule 91: a drawn card pairs with the card on its left when they share a symbol", () => {
    expect(paired(start(g, { case: "d_post", deck: deck("v_boot", "v_boot", "v_lens", "v_boot") }))).toEqual([1, 2]);
  });
  it("rule 91: only the left neighbour counts, and only at the moment of drawing", () => {
    // lens, boot, boot? No: lens then boot (no share), then lens (shares with nothing to its left).
    expect(paired(start(g, { case: "d_post", deck: deck("v_lens", "v_boot", "v_lens") }))).toEqual([]);
  });
  it("rule 92: a wild shares with every card that has a symbol, and a card with no symbol shares none", () => {
    expect(paired(start(g, { case: "d_post", deck: deck("v_key", "v_wild", "v_none", "v_wild") }))).toEqual([1, 2]);
    expect(paired(start(g, { case: "d_post", deck: deck("v_wild", "v_none", "v_none") }))).toEqual([]);
  });
  it("rule 92: Junk shows no symbols, so a wild drawn next to it is not Paired", () => {
    let s = start(g, { case: "d_junk", deck: ["v_none", "v_none", "v_none", "v_none", "v_none", "v_wild", "v_none", "v_none", "v_none", "v_none"] });
    s = end(g, s, []);
    // Turn 2: Bruise on top, then the wild.
    expect(enc(s).piles.hand.slice(0, 2).map((h) => h.paired)).toEqual([false, false]);
  });
  it("rule 93: a card stays Paired after its neighbour is played, and its Paired text still applies", () => {
    let s = start(g, { case: "d_post", deck: deck("v_boot", "v_paired_block") });
    expect(paired(s)).toEqual([1, 2]);
    s = play(g, s, 1);
    expect(paired(s)).toEqual([2]);
    s = play(g, s, 2);
    expect(enc(s).player.block).toBe(9);
  });
  it("rule 93: a Paired card that leaves the hand comes back unpaired unless it pairs again", () => {
    // Turn 1 pairs the two boots; turn 2 draws the lens, then the reshuffle puts each boot after a card it shares nothing with.
    let s = start(g, { case: "d_post", deck: ["v_boot", "v_boot", "v_none", "v_none", "v_none", "v_lens"], shuffles: [[0, 2, 1, 3, 4]] });
    expect(paired(s)).toEqual([1, 2]);
    s = end(g, s, []);
    expect(enc(s).piles.hand.map((h) => h.uid)).toEqual([6, 1, 3, 2, 4]);
    expect(paired(s)).toEqual([]);
  });
  it("rule 94: 'Paired:' text applies only while the card is Paired", () => {
    let s = start(g, { case: "d_post", deck: deck("v_boot", "v_paired_block") });
    s = play(g, s, 2);
    expect(enc(s).player.block).toBe(9);
    let t = start(g, { case: "d_post", deck: deck("v_lens", "v_paired_block") });
    t = play(g, t, 2);
    expect(enc(t).player.block).toBe(1);
  });
  it("rule 93: a Pocket card keeps its place and its pair, and pairs with the first card drawn next turn", () => {
    let s = start(g, { case: "d_post", deck: deck("ace_in_the_hole", "v_none", "v_none", "v_none", "v_none", "v_lips") });
    s = end(g, s, []);
    expect(enc(s).piles.hand.slice(0, 2).map((h) => [h.uid, h.paired])).toEqual([[1, true], [6, true]]);
  });
});
