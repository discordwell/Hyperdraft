// The server that shows one game from this checkout (`yard play`, `yard new`): started in a process of its own, kept on
// record in the repository's shared git folder, and never a second one beside it. The record is by game and checkout, so
// the built page and the live one (`--live`) take each other's place at one address.

import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { closeSync, mkdirSync, openSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { type AddressInfo, createServer } from "node:net";
import { dirname, join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

/** The server on record: its process, the command that process runs, and the address it answers at. */
export type Serving = { readonly pid: number; readonly command: string; readonly url: string; readonly live: boolean; readonly started: string };

/** Where a game's page from this checkout lives, outside every checkout: a build of the checkout never empties the page somebody is playing. */
export function servedFolder(checkout: string, game: string): string {
  const git = spawnSync("git", ["rev-parse", "--git-common-dir"], { cwd: checkout, encoding: "utf8" });
  if (git.status !== 0) throw new Error(`${checkout} is no git checkout: ${git.stderr.trim()}`);
  return join(resolve(checkout, git.stdout.trim()), "yard/play", game, "build", createHash("sha1").update(realpathSync(checkout)).digest("hex").slice(0, 12));
}

/** The command a process runs, or "" for none. */
const commandOf = (pid: number): string => (spawnSync("ps", ["-ww", "-o", "command=", "-p", String(pid)], { encoding: "utf8" }).stdout ?? "").trim();

const recordOf = (dir: string): string => `${dir}.serving.json`;
/** What a folder's server says as it runs. */
export const logOf = (dir: string): string => `${dir}.serving.log`;

/** The server on record for a folder while its process still runs, else null. A process id used again by another command is not it. */
export function servingNow(dir: string): Serving | null {
  let s: Serving;
  try {
    s = JSON.parse(readFileSync(recordOf(dir), "utf8")) as Serving;
  } catch {
    return null;
  }
  const command = commandOf(s.pid);
  return command !== "" && command === s.command ? s : null;
}

/** Stops the server on record for a folder, and waits until it is gone. */
export async function stopServing(dir: string): Promise<void> {
  const s = servingNow(dir);
  if (s !== null) {
    process.kill(s.pid, "SIGTERM");
    for (let i = 0; i < 100 && servingNow(dir) !== null; i++) await sleep(50);
    if (servingNow(dir) !== null) process.kill(s.pid, "SIGKILL");
  }
  rmSync(recordOf(dir), { force: true });
}

export type Start = {
  /** The served folder (`servedFolder`): the record and the server's log stand beside it. */
  readonly dir: string;
  readonly live: boolean;
  /** Node's arguments, before `--port` and `--host`. The server prints `play server: <address>` once it answers. */
  readonly args: readonly string[];
  readonly cwd: string;
  readonly port: number;
  readonly host: string;
};

/** The first port from `from` up that nothing on this machine holds; 0 is any free one. */
async function freePort(from: number, host: string): Promise<number> {
  for (let port = from; port < 65536; port++) {
    const probe = createServer();
    const free = await new Promise<boolean>((done) => probe.once("error", () => done(false)).listen(port, host, () => done(true)));
    if (!free) continue;
    const at = (probe.address() as AddressInfo).port;
    await new Promise((done) => probe.close(done));
    return at;
  }
  throw new Error(`no port from ${from} up is free on ${host}`);
}

/** Starts the server in place of the one on record. A port another process holds gives way to the next free one. */
export async function startServing(o: Start): Promise<Serving> {
  await stopServing(o.dir);
  mkdirSync(dirname(o.dir), { recursive: true });
  const log = logOf(o.dir);
  const fd = openSync(log, "w");
  const child = spawn(process.execPath, [...o.args, "--port", String(await freePort(o.port, o.host)), "--host", o.host], { cwd: o.cwd, detached: true, stdio: ["ignore", fd, fd] });
  closeSync(fd);
  let exited = false;
  child.once("exit", () => (exited = true));
  child.unref();
  let url: string | undefined;
  for (let i = 0; i < 1200 && !exited && url === undefined; i++) {
    await sleep(50);
    url = /play server: (http:\/\/\S+\/)/.exec(readFileSync(log, "utf8"))?.[1];
  }
  if (url === undefined || child.pid === undefined) {
    if (!exited && child.pid !== undefined) process.kill(child.pid, "SIGTERM");
    throw new Error(`the server did not start (its log is ${log}): ${readFileSync(log, "utf8").trim().slice(0, 600) || "it said nothing in 60 s"}`);
  }
  const serving: Serving = { pid: child.pid, command: commandOf(child.pid), url, live: o.live, started: new Date().toISOString() };
  writeFileSync(`${recordOf(o.dir)}.tmp`, `${JSON.stringify(serving, null, 2)}\n`);
  renameSync(`${recordOf(o.dir)}.tmp`, recordOf(o.dir));
  return serving;
}
