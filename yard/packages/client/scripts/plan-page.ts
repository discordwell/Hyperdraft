// The page a run is planned on, beside the built game (dist/plan.html), which its wiki shows under Plan (the shell's
// wiki/Planned.tsx): in the game's own colours, with the paintings the game itself shows of its cards and relics, from
// the same files of the build (carry.ts). Where the build carries no paintings the page shows none. Run by
// `pnpm client:build` after vite.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { noir } from "@yard/content-noir";
import { readManifest } from "../../core/node/manifest.ts";
import type { Thing } from "../../wiki/src/plan/plan.ts";
import { writePlanPage } from "../../wiki/src/plan/load.ts";
import { hashed } from "../src/shared/assets/carried.ts";
import { initAssets, isReal, resolveAsset } from "../src/shared/assets/resolve.ts";
import { skin } from "../src/shared/theme/skin.ts";
import { carried } from "./carry.ts";

const client = join(dirname(fileURLToPath(import.meta.url)), "..");
const art = join(client, "public/art", skin.art);
const readJson = (file: string): unknown => (existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as unknown) : null);

await initAssets(noir.content, async () => readJson(join(art, "status.json")) as never, async () => readJson(join(art, "manifest.json")));
const { hashes } = carried(join(client, "public"));

/** A thing's painting as the build has it: a card's and a relic's by its id in the plan ("c:jab"). */
function painting({ id }: Thing): string {
  const key = id.replace(/^c:/, "card/").replace(/^r:/, "relic/");
  const url = isReal(key) ? resolveAsset(key, 1)?.url : undefined;
  if (url == null) return "";
  return `<img src="${hashes[url] === undefined ? url : hashed(url, hashes[url])}" alt="" loading="lazy" decoding="async">`;
}

const c = skin.color;
const look = { tokens: { ink: c.ink, paper: c.paper, line: c.line, focus: c.acts[1].spot, hot: { fill: c.hot.fill }, plate: { health: { enemy: c.hot.fill } } }, fonts: { faces: skin.font } };
await writePlanPage(readManifest("four-dollars"), join(client, "dist"), look, console.error, painting);
