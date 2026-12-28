// Every event of the game on its page, one picture each and a sheet of them all: where a picture runs under the tabs or words run into it shows at once.
//
//   [ONLY=scales,crown] node games/moult/tools/see-events.mjs SAVE OUT [844x390f|1500x811 ...]      (the build in packages/shell/dist/moult, or DIST=folder)
//
// SAVE: a save, or a seat's whole storage as `pnpm hands` keeps it, of a run that stands at an event nobody has answered yet. Its other events are told as met,
// but for the one that is wanted (mechanics/road.ts `standing` draws among those not met), and the act is set to that one's.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "../../../packages/shell/node_modules/@playwright/test/index.mjs";
import { serve } from "../../../packages/shell/gfx/serve.ts";
import { EVENTS } from "../content/events.ts";

const [file, out, ...sizes] = process.argv.slice(2);
if (file === undefined || out === undefined) throw new Error("node games/moult/tools/see-events.mjs SAVE OUT [844x390f ...]");
mkdirSync(out, { recursive: true });
const read = JSON.parse(readFileSync(file, "utf8")), kept = "yard.moult.save" in read ? JSON.parse(read["yard.moult.save"]) : read, state = kept.state ?? kept;
const site = await serve(0, process.env.DIST ?? "packages/shell/dist/moult"), browser = await chromium.launch({ channel: "chromium", args: ["--disable-gpu", "--disable-software-rasterizer"] });
for (const size of sizes.length > 0 ? sizes : ["844x390f"]) {
  const phone = size.endsWith("f"), [width, height] = size.replace("f", "").split("x").map(Number);
  const todo = EVENTS.filter((e) => (process.env.ONLY ?? e.id).split(",").includes(e.id)), one = async () => {
    const context = await browser.newContext({ viewport: { width, height }, ...(phone ? { deviceScaleFactor: 2, isMobile: true, hasTouch: true } : {}) }), page = await context.newPage();
    page.on("pageerror", (e) => console.log("ERROR", e.message.split("\n")[0]));
    await page.goto(`${site.url.replace(/\/$/, "")}/index.html?hooks=1`);
    await page.waitForFunction(() => window.__yard !== undefined);
    for (let event = todo.shift(); event !== undefined; event = todo.shift()) {
      const at = structuredClone(state), { run } = at;
      run.act = event.act;
      run.gold = 200;
      run.mech.moult.met = EVENTS.filter((e) => e !== event).map((e) => ({ act: e.act, stop: "none", event: e.id, choice: 0 }));
      await page.evaluate((s) => window.__yard.loadSave(s), at);
      await page.waitForFunction(() => window.__yard.idle());
      await page.waitForTimeout(700);
      await page.screenshot({ path: join(out, `${size}-${event.act}-${event.id}.jpg`), type: "jpeg", quality: 85 });
    }
    await context.close();
  };
  await Promise.all([one(), one(), one()]);
  const made = readdirSync(out).filter((f) => f.startsWith(`${size}-`)).sort().map((f) => join(out, f));
  execFileSync("montage", [...made, "-tile", "3x", "-resize", "640x", "-geometry", "+4+4", join(out, `all-${size}.jpg`)]);
  console.log(`${made.length} events: ${join(out, `all-${size}.jpg`)}`);
}
await browser.close();
process.exit(0);
