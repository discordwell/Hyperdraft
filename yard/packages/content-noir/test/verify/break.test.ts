// Trying to break the core: actions at the wrong time, empty piles, a full
// hand, a kill in the middle of a multi-hit, the last step filling mid-effect,
// Drunk at the cap, a Rewrite on a filled step, and a save and load in the
// middle of a scry.

import { describe, expect, it } from "vitest";
import type { Action, GameState } from "@yard/core";
import { cardUid, enemyUid, legalActions, observe, opsIn, progressSteps, spendAction, step, withTuning } from "@yard/core";
import { accepted, act, attackCard, caseOf, caseShape, DUMMY, edit, enc, end, flatEvents, gameWith, noir, play, POST, scryKeep, scryShows, setHand, skill, start, sym, symbolsGoal } from "./helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };
const cards = [
  sym("v_none"), sym("v_lips", "lips"), sym("v_lens", "lens"),
  skill("v_fill_then_block", ["boot"], [{ op: "fill", n: 1 }, { op: "block", amount: 5 }]),
  skill("v_draw3", ["lens"], [{ op: "draw", n: 3 }]),
  skill("v_scry2_draw", ["lens"], [{ op: "scry", n: 2 }, { op: "draw", n: 1 }]),
];
const cases = [
  caseOf("b_post", { enemies: [POST], steps: [big] }),
  caseOf("b_rats", { enemies: [DUMMY, DUMMY], steps: [{ key: "d", goals: [{ goal: "defeat", enemy: DUMMY }] as never }] }),
  caseOf("b_dummy_post", { enemies: [DUMMY, POST], steps: [big] }),
  caseOf("b_last", { enemies: [POST], steps: [{ key: "a", goals: [symbolsGoal(1, "lips")] as never }] }),
  caseOf("b_empty", { enemies: [], steps: [big] }),
];
const g = gameWith({ cases, cards });
const NONE = Array<string>(10).fill("v_none");
const deck = (...first: string[]) => [...first, ...NONE.slice(first.length)];
const rejected = (s: GameState, a: Action) => !step(g, s, a).ok;

describe("actions at the wrong time are rejected and change nothing", () => {
  const s = start(g, { case: "b_post", deck: deck("jab", "haymaker", "v_scry2_draw", "shot_of_rye", "duck", "jab") });
  it("a card not in the hand, a card that costs too much, a target that is not there", () => {
    expect(rejected(s, { t: "play", card: cardUid(6), target: enemyUid(1) })).toBe(true);
    expect(rejected(edit(s, (c) => { enc(c).player.energy = 1; }), { t: "play", card: cardUid(2), target: enemyUid(1) })).toBe(true);
    expect(rejected(s, { t: "play", card: cardUid(1), target: enemyUid(9) })).toBe(true);
    expect(rejected(s, { t: "play", card: cardUid(1), target: null })).toBe(true);
    expect(rejected(s, { t: "play", card: cardUid(5), target: enemyUid(1) })).toBe(true);
  });
  it("spending over the limit, the same card twice, or a card not in the hand", () => {
    expect(rejected(s, spendAction([cardUid(1), cardUid(2), cardUid(5)]))).toBe(true);
    expect(rejected(s, spendAction([cardUid(1), cardUid(1)]))).toBe(true);
    expect(rejected(s, spendAction([cardUid(6)]))).toBe(true);
    expect(rejected(s, spendAction([], true))).toBe(true);
  });
  it("during a scry only its answers are legal, and only of cards it shows, each once", () => {
    const p = play(g, s, 3);
    expect(enc(p).pending).not.toBeNull();
    const shown = scryShows(p).map(cardUid);
    expect(rejected(p, spendAction([]))).toBe(true);
    expect(rejected(p, { t: "play", card: cardUid(4), target: null })).toBe(true);
    expect(rejected(p, { t: "scryPlace", window: [cardUid(4)] })).toBe(true);
    expect(rejected(p, { t: "scryPlace", window: [shown[0]!, shown[0]!] })).toBe(true);
    expect(rejected(p, { t: "scryPlace", window: [...shown].reverse() })).toBe(false);
    expect(rejected(s, { t: "scryPlace", window: [] })).toBe(true);
  });
  it("Junk can be neither played nor spent", () => {
    const j = setHand(edit(start(g, { case: "b_post", deck: deck("v_lips") }), (c) => {
      c.run.deck[cardUid(2)] = { uid: cardUid(2), card: "bruise" as never, tier: 0, lifetime: "encounter", origin: "2" as never };
    }), [1, 2]);
    expect(rejected(j, { t: "play", card: cardUid(2), target: null })).toBe(true);
    expect(rejected(j, spendAction([cardUid(2)]))).toBe(true);
  });
  it("encounter actions after the encounter ended, and anything once the run is over", () => {
    const won = play(g, start(g, { case: "b_rats", deck: deck("bar_brawl") }), 1);
    expect(won.screen.screen).toBe("reward");
    expect(rejected(won, spendAction([]))).toBe(true);
    const lost = end(g, edit(start(g, { case: "b_post", deck: deck() , hp: 1 }), (c) => { enc(c).player.statuses.bleeding = 5; }), []);
    expect(lost.screen.screen).toBe("over");
    expect(legalActions(g, lost)).toEqual([]);
    expect(rejected(lost, spendAction([]))).toBe(true);
  });
  it("a rejected action leaves the input state untouched, and so does an accepted one", () => {
    const before = JSON.stringify(s);
    step(g, s, { t: "play", card: cardUid(6), target: enemyUid(1) });
    step(g, s, { t: "play", card: cardUid(1), target: enemyUid(1) });
    step(g, s, spendAction([cardUid(1)]));
    expect(JSON.stringify(s)).toBe(before);
  });
  it("with no enemy on the board, a card that targets one cannot be played, and one without a target can", () => {
    const e = start(g, { case: "b_empty", deck: deck("jab", "bar_brawl", "duck") });
    const plays = legalActions(g, e).filter((a) => a.action.t === "play").map((a) => (a.action.t === "play" ? (a.action.card as number) : 0));
    expect(plays).not.toContain(1);
    expect(plays.slice(0, 2)).toEqual([2, 3]);
  });
});

describe("empty piles", () => {
  it("rule 20: drawing with the draw and discard piles both empty draws nothing", () => {
    let s = start(g, { case: "b_post", deck: ["v_draw3", "v_none", "v_none", "v_none", "v_none"] });
    s = play(g, s, 1);
    expect(enc(s).piles.hand.length).toBe(4);
  });
  it("rule 19: an empty draw pile reshuffles the discard pile, without the card being played", () => {
    let s = start(g, { case: "b_post", deck: ["v_draw3", "v_none", "v_none", "v_none", "v_none", "v_none", "v_none"] });
    s = edit(s, (c) => { const p = enc(c).piles; p.discard = p.unseen.splice(0) as never; });
    const r = act(g, s, { t: "play", card: cardUid(1), target: null });
    expect(flatEvents(r.events).find((e) => e.e === "shuffled")).toMatchObject({ order: expect.not.arrayContaining([1]) });
    expect(enc(r.state).piles.hand.length).toBe(6);
  });
  it("a scry that discards the whole draw pile leaves the draw to reshuffle those cards", () => {
    let s = start(g, { case: "b_post", deck: ["v_scry2_draw", "v_none", "v_none", "v_none", "v_none", "v_lips", "v_lens"] });
    s = play(g, s, 1);
    s = scryKeep(g, s, []);
    expect(enc(s).piles.hand.length).toBe(5);
    expect(enc(s).shuffles).toBe(2);
  });
});

describe("a full hand", () => {
  it("rule 18: the card that would go into a full hand stays on top and ends the draw", () => {
    let s = start(g, { case: "b_post", deck: [...deck("v_draw3"), "v_none", "v_none", "v_none", "v_none"] });
    s = setHand(s, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    s = play(g, s, 1);
    expect(enc(s).piles.hand.length).toBe(10);
    expect(enc(s).piles.unseen).toEqual([12, 13, 14]);
  });
  it("a full hand with an empty draw pile does not shuffle the discard pile", () => {
    // Ten Pocket cards stay in hand, so turn 2 starts with a full hand, no draw pile and a discard pile.
    let s = start(g, { case: "b_post", deck: [...Array<string>(10).fill("ace_in_the_hole"), "v_none", "v_none"] });
    s = setHand(s, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    s = edit(s, (c) => { const p = enc(c).piles; p.discard.push(...(p.unseen.splice(0) as never[])); });
    const r = act(g, s, spendAction([]));
    expect(enc(r.state).piles.hand.length).toBe(10);
    expect(flatEvents(r.events).some((e) => e.e === "shuffled")).toBe(false);
  });
});

describe("a kill in the middle of a multi-hit", () => {
  // Rule 70 as Her Mark plays it (2026-12-18, the owner, LN447: a repeat's later firings are never lost); the old
  // reading stays the other games', under the re-aim off (reaim-70.test.ts has the rest).
  const off = withTuning(g, { repeatHitsRetarget: false });
  it("Flurry's third and fourth hits land on the next enemy once its target is dead (rule 70)", () => {
    const r = act(g, start(g, { case: "b_dummy_post", deck: deck("flurry") }), { t: "play", card: cardUid(1), target: enemyUid(1) });
    expect(flatEvents(r.events).filter((e) => e.e === "hit").length).toBe(4);
    expect(enc(r.state).enemies.map((e) => [e.uid, e.hp])).toEqual([[2, 194]]);
  });
  it("with the re-aim off, Flurry's third hit does nothing once its target is dead", () => {
    const r = act(off, start(off, { case: "b_dummy_post", deck: deck("flurry") }), { t: "play", card: cardUid(1), target: enemyUid(1) });
    expect(flatEvents(r.events).filter((e) => e.e === "hit").length).toBe(2);
    expect(enc(r.state).enemies.map((e) => [e.uid, e.hp])).toEqual([[2, 200]]);
  });
  it("Bar Brawl's second pass skips the dead enemy and still hits the living one", () => {
    const r = act(g, start(g, { case: "b_dummy_post", deck: deck("bar_brawl") }), { t: "play", card: cardUid(1), target: null });
    expect(enc(r.state).enemies.map((e) => [e.uid, e.hp])).toEqual([[2, 188]]);
  });
  it("Blackjack's Paired hits land on the next enemy once the first puts its target down", () => {
    let s = setHand(start(g, { case: "b_dummy_post", deck: deck("blackjack") }), [1, 2, 3, 4, 5], [1]);
    s = play(g, s, 1, 1);
    expect(enc(s).enemies.map((e) => [e.uid, e.hp])).toEqual([[2, 190]]);
  });
  it("with the re-aim off, Blackjack's later Paired hits do nothing to a dead target", () => {
    let s = setHand(start(off, { case: "b_dummy_post", deck: deck("blackjack") }), [1, 2, 3, 4, 5], [1]);
    s = play(off, s, 1, 1);
    expect(enc(s).enemies.map((e) => [e.uid, e.hp])).toEqual([[2, 200]]);
  });
});

// The owner, 2026-12-18 (LN447): "Things that promise firing twice should, if the first fire would mine the ore out, fire
// after that as well". Regression (a player, 2026-12-25): Kick Him When He's Down asked after its first hit whether the
// man was hurt, a man it had felled was not, and its two other hits were lost.
it("no card at one man loses a hit because an earlier one felled him", () => {
  const short: string[] = [];
  let many = 0;
  for (const c of Object.values(g.content.cards))
    for (const upgraded of [false, true]) {
      if (c.type === "junk") continue;
      const blows = opsIn((upgraded ? c.upgraded : c.base).effect).filter((op) => op.op === "damage");
      if (blows.length === 0 || blows.some((op) => op.op === "damage" && op.target.sel !== "chosen")) continue;
      /** How often it hits, with so much of his health left the man it is for. */
      const hits = (hp: number): number => {
        let r = act(g, edit(start(g, { case: "b_dummy_post", deck: deck() }), (x) => {
          x.run.deck[cardUid(1)] = { ...x.run.deck[cardUid(1)]!, card: c.id, tier: upgraded ? 1 : 0 };
          Object.assign(enc(x).enemies[0]!, { hp, maxHp: 1000 });
          enc(x).player.energy = 9;
        }), { t: "play", card: cardUid(1), target: enemyUid(1) });
        let n = 0;
        for (;;) {
          n += flatEvents(r.events).filter((e) => e.e === "hit").length;
          if (r.state.screen.screen !== "encounter" || enc(r.state).pending === null) return n;
          r = act(g, r.state, legalActions(g, r.state)[0]!.action);
        }
      };
      const stands = hits(400), falls = hits(1);
      if (stands > 1) many++;
      if (falls < stands) short.push(`${c.name}${upgraded ? "+" : ""}: ${falls} of ${stands}`);
    }
  expect(short).toEqual([]);
  expect(many).toBeGreaterThan(5);
});

// A hit is an attack's, as the wiki has it under Attack, and in every fight that speaks of one. Regression (a player,
// 2026-12-25): a relic's damage was Soldier Dace's one hit of the turn, and the Tall Men never minded it.
it("damage of yours that is no attack is nobody's hit, in any fight, and lands whole", () => {
  const twice = [{ op: "damage", amount: 4, times: 2, target: { sel: "allEnemies" } }] as const;
  const game = gameWith({ cards: [skill("v_stings", [], [...twice]), attackCard("v_blow", [], [...twice]), skill("v_nothing", [], [])] });
  /** What a case makes of it: who is there, what each shows and has on him, what the room says and what the steps ask, now and a turn later. Nobody is near falling. */
  const seen = (s: GameState): string => {
    const v = observe(game, s).screen;
    if (v.view !== "encounter") return v.view;
    const room = (v.mech?.["case"] ?? {}) as { readonly says?: { readonly short?: string } };
    return JSON.stringify([v.enemies.map((e) => [e.enemy, e.intent?.action, e.intent?.hesitate, e.statuses, (e.traits ?? []).map((t) => t.id)]), room.says?.short, v.beats.map((b) => b.steps.map((x) => x.size))]);
  };
  const health = (s: GameState) => new Map(enc(s).enemies.map((e) => [e.uid, e.hp + e.block]));
  const minded: string[] = [], less: string[] = [];
  const blows = new Set<string>();
  for (const id of Object.keys(noir.content.cases))
    for (let s = start(game, { case: id, deck: ["v_stings", "v_blow", ...Array<string>(12).fill("v_nothing")], hp: 9000 }), turn = 1; turn <= 4 && s.screen.screen === "encounter" && enc(s).pending === null; turn++, s = end(game, s)) {
      const fresh = edit(setHand(s, [1, 2, 3, 4]), (x) => { for (const e of enc(x).enemies) if (e.hp > 1) e.hp = e.maxHp = 900; });
      // Nobody your hands can reach now.
      if (![1, 2, 3].every((card) => accepted(game, fresh, { t: "play", card: cardUid(card), target: null }))) continue;
      // The turn's first card is the same: a mirror plays it back.
      const stands = play(game, fresh, 4);
      const [stings, blow, nothing] = [1, 2, 3].map((card) => play(game, stands, card)) as [GameState, GameState, GameState];
      const asWell = (a: GameState, b: GameState) => seen(a) === seen(b) && seen(end(game, a)) === seen(end(game, b));
      if (!asWell(stings, nothing)) minded.push(`${id}, turn ${turn}`);
      if (!asWell(blow, nothing)) blows.add(id);
      for (const [uid, was] of health(stands)) for (const lost of [was - (health(stings).get(uid) ?? was)]) if (lost > 0 && lost < 8) less.push(`${id}, turn ${turn}: ${lost} of 8`);
    }

  expect([minded, less]).toEqual([[], []]);
  expect(blows.size).toBeGreaterThan(10);
});

describe("the last step filling mid-effect", () => {
  it("a Fill that closes the case stops the card: no Block from its second part (rule 39)", () => {
    const r = act(g, start(g, { case: "b_last", deck: deck("v_fill_then_block") }), { t: "play", card: cardUid(1), target: null });
    expect(r.state.run.lastEncounter?.result).toBe("victory");
    expect(flatEvents(r.events).some((e) => e.e === "block" && e["delta"] === 5)).toBe(false);
  });
});

describe("Drunk at the cap", () => {
  // 2026-12-04, the owner (BRIEF 5.3): "You refuse to drink any more once you've hit ten." The cap stops drinks and nothing else.
  it("at Drunk 10 no Drink can be played, yet every card can still be spent and the turn ends", () => {
    let s = edit(start(g, { case: "b_post", deck: deck("shot_of_rye", "bathtub_gin", "v_lips") }), (c) => { enc(c).player.drunk = 10; });
    const keys = legalActions(g, s).map((a) => a.key);
    expect(keys).not.toContain("play:1");
    expect(keys).not.toContain("play:2");
    expect(keys).toContain("endTurn:1,2");
    s = end(g, s, []);
    expect(enc(s).player.drunk).toBe(9);
  });
});

describe("a Rewrite on a filled step", () => {
  it("the letter in the Butler's fire leaves a locked cabinet that is open already alone (rule 45)", () => {
    const cabinet = (s: GameState) => progressSteps(enc(s).progress).find((x) => x.key === "the_locked_cabinet")!;
    /** Two turns on, the second of them his at the fire, with one more page to go. */
    const burned = (open: boolean) => {
      const s = edit(start(noir, { case: "ashworth_study", deck: Array<string>(10).fill("duck"), hp: 200 }), (c) => { enc(c).progress.meter!.filled = 1; cabinet(c).filled = open; });
      return end(noir, end(noir, s, []), []);
    };
    const [shut, open] = [burned(false), burned(true)];
    expect([shut, open].map((s) => s.run.flags.includes("letter_burned" as never))).toEqual([true, true]);
    const asked = (s: GameState) => cabinet(s).def.goals.flatMap((x) => (x.goal === "symbols" ? x.accepts : []));
    expect([asked(shut), asked(open)]).toEqual([["book"], ["key"]]);
  });
});

describe("a save and load in the middle of a scry", () => {
  it("a JSON round trip mid-scry finishes exactly like the original", () => {
    const deckS = ["snoop", "jab", "duck", "case_file", "gumshoe", "sweet_talk", "rough_up", "jab", "duck", "shot_of_rye"];
    const s0 = play(noir, start(noir, { case: "wine_cellar", deck: deckS, relics: ["pocket_loupe"] }), 1);
    const [c1, c2, c3, c4] = scryShows(s0);
    const keep = [c4!, c1!, c3!];
    void c2;
    const a = scryKeep(noir, s0, keep);
    const b = scryKeep(noir, JSON.parse(JSON.stringify(s0)) as GameState, keep);
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
    expect(enc(a).pending).toBeNull();
    expect(enc(a).piles.discard).toContain(1);
    expect(JSON.stringify(observe(noir, b))).toBe(JSON.stringify(observe(noir, a)));
  });
});
