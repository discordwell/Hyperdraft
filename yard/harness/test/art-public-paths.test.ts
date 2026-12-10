// art.public-paths (ask T6-sidecar-paths): the repository is public, and a picture's provenance written with absolute
// paths named the account. The check fails its plant, a provenance file of absolute paths, two in the home folder; it
// passes the same file with its paths from the repository's root and the home folder as ~; and what it prints never
// names the home folder.

import { rmSync } from "node:fs";
import { homedir } from "node:os";
import { dirname } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import check, { absoluteIn, hidden } from "../checks/art/public-paths.check.ts";
import type { PathsCtx } from "../checks/art/public-paths.check.ts";
import plant, { provenanceFolder } from "../plants/art/provenance-home-path.plant.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "lamp", plan: { source: "a test", counts: {} }, root: "/nonexistent", stamp: STAMP, workers: 0, plant: null };
const NO_GAME = {} as Game;
const made: string[] = [];
afterEach(() => made.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

describe("art.public-paths", () => {
  it("fails a provenance file whose paths are absolute, and prints no home folder", async () => {
    const planted = await plant.make(NO_GAME, ctx);
    made.push(...((planted.ctx as PathsCtx).folders ?? []));
    const v = await check.run(planted.game, planted.ctx);
    expect([v.state, v.faults!.map((f) => f.code)]).toEqual(["fail", ["art.absolute-path"]]);
    expect(v.faults![0]!.message).toMatch(/^4 absolute paths, the first at out: /);
    expect(JSON.stringify(v)).not.toContain(homedir());
  });

  it("passes the same file with its paths from the repository's root and the home folder as ~", async () => {
    const dir = provenanceFolder(false);
    made.push(dir);
    const v = await check.run(NO_GAME, { ...ctx, folders: [dir] } as PathsCtx);
    expect([v.state, v.examined]).toEqual(["pass", 1]);
  });

  it("finds a home folder named inside a longer string, and hides it", () => {
    const home = homedir();
    const found = absoluteIn({ error: `no image made [${home}/.codex/sessions/x.jsonl]`, out: "art-runs/yard-lamp/raw/a.png", list: ["/Users/someone/a.png"] }, home);
    expect(found.map((f) => f.at)).toEqual(["error", "list[0]"]);
    expect(hidden(found[0]!.value, home)).toBe("no image made [~/.codex/sessions/x.jsonl]");
    expect(hidden("/Users/someone/a.png", home)).toBe("/Users/…/a.png");
    expect(hidden(dirname(home), home)).not.toContain(homedir().split("/").at(-1)!);
  });
});
