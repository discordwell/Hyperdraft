// The run screens' readings of the journal and the step (SPEC §7.1, §7.5,
// §7.8), checked on real runs played through the client's session: the
// account's days chain HP from one to the next and end on the case that
// killed the run; the calendar names each past day; the day line words every
// way a lead leaves; Study's diff marks only what the upgrade changed.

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

describe("the day line", () => {
  const lead = (why: "vanish" | "sour" | "consequence" | "pushedOut" | "closedRoute" | "followed", id: string, title: string): EventBlock => ({
    block: "day",
    label: "act 1 day 5",
    children: [{ e: "leadGone", lead: id as LeadId, title, why }],
  });

  it("words each way a lead leaves, and leaves out a followed one", () => {
    const consequence = Object.values(noir.content.leads).find((l) => l.cold.cold === "consequence")!;
    const says = consequence.cold.cold === "consequence" ? consequence.cold.says : "";
    const events = [
      lead("vanish", "a", "The Gray Homburg"),
      lead("sour", "b", "Big Sal's Back Office"),
      lead("consequence", consequence.id, consequence.title),
      lead("pushedOut", "c", "Ninth Street Shakedown"),
      lead("closedRoute", "d", "Her Employer's Letter"),
      lead("followed", "e", "Chalk on the Water Tower"),
    ];
    expect(dayLine(events, noir.content).map((n) => `${n.title} ${n.line}`)).toEqual([
      "The Gray Homburg went cold.",
      "Big Sal's Back Office went sour: it is back, harder, and pays no card.",
      `${consequence.title} went cold: ${says.replace(/\.$/, "")}.`,
      "Ninth Street Shakedown was taken off the board.",
      "Her Employer's Letter has no case left to lead to.",
    ]);
    expect(dayLine(events, noir.content).map((n) => n.why)).toEqual(["vanish", "sour", "consequence", "pushedOut", "closedRoute"]);
  });
});

describe("Study's diff", () => {
  const show = (a: string, b: string) => wordDiff(a, b).map((p) => (p.kind === "same" ? p.text : p.kind === "old" ? `-[${p.text}]` : `+[${p.text}]`)).join(" ");

  it("strikes a changed number with the new one beside it, and nothing else", () => {
    expect(show("Deal 6 damage.", "Deal 9 damage.")).toBe("Deal -[6] +[9] damage.");
    expect(show("Deal 4 damage. Gain 4 Block.", "Deal 6 damage. Gain 6 Block.")).toBe("Deal -[4] +[6] damage. Gain -[4] +[6] Block.");
  });

  it("marks inserted words without marking the words after them", () => {
    expect(show("Gain 1 energy. Drink.", "Gain 1 energy. Draw 1 card. Drink.")).toBe("Gain 1 energy. +[Draw 1 card.] Drink.");
  });

  it("keeps every word of both texts, in order", () => {
    const parts = wordDiff("Scry 3. Draw 1 card.", "Scry 4. Draw 1 card.");
    expect(parts.filter((p) => p.kind !== "old").map((p) => p.text).join(" ")).toBe("Scry 4. Draw 1 card.");
    expect(parts.filter((p) => p.kind !== "new").map((p) => p.text).join(" ")).toBe("Scry 3. Draw 1 card.");
  });
});

describe("the profile", () => {
  // Regression (2026-12-03): a cold open counted as seen only when a run ended, so a run abandoned for a new one dealt the same cold open again.
  it("records the cold open as seen when a run starts, so the next new run deals another", () => {
    const first = Session.newRun(noir, { seed: 11, difficulty: "regular" }, { mode: "run", store: null, profile: NEW_CLIENT_PROFILE });
    const open = first.profile.coldOpensSeen;
    expect(open).toHaveLength(1);
    const second = Session.newRun(noir, { seed: 12, difficulty: "regular" }, { mode: "run", store: null, profile: first.profile });
    expect(second.profile.coldOpensSeen).toHaveLength(2);
    expect(second.profile.coldOpensSeen[1]).not.toBe(open[0]);
    expect(second.profile.runsPlayed).toBe(0);
  });

  it("counts a run as played when it ends, keeping the cold opens seen", () => {
    const s = Session.newRun(noir, { seed: 2, difficulty: "hard" }, { mode: "run", store: null, profile: NEW_CLIENT_PROFILE });
    const r = rand(99);
    for (let i = 0; i < 5000 && s.obs().screen.view !== "over"; i++) s.act(randomPolicy(r, s.obs().legal).key);
    expect(s.obs().screen.view).toBe("over");
    expect(s.profile.runsPlayed).toBe(1);
    expect(s.profile.coldOpensSeen).toHaveLength(1);
  });
});
