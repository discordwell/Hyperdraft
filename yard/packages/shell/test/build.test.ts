// How a game's client is built (bin/build.ts), read from its manifest's `client` (core's `clientOf`): the first game's
// client runs its own build where it always ran; a client the shell draws is built by the shell, for that game alone.

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseManifest, readManifest } from "../../core/node/manifest.ts";
import { buildCommand, shellModule } from "../bin/build.ts";

const ROOT = readManifest("four-dollars").root;
const toy = parseManifest({ id: "toy", title: "Toy", pack: { module: "yard/games/toy/content/index.ts", export: "game" }, client: "yard/games/toy/client/index.ts" }, "toy", "yard/games/toy/game.json", ROOT, () => true);

describe("buildCommand", () => {
  it("runs the first game's own build in its own folder, with nothing added: nothing about it changes", () => {
    expect(buildCommand(readManifest("four-dollars"))).toEqual({ cwd: join(ROOT, "yard/packages/client"), cmd: "pnpm", args: ["run", "build"], env: {}, dist: join(ROOT, "yard/packages/client/dist") });
  });

  it("builds a client the shell draws in the shell's folder, naming the game, into dist/<id>", () => {
    expect(buildCommand(toy)).toEqual({ cwd: join(ROOT, "yard/packages/shell"), cmd: "pnpm", args: ["run", "build"], env: { YARD_GAME: "toy" }, dist: join(ROOT, "yard/packages/shell/dist/toy") });
  });

  it("refuses a game with no client", () => {
    expect(() => buildCommand(readManifest("anchor"))).toThrow("anchor has no client");
  });
});

describe("shellModule", () => {
  it("is the build's one way to a game: named, with a client the shell draws", () => {
    expect(() => shellModule(undefined)).toThrow("the shell builds one game: name it with YARD_GAME=<id>");
    expect(() => shellModule("four-dollars")).toThrow("four-dollars's client (yard/packages/client) has a build of its own");
    expect(() => shellModule("probe")).toThrow("probe has no client");
  });
});
