// The stops between the fights (mechanics/road/, content/events/, content/riders.ts), each as a player meets it: the train at the
// stop, a choice taken by its key through `step`, and what changed held to what the choice said before it was pressed. The
// chart they stand on and whole runs over it are test/road-runs.test.ts's.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { cardDef, cloneState, createCard, createLog, deckCards, encSim, mapView, observe, relicId, relicPool, relicText, starterTier } from "../../../packages/core/src/index.ts";
import { EVENTS, EVENT_KEYS } from "../content/events/index.ts";
import type { EventKey } from "../content/events/index.ts";
import { OFFER_KEYS } from "../content/events/offers.ts";
import type { OfferKey } from "../content/events/offers.ts";
import { CAST_FIGHTS, CAST_FOES } from "../content/events/cast.ts";
import type { FightKey } from "../content/keys.ts";
import { CINDER, FIGHTS, fight, foe } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { OWED, RIDERS, RIDER_KEYS } from "../content/riders.ts";
import type { OwedKey, RiderKey } from "../content/riders.ts";
import { STOP_SCENES } from "../content/seams.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import type { Term } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { Way } from "../mechanics/road/index.ts";
import { turnHard } from "../mechanics/road/chart.ts";
import { standsOnTrain } from "../mechanics/road/train.ts";
import { fightTrain, runTrain, take, winFight } from "./helpers/chart-walk.ts";
import type { Difficulty, Has, Run } from "./helpers/road-stops.ts";
import { DIFFICULTIES, asks, between, changed, choose, firstRun, has, inFight, standing, wayOf } from "./helpers/road-stops.ts";

const t = TRAIN_TUNING;
/** The money, fittings and cards a stop may ask for. */
const RICH: Run = { money: 40, cards: ["steam_hammer", "cowhand", "coal_shovel", "dead_mans_switch"], fittings: ["cab_lantern"] };

const names = (s: GameState): string[] => deckCards(s.run).map((c) => game.content.cards[c.card]!.name);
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
  it("a choice past her health or her money is shown with what it asks, and is no action", () => {
    const poor = standing("unknown", { act: 1, stands: "a1-desk", money: 5 });
    expect(wayOf(poor, "claim")).toMatchObject({ asks: "6 money", can: false });
    expect(legalKeys(poor)).toEqual(["mech:train:road:ask", "mech:train:road:on"]);
    const hurt = standing("find", { act: 1, hp: 8 });
    expect(wayOf(hurt, "under")).toMatchObject({ asks: "8 health", can: false });
    expect(legalKeys(hurt)).not.toContain("mech:train:road:under");
    // Health enough by one: it leaves her standing.
    expect(choose(standing("find", { act: 1, hp: 9 }), "under").state.run.hp).toBe(1);
  });

  it("nothing else is on the board until the stop is answered: no way on, no Berth", () => {
    const s = standing("find", { act: 1, fittings: ["first_class_berth"] });
    expect(legalKeys(s)).toEqual(["mech:train:road:loose", "mech:train:road:under", "mech:train:road:on"]);
    const on = choose(s, "on").state;
    expect(on.run.day).toBe(s.run.day + 1);
    expect(legalKeys(on).some((k) => k.startsWith("mech:train:berth:"))).toBe(true);
  });
});

// ---- the riders ------------------------------------------------------------------------------------------------------

describe("the riders", () => {
  it("two stand at a Pick-up, the one left stands again at the next beside the third, and one left again is left for good", () => {
    for (const act of [1, 2, 3] as const) {
      const at = standing("pickup", { act });
      const two = asks(at).ways.slice(0, -1).map((w) => w.payload.slice("road:".length) as RiderKey);
      expect(two).toHaveLength(2);
      const after = choose(at, two[0]!).state;
      const { riders, road } = runTrain(after);
      expect([riders, road!.left]).toEqual([[two[0]], [two[1]]]);
      const next = standing("pickup", { act, train: { riders: riders!, road: { left: road!.left! } } });
      const then = asks(next).ways.slice(0, -1).map((w) => w.payload.slice("road:".length));
      expect(then[0]).toBe(two[1]);
      expect(two).not.toContain(then[1]);
      // What she said the first time is said once: come to again she says nothing, and the one beside her hails.
      expect(asks(next).scenes).toEqual([`ride/${then[1]!}`]);
    }
  });

  it("at eight carriages a rider brings her help and 3 money, and no carriage", () => {
    const s = standing("pickup", { act: 1, train: { flatcars: t.cap } });
    const [first] = asks(s).ways;
    expect(first!.gives).toContain(`Your train is full, ${t.cap} of ${t.cap}: you get ${t.pickUpAtCap} money instead.`);
    const after = choose(s, first!.payload.slice(5)).state;
    expect(changed(s, after)).toEqual({ money: t.pickUpAtCap });
    expect(runTrain(after).riders).toHaveLength(1);
  });

  it("the top pen costs 10 health to slow down for", () => {
    const s = firstRun((n) => {
      const x = standing("pickup", { act: 3, seed: n });
      return asks(x).ways.some((w) => w.payload === "road:top_pen") ? x : null;
    });
    expect(wayOf(s, "top_pen").asks).toBe("10 health");
    expect(changed(s, choose(s, "top_pen").state)).toEqual({ health: -10, carriages: 1 });
  });

  it("Ezra aboard, every Unknown stop is named on the chart, and answering one pays 3 money, whatever the answer", () => {
    const without = standing("unknown", { act: 3, stands: "a3-camp" });
    const hidden = mapView(game, without.run)!.stops.filter((s) => s.kind === "unknown" && s.been === undefined);
    expect(hidden.length).toBeGreaterThan(0);
    for (const s of hidden) expect([s.name, s.says]).toEqual([undefined, ""]);
    const ezra = standing("unknown", { act: 3, stands: "a3-camp", train: { riders: ["ezra"] } });
    const seen = mapView(game, ezra.run)!.stops.filter((s) => runTrain(ezra).road!.stands![s.id] !== undefined && s.been === undefined);
    expect(seen).toHaveLength(hidden.length);
    for (const s of seen) expect([s.name, s.says]).toEqual(["The Riders' Camp", "Drink it, or Take the horses"]);
    for (const choice of ["on", "coffee"]) expect(changed(ezra, choose(ezra, choice).state)).toEqual({ money: 3 });
    // A Wreck is not Unknown.
    const wreck = standing("find", { act: 3, train: { riders: ["ezra"] } });
    expect(changed(wreck, choose(wreck, "on").state)).toEqual({});
  });

  it("the Old Milkers left behind are at the Milk Bar, and the whole bottle costs nothing there", () => {
    const at = (left: readonly string[]) => standing("unknown", { act: 2, stands: "a2-bar", train: { road: { left } } });
    expect(wayOf(at([]), "bottle").gives).toBe("Heal to full. Your first turn in each of the next 3 fights has 1 less energy.");
    const theirs = at(["old_milkers"]);
    expect(wayOf(theirs, "bottle")).toMatchObject({ name: "The whole bottle, on the Old Milkers", gives: "Heal to full." });
    const after = choose(theirs, "bottle").state;
    expect([after.run.hp, runTrain(after).owed ?? {}]).toEqual([after.run.maxHp, {}]);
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

type Carries = { readonly riders?: readonly RiderKey[]; readonly owed?: Readonly<Partial<Record<OwedKey, Term>>> };
/** The same fight with and without what the train carries: what differs as it opens. */
function differs(carries: Carries, key: FightKey, act: 1 | 2 | 3, difficulty: Difficulty = "regular"): Record<string, number> {
  const [without, withIt] = [{}, carries].map((train) => opens(inFight(standing("find", { act, difficulty, train }), key)));
  return Object.fromEntries(Object.entries(withIt!).flatMap(([k, n]) => (n === without![k] ? [] : [[k, n - without![k]!]])));
}
const RUN: Term = { run: true };

/** What each debt, or rider, of rules does as a fight opens: `act` and the fight it is met in. */
const OPENING: readonly (readonly [RiderKey | OwedKey, FightKey, 1 | 2 | 3, Term | null, Record<string, number>])[] = [
  ["cow_on_the_line", "a1_gate", 1, null, { block: 5 }],
  ["top_pen", "a3_drovers", 3, null, { cab: 2 }],
  ["devils_energy", "a1_gate", 1, RUN, { energy: 2 }],
  ["bum_steer", "a1_gate", 1, { left: 1 }, { drag: 2 }],
  ["signed_daisy", "a1_inspector", 1, { act: 1, hard: true }, { strength: 2 }],
  ["late_for_the_yard", "a1_gate", 1, { left: 1 }, { strength: 1 }],
  ["shovel_in_the_window", "a2_gang", 2, RUN, { heat: 4 }],
  ["kitchen_hands", "a2_gang", 2, RUN, { cab: 2 }],
  ["whole_bottle", "a2_gang", 2, { left: 3 }, { energy: -1 }],
  ["slow_gangs", "a2_gang", 2, { act: 2 }, { drag: 1 }],
  ["loose_boiler", "a3_drovers", 3, RUN, { cinders: 1 }],
  ["riders_coffee", "a3_drovers", 3, { left: 3 }, { energy: 1 }],
];
const carrying = (key: RiderKey | OwedKey, term: Term | null): Carries => (term === null ? { riders: [key as RiderKey] } : { owed: { [key]: term } });

describe("what a rider brings, or a choice owes, in the fight it names", () => {
  for (const [key, at, act, term, want] of OPENING)
    it(`${key} as the fight opens`, () => {
      for (const difficulty of DIFFICULTIES) expect([key, differs(carrying(key, term), at, act, difficulty)]).toEqual([key, want]);
    });

  it("a debt to the next fight is met there and owed no more; one to the next hard fight waits past a plain one; one to an act ends with it", () => {
    const start = standing("find", { act: 1, train: { owed: { bum_steer: { left: 1 }, hat: { left: 1, hard: true }, whole_bottle: { left: 3 }, no_wages: { act: 1 } } } });
    const plain = winFight(inFight(start, "a1_gate")).state;
    expect(runTrain(plain).owed).toEqual({ hat: { left: 1, hard: true }, whole_bottle: { left: 2 }, no_wages: { act: 1 } });
    const hard = winFight(inFight(plain, "a1_inspector")).state;
    expect(runTrain(hard).owed).toEqual({ whole_bottle: { left: 1 }, no_wages: { act: 1 } });
  });

  it("a hat taken brings one more foe to the next hard fight and to no plain one; a till robbed, one to the next fight", () => {
    const foesOf = (s: GameState): string[] => (s.screen.screen === "encounter" ? s.screen.enc.enemies.map((e) => e.enemy as string) : []);
    const hat = standing("find", { act: 1, train: { owed: { hat: { left: 1, hard: true } } } });
    const extra = foe(CAST_FOES.fence_rider);
    expect(foesOf(inFight(hat, "a1_inspector"))).toEqual([...foesOf(inFight(standing("find", { act: 1 }), "a1_inspector")), extra]);
    expect(foesOf(inFight(hat, "a1_gate"))).not.toContain(extra);
    const till = standing("find", { act: 2, train: { owed: { till: { left: 1 } } } });
    expect(foesOf(inFight(till, "a2_gang"))).toEqual([...foesOf(inFight(standing("find", { act: 2 }), "a2_gang")), foe(CAST_FOES.bailiff)]);
  });

  it("Death's hand shaken, every foe starts at nine tenths of its health", () => {
    for (const difficulty of DIFFICULTIES) {
      const s = inFight(standing("find", { act: 3, difficulty, train: { owed: { deaths_hand: RUN } } }), "a3_devil");
      if (s.screen.screen !== "encounter") throw new Error("no fight");
      for (const e of s.screen.enc.enemies) expect(e.hp).toBe(Math.ceil(e.maxHp * 0.9));
    }
  });

  it("Death's favour: the first time her health would reach 0 it is 20 instead, once in the run, and he is owed no more", () => {
    let s = inFight(standing("find", { act: 3, train: { owed: { deaths_favour: RUN } } }), "a3_drovers");
    const hurt = (x: GameState): GameState => {
      const y = cloneState(x);
      y.run.hp = 1;
      return y;
    };
    for (let i = 0; i < 6 && runTrain(s).owed?.["deaths_favour"] !== undefined; i++) s = take(hurt(s), legalKeys(s).find((k) => k.startsWith("endTurn"))!).state;
    expect([s.run.hp, runTrain(s).owed, s.screen.screen]).toEqual([20, {}, "encounter"]);
    for (let i = 0; i < 6 && s.screen.screen === "encounter"; i++) s = take(hurt(s), legalKeys(s).find((k) => k.startsWith("endTurn"))!).state;
    expect(s.screen).toMatchObject({ screen: "over", result: "lost" });
  });

  it("the shovel in the window: the act's fights pay no money, and the next act's do", () => {
    const s = standing("find", { act: 2, money: 20, train: { owed: { no_wages: { act: 2 } } } });
    expect(winFight(inFight(s, "a2_gang")).state.run.gold).toBe(20);
    expect(winFight(inFight(standing("find", { act: 2, money: 20 }), "a2_gang")).state.run.gold).toBeGreaterThan(20);
    expect(winFight(inFight(standing("find", { act: 3, money: 20, train: { owed: { no_wages: { act: 2 } } } }), "a3_drovers")).state.run.gold).toBeGreaterThan(20);
  });

  it("the Bum Steer's fight pays a common fitting as well", () => {
    const paid = (train: Carries): number => {
      const s = winFight(inFight(standing("find", { act: 1, train }), "a1_gate")).state;
      return s.run.relics.filter((id) => game.content.relics[id]!.rarity === "common").length;
    };
    expect(paid({ owed: { bum_steer: { left: 1 } } })).toBe(paid({}) + 1);
  });

  it("the gangs fed, the Company Town builds no model for two turns; with the night shift aboard each of its models has 4 less health", () => {
    const turns = (train: Carries, n: number): { readonly name: string; readonly hp: number }[] => {
      let s = inFight(standing("find", { act: 2, hp: 80, train }), "a2_town");
      for (let i = 0; i < n; i++) s = take(s, legalKeys(s).find((k) => k.startsWith("endTurn"))!).state;
      return s.screen.screen === "encounter" ? s.screen.enc.enemies.filter((e) => e.enemy === foe("town_model")).map((e) => ({ name: e.enemy as string, hp: e.hp })) : [];
    };
    const usual = turns({}, 1);
    expect(usual).toHaveLength(1);
    expect(turns({ riders: ["night_shift"] }, 1).map((m) => m.hp)).toEqual(usual.map((m) => m.hp - 4));
    expect([1, 2, 3].map((n) => turns({ owed: { downed_tools: { act: 2 } } }, n).length)).toEqual([0, 0, 1]);
  });

  it("the Devil's first pull takes nothing with Mabel aboard, and his first brake does nothing with the cow on the line", () => {
    // A card is laid each turn, so his pull has one to take.
    const his = (riders: readonly RiderKey[]) => {
      let s = inFight(standing("find", { act: 3, hp: 80, train: { riders } }), "a3_devil");
      let [answered, drag, sat] = [0, 0, 0];
      for (let i = 0; i < 8 && s.screen.screen === "encounter"; i++) {
        s = cloneState(s);
        s.run.hp = 80;
        const r = take(s, legalKeys(s).find((k) => /^endTurn:\d+@\d+$/.test(k)) ?? legalKeys(s).find((k) => k.startsWith("endTurn"))!);
        const told = (ev: string): number => r.events.filter((e) => e.e === "mech" && e.ev === ev).length;
        [answered, drag, sat] = [answered + told("answered"), drag + told("drag"), sat + told("sitsOnIt")];
        s = r.state;
      }
      return { answered, sat, drag };
    };
    const [alone, both] = [his([]), his(["mabel", "cow_on_the_line"])];
    expect([alone.answered, alone.sat]).toEqual([0, 0]);
    expect(both).toMatchObject({ answered: 1, sat: 1 });
    expect(both.drag).toBe(alone.drag - 1);
  });
});

// ---- the stops that ask which one ------------------------------------------------------------------------------------

describe("a stop that asks which one", () => {
  it("the siding pays twice what the card is worth, and names the card its bill goes on before it is pressed", () => {
    const s = choose(dealWith("siding"), "siding").state;
    const prices = game.content.economy.cardPrice;
    const [switchUid, hammer] = [uidOf(s, "Dead Man's Switch"), uidOf(s, "Steam Hammer")];
    const { common, rare } = prices;
    expect(wayOf(s, `it/${switchUid}`)).toMatchObject({ name: "Leave Dead Man's Switch", asks: "a bill of sale on Steam Hammer", gives: `Get ${2 * rare} money. He takes Steam Hammer and a carriage as Act 3 starts.` });
    // The card that would have been billed is the one left: the bill goes to the next.
    expect(wayOf(s, `it/${hammer}`)).toMatchObject({ asks: "a bill of sale on Cowhand", gives: `Get ${2 * common} money. He takes Cowhand and a carriage as Act 3 starts.` });
    const after = choose(s, `it/${hammer}`).state;
    expect(changed(s, after)).toEqual({ money: 2 * common, cards: -1 });
    expect([names(after).includes("Steam Hammer"), bills(after)]).toEqual([false, ["Cowhand"]]);
  });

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

  it("the Revival takes up to three cards at 5 health for good each, one at a time, and stops when she has had enough", () => {
    const at = choose(standing("unknown", { ...RICH, act: 3, stands: "a3-tent" }), "repent").state;
    let s = at;
    for (const [i, name] of ["Headbutt", "Brace", "Cowhand"].entries()) {
      expect(asks(s).ways.at(-1)!.payload).toBe(i === 0 ? "road:back" : "road:enough");
      s = choose(s, `it/${uidOf(s, name)}`).state;
      expect(changed(at, s)).toMatchObject({ most: -5 * (i + 1), cards: -(i + 1) });
    }
    expect(s.run.day).toBe(at.run.day + 1);
    const once = choose(choose(at, `it/${uidOf(at, "Headbutt")}`).state, "enough").state;
    expect([changed(at, once), once.run.day]).toEqual([{ most: -5, cards: -1 }, at.run.day + 1]);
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

  it("Death takes a rare card or a fitting for his favour, and nothing else", () => {
    const at = choose(standing("unknown", { ...RICH, act: 3, stands: "a3-wait" }), "favour").state;
    expect(asks(at).ways.map((w) => w.name)).toEqual(["Give him Dead Man's Switch", "Give him Cab Lantern", "Go back"]);
    const after = choose(at, "it/cab_lantern").state;
    expect([changed(at, after), runTrain(after).owed]).toEqual([{ fittings: -1 }, { deaths_favour: { run: true } }]);
    // With neither, it is said and cannot be taken.
    const bare = standing("unknown", { act: 3, stands: "a3-wait", cards: ["cowhand"] });
    expect(wayOf(bare, "favour").can).toBe(false);
  });
});

// ---- the Devil's bills -----------------------------------------------------------------------------------------------

describe("the Devil's bills of sale", () => {
  it("the bill goes on the card whose carriage has activated most, never on one she started with while she has another", () => {
    const s = dealWith("fire");
    const worked = { [uidOf(s, "Headbutt")]: 40, [uidOf(s, "Cowhand")]: 9, [uidOf(s, "Steam Hammer")]: 4 };
    s.run.mech = { ...s.run.mech, [TRAIN]: { ...runTrain(s), road: { ...runTrain(s).road, worked } } };
    expect(wayOf(s, "fire")).toMatchObject({ asks: "a bill of sale on Cowhand", gives: expect.stringContaining("He takes Cowhand and a carriage as Act 3 starts.") });
    expect(bills(choose(s, "fire").state)).toEqual(["Cowhand"]);
  });

  it("each activation in a fight is what he goes by", () => {
    const s = inFight(standing("find", { act: 1 }), "a1_gate");
    const uid = uidOf(s, "Coal Shovel");
    encSim({ game, state: s, log: createLog(false) }).enc.mech![TRAIN] = { ...fightTrain(s), fight: { ...fightTrain(s).fight, worked: { [uid]: 3 } } } as never;
    const won = winFight(s).state;
    expect(runTrain(won).road!.worked![uid]).toBeGreaterThanOrEqual(3);
  });

  it("the card gone from the deck, its bill goes to the next, and the chart names it", () => {
    const s = choose(dealWith("fire"), "fire").state;
    expect(bills(s)).toEqual(["Steam Hammer"]);
    expect(owes(s)).toContain("The Devil has a bill of sale on a card of yours. He takes Steam Hammer and a carriage as Act 3 starts.");
    const shop = standing("shop", { act: 1, train: { road: { bills: runTrain(s).road!.bills! } } });
    const sold = take(shop, `mech:train:road:sell/${uidOf(shop, "Steam Hammer")}`).state;
    expect(bills(sold)).toEqual(["Cowhand"]);
    expect(owes(sold)).toContain("The Devil has a bill of sale on a card of yours. He takes Cowhand and a carriage as Act 3 starts.");
  });

  it("he is not met twice with a fire she has, and rests are offered to those who are worn", () => {
    for (let n = 1; n <= 40; n++) {
      const fired = standing("unknown", { act: 2, stands: "deal", seed: n, train: { owed: { devils_energy: RUN } } });
      expect(asks(fired).ways.map((w) => w.payload)).not.toContain("road:fire");
      const well = standing("unknown", { act: 2, stands: "deal", seed: n, hp: 80 });
      expect(asks(well).ways.map((w) => w.payload)).not.toContain("road:rest");
      expect(asks(well).ways).toHaveLength(3);
    }
  });
});

// ---- the train between fights ----------------------------------------------------------------------------------------

describe("the run's own train between fights", () => {
  /** A fight won with these cards on these carriages. */
  const fought = (s: GameState, cars: Readonly<Record<number, string>>): GameState => {
    const f = inFight(s, "a1_gate");
    const on = Object.fromEntries(Object.entries(cars).map(([n, name]) => [n, uidOf(f, name)]));
    encSim({ game, state: f, log: createLog(false) }).enc.mech![TRAIN] = { ...fightTrain(f), cars: on } as never;
    const after = winFight(f).state;
    after.screen = { screen: "board" };
    return after;
  };
  const stands = (s: GameState, n: number): (string | null)[] => standsOnTrain(s.run, runTrain(s), n).map((uid) => (uid === null ? null : game.content.cards[s.run.deck[uid as CardUid]!.card]!.name));

  it("is the cards that stood in the most of its fights, in the order they mostly stood", () => {
    const s = between({ act: 1 });
    expect(stands(s, 3)).toEqual([null, null, null]);
    const one = fought(s, { 1: "Coal Shovel", 3: "Steam Hammer" });
    expect(stands(one, 3)).toEqual(["Coal Shovel", "Steam Hammer", null]);
    const three = fought(fought(one, { 2: "Cowhand", 3: "Steam Hammer" }), { 1: "Steam Hammer", 2: "Cowhand" });
    expect(stands(three, 3)).toEqual(["Coal Shovel", "Cowhand", "Steam Hammer"]);
    // With room for two, the one that stood in the fewest is off.
    expect(stands(three, 2)).toEqual(["Cowhand", "Steam Hammer"]);
  });

  it("has what starts the next fight coupled where it will stand, and the others round it", () => {
    const s = fought(between({ act: 1 }), { 1: "Coal Shovel", 2: "Steam Hammer" });
    s.run.mech = { ...s.run.mech, [TRAIN]: { ...runTrain(s), carried: [{ card: uidOf(s, "Cowhand"), flatcar: 2 }] } };
    expect(stands(s, 3)).toEqual(["Coal Shovel", "Cowhand", "Steam Hammer"]);
  });

  it("shows the card his bill is on whether or not it ever stood, and none that has left the deck", () => {
    const s = fought(between({ act: 1 }), { 1: "Coal Shovel", 2: "Steam Hammer" });
    s.run.mech = { ...s.run.mech, [TRAIN]: { ...runTrain(s), road: { ...runTrain(s).road, bills: [uidOf(s, "Cowhand")] } } };
    expect(stands(s, 2)).toContain("Cowhand");
    delete s.run.deck[uidOf(s, "Coal Shovel")];
    expect(stands(s, 3)).toEqual(["Steam Hammer", "Cowhand", null]);
  });
});

// ---- the shop --------------------------------------------------------------------------------------------------------

describe("the shop buys one card back", () => {
  it("at half its price, one a visit, and buying it ends no visit", () => {
    const s = standing("shop", { act: 1, money: 0, cards: ["dead_mans_switch", "cowhand"] });
    const sells = (x: GameState): string[] => legalKeys(x).filter((k) => k.startsWith("mech:train:road:sell/"));
    // The rare one and Cowhand. A card she started with is not hers to sell, so not hers to buy: it paid 5 beside a removal at 15.
    expect(sells(s)).toEqual(["Dead Man's Switch", "Cowhand"].map((n) => `mech:train:road:sell/${uidOf(s, n)}`));
    expect(sells(standing("shop", { act: 1, money: 0, cards: [] }))).toEqual([]);
    const sold = take(s, `mech:train:road:sell/${uidOf(s, "Dead Man's Switch")}`);
    expect(changed(s, sold.state)).toEqual({ money: Math.ceil(game.content.economy.cardPrice.rare / 2), cards: -1 });
    expect([sold.state.screen.screen, sells(sold.state)]).toEqual(["fence", []]);
    // The next shop buys one too.
    const next = standing("shop", { act: 2, train: { road: { sold: runTrain(sold.state).road!.sold! } } });
    expect(sells(next).length).toBeGreaterThan(0);
  });
});

// ---- fights a stop starts, and those it puts on the line ---------------------------------------------------------------

describe("a fight that a stop starts or puts on the line", () => {
  it("the kitchen's fight is fought here; won, its hands ride with her from the next fight on; and the day goes on", () => {
    const s = standing("unknown", { act: 2, stands: "a2-grill" });
    const there = choose(s, "kitchen").state;
    expect(there.screen.screen === "encounter" && there.screen.enc.caseId).toBe(fight(CAST_FIGHTS.company_band));
    expect(runTrain(there).owed ?? {}).toEqual({});
    let won = winFight(there).state;
    expect(runTrain(won).owed).toEqual({ kitchen_hands: { run: true } });
    for (let i = 0; i < 5 && won.screen.screen !== "board" && won.screen.screen !== "encounter"; i++) won = take(won, legalKeys(won).find((k) => /^(skip|leave)/.test(k)) ?? legalKeys(won)[0]!).state;
    expect(won.run.day).toBe(s.run.day + 1);
  });

  it("the Riders' horses: the fight won pays one of two better fittings", () => {
    const won = winFight(choose(standing("unknown", { act: 3, stands: "a3-camp" }), "horses").state).state;
    if (won.screen.screen !== "reward") throw new Error("nothing paid");
    const offered = won.screen.later.flatMap((c) => (c.choice === "relicOf" ? [c.relics.map((id) => game.content.relics[id]!.rarity)] : []));
    expect(offered).toEqual([[expect.stringMatching(/^(uncommon|rare)$/), expect.stringMatching(/^(uncommon|rare)$/)]]);
  });

  it("the fight asked for at Lost and Herd is met on every track, is a hard one, pays both its fittings, and then the line is as it was", () => {
    const s = standing("unknown", { act: 1, stands: "a1-desk" });
    const was = s.run.map!.stops;
    const after = choose(s, "ask").state;
    const named = fight(CAST_FIGHTS.right_of_whey);
    const { stops, at } = after.run.map!;
    const byId = new Map(stops.map((x) => [x.id, x]));
    const meets = (id: string): boolean => {
      const x = byId.get(id as never)!;
      return (x.kind === "hard" && x.case === named) || (x.kind !== "fight" && x.to.length > 0 && x.to.every(meets));
    };
    expect(byId.get(at!)!.to.every(meets)).toBe(true);
    // Met: both its fittings, and no plain fight behind it has been changed.
    const met = cloneState(after);
    const [first] = stops.filter((x) => runTrain(after).road!.laid![x.id] !== undefined).sort((a, b) => a.row - b.row);
    met.run.map = { ...met.run.map!, at: first!.id, taken: [...met.run.map!.taken, first!.id] };
    met.run.day = first!.row + 1;
    const fought = winFight(inFight(met, CAST_FIGHTS.right_of_whey)).state;
    expect(has(fought).fittings).toBe(has(after).fittings + 2);
    expect(fought.run.map!.stops.filter((x) => x.id !== first!.id)).toEqual(was.filter((x) => x.id !== first!.id));
  });

  it("late: the next plain fight she comes to is a hard one, and the one after is plain again", () => {
    const s = choose(standing("unknown", { act: 3, stands: "a3-moon" }), "look").state;
    expect(owes(s)).toContain("The next plain fight you come to is a hard one.");
    const { stops, at } = s.run.map!;
    const ahead = stops.filter((x) => stops.find((y) => y.id === at)!.to.includes(x.id));
    expect(ahead.filter((x) => x.kind === "fight")).toEqual([]);
    const later = stops.filter((x) => x.row > (ahead[0]?.row ?? 0) && x.kind === "fight");
    const as = standing("unknown", { act: 3, stands: "a3-moon" }).run.map!.stops;
    for (const x of later) expect(x).toEqual(as.find((y) => y.id === x.id));
  });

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

  it("the Big Moon jumped: the next stops are those a row further on, and the day is theirs", () => {
    const s = standing("unknown", { act: 3, stands: "a3-moon" });
    const after = choose(s, "jump").state;
    const row = s.run.map!.stops.find((x) => x.id === s.run.map!.at)!.row;
    const next = mapView(game, after.run)!.next.map((id) => after.run.map!.stops.find((x) => x.id === id)!.row);
    expect([...new Set(next)]).toEqual([row + 2]);
    expect(after.run.day).toBe(row + 3);
  });

  it("the tab: what she earns pays it first, and what is left at the end of the act is a fight where the last station was", () => {
    const s = standing("unknown", { act: 2, stands: "a2-store", money: 0 });
    const opened = choose(s, "tab").state;
    const on = take(opened, legalKeys(opened)[0]!).state;
    expect(owes(on)).toContain("You owe the Company Store 30 money, and what you earn from now on pays it first.");
    const won = winFight(inFight(on, "a2_gang")).state;
    const paid = 30 - (runTrain(won).road!.tab ?? 0);
    expect(paid).toBeGreaterThan(0);
    expect(won.run.gold).toBe(0);
    /** The last row of the act, as the train comes to it owing this much. */
    const lastRow = (tab: number): (readonly [kind: string, name: string | null | undefined])[] => {
      let x = standing("unknown", { act: 2, stands: "a2-store", train: { road: { tab } } });
      x = cloneState(x);
      const nine = x.run.map!.stops.find((y) => y.row === 9)!;
      x.run.map = { ...x.run.map!, at: nine.id, taken: [nine.id] };
      x.run.day = 10;
      const r = winFight(inFight(x, "a2_gang")).state;
      let y = r;
      for (let i = 0; i < 6 && y.run.day === 10; i++) y = take(y, legalKeys(y).find((k) => /^(skip|leave)/.test(k)) ?? legalKeys(y)[0]!).state;
      return mapView(game, y.run)!.stops.filter((z) => z.row === 10).map((z) => [z.kind, z.name] as const);
    };
    expect(lastRow(1000)).toEqual([["fight", expect.stringContaining("The Repossession men, for what you owe the Company Store")]]);
    expect(lastRow(2).map(([kind]) => kind)).toEqual(["water"]);
  });
});
