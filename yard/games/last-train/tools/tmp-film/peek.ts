import { launch } from "../../../../packages/shell/gfx/browser.ts";
const b = await launch(["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"], { channel: "chrome" });
const p = await (await b.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
p.on("pageerror", (e) => console.log("ERR", e.stack)); p.on("console", (m) => console.log(m.type(), m.text().slice(0, 300))); p.on("crash", () => console.log("CRASH"));
await p.goto(process.argv[2]!); await p.waitForSelector('[data-control="new-run"]'); await p.waitForTimeout(2500);
await p.click('[data-control="new-run"]');
for (const t of [500, 3000, 6000, 15000]) { await p.waitForTimeout(t); console.log(t, p.url(), (await p.evaluate(() => document.body.innerText)).slice(0, 200).replace(/\n/g, " | "), await p.evaluate(() => [...document.querySelectorAll("[data-control]")].map((e) => e.getAttribute("data-control")).join(","))); await p.screenshot({ path: `/tmp/dogs/peek-${t}.png` }); }
await b.close();
