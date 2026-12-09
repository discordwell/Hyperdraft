// The run's folder, `yard/runs/<game>/`, is the run's record and is tracked in git (DESIGN 2.1): the journal, the
// state, the late notes, the asks, the results, the verdicts, STATUS.md. `advance` writes it, and so do `yard ask`,
// `yard note` and the stages' agents (their notes and reports), all in the trunk's checkout. Nobody committed it, so it
// sat there uncommitted and would have been lost with the checkout (2026-12-08).
//
// The runner commits it, by name, at the end of each advance: on the trunk, in the trunk's checkout, under the trunk's
// lock, so a commit never lands between a stage end's merge and its fast-forward. The next stage end's push carries it
// to the remote. No lane's paths hold `yard/runs/`, so a stage never commits a run folder and a lane's merge of the
// trunk never conflicts on one; and a stage end whose trunk moved only in run folders does not run its loop again
// (stage.ts `onlyRunFolders`). A key or a token in what would be committed (guard.ts) commits nothing, and the line
// names each file and line.

import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { isAbsolute, join, relative } from "node:path";
import { secretsIn } from "./guard.ts";
import * as L from "./lanes.ts";
import { underTrunkLock } from "./stage.ts";

export type Committed = { readonly commit: string | null; readonly lines: readonly string[] };

const NONE: Committed = { commit: null, lines: [] };

/** Where a file to be committed holds a key or a token: `path:line`, never what was found (the repository is public). */
function secretsInChanges(top: string, rel: string): string[] {
  const out: string[] = [];
  let file = "";
  let n = 0;
  for (const l of L.git(top, ["diff", "-U0", "--no-color", "--no-ext-diff", "--no-textconv", "--", rel]).split("\n")) {
    if (l.startsWith("+++ ")) file = l.slice(4).replace(/^"?b\//, "").replace(/"$/, "");
    else if (/^@@ -\S+ \+(\d+)/.test(l)) n = Number(/^@@ -\S+ \+(\d+)/.exec(l)![1]);
    else if (l.startsWith("+") && file !== "/dev/null") {
      if (secretsIn(l.slice(1)).length > 0) out.push(`${file}:${n}`);
      n += 1;
    }
  }
  for (const f of L.git(top, ["ls-files", "--others", "--exclude-standard", "--", rel]).split("\n").filter(Boolean)) {
    const p = join(top, f);
    if (!existsSync(p) || statSync(p).size > 1 << 24) continue;
    const text = readFileSync(p);
    if (text.includes(0)) continue;
    text
      .toString("utf8")
      .split("\n")
      .forEach((line, i) => {
        if (secretsIn(line).length > 0) out.push(`${f}:${i + 1}`);
      });
  }
  return out;
}

/**
 * Commits the run folder `dir` of `game` on the trunk, in the trunk's checkout `repo`, by its path alone: a file of
 * the checkout's own outside it stays as it was, staged or not. Nothing to commit, a run folder outside the repository
 * or one git ignores (a test's) commits nothing and says nothing. A checkout not on the trunk, a commit git refuses or
 * a secret commits nothing and says why.
 */
export async function commitRunFolder(a: { readonly repo: string; readonly dir: string; readonly game: string; readonly now: string }): Promise<Committed> {
  if (!existsSync(a.dir)) return NONE;
  const top = L.topOf(a.repo);
  const rel = relative(top, realpathSync(a.dir));
  if (rel === "" || rel.startsWith("..") || isAbsolute(rel)) return NONE;
  if (L.gitTry(top, ["check-ignore", "-q", "--", join(rel, "run.json")]).code === 0) return NONE;
  let trunk: string;
  try {
    trunk = L.readConfig(top).trunk;
  } catch {
    return { commit: null, lines: [`the run folder is not committed: this machine has no lanes, so the trunk is not known (\`pnpm yard stage lanes --make <folder>\`)`] };
  }
  const on = L.gitTry(top, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
  if (on.code !== 0 || on.out.trim() !== trunk) return { commit: null, lines: [`the run folder is not committed: the checkout it is in is on ${on.code === 0 ? on.out.trim() : "a detached head"}, not the trunk ${trunk}`] };
  return underTrunkLock(top, async () => {
    if (L.git(top, ["status", "--porcelain=v1", "--untracked-files=all", "--", rel]).trim() === "") return NONE;
    const secrets = secretsInChanges(top, rel);
    if (secrets.length > 0) return { commit: null, lines: [`the run folder is not committed: it holds a key or a token at ${secrets.join(", ")}; take it out, and the next advance commits the folder`] };
    L.git(top, ["add", "-A", "--", rel]);
    const r = L.gitTry(top, ["commit", "--quiet", "-m", `run(${a.game}): the run's record at ${a.now}`, "--", rel]);
    if (r.code !== 0) return { commit: null, lines: [`the run folder is not committed: ${(r.err || r.out).trim().split("\n")[0]}`] };
    return { commit: L.sha(top, "HEAD"), lines: [] };
  });
}
