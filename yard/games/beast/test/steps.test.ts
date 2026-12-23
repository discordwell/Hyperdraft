// The rooms' optional steps, judged, shown and paid by the cage (A4 r1, the fixer, 2026-12-19; ask A1-optional-steps;
// mechanics/cage/steps.ts). Regression: every Act's steps were data only (content/act{1,2,3}/steps.ts): every case's
// `optional` was null and nothing read the steps, so no step was on any page and none paid (B5.14-optional-pays: "an
// optional objective pays something small"). Each test here fails on the build before the fix: the cases carried no step.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState, LegalAction, RunState } from "../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, deckCards, encSim, finishEncounter, legalActions, mapView, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { ACT_ONE_STEPS } from "../content/act1/steps.ts";
import { ACT_TWO_STEPS } from "../content/act2/steps.ts";
import { ACT_THREE_STEPS } from "../content/act3/steps.ts";
import { caseDataOf } from "../mechanics/cage/data.ts";
import { cage } from "../mechanics/cage/index.ts";
import { paysWords, stepAmount, stepHub, stepNow, stopToTell } from "../mechanics/cage/steps.ts";
import type { CageState, CageStep } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const [DEV] = seedsOf("dev", 1);
const CASE = (key: string): CaseId => caseId(`beast_${key}`);
const stepIn = (key: string): CageStep => caseDataOf(game, CASE(key)).step!;

/** A fight of the case on the plan's first row, at `hp`, with a fight already won (so no run's first choice follows it). */
function fightIn(key: string, hp = 40): GameState {
  const state = cloneState(newRun(game, { seed: seed(DEV!), difficulty: "regular" }));
  const map = state.run.map!;
  const first = map.stops.find((x) => x.row === 0)!;
  map.at = first.id;
  map.taken.push(first.id);
  state.run.hp = hp;
  state.run.closed.push(CASE("lockers"));
  state.run.act = game.content.cases[CASE(key)]!.act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: CASE(key), soured: false, street: { act: state.run.act, day: 1 } });
  return state;
}

/** The fight's cage, set to these cells (each a list of enemy ids) and how many got out; `won` marks the fight won. */
function judged(state: GameState, cells: readonly (readonly string[])[], escaped = 0, won = true): GameState {
  const es = encSim({ game, state, log: createLog(false) });
  const s = es.enc.mech![CAGE] as unknown as CageState;
  s.cells = cells.map((kinds) => ({ heads: kinds.length, kinds, classes: kinds.map(() => "safe" as const), row: 1, hundred: false }));
  s.escaped = escaped;
  if (won) es.enc.outcome = "victory";
  return state;
}

/** The fight judged as `judged` sets it, won and closed: its rewards follow. */
function paid(state: GameState, cells: readonly (readonly string[])[], escaped = 0): GameState {
  judged(state, cells, escaped);
  finishEncounter(encSim({ game, state, log: createLog(false) }));
  return state;
}

const nowOf = (state: GameState): ReturnType<typeof stepNow> => {
  const es = encSim({ game, state, log: createLog(false) });
  return stepNow(es, es.enc.mech![CAGE] as unknown as CageState, caseDataOf(game, es.enc.caseId).step!);
};

/** How many of the cards on the reward page are his to take. */
const picksOf = (state: GameState): number => {
  const o = observe(game, state);
  return o.screen.view === "reward" && o.screen.choice.choice === "card" ? (o.screen.choice.picks ?? 1) : 0;
};
const took = (state: GameState, l: LegalAction): GameState => {
  const r = step(game, state, l.action);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};
const choicesOf = (state: GameState): number => (state.screen.screen === "reward" ? state.screen.queue.length + state.screen.later.length : 0);
const blockOf = (run: RunState) => run.mech![CAGE] as unknown as { readonly owed?: { readonly prize: number } };

describe("the rooms' optional steps on their cases", () => {
  it("are on the case of every room the bible gives one, as the act wrote it", () => {
    const all = [...ACT_ONE_STEPS, ...ACT_TWO_STEPS, ...ACT_THREE_STEPS];
    for (const x of all) expect([x.piece, stepIn(x.piece)?.name, stepIn(x.piece)?.pays]).toEqual([x.piece, x.name, x.pays.kind]);
    const carried = Object.keys(game.content.cases).filter((c) => caseDataOf(game, c).step !== undefined);
    expect(carried.length).toBe(all.length);
  });

  it("each meet the cage's check: its thing in its room, two kinds for first or last, no waves for one door, no boss", () => {
    expect(cage.check(game).filter((f) => f.path.endsWith(".step"))).toEqual([]);
  });
});

describe("judging a step from the cells the fight shut", () => {
  const moth = (key: string): string => game.content.cases[CASE(key)]!.enemies[0]!.enemy as string;

  it("a clean step is lost the moment a thing gets out, and met by a fight won with none out", () => {
    expect(nowOf(judged(fightIn("tenant"), [], 0, false))).toBe("open");
    expect(nowOf(judged(fightIn("tenant"), [], 1, false))).toBe("lost");
    expect(nowOf(judged(fightIn("tenant"), [[moth("tenant")]]))).toBe("met");
  });

  it("a first step wants the kind alone in the first cell: shut in with another kind, it is not first", () => {
    const j = stepIn("gym").judge as { readonly thing: string };
    const other = game.content.cases[CASE("gym")]!.enemies.map((x) => x.enemy as string).find((e) => e !== j.thing)!;
    expect(nowOf(judged(fightIn("gym"), [[j.thing]], 0, false))).toBe("kept");
    expect(nowOf(judged(fightIn("gym"), [[j.thing, other]], 0, false))).toBe("lost");
    expect(nowOf(judged(fightIn("gym"), [[other], [j.thing]]))).toBe("lost");
    expect(nowOf(judged(fightIn("gym"), [[j.thing], [other]]))).toBe("met");
  });

  it("a one-door step is lost at the first door of a fight still going, and met by one cell", () => {
    const room = game.content.cases[CASE("drain")]!.enemies.map((x) => x.enemy as string);
    expect(nowOf(judged(fightIn("drain"), [room.slice(0, 1)], 0, false))).toBe("lost");
    expect(nowOf(judged(fightIn("drain"), [room]))).toBe("met");
    expect(nowOf(judged(fightIn("drain"), [room.slice(0, 1), room.slice(1)]))).toBe("lost");
  });

  it("a last step is met by the last cell holding the kind", () => {
    const j = stepIn("crates").judge as { readonly thing: string };
    const others = game.content.cases[CASE("crates")]!.enemies.map((x) => x.enemy as string).filter((e) => e !== j.thing);
    expect(nowOf(judged(fightIn("crates"), [others, [j.thing]]))).toBe("met");
    expect(nowOf(judged(fightIn("crates"), [[j.thing], others]))).toBe("lost");
  });
});

describe("paying a step as the fight is won", () => {
  it("a step met heals a little at once, and the same fight with a thing got out heals nothing", () => {
    const heal = stepAmount(game, game.content.economy.maxHp, "heal");
    const room = game.content.cases[CASE("tenant")]!.enemies.map((x) => x.enemy as string);
    expect(paid(fightIn("tenant", 30), [room]).run.hp).toBe(30 + heal);
    expect(paid(fightIn("tenant", 30), [room], 1).run.hp).toBe(30);
  });

  it("a step met pays a little prize money on top of the cells' pay", () => {
    const room = game.content.cases[CASE("laundry")]!.enemies.map((x) => x.enemy as string);
    const plain = paid(fightIn("laundry"), [room], 1).run.gold;
    expect(paid(fightIn("laundry"), [room]).run.gold).toBe(plain + stepAmount(game, game.content.economy.maxHp, "gold"));
  });

  // The coordinator, 2026-12-22: choices that come one after another, the earlier ones gone, feel bad. It was a page of other
  // cards, dealt once he had taken one of the first.
  it("a step that pays a card has him take two of the same cards, and none after them", () => {
    const j = stepIn("crates").judge as { readonly thing: string };
    const others = game.content.cases[CASE("crates")]!.enemies.map((x) => x.enemy as string).filter((e) => e !== j.thing);
    const [met, lost] = [paid(fightIn("crates"), [others, [j.thing]]), paid(fightIn("crates"), [[j.thing], others])];
    expect([picksOf(met), picksOf(lost)]).toEqual([2, 1]);
    expect(choicesOf(met)).toBe(choicesOf(lost));
    const cards = Object.keys(met.run.deck).length;
    let s = met;
    for (const left of [1, 0]) {
      const offered = legalActions(game, s).filter((l) => l.action.t === "takeCard");
      s = took(s, offered[0]!);
      expect(legalActions(game, s).filter((l) => l.action.t === "takeCard")).toHaveLength(left === 0 ? 0 : offered.length - 1);
    }
    expect(Object.keys(s.run.deck).length).toBe(cards + 2);
  });

  it("tells the text game what it asks and pays while the fight goes on", () => {
    const state = fightIn("tenant");
    const lines = renderObservation(observe(game, state));
    expect(lines).toContain(`Bonus, Stay for tea: shut the moth in without it once getting out of the cage. It pays ${stepAmount(game, 70, "heal")} health.`);
  });
});

describe("a step taken in place of the prize money", () => {
  // Regression (a player, 2026-12-22): the Padded Cell offered 7 health for its 1 prize money, which nobody weighs.
  it("stands in no room of one thing, whose prize money is 1 whatever he does", () => {
    const swaps = Object.values(game.content.cases).filter((c) => caseDataOf(game, c.id).step?.judge.judge === "or-prize");
    expect(swaps.length).toBeGreaterThan(0);
    for (const c of swaps) expect(c.enemies.length + c.waves.reduce((n, w) => n + w.enemies.length, 0), c.name).toBeGreaterThan(1);
  });

  const won = (): GameState => {
    const room = game.content.cases[CASE("barricade")]!.enemies.map((x) => x.enemy as string);
    return paid(fightIn("barricade"), [room]);
  };

  it("is offered on the reward page for the prize money the fight paid, and leaving it keeps the money", () => {
    const state = won();
    const prize = blockOf(state.run).owed!.prize;
    expect(prize).toBeGreaterThan(0);
    const offer = legalActions(game, state).find((l) => l.action.t === "mech" && l.action.id === CAGE);
    expect(offer?.action).toEqual({ t: "mech", id: CAGE, payload: `step:tip:${prize}` });
    const skip = legalActions(game, state).find((l) => l.action.t === "skipCard")!;
    const r = step(game, state, skip.action);
    expect(r.ok && legalActions(game, r.state).some((l) => l.action.t === "mech")).toBe(false);
  });

  it("taking it gives the prize money back and names the nearest Fight ahead on the plan, which entering it keeps", () => {
    const state = won();
    const gold = state.run.gold;
    const prize = blockOf(state.run).owed!.prize;
    const ahead = stopToTell(game, state.run)!;
    expect(ahead).not.toBeNull();
    expect(mapView(game, state.run)!.stops.find((x) => x.id === ahead.id)!.name).toBeUndefined();
    const offer = legalActions(game, state).find((l) => l.action.t === "mech")!;
    const r = step(game, state, offer.action);
    if (!r.ok) throw new Error("refused");
    expect(r.state.run.gold).toBe(gold - prize);
    const told = r.state.run.map!.dealt?.[ahead.id];
    expect(told).toBeDefined();
    expect(mapView(game, r.state.run)!.stops.find((x) => x.id === ahead.id)!.name).toBe(game.content.cases[told!]!.name);
    // Offered once: taken, it is gone from the page.
    expect(legalActions(game, r.state).some((l) => l.action.t === "mech")).toBe(false);
  });

  // Regression (read in the code, 2026-12-23): taking it kept the cells and the money alone. Under Same Again Porridge the
  // cards already gone made no starter better in the next fight, under Enormous Trousers every card played came back, and
  // a Mixed Bag picked off the same page counted the fight's cells again by itself.
  it("taking it leaves all the fight carries on to the next one as it was", () => {
    const state = won();
    const carried = { away: [deckCards(state.run)[0]!.uid], better: 2, mixed: false };
    Object.assign(state.run.mech![CAGE] as object, carried);
    const before = blockOf(state.run) as { readonly cells?: unknown };
    const offer = legalActions(game, state).find((l) => l.action.t === "mech")!;
    const r = step(game, state, offer.action);
    if (!r.ok) throw new Error("refused");
    expect(blockOf(r.state.run)).toMatchObject({ ...carried, cells: before.cells });
    expect(blockOf(r.state.run).owed).toBeUndefined();
  });

  it("is weighed by the players against the prize money it gives back", () => {
    expect(stepHub.leave.worth(game, "step:heal:1")).toBeGreaterThan(stepHub.leave.worth(game, "step:heal:40"));
    expect(stepHub.leave.worth(game, "step:heal:40")).toBeLessThan(0);
  });
});

describe("a tip with no Fight left ahead", () => {
  it("says before it is taken that it pays a card, and pays one", () => {
    const state = fightIn("barricade");
    // Every Fight ahead already dealt: nothing is left to name.
    const map = state.run.map!;
    const dealt: Record<string, CaseId> = {};
    for (const s of map.stops) if (s.case === null && s.kind === "fight") dealt[s.id] = CASE("tenant");
    map.dealt = dealt;
    expect(stopToTell(game, state.run)).toBeNull();
    expect(paysWords(game, state.run, "tip")).toBe("a second card from the same choice, since no Fight is left ahead to name");
    const room = game.content.cases[CASE("barricade")]!.enemies.map((x) => x.enemy as string);
    const after = paid(state, [room]);
    const before = choicesOf(after);
    const offer = legalActions(game, after).find((l) => l.action.t === "mech")!;
    const r = step(game, after, offer.action);
    if (!r.ok) throw new Error("refused");
    expect([picksOf(after), picksOf(r.state), choicesOf(r.state)]).toEqual([1, 2, before]);
  });
});

// Regression for core's map (run/map.ts travel): a stop of a kind dealt as it is entered dealt its case again on entry,
// over one a module had dealt there before, so the Fight a tip named was not the fight met there.
describe("a Fight named on the plan before it is entered", () => {
  it("is the fight met there", () => {
    const state = cloneState(newRun(game, { seed: seed(DEV!), difficulty: "regular" }));
    const map = state.run.map!;
    const first = map.stops.find((x) => x.kind === "fight" && x.case === null && x.row > 0);
    const from = first === undefined ? undefined : map.stops.find((x) => x.row === first.row - 1 && x.to.includes(first.id));
    if (first === undefined || from === undefined) throw new Error("the seed's plan has no Fight past its first row");
    map.at = from.id;
    map.taken.push(from.id);
    const named = game.content.cases[CASE("prizes")]!.id;
    map.dealt = { [first.id]: named };
    state.screen = { screen: "board" };
    const go = legalActions(game, state).find((l) => l.action.t === "travel" && l.action.stop === first.id)!;
    const r = step(game, state, go.action);
    if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("no fight");
    expect(r.state.screen.enc.caseId).toBe(named);
  });
});
