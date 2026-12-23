// `pnpm yard film`: plays a page by mouse in a real browser that stays open, and leaves on sheets of frames, with their
// times, what a player saw and heard (../film/README.md). `start X` with no address builds and serves this checkout's game.
// `check` lets the game play itself and says how it sounds and turns its pages (../film/check.ts); `games` puts every game
// side by side (../film/games.ts).

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { filmCheck } from "../film/check.ts";
import { filmGames } from "../film/games.ts";
import { filmBrowser, filmNeeds } from "../film/needs.ts";
import { serveGame } from "./play.ts";

export const about = "start <game> [<url>], then see, moment, do, stop: play a page by mouse and see what a player saw and heard, frame by frame with its times; check <game> [<url>]: loudness, holes in the music, cuts; games [<address> ...]: all games side by side";

const FILM = fileURLToPath(new URL("../film/film.mjs", import.meta.url));

export async function main(argv: readonly string[]): Promise<number> {
  const args = [...argv];
  if (args[0] === "games") return filmGames(args.slice(1));
  if (args[0] === "check" && args[1] !== undefined) {
    console.log(await filmCheck(args[1], args[2] ?? (await serveGame(readManifest(args[1]))).url));
    return 0;
  }
  const env = { ...process.env };
  if (args[0] === "start" && args[1] !== undefined) {
    const { python, ffmpeg } = filmNeeds();
    const browser = filmBrowser();
    Object.assign(env, { FILM_PYTHON: python, FILM_FFMPEG: ffmpeg, ...(browser === undefined ? {} : { FILM_BROWSER: browser }) });
    if (!args.some((a) => /^https?:/.test(a))) args.splice(2, 0, (await serveGame(readManifest(args[1]))).url);
  }
  return spawnSync(process.execPath, [FILM, ...args], { stdio: "inherit", env }).status ?? 1;
}
