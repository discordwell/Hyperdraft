// How a game's client is built (bin/build.ts), read from its manifest's `client` (core's `clientOf`): the first game's
// client runs its own build where it always ran; a client the shell draws is built by the shell, for that game alone.

import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseManifest, readManifest } from "../../core/node/manifest.ts";
import { buildCommand, buildOwnWiki, makingBeside, putInPlace, shellModule } from "../bin/build.ts";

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
    expect(() => buildCommand(readManifest("probe"))).toThrow("probe has no client");
  });
});

describe("shellModule", () => {
  it("is the build's one way to a game: named, with a client the shell draws", () => {
    expect(() => shellModule(undefined)).toThrow("the shell builds one game: name it with YARD_GAME=<id>");
    expect(() => shellModule("four-dollars")).toThrow("four-dollars's client (yard/packages/client) has a build of its own");
    expect(() => shellModule("probe")).toThrow("probe has no client");
  });
});

describe("buildOwnWiki", () => {
  it("runs a game's own wiki for production, whatever the build's process has been (a wiki opened blank, 2026-12-22)", () => {
    const root = mkdtempSync(join(tmpdir(), "own-wiki-"));
    const was = process.env["NODE_ENV"];
    try {
      const wiki = join(root, "yard/games/toy/wiki");
      mkdirSync(wiki, { recursive: true });
      writeFileSync(join(wiki, "build.ts"), 'import { mkdirSync, writeFileSync } from "node:fs";\nconst out = process.argv[3]!;\nmkdirSync(out, { recursive: true });\nwriteFileSync(`${out}/index.html`, String(process.env.NODE_ENV));\n');
      process.env["NODE_ENV"] = "development";
      expect(readFileSync(buildOwnWiki({ ...toy, root }, join(root, "dist"))!, "utf8")).toBe("production");
    } finally {
      process.env["NODE_ENV"] = was;
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("a build of its own folder", () => {
  it("stands whole in place of the one before it, and what a build that died left goes (two builds shared a folder, 2026-12-22)", () => {
    const root = mkdtempSync(join(tmpdir(), "making-"));
    try {
      const dist = join(root, "dist", "toy");
      const page = (dir: string, says: string): void => (mkdirSync(dir, { recursive: true }), writeFileSync(join(dir, "index.html"), says));
      page(dist, "old");
      writeFileSync(join(dist, "gone.js"), "");
      page(join(root, "dist", ".making-toy-999999999"), "a build that died");
      const making = makingBeside(dist);
      page(making, "new");
      expect(readFileSync(join(dist, "index.html"), "utf8")).toBe("old");
      putInPlace(making, dist);
      expect(readFileSync(join(dist, "index.html"), "utf8")).toBe("new");
      expect(existsSync(join(dist, "gone.js"))).toBe(false);
      expect(readdirSync(join(root, "dist"))).toEqual(["toy"]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
