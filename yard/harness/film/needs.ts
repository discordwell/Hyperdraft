// What a film's sheets are drawn with: a python that has Pillow and numpy, and ffmpeg. A machine that has them uses its
// own; one that lacks any gets them once, in a folder of the tool's own, so no machine is set up for it by hand.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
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
