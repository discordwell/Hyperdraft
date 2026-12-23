// zoom WAV from seconds out.png
import { readFileSync, writeFileSync } from "node:fs";
import { picture } from "~/w/sound/yard/games/mothlight/client/audio/picture.ts";
const [, , f, a, n, o] = process.argv; const b = readFileSync(f!); const ch = b.readUInt16LE(22), rate = b.readUInt32LE(24);
const N = Math.floor((b.length - 44) / 2 / ch); const from = Math.floor(+a! * rate), len = Math.min(N - from, Math.floor(+n! * rate));
const x = new Float32Array(len); for (let i = 0; i < len; i++) x[i] = b.readInt16LE(44 + (from + i) * 2 * ch) / 32768;
writeFileSync(o!, picture(x, rate, 1200));
