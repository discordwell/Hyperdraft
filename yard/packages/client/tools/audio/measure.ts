// Listening by measurement (audio.md section 4): reports every shipped audio
// file's peak, loudness and length, and fails on one that breaks a rule.
// Effects (public/audio/sfx/*.wav): sample peak and maximum momentary
// loudness, measured here. Beds (public/audio/music/*): integrated loudness,
// true peak and length from ffmpeg's ebur128. Run by `pnpm client:audio-report`.

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { SoundId } from "../../src/audio/cues.ts";
import { skin } from "../../src/shared/theme/skin-a.ts";
import { AUDIO_MANIFEST } from "../../src/audio/manifest.gen.ts";
import { decodeWav, measure } from "./loudness.ts";
import type { Measure } from "./loudness.ts";
import { PATCHES } from "./patches.ts";
import type { Patch } from "./patches.ts";
import { MUSIC_DIR, SFX_DIR } from "./paths.ts";
import { busPeak, MOMENTARY_UNDER_PEAK } from "./render-sfx.ts";

export type Row = { readonly file: string; readonly peak: number; readonly loudness: number; readonly seconds: number; readonly problems: readonly string[] };

/** The rules an effect file must meet. */
export function sfxProblems(id: SoundId, p: Patch, m: Measure): string[] {
  const out: string[] = [];
  const peakDb = busPeak(id) + p.level;
  if (!Number.isFinite(m.peak)) out.push("silent");
  if (m.peak > busPeak(id) + 0.1) out.push(`peak ${m.peak.toFixed(1)} over the bus peak ${busPeak(id)}`);
  // Normalized: it reaches its peak, or its momentary ceiling, within 0.5 dB.
  const ceiling = peakDb - MOMENTARY_UNDER_PEAK;
  if (m.peak < peakDb - 0.5 && m.momentary < ceiling - 0.5) out.push(`under target: peak ${m.peak.toFixed(1)} < ${peakDb}, momentary ${m.momentary.toFixed(1)} < ${ceiling}`);
  if (m.momentary > ceiling + 0.5) out.push(`momentary ${m.momentary.toFixed(1)} over ${ceiling}`);
  if (m.leadMs > 5) out.push(`starts ${m.leadMs.toFixed(1)} ms late`);
  return out;
}

export function measureSfx(): Row[] {
  const rows: Row[] = [];
  for (const [id, p] of Object.entries(PATCHES) as [SoundId, Patch][]) {
    for (let v = 0; v < p.variants; v++) {
      const file = `${id}.${v}.wav`;
      const path = join(SFX_DIR, file);
      if (!existsSync(path)) {
        rows.push({ file, peak: Number.NaN, loudness: Number.NaN, seconds: 0, problems: ["missing"] });
        continue;
      }
      const m = measure(decodeWav(readFileSync(path)).samples);
      rows.push({ file, peak: m.peak, loudness: m.momentary, seconds: m.ms / 1000, problems: sfxProblems(id, p, m) });
    }
  }
  return rows;
}

export type Ebur = { readonly integrated: number; readonly truePeak: number; readonly seconds: number };

/** ffmpeg's EBU R128 reading of a file: integrated loudness, true peak and length. */
export function ebur128(path: string): Ebur {
  // ffmpeg prints the summary on stderr.
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg ebur128 ${path}: ${r.stderr.slice(-300)}`);
  return parseEbur(r.stderr);
}

export function parseEbur(text: string): Ebur {
  const summary = text.slice(text.lastIndexOf("Summary:"));
  const num = (re: RegExp) => {
    const m = re.exec(summary);
    if (m === null) throw new Error(`ebur128: no ${re} in ${summary.slice(0, 400)}`);
    return Number(m[1]);
  };
  const time = /time:\s*([\d.]+)/g;
  let seconds = 0;
  for (const m of text.matchAll(time)) seconds = Math.max(seconds, Number(m[1]));
  return { integrated: num(/I:\s+(-?[\d.]+) LUFS/), truePeak: num(/Peak:\s+(-?[\d.]+|-inf) dBFS/), seconds };
}

/** Length by ffprobe, which reads the container rather than decoding. */
export function seconds(path: string): number {
  return Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], { encoding: "utf8" }).trim());
}

export function measureBeds(): Row[] {
  const rows: Row[] = [];
  for (const f of AUDIO_MANIFEST) {
    for (const ext of ["webm", "m4a"] as const) {
      const file = `${f.file}.${ext}`;
      const path = join(MUSIC_DIR, file);
      if (!existsSync(path)) {
        rows.push({ file, peak: Number.NaN, loudness: Number.NaN, seconds: 0, problems: ["missing"] });
        continue;
      }
      const e = ebur128(path);
      const s = seconds(path);
      const target = f.bus === "music" ? skin.audio.musicLufs : skin.audio.ambienceLufs;
      const problems: string[] = [];
      if (Math.abs(e.integrated - target) > 1) problems.push(`integrated ${e.integrated} LUFS, target ${target}`);
      // Lossy encoding can lift true peak a little over the -1 dBTP the source was set to.
      if (e.truePeak > skin.audio.truePeak + 0.5) problems.push(`true peak ${e.truePeak} dBTP over ${skin.audio.truePeak}`);
      // The container rounds the length up to whole codec frames.
      if (Math.abs(s - f.seconds) > 0.05) problems.push(`length ${s.toFixed(3)} s, manifest says ${f.seconds}`);
      rows.push({ file, peak: e.truePeak, loudness: e.integrated, seconds: s, problems });
    }
  }
  return rows;
}

function table(title: string, unit: string, rows: readonly Row[]): string {
  const lines = [`${title}`, `${"file".padEnd(34)} ${"peak".padStart(7)} ${unit.padStart(9)} ${"length".padStart(8)}  problems`];
  for (const r of rows) lines.push(`${r.file.padEnd(34)} ${r.peak.toFixed(1).padStart(7)} ${r.loudness.toFixed(1).padStart(9)} ${r.seconds.toFixed(3).padStart(8)}  ${r.problems.join("; ")}`);
  return lines.join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const sfx = measureSfx();
  const beds = measureBeds();
  console.log(table("Effects: sample peak dBFS, max momentary LUFS, seconds", "LUFS(M)", sfx));
  console.log("");
  console.log(table("Beds: true peak dBTP, integrated LUFS, seconds", "LUFS(I)", beds));
  const bad = [...sfx, ...beds].filter((r) => r.problems.length > 0);
  console.log(`\n${sfx.length} effect files, ${beds.length} bed files, ${bad.length} with problems`);
  if (bad.length > 0) process.exitCode = 1;
}
