// Writes dist/save-format.json: the save format this build accepts
// (src/shared/session/save-format.ts). Run by `pnpm client:build` after
// `vite build`, so the file describes the content the page runs.

import { existsSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { noir } from "@yard/content-noir";
import { saveFormat } from "../src/shared/session/save-format.ts";

const dist = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "dist");
if (!existsSync(join(dist, "index.html"))) throw new Error(`no build in ${dist}: run vite build first`);
const format = saveFormat(noir);
writeFileSync(join(dist, "save-format.json"), `${JSON.stringify(format)}\n`);
console.log(`save-format.json: ${format.key}, schema ${format.schema}, content ${format.contentHash}`);
