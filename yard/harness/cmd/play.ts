// `pnpm yard play --game <id>`: serves the game's latest stop's play copy, as a stop page names it, and builds only when
// asked. A stage a stop's page needs leaves the copy at its end, built in its lane while the lane holds everything the
// client imports (run/play-copy.ts), so the command works from the trunk's checkout whatever its cones hold (the second
// game's first stop, 2026-12-11, ask T8-play-sparse: the command built, and failed for want of the art the checkout's
// cones did not hold). The play server (tools/play-server/serve.ts) serves the copy and takes its run logs; it opens the
// game straight in unless the game is in tuning and has variants to choose from.
//
//   pnpm yard play --game ID [--stop N] [--variant NAME] [--port N] [--host H] [--logs DIR]   serve the recorded copy
//   pnpm yard play --game ID --build [--variant NAME] [--port N] ...      build this checkout's client and serve it
//   pnpm yard play --game ID --copy --out DIR                             build into DIR, as a copy (a lane's end runs it)
//   pnpm yard play --game ID --text [--variant NAME]                      the text game on the game's pack (pnpm play)
//
// --stop serves that stop's copy, not the latest's. --runs and --repo name the runs folder and the checkout (default:
// this one's). --variant opens the game under one of its variants by address (`?variant=`); a name the game lacks is
// refused with the names it has. --port defaults to the play server's (4840); 0 takes any free one. Stops on Ctrl-C.

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import { DEFAULT_LOGS, PLAY_FILE, type PlayGame, copyGameOf, playGameOf, startPlayServer } from "../../tools/play-server/serve.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { graphicsOf } from "../../loops/client.ts";
import { needClient } from "../../loops/steps.ts";
import { PLAY_PORT, type PlayCopy, addConesLine, clientImports, conesLacking, latestCopy, readCopy } from "../run/play-copy.ts";
import { yardDir } from "../run/lanes.ts";
import type { StopNo } from "../run/state.ts";

export const about = "serve a game's latest stop's play copy (--build: build this checkout's client; --text: the text game)";

const YARD = fileURLToPath(new URL("../../", import.meta.url));

/** The command that builds a game's client, from yard/. */
export function buildCommand(id: string): readonly string[] {
  const c = needClient(readManifest(id), "yard play");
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
  return lacks.length === 0 ? null : `this checkout cannot build ${id}'s client: it imports ${lacks.join(", ")}, which this checkout's cones do not hold. \`${addConesLine(lacks)}\` adds ${lacks.length === 1 ? "it" : "them"}; or serve the stop's play copy (\`pnpm yard play --game ${id}\`)`;
}

function build(id: string): number {
  const [cmd, ...args] = buildCommand(id);
  console.log(`yard play: building ${id}: ${[cmd === process.execPath ? "node" : cmd, ...args].join(" ")}`);
  return spawnSync(cmd!, args, { cwd: YARD, stdio: "inherit" }).status ?? 1;
}

/** `--copy --out DIR`: builds this checkout's client and leaves it in DIR with what its play page lists (`play.json`). */
async function copyInto(id: string, out: string): Promise<number> {
  const m = readManifest(id);
  const why = buildRefusal(resolve(YARD, ".."), id);
  if (why !== null) {
    console.error(`yard play: ${why}`);
    return 2;
  }
  const code = build(id);
  if (code !== 0) return code;
  const dist = graphicsOf(m, needClient(m, "yard play")).dist;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cpSync(dist, out, { recursive: true });
  writeFileSync(join(out, PLAY_FILE), `${JSON.stringify(await playGameOf(id), null, 2)}\n`);
  console.log(`yard play: ${id}'s client is built into ${out}`);
  return 0;
}

/** The copy a run records for the game: the stop named, else the latest. */
function recorded(runs: string, id: string, stop: StopNo | null): PlayCopy | null {
  const dir = join(runs, id);
  return stop === null ? latestCopy(dir) : readCopy(dir, stop);
}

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
    },
  });
  if (o.game === undefined) {
    console.error("yard play: --game <id> names the game");
    return 2;
  }
  if (o.copy) {
    if (o.out === undefined) {
      console.error("yard play: --copy builds into the folder --out names");
      return 2;
    }
    return copyInto(o.game, resolve(o.out));
  }
  const m = readManifest(o.game);
  if (o.text) return spawnSync(process.execPath, ["packages/protocol/bin/play.ts", "--game", m.id, ...(o.variant === undefined ? [] : ["--variant", o.variant])], { cwd: YARD, stdio: "inherit" }).status ?? 1;
  const stop = o.stop === undefined ? null : Number(o.stop);
  if (stop !== null && stop !== 1 && stop !== 2 && stop !== 3) {
    console.error("yard play: --stop is 1, 2 or 3");
    return 2;
  }
  const repo = resolve(o.repo ?? join(YARD, ".."));
  const copy = o.build ? null : recorded(resolve(o.runs ?? join(YARD, "runs")), m.id, stop);
  let dir: string;
  let game: PlayGame;
  let from: string;
  if (copy !== null) {
    dir = join(yardDir(repo), copy.folder);
    if (!existsSync(join(dir, "index.html"))) {
      console.error(`yard play: stop ${copy.stop}'s play copy of ${m.id} (built at ${copy.commit.slice(0, 12)} by ${copy.stage}'s end) is recorded and not on this machine; \`pnpm yard play --game ${m.id} --build\` builds this checkout's client instead`);
      return 2;
    }
    game = copyGameOf(dir) ?? (await playGameOf(m.id));
    from = `stop ${copy.stop}'s play copy, built at ${copy.commit.slice(0, 12)} by ${copy.stage}'s end`;
  } else if (o.build) {
    const why = buildRefusal(repo, m.id);
    if (why !== null) {
      console.error(`yard play: ${why}`);
      return 2;
    }
    const code = build(m.id);
    if (code !== 0) return code;
    dir = graphicsOf(m, needClient(m, "yard play")).dist;
    game = await playGameOf(m.id);
    from = "this checkout's build";
  } else {
    console.error(`yard play: no play copy of ${m.id} is recorded${stop === null ? "" : ` for stop ${stop}`} (the stage before a stop leaves one at its end); \`pnpm yard play --game ${m.id} --build\` builds this checkout's client`);
    return 2;
  }
  if (o.variant !== undefined) {
    const why = variantRefusal(game, o.variant);
    if (why !== null) {
      console.error(`yard play: ${why}`);
      return 2;
    }
  }
  const s = await startPlayServer({ dir, logs: o.logs, port: Number(o.port), host: o.host, game });
  console.log(`yard play: ${game.name} at ${s.url}${o.variant === undefined ? "" : `index.html?variant=${encodeURIComponent(o.variant)}`}, ${from} (run logs to ${o.logs}); Ctrl-C stops it`);
  await new Promise<void>((done) => process.once("SIGINT", () => void s.close().then(done)));
  return 0;
}
