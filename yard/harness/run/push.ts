// Pushing the trunk (DESIGN 2.3, step 3 of `stage end`). "yard work should go to main ... in case this hard drive
// dies" (L93): every stage end pushes the trunk. A push is not a release (2.4), and no hosted workflow fires on one
// (L94).
//
// A push has a time limit and fault codes of its own:
//
//   push.rejected      the remote moved; `stage end` fetches, merges and retries, and it is not a failed stage
//   push.hung          the push ran past its limit and was killed, with every process it started
//   push.failed        anything else git refused
//   push.no-renew      the push carries pictures and no command renews the art store's write token
//   push.renew-failed  the renewal failed or hung; nothing was pushed
//
// Only the trunk is pushed, to the one remote, never forced (lanes.ts refuses the rest).

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { atEnd } from "../../packages/tmp/src/index.ts";
import { GIT_ENV, gitTry, refuseNever, sha } from "./lanes.ts";

export type Timed = { readonly code: number | null; readonly out: string; readonly err: string; readonly hung: boolean; readonly ms: number };

const killGroup = (pid: number | undefined, signal: NodeJS.Signals): void => {
  if (pid === undefined) return;
  try {
    process.kill(-pid, signal);
  } catch {
    // the group is gone
  }
};

const groupAlive = (pid: number | undefined): boolean => {
  if (pid === undefined) return false;
  try {
    process.kill(-pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
};

/** The groups running now. A group of its own hears nothing of this process being stopped, so this process tells it. */
const running = new Set<number>();
const stopRunning = (): void => {
  for (const pid of running) killGroup(pid, "SIGTERM");
};

/**
 * Runs a command in a process group of its own. At `limitMs` the whole group is killed and the run is `hung`. When
 * the command ends, whatever it left in its group is killed too: a stage's end leaves no process of its own. Nor does
 * one that is stopped: a `yard playable` stopped by hand left its browser run holding the machine's one browser slot for
 * 25 minutes (2026-12-22). `stop` ends it as its limit does.
 */
export function runTimed(cmd: string, args: readonly string[], cwd: string, limitMs: number, env: NodeJS.ProcessEnv = process.env, credit?: () => number, stop?: AbortSignal): Promise<Timed> {
  return new Promise((done) => {
    const started = Date.now();
    atEnd(stopRunning);
    const child = spawn(cmd, [...args], { cwd, env, detached: true, stdio: ["ignore", "pipe", "pipe"] });
    if (child.pid !== undefined) running.add(child.pid);
    let out = "";
    let err = "";
    let hung = false;
    let settled = false;
    child.stdout.on("data", (d: Buffer) => void (out += d.toString()));
    child.stderr.on("data", (d: Buffer) => void (err += d.toString()));
    let exitCode: number | null = null;
    // Resolves only once the group is gone (or after 5 s), so a caller that reads the process table after a hung
    // run finds none of its processes.
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (child.pid !== undefined) running.delete(child.pid);
      killGroup(child.pid, "SIGKILL");
      const until = Date.now() + 5000;
      const settle = () => {
        if (groupAlive(child.pid) && Date.now() < until) setTimeout(settle, 50);
        else done({ code: hung ? null : exitCode, out, err, hung, ms: Date.now() - started });
      };
      settle();
    };
    // `credit` is time that does not count against the limit (a loop's wait for the machine's worker lock): at the
    // limit it is read again, and the run goes on for whatever of it has not been given yet.
    let given = 0;
    const atLimit = (): void => {
      const more = Math.max(0, Math.floor(credit?.() ?? 0)) - given;
      if (more > 0 && !settled) {
        given += more;
        timer = setTimeout(atLimit, more);
        return;
      }
      end();
    };
    const end = (): void => {
      if (settled) return;
      hung = true;
      killGroup(child.pid, "SIGTERM");
      setTimeout(() => killGroup(child.pid, "SIGKILL"), 2000).unref();
    };
    if (stop?.aborted === true) end();
    else stop?.addEventListener("abort", end, { once: true });
    let timer = setTimeout(atLimit, limitMs);
    child.on("error", (e) => {
      err += String(e);
      finish();
    });
    child.on("close", (code) => {
      exitCode ??= code;
      finish();
    });
    // A grandchild that holds the pipes open must not keep the run alive: a second after the command exits, its
    // group is killed (in finish) whether the pipes have closed or not.
    child.on("exit", (code) => {
      exitCode = code;
      setTimeout(finish, 1000).unref();
    });
  });
}

export type PushFault = "push.rejected" | "push.hung" | "push.failed" | "push.no-renew" | "push.renew-failed";
export type PushOut = { readonly ok: true; readonly ms: number; readonly note: string } | { readonly ok: false; readonly code: PushFault; readonly message: string };

const REJECTED = /\[rejected\]|non-fast-forward|fetch first|\(stale info\)|Updates were rejected|cannot lock ref/;

/** `git push <remote> <trunk>`, under a time limit: the local branch of that name, or `from`, a commit no branch here need hold. */
export async function pushTrunk(repo: string, remote: string, trunk: string, limitS: number, from = `refs/heads/${trunk}`): Promise<PushOut> {
  const args = ["push", "--porcelain", remote, `${from}:refs/heads/${trunk}`];
  refuseNever(args);
  const r = await runTimed("git", args, repo, limitS * 1000, GIT_ENV());
  if (r.hung) return { ok: false, code: "push.hung", message: `the push ran past its limit of ${limitS} s and was stopped with every process it started; nothing is known to have reached ${remote}` };
  if (r.code === 0) return { ok: true, ms: r.ms, note: /\[up to date\]|Everything up-to-date/.test(r.out + r.err) ? "already there" : "pushed" };
  const said = (r.err || r.out).trim().split("\n").slice(-3).join(" ");
  if (REJECTED.test(r.out + r.err)) return { ok: false, code: "push.rejected", message: `${remote} holds commits the trunk does not: ${said}` };
  return { ok: false, code: "push.failed", message: said || `git push exited ${r.code}` };
}

export type FetchOut = { readonly ok: true } | { readonly ok: false; readonly code: "fetch.hung" | "fetch.failed"; readonly message: string };

/** `git fetch <remote> <trunk>`, under a time limit. */
export async function fetchTrunk(repo: string, remote: string, trunk: string, limitS: number): Promise<FetchOut> {
  const args = ["fetch", "--no-tags", remote, `+refs/heads/${trunk}:refs/remotes/${remote}/${trunk}`];
  // The `+` here updates a remote-tracking ref, which only mirrors the remote. It is not a forced push.
  refuseNever(args);
  const r = await runTimed("git", args, repo, limitS * 1000, GIT_ENV());
  if (r.hung) return { ok: false, code: "fetch.hung", message: `the fetch ran past ${limitS} s and was stopped` };
  if (r.code !== 0) return { ok: false, code: "fetch.failed", message: (r.err || r.out).trim().split("\n").slice(-2).join(" ") };
  return { ok: true };
}

/** A file that is a picture: these travel through the art store (Git LFS) and need its write token. */
export const PICTURE = /\.(png|jpe?g|webp|gif|avif|bmp|tiff?)$/i;

/** The pictures among what a push of the trunk would send: files changed since the remote's trunk. */
export function picturesToPush(repo: string, remote: string, trunk: string): readonly string[] {
  const there = sha(repo, `refs/remotes/${remote}/${trunk}`);
  const range = there === null ? [trunk] : [`${there}..${trunk}`];
  const r = gitTry(repo, ["log", "--format=", "--name-only", "--diff-filter=AMRC", ...range]);
  return [...new Set(r.out.split("\n").filter((f) => PICTURE.test(f)))];
}

/** The repository's own art store helper, from its root: it wires a git credential helper that mints a token on demand. */
export const RENEW_SCRIPT = "infra/giftless/scripts/issue-token.sh";

/**
 * The renewal a run uses when lanes.json names none (`renew` absent; null says never): the repository's own helper,
 * installed for the remote's `<owner>/<repo>`, when the repository holds it. Without this a run whose lanes named none
 * never pushed again once a picture was in the trunk (the HD dry run, 2026-12-09), though the helper was there.
 */
export function defaultRenew(repo: string, remote: string | null): readonly string[] | null {
  if (remote === null || !existsSync(join(repo, RENEW_SCRIPT))) return null;
  const url = gitTry(repo, ["remote", "get-url", remote]).out.trim();
  const m = /[:/]([^/:]+\/[^/]+?)(?:\.git)?\/?$/.exec(url);
  return m === null ? null : [join(repo, RENEW_SCRIPT), "--install", m[1]!];
}

/** How a run names its renewal, for a stage end that has none. */
export const RENEW_FIX = "name the command that renews the art store's write token: `pnpm yard stage lanes --renew \"<command>\"`, then `pnpm yard stage end` again pushes";

/** Renews the art store's write token before a push that carries pictures. An expired one loops and neither fails nor ends. */
export async function renewToken(cmd: readonly string[] | null | undefined, cwd: string, limitS: number): Promise<{ readonly ok: true } | { readonly ok: false; readonly code: PushFault; readonly message: string }> {
  if (cmd === null || cmd === undefined || cmd.length === 0)
    return { ok: false, code: "push.no-renew", message: `the push carries pictures and lanes.json names no \`renew\` command for the art store's write token, and the repository has no ${RENEW_SCRIPT}; nothing was pushed: ${RENEW_FIX}` };
  const r = await runTimed(cmd[0]!, cmd.slice(1), cwd, limitS * 1000);
  if (r.hung || r.code !== 0) return { ok: false, code: "push.renew-failed", message: `renewing the art store's write token ${r.hung ? `ran past ${limitS} s` : `exited ${r.code}`}; nothing was pushed` };
  return { ok: true };
}
