import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { noir } from "@yard/content-noir";
import { firstTurnState } from "../src/shared/hooks/fixtures.ts";
const client = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(process.argv[2]!); mkdirSync(out, { recursive: true });
const port = 8567;
const site = spawn("node", ["e2e/serve.ts", String(port)], { cwd: client, stdio: "ignore" });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio"] });
try {
  const page = await browser.newPage({ viewport: { width: 1728, height: 934 } });
  page.setDefaultTimeout(180_000);
  page.on("pageerror", (e) => console.log("page:", e.message));
  const url = `http://127.0.0.1:${port}/play/yard-noir/index.html?hooks=1`;
  for (let i = 0; !(await fetch(url).then((r) => r.ok, () => false)); i++) { if (i > 60) throw new Error("no answer"); await new Promise((r) => setTimeout(r, 500)); }
  await page.goto(url);
  await page.waitForFunction(() => "__yard" in globalThis, null, { timeout: 120_000 });
  await page.evaluate(() => (globalThis as any).__yard.ready());
  const see = async (name: string, id: string, change: (s: any) => void) => {
    const save: any = firstTurnState(noir, id); save.run.hp = save.run.maxHp = 900; change(save);
    await page.evaluate(async (s: string) => { const y = (globalThis as any).__yard; await y.loadSave(JSON.parse(s)); await y.settled(); }, JSON.stringify(save));
    await page.waitForFunction(() => "__yardStage" in globalThis, null, { timeout: 60_000 });
    await page.waitForTimeout(4000);
    console.log(name, JSON.stringify(await page.evaluate(() => (globalThis as any).__yardStage.probe().figures.map((f: any) => [f.id, f.kind, f.pose]))));
    await page.screenshot({ path: `${out}/${name}.png` });
  };
  const day = Object.keys(noir.content.cases).find((k) => k.startsWith("day_twenty"))!;
  const picket = Object.keys(noir.content.cases).find((k) => k.startsWith("coffee_on_the_picket"))!;
  await see("sawyers", day, () => {});
  await see("wagon", picket, (s) => { for (const st of (s.screen.enc.beats ?? s.screen.enc.case?.beats ?? s.screen.enc.progress?.beats)[0].steps) { st.filled = true; } });
} finally { await browser.close(); site.kill(); }
