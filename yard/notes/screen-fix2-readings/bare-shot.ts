// The look's bare sheet (bare22.js), shuffled with a seed, at 1024 by 768: each symbol at 22 px and on its chip at 15 px.
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const CLIENT = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages/client";
const { chromium } = await import(`${CLIENT}/node_modules/@playwright/test/index.mjs`);
const js = readFileSync("/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/notes/screen-look-2-tools/bare22.js", "utf8");
const seed0 = Number(process.argv[2] ?? 11);
const out = process.argv[3]!;
const srv = spawn("node", [`${CLIENT}/e2e/serve.ts`, "4831"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 1024, height: 768 } });
  await p.goto("http://127.0.0.1:4831/play/yard-noir/index.html?hooks=1");
  await p.evaluate(() => (window as any).__yard.ready());
  await p.evaluate(() => (window as any).__yard.load({ reference: "v2-first-turn" }));
  const names: string[] = await p.evaluate(async () => (await (window as any).__yard.symbols(1)).symbols.map((s: any) => s.name));
  let s = seed0;
  const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const order = names.map((_, i) => i).sort(() => rnd() - 0.5);
  await p.evaluate((o: number[]) => ((window as any).__bareOrder = o), order);
  const map = await p.evaluate(js);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}.png` });
  writeFileSync(`${out}-key.json`, JSON.stringify(map));
} finally { await b.close(); srv.kill(); }
