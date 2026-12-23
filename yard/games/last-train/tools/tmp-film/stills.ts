// node stills.ts --build <dir> --out <dir> <frame|moment>@<view> ...
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import type { View } from "./camera.ts";
import { Camera, openBrowser, serve } from "./camera.ts";
import type { Moment } from "./moments.ts";
import { MOMENTS as THEIRS } from "./moments.ts";
import { MINE } from "./onward.ts";
import { reach } from "./take.ts";
const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { build: { type: "string" }, url: { type: "string" }, out: { type: "string", default: "/tmp/onward-stills" }, search: { type: "string", default: "" } } });
const browser = await openBrowser(false);
const served = o.build === undefined ? null : await serve(o.build);
const url = (served?.url ?? o.url!) + o.search;
mkdirSync(o.out, { recursive: true });
for (const p of positionals) {
  const [id, view] = p.split("@") as [string, View];
  const m: Moment = [...MINE, ...THEIRS].find((x) => x.id === id) ?? { id, says: id, from: { frame: id }, acts: [] };
  const cam = await Camera.open(browser, url, view, { seed: 1 });
  try {
    if (id === "frames") { await cam.through((y) => y.ready(), null); console.log(await cam.ask(() => (window as unknown as { __yard: { frames(): { id: string }[] } }).__yard.frames().map((f) => f.id).join(" "), null)); continue; }
    await reach(cam, m, "normal");
    writeFileSync(join(o.out, `${id}-${view}.jpg`), await cam.picture());
    console.log(`${p}: ok ${cam.errors.join(" | ").slice(0, 300)}`);
  } catch (e) { console.log(`${p}: ${(e as Error).message.slice(0, 300)}`); }
  finally { await cam.close(); }
}
await browser.close();
served?.stop();
