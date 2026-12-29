// node tools/site/all.mjs OUT [ID...]   opens each roguelike on the site as a new visitor, on a desk and on a phone held sideways, presses the
// first button that begins a run, and says every error and every file that did not come. Pictures land in OUT; all.html shows them on one sheet.
// From a machine whose own network is bad:
// far YARD 'pnpm --filter ./packages/shell exec playwright install chromium-headless-shell; node tools/site/all.mjs seen/now beast delve'
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
const { chromium } = createRequire(new URL("../../packages/shell/package.json", import.meta.url))("@playwright/test");

const [out, ...only] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const site = "https://hyperdraft.discordwell.com/roguelike/";
const list = await (await fetch(site + "games.json")).json();
const games = list.games.filter((g) => only.length === 0 || only.includes(g.id));
const sizes = [["desk", 1280, 720, false], ["phone", 844, 390, true]];
const jobs = games.flatMap((g) => sizes.map((s) => [g, ...s]));
const said = [];
const begins = /^regular/i;
const others = /wiki|sound|music|setting/i;
const browser = await chromium.launch();

async function look(job) {
  const [g, name, width, height, hasTouch] = job;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch, isMobile: hasTouch, deviceScaleFactor: 1 });
  const p = await context.newPage();
  const bad = [];
  p.on("pageerror", (e) => bad.push("ERROR " + String(e).slice(0, 160)));
  p.on("console", (m) => { if (m.type() === "error") bad.push("console " + m.text().slice(0, 160)); });
  p.on("response", (r) => { if (r.status() >= 400) bad.push(r.status() + " " + r.url().slice(-80)); });
  try {
    await p.goto(site + g.id + "/", { waitUntil: "load", timeout: 45000 });
    await p.waitForTimeout(3500);
    await p.screenshot({ path: out + "/" + g.id + "-" + name + "-1.png" });
    const seen = [];
    for (const e of await p.$$("button, a[role=button]")) if (await e.isVisible() && !(await e.isDisabled())) seen.push(e);
    const words = [];
    for (const e of seen) words.push(((await e.textContent()) || (await e.getAttribute("aria-label")) || "").trim().replace(/\s+/g, " ").slice(0, 40));
    const start = words.findIndex((w) => begins.test(w) && !others.test(w));
    if (start >= 0) {
      await seen[start].click({ timeout: 25000 }).catch((e) => bad.push("press: " + String(e).slice(0, 100)));
      await p.waitForTimeout(4000);
    }
    await p.screenshot({ path: out + "/" + g.id + "-" + name + "-2.png" });
    const faults = [...new Set(bad)].slice(0, 5).map((x) => "\n      " + x).join("");
    said.push((bad.length ? "BAD " : "ok  ") + " " + g.id + " " + name + " " + String(g.commit || "").slice(0, 9) + " pressed \"" + (words[start] ?? "nothing") + "\" of [" + words.slice(0, 6).join(" | ") + "]" + faults);
  } catch (e) {
    said.push("FAIL " + g.id + " " + name + ": " + String(e).slice(0, 200));
  }
  await context.close();
}

async function hand() {
  for (let j = jobs.shift(); j; j = jobs.shift()) await look(j);
}
await Promise.all([hand(), hand(), hand(), hand(), hand(), hand(), hand(), hand()]);
await browser.close();
console.log(said.sort().join("\n"));
const cell = (g, k) => "<figure style=\"margin:0\"><img src=\"" + g.id + "-" + k + ".png\" style=\"width:100%\"><figcaption>" + g.id + " " + k + "</figcaption></figure>";
const all = games.map((g) => ["desk-1", "desk-2", "phone-1", "phone-2"].map((k) => cell(g, k)).join("")).join("");
writeFileSync(out + "/all.html", "<body style=\"margin:0;background:#222;color:#ddd;font:14px sans-serif;display:grid;grid-template-columns:repeat(4,1fr);gap:6px\">" + all + "</body>");
