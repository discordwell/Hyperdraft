// A playable game stays playable (BRIEF 5.47, LN386; harness unit IA). The owner played the third game on a screen as
// v0.5 (the tag beast-v0.5), sent it back to its research and mechanic stages, and from then the trunk held no client
// for it: STATUS.md said "Play now: the text game", and nothing served v0.5 until the session built it by hand in a
// worktree of its own. On a scratch repository: the demo game's client is tagged demo-v0.5, then taken off the trunk.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { commonDir, readConfig } from "../../run/lanes.ts";
import { copyRecordPath, keepCopy, keepPlayable, keptRecordPath, newestPlayable, playNowLine } from "../../run/play-copy.ts";
import { YARD } from "../toy.ts";
import { type Scratch, run, scratch, write } from "./scratch.ts";

const made: Scratch[] = [];
afterAll(() => made.splice(0).forEach((s) => s.remove()));

/** The stub build a copy runs (lanes.json `play`), from the commit's own `yard/`: it takes the game's art run's picture. */
const BUILD = `import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
const at = (k) => process.argv[process.argv.indexOf(k) + 1];
const game = at("--game"), out = at("--out");
const art = "../art-runs/yard-" + game + "/final/print/hero.png";
if (!existsSync(art)) { console.error("could not resolve " + art); process.exit(1); }
mkdirSync(out, { recursive: true });
copyFileSync(art, out + "/hero.png");
writeFileSync(out + "/index.html", "<!doctype html><title>Demo v0.5</title><img src=hero.png>");
writeFileSync(out + "/play.json", JSON.stringify({ name: "Demo", variants: [] }));
`;

const NOW = "2026-12-15T12:00:00.000Z";

/** The demo game played on a screen at the tag demo-v0.5, then sent back: the trunk's head holds no client. */
function playedThenReworked(): { readonly s: Scratch; readonly tagged: string; readonly runDir: string } {
  const s = scratch();
  made.push(s);
  write(s.repo, "yard/games/demo/game.json", `${JSON.stringify({ id: "demo", title: "Demo", client: "yard/games/demo/client/index.tsx" })}\n`);
  write(s.repo, "yard/games/demo/client/index.tsx", 'import hero from "../../../../art-runs/yard-demo/final/print/hero.png?url";\nexport default { hero };\n');
  write(s.repo, "art-runs/yard-demo/final/print/hero.png", "a picture of the hero\n");
  write(s.repo, "yard/stub-build.mjs", BUILD);
  run(s.repo, ["add", "-A"]);
  run(s.repo, ["commit", "-qm", "the demo game's client, as the owner played it"]);
  run(s.repo, ["tag", "demo-v0.5"]);
  const tagged = run(s.repo, ["rev-parse", "HEAD"]).trim();
  write(s.repo, "yard/games/demo/game.json", `${JSON.stringify({ id: "demo", title: "Demo" })}\n`);
  run(s.repo, ["rm", "-rq", "yard/games/demo/client"]);
  run(s.repo, ["commit", "-qam", "the demo game goes back to its mechanic: its client is taken off"]);
  run(s.repo, ["push", "-q", "origin", "main", "--tags"]);
  s.config({ play: ["node", "stub-build.mjs"] });
  return { s, tagged, runDir: join(s.root, "runs", "demo") };
}

describe("a game played on a screen, whose trunk lost its client", () => {
  it("said the text game while nothing kept the build he played", () => {
    const { s, runDir } = playedThenReworked();
    expect(newestPlayable(runDir)).toBeNull();
    expect(playNowLine(runDir, s.repo, "demo", NOW)).toBe("Play now: the text game, `pnpm yard stage-play --game demo --text`; the screen comes with the slice (T7).");
  });

  it("keeps a copy registered from the tag, built outside every lane, and names it first with which build it is and how old", async () => {
    const { s, tagged, runDir } = playedThenReworked();
    const before = run(s.repo, ["worktree", "list", "--porcelain"]);
    const kept = await keepCopy({ repo: s.repo, game: "demo", ref: "demo-v0.5", runDir, made: "registered", now: NOW });
    expect(kept.copy, kept.lines.join("\n")).not.toBeNull();
    expect(kept.copy).toMatchObject({ game: "demo", made: "registered", from: "demo-v0.5", commit: tagged, folder: `play/demo/kept-${tagged.slice(0, 12)}`, imports: ["art-runs/yard-demo/final/print"] });
    // Built in a scratch checkout beside the game's lanes, which is gone again: no lane and no checkout holds it.
    expect(run(s.repo, ["worktree", "list", "--porcelain"])).toBe(before);
    expect(existsSync(join(readConfig(s.repo).folder, "demo", "scratch", "play", tagged.slice(0, 12)))).toBe(false);
    const dir = join(commonDir(s.repo), "yard", kept.copy!.folder);
    expect(readFileSync(join(dir, "hero.png"), "utf8")).toBe("a picture of the hero\n");
    // The record names no folder of this machine: the run folder is tracked, and the repository public.
    expect(readFileSync(keptRecordPath(runDir, tagged), "utf8")).not.toContain(s.root);
    expect(newestPlayable(runDir)).toMatchObject({ made: "registered", commit: tagged });
    const committed = kept.copy!.committed.slice(0, 10);
    expect(playNowLine(runDir, s.repo, "demo", NOW)).toMatch(
      new RegExp(`^Play now: \`pnpm yard stage-play --game demo\` serves the copy registered from demo-v0\\.5 \\(${tagged.slice(0, 12)}\\), of ${committed}, \\d+ (minutes|hours|days) old; the trunk holds no client now\\.$`),
    );
    // Named again, it builds nothing and is the newest again.
    const again = await keepCopy({ repo: s.repo, game: "demo", ref: tagged, runDir, made: "registered", now: "2026-12-15T13:00:00.000Z" });
    expect(again.lines.join("\n")).toMatch(/is built already/);
    expect(again.copy?.built).toBe("2026-12-15T13:00:00.000Z");
  });

  it("is served by `pnpm yard stage-play` from the trunk's checkout, which holds no client, and a later stop's copy is newer", async () => {
    const { s, tagged, runDir } = playedThenReworked();
    const runs = join(s.root, "runs");
    const r = spawnSync(process.execPath, [join(YARD, "harness/bin/yard.ts"), "stage-play", "--game", "demo", "--register", "demo-v0.5", "--runs", runs, "--repo", s.repo, "--port", "0", "--logs", join(s.root, "logs")], { cwd: YARD, encoding: "utf8", timeout: 300_000 });
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    expect(r.stdout).toMatch(new RegExp(`the copy registered from demo-v0\\.5 \\(${tagged.slice(0, 12)}\\), of \\d{4}-\\d\\d-\\d\\d, \\d+ (minutes|hours|days) old`));
    const url = / at (http:\/\/127\.0\.0\.1:\d+\/)/.exec(r.stdout)![1]!;
    const pid = Number(/`kill (\d+)` stops it/.exec(r.stdout)![1]);
    try {
      expect(await (await fetch(url)).text()).toContain("Demo v0.5");
    } finally {
      process.kill(pid, "SIGTERM");
    }
    // A stage's end that builds a stop's copy after it makes the newer one.
    write(runDir, "stops/1/copy.json", JSON.stringify({ game: "demo", stop: 1, stage: "T7", commit: "b".repeat(40), lane: "graphics", built: new Date(Date.now() + 60_000).toISOString(), folder: "play/demo/stop-1", bytes: 1, imports: [] }));
    expect(existsSync(copyRecordPath(runDir, 1))).toBe(true);
    expect(newestPlayable(runDir)).toMatchObject({ made: "stage-end", stage: "T7" });
  });
});

describe("a send-back that will take the client off", () => {
  it("first keeps the trunk's client as it stands when the run keeps no copy, and keeps the newest copy when it has one", async () => {
    const s = scratch();
    made.push(s);
    write(s.repo, "yard/games/demo/game.json", `${JSON.stringify({ id: "demo", title: "Demo", client: "yard/games/demo/client/index.tsx" })}\n`);
    write(s.repo, "yard/games/demo/client/index.tsx", "export default {};\n");
    write(s.repo, "art-runs/yard-demo/final/print/hero.png", "a picture of the hero\n");
    write(s.repo, "yard/stub-build.mjs", BUILD);
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "the demo game's client"]);
    run(s.repo, ["push", "-q", "origin", "main"]);
    s.config({ play: ["node", "stub-build.mjs"] });
    const head = run(s.repo, ["rev-parse", "HEAD"]).trim();
    const runDir = join(s.root, "runs", "demo");
    const first = await keepPlayable({ repo: s.repo, game: "demo", runDir, why: "the owner's send-back to T3", now: NOW });
    expect(first.copy, first.lines.join("\n")).toMatchObject({ made: "kept", from: "the owner's send-back to T3", commit: head });
    expect(playNowLine(runDir, s.repo, "demo", NOW)).toContain(`serves the copy kept before the owner's send-back to T3 (${head.slice(0, 12)})`);
    const second = await keepPlayable({ repo: s.repo, game: "demo", runDir, why: "a step back to T3", now: NOW });
    expect(second.lines.join("\n")).toMatch(/newest playable copy stays as it is/);
    expect(second.copy).toMatchObject({ made: "kept", from: "the owner's send-back to T3" });
  });

  it("keeps nothing for a game that has never had a screen, and says so", async () => {
    const s = scratch();
    made.push(s);
    const kept = await keepPlayable({ repo: s.repo, game: "demo", runDir: join(s.root, "runs", "demo"), why: "a step back to T3", now: NOW });
    expect(kept).toEqual({ copy: null, lines: ["no playable copy of demo is kept: the trunk holds no client for it"] });
  });
});
