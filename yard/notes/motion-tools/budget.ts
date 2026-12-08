// The stage's frame time in a fight with five enemies (notes/motion-design.md, part 5): v2-crowd5 (three Goons, Big
// Sal and a Mugger, Tuesday at the edge) on the live clock in the graphics loop's GPU browser, 5 s at rest and then the enemy turn,
// read from the stage's probe (tickMs: laying the frame out and rendering it, the last 120 ticks) and its render count.
// Run from yard/ after a client build: node notes/motion-tools/budget.ts [light|lively|off] [dist]
import type { Observation } from "@yard/core";
import { launch } from "../../packages/client/gfx/browser.ts";
import { serve } from "../../packages/client/gfx/serve.ts";

type Probe = { renders: number; tickMs: number[]; frameMs: number[] };
const level = process.argv[2];
const server = await serve(Number(process.env["YARD_MOTION_PORT"] ?? 4877), "B", process.argv[3]);
const browser = await launch();
const q = (a: number[], p: number) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] ?? 0;
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const ev = <T>(js: string): Promise<T> => page.evaluate(js) as Promise<T>;
  await page.goto(`${server.url}index.html?hooks=1${level === undefined ? "" : `&motion=${level}`}`);
  await ev("window.__yard.ready()");
  await ev("window.__yard.setSpeed('normal')");
  await page.evaluate(() => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ reference: "v2-crowd5" }));
  await ev("window.__yard.settle()");
  await ev("window.__yard.settled()");
  await page.waitForTimeout(2000);
  const renderer = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    const ext = gl?.getExtension("WEBGL_debug_renderer_info");
    return ext ? String(gl!.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "unknown";
  });
  const read = () => ev<Probe>("window.__yardStage.probe()");
  const sample = async (label: string, ms: number, during?: () => Promise<void>) => {
    const a = await read();
    const t0 = Date.now();
    if (during !== undefined) await during();
    await page.waitForTimeout(Math.max(0, ms - (Date.now() - t0)));
    const b = await read();
    const secs = (Date.now() - t0) / 1000;
    console.log(`${label}: ${((b.renders - a.renders) / secs).toFixed(1)} renders/s; tick median ${q(b.tickMs, 0.5).toFixed(2)} ms, p95 ${q(b.tickMs, 0.95).toFixed(2)}, max ${Math.max(...b.tickMs).toFixed(2)}; layout median ${q(b.frameMs, 0.5).toFixed(2)} ms (${b.tickMs.length} ticks)`);
  };
  console.log(`renderer: ${renderer}; level ${level ?? "as set"}`);
  await sample("at rest, 5 s", 5000);
  const o = await ev<Observation>("window.__yard.observation()");
  const end = o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst)!.key;
  await sample("the enemy turn, 4 s", 4000, async () => {
    await page.evaluate((k) => void (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(k), end);
  });
} finally {
  await browser.close();
  server.close();
}
