// The checker's plant for LN386 (brief 5.47; harness unit IA): a game whose slice's end left stop 1's play copy, then
// went back to its mechanic, which took its client off the trunk. The copy the owner played is still served and named
// first, and a copy registered from a tag is built in no lane and in no checkout of the repository.

import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { commonDir, readConfig } from "../../run/lanes.ts";
import { keepCopy, keepPlayable, newestPlayable, playNowLine } from "../../run/play-copy.ts";
import { YARD } from "../toy.ts";
import { type Scratch, run, scratch, write } from "./scratch.ts";

const made: Scratch[] = [];
afterAll(() => made.splice(0).forEach((s) => s.remove()));
const NOW = "2026-12-15T12:00:00.000Z";

/** The plant: stop 1's copy built at the slice's end, then the client taken off the trunk by a rework. */
function stopCopyThenNoClient(): { readonly s: Scratch; readonly runDir: string; readonly head: string } {
  const s = scratch();
  made.push(s);
  write(s.repo, "yard/games/plant/game.json", `${JSON.stringify({ id: "plant", title: "Plant", client: "yard/games/plant/client/index.tsx" })}\n`);
  write(s.repo, "yard/games/plant/client/index.tsx", "export default {};\n");
  run(s.repo, ["add", "-A"]);
  run(s.repo, ["commit", "-qm", "the plant game's slice"]);
  const slice = run(s.repo, ["rev-parse", "HEAD"]).trim();
  const folder = join(commonDir(s.repo), "yard", "play", "plant", "stop-1");
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "index.html"), "<!doctype html><title>Plant at stop 1</title>");
  writeFileSync(join(folder, "play.json"), JSON.stringify({ name: "Plant", variants: [] }));
  const runDir = join(s.root, "runs", "plant");
  write(runDir, "stops/1/copy.json", JSON.stringify({ game: "plant", stop: 1, stage: "T7", commit: slice, lane: "graphics", built: "2026-12-15T09:00:00.000Z", folder: "play/plant/stop-1", bytes: 1, imports: [] }));
  write(s.repo, "yard/games/plant/game.json", `${JSON.stringify({ id: "plant", title: "Plant" })}\n`);
  run(s.repo, ["rm", "-rq", "yard/games/plant/client"]);
  run(s.repo, ["commit", "-qam", "the plant game goes back to its mechanic: its client is taken off"]);
  run(s.repo, ["push", "-q", "origin", "main"]);
  return { s, runDir, head: run(s.repo, ["rev-parse", "HEAD"]).trim() };
}

describe("a stop's copy outlives the client on the trunk (LN386)", () => {
  it("is named first, with the trunk holding no client, and served by `pnpm yard stage-play`; a send-back keeps it as it is", async () => {
    const { s, runDir } = stopCopyThenNoClient();
    expect(playNowLine(runDir, s.repo, "plant", NOW)).toBe("Play now: `pnpm yard stage-play --game plant` serves the copy T7's end built at " + newestPlayable(runDir)!.commit.slice(0, 12) + ", of 2026-12-15, 3 hours old; the trunk holds no client now.");
    const kept = await keepPlayable({ repo: s.repo, game: "plant", runDir, why: "the owner's send-back to T3", now: NOW });
    expect(kept.lines.join("\n")).toMatch(/newest playable copy stays as it is: the copy T7's end built at/);
    const r = spawnSync(process.execPath, [join(YARD, "harness/bin/yard.ts"), "stage-play", "--game", "plant", "--runs", join(s.root, "runs"), "--repo", s.repo, "--port", "0", "--logs", join(s.root, "logs")], { cwd: YARD, encoding: "utf8", timeout: 120_000 });
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    const url = / at (http:\/\/127\.0\.0\.1:\d+\/)/.exec(r.stdout)![1]!;
    const pid = Number(/`kill (\d+)` stops it/.exec(r.stdout)![1]);
    try {
      expect(await (await fetch(url)).text()).toContain("Plant at stop 1");
    } finally {
      process.kill(pid, "SIGTERM");
    }
  });

  it("a tag that never held a client registers nothing, and builds nothing in a lane", async () => {
    const { s, runDir, head } = stopCopyThenNoClient();
    run(s.repo, ["tag", "plant-rework", head]);
    const before = run(s.repo, ["worktree", "list", "--porcelain"]);
    const kept = await keepCopy({ repo: s.repo, game: "plant", ref: "plant-rework", runDir, made: "registered", now: NOW });
    expect(kept).toEqual({ copy: null, lines: [`no copy of plant is made: at ${head.slice(0, 12)} (plant-rework) the game has no client`] });
    expect(run(s.repo, ["worktree", "list", "--porcelain"])).toBe(before);
    expect(newestPlayable(runDir)).toMatchObject({ made: "stage-end", stage: "T7" });
    expect(readConfig(s.repo).folder).not.toBe(s.repo);
  });
});
