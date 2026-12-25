// The commands a model plays a run by, each a process of its own.

import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { applyOverrides, contentHash } from "@yard/core";
import { parseRunLog, replayRunLog, stateHash } from "@yard/protocol";
import { game as beast } from "../../../games/beast/content/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { load } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const root = testDir("yard-cli-");
/** `pnpm play:session` with `args`: how it ended, and what it said. */
function session(command: string, run: string, ...args: string[]): { readonly ok: boolean; readonly said: string } {
  const r = spawnSync("node", [fileURLToPath(new URL("../bin/session.ts", import.meta.url)), command, "--dir", join(root, run), ...args], { encoding: "utf8" });
  return { ok: r.status === 0, said: r.stdout + r.stderr };
}

describe("pnpm play:session", () => {
  // Promise: a run played over many calls is one run, and its record gives it again (2026-12-03).
  it("plays one run over many calls, whose record gives it again, and says so when it does not", () => {
    expect(session("new", "a", "--seed", "3", "--game", "stub").ok).toBe(true);
    expect(session("act", "a", "end turn").ok).toBe(true);
    expect(session("act", "a", "end turn").said).toContain("== Screen after log line 2 ==");
    const log = parseRunLog(readFileSync(join(root, "a", "runlog.jsonl"), "utf8"));
    const again = replayRunLog(scaffold, log);
    expect(log.header.who.kind).toBe("model");
    expect(again.ok && stateHash(again.state)).toBe(stateHash(load(scaffold, join(root, "a")).state));

    const file = join(root, "a", "log.jsonl");
    writeFileSync(file, readFileSync(file, "utf8").replace(/"after":"[^"]+"/, '"after":"0000000000000000"'));
    expect(session("replay", "a")).toMatchObject({ ok: false, said: expect.stringContaining("line 1") });
  }, 60_000);

  // Promise: a run of a named choice is played as that choice in every call (2026-12-11), and one it cannot play is refused in words (2026-12-13).
  it("plays the arm of a fork it is told to, and refuses one the fork has not or a run cannot play", () => {
    expect(session("new", "b", "--seed", "3", "--game", "beast", "--arm", "door-price:one-a-bar").ok).toBe(true);
    const armed = applyOverrides(beast, { tuning: [], content: [{ path: ["tuning", "mech", "cage", "doorPrice"], value: 1 }] });
    expect((JSON.parse(readFileSync(join(root, "b", "state.json"), "utf8")) as { contentHash: string }).contentHash).toBe(contentHash(armed.content));
    expect(session("replay", "b").ok).toBe(true);
    expect(session("new", "c", "--seed", "3", "--game", "beast", "--arm", "door-price:nope")).toMatchObject({ ok: false, said: expect.stringContaining("one-a-bar") });
    expect(session("new", "d", "--seed", "3", "--game", "beast", "--arm", "gate:boss-as-rooms")).toMatchObject({ ok: false, said: expect.stringContaining("sizes") });
  }, 60_000);
});
