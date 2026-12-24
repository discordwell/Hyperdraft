// What copying a page costs: node perf.ts --build <dir>
import { parseArgs } from "node:util";
import { openBrowser, serve } from "./camera.ts";
const { values: o } = parseArgs({ options: { build: { type: "string" } } });
const browser = await openBrowser(false);
const served = await serve(o.build!);
const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
await page.goto(`${served.url}?hooks=1&seed=1`);
await page.waitForFunction(() => (window as unknown as { __yard?: unknown }).__yard !== undefined);
for (const f of ["reward", "run-unknown", "shop"]) {
  console.log(f, await page.evaluate(async (id) => {
    const y = (window as unknown as { __yard: { ready(): Promise<void>; frames(): { id: string; save: unknown; tags: string[] }[]; loadSave(s: unknown): Promise<void>; place(t: readonly string[]): Promise<void>; settled(): Promise<void> } }).__yard;
    await y.ready(); const at = y.frames().find((x) => x.id === id)!; await y.loadSave(at.save); await y.place(at.tags); await y.settled();
    await new Promise((r) => setTimeout(r, 800));
    const root = document.querySelector('[data-region="run-bar"]')!.closest('[data-region="app"]')!;
    const all = [...root.querySelectorAll("*")];
    const times: string[] = [];
    for (let i = 0; i < 4; i++) {
      root.setAttribute("data-x", String(i));
      const t0 = performance.now(); const c = root.cloneNode(true);
      const t1 = performance.now(); let n = 0; for (const e of all) if (getComputedStyle(e).animationName !== "none") n++;
      const t2 = performance.now(); times.push(`clone ${(t1 - t0).toFixed(1)} styles ${(t2 - t1).toFixed(1)} (${n} move)`); void c;
    }
    return `${all.length} elements: ${times.join("; ")}`;
  }, f));
}
await browser.close(); served.stop();
