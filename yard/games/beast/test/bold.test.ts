// The sim's bold player (packages/sim/src/habits.ts) on the Site: what each of its three habits is about here. A Rest
// room is a heal or three pages read; a way on is a Hard fight or an easier room; and the one stop that gives something
// with a catch is a boss's door, whose trophies each carry a price of their own (content/relics.ts).

import { describe, expect, it } from "vitest";
import type { GameState, MapStop, Observation } from "../../../packages/core/src/index.ts";
import { newRun, observe, seed } from "../../../packages/core/src/index.ts";
import { HABITS, crossingAt, makeBot, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";

const [DEV] = seedsOf("dev", 1);
const start = (): GameState => newRun(game, { seed: seed(DEV!), difficulty: "hard" });

/** The run standing on `stop` of act 1's plan at a share of its full health: on the stop's own day, or with its day over. */
function on(stop: MapStop, share: number, over: boolean): GameState {
  const s = start();
  return { ...s, screen: { screen: "board" }, run: { ...s.run, day: stop.row + (over ? 2 : 1), hp: Math.ceil(share * s.run.maxHp), map: { ...s.run.map!, at: stop.id, taken: [stop.id] } } };
}
const pick = (state: GameState): string => makeBot(game, { bot: "greedy", habits: "bold" }).decide(observe(game, state), publicModel(game, state)).key;
const keys = (xs: readonly { readonly key: string }[] | undefined) => (xs ?? []).map((l) => l.key);
const stops = start().run.map!.stops;

describe("the bold player on the Site", () => {
  it("reads three cards their pages at a Rest room, and sleeps only below its share of health", () => {
    const rest = stops.find((s) => s.kind === "rest")!;
    expect(pick(on(rest, HABITS.bold.rest + 0.05, false))).toBe("offDuty:study");
    expect(pick(on(rest, HABITS.bold.rest - 0.05, false))).toBe("offDuty:rest");
  });

  it("goes into a Hard fight where an easier room is open", () => {
    const kind = (id: string) => stops.find((s) => s.id === id)!.kind;
    const fork = stops.find((s) => s.to.some((t) => kind(t) === "hard") && s.to.some((t) => kind(t) !== "hard"))!;
    const key = pick(on(fork, 1, true));
    expect(kind(key.replace("travel:", ""))).toBe("hard");
  });

  it("meets its gift with a catch at a boss's door: the trophies on one side, leaving them on the other", () => {
    const s = start();
    const boss = Object.values(game.content.relics).filter((r) => r.rarity === "boss").slice(0, 3).map((r) => r.id);
    const offer = (choice: "bossRelic" | "eliteRelic"): Observation => observe(game, { ...s, screen: { screen: "reward", queue: [{ choice, options: boss }], later: [], followUps: [], bossClosed: false } } as GameState);
    const at = crossingAt(game, offer("bossRelic"));
    expect([at?.habit, keys(at?.bold), keys(at?.careful)]).toEqual(["gift", boss.map((r) => `takeRelic:${r}`), ["leaveRelic"]]);
    expect(crossingAt(game, offer("eliteRelic"))).toBeNull();
  });
});
