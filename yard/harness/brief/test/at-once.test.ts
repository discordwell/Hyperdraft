// A shape ran every agent of a role side by side, up to the runtime's six, whatever the machine could give: on a
// machine whose model pool other long work shares (pelagic-trunk's, 2026-12-19: at most four agents at once) nothing
// could say so. Now the machine names the number (YARD_AT_ONCE), `advance` carries it on the launch line as `atOnce`,
// and a shape starts an agent only when fewer than that many of its agents are working.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { atOnce } from "../../cmd/advance.ts";
import { agentsOf, castOf } from "../cast.ts";
import { shapeFile } from "../shapes.ts";
import { type Call, StubClaude } from "./runtime.ts";

const scratch = mkdtempSync(join(tmpdir(), "yard-at-once-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

const answer = (c: Call): unknown => (c.label.startsWith("probe:") ? "ok" : { report: "r.md", late_notes: [], found: [], open: [], left: [] });
const claude = new StubClaude(join(scratch, "home"));
const run = async (more: Record<string, unknown>) => {
  const agents = agentsOf("several", castOf("T2", "several", "first"));
  const args = { game: "probe", run: "/runs/probe", stage: "T2", round: 1, part: 0, role: "first", briefs: "/runs/probe/briefs/T2/r1/p0", worker: "/w/poteto-mode", agents, ...more };
  const ran = await claude.run(shapeFile("several"), args, answer);
  return { agents, ran };
};
/** The most agents of one role at work in the same minute: a stub agent takes one minute. */
const most = (calls: readonly Call[], role: string) => {
  const at = new Map<number, number>();
  for (const c of calls.filter((x) => x.label.split(":")[1] === role)) at.set(c.at, (at.get(c.at) ?? 0) + 1);
  return Math.max(...at.values());
};

describe("a shape holds to the machine's agents at once", () => {
  it("several's drafts all start together when the launch line names no number", async () => {
    const { agents, ran } = await run({});
    expect(ran.error).toBeUndefined();
    expect(agents["draft"]!.length).toBeGreaterThan(2);
    expect(most(ran.calls, "draft")).toBe(agents["draft"]!.length);
  });

  it("with atOnce 2, never more than two of them work at a time, and every seat still runs once", async () => {
    const free = await run({});
    const { agents, ran } = await run({ atOnce: 2 });
    expect(ran.error).toBeUndefined();
    expect(most(ran.calls, "draft")).toBe(2);
    expect(most(ran.calls, "judge")).toBeLessThanOrEqual(2);
    expect([...ran.labels].sort()).toEqual([...free.ran.labels].sort());
    expect(ran.calls.filter((c) => c.label.split(":")[1] === "draft")).toHaveLength(agents["draft"]!.length);
    expect((ran.result as { stopped: unknown[] }).stopped).toEqual([]);
  });

  it("an agent that returns nothing gives its place up: the others still run, and the stop is listed", async () => {
    const agents = agentsOf("several", castOf("T2", "several", "first"));
    const args = { game: "probe", run: "/runs/probe", stage: "T2", round: 1, part: 0, role: "first", briefs: "/b", worker: "/w", agents, atOnce: 1 };
    const first = agents["draft"]![0]!.name;
    const ran = await claude.run(shapeFile("several"), args, (c) => (c.label.endsWith(`:draft:${first}`) ? null : answer(c)));
    expect(ran.calls.filter((c) => c.label.split(":")[1] === "draft")).toHaveLength(agents["draft"]!.length);
    expect((ran.result as { stopped: { label: string }[] }).stopped.map((s) => s.label)).toEqual([`T2.r1.p0:draft:${first}`]);
  });
});

describe("the launch line carries the machine's number", () => {
  it("nothing when the machine names none, so a launch line is as it was", () => {
    expect(atOnce({})).toEqual({});
    expect(atOnce({ YARD_AT_ONCE: "" })).toEqual({});
  });
  it("atOnce when YARD_AT_ONCE is a whole number", () => {
    expect(atOnce({ YARD_AT_ONCE: "4" })).toEqual({ atOnce: 4 });
  });
  it.each(["0", "-1", "2.5", "four"])("refuses %s", (said) => {
    expect(() => atOnce({ YARD_AT_ONCE: said })).toThrow(/YARD_AT_ONCE/);
  });
});
