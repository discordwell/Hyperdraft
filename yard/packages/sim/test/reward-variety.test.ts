import { expect, it } from "vitest";
import type { CardPick } from "../src/players.ts";
import { rewardLines } from "../src/reward-variety.ts";

const offer = (day: number, names: string[], pick: number | null, upgraded = false): CardPick => ({
  day, hp: 50, after: day === 6 ? "boss" : "normal", deck: [["starter", false]],
  options: names.map(name => [name, upgraded]), pick,
});
const run = (seed: number, result: "won" | "lost", ...picks: CardPick[]) => ({ fightRun: { seed, result, picks } });

it("remembers skipped and upgraded offers across acts, counting bonus rewards on the boss day", () => {
  const lines = rewardLines([run(1, "won",
    offer(1, ["a", "b"], null), offer(6, ["a", "c"], 1),
    offer(6, ["b", "c"], 1, true), offer(1, ["a", "b"], 0, true),
  )]);
  expect(lines[0]).toContain("3.00 distinct in 8.00 slots, 2.00 distinct in 3.00 picks");
  expect(lines[1]).toContain("Act 1 1/3, Act 2 1/1");
  expect(lines[2]).toBe("Most common nonstarter picks in wins  a 1/1, c 1/1.");
});

it("counts a pick once per winning run and excludes the starter deck and losing picks", () => {
  const lines = rewardLines([
    run(1, "won", offer(1, ["a"], 0), offer(2, ["a"], 0), offer(3, ["b"], 0)),
    run(2, "won", offer(1, ["a"], 0)), run(3, "lost", offer(1, ["d"], 0)),
  ]);
  expect(lines[2]).toContain("a 2/2, b 1/2.");
  expect(lines[2]).toContain("66.7% of other wins");
});

it("compares matching starts only and distinguishes no reward from an entirely repeated offer", () => {
  const a = [run(1, "lost", offer(1, [], null)), run(2, "won", offer(1, ["outside"], 0))];
  const b = [run(1, "won", offer(1, ["a"], null))];
  const lines = rewardLines(a, b);
  expect(lines[0]).toBe("A  No card rewards offered (n=1).");
  expect(lines[1]).toContain("0.00 distinct in 0.00 picks");
  expect(lines[2]).toContain("Act 1 0/1");
  expect(lines).toHaveLength(3);
  expect(rewardLines(a, [])).toEqual(["No shared seeds for reward comparison."]);
});
