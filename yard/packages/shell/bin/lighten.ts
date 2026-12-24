// `node packages/shell/bin/lighten.ts <figure.glb>… <folder>` (from yard/): each maker's file made light (node/lighten.ts)
// and put into the game's folder under its own name, with what it weighed and weighs. Never over the file it reads.

import { readFileSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { costsOf } from "../node/figures.ts";
import { lighten } from "../node/lighten.ts";

const [folder, ...files] = process.argv.slice(2).toReversed();
if (folder === undefined || files.length === 0) {
  console.error("usage: node packages/shell/bin/lighten.ts <figure.glb>… <folder>");
  process.exit(2);
}
const kb = (bytes: number): string => `${Math.round(bytes / 1024)} KB`;
for (const file of files.toReversed()) {
  const to = join(folder, basename(file));
  if (resolve(to) === resolve(file)) throw new Error(`${file} is its maker's own: give another folder`);
  const whole = readFileSync(file), light = await lighten(whole);
  writeFileSync(to, light);
  console.log(`${basename(file)}: ${kb(whole.length)} -> ${kb(light.length)}, ${Math.round(costsOf(light).triangles)} triangles`);
}
