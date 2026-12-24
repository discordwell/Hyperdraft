// Run from yard after the shell build with
// node games/delve/client/test/screen-palette.ts [build directory]
// Photographs the whole composed frame, not a list of the skin's colours.
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { FROZEN_PAGE, launch } from "../../../../packages/shell/gfx/browser.ts";
import { serve } from "../../../../packages/shell/gfx/serve.ts";
import { pageFrames } from "../../../../packages/shell/gfx/frames.ts";
import { shares } from "./palette.ts";

const ids = ["fell-row","encounter-delve_a1_down","salt-shore","encounter-delve_fight_20","run-elite","reward","title","new-run-deals","rest"];
type WindowWithHooks = { __yard: ShellHooks };

export async function checkScreens(dist: string) {
  const browser = await launch();
  const server = await serve(0,dist);
  const failures: string[] = [];
  try {
    const page = await browser.newPage({deviceScaleFactor: 1});
    await page.goto(server.url+FROZEN_PAGE);
    await page.evaluate(() => (window as unknown as WindowWithHooks).__yard.ready());
    const frames = await pageFrames(page);
    for (const [width,height] of [[1440,900],[1024,768],[844,480]] as const) {
      await page.setViewportSize({width,height});
      for (const id of ids) {
        const frame = frames.find(f=>f.id===id);
        if (!frame) throw new Error("Missing palette frame "+id);
        await page.evaluate(async f => {
          const hooks = (window as unknown as WindowWithHooks).__yard;
          await hooks.loadSave(f.save);
          await hooks.place(f.tags);
          await hooks.settled();
          if (hooks.errors().length || document.querySelector('[data-region="landscape"]')) throw new Error("Frame unavailable "+f.id);
        },frame);
        const counts = await page.evaluate(async png => {
          const image = new Image();
          image.src = "data:image/png;base64," + png;
          await image.decode();
          const c = document.createElement("canvas");
          c.width = image.width;
          c.height = image.height;
          const ctx = c.getContext("2d")!;
          ctx.drawImage(image,0,0);
          const {data} = ctx.getImageData(0,0,c.width,c.height);
          const histogram = new Map<number,number>();
          for (let i=0;i<data.length;i+=4) {
            const rgb = data[i]!*65536 + data[i+1]!*256 + data[i+2]!;
            histogram.set(rgb,(histogram.get(rgb) ?? 0)+1);
          }
          return Array.from(histogram,([color,n])=>["#"+color.toString(16).padStart(6,"0"),n] as const);
        },(await page.screenshot()).toString("base64"));
        const {failed,report} = shares(counts);
        const name = `${width}x${height} ${id}`;
        console.log(failed ? "FAIL" : "ok", name, report);
        if (failed) failures.push(name);
      }
    }
  } finally { await browser.close(); server.close(); }
  if (failures.length) throw new Error("LN9 failed on "+failures.join(", "));
}

if (import.meta.main) await checkScreens(process.argv[2] ?? "packages/shell/dist/delve");
