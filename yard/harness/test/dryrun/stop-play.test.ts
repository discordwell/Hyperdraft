// The dry run to the first stop with a game whose client imports a file outside the default cones (harness unit HU,
// 2026-12-11, ask T8-play-sparse). The scratch repository's trunk checkout is sparse as the trunk's was (`yard/` and
// `docs/yard/` only), the probe game's client imports a picture of its art run, and the lanes' build is a stub that
// takes that picture as a client's build does. The slice's end builds the stop's play copy in its graphics lane, the run
// folder records it, the page names the command and its address, and `pnpm yard play` serves it from the trunk's
// checkout, which could not build the client.

import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildRefusal } from "../../cmd/play.ts";
import { readCopy } from "../../run/play-copy.ts";
import { CONFIG_DIR, run as git, write } from "../stage/scratch.ts";
import { YARD } from "../toy.ts";
import { CLEAN } from "./scripts.ts";
import { DryRun, drive } from "./session.ts";

const BUILD = `import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
const at = (k) => process.argv[process.argv.indexOf(k) + 1];
const game = at("--game"), out = at("--out");
const art = "../art-runs/yard-" + game + "/final/print/hero.png";
if (!existsSync(art)) { console.error("could not resolve " + art); process.exit(1); }
mkdirSync(out, { recursive: true });
copyFileSync(art, out + "/hero.png");
writeFileSync(out + "/index.html", "<!doctype html><title>The probe, drawn</title><img src=hero.png>");
writeFileSync(out + "/play.json", JSON.stringify({ name: "The probe, drawn", variants: [] }));
`;

let run: DryRun;
const fails: string[] = [];
beforeAll(async () => {
  run = new DryRun({ ...CLEAN, name: "a stop to play", stops: [1] });
  const repo = run.lanes.repo;
  write(repo, "yard/games/probe/game.json", `${JSON.stringify({ id: "probe", title: "The probe, drawn", client: "yard/games/probe/client/index.tsx" })}\n`);
  write(repo, "yard/games/probe/client/index.tsx", 'import hero from "../../../../art-runs/yard-probe/final/print/hero.png?url";\nexport default { hero };\n');
  write(repo, "art-runs/yard-probe/final/print/hero.png", "a picture of the probe\n");
  write(repo, "yard/stub-build.mjs", BUILD);
  git(repo, ["add", "-A"]);
  git(repo, ["commit", "-qm", "the probe's client and its art"]);
  git(repo, ["push", "-q", "origin", "main"]);
  git(repo, ["sparse-checkout", "set", "--cone", "yard", "docs/yard"]);
  run.lanes.config({ play: ["node", "stub-build.mjs"] });
  await drive(run, (ok, what) => void (ok || fails.push(what)), (o) => o.standing === "at a stop");
}, 1_800_000);
afterAll(() => {
  run.remove();
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

describe("the first stop, played from the trunk's checkout", () => {
  it("the slice's end left the stop's play copy, built in its graphics lane from the commit it merged", () => {
    expect(fails).toEqual([]);
    const copy = readCopy(run.dir, 1)!;
    const merge = run.journal().find((r) => r.event === "merge" && r.stage === "T7")!;
    expect(copy).toMatchObject({ game: "probe", stop: 1, stage: "T7", lane: "graphics", commit: merge["commit"], folder: "play/probe/stop-1", imports: ["art-runs/yard-probe/final/print"] });
    const end = readFileSync(join(run.dir, "results", "T7", `r${merge.round}`, "stage-end.log"), "utf8");
    expect(end).toMatch(/the play copy for stop 1 is built at \w+ in the graphics lane/);
    expect(end).toContain("the trunk's checkout lacks art-runs/yard-probe/final/print, so it serves the copy");
    // The trunk's checkout holds no art, and says so before it builds.
    expect(existsSync(join(run.lanes.repo, "art-runs"))).toBe(false);
    expect(buildRefusal(run.lanes.repo, "probe")).toMatch(/git sparse-checkout add art-runs\/yard-probe\/final\/print/);
  });

  it("the page's first screen names the command that serves it and the address", () => {
    const html = readFileSync(join(run.dir, "stops", "1", "index.html"), "utf8");
    const first = html.slice(html.indexOf('<section id="first">'), html.indexOf("</section>", html.indexOf('<section id="first">')));
    expect(first).toContain("<code>pnpm yard play --game probe</code>");
    expect(first).toContain("<code>http://127.0.0.1:4840/</code>");
    expect(first).toContain("Built from the slice as it passed on");
  });

  it("`pnpm yard play` serves the copy from the trunk's checkout", async () => {
    const p = spawn(process.execPath, [join(YARD, "harness/bin/yard.ts"), "play", "--game", "probe", "--runs", run.runs, "--repo", run.lanes.repo, "--port", "0", "--logs", join(run.root, "logs")], { cwd: YARD, stdio: ["ignore", "pipe", "pipe"] });
    try {
      const url = await new Promise<string>((done, fail) => {
        let said = "";
        p.stdout.on("data", (b: Buffer) => {
          said += b.toString();
          const m = / at (http:\/\/127\.0\.0\.1:\d+\/)/.exec(said);
          if (m) done(m[1]!);
        });
        p.stderr.on("data", (b: Buffer) => (said += b.toString()));
        p.once("exit", (code) => fail(new Error(`yard play exited ${code}: ${said}`)));
      });
      const r = await fetch(url);
      expect(r.status).toBe(200);
      expect(await r.text()).toContain("The probe, drawn");
      expect(await (await fetch(new URL("hero.png", url))).text()).toBe("a picture of the probe\n");
    } finally {
      p.kill("SIGINT");
    }
  });
});
