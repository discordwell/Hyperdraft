// PNG and animated PNG, written with Node's zlib alone.
import { crc32, deflateSync, inflateSync } from "node:zlib";

export interface Image {
  w: number;
  h: number;
  /** RGBA, 8 bits a channel, straight (not premultiplied) alpha. */
  px: Uint8ClampedArray;
}

export function blank(w: number, h: number, rgba: [number, number, number, number] = [0, 0, 0, 0]): Image {
  const px = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) px.set(rgba, i * 4);
  return { w, h, px };
}

function chunk(type: string, data: Uint8Array): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  Buffer.from(data.buffer, data.byteOffset, data.length).copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function ihdr(w: number, h: number): Buffer {
  const b = Buffer.alloc(13);
  b.writeUInt32BE(w, 0);
  b.writeUInt32BE(h, 4);
  b[8] = 8; // bit depth
  b[9] = 6; // RGBA
  return b;
}

// Rows with the Up filter: flat-shaded pictures compress well under it.
function scanlines(img: Image): Buffer {
  const stride = img.w * 4;
  const raw = Buffer.alloc((stride + 1) * img.h);
  for (let y = 0; y < img.h; y++) {
    const o = y * (stride + 1);
    raw[o] = 2;
    for (let i = 0; i < stride; i++) {
      const cur = img.px[y * stride + i];
      const up = y > 0 ? img.px[(y - 1) * stride + i] : 0;
      raw[o + 1 + i] = (cur - up) & 255;
    }
  }
  return deflateSync(raw, { level: 9 });
}

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

export function encodePng(img: Image): Buffer {
  return Buffer.concat([SIGNATURE, chunk("IHDR", ihdr(img.w, img.h)), chunk("IDAT", scanlines(img)), chunk("IEND", new Uint8Array(0))]);
}

/** Frames must share one size. Delay in milliseconds. Loops forever. */
export function encodeApng(frames: Image[], delayMs: number): Buffer {
  const { w, h } = frames[0];
  const parts: Buffer[] = [SIGNATURE, chunk("IHDR", ihdr(w, h))];
  const actl = Buffer.alloc(8);
  actl.writeUInt32BE(frames.length, 0);
  parts.push(chunk("acTL", actl));
  let seq = 0;
  frames.forEach((f, i) => {
    if (f.w !== w || f.h !== h) throw new Error("apng: frames differ in size");
    const fc = Buffer.alloc(26);
    fc.writeUInt32BE(seq++, 0);
    fc.writeUInt32BE(w, 4);
    fc.writeUInt32BE(h, 8);
    fc.writeUInt16BE(delayMs, 20);
    fc.writeUInt16BE(1000, 22);
    fc[24] = 1; // dispose to background
    fc[25] = 0; // replace
    parts.push(chunk("fcTL", fc));
    const data = scanlines(f);
    if (i === 0) parts.push(chunk("IDAT", data));
    else {
      const fd = Buffer.alloc(4 + data.length);
      fd.writeUInt32BE(seq++, 0);
      data.copy(fd, 4);
      parts.push(chunk("fdAT", fd));
    }
  });
  parts.push(chunk("IEND", new Uint8Array(0)));
  return Buffer.concat(parts);
}

/** Reads back the PNGs this file writes (RGBA, 8 bit, no interlace). For tests and the sheet. */
export function decodePng(buf: Buffer): Image {
  if (!buf.subarray(0, 8).equals(SIGNATURE)) throw new Error("not a PNG");
  let pos = 8;
  let w = 0;
  let h = 0;
  const idat: Buffer[] = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      if (data[8] !== 8 || data[9] !== 6 || data[12] !== 0) throw new Error("decodePng reads 8-bit RGBA only");
    } else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    pos += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * 4;
  const px = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    for (let i = 0; i < stride; i++) {
      const x = raw[y * (stride + 1) + 1 + i];
      const a = i >= 4 ? px[y * stride + i - 4] : 0;
      const b = y > 0 ? px[(y - 1) * stride + i] : 0;
      const c = i >= 4 && y > 0 ? px[(y - 1) * stride + i - 4] : 0;
      let v: number;
      if (f === 0) v = x;
      else if (f === 1) v = x + a;
      else if (f === 2) v = x + b;
      else if (f === 3) v = x + ((a + b) >> 1);
      else {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
      }
      px[y * stride + i] = v & 255;
    }
  }
  return { w, h, px };
}
