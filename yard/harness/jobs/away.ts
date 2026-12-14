// A measure's chunk played on a second machine (harness unit HX, gap 2), as `yard job` runs it when the machines file
// names one (run/machines.ts). It stands in for the chunk's own command here, as its process, and ends as the command
// ends there:
//   1. the lane's head commit goes to the machine (nothing uncommitted is measured: the job says so), checked out in a
//      folder of the game's own under the machine's root, its packages installed under the machine's rules;
//   2. the game's lab folder goes there, so the tool reads what it would read here and continues from its cache;
//   3. the tool runs there detached, in a process group of its own under the machine's rules, its group's id recorded,
//      every path of this machine in its command made the machine's;
//   4. each beat the tool's progress files and kept chunks come back with the machine's folders made this machine's (so
//      `yard status` and `yard wait` read them), and its cache's new rows are merged into this machine's by key;
//   5. once it exits, its result files come back where the gate's checks read them, and its {out} where the job reads it.
// A lost connection loses nothing: the tool runs on, and the next beat reads it; a tool the machine lost (a restart)
// starts again and continues from its cache there. Stopped (the job reaped, a budget), it stops the tool's group on the
// machine by the id it recorded, never by a pattern.
//
//   node harness/jobs/away.ts --machine <json> --game <id> --chunk <id> --yard <lane's yard/> --runs <runs folder>
//                             --sha <commit> --out <{out} here> [--covered <n>] -- <the chunk's command, filled>
//
// The machine's host is never written to a file of the repository: it lives in the machines file outside it.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { mergeCache } from "../../packages/discover/src/cache.ts";
import type { Machine } from "../run/machines.ts";

/** How often the machine is read while the tool runs, in ms (YARD_AWAY_BEAT_MS for a test). */
const beatMs = (): number => {
  const n = Number(process.env["YARD_AWAY_BEAT_MS"]);
  return Number.isFinite(n) && n > 0 ? n : 15_000;
};

/** The ssh this machine reaches another with: `ssh`, or YARD_SSH (a test's stand-in, which runs the line here). */
const sshCmd = (): string => process.env["YARD_SSH"] ?? "ssh";

/** One argument quoted for the machine's shell. */
export const q = (s: string): string => `'${s.replace(/'/g, `'\\''`)}'`;

/** Where things are on the machine for one game's measures. */
export type AwayPlaces = { readonly yard: string; readonly runs: string; readonly repo: string; readonly wt: string; readonly job: string; readonly lock: string; readonly tmp: string };

export function placesOn(m: Machine, game: string, chunkKey: string): AwayPlaces {
  const wt = `${m.root}/wt/measure-${game}`;
  return { repo: `${m.root}/repo`, wt, yard: `${wt}/yard`, runs: `${m.root}/runs`, job: `${m.root}/jobs/${game}/${chunkKey}`, lock: `${m.root}/lock`, tmp: `${m.root}/tmp` };
}

/**
 * The chunk's command as the machine runs it: this machine's node named `node`, its lane's yard/ and its runs folder
 * made the machine's. Refused, naming the argument, when one still names a folder of this machine (the box has none of
 * them), so the chunk runs here.
 */
export function awayArgv(cmd: readonly string[], here: { readonly yard: string; readonly runs: string; readonly node: string }, there: AwayPlaces): string[] | { readonly refused: string } {
  const out: string[] = [];
  for (const a of cmd) {
    if (a === here.node) {
      out.push("node");
      continue;
    }
    const mapped = a.split(here.runs).join(there.runs).split(here.yard).join(there.yard);
    const local = /(?:^|[=:,])(\/(?:Users|home|private|var|tmp|Volumes)\/[^\s,]*)/.exec(mapped);
    if (local !== null && !local[1]!.startsWith(`${there.runs}/`) && !local[1]!.startsWith(`${there.wt}/`)) return { refused: `its command names ${local[1]}, a folder of this machine the other has not` };
    out.push(mapped);
  }
  return out;
}

/** The machine's text rewritten as this machine's: its folders, and the paths relative to its yard/. */
export function hereText(text: string, here: { readonly yard: string; readonly runs: string }, there: AwayPlaces): string {
  const relThere = relative(there.yard, there.runs);
  const relHere = relative(here.yard, here.runs);
  return text.split(there.runs).join(here.runs).split(there.yard).join(here.yard).split(`${relThere}/`).join(`${relHere}/`);
}

type Ran = { readonly code: number; readonly out: string; readonly err: string };

export function sh(m: Machine, line: string, input?: string): Ran {
  const r = spawnSync(sshCmd(), ["-o", "BatchMode=yes", "-o", "ConnectTimeout=20", "-o", "ServerAliveInterval=15", m.ssh, line], { encoding: "utf8", input: input ?? "", maxBuffer: 64 * 1024 * 1024 });
  return { code: r.status ?? 255, out: r.stdout ?? "", err: r.stderr ?? "" };
}

function rsync(m: Machine, args: readonly string[], input?: string): Ran {
  const r = spawnSync("rsync", ["-a", "-e", `${sshCmd()} -o BatchMode=yes -o ConnectTimeout=20`, ...args], { encoding: "utf8", input: input ?? "" });
  return { code: r.status ?? 255, out: r.stdout ?? "", err: r.stderr ?? "" };
}

const withEnv = (m: Machine, p: AwayPlaces, extra: Readonly<Record<string, string>>): string =>
  Object.entries({ YARD_LOCK_DIR: p.lock, YARD_LOCK_SLOTS: String(m.workers), YARD_LOCK_KIND: "measure", TMPDIR: p.tmp, XDG_CACHE_HOME: `${m.root}/cache`, GIT_LFS_SKIP_SMUDGE: "1", ...extra })
    .map(([k, v]) => `${k}=${q(v)}`)
    .join(" ");

const pathLine = (m: Machine): string => (m.path === null ? "" : `export PATH=${q(m.path)}:"$PATH"; `);

/** Step 1: the commit there, checked out in the game's folder, its packages installed under the machine's rules. */
export function prepare(m: Machine, p: AwayPlaces, laneYard: string, sha: string, game: string): string | null {
  const init = sh(m, `mkdir -p ${q(m.root)} && (test -d ${q(`${p.repo}/.git`)} || git init -q ${q(p.repo)})`);
  if (init.code !== 0) return `the machine's repository could not be made: ${init.err.trim()}`;
  const push = spawnSync("git", ["-C", laneYard, "push", "-q", "--no-verify", "--force", `${m.ssh}:${p.repo}`, `${sha}:refs/heads/yard-measure/${game}`], { encoding: "utf8", env: { ...process.env, GIT_SSH_COMMAND: `${sshCmd()} -o BatchMode=yes -o ConnectTimeout=20` } });
  if (push.status !== 0) return `the lane's head could not be pushed to the machine: ${(push.stderr ?? "").trim()}`;
  const pr = m.priority.map(q).join(" ");
  const line =
    `set -e; ${pathLine(m)}export GIT_LFS_SKIP_SMUDGE=1; cd ${q(p.repo)}; ` +
    `if [ ! -d ${q(p.wt)} ]; then mkdir -p ${q(`${m.root}/wt`)}; git worktree add -q --no-checkout --detach ${q(p.wt)} ${sha}; git -C ${q(p.wt)} sparse-checkout init --cone >/dev/null; git -C ${q(p.wt)} sparse-checkout set yard docs/yard >/dev/null; fi; ` +
    `git -C ${q(p.wt)} checkout -q --detach ${sha}; mkdir -p ${q(p.job)} ${q(p.lock)} ${q(p.tmp)} ${q(`${m.root}/cache`)} ${q(`${p.runs}/${game}/lab`)}; cd ${q(p.yard)}; ` +
    // The packages, installed again only when the lock file changed, under the machine's rules.
    `lock="$(git rev-parse --verify -q HEAD:yard/pnpm-lock.yaml || true)"; ` +
    `if [ -n "$lock" ] && [ "$(cat .yard-installed 2>/dev/null)" != "$lock" ]; then ${pr} pnpm install --frozen-lockfile > ${q(`${p.job}/install.log`)} 2>&1 || { tail -5 ${q(`${p.job}/install.log`)} >&2; exit 1; }; echo "$lock" > .yard-installed; fi`;
  const r = sh(m, line);
  return r.code === 0 ? null : `the machine could not check out ${sha.slice(0, 12)}: ${(r.err || r.out).trim().split("\n").slice(-3).join(" ")}`;
}

/** Step 2: the game's lab folder there (its live progress files and kept jobs are this machine's, and stay here). */
export function sendLab(m: Machine, p: AwayPlaces, runs: string, game: string): string | null {
  const lab = join(runs, game, "lab");
  if (!existsSync(lab)) return null;
  const mk = sh(m, `mkdir -p ${q(`${p.runs}/${game}/lab`)}`);
  if (mk.code !== 0) return `the machine's lab folder could not be made: ${mk.err.trim()}`;
  const r = rsync(m, ["--exclude", "*.progress.json", "--exclude", "*.progress.json.*", "--exclude", "*.chunks/", `${lab}/`, `${m.ssh}:${p.runs}/${game}/lab/`]);
  return r.code === 0 ? null : `the lab folder could not be sent: ${r.err.trim()}`;
}

/** The line that starts the tool there detached, or attaches to the one already running for this command. */
export function startLine(m: Machine, p: AwayPlaces, runKey: string, argv: readonly string[], env: Readonly<Record<string, string>>, outThere: string): string {
  const pid = `"$(cat ${q(`${p.job}/pid`)} 2>/dev/null)"`;
  const body = `${pathLine(m)}cd ${q(p.yard)}; ${withEnv(m, p, env)} ${argv.map(q).join(" ")}; echo $? > ${q(`${p.job}/exit`)}`;
  return (
    `mkdir -p ${q(p.job)} ${q(dirname(outThere))}; ` +
    `if [ -n ${pid} ] && kill -0 ${pid} 2>/dev/null; then ` +
    `if [ "$(cat ${q(`${p.job}/run`)} 2>/dev/null)" = ${q(runKey)} ]; then echo attached; exit 0; fi; ` +
    `kill -TERM -- -${pid} 2>/dev/null; sleep 2; kill -KILL -- -${pid} 2>/dev/null; fi; ` +
    // The since file marks this run's first start; a tool the machine lost starts again within the same run and keeps it.
    `rm -f ${q(`${p.job}/exit`)} ${q(outThere)}; if [ "$(cat ${q(`${p.job}/run`)} 2>/dev/null)" != ${q(runKey)} ]; then touch ${q(`${p.job}/since`)}; fi; echo ${q(runKey)} > ${q(`${p.job}/run`)}; ` +
    `perl -MPOSIX -e 'POSIX::setsid(); exec @ARGV or die' -- nohup ${m.priority.map(q).join(" ")} bash -c ${q(body)} > ${q(`${p.job}/log`)} 2>&1 < /dev/null & echo $! > ${q(`${p.job}/pid`)}; echo started`
  );
}

/** Where the tool stands there: its exit code once it has one, "alive", or "gone" (the machine lost it). */
export function readState(m: Machine, p: AwayPlaces): { readonly state: "exited"; readonly code: number } | { readonly state: "alive" | "gone" } | { readonly state: "unreached"; readonly why: string } {
  const pid = `"$(cat ${q(`${p.job}/pid`)} 2>/dev/null)"`;
  const r = sh(m, `if [ -f ${q(`${p.job}/exit`)} ]; then echo "exit $(cat ${q(`${p.job}/exit`)})"; elif [ -n ${pid} ] && kill -0 ${pid} 2>/dev/null; then echo alive; else echo gone; fi`);
  if (r.code !== 0) return { state: "unreached", why: (r.err || `ssh exited ${r.code}`).trim() };
  const line = r.out.trim().split("\n").at(-1) ?? "";
  const e = /^exit (\d+)$/.exec(line);
  if (e !== null) return { state: "exited", code: Number(e[1]) };
  return line === "alive" ? { state: "alive" } : { state: "gone" };
}

/** Whether every error rsync printed is a file that was gone when it came to copy it. */
export function goneOnly(err: string): boolean {
  const lines = err.split("\n").map((l) => l.trim()).filter((l) => l !== "");
  return lines.length > 0 && lines.every((l) => /No such file or directory|vanished|some files\/attrs were not transferred|some files vanished|receiver has empty file list|^sent \d|^total size/.test(l));
}

/**
 * Step 4: what has come back since the last beat. The progress files and their kept chunks are written here with the
 * machine's folders made this machine's and the process this runner's (the tool there is this runner's work); each
 * cache's new rows are merged by key. With `all` (the tool exited), every other file of the lab folder too.
 */
export function bringBack(m: Machine, p: AwayPlaces, here: { readonly yard: string; readonly runs: string }, game: string, staging: string, all: boolean): { readonly ok: boolean; readonly added: number; readonly differ: readonly string[]; readonly why: string } {
  mkdirSync(staging, { recursive: true });
  const lab = join(here.runs, game, "lab");
  mkdirSync(lab, { recursive: true });
  // Only what this run wrote since its first start: the game's lab folder there is shared by every run of the game, and
  // a file an older run left (a stopped measure's progress file, another run's result) is no part of this one (the HX
  // check).
  const kinds = all ? "" : ` \\( -name '*.progress.json' -o -path '*.chunks/*' -o -path '*-cache/cache.jsonl' \\)`;
  const since = `"$(if [ -e ${q(`${p.job}/since`)} ]; then echo ${q(`${p.job}/since`)}; else echo ${q(`${p.job}/run`)}; fi)"`;
  // A running chunk's kept job is removed as the chunk ends, often between the listing and the copy, and rsync then
  // exits non-zero: the beat was thrown away whole, and on the box (2026-12-14) a census's progress came back only at
  // its end. A file gone since is no failure: the listing is read again and the copy made again without it, and after
  // three readings the beat keeps what came.
  for (let tries = 1; ; tries++) {
    const list = sh(m, `cd ${q(`${p.runs}/${game}/lab`)} && find . -type f -newer ${since}${kinds} -print`);
    if (list.code !== 0) return { ok: false, added: 0, differ: [], why: (list.err || `ssh exited ${list.code}`).trim() };
    const made = list.out.split("\n").map((l) => l.trim().replace(/^\.\//, "")).filter((l) => l !== "");
    const r = made.length === 0 ? { code: 0, out: "", err: "" } : rsync(m, ["--files-from=-", `${m.ssh}:${p.runs}/${game}/lab/`, `${staging}/`], `${made.join("\n")}\n`);
    if (r.code === 0 || (goneOnly(r.err) && tries === 3)) break;
    if (!goneOnly(r.err)) return { ok: false, added: 0, differ: [], why: r.err.trim() };
  }
  let added = 0;
  const differ: string[] = [];
  const walk = (rel: string): void => {
    const from = join(staging, rel);
    for (const name of readdirSync(from)) {
      const relPath = rel === "" ? name : join(rel, name);
      const src = join(staging, relPath);
      if (statSync(src).isDirectory()) {
        walk(relPath);
        continue;
      }
      if (/-cache[/\\]cache\.jsonl$/.test(relPath)) {
        const merged = mergeCache(join(lab, dirname(relPath)), readFileSync(src, "utf8"));
        added += merged.added;
        differ.push(...merged.differ);
        continue;
      }
      const dest = join(lab, relPath);
      mkdirSync(dirname(dest), { recursive: true });
      let text = hereText(readFileSync(src, "utf8"), here, p);
      if (relPath.endsWith(".progress.json")) {
        try {
          text = `${JSON.stringify({ ...(JSON.parse(text) as Record<string, unknown>), pid: process.pid }, null, 2)}\n`;
        } catch {
          continue; // a file read half written there: the next beat brings it whole
        }
      }
      const tmp = `${dest}.${process.pid}.tmp`;
      writeFileSync(tmp, text);
      renameSync(tmp, dest);
    }
  };
  walk("");
  // A measure that finished there removed the jobs it kept for a replay; those brought back earlier go here too.
  if (all)
    for (const f of readdirSync(lab).filter((x) => x.endsWith(".progress.json"))) {
      try {
        if ((JSON.parse(readFileSync(join(lab, f), "utf8")) as { state?: string }).state === "done") rmSync(join(lab, `${f.slice(0, -".progress.json".length)}.chunks`), { recursive: true, force: true });
      } catch {
        // not a progress file this runner reads
      }
    }
  return { ok: true, added, differ, why: "" };
}

/** Stops the tool's group there by the id it recorded. */
export function stopThere(m: Machine, p: AwayPlaces): Ran {
  const pid = `"$(cat ${q(`${p.job}/pid`)} 2>/dev/null)"`;
  return sh(m, `if [ -n ${pid} ]; then kill -TERM -- -${pid} 2>/dev/null; sleep 2; kill -KILL -- -${pid} 2>/dev/null; fi; true`);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main(argv: readonly string[]): Promise<number> {
  const dash = argv.indexOf("--");
  const at = (k: string): string | undefined => {
    const i = argv.indexOf(k);
    return i < 0 || i > dash ? undefined : argv[i + 1];
  };
  const raw = at("--machine");
  const game = at("--game");
  const chunk = at("--chunk");
  const yard = at("--yard");
  const runs = at("--runs");
  const sha = at("--sha");
  const out = at("--out");
  const covered = at("--covered");
  if (raw === undefined || game === undefined || chunk === undefined || yard === undefined || runs === undefined || sha === undefined || out === undefined || dash < 0) {
    console.error("usage: node harness/jobs/away.ts --machine <json> --game <id> --chunk <id> --yard <dir> --runs <dir> --sha <commit> --out <file> [--covered <n>] -- <command...>");
    return 2;
  }
  const m = JSON.parse(raw) as Machine;
  // The chunk's {out} is a file named for this start's process; there it is one file for the chunk, under the game's
  // jobs/ as here (a fork tool finds the lab folder from it), so a start after a lost one finds the tool it started.
  const chunkKey = `${chunk}-${createHash("sha256").update(dirname(out)).digest("hex").slice(0, 8)}`;
  const p = placesOn(m, game, chunkKey);
  const outThere = `${p.runs}/${game}/jobs/away/${chunkKey}.out.json`;
  const cmd = argv.slice(dash + 1);
  const runKey = createHash("sha256").update(JSON.stringify([sha, cmd.map((a) => (a === out ? "{out}" : a))])).digest("hex").slice(0, 16);
  const here = { yard, runs, node: process.execPath };
  const mapped = awayArgv(cmd.map((a) => (a === out ? outThere : a)), here, p);
  if (!Array.isArray(mapped)) {
    console.error(`away: ${(mapped as { refused: string }).refused}`);
    return 2;
  }
  const argvThere = covered === undefined ? mapped : ["node", "harness/jobs/slots-run.ts", covered, "--", ...mapped];
  const say = (l: string) => console.log(`away (${m.name}): ${l}`);

  let stopping = false;
  const stop = (sig: NodeJS.Signals) => {
    if (stopping) return;
    stopping = true;
    stopThere(m, p);
    process.exit(sig === "SIGTERM" ? 143 : 130);
  };
  process.once("SIGTERM", () => stop("SIGTERM"));
  process.once("SIGINT", () => stop("SIGINT"));

  const why = prepare(m, p, yard, sha, game) ?? sendLab(m, p, runs, game);
  if (why !== null) {
    console.error(`away (${m.name}): ${why}`);
    return 1;
  }
  const start = (): string | null => {
    // YARD_MACHINE: a tool's timing names where its chunks ran (sim progress.ts `machineHere`), so the next job's
    // estimate scales them by this machine's speed (harness/jobs/estimate.ts).
    const r = sh(m, startLine(m, p, runKey, argvThere, { YARD_JOB_CHUNK: chunk, YARD_JOB_WORKERS: String(m.workers), YARD_MACHINE: m.name }, outThere));
    if (r.code !== 0) return `the tool could not be started: ${(r.err || r.out).trim()}`;
    say(`${r.out.trim().split("\n").at(-1)} at ${sha.slice(0, 12)}: ${cmd.slice(1).join(" ").slice(0, 160)}`);
    return null;
  };
  const started = start();
  if (started !== null) {
    console.error(`away (${m.name}): ${started}`);
    return 1;
  }
  const staging = join(dirname(out), `.away-${chunk}`);
  let restarts = 0;
  let unreached = 0;
  for (;;) {
    await sleep(beatMs());
    const s = readState(m, p);
    if (s.state === "unreached") {
      unreached++;
      if (unreached === 1 || unreached % 20 === 0) say(`not reached (${s.why}); the tool runs on there, and is read at the next beat`);
      continue;
    }
    if (unreached > 0) say(`reached again after ${unreached} beat${unreached === 1 ? "" : "s"}`);
    if (s.state === "gone") {
      // The machine lost the tool (a restart there): it starts again and continues from its cache there.
      if (++restarts > 3) {
        console.error(`away (${m.name}): the tool was lost there ${restarts - 1} times`);
        return 1;
      }
      say("the tool is gone there with no exit: started again, from its cache");
      const again = start();
      if (again !== null) {
        console.error(`away (${m.name}): ${again}`);
        return 1;
      }
      continue;
    }
    const back = bringBack(m, p, here, game, staging, s.state === "exited" && s.code === 0);
    if (!back.ok) {
      // Read again at the next beat; a tool that has exited is read once its files come back.
      if (++unreached === 1 || unreached % 20 === 0) say(`its files did not come back (${back.why}); read again at the next beat`);
      continue;
    }
    unreached = 0;
    if (back.differ.length > 0) say(`the cache there holds ${back.differ.length} chunk${back.differ.length === 1 ? "" : "s"} with another result than here (a measure that is not the same on both machines): ${back.differ.slice(0, 3).join(", ")}`);
    if (s.state !== "exited") continue;
    const log = sh(m, `tail -c 20000 ${q(`${p.job}/log`)} 2>/dev/null`).out;
    process.stdout.write(hereText(log, here, p));
    if (s.code === 0) {
      const res = sh(m, `cat ${q(outThere)} 2>/dev/null`);
      if (res.code === 0 && res.out !== "") {
        mkdirSync(dirname(out), { recursive: true });
        writeFileSync(out, hereText(res.out, here, p));
      }
    }
    rmSync(staging, { recursive: true, force: true });
    return s.code;
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(await main(process.argv.slice(2)));
