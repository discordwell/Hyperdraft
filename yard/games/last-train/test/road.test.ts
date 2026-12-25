// The stops between the fights, each as a player meets it: a choice taken by its key, and what changed held to what the choice
// said before it was pressed. Whole runs over them are test/road-runs.test.ts's.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { cardDef, createCard, deckCards, mapView, observe, relicPool, relicText, starterTier } from "../../../packages/core/src/index.ts";
import { EVENTS, EVENT_KEYS } from "../content/events/index.ts";
import { OFFER_KEYS } from "../content/events/offers.ts";
import type { OfferKey } from "../content/events/offers.ts";
import { FIGHTS, FIGHT_KEYS, fight } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { RIDERS, RIDER_KEYS } from "../content/riders.ts";
import type { Way } from "../mechanics/road/index.ts";
import { turnHard } from "../mechanics/road/chart.ts";
import { runTrain, take } from "./helpers/chart-walk.ts";
import type { Has, Run } from "./helpers/road-stops.ts";
import { DIFFICULTIES, asks, changed, choose, firstRun, has, standing, wayOf } from "./helpers/road-stops.ts";
/** The money, fittings and cards a stop may ask for. */
const RICH: Run = { money: 40, cards: ["steam_hammer", "cowhand", "coal_shovel", "dead_mans_switch"], fittings: ["cab_lantern"] };
const owes = (s: GameState): readonly string[] => mapView(game, s.run)?.owes ?? [];
const legalKeys = (s: GameState): string[] => observe(game, s).legal.map((l) => l.key);
const bills = (s: GameState): string[] => (runTrain(s).road?.bills ?? []).map((uid) => game.content.cards[s.run.deck[uid as CardUid]!.card]!.name);

// ---- a choice does what it says before it is pressed: every stop, every choice, both difficulties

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

// A promise: a choice says what it costs and gives before it is made.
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

  it("a Wreck's loose fitting, and the better one she goes under for", () => {
    for (const act of [1, 2, 3] as const) {
      const s = standing("find", { act, difficulty });
      keepsItsWord(s, "loose");
      const under = keepsItsWord(s, "under");
      const { options } = (under.screen as { readonly queue: readonly { readonly options: readonly string[] }[] }).queue[0]!;
      for (const id of options) expect(["uncommon", "rare"]).toContain(game.content.relics[id as never]!.rarity);
      expect(has(take(under, legalKeys(under)[0]!).state).fittings).toBe(has(s).fittings + 1);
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

// A stop walked past unanswered is a stop lost.
it("nothing else is on the board until the stop is answered: no way on, no Berth", () => {
  const s = standing("find", { act: 1, fittings: ["first_class_berth"] });
  expect(legalKeys(s).filter((k) => !k.startsWith("mech:train:road:"))).toEqual([]);
  const on = choose(s, "on").state;
  expect(on.run.day).toBe(s.run.day + 1);
  expect(legalKeys(on).some((k) => k.startsWith("mech:train:berth:"))).toBe(true);
});

// What buys a card out of the deck took its last attack, which the shop's removal refuses. 24 December: the Auction bought the
// cards she started with, and a deck of 16 left it as one Headbutt and an Ear Tag, one stop before the Devil.
it("the siding takes neither Hard's junk nor the deck's last attack, and the Auction none of the cards she started with", () => {
  /** The cards of the deck a stop asks for. */
  const asked = (s: GameState): readonly CardUid[] => asks(s).ways.flatMap((w) => /^road:it\/(\d+)$/.exec(w.payload)?.[1] ?? []).map((uid) => Number(uid) as CardUid);
  const defOf = (s: GameState, uid: CardUid) => cardDef(game.content, s.run.deck[uid]!.card);
  const siding = choose(dealWith("siding", { difficulty: "hard", cards: ["steam_hammer", "cowhand"] }), "siding").state;
  createCard(siding.run, game.content.hardJunk!, 0, "run", "start");
  const attacks = deckCards(siding.run).filter((c) => defOf(siding, c.uid).type === "attack");
  for (const c of attacks.slice(1)) delete siding.run.deck[c.uid];
  expect(asked(siding).length).toBeGreaterThan(0);
  expect(asked(siding).filter((uid) => ["attack", "junk"].includes(defOf(siding, uid).type))).toEqual([]);
  const auction = choose(standing("unknown", { ...RICH, act: 3, stands: "a3-auction" }), "sell").state;
  expect(asked(auction).length).toBeGreaterThan(0);
  expect(asked(auction).filter((uid) => ["starter", "special"].includes(defOf(auction, uid).rarity))).toEqual([]);
});

// 22 December: late, she could come to the hard fight she had already fought in the act.
it("late: the hard fight she comes to is one that stands nowhere else on the chart, or failing that one she has not fought", () => {
  const all = FIGHT_KEYS.filter((k) => FIGHTS[k].kind === "hard" && FIGHTS[k].act === 3).map(fight);
  let turned = 0;
  for (let n = 1; n <= 12; n++)
    for (let on = 1; on <= all.length; on++) {
      const { run } = standing("unknown", { act: 3, stands: "a3-moon", seed: n });
      const map = run.map!;
      // So many of them stand on the chart, and the first is fought.
      const hard = map.stops.filter((s) => s.kind === "hard");
      hard.forEach((s, i) => Object.assign(s, { case: all[i % on]! }));
      run.map = { ...map, taken: [...map.taken, ...hard.filter((s) => s.case === all[0]).map((s) => s.id)] };
      const were = new Set(map.stops.flatMap((s) => (s.kind === "fight" ? [s.id] : [])));
      turnHard(run, runTrain({ run } as never));
      for (const s of run.map!.stops) {
        if (s.kind !== "hard" || !were.has(s.id)) continue;
        turned++;
        expect(on < all.length ? all.slice(0, on) : [all[0]], `seed ${n}, ${on} on the chart`).not.toContain(s.case);
      }
    }
  expect(turned).toBeGreaterThan(5);
});
