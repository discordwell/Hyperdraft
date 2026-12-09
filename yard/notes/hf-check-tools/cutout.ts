// Writes the fixture's figure finals as cut-outs: a transparent ground and a figure (a head over a body), as an art
// run's finals are. node cutout.ts <repo> <game>
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { crc32, deflateSync } from "node:zlib";
const [REPO, GAME] = process.argv.slice(2) as [string, string];
function png(w: number, h: number, px: (x: number, y: number) => [number, number, number, number]): Buffer {
  const chunk = (type: string, data: Buffer) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, "ascii"), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td) >>> 0); return Buffer.concat([len, td, crc]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const rows = Array.from({ length: h }, (_, y) => Buffer.concat([Buffer.from([0]), ...Array.from({ length: w }, (_, x) => Buffer.from(px(x, y)))]));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(Buffer.concat(rows))), chunk("IEND", Buffer.alloc(0))]);
}
const figure = (r: number, g: number, b: number) => png(64, 128, (x, y) => {
  const head = (x - 32) ** 2 + (y - 18) ** 2 < 14 ** 2;
  const body = y > 32 && y < 128 && Math.abs(x - 32) < 14 - Math.max(0, y - 100) / 4;
  return head || body ? [r, g, b, 255] : [0, 0, 0, 0];
});
const dir = join(REPO, `art-runs/yard-${GAME}/final/print`);
writeFileSync(join(dir, "char.hero.idle.png"), figure(90, 170, 150));
writeFileSync(join(dir, "char.scaffold_dummy.idle.png"), figure(200, 120, 110));
console.log("cut-out figures written");
