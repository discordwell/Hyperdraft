// The road over whole runs (mechanics/road/): a hundred runs played to their end by a quick player, who answers every stop by a
// roll and wins every fight at once; what stands at the Unknown stops of a chart; and the lines a run could make false.

import { describe, expect, it } from "vitest";
import type { Action, CardUid, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, dayScenes, deckCards, encSim, createLog, initialRun, legalActions, makeMap, mapView, newRun, observe, seed, standOnStop, step, stopAt } from "../../../packages/core/src/index.ts";
import { BOT_DEFAULTS, LOOKAHEAD_DEFAULTS, LookaheadBot, publicModel, rand, runChoice, runKind } from "../../../packages/sim/src/index.ts";
import { story } from "../bible/story.ts";
import type { CardKey } from "../content/keys.ts";
import { card } from "../content/keys.ts";
import { EVENTS, EVENT_KEYS } from "../content/events/index.ts";
import { MOST_DEALS } from "../content/events/offers.ts";
import { BILLED } from "../content/flags.ts";
import { game } from "../content/index.ts";
import { STOP_SCENES } from "../content/seams.ts";
import type { StartId } from "../content/starts.ts";
import { STARTS, starts } from "../content/starts.ts";
import type { Standing } from "../mechanics/road/chart.ts";
import { dealt, rowOfScene } from "../mechanics/road/chart.ts";
import { stopNow, stopsAhead } from "../mechanics/road/index.ts";
import { moneyWorth, shopsAhead } from "../mechanics/road/worth.ts";
import { TRAIN } from "../mechanics/types.ts";
import { fightTrain, runTrain } from "./helpers/chart-walk.ts";
import { between, standing } from "./helpers/road-stops.ts";

const act = (s: GameState, a: Action): GameState => {
  const r = step(game, s, a, { events: false });
  if (!r.ok) throw new Error(`${JSON.stringify(a)} was refused: ${r.rejected.reason}`);
  return r.state;
};

/** The quick player's next act: in a fight every foe at 1 health, a card at it if one can be aimed, or the turn's end; anywhere else, a roll. */
function next(s: GameState, below: (n: number) => number): { readonly state: GameState; readonly action: Action } {
  if (s.screen.screen !== "encounter") {
    const legal = legalActions(game, s).map((l) => l.action);
    if (legal.length === 0) throw new Error(`nothing to do on ${s.screen.screen}, act ${s.run.act} day ${s.run.day}`);
    return { state: s, action: legal[below(legal.length)]! };
  }
  const state = cloneState(s);
  for (const e of encSim({ game, state, log: createLog(false) }).enc.enemies) [e.hp, e.block] = [1, 0];
  state.run.hp = Math.max(state.run.hp, Math.ceil(state.run.maxHp * 0.7));
  const legal = legalActions(game, state).map((l) => l.action);
  return { state, action: legal.find((a) => a.t === "play" && a.target !== null) ?? legal.find((a) => a.t === "endTurn") ?? legal[0]! };
}

/** The name the chart gives the stop she is about to go to, where Ezra sees it. */
const seenAt = (s: GameState, stop: string): string | undefined => mapView(game, s.run)?.stops.find((x) => x.id === stop)?.name;

/** Plays a run to its end. Throws where it stops, goes round, or is not plain JSON. */
function playOut(runSeed: number): { readonly state: GameState; readonly met: readonly string[]; readonly kinds: ReadonlySet<string> } {
  const { below } = rand(runSeed);
  let s = newRun(game, { seed: seed(runSeed), difficulty: runSeed % 2 === 0 ? "hard" : "regular" });
  const kinds = new Set<string>();
  for (let i = 0; i < 4000; i++) {
    if (s.screen.screen === "over") return { state: s, met: runTrain(s).road?.met ?? [], kinds };
    const now = s.screen.screen === "board" ? stopNow(game, s.run) : null;
    if (now !== null) kinds.add(now.key ?? now.kind);
    const { state, action } = next(s, below);
    const knows = (runTrain(s).riders ?? []).includes("ezra");
    const seen = action.t === "travel" && knows ? seenAt(s, action.stop) : undefined;
    const ahead = stopsAhead(game, s.run);
    if (!knows) expect(ahead).toBeNull();
    s = act(state, action);
    // What Ezra said stands there is what stands there.
    const there = seen === undefined ? null : stopNow(game, s.run);
    if (there?.key != null && there.key !== "deal") expect([runSeed, action, seen]).toEqual([runSeed, action, story.scenes.find((x) => x.key === there.key)!.title]);
    // And each choice she was told of is the one she has there, word for word.
    if (there !== null && action.t === "travel") expect([runSeed, action, ahead?.[action.stop]]).toEqual([runSeed, action, { kind: there.kind, key: there.key, ways: there.ways.slice(0, -1).map(({ payload: _p, worth: _w, ...words }) => words) }]);
    if (s.screen.screen !== "encounter") expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  }
  throw new Error(`seed ${runSeed} did not end: act ${s.run.act}, day ${s.run.day}, ${s.screen.screen}`);
}

describe("a hundred whole runs by a quick player", () => {
  it("each ends, no Unknown stop twice in one, and every stop is met in some", { timeout: 240_000 }, () => {
    const met = new Set<string>();
    let won = 0;
    for (let n = 1; n <= 100; n++) {
      const run = playOut(n);
      won += run.state.screen.screen === "over" && run.state.screen.result === "won" ? 1 : 0;
      const keys = run.met.map((m) => m.split("/")[0]!).filter((k) => k !== "deal");
      expect([n, new Set(keys).size]).toEqual([n, keys.length]);
      expect(runTrain(run.state).road?.deals ?? 0).toBeLessThanOrEqual(MOST_DEALS);
      for (const k of run.kinds) met.add(k);
    }
    // The most of them see all three acts to the end of the line, so every stop of them is played.
    expect(won).toBeGreaterThan(90);
    expect([...met].sort()).toEqual([...EVENT_KEYS, "deal", "pickup", "wreck"].sort());
  });
});

// A start that throws, or opens on another hand, is a dead end behind the title's button.
it.each(Object.keys(STARTS) as StartId[])("%s, a fight the title opens by itself, opens on turn 1 with its cards", (id) => {
  for (const difficulty of ["regular", "hard"] as const) {
    const s = starts[id](game, 7, difficulty);
    if (s.screen.screen !== "encounter") throw new Error(`no fight on ${s.screen.screen}`);
    const { turn, piles } = s.screen.enc;
    // Carry On has coupled the first of them.
    const out = [...piles.hand.map((h) => h.uid), ...Object.values(fightTrain(s).cars)].map((uid) => s.run.deck[uid as CardUid]!.card);
    expect([turn, STARTS[id].hand.map(card).filter((c) => !out.includes(c))]).toEqual([1, []]);
  }
});

describe("the sim's players answer every stop by what each choice is worth to the run", () => {
  /** What the run policy takes on the screen, as the stop's own payload. */
  const takes = (s: GameState): string => runChoice(game, observe(game, s))[0]!.legal.key.replace("mech:train:road:", "");

  it("the run policy takes the choice worth most, rolls on from what is worth less than nothing, and asked which card names one she started with before any other", () => {
    const stops = EVENT_KEYS.map((key) => standing("unknown", { act: EVENTS[key].act, stands: key, fittings: ["cab_lantern"] }));
    for (const s of [...stops, ...([1, 2, 3] as const).flatMap((no) => [standing("pickup", { act: no }), standing("find", { act: no })])]) {
      const ways = stopNow(game, s.run)!.ways.filter((w) => w.can);
      const best = Math.max(...ways.map((w) => w.worth));
      expect(ways.find((w) => w.payload === `road:${takes(s)}`)!.worth).toBe(best);
      expect(best).toBeGreaterThanOrEqual(0);
    }
    const strikes = step(game, standing("unknown", { act: 1, stands: "a1-form" }), { t: "mech", id: "train", payload: "road:strike" }, { events: false });
    if (!strikes.ok) throw new Error("not struck");
    // It may still keep them all: it strikes none that the deck is better with.
    const out = runChoice(game, observe(game, strikes.state)).flatMap(({ legal: { action: a } }) => (a.t === "removeCard" ? [a.card] : []))[0]!;
    expect(game.content.cards[strikes.state.run.deck[out]!.card]!.rarity).toBe("starter");
  });

  it("a player who has asked which card gives one, and never goes back only to ask again", () => {
    for (const [key, choice] of [["a3-auction", "sell"], ["a3-tent", "repent"], ["a3-wait", "favour"]] as const) {
      const r = step(game, standing("unknown", { act: 3, stands: key, fittings: ["cab_lantern"] }), { t: "mech", id: "train", payload: `road:${choice}` }, { events: false });
      if (!r.ok) throw new Error(`${choice} not taken`);
      expect(takes(r.state)).toMatch(/^it\//);
      const p4 = new LookaheadBot(game, BOT_DEFAULTS, { ...LOOKAHEAD_DEFAULTS, kinds: ["hub"], rollout: { beam: 2, maxNodes: 4, chanceSamples: 0 } });
      p4.reset();
      expect(p4.decide(observe(game, r.state), publicModel(game, r.state)).key).toMatch(/^mech:train:road:it\//);
    }
  });

  // Money was priced by the fights left alone, so the last auction read as the best place of all to sell: the player went on to
  // the Devil with two cards of thirty (players, 2026-12-23).
  it("with no shop ahead money is worth nothing: at the last auction she sells only what the deck is better without, and rolls on", () => {
    let walked = 0;
    for (let n = 1; n <= 12; n++) {
      let s = standing("unknown", { act: 3, seed: n, difficulty: "hard", stands: "a3-auction", cards: ["full_freight", "rivet_gun", "cowhand", "cowcatcher", "steam_hammer"], fittings: ["cab_lantern"] });
      // The auction as it stands on the last row before the end, with nothing after it but the Devil and his water.
      const map = s.run.map!;
      const last = map.stops.filter((x) => x.kind === "unknown").at(-1)!;
      s.run.day += last.row - stopAt(map)!.row;
      (map as { at: string }).at = last.id;
      if (shopsAhead(s.run) > 0) continue;
      expect(moneyWorth(s.run, 40)).toBe(0);
      const before = deckCards(s.run).length;
      let steps = 0;
      while (stopNow(game, s.run) !== null) {
        const key = takes(s);
        const way = stopNow(game, s.run)!.ways.find((w) => w.payload === `road:${key}`)!;
        expect(key).not.toBe("back");
        if (key.startsWith("it/")) expect(way.worth, way.name).toBeGreaterThan(0);
        s = act(s, runChoice(game, observe(game, s))[0]!.legal.action);
        expect(++steps).toBeLessThan(before);
      }
      expect(deckCards(s.run).map((c) => c.card)).toEqual(expect.arrayContaining(["full_freight", "rivet_gun", "cowhand"].map((k) => card(k as CardKey))));
      walked++;
    }
    expect(walked).toBeGreaterThan(3);
  });

  it("money is worth what it still buys: less with a full purse than with an empty one, and less with fewer shops ahead", () => {
    const at = (act: 1 | 2 | 3, money: number): number => moneyWorth(standing("unknown", { act, money, stands: act === 1 ? "a1-form" : act === 2 ? "deal" : "a3-auction" }).run, 10);
    expect(at(1, 0)).toBeGreaterThan(0);
    expect(at(1, 1000)).toBe(0);
    expect(shopsAhead(standing("shop", { act: 3 }).run)).toBeGreaterThanOrEqual(1);
  });

  it("at the shop she sells a card the deck is better without, once, and goes on to buy", () => {
    const shop = standing("shop", { act: 1, cards: ["chew_the_cud", "steam_hammer", "cowhand"], money: 12 });
    expect(takes(shop)).toMatch(/^sell\//);
    expect(runKind(observe(game, shop))).toBe("fence");
    const sold = act(shop, runChoice(game, observe(game, shop))[0]!.legal.action);
    expect(takes(sold)).not.toMatch(/^sell\//);
  });
});

describe("what stands at the Unknown stops of a chart", () => {
  it("is its act's, on no row before its scene's in the story, and the Devil's no more than once along Act 1 and twice along Act 2", () => {
    for (let n = 1; n <= 60; n++)
      for (const no of [1, 2, 3] as const) {
        const run = { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), act: no };
        run.map = makeMap(game, run, no);
        const stands = dealt(run, null);
        const deals = new Map<string, number>();
        for (const s of [...run.map.stops].sort((a, b) => a.row - b.row)) {
          const key = stands[s.id];
          expect([s.id, key !== undefined]).toEqual([s.id, s.kind === "unknown"]);
          const before = Math.max(0, ...run.map.stops.filter((x) => x.to.includes(s.id)).map((x) => deals.get(x.id) ?? 0));
          deals.set(s.id, before + (key === "deal" ? 1 : 0));
          if (key === undefined) continue;
          if (key === "deal") expect(s.row).toBeGreaterThanOrEqual(rowOfScene(`a${no}-deal`));
          else expect(EVENTS[key].act).toBe(no);
        }
        expect(Math.max(...deals.values())).toBeLessThanOrEqual([1, 2, 0][no - 1]!);
      }
  });

  it("the Sorry Steer comes at the next Unknown stop after the Bum Steer's points, and never before them", () => {
    const at = (met: readonly string[]) => stopNow(game, standing("unknown", { act: 1, stands: "a1-yard", train: { road: { met } } }).run)!.key;
    // The first Unknown stop of this chart is before his row; the ones after it are not.
    const s = standing("unknown", { act: 1, stands: "a1-yard", train: { riders: ["ezra"], road: { met: ["a1-points/trust"] } } });
    const view = mapView(game, s.run)!.stops.filter((x) => runTrain(s).road!.stands![x.id] !== undefined && x.been === undefined);
    const sorry = story.scenes.find((x) => x.key === "a1-sorry")!.title;
    expect(at([])).toBe("a1-yard");
    for (const x of view) expect([x.id, x.name === sorry]).toEqual([x.id, x.row >= rowOfScene("a1-sorry")]);
    for (let n = 1; n <= 60; n++) {
      const run = { ...initialRun(game, { seed: seed(n), difficulty: "regular" as const }) };
      run.map = makeMap(game, run, 1);
      expect(Object.values(dealt(run, null))).not.toContain("a1-sorry");
    }
  });
});

// The stop kept only what it was dealt, so once she had answered the Sorry Steer the page of his gift stood under the name
// of the stop he had come in place of ("The Offer").
describe("a stop she has answered keeps the name of what stood there", () => {
  /** At an Unknown stop of Act 1's line far enough on for the Sorry Steer, dealt `stands`, with `met` behind her. */
  const lateOn = (stands: Standing, met: string): GameState => {
    const s = between({ act: 1 });
    const map = s.run.map!;
    const late = map.stops.find((x) => x.row === rowOfScene("a1-sorry"))!.id;
    s.run.map = { ...map, stops: map.stops.map((x) => (x.id === late ? { ...x, kind: "unknown" as const, case: null } : x.kind === "unknown" ? { ...x, kind: "water" as const } : x)) };
    s.run.mech = { ...s.run.mech, [TRAIN]: { ...runTrain(s), road: { met: [met], act: 1, stands: { [late]: stands } } } };
    standOnStop({ game, state: s, log: createLog(false) }, "unknown");
    return s;
  };
  const nameOf = (s: GameState): string | undefined => mapView(game, s.run)!.stops.find((x) => x.id === s.run.map!.at)?.name;

  it("whatever it was dealt, and however she answered", () => {
    const stops = [
      { stands: "deal", met: "a1-points/trust", is: "a1-sorry" },
      { stands: "a1-yard", met: "a1-points/on", is: "a1-sorry" },
      // Dealt what she has met already, and so another.
      { stands: "a1-yard", met: "a1-yard/on", is: null },
    ] as const;
    for (const { stands, met, is } of stops) {
      const s = lateOn(stands, met);
      const now = stopNow(game, s.run)!;
      if (is !== null) expect(now.key).toBe(is);
      const { title } = story.scenes.find((x) => x.key === now.key)!;
      expect(nameOf(s)).toBe(title);
      for (const l of legalActions(game, s).filter((x) => x.action.t === "mech" && x.action.payload.startsWith("road:"))) expect([l.key, nameOf(act(s, l.action))]).toEqual([l.key, title]);
    }
  });
});

// The one the train had come to was taken for one behind it, so the Wreck of the 602 stood twice on a line that dealt it twice.
describe("nothing comes twice in a run", () => {
  it("a stop dealt what she has met already is another, as the train stands at it", () => {
    for (const key of EVENT_KEYS.filter((k) => EVENTS[k].after === undefined)) {
      const s = standing("unknown", { act: EVENTS[key].act, stands: key, train: { road: { met: [`${key}/on`] } } });
      expect([key, stopNow(game, s.run)?.key]).not.toEqual([key, key]);
    }
  });
});

describe("no line is said that a run has made false", () => {
  it("the Devil's own lines turn on whether she has done business with him", () => {
    const row = story.scenes.find((s) => s.key === "a2-mid")!.day - 1;
    const shown = (billed: boolean): string => {
      const run = { ...initialRun(game, { seed: seed(1), difficulty: "regular" }), act: 2 as const, day: row + 1 };
      return JSON.stringify(dayScenes(game, { ...run, flags: billed ? [BILLED] : [] }, []));
    };
    expect([shown(true).includes("I'll tear your bill up"), shown(false).includes("I'll tear your bill up")]).toEqual([true, false]);
    // As Act 3 opens he has collected, or there was nothing to collect.
    const act3 = game.content.acts[2]!.opening!;
    const says = (billed: boolean): string => JSON.stringify(act3.map((slot) => slot.find((p) => p.when.every((c) => c.cond !== "flag" || c.set === billed))));
    expect([says(true).includes("his bill of sale on them"), says(false).includes("his bill of sale on them")]).toEqual([true, false]);
  });

  it("a rider come to twice does not meet her twice", () => {
    const first = standing("pickup", { act: 1 });
    const [a, b] = stopNow(game, first.run)!.ways.map((w) => w.payload.slice("road:".length)) as [string, string];
    const shown = (s: GameState): string[] => (mapView(game, s.run)?.scenes ?? []).map((x) => x.id);
    expect(stopNow(game, first.run)!.scenes).toEqual([`ride/${a}`, `ride/${b}`]);
    const again = standing("pickup", { act: 1, train: { riders: [a], road: { left: [b] } } });
    expect(shown(again)).toHaveLength(1);
    expect(shown(again)).not.toContain(`ride/${b}`);
  });
});
