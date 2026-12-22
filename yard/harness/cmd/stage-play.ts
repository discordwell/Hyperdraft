// `pnpm yard stage-play --game <id>`: serves the game's newest playable copy (run/play-copy.ts `newestPlayable`), whatever the
// trunk holds now, and builds only when asked. A stage a stop's page needs leaves the copy at its end, built in its lane
// while the lane holds everything the client imports (run/play-copy.ts), so the command works from the trunk's checkout
// whatever its cones hold (the second game's first stop, 2026-12-11, ask T8-play-sparse: the command built, and failed
// for want of the art the checkout's cones did not hold). The play server (tools/play-server/serve.ts) serves the copy
// and takes its run logs; it opens the game straight in unless the game is in tuning and has variants to choose from.
//
// A preview never holds a lane (2026-12-12: a play server started from a lane's yard/ folder worked in that lane, so
// the third game's style stage could not start, "T7 is not parked", and the second game's map round, every gate check
// passing, failed its end on `process.left`). So the server runs on its own, outside every checkout: the play server
// bundled into one file of Node's own modules (`<git common dir>/yard/play/play-server.mjs`), working in the folder it
// serves (a copy at `<git common dir>/yard/play/<game>/stop-<n>/`, a build at `.../<game>/build/<checkout>/`). The
// shared git folder is no worktree's, so no stage finds the server as its own: it neither works in a lane nor names one
// in its command line (run/stage.ts `processesUnder`). The command prints the address and the server's process, and
// returns; `kill <pid>` stops the server. Run again while that server serves the same folder, it prints the same.
//
//   pnpm yard stage-play --game ID [--stop N] [--variant NAME] [--port N] [--host H] [--logs DIR]   serve the newest copy
//   pnpm yard stage-play --game ID --register REF [--port N] ...                build a commit's or a tag's client, keep and serve it
//   pnpm yard stage-play --game ID --build [--variant NAME] [--port N] ...      build this checkout's client and serve it
//   pnpm yard stage-play --game ID --copy --out DIR                             build into DIR, as a copy (a lane's end runs it)
//   pnpm yard stage-play --game ID --text [--variant NAME]                      the text game on the game's pack (pnpm play)
//
// The newest playable copy is the one built last of a stop's copy (a stage's end), a copy registered from a commit or a
// tag, and a copy kept before a send-back (LN386, BRIEF 5.47: "And the beast was playable."). --register builds REF in
// a scratch checkout beside the game's lanes, never in a lane or the trunk's checkout, keeps it as the newest copy and
// serves it. --stop serves that stop's copy, not the newest. --runs and --repo name the runs folder and the checkout
// (default: this one's). --variant opens the game under one of its variants by address (`?variant=`); a name the game lacks is
// refused with the names it has. --port defaults to the play server's (4840), and a port another server holds gives
// way to a free one, which the line prints; 0 takes any free one.

import { spawn, spawnSync } from "node:child_process";
import { closeSync, cpSync, existsSync, mkdirSync, openSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import { bundleServer } from "../../tools/play-server/bundle.ts";
import { DEFAULT_LOGS, PLAY_FILE, type PlayGame, copyGameOf, playGameOf } from "../../tools/play-server/serve.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { graphicsOf } from "../../loops/client.ts";
import { needClient } from "../../loops/steps.ts";
import { PLAY_PORT, type Playable, addConesLine, clientImports, conesLacking, copyAge, copyName, keepCopy, newestPlayable, readCopy } from "../run/play-copy.ts";
import { alive, writeJson, yardDir } from "../run/lanes.ts";
import type { StopNo } from "../run/state.ts";

export const about = "serve a game's newest playable copy (--register REF: keep a commit's or a tag's; --build: this checkout's client; --text: the text game)";

const YARD = fileURLToPath(new URL("../../", import.meta.url));

/** The command that builds a game's client, from yard/. */
export function buildCommand(id: string): readonly string[] {
  const c = needClient(readManifest(id), "yard stage-play");
  return c.kind === "shell" ? [process.execPath, "packages/shell/bin/build.ts", "--game", id] : ["pnpm", "client:build"];
}

/** Why the game cannot be played under `variant`, or null. */
export function variantRefusal(game: PlayGame, variant: string): string | null {
  const names = game.variants.map((v) => v.name);
  return names.includes(variant) ? null : `${game.name} has no variant ${variant}${names.length === 0 ? " (it has none: play it with no --variant)" : `; its variants are ${names.join(", ")}`}`;
}

/**
 * Why this checkout cannot build the game's client, or null: the folders its client imports outside yard/ and docs/yard/
 * that the checkout's cones lack, with the command that adds them. Said before the build, which would fail deep inside.
 */
export function buildRefusal(checkout: string, id: string): string | null {
  const lacks = conesLacking(checkout, clientImports(checkout, id).outside);
  return lacks.length === 0 ? null : `this checkout cannot build ${id}'s client: it imports ${lacks.join(", ")}, which this checkout's cones do not hold. \`${addConesLine(lacks)}\` adds ${lacks.length === 1 ? "it" : "them"}; or serve the stop's play copy (\`pnpm yard stage-play --game ${id}\`)`;
}

function build(id: string): number {
  const [cmd, ...args] = buildCommand(id);
  console.log(`yard stage-play: building ${id}: ${[cmd === process.execPath ? "node" : cmd, ...args].join(" ")}`);
  return spawnSync(cmd!, args, { cwd: YARD, stdio: "inherit" }).status ?? 1;
}

/**
 * `--copy --out DIR`: builds this checkout's client and leaves it in DIR with what its play page lists (`play.json`).
 * The beds its audio table names and this checkout has not built are built first (tools/audio/report.ts `buildBeds`):
 * they are ignored by git, so a lane that never ran the game's bed build would build a copy with no music.
 */
async function copyInto(id: string, out: string): Promise<number> {
  const m = readManifest(id);
  const why = buildRefusal(resolve(YARD, ".."), id);
  if (why !== null) {
    console.error(`yard stage-play: ${why}`);
    return 2;
  }
  const { buildBeds, loadAudio } = await import("../../tools/audio/report.ts");
  const audio = await loadAudio(m);
  const beds = audio === null ? null : buildBeds(audio, YARD);
  if (beds !== null) console.log(beds.failed === null ? `yard stage-play: the beds were not built here: ${beds.cmd} built them` : `yard stage-play: the beds were not built here, and \`${beds.cmd}\` could not build them: ${beds.failed}; the copy has no music until it can`);
  const code = build(id);
  if (code !== 0) return code;
  const dist = graphicsOf(m, needClient(m, "yard stage-play")).dist;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cpSync(dist, out, { recursive: true });
  writeFileSync(join(out, PLAY_FILE), `${JSON.stringify(await playGameOf(id), null, 2)}\n`);
  console.log(`yard stage-play: ${id}'s client is built into ${out}`);
  return 0;
}

/** The copy a run records for the game: the stop named, else the newest playable. */
function recorded(runs: string, id: string, stop: StopNo | null): Playable | null {
  const dir = join(runs, id);
  if (stop === null) return newestPlayable(dir);
  const c = readCopy(dir, stop);
  return c === null ? null : { ...c, made: "stage-end" };
}

/** A game's id as the folders name it. */
const GAME_ID = /^[a-z0-9][a-z0-9-]*$/;

export async function main(argv: readonly string[]): Promise<number> {
  const { values: o } = parseArgs({
    args: [...argv],
    options: {
      game: { type: "string" },
      variant: { type: "string" },
      port: { type: "string", default: String(PLAY_PORT) },
      host: { type: "string", default: "127.0.0.1" },
      logs: { type: "string", default: DEFAULT_LOGS },
      text: { type: "boolean", default: false },
      build: { type: "boolean", default: false },
      copy: { type: "boolean", default: false },
      out: { type: "string" },
      stop: { type: "string" },
      runs: { type: "string" },
      repo: { type: "string" },
      register: { type: "string" },
    },
  });
  if (o.game === undefined) {
    console.error("yard stage-play: --game <id> names the game");
    return 2;
  }
  if (o.copy) {
    if (o.out === undefined) {
      console.error("yard stage-play: --copy builds into the folder --out names");
      return 2;
    }
    return copyInto(o.game, resolve(o.out));
  }
  if (!GAME_ID.test(o.game)) {
    console.error(`yard stage-play: '${o.game}' is not a game's id`);
    return 2;
  }
  const id = o.game;
  if (o.text) return spawnSync(process.execPath, ["packages/protocol/bin/play.ts", "--game", readManifest(id).id, ...(o.variant === undefined ? [] : ["--variant", o.variant])], { cwd: YARD, stdio: "inherit" }).status ?? 1;
  const stop = o.stop === undefined ? null : Number(o.stop);
  if (stop !== null && stop !== 1 && stop !== 2 && stop !== 3) {
    console.error("yard stage-play: --stop is 1, 2 or 3");
    return 2;
  }
  const repo = resolve(o.repo ?? join(YARD, ".."));
  const runs = resolve(o.runs ?? join(YARD, "runs"));
  const now = new Date().toISOString();
  let registered: Playable | null = null;
  if (o.register !== undefined) {
    const kept = await keepCopy({ repo, game: id, ref: o.register, runDir: join(runs, id), made: "registered", now });
    for (const l of kept.lines) console.log(`yard stage-play: ${l}`);
    if (kept.copy === null) return 1;
    registered = kept.copy;
  }
  // A copy is served by its own record and the play page it carries: the trunk's manifest is not read, so a copy serves
  // while a rework has taken the client off the trunk (LN386).
  const copy = registered ?? (o.build ? null : recorded(runs, id, stop));
  let dir: string;
  let game: PlayGame;
  let from: string;
  if (copy !== null) {
    dir = join(yardDir(repo), copy.folder);
    if (!existsSync(join(dir, "index.html"))) {
      console.error(`yard stage-play: ${copyName(copy)} of ${id} is recorded and not on this machine; \`pnpm yard stage-play --game ${id} --register ${copy.commit.slice(0, 12)}\` builds it again here, and \`pnpm yard stage-play --game ${id} --build\` builds this checkout's client instead`);
      return 2;
    }
    game = copyGameOf(dir) ?? (await playGameOf(id));
    from = `${copyName(copy)}, ${copyAge(copy, now)}`;
  } else if (o.build) {
    // This checkout's build, copied out of it, so the server holds nothing of the checkout (a lane, perhaps).
    dir = join(yardDir(repo), buildFolderName(id, resolve(YARD, "..")));
    const code = await copyInto(id, dir);
    if (code !== 0) return code;
    game = copyGameOf(dir) ?? (await playGameOf(id));
    from = "this checkout's build";
  } else {
    console.error(`yard stage-play: no play copy of ${id} is recorded${stop === null ? "" : ` for stop ${stop}`} (the stage before a stop leaves one at its end; \`--register <commit or tag>\` keeps one); \`pnpm yard stage-play --game ${id} --build\` builds this checkout's client`);
    return 2;
  }
  if (o.variant !== undefined) {
    const why = variantRefusal(game, o.variant);
    if (why !== null) {
      console.error(`yard stage-play: ${why}`);
      return 2;
    }
  }
  if (copyGameOf(dir) === null) writeFileSync(join(dir, PLAY_FILE), `${JSON.stringify(game, null, 2)}\n`);
  const s = await serveApart(repo, dir, { port: Number(o.port), host: o.host, logs: resolve(o.logs) });
  if ("error" in s) {
    console.error(`yard stage-play: ${s.error}`);
    return 1;
  }
  const at = `${s.serving.url}${o.variant === undefined ? "" : `index.html?variant=${encodeURIComponent(o.variant)}`}`;
  console.log(`yard stage-play: ${game.name} at ${at}, ${from}${s.again ? ", served already" : ""}. The server works in ${relative(yardDir(repo), dir)} of the repository's shared git folder, outside every checkout, so no stage's lane holds it (run logs to ${s.serving.logs}); \`kill ${s.serving.pid}\` stops it`);
  return 0;
}

// ---- the server, on its own ------------------------------------------------------------------------------------------

/** Where `yard stage-play` keeps the play server it runs, from the shared git folder's `yard/`. */
const SERVER_FILE = "play/play-server.mjs";

/** Where a checkout's own build is served from: one folder a game and checkout, outside every checkout. */
const buildFolderName = (game: string, checkout: string): string => `play/${game}/build/${createHash("sha1").update(realpathSync(checkout)).digest("hex").slice(0, 12)}`;

/** What `yard stage-play` records beside a folder it serves (`<folder>.serving.json`): the server's process and its address. */
type Serving = { readonly pid: number; readonly url: string; readonly dir: string; readonly logs: string; readonly started: string };

const servingFile = (dir: string): string => `${dir}.serving.json`;

/** The server a folder's record names, while that process still runs the bundled server on that folder; else null. */
function servingNow(dir: string): Serving | null {
  let s: Serving;
  try {
    s = JSON.parse(readFileSync(servingFile(dir), "utf8")) as Serving;
  } catch {
    return null;
  }
  if (!alive(s.pid)) return null;
  const command = spawnSync("ps", ["-o", "command=", "-p", String(s.pid)], { encoding: "utf8" }).stdout ?? "";
  return command.includes(SERVER_FILE.split("/").at(-1)!) && command.includes(dir) ? s : null;
}

/**
 * Starts the bundled play server on `dir` in a session of its own, working in `dir`, and waits for its address. A
 * server the folder's record names that still serves it is the answer (`again`). A port another process holds gives
 * way to any free one.
 */
async function serveApart(repo: string, dir: string, o: { readonly port: number; readonly host: string; readonly logs: string }): Promise<{ readonly serving: Serving; readonly again: boolean } | { readonly error: string }> {
  const now = servingNow(dir);
  if (now !== null) return { serving: now, again: true };
  const server = await bundleServer(join(yardDir(repo), SERVER_FILE));
  for (const port of o.port === 0 ? [0] : [o.port, 0]) {
    const log = `${dir}.serving.log`;
    const fd = openSync(log, "w");
    // The file's own path: node names the main module by its real path, and the server's command line test reads it.
    const child = spawn(process.execPath, [realpathSync(server), "--dir", dir, "--port", String(port), "--host", o.host, "--logs", o.logs], { cwd: dir, detached: true, stdio: ["ignore", fd, fd] });
    closeSync(fd);
    let exited: number | null = null;
    child.once("exit", (code) => (exited = code ?? 1));
    child.unref();
    const said = (): string => (existsSync(log) ? readFileSync(log, "utf8") : "");
    for (let i = 0; i < 300 && exited === null && !/play server: http/.test(said()); i++) await sleep(50);
    const url = /play server: (http:\/\/\S+\/)/.exec(said())?.[1];
    if (url !== undefined && child.pid !== undefined) {
      const serving: Serving = { pid: child.pid, url, dir, logs: o.logs, started: new Date().toISOString() };
      writeJson(servingFile(dir), serving);
      return { serving, again: false };
    }
    if (exited === null && child.pid !== undefined) process.kill(child.pid, "SIGTERM");
    if (!/EADDRINUSE/.test(said())) return { error: `the play server did not start: ${said().trim().split("\n").slice(-3).join(" ").slice(0, 300) || "it said nothing in 15 s"}` };
  }
  return { error: "the play server found no free port" };
}
