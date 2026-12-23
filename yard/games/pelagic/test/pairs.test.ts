// The other half of a pair (content/pairs.ts) in the offers: likelier for a run that held one half as the act began, on a
// page, at a hard fight and in the shop; and a run that holds none is offered what it always was. All through core's rolls.

import { describe, expect, it } from "vitest";
import type { Game, GameState, RewardChoice, RunState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, createLog, newRun, nextChoice, relicId, rngKeys, rollCardOffer, rollFenceStock, seed, settleRun } from "../../../packages/core/src/index.ts";
import { DECK_CARDS, game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { SLICE_KEEPSAKES } from "../content/keepsakes.ts";
import { STOP } from "../content/keys.ts";
import { PAIRS } from "../content/pairs.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { askedFor } from "../mechanics/fall/pairs.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { id, taking, tuned } from "./helpers/run.ts";

const APART = tuned({ pairs: [] });
const RUNS = 600;
/** A thing that weighs three times is shown a little less than three times as often, for more than one is drawn. */
const MORE = (2 / 3) * fallTuning(game).offers.other;

type Has = { readonly cards?: readonly string[]; readonly keepsakes?: readonly string[] };
/** A run that has these as Act 2 begins, on a stop of this kind there. */
function begun(g: Game, n: number, has: Has, kind: string = STOP.hard): GameState {
  const state = taking(g, newRun(g, { seed: seed(n), difficulty: "regular" }), has.cards ?? []);
  const { run } = state;
  run.relics.push(...(has.keepsakes ?? []).map((k) => relicId(idOf(k))));
  Object.assign(run, { act: 2, day: 1 });
  settleRun({ game: g, state, log: createLog(false) }, "day");
  const stop = { id: "1a", row: 0, col: 0, kind, case: null, to: [] };
  run.map = { act: 2, stops: [stop], at: stop.id, taken: [stop.id], passed: [] };
  return state;
}

const page = (g: Game, run: RunState): string[] => rollCardOffer(g, structuredClone(run), rngKeys.offer("page" as never), "elite").map((o) => o.card);
const shelf = (g: Game, run: RunState): { readonly cards: string[]; readonly keepsakes: string[] } => {
  const stock = rollFenceStock(g, structuredClone(run));
  return { cards: stock.cards.map((c) => c.offer.card), keepsakes: stock.relics.map((r) => r.relic) };
};
function choice(g: Game, state: GameState, of: "a2-seal" | "boss-2"): string[] {
  const s = structuredClone(state);
  const screen = { screen: "reward" as const, queue: [] as RewardChoice[], later: [{ choice: of === "boss-2" ? ("bossRelic" as const) : ("eliteRelic" as const), key: rngKeys.relic("fight" as never), of: fightId(of) }], followUps: [], bossClosed: false };
  nextChoice({ game: g, state: s, log: createLog(false) }, screen);
  return (screen.queue[0]?.options ?? []) as unknown as string[];
}
const seeds = Array.from({ length: RUNS }, (_, n) => n + 1);
const share = (is: (n: number) => boolean): number => seeds.filter(is).length / RUNS;

describe("the other half of a pair", () => {
  it("is a card or a keepsake of the game, each half another", () => {
    const things = new Set([...Object.keys(DECK_CARDS), ...Object.keys(SLICE_KEEPSAKES)]);
    expect(PAIRS.flat().filter((k) => !things.has(k))).toEqual([]);
    expect(PAIRS.filter(([a, b]) => a === b)).toEqual([]);
  });

  it("is asked for from the act after the one its half was taken in, until she has it", () => {
    const run = begun(game, 1, { keepsakes: ["ambergris"] }).run;
    expect([...askedFor(game, run)]).toEqual(["nine_brains"]);
    const later = structuredClone(run);
    later.relics.push(relicId("message_in_a_bottle"));
    expect([...askedFor(game, later)]).toEqual(["nine_brains"]);
    Object.assign(later, { act: 3 });
    expect([...askedFor(game, later)]).toEqual([]);
    settleRun({ game, state: { ...begun(game, 1, {}), run: later }, log: createLog(false) }, "day");
    expect([...askedFor(game, later)].sort()).toEqual(["nine_brains", "the_bloom"]);
    expect([...askedFor(game, begun(game, 1, { cards: ["nine-brains"], keepsakes: ["ambergris"] }).run)]).toEqual([]);
  });

  it("comes far more often on a page, among a hard fight's keepsakes and in the shop, and not among a boss's", () => {
    const half = seeds.map((n) => begun(game, n, { keepsakes: ["ambergris"] }));
    const card = seeds.map((n) => begun(game, n, { cards: ["nine-brains"] }));
    const none = seeds.map((n) => begun(game, n, {}));
    const [seldom, often] = [none, half].map((all) => share((n) => page(game, all[n - 1]!.run).includes(id("nine-brains"))));
    expect(often!).toBeGreaterThan(MORE * seldom!);
    for (const shown of [(s: GameState) => choice(game, s, "a2-seal"), (s: GameState) => shelf(game, s.run).keepsakes]) {
      const [before, after] = [none, card].map((all) => share((n) => shown(all[n - 1]!).includes("ambergris")));
      expect(after!).toBeGreaterThan(MORE * before!);
      expect(after!).toBeLessThan(0.6);
    }
    for (const n of seeds.slice(0, 100)) {
      const at = begun(game, n, { cards: ["nine-brains"] }, LAST_STOP);
      expect(choice(game, at, "boss-2")).toHaveLength(2);
      expect(choice(game, at, "boss-2")).toEqual(choice(APART, at, "boss-2"));
    }
  });

  it("moves no offer of a run that holds no half", () => {
    for (const n of seeds.slice(0, 300)) {
      const has: Has = { cards: ["krill", "boil-up"], keepsakes: ["rusty-bell"] };
      const [with_, without] = [begun(game, n, has), begun(APART, n, has)];
      expect(with_).toEqual({ ...without, contentHash: with_.contentHash });
      expect(page(game, with_.run)).toEqual(page(APART, with_.run));
      expect(shelf(game, with_.run)).toEqual(shelf(APART, with_.run));
      expect(choice(game, with_, "a2-seal")).toEqual(choice(APART, with_, "a2-seal"));
    }
  });
});
