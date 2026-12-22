// What each train card grows with: the train's `scales`, read against the card's own words by the plan's `scalesSaid`
// (the gate's `mechanic.scales-said`). The cards are the game's 39 kinds and the Cinder as `cards.ts` makes them, on the scaffold's chassis, with the real `train`
// (its `cardText` and `scales`) and the `ash`. Each break runs the same example on a planted copy and is shown caught.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardDef, Game, Mechanic } from "../../../packages/core/src/index.ts";
import { cardTextAt, indexById, setPath, topTier } from "../../../packages/core/src/index.ts";
import { moduleData } from "../../../packages/discover/src/scalers.ts";
import type { Ctx } from "../../../harness/checks/types.ts";
import saidCheck from "../../../harness/checks/mechanic/scales-said.check.ts";
import scalesCheck from "../../../harness/checks/mechanic/scales.check.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { plan } from "../bible/plan.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, CINDER, card } from "../content/keys.ts";
import { RELICS } from "../content/relics.ts";
import { ash } from "../mechanics/ash/index.ts";
import { ASH_TUNING } from "../mechanics/ash/tuning.ts";
import { train } from "../mechanics/train/index.ts";
import { CARD_DEFS, KINDS } from "../mechanics/train/cards.ts";
import { dataScales, trainScales } from "../mechanics/train/scales.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { cardWords } from "../mechanics/train/words.ts";
import type { CardData, ScaleCount } from "../mechanics/types.ts";
import { SCALE_COUNTS, TRAIN } from "../mechanics/types.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "last-train", plan, root: YARD, stamp, workers: 1, plant: null };
const COUNTS: readonly ScaleCount[] = Object.values(SCALE_COUNTS);

/** A module that words and states the train's cards as `o` says, the train's own words and statement otherwise. */
function trainWith(o: { readonly cardText?: NonNullable<Mechanic["cardText"]>; readonly scales?: NonNullable<Mechanic["scales"]> | null }): Mechanic {
  return {
    id: TRAIN, role: "defining", secondWay: false, writes: [TRAIN], tuning: {}, rules: [], check: () => [], hooks: {},
    cardText: o.cardText ?? ((g, c, tier) => cardWords(g, c, tier)),
    ...(o.scales === null ? {} : { scales: o.scales ?? ((g, c) => trainScales(g, c)) }),
  };
}

/** The kinds and the Cinder on the scaffold's chassis, with the game's fittings and the modules' tunings where the pack states them. */
function wordsGame(defining: Mechanic = train as unknown as Mechanic): Game {
  const cards = Object.fromEntries(CARD_DEFS.map((c) => [c.id, c]));
  const tuning = { ...scaffold.content.tuning, mech: { train: TRAIN_TUNING, ash: ASH_TUNING } };
  return { ...scaffold, content: { ...scaffold.content, cards, relics: indexById(RELICS), tuning }, rules: { ...scaffold.rules, mechanics: { defining, risk: ash as unknown as Mechanic } } } as Game;
}

/** What grows, and with what, in `SCALE_COUNTS`' order; every other kind grows with nothing. */
const C = SCALE_COUNTS;
const GROWS: Readonly<Partial<Record<CardKey, readonly ScaleCount[]>>> = {
  steam_hammer: [C.heat],
  runaway_boiler: [C.heat],
  firebox_blast: [C.heat],
  well_done: [C.heat],
  bellows: [C.heatAhead, C.heatMade],
  hot_box: [C.heatMade],
  flywheel: [C.repeats],
  whistle_stop: [C.drawnPast],
  armour_plate: [C.named],
  ash_hopper: [C.cinders],
  spark_shower: [C.cinders],
  ash_blanket: [C.cinders],
  ram: [C.block],
  cow_tipping: [C.block],
  kitchen_car: [C.cardsPlayed],
  trip_hammer: [C.cardsPlayed],
  salvage_crew: [C.hits],
  dining_car: [C.drawn],
  rivet_gun: [C.laid],
  cowcatcher: [C.cows],
  cowhand: [C.cows],
};

/** A kind's data as `cards.ts` gives it. */
const dataOfKind = (k: CardKey): CardData => ({ key: k, paint: KINDS[k].paint, played: KINDS[k].played, coupled: KINDS[k].coupled });

/** A card's words at every tier of the game, as every screen reads them. */
const wordsAt = (g: Game, c: CardDef): string[] => Array.from({ length: topTier(g) + 1 }, (_, tier) => cardTextAt({ game: g, combat: null }, c, tier));

/** Whether a text says a plan's words: a phrase in any case, or a pattern (as the gate reads them). */
function says(text: string, w: string | RegExp): boolean {
  return typeof w === "string" ? text.toLowerCase().includes(w.toLowerCase()) : new RegExp(w.source, w.flags.replace(/g|y/g, "")).test(text);
}

/** The counts a text says it grows with, by the plan's words for each, in `SCALE_COUNTS`' order. */
function saidIn(text: string): ScaleCount[] {
  const said = plan.scalesSaid ?? {};
  return COUNTS.filter((c) => said[c] !== undefined && says(text, said[c]));
}

/**
 * Read as the gate reads it: every card that carries a module's data (`moduleData`), its words at each tier against
 * what the game's defining module states for it. One line a tier where the words say a count the statement leaves out,
 * or the statement names a count the words do not say. Empty when they agree.
 */
function disagreements(g: Game): string[] {
  const scales = g.rules.mechanics.defining.scales!;
  const out: string[] = [];
  for (const c of Object.values(g.content.cards).filter(moduleData)) {
    const states = scales(g, c);
    wordsAt(g, c).forEach((text, tier) => {
      const heard: readonly string[] = saidIn(text);
      for (const n of heard) if (!states.includes(n)) out.push(`${c.name} at tier ${tier}: says ${n}, states ${states.join(", ") || "nothing"}`);
      for (const n of states) if (!heard.includes(n)) out.push(`${c.name} at tier ${tier}: states ${n}, says ${heard.join(", ") || "nothing"}`);
    });
  }
  return out;
}

/** Every arm of `bible/forks.json` that sets a path, as the game it makes (core `setPath`, as the arm's `sets` read). */
function forkGames(base: Game): { readonly arm: string; readonly game: Game }[] {
  const forks = JSON.parse(readFileSync(new URL("../bible/forks.json", import.meta.url), "utf8")) as { readonly forks: readonly { readonly id: string; readonly arms: readonly { readonly sets?: Readonly<Record<string, unknown>> }[] }[] };
  const out: { arm: string; game: Game }[] = [];
  for (const f of forks.forks)
    f.arms.forEach((a, i) => {
      const sets = Object.entries(a.sets ?? {});
      if (sets.length === 0) return;
      const content = sets.reduce<unknown>((c, [path, value]) => setPath(c, path.split("."), value), base.content);
      out.push({ arm: `${f.id} arm ${i}`, game: { ...base, content: content as Game["content"] } });
    });
  return out;
}

describe("scales: what each train card grows with (12.6)", () => {
  it("the 39 kinds' data: each scaler states its counts, every other kind nothing, and the plan counts them", () => {
    expect(CARD_KEYS).toHaveLength(39);
    for (const k of CARD_KEYS) expect([k, dataScales(dataOfKind(k))]).toEqual([k, GROWS[k] ?? []]);
    expect(CARD_KEYS.filter((k) => dataScales(dataOfKind(k)).length > 0)).toHaveLength(plan.counts["scalers"]!);
  });

  it("the train states it through the card's own data: trainScales on each card agrees with its kind's data", () => {
    const g = wordsGame();
    for (const k of CARD_KEYS) expect([k, trainScales(g, g.content.cards[card(k)]!)]).toEqual([k, GROWS[k] ?? []]);
    expect(train.scales?.(g, g.content.cards[card("flywheel")]!)).toEqual([SCALE_COUNTS.repeats]);
  });

  it("every count it names has the plan's words, and no count is \"turns\"", () => {
    for (const c of COUNTS) expect([c, plan.scalesSaid?.[c] !== undefined]).toEqual([c, true]);
    expect(COUNTS).not.toContain("turns");
  });

  it("a fixed spend grows with nothing: Scalding Jet, Pressure Valve, Clinker's Rake and Steam Hammer's Coupled face", () => {
    for (const k of ["scalding_jet", "pressure_valve", "clinkers_rake"] as const) expect([k, dataScales(dataOfKind(k))]).toEqual([k, []]);
    const coupledHammer: CardData = { ...dataOfKind("steam_hammer"), played: dataOfKind("steam_hammer").coupled };
    expect(dataScales(coupledHammer)).toEqual([]);
  });

  it("every scaler's words say its count at both tiers, and no other kind's words say any count", () => {
    const g = wordsGame();
    for (const k of CARD_KEYS) {
      const words = wordsAt(g, g.content.cards[card(k)]!);
      expect(words).toHaveLength(2);
      words.forEach((text, tier) => expect([k, tier, text, saidIn(text)]).toEqual([k, tier, text, GROWS[k] ?? []]));
    }
  });

  it("read as the gate reads it, trainScales agrees with every card's words at every tier", () => {
    expect(disagreements(wordsGame())).toEqual([]);
  });

  it("on every arm of the forks, words and statement still agree: Ash Hopper burning one Cinder, Dining Car's third card past the hand", () => {
    const pack = wordsGame();
    const arms = forkGames(pack);
    expect(arms.length).toBeGreaterThan(0);
    for (const { arm, game } of arms) expect([arm, disagreements(game)]).toEqual([arm, []]);
    // Fork hopper closed on every Cinder (T5 r1): the pack's car burns every one, and the arm one sets one back.
    expect(cardTextAt({ game: pack, combat: null }, pack.content.cards[card("ash_hopper")]!, 0)).toBe("Play: Burn every Cinder in your hand. Deal 16 damage for each; without one, deal 6. Couple: Burn every Cinder in your hand. Deal 13 damage for each.");
    const hopper = arms.find((a) => a.arm.startsWith("hopper"))!.game;
    expect(cardTextAt({ game: hopper, combat: null }, hopper.content.cards[card("ash_hopper")]!, 0)).toBe("Play: Burn every Cinder in your hand. Deal 16 damage for each; without one, deal 6. Couple: Burn a Cinder in your hand to deal 13 damage.");
    const dining = arms.find((a) => a.arm.startsWith("dining-car"))!.game;
    expect(cardTextAt({ game: dining, combat: null }, dining.content.cards[card("dining_car")]!, 0)).toContain("Couple: Whenever you draw your third card this turn past your hand, gain 1 energy.");
    expect(trainScales(dining, dining.content.cards[card("dining_car")]!)).toEqual([SCALE_COUNTS.drawn]);
  });

  it("the Cinder, junk and a card with no train data state nothing, and no card makes it throw", () => {
    const g = wordsGame();
    for (const c of Object.values(g.content.cards)) expect(() => trainScales(g, c)).not.toThrow();
    expect(trainScales(g, g.content.cards[CINDER]!)).toEqual([]);
    for (const c of Object.values(scaffold.content.cards)) expect([c.name, trainScales(g, c)]).toEqual([c.name, []]);
  });

  it("the gate's checks, mechanic.scales and mechanic.scales-said, pass on the 39 kinds", async () => {
    const g = wordsGame();
    const stated = await scalesCheck.run(g, ctx);
    expect([stated.state, stated.faults ?? []]).toEqual(["pass", []]);
    const v = await saidCheck.run(g, ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
    expect(v.examined).toBe(39);
  });
});

describe("breaks of the train's statement and words", () => {
  it("break: a scaler's statement dropped (Flywheel states nothing), caught by the agreement example and by mechanic.scales-said", async () => {
    const dropped = wordsGame(trainWith({ scales: (g, c) => (c.id === card("flywheel") ? [] : trainScales(g, c)) }));
    expect(disagreements(dropped)).toEqual(["Flywheel at tier 0: says repeats, states nothing", "Flywheel at tier 1: says repeats, states nothing"]);
    const v = await saidCheck.run(dropped, ctx);
    expect([v.state, v.faults?.map((f) => `${f.code} ${f.path}`)]).toEqual(["fail", [`mechanic.scales-missed cards.${card("flywheel")}`]]);
  });

  it("break: a flat card worded as a scaler (Coal Shovel's Heat \"for each repeat this pass\"), caught by the agreement example and by mechanic.scales-said", async () => {
    const worded = wordsGame(
      trainWith({ cardText: (g, c, tier) => (c.id === card("coal_shovel") ? (cardWords(g, c, tier) ?? "").replace(/Generate (\d+) Heat\./, "Generate $1 Heat for each repeat this pass.") : cardWords(g, c, tier)) }),
    );
    expect(disagreements(worded)).toEqual(["Coal Shovel at tier 0: says repeats, states nothing", "Coal Shovel at tier 1: says repeats, states nothing"]);
    const v = await saidCheck.run(worded, ctx);
    expect(v.faults?.map((f) => `${f.code} ${f.path}`)).toEqual([`mechanic.scales-missed cards.${card("coal_shovel")}`]);
  });

  it("break: a scaler's words lose their count (Bellows without \"if the carriage ahead made Heat this pass\"), caught by the agreement example and by mechanic.scales-said", async () => {
    const flat = wordsGame(trainWith({ cardText: (g, c, tier) => (c.id === card("bellows") ? (cardWords(g, c, tier) ?? "").replace(/, and \d+ more if the carriage ahead made Heat this pass/, "") : cardWords(g, c, tier)) }));
    expect(disagreements(flat)).toEqual(["Bellows at tier 0: states Heat the preceding carriage made this pass, says Heat your train made this pass", "Bellows at tier 1: states Heat the preceding carriage made this pass, says Heat your train made this pass"]);
    const v = await saidCheck.run(flat, ctx);
    expect(v.faults?.map((f) => `${f.code} ${f.path}`)).toEqual([`mechanic.scales-stray cards.${card("bellows")}`]);
  });

  it("break: the statement gone from both modules, caught by mechanic.scales", async () => {
    const g = wordsGame(trainWith({ scales: null }));
    const v = await scalesCheck.run(g, ctx);
    expect([v.state, v.faults?.map((f) => f.code)]).toEqual(["fail", ["mechanic.scales-unstated"]]);
  });
});
