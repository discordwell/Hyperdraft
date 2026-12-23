// `pnpm yard play --game <id>`: builds the game as this checkout holds it and serves it, at an address that stays up
// after the command returns. Run again, it builds again and serves the new build at the same address.
//
//   pnpm yard play --game ID [--variant NAME] [--port N] [--host H] [--logs DIR]
//   pnpm yard play --game ID --live      the files as they stand: a saved change is in the browser within a second or two
//   pnpm yard play --game ID --text      the text game, in the terminal (= pnpm play)
//
// --port is 4840 unless named; a port something else holds gives way to the next free one.
// --variant opens the game under one of its named tunings.

import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { type Manifest, ManifestError, clientOf, readManifest } from "../../packages/core/node/manifest.ts";
import { buildClient } from "../../packages/shell/bin/build.ts";
import { buildBeds, loadAudio } from "../../tools/audio/report.ts";
import { bundleServer } from "../../tools/play-server/bundle.ts";
import { DEFAULT_LOGS, PLAY_FILE, playGameOf } from "../../tools/play-server/serve.ts";
import { type Serving, logOf, servedFolder, servingNow, startServing } from "../run/serving.ts";

export const about = "--game <id> [--live | --text]: build a game as this checkout holds it and serve it (--live: a saved change shows at once; --text: in the terminal)";

const YARD = fileURLToPath(new URL("../../", import.meta.url));
const PORT = 4840;

export type Serve = { readonly live?: boolean | undefined; readonly port?: number | undefined; readonly host?: string | undefined; readonly logs?: string | undefined };

/** Serves the game, built or live, in place of any server that shows it from this checkout, and at that one's port. Throws what a build says when it fails. */
export async function serveGame(m: Manifest, o: Serve = {}): Promise<Serving> {
  const dir = servedFolder(YARD, m.id);
  const old = servingNow(dir);
  const at = { dir, port: o.port ?? (old === null ? PORT : Number(new URL(old.url).port)), host: o.host ?? "127.0.0.1" };
  const logs = resolve(o.logs ?? DEFAULT_LOGS);
  // The beds are out of git, so a fresh checkout has none, and the page would play without music.
  const audio = await loadAudio(m);
  const beds = audio === null ? null : buildBeds(audio, YARD);
  if (beds !== null && beds.failed !== null) console.log(`the music is not built, and \`${beds.cmd}\` could not build it: ${beds.failed}`);
  if (o.live === true) return startServing({ ...at, live: true, cwd: YARD, args: ["packages/shell/bin/live.ts", "--game", m.id, "--logs", logs] });
  console.log(`Building ${m.title}.`);
  const { dist } = await buildClient(m, { quiet: true });
  // Copied whole beside the served folder first: the page somebody has open is gone for a rename, not for a copy.
  rmSync(`${dir}.new`, { recursive: true, force: true });
  mkdirSync(dirname(dir), { recursive: true });
  cpSync(dist, `${dir}.new`, { recursive: true });
  writeFileSync(join(`${dir}.new`, PLAY_FILE), `${JSON.stringify(await playGameOf(m.id), null, 2)}\n`);
  rmSync(dir, { recursive: true, force: true });
  renameSync(`${dir}.new`, dir);
  const server = realpathSync(await bundleServer(join(dirname(dirname(dirname(dir))), "play-server.mjs")));
  return startServing({ ...at, live: false, cwd: dirname(dir), args: [server, "--dir", dir, "--logs", logs] });
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values: o } = parseArgs({
    args: [...argv],
    options: {
      game: { type: "string" },
      variant: { type: "string" },
      live: { type: "boolean", default: false },
      text: { type: "boolean", default: false },
      port: { type: "string" },
      host: { type: "string" },
      logs: { type: "string" },
    },
  });
  const no = (why: string, code = 2): number => {
    console.error(`yard play: ${why}`);
    return code;
  };
  if (o.game === undefined) return no("--game <id> names the game");
  let m: Manifest;
  try {
    m = readManifest(o.game);
  } catch (e) {
    if (e instanceof ManifestError) return no(e.message);
    throw e;
  }
  if (o.variant !== undefined) {
    const names = (await playGameOf(m.id)).variants.map((v) => v.name);
    if (!names.includes(o.variant)) return no(`${m.title} has no variant ${o.variant}; ${names.length === 0 ? "it has none" : `it has ${names.join(", ")}`}`);
  }
  if (o.text) return spawnSync(process.execPath, ["packages/protocol/bin/play.ts", "--game", m.id, ...(o.variant === undefined ? [] : ["--variant", o.variant])], { cwd: YARD, stdio: "inherit" }).status ?? 1;
  const client = clientOf(m);
  if (client === null) return no(`${m.title} has no client to serve: games/${m.id}/game.json names none (--text plays it in the terminal)`);
  if (o.live && client.kind === "app") return no(`${m.title}'s client is a program of its own, with its own dev server: \`pnpm --dir ${client.dir} dev\` from the repository's folder`);
  const port = o.port === undefined ? undefined : Number(o.port);
  if (port !== undefined && !(Number.isInteger(port) && port >= 0 && port < 65536)) return no("--port takes a port's number");
  let s: Serving;
  try {
    s = await serveGame(m, { live: o.live, port, host: o.host, logs: o.logs });
  } catch (e) {
    return no(e instanceof Error ? e.message : String(e), 1);
  }
  console.log(`\n${m.title}: ${s.url}${o.variant === undefined ? "" : `index.html?variant=${encodeURIComponent(o.variant)}`}`);
  console.log(o.live ? "It shows the files as they stand: save one, and the page has it. An open run goes on; where the changed files cannot play it any more, the page starts a new one and says so." : "It is this checkout as it was just now. Run the command again after a change, or with --live to see each change as you save it.");
  if (o.live) console.log(`A type error in a saved file is said over the page, and in ${logOf(servedFolder(YARD, m.id))}.`);
  console.log(`It stays up after this command. \`kill ${s.pid}\` stops it.`);
  return 0;
}
