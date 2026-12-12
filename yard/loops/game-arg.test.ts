// The loops take a game (docs/yard/harness/BUILD.md X1): `--game` read once and handed down. A step that needs a part
// the game lacks is listed as not run, the game's own pack is always typechecked, and a graphics loop never draws
// another game in place of the one named: a game is drawn by the client its manifest names (loops/client.ts).

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { gameIds, readManifest } from "../packages/core/node/manifest.ts";
import { gameSteps } from "./game.ts";
import { clientSteps, forGame, gameTableSteps, loopGame, needClient, tsc } from "./steps.ts";
import type { Step } from "./steps.ts";

const YARD = fileURLToPath(new URL("..", import.meta.url));
const wiki: Step = { name: "wiki:check", cmd: "node", args: ["packages/wiki/bin/check.ts"], needs: "wiki" };

afterEach(() => vi.restoreAllMocks());

describe("forGame", () => {
  it("lists a step whose part the game lacks as not run, saying which, and runs the rest", () => {
    const said: string[] = [];
    vi.spyOn(console, "log").mockImplementation((s: string) => void said.push(s));
    const steps = [tsc("packages/content-probe"), wiki];
    expect(forGame(steps, readManifest("probe")).map((s) => s.name)).toEqual(["tsc packages/content-probe"]);
    expect(said).toEqual(["not run wiki:check: probe has no wiki (yard/games/probe/game.json names none)"]);
    expect(forGame([tsc("packages/content-noir"), wiki], readManifest("four-dollars")).map((s) => s.name)).toEqual(["tsc packages/content-noir", "wiki:check"]);
  });

  it("typechecks the game's pack where the loop's list does not, so a green loop compiled that game", () => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    expect(forGame([tsc("packages/core")], readManifest("anchor")).map((s) => s.args)).toEqual([["-p", "packages/core"], ["-p", "packages/content-anchor"]]);
  });
});

describe("pnpm game's steps", () => {
  it("run the wiki check of a game whose manifest names a wiki, on that game, and list it as not run for one with none", () => {
    const said: string[] = [];
    vi.spyOn(console, "log").mockImplementation((s: string) => void said.push(s));
    const wikiStep = (id: string) => forGame(gameSteps(readManifest(id), 2), readManifest(id)).filter((s) => s.args[0] === "packages/wiki/bin/check.ts");
    expect(wikiStep("four-dollars").map((s) => [s.name, ...s.args])).toEqual([["wiki check", "packages/wiki/bin/check.ts", "--game", "four-dollars"]]);
    expect(wikiStep("probe")).toEqual([]);
    expect(said).toContain("not run wiki check: probe has no wiki (yard/games/probe/game.json names none)");
  });
});

describe("gameTableSteps", () => {
  it("runs a game's own art and audio tables' tests and types, and none for a game without them (BUILD.md M2)", () => {
    expect(gameTableSteps(readManifest("four-dollars")).map((s) => [s.cmd.split("/").at(-1), ...s.args])).toEqual([
      ["vitest", "run", "--config", "games/four-dollars/art/vitest.config.ts"],
      ["tsc", "-p", "games/four-dollars/art"],
      ["tsc", "-p", "games/four-dollars/audio"],
    ]);
    for (const id of ["anchor", "probe"]) expect(gameTableSteps(readManifest(id)), id).toEqual([]);
  });
});

// Regression (ask delve T5-client-loop, 2026-12-11): the loop compiled the shell and the template and never a game's
// own client, so a gameplay change broke the second game's client types and 39 of its tests unseen.
describe("clientSteps", () => {
  it("typechecks a shell-drawn game's own client and its tests, and runs its tests; none for a client with its own build", () => {
    const frame = readManifest("stub-frame");
    const of = (id: string, exists?: (p: string) => boolean) => clientSteps(readManifest(id), exists).map((s) => [s.cmd.split("/").at(-1), ...s.args]);
    // The frame fixture's client as it stands (its types alone), and as a client with tests of its own.
    expect(of("stub-frame")).toEqual([["tsc", "-p", "games/stub-frame/client"]]);
    expect(of("stub-frame", () => true)).toEqual([
      ["tsc", "-p", "games/stub-frame/client"],
      ["tsc", "-p", "games/stub-frame/client/test"],
      ["vitest", "run", "--config", "games/stub-frame/client/vitest.config.ts"],
    ]);
    expect(of("four-dollars", () => true)).toEqual([]);
    expect(forGame(gameSteps(frame, 2), frame).some((s) => s.args[0] === "-p" && s.args[1] === "games/stub-frame/client")).toBe(true);
  });
});

describe("needClient", () => {
  it("passes any game whose manifest names a client, and refuses a game without one", () => {
    expect(needClient(readManifest("four-dollars"), "pnpm gfx")).toEqual({ kind: "app", dir: "yard/packages/client", dist: "yard/packages/client/dist" });
    const shell = { ...readManifest("probe"), client: "yard/games/probe/client/index.ts" };
    expect(needClient(shell, "pnpm gfx")).toEqual({ kind: "shell", module: "yard/games/probe/client/index.ts", dist: "yard/packages/shell/dist/probe" });
    expect(() => needClient(readManifest("anchor"), "pnpm gfx")).toThrow("anchor has no client: yard/games/anchor/game.json names none, and pnpm gfx needs one");
  });

  it("refuses another game that names a client with its own build, which draws one game", () => {
    const copied = { ...readManifest("probe"), client: "yard/packages/client" };
    expect(() => needClient(copied, "pnpm gfx")).toThrow("probe names the client yard/packages/client, which four-dollars names too: a client with its own build draws one game, so pnpm gfx cannot draw probe with it");
  });
});

describe("the loops", () => {
  it("read --game, the first game without it", () => {
    expect(loopGame(["--workers", "4"]).id).toBe("four-dollars");
    expect(loopGame(["--workers", "4", "--game", "anchor"]).id).toBe("anchor");
    expect(() => loopGame(["--game", "no-such-game"])).toThrow(`no game 'no-such-game'; the games are ${gameIds().join(", ")}`);
  });

  it("refuse to draw a game with no client, before building anything", () => {
    for (const loop of ["frames", "gfx", "gfx-input", "full"]) {
      const r = spawnSync(process.execPath, [`loops/${loop}.ts`, "--game", "probe"], { cwd: YARD, encoding: "utf8" });
      expect(r.status, loop).not.toBe(0);
      expect(r.stderr, loop).toContain("probe has no client");
    }
  });
});
