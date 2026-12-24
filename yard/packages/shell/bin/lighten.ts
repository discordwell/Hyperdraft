// `node packages/shell/bin/lighten.ts [--close] [--hard=<n>] <figure.glb>… <folder>` (from yard/): each maker's file made light
// (node/lighten.ts) and put into the game's folder under its own name, with what it weighed and weighs. Never over the
// file it reads. `--close` is for whoever a page shows as high as the window (Only Skating's Scuff, on the title). `--hard`: his colours and bumps
// pressed so hard in place of the recipe's 30, for a dark one, on whom nothing of it is seen, or one who would weigh more than before.

import { readFileSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { costsOf } from "../node/figures.ts";
import { RECIPES, lighten } from "../node/lighten.ts";

const said = process.argv.slice(2), recipe = said.includes("--close") ? RECIPES.close : RECIPES.stage, hard = said.find((word) => word.startsWith("--hard="))?.slice(7);
const by = hard === undefined ? recipe : { ...recipe, colour: { ...recipe.colour, hard: Number(hard) }, bumps: { ...recipe.bumps, hard: Number(hard) } };
const [folder, ...files] = said.filter((word) => !word.startsWith("--")).toReversed();
if (folder === undefined || files.length === 0) {
  console.error("usage: node packages/shell/bin/lighten.ts [--close] [--hard=<n>] <figure.glb>… <folder>");
  process.exit(2);
}
const kb = (bytes: number): string => `${Math.round(bytes / 1024)} KB`;
for (const file of files.toReversed()) {
  const to = join(folder, basename(file));
  if (resolve(to) === resolve(file)) throw new Error(`${file} is its maker's own: give another folder`);
  const whole = readFileSync(file), light = await lighten(whole, by);
  writeFileSync(to, light);
  console.log(`${basename(file)}: ${kb(whole.length)} -> ${kb(light.length)}, ${Math.round(costsOf(light).triangles)} triangles`);
}
