const Y="~/w/sound/yard/games/mothlight/client/audio/"; const { take } = await import(Y+"render.ts"); const { picture } = await import(Y+"picture.ts"); const { SOUNDS } = await import(Y+"table.ts"); import { writeFileSync } from "node:fs";
const [, , ids, out] = process.argv; const xs: Float32Array[] = []; let t = 0; const at: string[] = [];
for (const id of ids!.split(",")) { const { data } = await take((SOUNDS as any)[id], 0); at.push(`${id}@${(t / 48000).toFixed(1)}`); xs.push(data, new Float32Array(9600)); t += data.length + 9600; }
const all = new Float32Array(t); let k = 0; for (const x of xs) (all.set(x, k), (k += x.length)); writeFileSync(out!, picture(all, 48000, 1600)); console.log(at.join(" "));
