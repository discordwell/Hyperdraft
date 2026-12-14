// The cruise reading on played runs (harness unit HX-b; ledger LN296; BRIEF 5.40): the planted scaffold's Edge, weak as
// dealt and a free 60 once a study raises it (the second game's Temper in small), carries the run; Heavy, as strong by
// runs won, does not. The census of the two cards by the strongest player, 60 Hard runs an arm, read by readCruise.

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { readCruise, unpackArms } from "../src/index.ts";
import { LIMITS } from "../../../harness/targets.ts";
import { EDGE, HEAVY } from "./fixtures/cruise.ts";

const YARD = fileURLToPath(new URL("../../..", import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "yard-cruise-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("the cruise reading on the planted scaffold", () => {
  it("names the card that carries the run and not the one as strong", () => {
    const out = join(dir, "census.json");
    const fixture = `${fileURLToPath(new URL("./fixtures/cruise.ts", import.meta.url))}#cruise`;
    const run = spawnSync(process.execPath, [join(YARD, "packages/discover/bin/census.ts"), "--game", fixture, "--cards", `${EDGE},${HEAVY}`, "--runs", "60", "--workers", "2", "--players", "strongest", "--no-cache", "--out", out], { cwd: YARD, encoding: "utf8" });
    expect(run.status, run.stderr).toBe(0);
    const raw = JSON.parse(readFileSync(out, "utf8"));
    const r = readCruise({ ...raw, arms: unpackArms(raw.arms) }, { wins: LIMITS["cruise.wins-line"].value, costShare: LIMITS["cruise.cost-share"].value, leastLate: LIMITS["cruise.least-late-fights"].value, earlyFights: LIMITS["cruise.early-fights"].value });
    const edge = r.arms.find((a) => a.card === EDGE)!;
    const heavy = r.arms.find((a) => a.card === HEAVY)!;
    expect(r.unread).toBeNull();
    expect(edge.carries).toBe(true);
    expect(heavy.carries).toBe(false);
    expect(heavy.wins).toBeGreaterThan(0.85);
    expect(edge.relative!).toBeLessThan(heavy.relative! / 3);
  }, 1_200_000);
});
