// What lies over a point of a first-game frame, with every element taking pointers: tag, region, background, size.
import { join } from "node:path";
const [yard, portS, size, id, xs, ys] = process.argv.slice(2);
const { launch, FROZEN_PAGE } = await import(join(yard!, "packages/client/gfx/browser.ts"));
const { serve } = await import(join(yard!, "packages/client/gfx/serve.ts"));
const { readFrames, CLIENT_FRAMES } = await import(join(yard!, "packages/client/gfx/frames.ts"));
const { loadFrame } = await import(join(yard!, "loops/facts.ts"));
const [w, h] = size!.split("x").map(Number);
const browser = await launch();
const server = await serve(Number(portS), undefined, join(yard!, "packages/client/dist/"));
const page = await (await browser.newContext({ viewport: { width: w!, height: h! }, deviceScaleFactor: 1 })).newPage();
await page.goto(`${server.url}${FROZEN_PAGE}`);
await page.evaluate("window.__yard.ready()");
const f = readFrames([join(yard!, "loops/frames.jsonl"), CLIENT_FRAMES]).find((x: { id: string }) => x.id === id);
await loadFrame(page, f, { width: w!, height: h! });
const out = await page.evaluate(([x, y]) => {
  const s = document.createElement("style"); s.textContent = "* { pointer-events: auto !important; }"; document.head.appendChild(s);
  const st = document.elementsFromPoint(x, y).slice(0, 8).map((el) => { const c = getComputedStyle(el); const r = el.getBoundingClientRect(); return `${el.tagName.toLowerCase()} region=${el.closest("[data-region]")?.getAttribute("data-region")} bg=${c.backgroundColor} img=${c.backgroundImage.slice(0, 30)} box=${Math.round(r.width)}x${Math.round(r.height)} text=${JSON.stringify([...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim().slice(0, 12))} pe=${c.pointerEvents}`; });
  s.remove(); return st;
}, [Number(xs), Number(ys)]);
console.log(out.join("\n"));
await browser.close(); server.close();
