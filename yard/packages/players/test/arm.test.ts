// A player seat plays a fork's arm (ask beast T5-armplay): `session new --arm FORK:ARM` sets the arm's content paths for
// the run, names it in the run's folder, and every later command plays the same.

import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { applyOverrides, contentHash } from "@yard/core";
import { game as beast } from "../../../games/beast/content/index.ts";
import { freshDir } from "./helpers.ts";

const BIN = fileURLToPath(new URL("../bin/session.ts", import.meta.url));
const run = (...args: string[]) => spawnSync("node", [BIN, ...args], { encoding: "utf8" });
const ok = (...args: string[]) => execFileSync("node", [BIN, ...args], { encoding: "utf8" });

describe("session new --arm", () => {
  const dir = join(freshDir("yard-arm-"), "run");

  it("plays the arm's content, names it in the run's folder, and later commands play the same", () => {
    ok("new", "--dir", dir, "--seed", "3", "--game", "beast", "--arm", "burst:braver");
    expect(JSON.parse(readFileSync(join(dir, "arm.json"), "utf8"))).toEqual({ arm: "burst:braver" });
    const armed = applyOverrides(beast, { tuning: [], content: [{ path: ["tuning", "mech", "pen", "burst"], value: "braver" }] });
    const state = JSON.parse(readFileSync(join(dir, "state.json"), "utf8")) as { contentHash: string };
    expect(state.contentHash).toBe(contentHash(armed.content));
    expect(state.contentHash).not.toBe(contentHash(beast.content));
    expect(ok("replay", "--dir", dir)).toContain("every hash matches");
  });

  it("refuses an arm the fork does not have, naming its arms, and a size arm", () => {
    const bad = run("new", "--dir", join(dir, "..", "bad"), "--seed", "3", "--game", "beast", "--arm", "burst:nope");
    expect(bad.status).not.toBe(0);
    expect(bad.stderr + bad.stdout).toContain("its arms are as-decided, stays, braver");
    const size = run("new", "--dir", join(dir, "..", "size"), "--seed", "3", "--game", "beast", "--arm", "strain:size-lower");
    expect(size.status).not.toBe(0);
    expect(size.stderr + size.stdout).toContain("sizes the measure's fights");
  });
});
