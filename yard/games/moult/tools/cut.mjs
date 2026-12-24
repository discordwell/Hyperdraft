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

/** Whether a point is inside a contour. */
const inside = (of, x, y) => { let is = false; for (let i = 0, j = of.length - 1; i < of.length; j = i++) { const [ax, ay] = of[i], [bx, by] = of[j]; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) is = !is; } return is; };
/** One piece of a picture as large as it is (pieces.json): whatever hangs together with the point `at`, of what is `within` a contour round it.
 *  `but: "grey"`: the stone behind it is not of it. `turn`: laid over, by so many degrees. */
export function piece({ w, h, px }, { at, within, but, turn }, to) {
  const out = Buffer.alloc(4 * w * h), seen = new Uint8Array(w * h), of = within ?? [[-1, -1], [w, -1], [w, h], [-1, h]];
  const paint = (p) => {
    const a = px[4 * p + 3];
    if (a === 0) return 0;
    if (but === "grey" && Math.max(px[4 * p], px[4 * p + 1], px[4 * p + 2]) - Math.min(px[4 * p], px[4 * p + 1], px[4 * p + 2]) < 34 && px[4 * p] > 78) return 0;
    if (within === undefined) return a;
    // Nine points of a pixel: the edge of a cut is as soft as that of the painter's own.
    let n = 0;
    const x = p % w, y = (p - x) / w;
    for (const dx of [0.17, 0.5, 0.83]) for (const dy of [0.17, 0.5, 0.83]) if (inside(of, x + dx, y + dy)) n++;
    return Math.round((a * n) / 9);
  };
  const go = [at[1] * w + at[0]];
  if (px[4 * go[0] + 3] <= PAINT) throw new Error(`nothing is painted at ${at}`);
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  while (go.length > 0) {
    const p = go.pop();
    if (seen[p] === 1) continue;
    seen[p] = 1;
    const a = paint(p);
    if (a === 0) continue;
    px.copy(out, 4 * p, 4 * p, 4 * p + 3);
    out[4 * p + 3] = a;
    const x = p % w, y = (p - x) / w;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    if (a <= PAINT) continue;
    if (x > 0) go.push(p - 1); if (x < w - 1) go.push(p + 1); if (y > 0) go.push(p - w); if (y < h - 1) go.push(p + w);
  }
  convert(["-size", `${w}x${h}`, "-depth", "8", "RGBA:-", "-crop", `${x1 - x0 + 1}x${y1 - y0 + 1}+${x0}+${y0}`, "+repage", ...(turn === undefined ? [] : ["-background", "none", "-rotate", `${turn}`, "-trim", "+repage"]), "-quality", "84", to], out);
  return [x0, y0];
}
