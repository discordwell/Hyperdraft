// Films resizing on every kind of screen (the owner, 2026-12-06, BRIEF 5.13: "right now it just kind of awkwardly
// pops in"): each screen is opened in the built site with the real art, then each motion of gfx/resize.ts is played
// (an edge dragged slowly and flung, snaps between sizes, full screen in and out, browser zoom) with the client's clock
// stepped a frame per step. The page's frames are filmed through the DevTools screencast and each frame's reading is
// analysed (gfx/resize.ts `analyze`).
//
//   node packages/client/gfx/resize-capture.ts --label before [--dist DIR] [--screens fight,office] [--motions zoom]
//
// Writes packages/client/shots/resize/<label>/: per screen and motion an .mp4 at 60 frames a second and a strip of
// the frames around the first finding, `findings.txt` (every screen's findings) and `findings.json`.

import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Page } from "@playwright/test";
import { launch } from "./browser.ts";
import type { Finding, Sample } from "./resize.ts";
import { SCREENS, analyze, motions, openPage, play, settle, summarize } from "./resize.ts";
import { serve } from "./serve.ts";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const label = flag("--label") ?? "now";
const dpr = Number(flag("--dpr") ?? 2);
const only = flag("--screens")?.split(",");
const onlyMotions = flag("--motions")?.split(",");
const OUT = fileURLToPath(new URL(`../shots/resize/${label}/`, import.meta.url));
const PORT = Number(flag("--port") ?? 4867);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const server = await serve(PORT, undefined, flag("--dist"));
const browser = await launch();
const report: Record<string, Record<string, { readonly frames: number; readonly findings: readonly Finding[] }>> = {};
const lines: string[] = [`resize capture "${label}" at device pixel ratio ${dpr}, ${new Date().toISOString()}`];

/** Films the page while `run` plays: the screencast's frames, each with its epoch time. */
async function film<T>(page: Page, run: () => Promise<T>): Promise<{ readonly result: T; readonly frames: readonly { readonly t: number; readonly data: Buffer }[] }> {
  const cdp = await page.context().newCDPSession(page);
  const frames: { t: number; data: Buffer }[] = [];
  cdp.on("Page.screencastFrame", (f: { data: string; sessionId: number; metadata: { timestamp?: number } }) => {
    frames.push({ t: (f.metadata.timestamp ?? 0) * 1000, data: Buffer.from(f.data, "base64") });
    void cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 85, maxWidth: 1920, maxHeight: 1200, everyNthFrame: 1 });
  try {
    const result = await run();
    return { result, frames };
  } finally {
    await cdp.send("Page.stopScreencast").catch(() => {});
    await cdp.detach().catch(() => {});
  }
}

/** The film as an .mp4 (each frame scaled into 1440 by 900 on black), and a strip of the frames around `at` (epoch ms). */
function writeFilm(dir: string, name: string, frames: readonly { readonly t: number; readonly data: Buffer }[], at: number | null): void {
  if (frames.length === 0) return;
  const tmp = join(dir, `.${name}`);
  mkdirSync(tmp, { recursive: true });
  frames.forEach((f, i) => writeFileSync(join(tmp, `${String(i).padStart(5, "0")}.jpg`), f.data));
  try {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "60", "-i", join(tmp, "%05d.jpg"), "-vf", "scale=1440:900:force_original_aspect_ratio=decrease,pad=1440:900:(ow-iw)/2:(oh-ih)/2,format=yuv420p", "-c:v", "libx264", "-crf", "26", join(dir, `${name}.mp4`)]);
    if (at !== null) {
      // The frames just before and after the first finding, side by side, small.
      let k = frames.findIndex((f) => f.t >= at);
      if (k < 0) k = frames.length - 1;
      const pick = frames.slice(Math.max(0, k - 2), k + 4).map((_, j) => join(tmp, `${String(Math.max(0, k - 2) + j).padStart(5, "0")}.jpg`));
      execFileSync("magick", ["montage", ...pick, "-tile", `${pick.length}x1`, "-geometry", "480x300+4+4", "-background", "#222", join(dir, `${name}.strip.jpg`)]);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

try {
  for (const screen of SCREENS) {
    if (only !== undefined && !only.includes(screen.name)) continue;
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: dpr });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const dir = join(OUT, screen.name);
    mkdirSync(dir, { recursive: true });
    report[screen.name] = {};
    lines.push("", `## ${screen.name}`);
    try {
      const cdp = await openPage(page, server.url);
      await screen.open(page);
      for (const m of motions(dpr)) {
        if (onlyMotions !== undefined && !onlyMotions.includes(m.name)) continue;
        await settle(page, cdp, dpr);
        const { result, frames } = await film(page, () => play(page, cdp, m));
        const findings = analyze(result.samples, result.fetched);
        report[screen.name]![m.name] = { frames: result.samples.length, findings };
        const first = findings.find((f) => f.frame >= 0);
        const t = first === undefined ? null : (result.samples[first.frame] as Sample).t;
        writeFilm(dir, m.name, frames, t);
        writeFileSync(join(dir, `${m.name}.samples.json`), JSON.stringify(result.samples));
        lines.push(`${m.name} (${m.what}): ${result.samples.length} frames, ${findings.length === 0 ? "clean" : `${findings.length} findings`}`);
        for (const l of summarize(findings)) lines.push(`  ${l}`);
        console.log(`${screen.name} ${m.name}: ${findings.length} findings (${frames.length} filmed)`);
      }
    } catch (e) {
      lines.push(`could not run: ${(e as Error).message.split("\n")[0]}`);
      console.error(`${screen.name}: ${(e as Error).message}`);
    }
    if (errors.length > 0) lines.push(`page errors: ${errors.slice(0, 3).join(" | ")}`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

writeFileSync(join(OUT, "findings.json"), JSON.stringify(report, null, 1));
writeFileSync(join(OUT, "findings.txt"), lines.join("\n") + "\n");
console.log(`resize capture: ${join(OUT, "findings.txt")}`);
