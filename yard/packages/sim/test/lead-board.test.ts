// The lead board (act1-rulings item 18, 2026-12-04): two texts of one case shared the board on a fifth of board days,
// and with ten pool texts for five cases the act's draws never ran dry, so its street cases were almost never offered.
// Rule 149 now draws no lead whose case is already on the board, and gives the day a street lead in its place.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { leadDef } from "@yard/core";
import { makeBot, newStats, parseFlags, playMeasuredRun, seedsOf, splitFlags } from "../src/index.ts";

const casesOf = (id: string): string[] => {
  const d = leadDef(noir.content, id as never);
  return d.target.kind === "case" ? [d.target.case] : d.target.routes.map((r) => r.case);
};

describe("rule 149 over whole runs", () => {
  const bot = makeBot(noir, parseFlags(splitFlags("--bot greedy")).spec);
  let boards = 0;
  let twice = 0;
  let withStreet = 0;
  const runs = seedsOf("dev", 40);
  for (const sd of runs) {
    let street = false;
    playMeasuredRun(noir, sd, bot, newStats(), {
      difficulty: "regular",
      cap: 20_000,
      tier0: "off",
      onStep: (s) => {
        const leads = s.after.run.leads.map((l) => l.lead as string);
        const cases = leads.flatMap(casesOf);
        boards++;
        if (new Set(cases).size < cases.length) twice++;
        if (leads.some((l) => leadDef(noir.content, l as never).kind === "street")) street = true;
      },
    });
    if (street) withStreet++;
  }

  it("never puts two leads to one case on the board", () => {
    expect(boards).toBeGreaterThan(1000);
    expect(twice).toBe(0);
  });

  it("offers a street lead in most runs", () => {
    expect(withStreet).toBeGreaterThan(runs.length / 2);
  });
});
