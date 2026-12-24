// What the page's own work costs a frame while each movement plays, in real time: node work.ts --build <dir> [--phone] moment...
import { parseArgs } from "node:util";
import { readFileSync, rmSync } from "node:fs";
import { VIEWS, openBrowser, serve } from "./camera.ts";
import { MINE } from "./onward.ts";
import type { Do, Moment, Place } from "./moments.ts";
const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { build: { type: "string" }, phone: { type: "boolean", default: false } } });
const browser = await openBrowser(false);
const served = await serve(o.build!);
for (const id of positionals) {
  const m = MINE.find((x) => x.id === id) as Moment;
  const v = VIEWS[o.phone ? "phone" : "desk"];
  const page = await (await browser.newContext({ viewport: { width: v.w, height: v.h } })).newPage();
  page.on("pageerror", (e) => console.log(`${id}: ${e.message}`));
  await page.goto(`${served.url}?hooks=1&seed=1`);
  await page.waitForFunction(() => (window as unknown as { __yard?: unknown }).__yard !== undefined);
  const save = "state" in (m.from as object) ? { inner: (m.from as { state: () => unknown }).state(), seam: [] } : null;
  const frame = "frame" in (m.from as object) ? (m.from as { frame: string }).frame : null;
  await page.evaluate(async ([f, s]) => {
    const y = (window as unknown as { __yard: { ready(): Promise<void>; frames(): { id: string; save: unknown; tags: string[] }[]; loadSave(s: unknown): Promise<void>; place(t: readonly string[]): Promise<void>; settled(): Promise<void> } }).__yard;
    await y.ready();
    const at = f === null ? { save: s, tags: [] } : y.frames().find((x) => x.id === f)!;
    await y.loadSave(at.save); await y.place(at.tags); await y.settled();
  }, [frame, save] as const);
  await page.waitForTimeout(1500);
  const at = async (p: Place) => page.evaluate(([s, n, w]) => { const r = document.querySelectorAll(s as string)[n as number]!.getBoundingClientRect(); const [x, y] = w as [number, number]; return { x: r.x + r.width * x, y: r.y + r.height * y }; }, [typeof p === "string" ? p : p.on, typeof p === "string" ? 0 : p.nth ?? 0, typeof p === "string" ? [0.5, 0.5] : p.at ?? [0.5, 0.5]] as const);
  const doIt = async (d: Do): Promise<void> => {
    const x = d as unknown as { press?: Place; drag?: Place; to?: Place; rest?: number; wait?: number };
    if (x.press !== undefined) { const p = await at(x.press); await page.mouse.move(p.x, p.y); await page.waitForTimeout(150); await page.mouse.down(); await page.mouse.up(); }
    else if (x.drag !== undefined) { const [a, b] = [await at(x.drag), await at(x.to!)]; await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 6 }); await page.mouse.up(); }
    else await page.waitForTimeout(x.rest !== undefined ? 2500 : x.wait ?? 0);
  };
  for (const d of m.first ?? []) await doIt(d);
  await page.waitForTimeout(800);
  const file = `/tmp/onward-trace-${id}.json`;
  await browser.startTracing(page, { path: file, categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "blink.user_timing"] });
  for (const d of m.acts) await doIt(d);
  await page.waitForTimeout(2600);
  await browser.stopTracing();
  const { traceEvents: ev } = JSON.parse(readFileSync(file, "utf8")) as { traceEvents: { name: string; ph: string; ts: number; dur?: number; tdur?: number; pid: number; tid: number; args: { data?: { url?: string; functionName?: string } } }[] };
  rmSync(file);
  // The page's main thread: where FireAnimationFrame runs.
  const main = ev.find((e) => e.name === "FireAnimationFrame");
  const on = ev.filter((e) => e.pid === main!.pid && e.tid === main!.tid && e.ph === "X");
  const tasks = on.filter((e) => e.name === "RunTask").sort((a, b) => a.ts - b.ts);
  const t0 = tasks[0]!.ts;
  const long = tasks.filter((t) => (t.tdur ?? t.dur ?? 0) > 12000);
  const parts = (t: { ts: number; dur?: number }): string => {
    const inside = on.filter((e) => e !== t && e.ts >= t.ts && e.ts + (e.dur ?? 0) <= t.ts + (t.dur ?? 0));
    const by = new Map<string, number>();
    for (const e of inside) if (/^(UpdateLayoutTree|Layout|Paint|PrePaint|Layerize|Commit|FunctionCall|FireAnimationFrame|EventDispatch|MinorGC|MajorGC|TimerFire|RunMicrotasks|ParseHTML|V8\.|EvaluateScript|DecodeImage)/.test(e.name)) by.set(e.name, (by.get(e.name) ?? 0) + (e.tdur ?? e.dur ?? 0));
    return [...by].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, x]) => `${k} ${(x / 1000).toFixed(1)}`).join(", ");
  };
  const all = tasks.map((t) => (t.tdur ?? t.dur ?? 0) / 1000).sort((a, b) => b - a);
  console.log(`${id}: ${tasks.length} tasks, CPU ms of the longest: ${all.slice(0, 8).map((x) => x.toFixed(1)).join(" ")}; over 20: ${all.filter((x) => x > 20).length}`);
  for (const t of long.slice(0, 12)) console.log(`   at ${((t.ts - t0) / 1000).toFixed(0)}: cpu ${((t.tdur ?? 0) / 1000).toFixed(1)} wall ${((t.dur ?? 0) / 1000).toFixed(1)}: ${parts(t)}`);
  await page.context().close();
}
await browser.close(); served.stop();
