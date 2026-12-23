// What a film's sheets are drawn with: a python that has Pillow and numpy, and ffmpeg. A machine that has them uses its
// own; one that lacks any gets them once, in a folder of the tool's own, so no machine is set up for it by hand. And the
// browser that plays: Playwright's.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

const OWN = join(process.env["FILM_HOME"] ?? join(homedir(), ".yard/film"), "python");
const FFMPEG = "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())";

const run = (cmd: string, args: readonly string[]): { readonly ok: boolean; readonly said: string } => {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  return { ok: r.status === 0, said: `${r.stdout ?? ""}${r.stderr ?? ""}${r.error?.message ?? ""}`.trim() };
};

/** The python and the ffmpeg to use. Throws, with what the machine said, where they are missing and cannot be had. */
export function filmNeeds(): { readonly python: string; readonly ffmpeg: string } {
  const mine = run("ffmpeg", ["-version"]).ok;
  // -I, as the tool runs it: what a user installed for themselves is not seen then.
  const has = (python: string): boolean => run(python, ["-I", "-c", `import PIL, numpy${mine ? "" : ", imageio_ffmpeg"}`]).ok;
  const system = process.env["YARD_PYTHON"] ?? "python3";
  const own = join(OWN, "bin/python");
  const python = [system, own].find(has) ?? own;
  if (!has(python)) {
    console.log("This machine lacks what a film is drawn with: Pillow, numpy or ffmpeg. They are fetched once, for this tool alone.");
    const made = `${OWN}-${process.pid}`;
    mkdirSync(dirname(OWN), { recursive: true });
    for (const args of [[system, "-m", "venv", made], [join(made, "bin/python"), "-m", "pip", "install", "-q", "--disable-pip-version-check", "pillow==13.0.0", "numpy==2.5.5", "imageio-ffmpeg==0.6.0"]]) {
      const { ok, said } = run(args[0]!, args.slice(1));
      if (ok) continue;
      rmSync(made, { recursive: true, force: true });
      throw new Error(`a film needs python3 with Pillow and numpy, and ffmpeg, and \`${args.slice(1, 5).join(" ")}\` could not bring them:\n${said.slice(-1500)}`);
    }
    if (existsSync(OWN)) rmSync(OWN, { recursive: true, force: true });
    renameSync(made, OWN);
  }
  return { python, ffmpeg: mine ? "ffmpeg" : run(python, ["-I", "-c", FFMPEG]).said };
}

/**
 * The program to open where the build this Playwright names (`named`, its `chromium.executablePath()`) was never fetched:
 * the newest build that lies beside it. undefined where the named one is there (broadside, 2026-12-23: a machine with 1260
 * for a Playwright that names 1254 got no browser).
 */
export function browserBeside(named: string): string | undefined {
  const [, store, build] = /^(.*)[\\/]chromium-(\d+)[\\/]/.exec(named) ?? [];
  if (store === undefined || existsSync(join(store, `chromium_headless_shell-${build}`))) return undefined;
  const builds = (kind: string) => (existsSync(store) ? readdirSync(store) : []).flatMap((d) => (d.startsWith(`${kind}-`) ? [Number(d.slice(kind.length + 1))] : [])).sort((a, b) => b - a).map((n) => join(store, `${kind}-${n}`));
  const programs = ["chrome-headless-shell", "headless_shell", "chrome", "Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"];
  const found = [...builds("chromium_headless_shell"), ...builds("chromium")].flatMap((d) => readdirSync(d).flatMap((system) => programs.map((p) => join(d, system, p)))).find((f) => existsSync(f));
  if (found === undefined) throw new Error(`there is no browser of Playwright's in ${store}. \`pnpm --filter ./packages/shell exec playwright install chromium\` brings one`);
  return found;
}
/** `browserBeside` for the Playwright the film tool opens. */
export const filmBrowser = (): string | undefined => browserBeside((createRequire(new URL("../../packages/shell/package.json", import.meta.url))("@playwright/test") as { readonly chromium: { executablePath(): string } }).chromium.executablePath());
