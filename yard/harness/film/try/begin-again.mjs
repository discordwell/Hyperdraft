// Counts the pictures of begin-again.html in which a box that left the edge long ago stands at the edge again:
// with the page's timeline stopped and started round every picture, as film.mjs does it, and with it left running.
//   node harness/film/try/begin-again.mjs [ms of work in a frame, 60] [seconds each, 14]
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(new URL("../../../packages/shell/package.json", import.meta.url))("@playwright/test");
const busy = Number(process.argv[2] ?? 60), ms = Number(process.argv[3] ?? 14) * 1000;
const html = readFileSync(new URL("begin-again.html", import.meta.url), "utf8");
const b = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
/** How far each box is on its way, and when the last one was made, read in one frame. */
const now = () => ({ at: [...document.querySelectorAll("#home > div")].map((d) => Math.round(d.getAnimations()[0]?.currentTime ?? -1)), born: window.born });
/** Whether the picture shows the box at the left edge. */
const atEdge = async (d) => {
  const i = new Image(); i.src = "data:image/png;base64," + d; await i.decode();
  const k = document.createElement("canvas"); k.width = 600; k.height = 300; const g = k.getContext("2d"); g.drawImage(i, 0, 0);
  const [r, green] = g.getImageData(3, 130, 1, 1).data; return r > 200 && green < 60;
};
for (const stops of [false, true]) {
  const p = await b.newPage({ viewport: { width: 600, height: 300 } }), cdp = await p.context().newCDPSession(p), rate = (playbackRate) => cdp.send("Animation.setPlaybackRate", { playbackRate });
  await cdp.send("Animation.enable"); await p.setContent(html); await p.waitForTimeout(300); if (stops) await rate(0);
  await p.evaluate((x) => window.go(x), busy);
  const shots = [];
  for (const t = Date.now(); Date.now() - t < ms; ) {
    if (stops) { await rate(1); await new Promise((r) => setTimeout(r, 24)); await rate(0); }
    const before = await p.evaluate(now), { data } = await cdp.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true }), after = await p.evaluate(now);
    // Only a picture during which no new box was made, and in which every box is well on its way, can be told.
    if (before.born === after.born && before.at.length > 0 && before.at.every((x) => x > 60)) shots.push({ data, at: before.at.join("/") });
  }
  await p.close(); const q = await b.newPage(), bad = [];
  for (const s of shots) if (await q.evaluate(atEdge, s.data)) bad.push(s.at);
  console.log(`${stops ? "stopped and started" : "left running"}, ${busy} ms of work a frame: ${bad.length} of ${shots.length} pictures at the edge again${bad.length ? `, the boxes being ${bad.slice(0, 8).join(", ")} ms on their way` : ""}`);
  await q.close();
}
await b.close();
