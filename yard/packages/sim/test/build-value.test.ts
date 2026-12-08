// The build model (src/build-value.ts, tune-fights 2026-12-06): a build's bench value read off the build, and the
// labels' bench read from their rollouts' builds at fit time (withBuildValue).

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { BenchBuild, BuildRow, FitLabel } from "../src/index.ts";
import { RUN_POLICY, benchMean, buildFeatures, buildValue, fitBuildModel, labelValues, withBuildValue } from "../src/index.ts";

const starter: BenchBuild = { deck: noir.content.starterDeck.map((c) => [c, false] as const), relics: [] };
const upgradedN = (n: number): BenchBuild => ({ deck: starter.deck.map(([c], i) => [c, i < n] as const), relics: [] });

describe("the build model", () => {
  it("reads a dead run as every bench fight lost, and adds each relic's measured gain", () => {
    const m = fitBuildModel(noir, [0, 2, 4, 6].map((n) => ({ build: upgradedN(n), value: -30 + n })), RUN_POLICY.rates, { umbrella: 3 }, 1, "test");
    expect(buildValue(noir, m, null)).toBe(benchMean(null));
    const plain = buildValue(noir, m, upgradedN(2));
    expect(buildValue(noir, m, { ...upgradedN(2), relics: ["umbrella"] })).toBeCloseTo(plain + 3, 9);
    expect(buildValue(noir, m, { ...upgradedN(2), relics: ["no_such_relic"] })).toBeCloseTo(plain, 9);
  });

  it("follows the bench where builds differ: more upgrades read higher when the bench says so, and the relic's gain is taken off before the fit", () => {
    const rows: BuildRow[] = [];
    for (let n = 0; n <= 8; n++) rows.push({ build: upgradedN(n), value: -40 + 2 * n }, { build: { ...upgradedN(n), relics: ["umbrella"] }, value: -40 + 2 * n + 5 });
    const m = fitBuildModel(noir, rows, RUN_POLICY.rates, { umbrella: 5 }, 0.001, "test");
    for (const r of rows) expect(buildValue(noir, m, r.build)).toBeCloseTo(r.value, 1);
    expect(buildFeatures(noir, upgradedN(3), RUN_POLICY.rates)["upgraded"]).toBe(3);
  });

  it("values a label's rollouts by their builds, and refuses a label with none", () => {
    const m = fitBuildModel(noir, [0, 4, 8].map((n) => ({ build: upgradedN(n), value: -30 + n })), RUN_POLICY.rates, {}, 0.001, "test");
    const label = (ends?: (BenchBuild | null)[]): FitLabel => ({
      seed: 1, act: 1, day: 3, kind: "card", obs: {} as never,
      options: [{ key: "a" as never, values: [-10, -12], deaths: 1, ...(ends === undefined ? {} : { ends }) }, { key: "b" as never, values: [-11, -11], deaths: 0, ...(ends === undefined ? {} : { ends }) }],
    });
    const [valued] = withBuildValue(noir, [label([upgradedN(4), null])], m);
    const o = valued!.options[0]!;
    expect(o.bench![0]).toBeCloseTo(-26, 2);
    expect(o.bench![1]).toBe(benchMean(null));
    expect(labelValues(o, 1)[0]).toBeCloseTo(-10 + 8 * -26, 1);
    expect(() => withBuildValue(noir, [label()], m)).toThrow(/no rollout builds/);
  });
});
