// The commands a model plays a run by, each a process of its own.

import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { applyOverrides, contentHash } from "@yard/core";
import { parseRunLog, replayRunLog, stateHash } from "@yard/protocol";
import { game as beast } from "../../../games/beast/content/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { hiddenIn, load } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";
import { keepApart } from "./apart.ts";

const root = testDir("yard-cli-");
keepApart();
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
    const log = parseRunLog(readFileSync(join(hiddenIn(join(root, "a")), "runlog.jsonl"), "utf8"));
    const again = replayRunLog(scaffold, log);
    expect(log.header.who.kind).toBe("model");
    expect(again.ok && stateHash(again.state)).toBe(stateHash(load(scaffold, join(root, "a")).state));

    const file = join(root, "a", "log.jsonl");
    writeFileSync(file, readFileSync(file, "utf8").replace(/"after":"[^"]+"/, '"after":"0000000000000000"'));
    expect(session("replay", "a")).toMatchObject({ ok: false, said: expect.stringContaining("line 1") });
  }, 60_000);

  // The seed and the state, the pile in its order, lay in the player's own folder, which its brief lets it read, and `new` and
  // `summary` said the seed (SEARCH.md 5, 2026-12-25): with it anybody can begin the same run beside it and see what comes.
  it("leaves nothing in the player's folder, and says nothing, that tells what comes", () => {
    const said = [["new", "--seed", "424242", "--game", "stub"], ["act", "end turn"], ["show", "--all"], ["show", "--json"], ["act", "--json", "endTurn:"], ["summary"], ["turns"], ["replay"]].map(([verb, ...rest]) => session(verb!, "e", ...rest));
    expect(said.map((x) => x.ok)).toEqual(said.map(() => true));
    const dir = join(root, "e"), files = readdirSync(dir);
    expect(files.sort()).toEqual(["log.jsonl", "session.json", "shown.json"]);
    for (const text of [...said.map((x) => x.said), ...files.map((f) => readFileSync(join(dir, f), "utf8"))]) expect(text).not.toMatch(/424242|unseen"/);
  }, 60_000);

  // As with Put It Down (put-it-down-session.test.ts, 2026-12-25): what was typed after the turn's end stood in the line that was told, and was never played.
  it("does not look at a line that goes on after the turn's end", () => {
    session("new", "f", "--seed", "3", "--game", "stub");
    expect(session("look", "f", "end turn").ok).toBe(true);
    expect(session("look", "f", "end turn; end turn")).toMatchObject({ ok: false, said: expect.stringContaining("a line is one turn") });
  }, 60_000);

  // Promise: a run of a named choice is played as that choice in every call (2026-12-11), and one it cannot play is refused in words (2026-12-13).
  it("plays the arm of a fork it is told to, and refuses one the fork has not or a run cannot play", () => {
    expect(session("new", "b", "--seed", "3", "--game", "beast", "--arm", "door-price:one-a-bar").ok).toBe(true);
    const armed = applyOverrides(beast, { tuning: [], content: [{ path: ["tuning", "mech", "cage", "doorPrice"], value: 1 }] });
    expect((JSON.parse(readFileSync(join(hiddenIn(join(root, "b")), "state.json"), "utf8")) as { contentHash: string }).contentHash).toBe(contentHash(armed.content));
    expect(session("replay", "b").ok).toBe(true);
    expect(session("new", "c", "--seed", "3", "--game", "beast", "--arm", "door-price:nope")).toMatchObject({ ok: false, said: expect.stringContaining("one-a-bar") });
    expect(session("new", "d", "--seed", "3", "--game", "beast", "--arm", "gate:boss-as-rooms")).toMatchObject({ ok: false, said: expect.stringContaining("sizes") });
  }, 60_000);
});
