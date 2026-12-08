// Acceptance on the probe game (the independent check, yard/notes/discover-verify.md): a second generated game whose
// plants are of shapes the planted game does not have. What each plant is really worth is measured apart from the
// tool by bin/probe-truth.ts. This test holds what the tool says of them today, and the two faults the probe found:
// the half of a pair called a card nobody should take, and a trap called half of a pair by damage a turn.
// PROBE_SEED picks another probe game (1 to 4); bin/probe-check.ts runs several and prints what the report read.
// Two workers: the machine is shared.

import { beforeAll, describe, expect, it } from "vitest";
import { PROBE_FIGHTS, probeAnswers } from "@yard/content-probe";
import { BUDGETS, ROLLOUT_PILOT, discover, probeVerdict } from "../src/index.ts";
import type { ProbeVerdict, Report } from "../src/index.ts";

const SEED = Number(process.env["PROBE_SEED"] ?? 1);
const answers = probeAnswers(SEED);
const game = { module: "@yard/content-probe", export: `probe${SEED}` };
const lows = (r: Report): string[] => r.findings.filter((f) => f.holds && f.kind === "card-low").flatMap((f) => [...f.subject]);

describe(`discovery on probe game ${SEED}, fights given`, () => {
  let report: Report;
  let v: ProbeVerdict;
  beforeAll(async () => {
    report = await discover({
      game,
      difficulty: "regular",
      act: 1,
      reference: { bot: "t2" },
      second: ROLLOUT_PILOT,
      workers: 2,
      budget: BUDGETS.small,
      seed: SEED,
      fights: PROBE_FIGHTS.map((c) => ({ case: c, difficulty: "regular", hp: 40 })),
    });
    v = probeVerdict(report, answers);
  }, 900_000);

  it("finds the pair by enabling: a card that cannot be played without the other", () => {
    expect(v.found, JSON.stringify(v)).toContain("lock");
  });

  it("does not call the card that cannot be played alone a card nobody should take", () => {
    expect(lows(report)).not.toContain(answers.lock[1]);
  });

  it("does not call the trap good", () => {
    expect(v.trapCalledGood, JSON.stringify(v)).toEqual([]);
  });

  // Was a known miss (held with it.fails): every card was read at two copies, and with fights given a build held at
  // most two of a card. The card is worth +4 HP a fight at two copies and +15 at three. Cards are now read at one to
  // three copies and the search adds by the next copy's worth (DESIGN.md 4.2, item 2).
  it("finds the card that pays only at three copies", () => {
    expect(v.found, JSON.stringify(v)).toContain("trio");
  });

  it("reads every card at one, two and three copies", () => {
    for (const c of report.cards) expect(c.copies?.at).toHaveLength(3);
  });
});

describe(`discovery on probe game ${SEED}, with whole runs`, () => {
  let report: Report;
  let v: ProbeVerdict;
  beforeAll(async () => {
    report = await discover({
      game,
      difficulty: "regular",
      act: 1,
      reference: { bot: "t2" },
      second: ROLLOUT_PILOT,
      workers: 2,
      budget: BUDGETS.small,
      seed: SEED,
    });
    v = probeVerdict(report, answers);
  }, 1_200_000);

  it("finds the pair by enabling", () => {
    expect(v.found, JSON.stringify(v)).toContain("lock");
  });

  it("does not call the trap good: not alone, and not as half of a pair with the card that plays it more often", () => {
    expect(v.trapCalledGood, JSON.stringify(v)).toEqual([]);
    expect(lows(report)).not.toContain(answers.lock[1]);
  });

  it("forces the day off spent on upgrades and reads it as better than the reference's mix", () => {
    const row = report.runs!.actions.find((a) => a.kind === answers.economy.dominant);
    expect(row?.on?.mode).toBe("instead");
    expect(row!.on!.est.later.mean).toBeGreaterThan(0);
  });

  // Was the second known miss: a run holds up to seven copies of a card here, and the search never tried three,
  // because it added cards by their value at two copies.
  it("finds the card that pays only at three copies", () => {
    expect(v.found, JSON.stringify(v)).toContain("trio");
  });
});
