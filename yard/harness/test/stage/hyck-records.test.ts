// The HY check's own plants of gap 2 (a run's record names no machine). Harness unit HY's builder planted seven lines
// in a seat's note. Here the shapes a session meets that its plant has not: the second machine's own folder in a job's
// log copied into a report, an address at the end of a sentence, this machine's name in capitals, an ssh alias in
// backticks, a file link a browser check prints, and a path inside a JSON verdict; and beside them what names no machine
// and must commit (a version, a time, the system's interpreter, a home-relative path, a record form). Before the HY
// check, an address that ended a sentence and a file link to an account's folder were committed as they stood.

import { rmSync, writeFileSync } from "node:fs";
import { hostname } from "node:os";
import { join } from "node:path";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { hostNames } from "../../run/record-path.ts";
import { commitRunFolder } from "../../run/run-folder.ts";
import { CONFIG_DIR, type Scratch, run, scratch, write } from "./scratch.ts";

const made: Scratch[] = [];
const saved = { ...process.env };
afterAll(() => {
  process.env = { ...saved };
  for (const s of made) s.remove();
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const NOW = "2026-12-14T21:00:00.000Z";
const ALIAS = "hyck-box-alias";

function tracked(): { readonly s: Scratch; readonly dir: string } {
  const s = scratch();
  made.push(s);
  writeFileSync(join(s.repo, ".gitignore"), "yard/runs/*/jobs/\n");
  run(s.repo, ["commit", "-qam", "run folders are tracked"]);
  run(s.repo, ["push", "-q", "origin", "main"]);
  const dir = join(s.repo, "yard/runs/demo");
  write(dir, "run.json", '{ "game": "demo" }\n');
  return { s, dir };
}

beforeEach(() => {
  process.env["YARD_MACHINES"] = join(CONFIG_DIR, "hyck-machines.json");
  writeFileSync(process.env["YARD_MACHINES"], JSON.stringify({ machines: [{ name: "box", ssh: ALIAS, root: "/srv/x", workers: 2, priority: ["nice"] }] }));
});

describe("the commit of a run's records, on the HY check's plants", () => {
  const refused: readonly [string, string, string][] = [
    ["results/T5/r1/p0/fixer.md", "the job's log on the box: /opt/yard-build/wt/hy-a/yard/runs/demo/jobs/T5/x.log", "an absolute folder"],
    ["notes/T5-a.md", "the box answered at 198.51.100.23.", "an address"],
    ["notes/T5-b.md", `ran on ${hostname().toUpperCase()} at noon`, "a host name"],
    ["notes/T5-c.md", `copied over \`${ALIAS}\` with rsync`, "a host name"],
    ["verdicts/T5.json", `{"check":"x","faults":[{"path":"/srv/elsewhere/demo/x.ts"}]}`, "an absolute folder"],
  ];
  for (const [file, line, kind] of refused)
    it(`refuses ${kind} in ${file}, naming the file, its line and the kind alone`, async () => {
      if (kind === "a host name" && line.includes(hostname().toUpperCase()) && hostNames().length === 0) return; // a host name too short to mean it
      const { s, dir } = tracked();
      write(dir, file, `a first line\n${line}\n`);
      const c = await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW });
      expect(c.commit, line).toBeNull();
      expect(c.lines[0]).toContain(`yard/runs/demo/${file}:2 (${kind})`);
      expect(c.lines.join("")).not.toContain(line.split(" ").at(-1)!.replace(/[.`]/g, ""));
      expect(run(s.repo, ["log", "--oneline", "-1"])).not.toContain("run(demo)");
    });

  it("refuses a file link to an account's folder, as a browser check prints it", async () => {
    const { s, dir } = tracked();
    write(dir, "results/T7/r1/p0/looker.md", "the page: file:///Users/someone/shots/a.png\n");
    const c = await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW });
    expect(c.commit).toBeNull();
    expect(c.lines[0]).toContain("yard/runs/demo/results/T7/r1/p0/looker.md:1 (an absolute folder)");
  });

  it("writes an account's path to the repository's tree inside a JSON verdict from the tree's own folders, and commits it", async () => {
    const { s, dir } = tracked();
    write(dir, "verdicts/T6.json", `{"check":"x","faults":[{"path":"/home/someone/yard/runs/demo/run.json"}]}\n`);
    const c = await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW });
    expect(c.lines).toEqual([]);
    expect(run(s.repo, ["show", "main:yard/runs/demo/verdicts/T6.json"])).toContain('"path":"yard/runs/demo/run.json"');
  });

  it("commits what names no machine", async () => {
    const { s, dir } = tracked();
    write(dir, "notes/T5-fine.md", ["node 22.11.0 at 16:13:41", "#!/usr/bin/env node", "~/.cache/yard/workers", "lane:yard/games/demo/x.ts", "yard/runs/demo/state.json", "a seed 1003671 and a ratio 3:1", ""].join("\n"));
    const c = await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW });
    expect(c.lines).toEqual([]);
    expect(c.commit).not.toBeNull();
  });
});
