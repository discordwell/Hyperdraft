// Cuts a painter's sheet of things apart: each by what is painted, not by the lines of a grid. Whatever hangs together is
// one piece; a piece belongs to the place of the grid its middle is in, so a drop beside its bottle goes with it.
import { execFileSync } from "node:child_process";

const convert = (args, input) => execFileSync("convert", args, { maxBuffer: 1 << 28, ...(input === undefined ? {} : { input }) });
/** A picture as its bytes, four to a pixel. */
export function read(file) {
  const [w, h] = convert([`${file}[0]`, "-format", "%w %h", "info:"]).toString().split(" ").map(Number);
  return { w, h, px: convert([`${file}[0]`, "-depth", "8", "RGBA:-"]) };
}

/** Fainter than this is no paint; and a piece smaller than this many pixels is a speck of the painter's. */
const PAINT = 24, SPECK = 60;

/** What lies on a sheet `across` by `down`, in reading order: each on its own, as large as it is. Null where nothing does. */
export function cut({ w, h, px }, across, down) {
  const of = new Int32Array(w * h), places = Array.from({ length: across * down }, () => []);
  let n = 0;
  for (let s = 0; s < w * h; s++) {
    if (of[s] !== 0 || px[4 * s + 3] <= PAINT) continue;
    const piece = [s];
    of[s] = ++n;
    let x = 0, y = 0;
    for (let i = 0; i < piece.length; i++) {
      const p = piece[i], px0 = p % w, py0 = (p - px0) / w;
      x += px0; y += py0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const qx = px0 + dx, qy = py0 + dy, q = qy * w + qx;
        if (qx >= 0 && qy >= 0 && qx < w && qy < h && of[q] === 0 && px[4 * q + 3] > PAINT) { of[q] = n; piece.push(q); }
      }
    }
    if (piece.length >= SPECK) places[Math.floor((y / piece.length / h) * down) * across + Math.floor((x / piece.length / w) * across)].push(piece);
  }
  return places.map((pieces) => {
    if (pieces.length === 0) return null;
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (const p of pieces.flat()) { const x = p % w, y = (p - x) / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    // A pixel more all round: the faint edge that was no paint by itself.
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(w - 1, x1 + 2); y1 = Math.min(h - 1, y1 + 2);
    const mine = new Set(pieces.map((p) => of[p[0]])), W = x1 - x0 + 1, H = y1 - y0 + 1, out = Buffer.alloc(4 * W * H);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const p = y * w + x;
      if (of[p] !== 0 && !mine.has(of[p])) continue;
      px.copy(out, 4 * ((y - y0) * W + x - x0), 4 * p, 4 * p + 4);
    }
    return { w: W, h: H, px: out };
  });
}

/** The square a thing is kept in, how much of it one may reach across, and how heavy each is: the side of a square of as much paint. */
const SQUARE = 312, REACH = 300, WEIGHT = 208;
/** One thing by itself: all of one weight in the eye, the round and the long, as far as the square lets a long one. `times`: of one that is shown larger than its place in the margin. */
export function thing({ w, h, px }, to, times = 1) {
  let paint = 0, x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let p = 0; p < w * h; p++) {
    const a = px[4 * p + 3];
    paint += a / 255;
    if (a > PAINT) { const x = p % w, y = (p - x) / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  const W = x1 - x0 + 1, H = y1 - y0 + 1, k = times * Math.min(REACH / Math.max(W, H), WEIGHT / Math.sqrt(paint));
  convert(["-size", `${w}x${h}`, "-depth", "8", "RGBA:-", "-crop", `${W}x${H}+${x0}+${y0}`, "+repage", "-resize", `${Math.round(W * k)}x${Math.round(H * k)}!`, "-gravity", "center", "-background", "none", "-extent", `${times * SQUARE}x${times * SQUARE}`, "-quality", "86", to], px);
}
