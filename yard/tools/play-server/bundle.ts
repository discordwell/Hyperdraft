// `pnpm runlog:bundle --out <dir>`: the hosted run log service (hosted.ts, with handler.ts and the protocol code it
// uses) as one JavaScript file for the site's image, whose Node cannot run TypeScript (docs/yard/site/DESIGN.md 4.1).
// Writes <dir>/server.mjs, which imports only Node's own modules, and <dir>/service.json, the run log format it reads,
// which the site's build checks every game's client against (scripts/roguelike/games-json.mjs).
//
// `bundleServer(file)` makes the local play server (serve.ts) one such file for `yard play`, which runs it outside
// every checkout (harness/cmd/play.ts): a server run from a lane's own code names that lane in its command line.
//
// The bundler is the rolldown the client's vite already brings, so the workspace gains no dependency.

import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { RUNLOG_FORMAT } from "../../packages/protocol/src/index.ts";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const YARD = resolve(HERE, "../..");

/** rolldown, found through the client's vite. */
async function rolldownApi(): Promise<{ rolldown(o: object): Promise<{ write(o: object): Promise<unknown>; close(): Promise<void> }> }> {
  const vite = createRequire(join(YARD, "packages/client/package.json")).resolve("vite/package.json");
  return (await import(pathToFileURL(createRequire(vite).resolve("rolldown")).href)) as never;
}

/** `entry` as one file at `file` that imports only Node's own modules. Written beside it first and then moved in, so a
 * process that runs the file it replaces never reads half of one. */
async function oneFile(entry: string, file: string): Promise<string> {
  mkdirSync(dirname(file), { recursive: true });
  const fresh = `${file}.${process.pid}.tmp.mjs`;
  const { rolldown } = await rolldownApi();
  const b = await rolldown({ input: entry, platform: "node", transform: { target: "node20" }, logLevel: "warn" });
  try {
    await b.write({ file: fresh, format: "esm" });
  } finally {
    await b.close();
  }
  const code = readFileSync(fresh, "utf8");
  const imports = [...code.matchAll(/^import .* from ["']([^"']+)["']/gm)].map((m) => m[1]!);
  const foreign = imports.filter((i) => !i.startsWith("node:"));
  if (foreign.length > 0) {
    rmSync(fresh, { force: true });
    throw new Error(`the bundle imports ${foreign.join(", ")}: it must need nothing but Node`);
  }
  renameSync(fresh, file);
  return file;
}

export async function bundle(out: string): Promise<string> {
  const file = await oneFile(join(HERE, "hosted.ts"), join(out, "server.mjs"));
  writeFileSync(join(out, "service.json"), `${JSON.stringify({ runlogFormat: [RUNLOG_FORMAT] })}\n`);
  return file;
}

/** The local play server (serve.ts, its command line as it is) as one file at `file`. */
export const bundleServer = (file: string): Promise<string> => oneFile(join(HERE, "serve.ts"), file);

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { values } = parseArgs({ args: process.argv.slice(2), options: { out: { type: "string" } } });
  if (values.out === undefined) {
    console.error("usage: pnpm runlog:bundle --out <dir>");
    process.exit(2);
  }
  const file = await bundle(resolve(values.out));
  console.log(`runlog service bundled: ${file} (${readFileSync(file).length} bytes)`);
}
