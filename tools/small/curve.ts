// momentary loudness every 0.4 s: wav [from] [seconds]
import { spawnSync } from "node:child_process";
const [, , f, a = "0", n = "9999"] = process.argv;
const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-ss", a, "-t", n, "-i", f!, "-af", "ebur128=peak=sample:framelog=info", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const m = [...r.matchAll(/t: ([\d.]+)\s+.*?M:\s*(-?[\d.]+|nan|-inf)/g)].filter((_, i) => i % 4 === 3); let line = "";
for (const x of m) line += `${(+a + +x[1]!).toFixed(1)}:${Math.round(+x[2]!)} `; console.log(line);
