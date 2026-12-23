import { OfflineAudioContext } from "~/w/sound/yard/packages/client/node_modules/node-web-audio-api/index.js";
import { Desk, hz } from "~/w/sound/yard/games/mothlight/client/audio/kit.ts";
import { plainBob } from "~/w/sound/yard/games/mothlight/client/audio/music.ts";
const ctx = new OfflineAudioContext(2, 32000, 32000);
const d = new Desk(ctx as any, 1, { seconds: 1, tail: 0.2 } as any, { gain: 0, room: 0.5, dark: 2000 } as any);
for (const n of ["A1", "D2", "A2", "D3", "A3", "D4", "F4"]) {
  const b = d.plucked(hz(n), 2, 0.3).getChannelData(0);
  // best period by autocorrelation with parabola
  const f = hz(n); const P = 32000 / f; let best = 0, bp = 0; const K = 8; // over 8 periods
  const ac = (lag: number) => { let s = 0; for (let i = 3000; i < 20000; i++) s += b[i]! * b[i + lag]!; return s; };
  const c = Math.round(P * K); const r: number[] = [];
  for (let l = c - 40; l <= c + 40; l++) { const v = ac(l); r.push(v); if (v > best) { best = v; bp = l; } }
  const i = bp - c + 40; const [y0, y1, y2] = [r[i - 1] ?? 0, r[i]!, r[i + 1] ?? 0]; const off = (y0 - y2) / (2 * (y0 - 2 * y1 + y2));
  const got = (32000 * K) / (bp + off);
  console.log(n, f.toFixed(2), got.toFixed(2), (1200 * Math.log2(got / f)).toFixed(1), "cents");
}
const rows = plainBob(); console.log("rows", rows.length, "distinct", new Set(rows.map(String)).size, "last", rows.at(-1), "lead heads", rows.filter((_, i) => i % 12 === 0).map((r) => r.map((x) => x + 1).join("")).join(" "));
