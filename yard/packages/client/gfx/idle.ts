// What an open page costs while nothing happens (the graphics loop's step 1): serves the built client, opens one
// state in a browser through the test hooks, waits for it to settle, then reads the CPU time every process of that
// browser spent over a stretch of wall time and prints it as cores, by process kind.
//
//   node packages/client/gfx/idle.ts [--state v2-first-turn] [--browser shell|chromium|gpu|chrome] [--seconds 10]
//                                    [--frozen] [--size 1440x900] [--dpr 1]
//
// shell: Playwright's default headless shell (software WebGL, what the specs use). chromium: the new headless mode
// of Playwright's Chromium. gpu: that with the GPU asked for (ANGLE on Metal). chrome: the installed Google Chrome,
// headed, as a player runs it.

import { execFileSync } from "node:child_process";
import { chromium } from "@playwright/test";
import type { Browser, LaunchOptions } from "@playwright/test";
import { serve } from "./serve.ts";

type Args = { state: string; browser: string; seconds: number; frozen: boolean; w: number; h: number; dpr: number };

function args(): Args {
  const a = process.argv.slice(2);
  const get = (k: string, d: string): string => {
    const i = a.indexOf(`--${k}`);
    return i >= 0 && a[i + 1] !== undefined ? a[i + 1]! : d;
  };
  const [w, h] = get("size", "1440x900").split("x").map(Number);
  return { state: get("state", "v2-first-turn"), browser: get("browser", "shell"), seconds: Number(get("seconds", "10")), frozen: a.includes("--frozen"), w: w!, h: h!, dpr: Number(get("dpr", "1")) };
}

/** Every process under `root`, with its cumulative CPU seconds and command line. */
function tree(root: number): Map<number, { cpu: number; cmd: string }> {
  const out = execFileSync("ps", ["-Ao", "pid=,ppid=,time=,command="], { encoding: "utf8", maxBuffer: 64 << 20 });
  const rows = out
    .split("\n")
    .map((l) => l.trim().match(/^(\d+)\s+(\d+)\s+(\S+)\s+(.*)$/))
    .filter((m): m is RegExpMatchArray => m !== null)
    .map((m) => ({ pid: Number(m[1]), ppid: Number(m[2]), cpu: seconds(m[3]!), cmd: m[4]! }));
  const kids = new Map<number, number[]>();
  for (const r of rows) kids.set(r.ppid, [...(kids.get(r.ppid) ?? []), r.pid]);
  const want = new Set<number>([root]);
  for (const p of want) for (const k of kids.get(p) ?? []) want.add(k);
  return new Map(rows.filter((r) => want.has(r.pid)).map((r) => [r.pid, { cpu: r.cpu, cmd: r.cmd }]));
}

/** ps's TIME: [[dd-]hh:]mm:ss.cc. */
function seconds(t: string): number {
  const [d, rest] = t.includes("-") ? t.split("-") : ["0", t];
  const parts = rest!.split(":").map(Number);
  let s = 0;
  for (const p of parts) s = s * 60 + p;
  return Number(d) * 86400 + s;
}

function kindOf(cmd: string): string {
  const m = cmd.match(/--type=([a-z-]+)/);
  if (m === null) return "browser";
  if (m[1] === "utility") return cmd.includes("NetworkService") ? "network" : cmd.includes("AudioService") ? "audio" : "utility";
  return m[1]!;
}

async function launch(kind: string): Promise<{ browser: Browser; pid: number }> {
  const opts: LaunchOptions = {};
  if (kind === "chromium") opts.channel = "chromium";
  if (kind === "gpu") Object.assign(opts, { channel: "chromium", args: ["--enable-gpu", "--use-angle=metal", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader=false"] });
  if (kind === "chrome") Object.assign(opts, { channel: "chrome", headless: false });
  const server = await chromium.launchServer(opts);
  const pid = server.process().pid;
  if (pid === undefined) throw new Error("no browser pid");
  const browser = await chromium.connect(server.wsEndpoint());
  browser.on("disconnected", () => void server.close());
  return { browser, pid };
}

const a = args();
const server = await serve(Number(process.env["YARD_GFX_PORT"] ?? 4831));
const { browser, pid } = await launch(a.browser);
try {
  const page = await browser.newPage({ viewport: { width: a.w, height: a.h }, deviceScaleFactor: a.dpr });
  await page.goto(`${server.url}index.html?hooks=1${a.frozen ? "&frozen=1" : ""}`);
  await page.evaluate("window.__yard.ready()");
  await page.evaluate(`window.__yard.load({ reference: ${JSON.stringify(a.state)} })`);
  const renderer = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (gl === null) return "no webgl2";
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    return ext === null ? gl.getParameter(gl.RENDERER) : gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
  });
  await page.waitForTimeout(3000);
  const t0 = performance.now();
  const before = tree(pid);
  const renders = () => page.evaluate(() => (globalThis as { __yardStage?: { probe(): { renders?: number } } }).__yardStage?.probe().renders ?? null);
  const f0 = await renders();
  await page.waitForTimeout(a.seconds * 1000);
  const after = tree(pid);
  const f1 = await renders();
  const wall = (performance.now() - t0) / 1000;
  const by = new Map<string, number>();
  for (const [p, r] of after) by.set(kindOf(r.cmd), (by.get(kindOf(r.cmd)) ?? 0) + (r.cpu - (before.get(p)?.cpu ?? 0)));
  const total = [...by.values()].reduce((s, v) => s + v, 0);
  const probe = await page.evaluate(() => (globalThis as { __yardStage?: { probe(): { raining: boolean; tickMs: readonly number[] } } }).__yardStage?.probe() ?? null);
  const load = execFileSync("sysctl", ["-n", "vm.loadavg"], { encoding: "utf8" }).trim();
  console.log(JSON.stringify({ state: a.state, browser: a.browser, frozen: a.frozen, size: `${a.w}x${a.h}@${a.dpr}`, renderer, raining: probe?.raining ?? null, wall: Number(wall.toFixed(1)), cores: Number((total / wall).toFixed(2)), fps: f0 === null || f1 === null ? null : Number(((f1 - f0) / wall).toFixed(1)), byKind: Object.fromEntries([...by].map(([k, v]) => [k, Number((v / wall).toFixed(2))])), load }));
} finally {
  await browser.close();
  server.close();
}
