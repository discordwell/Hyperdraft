// Pictures and strips of frames of what rides the train (page.tsx), on a clock this steps, so two takes are the same:
//
//   node shots.ts <out folder> [name ...] [--url http://localhost:4391/] [--chrome <path>]
//
// With no names it takes them all. Without --url it serves the page itself (serve.ts).

import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { load, serve } from "./serve.ts";
import { SHOTS } from "./list.ts";

const args = process.argv.slice(2);
const flag = (name: string): string | null => {
  const i = args.indexOf(name);
  return i < 0 ? null : (args.splice(i, 2)[1] ?? null);
};
const url = flag("--url");
const chrome = flag("--chrome") ?? process.env["CHROME"] ?? undefined;
const out = resolve(args.shift() ?? "look");
const names = args;
mkdirSync(out, { recursive: true });

/** A moment is stepped at 30 frames a second, and what comes before it at the longest step the stage takes. */
const FRAME = 1000 / 30;
const COARSE = 90;
const own = url === null ? await serve() : null;
const at = url ?? own!.url;
const { chromium } = await load("@playwright/test").then((m) => m.default ?? m);
const browser = await chromium.launch({ ...(chrome === undefined ? {} : { executablePath: chrome }), args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
let failed = 0;
for (const s of SHOTS) {
  if (names.length > 0 && !names.some((n) => s.name === n || (n.endsWith("*") && s.name.startsWith(n.slice(0, -1))))) continue;
  const size = s.phone === true ? { width: 844, height: 390 } : { width: 1728, height: 934 };
  const context = await browser.newContext({ viewport: size, deviceScaleFactor: s.phone === true ? 2 : (s.sharp ?? 1) });
  const page = await context.newPage();
  page.on("pageerror", (e: Error) => (failed++, console.log(`${s.name}: ${e.stack ?? e.message}`)));
  page.on("console", (m: any) => {
    if (m.type() === "error" || m.type() === "warning") console.log(`${s.name}: ${m.text().slice(0, 600)}`);
  });
  await page.goto(`${at}look.html`);
  await page.waitForFunction(() => (window as any).__look?.ready !== null && (window as any).__look !== undefined);
  // The land, the wheels and the figures are in before the clock is held.
  await page.evaluate(async (spec: unknown) => {
    const l = (window as any).__look;
    l.set({ ...(spec as object), alight: {}, cows: {}, cab: 0 });
    await l.ready();
    await new Promise((r) => setTimeout(r, 900));
    l.clock.freeze();
    l.set(spec);
  }, { form: s.phone === true ? "phone" : "desk", ...s.spec });
  const step = (ms: number, frame = FRAME) => page.evaluate(async ([ms, frame]: number[]) => {
    const l = (window as any).__look;
    const gl = document.querySelector("canvas")!.getContext("webgl2")!;
    for (let t = 0; t < ms! - 0.01; t += frame!) {
      l.clock.advance(Math.min(frame!, ms! - t));
      // Each frame is drawn before the next is asked for: with no graphics card they queue up behind the picture.
      gl.finish();
      await new Promise((r) => setTimeout(r, 0));
    }
  }, [ms, frame]);
  await step(s.settle ?? 1500, COARSE);
  if (s.steps !== undefined) await page.evaluate((steps: unknown) => (window as any).__look.play(steps), s.steps);
  const clip = s.clip === undefined ? undefined : { x: s.clip[0], y: s.clip[1], width: s.clip[2], height: s.clip[3] };
  const frames: string[] = [];
  let t = 0;
  for (const ms of s.at ?? [0]) {
    await step(ms - t);
    t = ms;
    frames.push((await page.screenshot({ ...(clip === undefined ? {} : { clip }) })).toString("base64"));
  }
  const png = frames.length === 1 ? frames[0]! : await page.evaluate(async ([frames, times, cols]: any[]) => {
    const imgs = await Promise.all(frames.map((f: string) => { const i = new Image(); i.src = `data:image/png;base64,${f}`; return i.decode().then(() => i); }));
    const { width: w, height: h } = imgs[0];
    const c = document.createElement("canvas");
    c.width = w * cols + 4 * (cols - 1);
    c.height = Math.ceil(imgs.length / cols) * (h + 4) - 4;
    const g = c.getContext("2d")!;
    imgs.forEach((im: HTMLImageElement, i: number) => {
      const x = (i % cols) * (w + 4);
      const y = Math.floor(i / cols) * (h + 4);
      g.drawImage(im, x, y);
      g.font = "16px sans-serif";
      g.fillStyle = "white";
      g.fillText(`${times[i]} ms`, x + 8, y + 20);
    });
    return c.toDataURL("image/png").slice(22);
  }, [frames, s.at, s.cols ?? 1]);
  writeFileSync(join(out, `${s.name}.png`), Buffer.from(png, "base64"));
  console.log(join(out, `${s.name}.png`));
  await context.close();
}
await browser.close();
await own?.close();
process.exit(failed > 0 ? 1 : 0);
