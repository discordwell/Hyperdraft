// scratch look (not committed)
import { launch } from "./browser.ts";
import { serve } from "./serve.ts";
const out = process.env["LOOK_OUT"]!;
const dir = process.argv[2]!;
const s = await serve(4917, dir);
const b = await launch();
try {
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("pageerror", (e) => console.log("pageerror", e.message));
  page.on("console", (m) => m.type() === "error" && console.log("console", m.text()));
  await page.goto(`${s.url}index.html?hooks=1&motion=off`);
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as any).__yard.ready());
  const saves = await page.evaluate(() => (window as any).__yard.frames().filter((f: any) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t: string) => /^(moment|drawer|intro|names|rest|scene|staging)/.test(t))).map((f: any) => f.save));
  await page.evaluate((sv) => (window as any).__yard.loadSave(sv), saves[0]);
  await page.evaluate(() => (window as any).__yard.settled());
  await page.screenshot({ path: `${out}/0-fight.png` });
  const bell = await page.locator('[data-held="relic/bench_bell"]').boundingBox();
  console.log("bell", bell);
  await page.mouse.move(bell!.x + bell!.width / 2, bell!.y + bell!.height / 2);
  await page.mouse.move(bell!.x + bell!.width / 2 + 1, bell!.y + bell!.height / 2);
  await page.waitForTimeout(400);
  console.log("hover open:", await page.evaluate(() => document.querySelector("[data-tip-open]")?.getAttribute("data-tip-open")));
  await page.mouse.click(bell!.x + bell!.width / 2, bell!.y + bell!.height / 2, { button: "right" });
  await page.waitForTimeout(200);
  console.log("held:", await page.evaluate(() => [...document.querySelectorAll("[data-explain]")].map((e) => [e.getAttribute("data-explain"), e.getAttribute("data-tip-open"), e.getAttribute("data-pinned")])));
  await page.screenshot({ path: `${out}/1-held.png` });
  const w = await page.locator('#yard-tip [data-in-word][data-term="steady"]').first().boundingBox();
  await page.mouse.move(w!.x + w!.width / 2, w!.y + w!.height / 2, { steps: 5 });
  await page.waitForTimeout(400);
  console.log("lvl2:", await page.evaluate(() => [...document.querySelectorAll("[data-explain]")].map((e) => [e.getAttribute("data-explain"), e.getAttribute("data-tip-open")])));
  await page.screenshot({ path: `${out}/2-in.png` });
  const w2 = await page.locator('#yard-tip-2 [data-in-word][data-term="block"]').first().boundingBox();
  await page.mouse.move(w2!.x + w2!.width / 2, w2!.y + w2!.height / 2, { steps: 8 });
  await page.waitForTimeout(400);
  console.log("lvl3:", await page.evaluate(() => [...document.querySelectorAll("[data-explain]")].map((e) => [e.getAttribute("data-explain"), e.getAttribute("data-tip-open")])));
  await page.screenshot({ path: `${out}/3-in.png` });
  const w3 = await page.locator('#yard-tip-3 [data-in-word]').first().boundingBox();
  if (w3) {
    await page.mouse.move(w3.x + w3.width / 2, w3.y + w3.height / 2, { steps: 8 });
    await page.waitForTimeout(500);
    console.log("lvl3 hover word:", await page.evaluate(() => [...document.querySelectorAll("[data-explain]")].map((e) => [e.getAttribute("data-explain"), e.getAttribute("data-tip-open")])));
    await page.mouse.click(w3.x + w3.width / 2, w3.y + w3.height / 2);
    await page.waitForTimeout(300);
    console.log("wiki:", await page.evaluate(() => document.querySelector("[data-region=wiki]") !== null), await page.evaluate(() => document.querySelectorAll("[data-explain]").length));
    await page.screenshot({ path: `${out}/4-wiki.png` });
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  // hand card: right click
  const hc = await page.locator('[data-card-zone="hand"]').first().boundingBox();
  await page.mouse.click(hc!.x + hc!.width / 2, hc!.y + hc!.height - 20, { button: "right" });
  await page.waitForTimeout(300);
  console.log("hand held:", await page.evaluate(() => [...document.querySelectorAll("[data-explain]")].map((e) => [e.getAttribute("data-explain"), e.getAttribute("data-tip-open"), e.querySelectorAll("[data-upgrade]").length, e.querySelector("[data-tip-wiki]")?.getAttribute("data-tip-wiki")])));
  await page.screenshot({ path: `${out}/5-hand.png` });
} finally {
  await b.close();
  s.close();
}
