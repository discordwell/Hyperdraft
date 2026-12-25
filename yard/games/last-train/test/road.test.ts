// The stops between the fights (mechanics/road/, content/events/, content/riders.ts), each as a player meets it: the train at the
// stop, a choice taken by its key through `step`, and what changed held to what the choice said before it was pressed. The
// chart they stand on and whole runs over it are test/road-runs.test.ts's.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { cardDef, createCard, deckCards, mapView, observe, relicId, relicPool, relicText, starterTier } from "../../../packages/core/src/index.ts";
import { EVENTS, EVENT_KEYS } from "../content/events/index.ts";
import { OFFER_KEYS } from "../content/events/offers.ts";
import type { OfferKey } from "../content/events/offers.ts";
import { CINDER, FIGHTS, fight } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { RIDERS, RIDER_KEYS } from "../content/riders.ts";
import type { Way } from "../mechanics/road/index.ts";
import { turnHard } from "../mechanics/road/chart.ts";
import { fightTrain, runTrain, take } from "./helpers/chart-walk.ts";
import type { Has, Run } from "./helpers/road-stops.ts";
import { DIFFICULTIES, asks, changed, choose, firstRun, has, standing, wayOf } from "./helpers/road-stops.ts";
/** The money, fittings and cards a stop may ask for. */
const RICH: Run = { money: 40, cards: ["steam_hammer", "cowhand", "coal_shovel", "dead_mans_switch"], fittings: ["cab_lantern"] };
const uidOf = (s: GameState, name: string): CardUid => deckCards(s.run).find((c) => game.content.cards[c.card]!.name === name)!.uid;
const owes = (s: GameState): readonly string[] => mapView(game, s.run)?.owes ?? [];
const legalKeys = (s: GameState): string[] => observe(game, s).legal.map((l) => l.key);
const bills = (s: GameState): string[] => (runTrain(s).road?.bills ?? []).map((uid) => game.content.cards[s.run.deck[uid as CardUid]!.card]!.name);

// ---- a choice does what it says --------------------------------------------------------------------------------------

type Page = { readonly fittings?: number; readonly cards?: number; readonly upgraded?: boolean; readonly work?: "remove" | "upgrade"; readonly left?: number; readonly fight?: string };
type Said = { readonly has: Partial<Has>; readonly page?: Page };

/** Each sentence a choice may say, and what a player would then expect. A sentence none of these reads is a debt, which the chart must say too. */
const SENTENCES: readonly (readonly [RegExp, (m: RegExpMatchArray, before: GameState) => Said])[] = [
  [/^(\d+) health$/, (m) => ({ has: { health: -Number(m[1]) } })],
  // Less of the most is felt at once only by one at full health, and nobody here is.
  [/^(\d+) health for good$/, (m) => ({ has: { most: -Number(m[1]) } })],
  [/^(\d+) money$/, (m) => ({ has: { money: -Number(m[1]) } })],
  [/^all your money, (\d+)$/, (m) => ({ has: { money: -Number(m[1]) } })],
  [/^(?:a bill|\d+ bills) of sale on /, () => ({ has: {} })],
  [/^Get (\d+) money$/, (m) => ({ has: { money: Number(m[1]) } })],
  [/^Heal (\d+)$/, (m) => ({ has: { health: Number(m[1]) } })],
  [/^Heal to full$/, (_m, s) => ({ has: { health: s.run.maxHp - s.run.hp } })],
  [/^(\d+) more health for good$/, (m) => ({ has: { most: Number(m[1]), health: Number(m[1]) } })],
  [/^One more carriage$/, () => ({ has: { carriages: 1 } })],
  [/^(\d+) more carriages$/, (m) => ({ has: { carriages: Number(m[1]) } })],
  [/^An Ear Tag joins your deck for good: a card that can't be played$/, () => ({ has: { cards: 1 } })],
  [/^Choose 1 of (\d+) (?:commons|rare cards), upgraded$/, (m) => ({ has: {}, page: { cards: Number(m[1]), upgraded: true } })],
  [/^Choose 1 of (\d+) [a-z ]+ fittings$/, (m) => ({ has: {}, page: { fittings: Number(m[1]) } })],
  [/^Choose any rare fitting$/, (_m, s) => ({ has: {}, page: { fittings: relicPool(game, s.run, ["rare"]).length } })],
  [/^Upgrade (a card|(\d+) cards)$/, (m) => ({ has: {}, page: { work: "upgrade", left: Number(m[2] ?? 1) } })],
  [/^Take (?:a card|up to (\d+) cards) out of your deck$/, (m) => ({ has: {}, page: { work: "remove", left: Number(m[1] ?? 1) } })],
  [/^Fight the (.+) here and now$/, (m) => ({ has: {}, page: { fight: m[1]! } })],
];

/** The sentences of a choice, what it asks first. */
const sentencesOf = (w: Way): string[] => [...(w.asks === "" ? [] : [w.asks]), ...(w.gives === "" ? [] : w.gives.replace(/\.$/, "").split(/\. (?=[A-Z0-9])/))];

/** What stands on the screen after a choice, read as the sentence would have it. */
function pageOf(s: GameState): Page | undefined {
  const { screen } = s;
  if (screen.screen === "study") return { work: screen.does === "remove" ? "remove" : "upgrade", left: screen.left };
  if (screen.screen === "encounter") return { fight: game.content.cases[screen.enc.caseId]!.name.replace(/^The /, "") };
  if (screen.screen !== "reward") return undefined;
  const choice = screen.queue[0]!;
  if (choice.choice === "card") return { cards: choice.options.length, ...(choice.options.every((c) => c.tier === starterTier(game) + 1) ? { upgraded: true } : {}) };
  return choice.choice === "prizeRelic" ? { fittings: choice.options.length } : undefined;
}

/** Takes a choice and holds what came of it to what it said. */
function keepsItsWord(before: GameState, choice: string): GameState {
  const way = wayOf(before, choice);
  expect([way.payload, way.can]).toEqual([way.payload, true]);
  const { state: after } = choose(before, choice);
  const want: Partial<Record<keyof Has, number>> = {};
  let page: Page | undefined;
  /** What the fitting named says of itself, which may be more than one sentence. */
  let fitting = "";
  for (const said of sentencesOf(way)) {
    const read = SENTENCES.find(([re]) => re.test(said));
    // A fitting there for the taking is named, and hers.
    const relic = Object.values(game.content.relics).find((r) => said.startsWith(`${r.name}: `));
    if (relic !== undefined) {
      expect(after.run.relics).toContain(relic.id);
      want.fittings = 1;
      fitting = relicText({ game, combat: null }, relic);
      continue;
    }
    if (fitting.includes(said)) continue;
    if (read === undefined) {
      told(said, before, after);
      continue;
    }
    const { has: more, page: opens } = read[1](said.match(read[0])!, before);
    for (const [k, n] of Object.entries(more) as [keyof Has, number][]) want[k] = (want[k] ?? 0) + n;
    if (opens !== undefined) page = opens;
  }
  expect([choice, changed(before, after)]).toEqual([choice, Object.fromEntries(Object.entries(want).filter(([, n]) => n !== 0))]);
  // A page of its own opens where it said so, and else the stop is done with.
  if (page === undefined) expect(after.screen.screen === "board" || after.screen.screen === "encounter").toBe(true);
  else expect([choice, pageOf(after)]).toEqual([choice, expect.objectContaining(page)]);
  return after;
}

/** A sentence that is a debt, a rider's help, or what a fight is for. */
function told(said: string, before: GameState, after: GameState): void {
  const rider = RIDER_KEYS.find((k) => !(runTrain(before).riders ?? []).includes(k) && (runTrain(after).riders ?? []).includes(k));
  if (rider !== undefined) return void expect(said.length).toBeGreaterThan(0);
  // A bill, his own words; a fight won is its own test; the tab, the asked-for fight and a jumped row are too.
  if (/^He takes .+ as Act 3 starts$/.test(said)) return void expect(owes(after).some((o) => o.startsWith("The Devil has a bill of sale"))).toBe(true);
  if (/^(Win, and |It pays you both|If you still owe|Skip a row)/.test(said) || /is put on the line ahead on every track$/.test(said)) return;
  if (/^You owe \d+ money/.test(said)) return void expect(owes(after)).toContain(`${said.replace("You owe", "You owe the Company Store")}.`);
  expect(owes(after)).toContain(`${said}.`);
}

describe.each(DIFFICULTIES)("every choice does what it says before it is pressed, on %s", (difficulty) => {
  const cases = EVENT_KEYS.flatMap((key) => EVENTS[key].choices.map((c) => [key, c] as const));

  it.each(cases.map(([key, c]) => [`${key}: ${c.name}`, key, c] as const))("%s", (_name, key, c) => {
    const met = c.was?.startsWith("left/") === false ? [c.was] : [];
    const left = c.was?.startsWith("left/") === true ? [c.was.slice(5)] : [];
    const s = standing("unknown", { ...RICH, difficulty, act: EVENTS[key].act, stands: key, train: { road: { met, left } } });
    expect(asks(s)).toMatchObject({ kind: "unknown", key });
    // One that asks which card changes nothing until it is told (its own tests, below).
    if (c.steps.some((x) => x.do === "ask")) {
      const asked = choose(s, c.key).state;
      expect([changed(s, asked), asks(asked).asking]).toEqual([{}, true]);
      // It may be gone back on.
      expect(asks(choose(asked, "back").state)).toEqual(asks(s));
      return;
    }
    keepsItsWord(s, c.key);
  });

  it("a Wreck's loose fitting costs nothing, and going under for a better one costs health", () => {
    for (const act of [1, 2, 3] as const) {
      const s = standing("find", { act, difficulty });
      const loose = keepsItsWord(s, "loose");
      expect(has(take(loose, legalKeys(loose)[0]!).state).fittings).toBe(has(s).fittings + 1);
      const under = keepsItsWord(s, "under");
      expect(changed(s, take(under, legalKeys(under)[0]!).state)).toEqual({ health: -8, fittings: 1 });
      const relic = (under.screen as { readonly queue: readonly { readonly options: readonly string[] }[] }).queue[0]!.options;
      for (const id of relic) expect(["uncommon", "rare"]).toContain(game.content.relics[id as never]!.rarity);
    }
  });

  it.each(RIDER_KEYS.map((k) => [RIDERS[k].name, k] as const))("a Pick-up: %s brings a carriage and her help", (_name, key) => {
    const s = firstRun((n) => {
      const x = standing("pickup", { act: RIDERS[key].act, difficulty, seed: n });
      return asks(x).ways.some((w) => w.payload === `road:${key}`) ? x : null;
    });
    const after = keepsItsWord(s, key);
    expect(runTrain(after).riders).toEqual([key]);
  });

  it.each(OFFER_KEYS.filter((k) => k !== "siding").map((k) => [k] as const))("the Devil's offer: %s", (key) => {
    const s = dealWith(key, { difficulty });
    const said = wayOf(s, key).asks;
    const after = keepsItsWord(s, key);
    // The bill is on the card it named, before she answered.
    for (const name of bills(after)) expect(said).toContain(name);
    expect(bills(after)).toHaveLength(1);
  });

  it("\"Keep rolling\" changes nothing, at any stop, and \"No.\" is what the Devil hears", () => {
    const stops = [
      ...EVENT_KEYS.map((k) => standing("unknown", { ...RICH, difficulty, act: EVENTS[k].act, stands: k })),
      ...([1, 2, 3] as const).flatMap((act) => [standing("find", { act, difficulty }), standing("pickup", { act, difficulty })]),
    ];
    for (const s of stops) {
      expect(asks(s).ways.at(-1)).toMatchObject({ name: "Keep rolling", asks: "", gives: "" });
      const on = choose(s, "on").state;
      expect(changed(s, on)).toEqual({});
      expect(owes(on)).toEqual(owes(s));
    }
    const his = dealWith("fire", { difficulty });
    expect(asks(his).ways.at(-1)!.name).toBe("\"No.\"");
    const no = choose(his, "on").state;
    expect([changed(his, no), bills(no)]).toEqual([{}, []]);
  });
});

/** A run at a stop of the Devil's where he makes this offer. */
function dealWith(key: OfferKey, x: Run = {}): GameState {
  return firstRun((n) => {
    const s = standing("unknown", { ...RICH, act: 1, ...x, stands: "deal", seed: n });
    return asks(s).ways.some((w) => w.payload === `road:${key}`) ? s : null;
  });
}

describe("what cannot be paid cannot be taken, and says what it would cost", () => {

  it("nothing else is on the board until the stop is answered: no way on, no Berth", () => {
    const s = standing("find", { act: 1, fittings: ["first_class_berth"] });
    expect(legalKeys(s)).toEqual(["mech:train:road:loose", "mech:train:road:under", "mech:train:road:on"]);
    const on = choose(s, "on").state;
    expect(on.run.day).toBe(s.run.day + 1);
    expect(legalKeys(on).some((k) => k.startsWith("mech:train:berth:"))).toBe(true);
  });
});

// ---- in the fights ---------------------------------------------------------------------------------------------------

/** What a fight has as it opens, as a player counts it. */
function opens(s: GameState): Record<string, number> {
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const { enc } = s.screen;
  const tr = fightTrain(s);
  const cinders = enc.piles.hand.filter((h) => s.run.deck[h.uid]?.card === CINDER).length;
  return { energy: enc.player.energy, block: enc.player.block, heat: tr.heat, drag: tr.drag, cab: tr.cab, foes: enc.enemies.length, strength: Number((enc.enemies[0]!.statuses as Record<string, number>)["grit"] ?? 0), cinders };
}

// ---- the stops that ask which one ------------------------------------------------------------------------------------

describe("a stop that asks which one", () => {

  // Regression (A1 fixer, verifier findings 4 and 7): what buys a card out of the deck took its last attack, which the shop's
  // removal refuses. The siding, the shop and the Auction read the removal's own rule.
  it("takes neither Hard's junk nor the deck's last attack, as the shop's removal does", () => {
    const s = choose(dealWith("siding", { difficulty: "hard", cards: ["steam_hammer", "cowhand"] }), "siding").state;
    createCard(s.run, game.content.hardJunk!, 0, "run", "start");
    const attacks = deckCards(s.run).filter((c) => game.content.cards[c.card]!.type === "attack");
    for (const c of attacks.slice(1)) delete s.run.deck[c.uid];
    const ways = asks(s).ways.map((w) => w.payload);
    expect(ways).not.toContain(`road:it/${attacks[0]!.uid}`);
    for (const c of deckCards(s.run)) if (game.content.cards[c.card]!.type === "junk") expect(ways).not.toContain(`road:it/${c.uid}`);
    expect(ways.length).toBeGreaterThan(1);
  });

  it("the Auction buys any fitting for its full price and any card but her first ones for half, as many as she likes", () => {
    const at = choose(standing("unknown", { ...RICH, act: 3, stands: "a3-auction" }), "sell").state;
    const { relicPrice, cardPrice } = game.content.economy;
    const lamp = (relicPrice as Record<string, number>)[game.content.relics[relicId("cab_lantern")]!.rarity]!;
    expect(wayOf(at, "it/cab_lantern").gives).toBe(`Get ${lamp} money.`);
    const one = choose(at, "it/cab_lantern").state;
    expect(changed(at, one)).toEqual({ fittings: -1, money: lamp });
    const two = choose(one, `it/${uidOf(one, "Dead Man's Switch")}`).state;
    expect(changed(one, two)).toEqual({ cards: -1, money: Math.ceil(cardPrice.rare / 2) });
    expect(choose(two, "enough").state.run.day).toBe(at.run.day + 1);
    // Regression (2026-12-24): it bought the cards she started with as well, so a deck of 16 left it as one Headbutt and an Ear
    // Tag, with 85 money for it, one stop before the Devil. Those go by a removal alone, at its price.
    const kinds = asks(at).ways.filter((w) => w.payload.startsWith("road:it/") && /^\d+$/.test(w.payload.slice("road:it/".length))).map((w) => cardDef(game.content, at.run.deck[Number(w.payload.slice("road:it/".length)) as CardUid]!.card).rarity);
    expect(kinds.length).toBeGreaterThan(0);
    expect(kinds.filter((k) => k === "starter" || k === "special")).toEqual([]);
  });
});

// ---- fights a stop starts, and those it puts on the line ---------------------------------------------------------------

describe("a fight that a stop starts or puts on the line", () => {

  // Regression: late, she could come to the hard fight she had already fought in the act.
  it("late: the hard fight she comes to is one that stands nowhere else on the chart, or failing that one she has not fought", () => {
    let turned = 0;
    for (let n = 1; n <= 24; n++) {
      const { run } = standing("unknown", { act: 3, stands: "a3-moon", seed: n });
      const all = Object.values(FIGHTS).filter((f) => f.kind === "hard" && f.act === 3).length;
      const on = new Set(run.map!.stops.flatMap((s) => (s.kind === "hard" ? [s.case] : [])));
      const fought = new Set(run.map!.stops.flatMap((s) => (s.kind === "hard" && run.map!.taken.includes(s.id) ? [s.case] : [])));
      const was = new Map(run.map!.stops.map((s) => [s.id, s.kind]));
      turnHard(run, runTrain({ run } as never));
      const laid = run.map!.stops.filter((s) => s.kind === "hard" && was.get(s.id) === "fight").map((s) => s.case);
      turned += laid.length;
      for (const k of laid) expect((on.size < all ? on : fought).has(k), `seed ${n}: ${k}`).toBe(false);
    }
    expect(turned).toBeGreaterThan(5);
  });
});
