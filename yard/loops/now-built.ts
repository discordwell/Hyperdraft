// The build a browser tool opens is of the checkout as it stands: it is made where there is none, and made anew where a file it is
// made of changed since. Regression (2026-12-23): `yard look` opened whatever dist/<id>/ held, and a player judged a build four
// hours old for a quarter of an hour.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import type { Manifest } from "../packages/core/node/manifest.ts";
import { graphicsOf } from "./client.ts";
import { needClient } from "./steps.ts";

/** What of a game's folder no page is made of. */
const NOT_THE_PAGE = new Set(["test", "players", "readers", "node_modules", "dist"]);

const timeOf = (file: string): number => statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? 0;

/** The modules a build was made of, as its source maps name them. */
function modulesOf(dist: string): readonly string[] {
  const assets = join(dist, "assets");
  if (!existsSync(assets)) return [];
  const named = readdirSync(assets).filter((f) => f.endsWith(".map")).flatMap((f) => (JSON.parse(readFileSync(join(assets, f), "utf8")) as { readonly sources: readonly string[] }).sources);
  return [...new Set(named)].filter((s) => !s.includes("node_modules")).map((s) => join(assets, s));
}

/** The pictures, sounds and tables of a game's folder, which no source map names. */
function thingsIn(dir: string): readonly string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (NOT_THE_PAGE.has(e.name) ? [] : thingsIn(join(dir, e.name))) : /\.(?:tsx?|mjs|md)$/.test(e.name) || e.name === "release.json" ? [] : [join(dir, e.name)]));
}

/** The files a build is made of that changed after `since`, by default when it was made; the newest first. */
export function changedSince(dist: string, game: string, since = timeOf(join(dist, "index.html"))): readonly string[] {
  return [...modulesOf(dist), ...thingsIn(game)].map((f) => ({ f, at: timeOf(f) })).filter((x) => x.at > since).sort((a, b) => b.at - a.at).map((x) => x.f);
}

export const gameFolder = (m: Manifest): string => join(m.root, "yard/games", m.id);

/** "12 files changed since it was made, games/x/client/index.tsx last". */
export const changesSaid = (m: Manifest, changed: readonly string[]): string => `${changed.length} file${changed.length === 1 ? "" : "s"} changed since it was made, ${relative(join(m.root, "yard"), changed[0]!)} last`;

/** The folder of the game's build, made first where there is none or it is older than what it is made of. */
export async function nowBuilt(m: Manifest, tool: string): Promise<string> {
  const { dist } = graphicsOf(m, needClient(m, tool));
  const none = !existsSync(join(dist, "index.html"));
  const changed = none ? [] : changedSince(dist, gameFolder(m));
  if (!none && changed.length === 0) return dist;
  console.error(`${tool}: ${none ? `no build of ${m.id} yet` : `the build of ${m.id} is old (${changesSaid(m, changed)})`}: building it, a minute or more`);
  await (await import("../packages/shell/bin/build.ts")).buildClient(m, { quiet: true });
  return dist;
}
