// `pnpm yard art-topup --game <id> [--max N] [--paint]`: one art top-up (DESIGN 2.2's J1 row: "one art top-up"; the
// join's job refused it for want of this command): the content keys still without a picture, painted as one small batch
// and measured. It reads the art catalog (tools/art/catalog.ts) for the manifest's style; the keys whose picture stands
// as the style's stand-in or the code's drawing are the top-up, at most --max of them, in the catalog's order (model
// sheets first). It writes them as `<art run>/catalog/<style>/topup.json`, a jobs file of the image tool's own shape.
//
// With --paint it then runs, from the repository's root, each step the art stages run by hand (G1.md): the image tool on
// that file (`codex_image.py batch`, on the owner's plan, one batch on the machine at a time), the finals through the
// tool (`art:finals`), and the art check on the game (`yard art check --game <id> --measure`), whose verdict the stage's
// gate reads. Accepting a picture is a looker's: this command paints and measures, the round's seats look.
//
// A game whose manifest names no art run has nothing to top up: exit 0, saying so. Exit 0 when the top-up was written
// (and, with --paint, every step ran), 1 when a step failed, 2 on misuse.

import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { readManifest } from "../../packages/core/node/manifest.ts";

export const about = "--game <id> [--max N] [--paint]: one small batch of the content keys still without a picture, painted and measured";

/** The most keys one top-up paints, unless --max says otherwise: one small batch. */
export const TOPUP_MAX = 12;

/** The jobs a top-up paints: those of the catalog whose picture stands as a stand-in or a drawing, at most `max`. */
export function topupOf<J extends { readonly key: string; readonly status: string }>(sheets: readonly J[], jobs: readonly J[], max: number): readonly J[] {
  return [...sheets, ...jobs].filter((j) => j.status === "standin" || j.status === "drawn").slice(0, max);
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({ args: [...argv], options: { game: { type: "string" }, max: { type: "string", default: String(TOPUP_MAX) }, paint: { type: "boolean", default: false } } });
  const max = Number(values.max);
  if (values.game === undefined || !Number.isInteger(max) || max < 1) {
    console.error("usage: pnpm yard art-topup --game <id> [--max N] [--paint]");
    return 2;
  }
  const m = readManifest(values.game);
  if (m.art === undefined) {
    console.log(`art top-up: ${m.id}'s manifest names no art run, so there is no picture to top up`);
    return 0;
  }
  const { artPaths, catalogFor, isBuilt, loadGame } = await import("../../tools/art/catalog.ts");
  // A built style tops up by rendering what its models hold now, and spends nothing from the image plan (DESIGN 7.1).
  if (isBuilt(m, m.art.style)) {
    console.log(`art top-up: ${m.id}'s style ${m.art.style} is built: its pictures are rendered from models, nothing is painted${values.paint ? "" : " (run with --paint to render and measure)"}`);
    if (!values.paint) return 0;
    return runSteps([
      ["the built route", [process.execPath, "yard/tools/art/built/build.ts", "--game", m.id, m.art.style], m.root],
      ["the art check", [process.execPath, "yard/harness/bin/yard.ts", "art", "check", "--game", m.id, "--measure"], m.root],
    ]);
  }
  const paths = artPaths(m, m.art.style);
  const { cat } = catalogFor(await loadGame(m), m.art.style, paths);
  const top = topupOf(cat.sheets, cat.jobs, max);
  const left = [...cat.sheets, ...cat.jobs].filter((j) => j.status === "standin" || j.status === "drawn").length;
  mkdirSync(paths.jobsDir, { recursive: true });
  const file = join(paths.jobsDir, "topup.json");
  writeFileSync(file, `${JSON.stringify(top, null, 1)}\n`);
  console.log(`art top-up: ${m.id}, style ${m.art.style}: ${top.length} of ${left} keys without a picture in this batch (at most ${max}): ${top.map((j) => j.key).join(", ") || "none"}`);
  console.log(`  wrote ${file}`);
  if (!values.paint || top.length === 0) return 0;
  return runSteps([
    ["the image tool", ["python3", "yard/tools/art/codex_image.py", "batch", file], m.root],
    ["the finals", [process.execPath, "yard/tools/art/finals.ts", "--game", m.id], m.root],
    ["the art check", [process.execPath, "yard/harness/bin/yard.ts", "art", "check", "--game", m.id, "--measure"], m.root],
  ]);
}

/** Runs each step in order, stopping at the first that fails. */
function runSteps(steps: readonly (readonly [string, readonly string[], string])[]): number {
  for (const [what, cmd, cwd] of steps) {
    console.log(`  ${what}: ${cmd.join(" ")}`);
    const r = spawnSync(cmd[0]!, cmd.slice(1), { cwd, stdio: "inherit" });
    if (r.status !== 0) {
      console.log(`FAIL ${what}: exit ${r.status ?? "none"}`);
      return 1;
    }
  }
  return 0;
}
