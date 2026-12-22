/** RGBA pixels as a PNG. */
import { crc32, deflateSync } from 'node:zlib';
const part = (type, body) => {
  const b = Buffer.concat([Buffer.from(type), body]);
  const out = Buffer.alloc(b.length + 8);
  out.writeUInt32BE(body.length, 0);
  b.copy(out, 4);
  out.writeUInt32BE(crc32(b) >>> 0, b.length + 4);
  return out;
};
export function png(w, h, rgba) {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 6, 0, 0, 0], 8);
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(rgba.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(raw, { level: 6 })), part('IEND', Buffer.alloc(0))]);
}
