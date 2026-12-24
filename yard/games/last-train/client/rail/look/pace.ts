// What a frame costs with the train alight and full of cows, against the same train with neither:
//
//   node pace.ts [--url http://localhost:4391/] [--chrome <path>]
//
// Each frame is stepped and drawn to its end before the next. `js` is the page's own work, its draw calls
// among it; `drawn` is until the picture is done. With no graphics card the drawing is done by the processor, so `drawn` is many
// times what a card takes and only its rise says anything; `js` is the page's on any machine of this speed.

import { load, serve } from "./serve.ts";

const flag = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
const EIGHT = ["coal_shovel", "steam_hammer", "brace", "runaway_boiler", "headbutt", "mail_car", "scalding_jet", "dining_car"];
const each = (n: number): Record<number, number> => Object.fromEntries(EIGHT.map((_, i) => [i + 1, n]));
const TRAINS = { plain: {}, alight: { alight: each(2) }, last: { alight: each(1) }, cows: { cows: each(9) }, both: { alight: each(1), cows: each(9) } } as const;
const ROUNDS = 3;
const FRAMES = 10;

const url = flag("--url");
const chrome = flag("--chrome") ?? process.env["CHROME"];
const own = url === undefined ? await serve() : null;
const { chromium } = await load("@playwright/test").then((m) => m.default ?? m);
const browser = await chromium.launch({ ...(chrome === undefined ? {} : { executablePath: chrome }), args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
page.on("pageerror", (e: Error) => console.log(e.message));
await page.goto(`${url ?? own!.url}look.html`);
await page.waitForFunction(() => (window as any).__look?.ready != null);
await page.evaluate(async (cars: unknown) => {
  const l = (window as any).__look;
  l.set({ act: 2, form: "desk", cars });
  await l.ready();
  await new Promise((r) => setTimeout(r, 900));
  l.clock.freeze();
}, EIGHT);
const taken: Record<string, { js: number[]; drawn: number[] }> = {};
for (let round = 0; round < ROUNDS; round++)
  for (const [name, spec] of Object.entries(TRAINS)) {
    const t = await page.evaluate(async ([spec, frames]: any[]) => {
      const l = (window as any).__look;
      const gl = document.querySelector("canvas")!.getContext("webgl2")!;
      l.set({ alight: {}, cows: {}, ...spec });
      const js: number[] = [];
      const drawn: number[] = [];
      // The first few are the change itself: catching, climbing.
      for (let i = -8; i < frames; i++) {
        await new Promise((r) => setTimeout(r, 0));
        const a = performance.now();
        // The stage draws in a microtask after its clock's step (app.ts `tickLate`).
        l.clock.advance(i < 0 ? 90 : 1000 / 60);
        await Promise.resolve();
        const b = performance.now();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        if (i < 0) continue;
        js.push(b - a);
        drawn.push(performance.now() - a);
      }
      return { js, drawn };
    }, [spec, FRAMES]);
    const all = (taken[name] ??= { js: [], drawn: [] });
    all.js.push(...t.js);
    all.drawn.push(...t.drawn);
  }
const at = (xs: number[], q: number): string => [...xs].sort((a, b) => a - b)[Math.floor(q * (xs.length - 1))]!.toFixed(1).padStart(7);
console.log("ms a frame     js: half   9 in 10    drawn: half   9 in 10");
for (const [name, t] of Object.entries(taken)) console.log(name.padEnd(12), at(t.js, 0.5), "  ", at(t.js, 0.9), "      ", at(t.drawn, 0.5), "  ", at(t.drawn, 0.9));
await browser.close();
await own?.close();
