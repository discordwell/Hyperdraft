// What each card the line fires grows with: the line's `scales` (synthesis 5.2, 11.6; X4-contract `scales`), read
// against the card's own words by the plan's `scalesSaid` (B5.24-scales-said; the gate's `mechanic.scales-said`). Unit
// line-words, T4 round 4. Read first on the words' bench (test/fixtures/words-bench.ts: a reader of every count the plan
// names, worded and stated by the line's own `dataWords` and `dataScales`), then on the pack's game. Each break runs the
// same reading on a planted copy and is shown caught.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, Mechanic } from "../../../packages/core/src/index.ts";
import { cardTextAt, topTier } from "../../../packages/core/src/index.ts";
import { moduleData } from "../../../packages/discover/src/scalers.ts";
import type { Ctx } from "../../../harness/checks/types.ts";
import saidCheck from "../../../harness/checks/mechanic/scales-said.check.ts";
import scalesCheck from "../../../harness/checks/mechanic/scales.check.ts";
import { plan } from "../bible/plan.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, STARTER, card } from "../content/keys.ts";
import { lineDataOf } from "../mechanics/line/cards.ts";
import { line } from "../mechanics/line/index.ts";
import { COUNTS, countSaid } from "../mechanics/line/effects.ts";
import { dataScales, lineScales, scaleOf } from "../mechanics/line/scales.ts";
import type { CountKey, ReaderCount } from "../mechanics/types.ts";
import { ARMS, KINDS, READER_COUNTS } from "../mechanics/types.ts";
import { benchCard, benchGame, benchLine, benchModule } from "./fixtures/words-bench.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "only-skating", plan, root: YARD, stamp, workers: 1, plant: null };

/** The pack's game, loaded when a test asks: it waits on units pool and pack. */
const pack = async (): Promise<Game> => (await import("../content/index.ts")).game;

const bench = benchGame();

/** `g` with its defining module's statement or words swapped (a planted copy). */
const planted = (g: Game, over: Partial<Pick<Mechanic, "scales" | "cardText">>): Game => ({ ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining: { ...g.rules.mechanics.defining, ...over } } } });

/** Whether a text says a plan's words: a phrase in any case, or a pattern (as the gate reads them). */
function says(text: string, w: string | RegExp): boolean {
  return typeof w === "string" ? text.toLowerCase().includes(w.toLowerCase()) : new RegExp(w.source, w.flags.replace(/g|y/g, "")).test(text);
}

/**
 * Read as the gate reads it: every card that carries a module's data (`moduleData`), its words at each tier against
 * what the line states for it, by the plan's words. One line a tier where the words say a count the statement leaves
 * out, or the statement names a count the words do not say. Empty when they agree.
 */
function disagreements(g: Game): string[] {
  const said = plan.scalesSaid ?? {};
  const scales = g.rules.mechanics.defining.scales!;
  const out: string[] = [];
  for (const c of Object.values(g.content.cards).filter(moduleData)) {
    const states = scales(g, c);
    const everHeard = new Set<string>();
    for (let tier = 0; tier <= topTier(g); tier++) {
      const text = cardTextAt({ game: g, combat: null }, c, tier);
      const heard = Object.keys(said).filter((count) => says(text, said[count]!));
      for (const x of heard) everHeard.add(x);
      for (const x of heard) if (!states.includes(x)) out.push(`${c.name} at tier ${tier}: says ${x}, states ${states.join(", ") || "nothing"}`);
    }
    // A fix may change what a card counts (Handrail), so a count stated is said at one tier at least.
    for (const x of states) if (!everHeard.has(x)) out.push(`${c.name}: states ${x}, says ${[...everHeard].join(", ") || "nothing"}`);
  }
  return out;
}

/** The pack's scalers and what each counts, at either tier; every other card, nothing. */
const GROWS: Readonly<Partial<Record<CardKey, readonly CountKey[]>>> = {
  carve: ["otherSpins"],
  dig_in: ["otherGrinds"],
  darkslide: ["otherGrinds"],
  hold_tight: ["handsWithGrip"],
  late_grab: ["handsWithGrip"],
  showboat: ["otherFlips"],
  long_way_round: ["ridden"],
  let_it_ride: ["ridden"],
  juggling_act: ["inHand"],
  duck: ["coming"],
  steeze: ["styles"],
  encore: ["styles"],
  fingerflip: ["spent"],
  cover_shot: ["spins"],
  too_cool: ["inHand"],
  bank_it: ["onBar"],
  where_am_i: ["spins"],
  on_a_roll: ["landings"],
  ledge_hog: ["grinds"],
  gazelle_flip: ["kinds", "onBar"],
  impossible: ["tricksInLine"],
  whiplash_claim: ["lost"],
  salad_grind: ["kinds"],
  bluntslide: ["before"],
  manual: ["kinds"],
  say_your_prayers: ["blessings"],
  push: ["kinds"],
  pop_out: ["block"],
  hold_my_drink: ["inHand"],
  full_send: ["spent"],
  dominoes: ["felled"],
  lean_on_it: ["grindBlock"],
  owe_it: ["blessings"],
  pay_them_back: ["debtsLetGo"],
  backspin: ["before"],
  handrail: ["grinds"],
  sparks: ["grinds"],
  dead_weight: ["block"],
  take_the_hit: ["lost"],
  let_go: ["spent"],
  grudge: ["hands"],
  flip_out: ["tricksThisTurn", "tricksInLine"],
  big_spin: ["landings"],
  body_armour: ["grip"],
  long_game: ["grip"],
  rot: ["grinds"],
  gravel_rash: ["gained"],
  powerslide: ["onBar"],
  show_off: ["inHand"],
  tough_crowd: ["foes"],
  come_at_me: ["coming"],
  put_money_on_it: ["spent"],
  money_talks: ["spent"],
  cannonball: ["foesHit"],
  call_it_a_night: ["spent"],
  blindside: ["spent"],
  barricade: ["foes"],
  primo: ["otherFlips"],
  getting_warmer: ["landings"],
  noise_complaint: ["tricksInLine"],
  curl_up: ["spent"],
  loose_board: ["tricksInLine"],
  photo_incentive: ["kinds", "onBar"],
  crowd_surf: ["foes"],
  look_no_hands: ["spent"],
  tre_flip: ["flips"],
  hurricane: ["grinds"],
  axle_stall: ["ridden"],
  caveman: ["spent"],
  timber: ["spent"],
  jersey_barrier: ["block"],
  method: ["spent"],
  break_a_leg: ["hands"],
  roast_beef: ["hands", "onBar"],
  bomb_the_hill: ["ridden"],
};

/** Every count a card may name. */
const ALL = Object.keys(COUNTS) as CountKey[];

describe("the words a count is said with", () => {
  it("each count's words are the plan's scalesSaid for it, in both arms, and the plan gives words for every count and no other", () => {
    expect(Object.keys(plan.scalesSaid ?? {}).sort()).toEqual(ALL.map(scaleOf).sort());
    for (const arm of ARMS) for (const c of ALL) expect([arm, c, says(countSaid(c, arm), plan.scalesSaid![scaleOf(c)]!)]).toEqual([arm, c, true]);
    // 11.6: the session arm counts blessings awake, the codex arm blessings held.
    expect([countSaid("blessings", "session"), countSaid("blessings", "codex")]).toEqual(["for each blessing awake", COUNTS.blessings.said]);
  });

  it("no count's words say another count, so a card that says one is heard saying that one alone", () => {
    for (const arm of ARMS)
      for (const c of ALL) {
        const heard = ALL.filter((o) => says(countSaid(c, arm), plan.scalesSaid![scaleOf(o)]!));
        expect([arm, c, heard]).toEqual([arm, c, [c]]);
      }
  });
});

describe("scales: what each card the line fires grows with", () => {
  it("a reader states its count, the same at every tier; a card with no reader states nothing", () => {
    expect(line.scales).toBe(lineScales);
    expect(dataScales(benchLine(benchCard(bench, "spin_reader")))).toEqual([scaleOf("otherSpins")]);
    expect(dataScales(benchLine(benchCard(bench, "block_reader")))).toEqual([scaleOf("grindBlock")]);
    expect(dataScales(benchLine(benchCard(bench, "spin_three")))).toEqual([]);
    expect(dataScales(null)).toEqual([]);
  });

  it("read as the gate reads it on the bench: every statement agrees with its card's words at both tiers, and mechanic.scales and mechanic.scales-said pass", async () => {
    expect(disagreements(bench)).toEqual([]);
    const carried = Object.values(bench.content.cards).filter(moduleData);
    for (const check of [scalesCheck, saidCheck]) {
      const v = await check.run(bench, ctx);
      expect([check.id, v.state, v.examined], v.evidence).toEqual([check.id, "pass", carried.length]);
    }
    // Every count a reader may name is read by a bench card, in both arms.
    const stated = new Set(Object.values(bench.content.cards).flatMap((c) => bench.rules.mechanics.defining.scales!(bench, c)));
    expect([...stated].sort()).toEqual(READER_COUNTS.map(scaleOf).sort());
    expect(disagreements(benchGame({ bargain: "codex" }))).toEqual([]);
  });

  it("the pack: each scaler states what it counts, every other card nothing, and the plan counts the scalers", async () => {
    const g = await pack();
    const cardOf = (k: CardKey): CardDef => g.content.cards[card(k)]!;
    for (const k of CARD_KEYS) expect([k, lineScales(g, cardOf(k))]).toEqual([k, (GROWS[k] ?? []).map(scaleOf)]);
    expect(CARD_KEYS.filter((k) => lineScales(g, cardOf(k)).length > 0)).toHaveLength(plan.counts["scalers"]!);
  });

  it("the pack: read as the gate reads it, every statement agrees with its card's words, and mechanic.scales and mechanic.scales-said pass", async () => {
    const g = await pack();
    expect(disagreements(g)).toEqual([]);
    const carried = Object.values(g.content.cards).filter(moduleData);
    for (const check of [scalesCheck, saidCheck]) {
      const v = await check.run(g, ctx);
      expect([check.id, v.state, v.examined], v.evidence).toEqual([check.id, "pass", carried.length]);
    }
  });

  it("promise 18: the scales half: the starter's tricks (LN661) feed a symbol count by one of each kind at most, so a reader pays for what a deck goes out of its way to take (LN297)", () => {
    const symbolCounts: readonly ReaderCount[] = ["otherSpins", "otherGrinds", "otherFlips", "handsWithGrip", "kinds"];
    for (const kind of KINDS) expect([kind, STARTER.filter((k) => (lineDataOf(k)?.symbols[0][kind] ?? 0) > 0).length]).toEqual([kind, 1]);
    // Each symbol count's words say a symbol of another card, never the reader's own ("other"), but the kinds' count,
    // whose reading leaves the card's own print out (types.ts `ReaderCount`).
    for (const c of symbolCounts) expect([c, /\bother\b/.test(COUNTS[c].said) || c === "kinds"]).toEqual([c, true]);
  });
});

describe("breaks, each caught by the gate's own reading", () => {
  it("break: a reader's statement dropped (the spin reader states nothing), caught by mechanic.scales-said", async () => {
    const id = benchCard(bench, "spin_reader").id;
    const g = planted(bench, { scales: (gg, c) => (c.id === id ? [] : benchModule.scales!(gg, c)) });
    expect(disagreements(g)).toEqual(["spin_reader at tier 0: says other spins on the bar, states nothing", "spin_reader at tier 1: says other spins on the bar, states nothing"]);
    const v = await saidCheck.run(g, ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => [f.code, f.path])).toEqual([["mechanic.scales-missed", `cards.${id}`]]);
  });

  it("break: a statement of another count (the flip reader states grinds), caught by mechanic.scales-said", async () => {
    const id = benchCard(bench, "flip_reader").id;
    const g = planted(bench, { scales: (gg, c) => (c.id === id ? [scaleOf("otherGrinds")] : benchModule.scales!(gg, c)) });
    const v = await saidCheck.run(g, ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code).sort()).toEqual(["mechanic.scales-missed", "mechanic.scales-stray"]);
  });

  it("break: a card whose words say a count it does not read (a flip says 'for each kind on the bar'), caught by mechanic.scales-said", async () => {
    const id = benchCard(bench, "flip_one").id;
    const g = planted(bench, { cardText: (gg, c, tier, held) => { const own = benchModule.cardText!(gg, c, tier, held); return c.id === id && own !== null ? `${own} Plus 1 for each kind on the bar.` : own; } });
    const v = await saidCheck.run(g, ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => [f.code, f.path])).toEqual([["mechanic.scales-missed", `cards.${id}`]]);
  });
});
