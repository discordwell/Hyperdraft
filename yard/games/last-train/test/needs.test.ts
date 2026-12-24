// What a card works with that a deck can have none of (mechanics/train/needs.ts): the sign an offered card has for it, lit
// where the deck has the other side and dark where it has not and the card does little alone, and the first cards a run is
// offered, none of them dark (content/first-offer.ts). The words on a card are the independent witness: what they speak of, the sign says.

import { describe, expect, it } from "vitest";
import type { CardOffer, GameState, RunState } from "../../../packages/core/src/index.ts";
import { encounterKey, newRun, rngKeys, rollCardOffer, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARDS, CARD_KEYS, STARTER, card, fight } from "../content/keys.ts";
import type { Need } from "../mechanics/train/needs.ts";
import { holdsOf, lacksSome, signsOf } from "../mechanics/train/needs.ts";
import { BUCKS_CARDS } from "../mechanics/train/runstate.ts";
import { dataWords } from "../mechanics/train/words.ts";
import { firstFight, winFight } from "./helpers/chart-walk.ts";

type Deck = { readonly cards?: readonly CardKey[]; readonly fittings?: readonly string[]; readonly riders?: readonly string[] };
const has = (x: Deck) => holdsOf([...STARTER, ...(x.cards ?? [])].map((card) => ({ card, tier: 0 })), x.fittings ?? [], x.riders ?? []);
/** A card's signs in words: "heat: dark, nothing makes it", "cows: lit by Cowhand". */
const said = (card: CardKey, x: Deck): string[] =>
  signsOf({ card, tier: 0 }, has(x)).map((s) => (s.lit ? `${s.need}: lit by ${[...new Set([...s.makes, ...s.uses])].join(", ")}` : `${s.need}: dark, nothing ${s.lacks} it`));

describe("the sign of what a card works with", () => {
  // Ten cards over three decks: the starter's alone, one that makes Heat and brings cows, one that uses both.
  const NONE: Deck = {};
  const MAKERS: Deck = { cards: ["coal_shovel", "cowhand", "mail_car"] };
  const USERS: Deck = { cards: ["steam_hammer", "stampede", "whistle_stop"] };
  it.each<[CardKey, string[], string[], string[]]>([
    ["coal_shovel", ["heat: dark, nothing uses it"], ["heat: dark, nothing uses it"], ["heat: lit by Steam Hammer", "draws: lit by Whistle Stop"]],
    ["well_done", [], ["heat: lit by Coal Shovel"], ["heat: lit by Steam Hammer", "draws: lit by Whistle Stop"]],
    ["steam_hammer", ["heat: dark, nothing makes it"], ["heat: lit by Coal Shovel"], ["heat: dark, nothing makes it"]],
    ["pressure_cooker", ["heat: dark, nothing uses it"], ["heat: dark, nothing uses it"], ["heat: lit by Steam Hammer"]],
    // It doubles Heat: one card has to make it and another to use it.
    ["runaway_boiler", ["heat: dark, nothing makes it"], ["heat: dark, nothing uses it"], ["heat: dark, nothing makes it"]],
    ["stampede", ["cows: dark, nothing makes it"], ["cows: lit by Cowhand"], ["cows: dark, nothing makes it"]],
    // A cow is good on any carriage: what brings one has a sign beside a card that counts them, and never a dark one.
    ["cowhand", [], [], ["cows: lit by Stampede"]],
    // One half brings a cow, the other counts them: either side is a partner.
    ["stock_pen", [], ["cows: lit by Cowhand"], ["cows: lit by Stampede"]],
    ["whistle_stop", ["draws: dark, nothing makes it"], ["draws: lit by Coal Shovel, Mail Car"], ["draws: dark, nothing makes it"]],
    ["full_freight", [], [], []],
  ])("of %s", (card, none, makers, users) => {
    expect([said(card, NONE), said(card, MAKERS), said(card, USERS)]).toEqual([none, makers, users]);
  });

  it("counts what fittings and riders bring", () => {
    expect(said("stampede", { fittings: ["salt_lick"], riders: ["top_pen"] })).toEqual(["cows: lit by Salt Lick, The top pen"]);
    expect(said("coal_shovel", { fittings: ["superheater"] })).toEqual(["heat: lit by Superheater"]);
    expect(said("stampede", { fittings: ["old_flatcar"], riders: ["ezra"] })).toEqual(["cows: dark, nothing makes it"]);
  });

  it("names a card with its upgrade as the pages do", () => {
    const [plain, better] = [0, 1].map((tier) => signsOf({ card: "stampede", tier: 0 }, holdsOf([{ card: "cowhand", tier }], [], [])));
    expect([plain, better]).toEqual([[{ need: "cows", lit: true, makes: ["Cowhand"], uses: [] }], [{ need: "cows", lit: true, makes: ["Cowhand+"], uses: [] }]]);
  });

  it("names a card held twice once, and is lit beside both halves of a pair where it needs both", () => {
    expect(said("steam_hammer", { cards: ["coal_shovel", "coal_shovel", "hot_box"] })).toEqual(["heat: lit by Coal Shovel, Hot Box"]);
    expect(said("runaway_boiler", { cards: ["coal_shovel", "steam_hammer"] })).toEqual(["heat: lit by Coal Shovel, Steam Hammer"]);
    // It waits for Heat to be spent, and Slow Roast only counts it.
    expect(said("steam_curtain", { cards: ["coal_shovel", "slow_roast", "steam_hammer"] })).toEqual(["heat: lit by Coal Shovel, Slow Roast, Steam Hammer"]);
    expect(said("steam_curtain", { cards: ["coal_shovel", "slow_roast"] })).toEqual([]);
  });

  // Regression (a player's look, 2026-12-24): a Hot Box, 6 Block where a Brace gives 5, wore the same dark sign as a Pressure
  // Valve, which does nothing at all without Heat, and so did 36 of 59 dark ones on 99 pages.
  it("is dark only on a card that does no more alone than a Headbutt or a Brace", () => {
    const dark = (...cards: readonly CardKey[]): readonly CardKey[] => cards.filter((k) => signsOf({ card: k, tier: 0 }, has({})).some((s) => !s.lit));
    // Played, they give more than a starting card for their energy.
    expect(dark("hot_box", "branding_iron", "friction", "steam_curtain", "well_done", "handful_of_coal", "milk_run", "cattle_prod")).toEqual([]);
    // One half needs nobody: it brings a cow or a card, or makes the Heat it uses.
    expect(dark("stock_pen", "hay_wagon", "calving_season", "porter", "slow_roast")).toEqual([]);
    // 5 damage of a Steam Hammer, 4 of a Scalding Jet and the 2 Block of a coupled Pressure Cooker are what she has already.
    const idle: readonly CardKey[] = ["pressure_valve", "firebox_blast", "coal_shovel", "steam_hammer", "scalding_jet", "pressure_cooker", "round_up", "stampede", "whistle_stop"];
    expect(dark(...idle)).toEqual(idle);
  });

  // The words are written from the same acts by other code: a new act or count that says "Heat" and is on no side here fails by the card's name.
  it.each<[Need, RegExp]>([
    ["heat", /\bHeat\b/],
    ["cows", /\b(?:each|every) cow\b|with a cow aboard|cow climbs aboard another/i],
    ["draws", /\bextra card/],
    ["flags", /\bFlagged foe/],
  ])("is on every card whose words speak of it, in a deck that holds one of each: %s", (need, words) => {
    const all = holdsOf(CARD_KEYS.map((card) => ({ card, tier: 0 })), [], []);
    for (const tier of [0, 1]) {
      const speaks = CARD_KEYS.filter((k) => words.test(dataWords({ key: k, ...CARDS[k] }, tier).replaceAll("\n", " ")));
      expect(speaks.filter((k) => !signsOf({ card: k, tier }, all).some((s) => s.need === need && s.lit)), `tier ${tier}`).toEqual([]);
    }
  });
});

describe("the first cards a run is offered", () => {
  /** A run at the page its first fight pays, Buck's cards left by the switch. */
  const paid = (n: number): GameState => winFight(firstFight(newRun(game, { seed: seed(n), difficulty: "hard" }))).state;
  const holds = (run: RunState) => holdsOf(Object.values(run.deck), run.relics, []);
  const lacking = (run: RunState, offers: readonly CardOffer[]): string[] => offers.filter((o) => lacksSome(o, holds(run))).map((o) => o.card);
  const rolled = (run: RunState, n: number): readonly CardOffer[] => rollCardOffer(game, { ...structuredClone(run), seed: seed(n) }, rngKeys.offer(encounterKey(fight("a1_gate"), { act: 1, day: 1 })), "normal");

  it("are none of them idle for want of what the deck has none of, whatever Buck brought", () => {
    const { run } = paid(1);
    for (const brought of [null, ...BUCKS_CARDS.flat()]) {
      const deck = brought === null ? run.deck : { ...run.deck, [run.nextCardUid]: { ...Object.values(run.deck)[0]!, uid: run.nextCardUid, card: card(brought) } };
      for (let n = 1; n <= 300; n++) expect(lacking({ ...run, deck }, rolled({ ...run, deck } as RunState, n)), `${brought}, seed ${n}`).toEqual([]);
    }
  });

  it("are three cards all the same, and the next page's come as they fall", () => {
    const s = paid(3);
    const choice = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
    expect(choice?.choice === "card" ? choice.options : []).toHaveLength(3);
    const later = { ...s.run, closed: [...s.run.closed, fight("a1_gate")] };
    expect(Array.from({ length: 40 }, (_, n) => lacking(later, rolled(later, n + 1)).length).reduce((a, b) => a + b)).toBeGreaterThan(10);
  });
});
