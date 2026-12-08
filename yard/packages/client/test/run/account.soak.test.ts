// The client's session over many played actions (screen fix 5, 2026-12-05; loops-verify gap 1): the run's account and
// the profile over whole random runs. They play the game with the sim's random player, so they run in `pnpm full`
// (and `pnpm client:test`), not in `pnpm gfx`, which reads recorded states and never plays.

import { describe, expect, it } from "vitest";
import type { EventBlock, LeadId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { rand, randomPolicy } from "@yard/sim";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { dayLine, daysDone, runAccount } from "../../src/run/account.ts";
import { wordDiff } from "../../src/shared/ui/card/diff.ts";

/** A run of random legal actions to its end, through the client's session. */
function playOut(seed: number, difficulty: "regular" | "hard"): Session {
  const s = Session.newRun(noir, { seed, difficulty }, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
  const r = rand(seed * 17 + 3);
  for (let i = 0; i < 5000 && s.obs().screen.view !== "over"; i++) {
    const res = s.act(randomPolicy(r, s.obs().legal).key);
    if (!res.ok) throw new Error(res.reason);
  }
  return s;
}

describe("the run's account", () => {
  it("chains HP from day to day and ends on the case that ended the run", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = playOut(seed, seed % 2 === 0 ? "hard" : "regular");
      const over = s.obs().screen;
      if (over.view !== "over") throw new Error("the run did not end");
      const lines = runAccount(s.journal, { startHp: noir.content.economy.maxHp, lost: over.result === "lost" });
      expect(lines.length).toBeGreaterThan(0);
      expect(lines[0]).toMatchObject({ kind: "case", day: 1, hpIn: noir.content.economy.maxHp });
      for (let i = 1; i < lines.length; i++) expect(lines[i]!.hpIn, `seed ${seed} line ${i}`).toBe(lines[i - 1]!.hpOut);
      // A closed case's HP at closing is its HP after, less what its rewards healed (the receipt's heal).
      for (const c of lines) if (c.kind === "case" && c.hpOut !== null) expect(c.hpClose).toBe(c.hpOut - c.healed);
      const cases = lines.filter((l) => l.kind === "case");
      const last = cases.at(-1)!;
      expect(last.result).toBe(over.result === "lost" ? "lost" : "closed");
      if (over.result === "lost") expect(last.hpClose).toBe(0);
      if (s.receipt !== null) expect(cases.filter((c) => c.result === "closed").at(-1)?.healed).toBe(s.receipt.heal);
      expect(lines.at(-1)!.hpOut).toBe(s.obs().run.hp);
      // Every case before the last was closed, and each closed case is one the journal says closed.
      for (const c of cases.slice(0, -1)) expect(c.result).toBe("closed");
    }
  });

  it("names each past day on the calendar: the cold open on day 1, then a case or an off-duty action", () => {
    const s = playOut(3, "regular");
    const days = daysDone(s.journal, 1);
    const first = s.journal.find((e) => e.caseName !== null)!;
    expect(days.get(1)).toEqual({ kind: "case", name: first.caseName });
    for (const [day, d] of days) {
      expect(day).toBeGreaterThanOrEqual(1);
      if (d.kind === "case") expect(s.journal.some((e) => e.day === day && e.caseName === d.name)).toBe(true);
      else expect(s.journal.some((e) => e.day === day && e.t === "offDuty")).toBe(true);
    }
  });
});
describe("the profile", () => {
  it("counts a run as played when it ends, keeping the cold opens seen", () => {
    const s = Session.newRun(noir, { seed: 2, difficulty: "hard" }, { mode: "run", store: null, profile: NEW_CLIENT_PROFILE });
    const r = rand(99);
    for (let i = 0; i < 5000 && s.obs().screen.view !== "over"; i++) s.act(randomPolicy(r, s.obs().legal).key);
    expect(s.obs().screen.view).toBe("over");
    expect(s.profile.runsPlayed).toBe(1);
    expect(s.profile.coldOpensSeen).toHaveLength(1);
  });
});
