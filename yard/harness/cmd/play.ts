// `pnpm yard play --game <id>`: builds a game's client by its manifest and serves it to play, as a stop page names it
// (the second game's slice, 2026-12-09: the stop page named this command before it existed, so the slice it served
// could not be played from the page's words). A game the shell draws is built by the shell (packages/shell/bin/build.ts)
// into packages/shell/dist/<id>; the first game's own client by `pnpm client:build`. The play server
// (tools/play-server/serve.ts) serves the build and takes its run logs; it opens the game straight in unless the game is
// in tuning and has variants to choose from.
//
//   pnpm yard play --game ID [--variant NAME] [--port N] [--host H] [--logs DIR] [--no-build]
//   pnpm yard play --game ID --text [--variant NAME]       the text game on the game's pack (pnpm play)
//
// --variant opens the game under one of its variants by address (`?variant=`); a name the game lacks is refused with the
// names it has. --port defaults to the play server's (4840); 0 takes any free one. Stops on Ctrl-C.

import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import { DEFAULT_LOGS, playGameOf, startPlayServer } from "../../tools/play-server/serve.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { graphicsOf } from "../../loops/client.ts";
import { needClient } from "../../loops/steps.ts";

export const about = "build a game's client by its manifest and serve it to play (--text: the text game)";

const YARD = fileURLToPath(new URL("../../", import.meta.url));

/** The command that builds a game's client, from yard/. */
export function buildCommand(id: string): readonly string[] {
  const c = needClient(readManifest(id), "yard play");
  return c.kind === "shell" ? [process.execPath, "packages/shell/bin/build.ts", "--game", id] : ["pnpm", "client:build"];
}

/** Why the game `id` cannot be played under `variant`, or null. */
export async function variantRefusal(id: string, variant: string): Promise<string | null> {
  const names = (await playGameOf(id)).variants.map((v) => v.name);
  return names.includes(variant) ? null : `${id} has no variant ${variant}${names.length === 0 ? " (it has none: play it with no --variant)" : `; its variants are ${names.join(", ")}`}`;
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values: o } = parseArgs({
    args: [...argv],
    options: { game: { type: "string" }, variant: { type: "string" }, port: { type: "string", default: "4840" }, host: { type: "string", default: "127.0.0.1" }, logs: { type: "string", default: DEFAULT_LOGS }, text: { type: "boolean", default: false }, "no-build": { type: "boolean", default: false } },
  });
  if (o.game === undefined) {
    console.error("yard play: --game <id> names the game");
    return 2;
  }
  const m = readManifest(o.game);
  if (o.text) return spawnSync(process.execPath, ["packages/protocol/bin/play.ts", "--game", m.id, ...(o.variant === undefined ? [] : ["--variant", o.variant])], { cwd: YARD, stdio: "inherit" }).status ?? 1;
  if (o.variant !== undefined) {
    const why = await variantRefusal(m.id, o.variant);
    if (why !== null) {
      console.error(`yard play: ${why}`);
      return 2;
    }
  }
  const g = graphicsOf(m, needClient(m, "yard play"));
  if (!o["no-build"]) {
    const [cmd, ...args] = buildCommand(m.id);
    console.log(`yard play: building ${m.id}: ${[cmd === process.execPath ? "node" : cmd, ...args].join(" ")}`);
    const b = spawnSync(cmd!, args, { cwd: YARD, stdio: "inherit" });
    if (b.status !== 0) return b.status ?? 1;
  }
  const s = await startPlayServer({ dir: g.dist, logs: o.logs, port: Number(o.port), host: o.host, game: await playGameOf(m.id) });
  console.log(`yard play: ${m.title} at ${s.url}${o.variant === undefined ? "" : `index.html?variant=${encodeURIComponent(o.variant)}`} (run logs to ${o.logs}); Ctrl-C stops it`);
  await new Promise<void>((done) => process.once("SIGINT", () => void s.close().then(done)));
  return 0;
}
