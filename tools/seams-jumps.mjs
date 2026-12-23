// node seams-jumps.mjs DIR [ROLL]: how the light of a film changes from one frame to the next, for each roll of DIR's frames. "whole": the whole picture's
// light changed by more than 3% of white in a step. "snap": a tile (16 by 9 of them) changed by more than 3% of white in one step, and by less than a third of
// that in the step before and the step after: something came, went or changed in one frame.
import { spawnSync } from "node:child_process"; import { readdirSync } from "node:fs"; import { join } from "node:path";
const [, , dir, only] = process.argv; const L = Number(process.env.LIMIT ?? 3), W = 160, H = 90, TX = 16, TY = 9, N = TX * TY;
const files = readdirSync(dir).filter((f) => f.endsWith(".png")).sort();
const parse = (f) => /^(\d+)-(.*)-(\d{4})\.png$/.exec(f); const rolls = new Map();
for (const f of files) { const m = parse(f); if (m === null || (only !== undefined && m[2] !== only)) continue; (rolls.get(m[2]) ?? rolls.set(m[2], []).get(m[2])).push({ f, t: Number(m[3]) }); }
for (const [name, frames] of rolls) {
  const tiles = frames.map(({ f }) => { const g = spawnSync("ffmpeg", ["-v", "error", "-i", join(dir, f), "-vf", `scale=${W}:${H}:flags=area,format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 1 << 24 }).stdout; const t = new Float64Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) t[Math.floor((y * TY) / H) * TX + Math.floor((x * TX) / W)] += g[y * W + x]; return t.map((v) => ((v / ((W / TX) * (H / TY))) * 100) / 255); });
  const mean = tiles.map((t) => t.reduce((a, b) => a + b, 0) / N), out = []; let worst = 0;
  const d = (i, k) => (i < 1 || i >= tiles.length ? 0 : tiles[i][k] - tiles[i - 1][k]);
  for (let i = 1; i < tiles.length; i++) {
    const all = mean[i] - mean[i - 1]; worst = Math.max(worst, Math.abs(all)); const snaps = [];
    for (let k = 0; k < N; k++) { const now = d(i, k); if (Math.abs(now) > L && Math.max(Math.abs(d(i - 1, k)), Math.abs(d(i + 1, k))) < Math.abs(now) / 3) snaps.push([Math.abs(now), `${k % TX},${Math.floor(k / TX)} ${now > 0 ? "+" : ""}${now.toFixed(1)}`]); }
    snaps.sort((a, b) => b[0] - a[0]);
    if (Math.abs(all) > L || snaps.length > 0) out.push(`  ${String(frames[i].t).padStart(4)}: whole ${mean[i - 1].toFixed(1)} -> ${mean[i].toFixed(1)}${Math.abs(all) > L ? " WHOLE" : ""}${snaps.length > 0 ? `; ${snaps.length} tiles snap: ${snaps.slice(0, 5).map((s) => s[1]).join(" | ")}` : ""}`);
  }
  console.log(`== ${name}: ${frames.length} frames, light ${Math.min(...mean).toFixed(1)} to ${Math.max(...mean).toFixed(1)}, largest whole step ${worst.toFixed(2)}%`); for (const o of out) console.log(o);
}
