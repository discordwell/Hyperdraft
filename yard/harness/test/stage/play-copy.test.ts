// A stop's play copy (run/play-copy.ts; harness unit HU, 2026-12-11), on a scratch repository whose trunk checkout is
// sparse as the trunk's was: its cones hold `yard/` and `docs/yard/`, and the game's client imports a picture of its art
// run, outside them. Regression (the second game's first stop, ask T8-play-sparse): the page's command built in the
// trunk's checkout and failed for want of the art; the copy is now built in the stage's lane at its end, recorded in
// the run folder, and served from the trunk's checkout as it stands.

import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { buildRefusal } from "../../cmd/play.ts";
import { commonDir } from "../../run/lanes.ts";
import { clientImports, conesLacking, copyRecordPath, readCopy } from "../../run/play-copy.ts";
import { checkpoint, copyStage, endStage, startStage } from "../../run/stage.ts";
import { type Scratch, run, scratch, write } from "./scratch.ts";

const made: Scratch[] = [];
afterAll(() => made.splice(0).forEach((s) => s.remove()));

/** The stub build a lane runs (lanes.json `play`): it takes the game's art as a client's build does, and fails without it. */
const BUILD = `import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
const at = (k) => process.argv[process.argv.indexOf(k) + 1];
const game = at("--game"), out = at("--out");
const art = "../art-runs/yard-" + game + "/final/print/hero.png";
if (!existsSync(art)) { console.error("could not resolve " + art); process.exit(1); }
mkdirSync(out, { recursive: true });
copyFileSync(art, out + "/hero.png");
writeFileSync(out + "/index.html", "<!doctype html><title>Demo</title><img src=hero.png>");
writeFileSync(out + "/play.json", JSON.stringify({ name: "Demo", variants: [] }));
`;

/** A scratch repository whose demo game has a client that imports a picture of its art run; its trunk checkout sparse. */
function withClient(): Scratch {
  const s = scratch();
  made.push(s);
  write(s.repo, "yard/games/demo/game.json", `${JSON.stringify({ id: "demo", title: "Demo", client: "yard/games/demo/client/index.tsx", lanes: { graphics: ["yard/games/demo/game.json"] } })}\n`);
  write(s.repo, "yard/games/demo/client/index.tsx", 'import hero from "../../../../art-runs/yard-demo/final/print/hero.png?url";\nimport { art } from "./art.ts";\nexport default { hero, art };\n');
  write(s.repo, "yard/games/demo/client/art.ts", 'export const art = import.meta.glob("../../../../art-runs/yard-demo/final/print/*.png", { eager: true });\n');
  write(s.repo, "art-runs/yard-demo/final/print/hero.png", "a picture of the hero\n");
  write(s.repo, "yard/stub-build.mjs", BUILD);
  run(s.repo, ["add", "-A"]);
  run(s.repo, ["commit", "-qm", "the demo game's client and its art"]);
  run(s.repo, ["push", "-q", "origin", "main"]);
  run(s.repo, ["sparse-checkout", "set", "--cone", "yard", "docs/yard"]);
  s.config({ play: ["node", "stub-build.mjs"] });
  return s;
}

describe("a stop's play copy", () => {
  it("is built at the end of the stage before the stop, in its lane, recorded, and served from a trunk checkout that holds no art", async () => {
    const s = withClient();
    const runs = join(s.root, "runs");
    // The trunk's checkout holds the client and not what it imports: building there fails before it starts, by name.
    expect(existsSync(join(s.repo, "art-runs"))).toBe(false);
    expect(clientImports(s.repo, "demo")).toEqual({ outside: ["art-runs/yard-demo/final/print"], missing: ["art-runs/yard-demo/final/print"] });
    expect(buildRefusal(s.repo, "demo")).toMatch(/it imports art-runs\/yard-demo\/final\/print, which this checkout's cones do not hold\. `git sparse-checkout add art-runs\/yard-demo\/final\/print` adds it/);

    startStage({ repo: s.repo, game: "demo", stage: "T7" });
    write(s.lanes["graphics"]!, "yard/games/demo/art/slice.md", "the slice\n");
    checkpoint({ repo: s.repo, game: "demo", stage: "T7", unit: "slice", paths: ["yard/games/demo/art/slice.md"] });
    const r = await endStage({ repo: s.repo, game: "demo", stage: "T7", runs });
    expect(r.state, JSON.stringify(r.faults)).toBe("merged");
    const said = r.lines.join("\n");
    expect(said).toMatch(new RegExp(`the play copy for stop 1 is built at ${r.merged!.slice(0, 12)} in the graphics lane .*play/demo/stop-1.*\`pnpm yard play --game demo\` serves it`));
    expect(said).toContain("demo's client imports art-runs/yard-demo/final/print; the trunk's checkout lacks art-runs/yard-demo/final/print, so it serves the copy and cannot build the client until `git sparse-checkout add art-runs/yard-demo/final/print`");

    const copy = readCopy(join(runs, "demo"), 1)!;
    expect(copy).toMatchObject({ game: "demo", stop: 1, stage: "T7", commit: r.merged, lane: "graphics", folder: "play/demo/stop-1", imports: ["art-runs/yard-demo/final/print"] });
    // The record names no folder of this machine: the run folder is tracked, and the repository public.
    expect(readFileSync(copyRecordPath(join(runs, "demo"), 1), "utf8")).not.toContain(s.root);
    const dir = join(commonDir(s.repo), "yard", copy.folder);
    expect(readFileSync(join(dir, "hero.png"), "utf8")).toBe("a picture of the hero\n");
    expect(conesLacking(s.repo, copy.imports)).toEqual(["art-runs/yard-demo/final/print"]);

    // A copy removed is built again in the lane, at the commit the end merged, and the lane left where it stood.
    rmSync(dir, { recursive: true, force: true });
    const head = run(s.lanes["graphics"]!, ["rev-parse", "HEAD"]).trim();
    const again = await copyStage({ repo: s.repo, game: "demo", stage: "T7", runs });
    expect(again.ok, again.lines.join("\n")).toBe(true);
    expect(existsSync(join(dir, "index.html"))).toBe(true);
    expect(run(s.lanes["graphics"]!, ["rev-parse", "HEAD"]).trim()).toBe(head);
  });

  // Playable first (LN382, 2026-12-14): the probes tune cards after the slice's end, and the copy the owner plays was the
  // slice's until the next stop. A later stage whose merge changes the game's own files builds the newest copy again.
  it("is built again by a later stage whose merge changes what is played, and by none that changes nothing played", async () => {
    const s = withClient();
    const runs = join(s.root, "runs");
    startStage({ repo: s.repo, game: "demo", stage: "T7" });
    write(s.lanes["graphics"]!, "yard/games/demo/art/slice.md", "the slice\n");
    checkpoint({ repo: s.repo, game: "demo", stage: "T7", unit: "slice", paths: ["yard/games/demo/art/slice.md"] });
    expect((await endStage({ repo: s.repo, game: "demo", stage: "T7", runs })).state).toBe("merged");
    expect(readCopy(join(runs, "demo"), 1)?.stage).toBe("T7");
    startStage({ repo: s.repo, game: "demo", stage: "T5" });
    write(s.lanes["gameplay"]!, "yard/games/demo/content/tuned.md", "a card tuned\n");
    checkpoint({ repo: s.repo, game: "demo", stage: "T5", unit: "tuned", paths: ["yard/games/demo/content/tuned.md"] });
    const t5 = await endStage({ repo: s.repo, game: "demo", stage: "T5", runs });
    expect(t5.state, JSON.stringify(t5.faults)).toBe("merged");
    expect(t5.lines.join("\n")).toMatch(new RegExp(`the play copy for stop 1 is built at ${t5.merged!.slice(0, 12)} in the gameplay lane`));
    expect(readCopy(join(runs, "demo"), 1)).toMatchObject({ stage: "T5", commit: t5.merged });
    // A stage that changes nothing of the game's own files builds nothing.
    startStage({ repo: s.repo, game: "demo", stage: "A2" });
    write(s.lanes["gameplay"]!, "yard/packages/players/note.md", "a note\n");
    checkpoint({ repo: s.repo, game: "demo", stage: "A2", unit: "note", paths: ["yard/packages/players/note.md"] });
    const a2 = await endStage({ repo: s.repo, game: "demo", stage: "A2", runs });
    expect(a2.state, JSON.stringify(a2.faults)).toBe("merged");
    expect(a2.lines.join("\n")).not.toMatch(/play copy/);
    expect(readCopy(join(runs, "demo"), 1)?.stage).toBe("T5");
  });

  it("is left by no stage a stop's page does not need, and by none of a game with no client", async () => {
    const s = scratch();
    made.push(s);
    startStage({ repo: s.repo, game: "demo", stage: "G2" });
    write(s.lanes["graphics"]!, "yard/games/demo/art/g2.md", "g2\n");
    checkpoint({ repo: s.repo, game: "demo", stage: "G2", unit: "g2", paths: ["yard/games/demo/art/g2.md"] });
    const g2 = await endStage({ repo: s.repo, game: "demo", stage: "G2", runs: join(s.root, "runs") });
    expect(g2.lines.join("\n")).not.toMatch(/play copy/);
    startStage({ repo: s.repo, game: "demo", stage: "T7" });
    write(s.lanes["graphics"]!, "yard/games/demo/art/t7.md", "t7\n");
    checkpoint({ repo: s.repo, game: "demo", stage: "T7", unit: "t7", paths: ["yard/games/demo/art/t7.md"] });
    const t7 = await endStage({ repo: s.repo, game: "demo", stage: "T7", runs: join(s.root, "runs") });
    expect(t7.lines).toContain("no play copy for stop 1: demo has no client yet, and the stop plays the text game");
  });
});
