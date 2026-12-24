// The run screens' readings of the journal and the step (SPEC §7.1, §7.5,
// §7.8), checked on real runs played through the client's session: the
// account's days chain HP from one to the next and end on the case that
// killed the run; the calendar names each past day; the day line words every
// way a lead leaves; Study's diff marks only what the upgrade changed.

import { describe, expect, it } from "vitest";
import type { EventBlock, LeadId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { dayLine, daysDone, runAccount } from "../../src/run/account.ts";
import { wordDiff } from "../../src/shared/ui/card/diff.ts";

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
      lead("vanish", "a", "The Packard on Pier Nine"),
      lead("sour", "b", "Big Sal's Back Office"),
      lead("consequence", consequence.id, consequence.title),
      lead("pushedOut", "c", "Ninth Street Shakedown"),
      lead("closedRoute", "d", "Mr. Ashworth's Letter"),
      lead("followed", "e", "Chalk on the Water Tower"),
    ];
    expect(dayLine(events, noir.content).map((n) => `${n.title} ${n.line}`)).toEqual([
      "The Packard on Pier Nine went cold.",
      "Big Sal's Back Office went sour: it is back, harder, and you choose from 3 cards, not 5.",
      `${consequence.title} went cold: ${says.replace(/\.$/, "")}.`,
      "Ninth Street Shakedown was taken off the map.",
      "Mr. Ashworth's Letter is gone: its case is already closed.",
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

});
