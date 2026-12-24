// absolute-wall.mjs STONE OUT: the wall of Absolute is the Court's list of the sunk, the same hand has cut both (`court-list.py`): line under line, each sign the outline of a ship as it is painted here, and in the lowest line one place that is smoothed already, in the outline of her (asked for so, 2026-12-24).
// STONE holds the painted stone, absolute-wall.png and absolute-wall-broken.png, 1200 units of the wall in 1920 dots. OUT gets both cut, 1920 units wide, the middle of the page in their middle, 1.6 dots a unit. Needs ImageMagick. The windows, the shutters and the light are the game's (client/fight/gates.ts).
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ART = join(dirname(fileURLToPath(import.meta.url)), "../art"), [STONE, OUT] = process.argv.slice(2), F = 1.6, W = 3072, H = 605, N = W * H, TILE = { from: -508, w: 1200 };
const im = (args) => execFileSync("convert", args, { maxBuffer: 1 << 28 }), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), soft = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** The lines, their top and height in units: two over the ledge, three in the course of the shutters, one on the step under it. So a sign is 40 px high on a page of 1440 x 800. */
const LINES = [[-3, 50], [48, 50], [136, 49], [186, 49], [236, 49], [295, 51]], FILLS = 0.95;
/** Clear of every number, of the light and of her own head, on a desk and on a phone. */
// One place in the list is still blank, in her outline, and it is hers: it stays through every later change of this wall (asked for so, 2026-12-24).
const HERS = { line: 5, x: 716 };
/** The step under the shutters stands so much lower than it was painted: three lines go in over it. */
const STEP = 21;
/** Ships of the Melk and of the Bitaxi, and now and then one like her; none of the Court's own. How often each comes. */
const SHIPS = { albatross: 4, ambush: 3, boarder: 5, catcher: 2, eider: 3, flayer: 4, fuse: 3, glasshouse: 4, harrow: 5, lapwing: 4, lyrebird: 5, lurker: 3, magpie: 2, "muster-hammer": 4, "muster-press": 4, "muster-ram": 4, "muster-whole": 4, "orchard-side": 2, oxpecker: 3, peregrine: 2, planter: 3, rookery: 3, runner: 5, scavenger: 5, "ship-1": 1, "ship-3": 2, shrike: 2, snatcher: 4, "bays-sperm": 4 };
const kin = (name) => (/^(muster|scavenger|boarder)/.test(name) ? "muster" : /^(ship|lurker|snatcher)/.test(name) ? "ship" : name);
const bag = Object.entries(SHIPS).flatMap(([name, n]) => Array(n).fill(name)), known = new Map(), sized = new Map();
const box = (name) => { if (!known.has(name)) { const [w, h, x, y] = String(im([`${ART}/${name}.webp`, "-alpha", "extract", "-threshold", "40%", "-trim", "-format", "%w %h %X %Y", "info:"])).split(" "); known.set(name, { w: +w, h: +h, at: `${w}x${h}${x}${y}` }); } return known.get(name); };
const small = (name, w, h) => { const key = `${name}:${w}x${h}`; if (!sized.has(key)) { const from = `${ART}/${name}.webp`, cut = ["-crop", box(name).at, "+repage"], to = ["-resize", `${w}x${h}!`, "-depth", "8", "gray:-"]; sized.set(key, { there: im([from, "-alpha", "extract", ...cut, ...to]), body: im([from, "-background", "gray50", "-alpha", "remove", "-colorspace", "Gray", ...cut, "-normalize", ...to]) }); } return sized.get(key); };

const cut = new Float32Array(N), body = new Float32Array(N).fill(0.5), hers = new Float32Array(N), placed = [];
for (const [n, [top, high]] of LINES.entries()) {
  const full = high * F, middle = (top + high / 2) * F, her = box("bays-sperm"), hh = Math.round(FILLS * full), hw = Math.round((hh * her.w) / her.h), own = HERS.line === n ? Math.round((HERS.x + 960) * F - hw / 2) : null; let x = -Math.round(rnd() * 120), done = false;
  while (x < W) {
    const near = placed.filter((q) => q.n === n).slice(-4), clear = Math.round((0.1 + 0.13 * rnd()) * full); let name = "", w = 0, h = 0;
    for (let i = 0; i < 80; i++) {
      name = bag[Math.floor(rnd() * bag.length)]; const s = box(name); h = FILLS * full; w = (h * s.w) / s.h; const most = 3.2 * full; if (w > most) { h *= most / w; w = most; } w = Math.round(w); h = Math.round(h);
      const over = placed.filter((q) => q.n === n - 1 && q.x < x + w + 60 && q.x + q.w > x - 60); if (!near.some((q) => q.name === name) && !over.some((q) => q.name === name) && (i > 50 || (kin(near.at(-1)?.name ?? "") !== kin(name) && !over.some((q) => kin(q.name) === kin(name))))) break;
    }
    if (own !== null && !done && x + w + clear > own) {
      const p = small("bays-sperm", hw, hh), tops = [], lows = [], at = Math.round(middle - hh / 2); for (let X = 0; X < hw; X++) { let a = -1, b = -1; for (let y = 0; y < hh; y++) if (p.there[y * hw + X] > 110) { if (a < 0) a = y; b = y; } tops.push(a); lows.push(b); }
      // Her back as it is with her doors shut: one line from her tail to her head.
      const r = Math.round(0.075 * hw), over = (l, X, f) => f(...l.slice(Math.max(0, X - r), X + r + 1)), low = tops.map((_, X) => over(tops, X, Math.min)), shut = tops.map((y, X) => (X < 0.17 * hw || X > 0.9 * hw ? y : Math.min(y, over(low, X, Math.max))));
      for (let X = 0; X < hw; X++) for (let y = shut[X]; y >= 0 && y <= lows[X]; y++) if (own + X < W) hers[(at + y) * W + own + X] = 1; x = own + hw + clear; done = true; continue;
    }
    const p = small(name, w, h), t = Math.round(middle - h / 2); for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const a = x + X, b = t + y; if (a < 0 || b < 0 || a >= W || b >= H) continue; const i = b * W + a, v = p.there[y * w + X] / 255; if (v > cut[i]) { cut[i] = v; body[i] = p.body[y * w + X] / 255; } }
    placed.push({ name, n, x, w }); x += w + clear;
  }
}
/** Worn smoother where a number or a ring stands (the places of client/fight/gates.ts). */
const worn = (x, y) => { let q = 1; const oval = (cx, cy, rx, ry, to) => { q = Math.min(q, to + (1 - to) * soft((Math.hypot((x - cx) / rx, (y - cy) / ry) - 0.72) / 0.5)); }; oval(-545, 172, 98, 42, 0.16); for (let i = 0; i < 5; i++) { const cx = -203 + 199 * i; oval(cx, 72, 60, 34, 0.16); q = Math.min(q, 0.5 + 0.5 * soft((Math.abs(Math.hypot(x - cx, y - 193) - 78) - 5) / 12)); } return q; };
const blur = (a, r) => { const t = new Float32Array(N), o = new Float32Array(N), n = 2 * r + 1; for (let y = 0; y < H; y++) { let s = 0; for (let x = -r; x < W; x++) { s += (x + r < W ? a[y * W + x + r] : 0) - (x - r - 1 >= 0 ? a[y * W + x - r - 1] : 0); if (x >= 0) t[y * W + x] = s / n; } } for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y < H; y++) { s += (y + r < H ? t[(y + r) * W + x] : 0) - (y - r - 1 >= 0 ? t[(y - r - 1) * W + x] : 0); if (y >= 0) o[y * W + x] = s / n; } } return o; };
/** The painted stone laid out over all of it, mirrored beyond its ends; `down`: with the step where it is now. */
const spread = (name, down) => { const w = 1920, a = im([`${STONE}/${name}.png`, "-depth", "8", "rgba:-"]), o = Buffer.alloc(N * 4); for (let y = 0; y < H; y++) { const u = y / F, v = !down || u <= 132 ? u : u <= 266 + STEP ? 132 + ((u - 132) * 134) / (134 + STEP) : u <= 271 + STEP ? u - STEP : u <= 348 ? 271 + ((u - 271 - STEP) * 77) / (77 - STEP) : u, Y = Math.min(H - 1, Math.round(v * F)); for (let x = 0; x < W; x++) { let X = x / F - 960 - TILE.from; if (X < 0) X = -X; if (X > TILE.w) X = 2 * TILE.w - X; a.copy(o, (y * W + x) * 4, (Y * w + Math.min(w - 1, Math.round(X * F))) * 4, (Y * w + Math.min(w - 1, Math.round(X * F))) * 4 + 4); } } return o; };
const at = (a, x, y) => a[clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)], stone = spread("absolute-wall", true), whole = Buffer.from(stone);
const deep = cut.map((v, i) => -v * (1 - 0.42 * (body[i] - 0.5))), fine = blur(deep, 1), wide = blur(cut, 3), rim = blur(hers, 1), plain = [0, 1, 2].map((c) => blur(Float32Array.from({ length: N }, (_, i) => stone[i * 4 + c]), 5));
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, q = worn(x / F - 960, y / F), slope = at(fine, x + 2, y + 2) - at(fine, x - 2, y - 2), under = cut[i] * (1 - at(wide, x - 5, y - 5)), own = hers[i] > 0, edge = at(rim, x + 1, y + 1) - at(rim, x - 1, y - 1), line = Math.max(0, 1 - Math.abs(rim[i] - 0.5) * 2);
  const v = 1 + q * (-0.34 * cut[i] + 0.46 * slope - 0.38 * under) + (own ? 0.2 : 0) - 0.62 * line + 0.3 * Math.max(0, -edge);
  for (let c = 0; c < 3; c++) whole[i * 4 + c] = clamp((own ? plain[c][i] : stone[i * 4 + c]) * v, 0, 255);
}
const save = (name, a) => execFileSync("convert", ["-size", `${W}x${H}`, "-depth", "8", "rgba:-", `${OUT}/${name}.png`], { input: a });
save("absolute-wall", whole);
// Broken: the cracks run through the lines, and along them the stone has broken away with what was cut into it.
const flat = spread("absolute-wall", false), torn = spread("absolute-wall-broken", false), raw = new Float32Array(N); for (let i = 0; i < N; i++) raw[i] = torn[i * 4 + 3] < 250 || Math.max(...[0, 1, 2].map((c) => Math.abs(torn[i * 4 + c] - flat[i * 4 + c]))) > 14 ? 1 : 0;
const shut = blur(raw, 3).map((v) => (v > 0.28 ? 1 : 0)), near = blur(shut, 1), broken = Buffer.from(whole); for (let i = 0; i < N; i++) { for (let c = 0; c < 3; c++) broken[i * 4 + c] = whole[i * 4 + c] + (torn[i * 4 + c] - whole[i * 4 + c]) * near[i]; broken[i * 4 + 3] = torn[i * 4 + 3]; }
save("absolute-wall-broken", broken);
const seen = placed.filter((q) => q.n > 0 && q.x + q.w > (960 - 864) * F && q.x < (960 + 864) * F); console.log(seen.length, "signs whole on a page,", seen.filter((q) => q.name === "bays-sperm").length, "of them whales,", new Set(seen.map((q) => q.name)).size, "kinds");
