// A player seat plays a fork's arm (ask beast T5-armplay): `session new --arm FORK:ARM` sets the arm's content paths for
// the run, names it in the run's folder, and every later command plays the same.

import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { applyOverrides, contentHash } from "@yard/core";
import { game as beast } from "../../../games/beast/content/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const BIN = fileURLToPath(new URL("../bin/session.ts", import.meta.url));
const run = (...args: string[]) => spawnSync("node", [BIN, ...args], { encoding: "utf8" });
const ok = (...args: string[]) => execFileSync("node", [BIN, ...args], { encoding: "utf8" });

describe("session new --arm", () => {
  const dir = join(testDir("yard-arm-"), "run");

  // Promise: a run of a named choice is played as that choice, to its end and in every replay (2026-12-11).
  it("plays the arm's content, names it in the run's folder, and later commands play the same", () => {
    ok("new", "--dir", dir, "--seed", "3", "--game", "beast", "--arm", "door-price:one-a-bar");
    expect(JSON.parse(readFileSync(join(dir, "arm.json"), "utf8"))).toEqual({ arm: "door-price:one-a-bar" });
    const armed = applyOverrides(beast, { tuning: [], content: [{ path: ["tuning", "mech", "cage", "doorPrice"], value: 1 }] });
    const state = JSON.parse(readFileSync(join(dir, "state.json"), "utf8")) as { contentHash: string };
    expect(state.contentHash).toBe(contentHash(armed.content));
    expect(state.contentHash).not.toBe(contentHash(beast.content));
    expect(ok("replay", "--dir", dir)).toContain("every hash matches");
  });

  // Promise: and one a run cannot play is refused in words, not played as the game unchanged (2026-12-13).
  it("refuses an arm the fork does not have, naming its arms, and a size arm", () => {
    const bad = run("new", "--dir", join(dir, "..", "bad"), "--seed", "3", "--game", "beast", "--arm", "door-price:nope");
    expect(bad.status).not.toBe(0);
    expect(bad.stderr + bad.stdout).toContain("its arms are two-a-bar, one-a-bar, no-held-door");
    // Fork gate's arms grow the boss with `sizes` (round 2's forks), which a run cannot play: refused, never played as
    // the game unchanged under the arm's name.
    const size = run("new", "--dir", join(dir, "..", "size"), "--seed", "3", "--game", "beast", "--arm", "gate:boss-as-rooms");
    expect(size.status).not.toBe(0);
    expect(size.stderr + size.stdout).toContain("sizes the measure's fights");
  });
});
