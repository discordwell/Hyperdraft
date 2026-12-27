"use strict";
var J = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/table/games/cats/paint/jobs.ts
  var jobs_exports = {};
  __export(jobs_exports, {
    paint: () => paint
  });

  // src/table/games/cats/paint/coats.ts
  var CREAM = "#f7efe0";
  var INK = "#2a2236";
  var COATS = {
    // Sleek
    bartholomew: { coat: "#efe0c8", points: "#4a3633", eye: "#4aa3e6", w: 0.96, h: 1.05 },
    brigadier: { coat: "#6d7684", stripe: "#434a59", face: "muzzle", light: "#e9e5dc", bib: "#e9e5dc", eye: "#e8b84a", w: 0.98, h: 1.06, whisk: 1.9, lid: 0.25, wear: "beret" },
    landlord: { coat: "#3a3431", bib: "#efe2c8", face: "muzzle", light: "#efe2c8", eye: "#d8a53a", w: 1.12, lid: 0.4, nose: "#b7776c", wear: "tophat" },
    whiskers: { coat: "#2a2935", bib: CREAM, socks: CREAM, face: "blaze", eye: "#d6dc52", w: 0.95, whisk: 1.7, nose: "#e58f92", wear: "bowtie" },
    primadonna: { coat: "#f1e4e2", points: "#a5647a", eye: "#7a5fc0", w: 0.93, h: 1.05, lid: 0.3, nose: "#c9566f", wear: "boa" },
    duchess: { coat: "#7688a8", eye: "#a5dc5e", w: 0.92, h: 1.03, wear: "gem", nose: "#56607c", lid: 0.25 },
    mittens: { coat: "#5f7f86", socks: CREAM, bib: CREAM, face: "muzzle", light: CREAM, eye: "#f0cf5a", w: 0.93, wear: "scarf" },
    crumpet: { coat: "#e6bd80", spots: "#a66c36", face: "muzzle", light: "#fbecd2", belly: "#fbecd2", eye: "#6faa62" },
    tufts: { coat: "#c3a27c", spots: "#6e4f3a", face: "muzzle", light: "#f3e4c8", bib: "#f3e4c8", eye: "#e2b13a", fur: 0.3, tips: 9, lid: 0.15 },
    tabitha: { coat: "#b2906c", stripe: "#5c4436", belly: "#ead3b2", face: "muzzle", light: "#ead3b2", eye: "#8fbf52" },
    // Fluffy
    pomf: { coat: "#f4efe9", eye: "#4c9bd6", fur: 1.25, w: 1.12, hs: 1.06, nose: "#e79a9a", wear: "crown" },
    snuggles: { coat: "#a3a5ad", stripe: "#4d4e5e", face: "muzzle", light: "#ecebe8", bib: "#ecebe8", eye: "#e2ab3a", fur: 0.8, w: 1.1, chevrons: "#f3cf5a" },
    biscuit: { coat: "#ebb866", shade: "#c98438", face: "muzzle", light: "#fdf0d6", bib: "#fdf0d6", eye: "#6d8c3c", fur: 1, w: 1.08, round: true },
    ottoman: { coat: "#a8566a", shade: "#6d2f4d", face: "muzzle", light: "#f1d8c8", eye: "#e8c05a", fur: 0.7, w: 1.34, h: 0.94, lid: 0.45, round: true, wear: "fez" },
    pillow: { coat: "#f1dcbd", shade: "#d9a877", eye: "#5fa6c9", fur: 1.15, w: 1.1, hs: 1.05, lid: 0.5, round: true, wear: "bow" },
    loafington: { coat: "#e3b173", toast: "#94521f", face: "muzzle", light: "#fbeacb", eye: "#5b7f9c", fur: 0.45, w: 1.16, h: 0.98, lid: 0.35, round: true, wear: "monocle" },
    cinnamon: { coat: "#dfa265", swirl: "#93501f", face: "muzzle", light: "#fbeed8", eye: "#7a9a45", fur: 0.75, round: true },
    doctor: { coat: "#eef0f2", shade: "#a9b9c9", eye: "#4f9a8a", fur: 0.9, w: 1.05, lid: 0.55, nose: "#d58f95", wear: "mirror" },
    marshmallow: { coat: "#f8e9dc", toast: "#b9784a", eye: "#8a6a3c", fur: 1.05, w: 1.12, hs: 1.04, nose: "#d98d86", round: true },
    toby: { coat: "#7f8598", bib: CREAM, belly: CREAM, socks: CREAM, face: "blaze", eye: "#e8b23c", fur: 0.5, w: 1.34, h: 1.06, hs: 1, round: true },
    // Scrappy
    carnage: { coat: "#4b3440", stripe: "#231a26", eye: "#ff6b45", fur: 1.1, w: 1.15, torn: 2, scar: true, slit: true, angry: true, tooth: 2, tips: 5 },
    stranger: { coat: "#75796f", stripe: "#474a4a", eye: "#dcc64a", fur: 0.8, torn: 1, yowl: true },
    eclipse: { coat: "#1f1a2b", eye: "#ffc53d", slit: true, w: 1.02, torn: 1, nose: "#4a3a56", wear: "corona" },
    kevin: { coat: "#e98a3c", blots: [[CREAM, 4, 13]], face: "blaze", light: CREAM, socks: CREAM, eye: "#6fbf73", fur: 0.35, w: 1.08, torn: 1, yowl: true, startled: true },
    earl: { coat: "#8a6750", stripe: "#543a31", eye: "#b8c560", fur: 1, torn: 1, wear: "ruff", lid: 0.4 },
    eduardo: { coat: "#e9e2d2", blots: [["#8b8a8c", 3, 15]], eyepatch: "#8b8a8c", eye: "#b9bf4a", fur: 0.45, torn: 1, tooth: 1 },
    mayhem: { coat: "#3b2c30", blots: [["#cf7a36", 7, 9], ["#e8b36c", 4, 6]], eyepatch: "#cf7a36", eye: "#f1c23a", fur: 0.6, torn: 1, wear: "crown" },
    hairball: { coat: "#8c8a5c", shade: "#54573a", swirl: "#5f5f3c", eye: "#d98f4a", fur: 1.9, w: 1.12, torn: 1, lid: 0.3 },
    phantom: { coat: "#a9adc4", shade: "#6f7597", eye: "#f4f7ff", fur: 0.75, w: 0.92, torn: 2, slit: true, scar: true },
    garyjunior: { coat: "#a5937a", stripe: "#5e5145", face: "muzzle", light: "#e4d6bd", eye: "#a9cf5c", fur: 0.35, torn: 1, wink: true, size: 0.84, scar: true },
    // Sneaky
    unobserved: { coat: "#1b2140", spots: "#c9d8ff", eye: "#bfe3ff", slit: true, w: 0.95, nose: "#3d4675" },
    inkblot: { coat: "#f3efe8", blots: [["#25232f", 6, 12]], eyepatch: "#25232f", darktail: "#25232f", eye: "#e6c33a", slit: true },
    twin: { coat: "#2b2a3b", split: "#e6dfe9", eye: "#b98cf0", slit: true, w: 0.97, darktail: "#e6dfe9" },
    knives: { coat: "#8b91a0", stripe: "#24232e", slash: true, eye: "#f07b3c", slit: true, w: 0.92 },
    dinners: { coat: "#33323f", belly: CREAM, bib: CREAM, socks: CREAM, face: "muzzle", light: CREAM, eye: "#8fd06a", w: 1.2, round: true, slit: true, wear: "napkin" },
    pancake: { coat: "#34375c", eye: "#f2d95a", slit: true, w: 1.22, h: 0.9 },
    delilah: { coat: "#6a3030", blots: [["#c9682f", 6, 10], ["#2c1a22", 4, 9]], eye: "#5fe08a", slit: true, w: 0.93, lid: 0.35, nose: "#b0505c", wear: "heart" },
    burglar: { coat: "#b7b3bd", stripe: "#6d6878", mask: "#201d2b", eye: "#fff2b0", slit: true, w: 0.93, toes: CREAM, wear: "beanie" },
    whispertoes: { coat: "#282a3d", toes: CREAM, eye: "#9ff0b4", slit: true, w: 0.92, nose: "#4b4560" },
    shadowloaf: { coat: "#3a2350", shade: "#1c1030", eye: "#ff9ae0", slit: true, w: 1.14, h: 0.96, lid: 0.35, nose: "#6b4580" },
    // Heads of the house
    karen: { coat: "#f5eee2", blots: [["#d9813a", 4, 16], ["#2f2a35", 3, 14]], eyepatch: "#d9813a", eyepatch2: "#2f2a35", darktail: "#2f2a35", eye: "#92c05a", fur: 0.4, lid: 0.45, wear: "pearls" },
    reginald: { coat: "#c8bfce", shade: "#8d82a2", face: "muzzle", light: "#fbf5ec", eye: "#e09a3a", fur: 1.2, w: 1.16, hs: 1.08, lid: 0.3, round: true, wear: "monocle" },
    mayhem3: { coat: "#f3a657", stripe: "#cf6f2b", face: "muzzle", light: "#fff3dc", bib: "#fff3dc", socks: "#fff3dc", eye: "#4fb0a0", fur: 0.9, w: 0.98, hs: 1.12, size: 0.92, round: true, wear: "crown" },
    gary: { coat: "#97866f", stripe: "#4d4238", face: "muzzle", light: "#e2d3b8", bib: "#e2d3b8", eye: "#a9cf5c", fur: 0.4, w: 1.1, torn: 2, scar: true, wear: "patch" },
    greg: { coat: "#de8b42", stripe: "#b7612a", face: "muzzle", light: "#f8dcb4", bib: "#f8dcb4", eye: "#c9cf66", lid: 0.55, w: 1.08, fur: 0.2 },
    zoomies: { coat: "#7b8fae", stripe: "#46587a", face: "blaze", light: CREAM, socks: CREAM, eye: "#ffe14d", fur: 1.3, w: 0.95, startled: true, tips: 7 }
  };
  var coatOf = (key) => COATS[key] ?? COATS.tabitha;

  // src/table/games/cats/paint/tools.ts
  var TAU = Math.PI * 2;
  var lerp = (a, b, t) => a + (b - a) * t;
  var clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  function rng(seed) {
    let a = typeof seed === "string" ? [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) : seed | 0;
    return () => {
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var hex = (c) => {
    const n = parseInt(c.slice(1), 16);
    return [n >> 16, n >> 8 & 255, n & 255];
  };
  var mix = (a, b, t) => {
    const A = hex(a), B = hex(b);
    return "#" + A.map(
      (v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, "0")
    ).join("");
  };
  var rgba = (c, a) => `rgba(${hex(c).join(",")},${a})`;
  var lum = (c) => {
    const [r, g, b] = hex(c);
    return (r * 0.3 + g * 0.59 + b * 0.11) / 255;
  };
  function canvas(w, h) {
    const wide = Math.max(1, Math.ceil(w));
    const high = Math.max(1, Math.ceil(h));
    if (typeof document === "undefined") return new OffscreenCanvas(wide, high);
    const c = document.createElement("canvas");
    c.width = wide;
    c.height = high;
    return c;
  }
  var brushOf = (c) => c.getContext("2d");
  function curve(p, closed = true, n = 7) {
    const out = [], N = p.length, at = (i) => closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)];
    for (let i = 0; i < (closed ? N : N - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push(
          [0, 1].map(
            (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)
          )
        );
      }
    }
    if (!closed) out.push(p[N - 1]);
    return out;
  }
  var mirror = (half) => [
    ...half,
    ...half.slice().reverse().filter(([x]) => Math.abs(x) > 0.01).map(([x, y]) => [-x, y])
  ];
  function pathOf(poly, close = true) {
    const p = new Path2D();
    poly.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y));
    if (close) p.closePath();
    return p;
  }
  function resample(poly, step, closed = true) {
    const out = [];
    let rest = 0;
    const N = poly.length;
    for (let i = 0; i < (closed ? N : N - 1); i++) {
      const a = poly[i], b = poly[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let s = rest;
      for (; s < l; s += step) out.push([lerp(a[0], b[0], s / l), lerp(a[1], b[1], s / l)]);
      rest = s - l;
    }
    return out;
  }
  var area = (p) => p.reduce((s, a, i) => {
    const b = p[(i + 1) % p.length];
    return s + a[0] * b[1] - b[0] * a[1];
  }, 0) / 2;
  function furry(poly, amp, per, R, lean = 0.8, where = null) {
    if (amp < 0.05) return poly;
    const p = resample(poly, 0.7), sg = Math.sign(area(p)) || 1, N = p.length, out = [];
    let left = 0, len = 1, big = 1;
    for (let i = 0; i < N; i++) {
      if (left <= 0) {
        len = per * (0.55 + R() * 0.9);
        left = len;
        big = 0.35 + R() * 0.85;
      }
      const a = p[(i + N - 2) % N], b = p[(i + 2) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l;
      const f = 1 - left / len, up = f < 0.72 ? (f / 0.72) ** 1.5 : (1 - f) / 0.28, k = amp * big * up * (where ? where(p[i][0], p[i][1]) : 1);
      out.push([p[i][0] + (ty * sg + tx * lean) * k, p[i][1] + (-tx * sg + ty * lean) * k]);
      left -= 0.7;
    }
    return out;
  }
  function limb(pts, w, n = 8) {
    const c = curve(pts, false, n), N = c.length, L = [], R = [], W = (t) => typeof w === "function" ? w(t) : lerp(w[0], w[1], t);
    let ang = 0;
    for (let i = 0; i < N; i++) {
      const a = c[Math.max(0, i - 1)], b = c[Math.min(N - 1, i + 1)];
      ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const r2 = W(i / (N - 1)) / 2;
      L.push([c[i][0] + Math.sin(ang) * r2, c[i][1] - Math.cos(ang) * r2]);
      R.push([c[i][0] - Math.sin(ang) * r2, c[i][1] + Math.cos(ang) * r2]);
    }
    const e = c[N - 1], r = W(1) / 2, cap = [];
    for (let k = 1; k < 8; k++) {
      const t = ang - Math.PI / 2 + Math.PI * k / 8;
      cap.push([e[0] + Math.cos(t) * r, e[1] + Math.sin(t) * r]);
    }
    const s = c[0], q = Math.atan2(c[1][1] - s[1], c[1][0] - s[0]), r0 = W(0) / 2, cap0 = [];
    for (let k = 1; k < 8; k++) {
      const t = q + Math.PI / 2 + Math.PI * k / 8;
      cap0.push([s[0] + Math.cos(t) * r0, s[1] + Math.sin(t) * r0]);
    }
    return Object.assign([...L, ...cap, ...R.reverse(), ...cap0], { mid: c });
  }
  var ell = (x, y, a, b, rot = 0, n = 28) => Array.from({ length: n }, (_, i) => {
    const t = i / n * TAU, X = Math.cos(t) * a, Y = Math.sin(t) * b;
    return [x + X * Math.cos(rot) - Y * Math.sin(rot), y + X * Math.sin(rot) + Y * Math.cos(rot)];
  });
  var bristle = null;
  function bristles() {
    if (bristle) return bristle;
    const c = canvas(512, 512), g = brushOf(c), R = rng(7), d = g.createImageData(512, 512);
    const row = [];
    let v = 0;
    for (let y = 0; y < 512; y++) {
      v = v * 0.72 + (R() - 0.5) * 0.9;
      row[y] = v;
    }
    const slow = Array.from({ length: 17 * 17 }, () => R() - 0.5), S = (x, y) => {
      const X = x / 32, Y = y / 32, i = X | 0, j = Y | 0, f = X - i, h = Y - j, q = (a, b) => slow[b % 16 * 17 + a % 16];
      return lerp(lerp(q(i, j), q(i + 1, j), f), lerp(q(i, j + 1), q(i + 1, j + 1), f), h);
    };
    for (let y = 0; y < 512; y++)
      for (let x = 0; x < 512; x++) {
        const k = clamp(0.5 + row[y] * 0.32 + S(x, y) * 0.75 + (R() - 0.5) * 0.12), i = (y * 512 + x) * 4;
        d.data[i] = d.data[i + 1] = d.data[i + 2] = k * 255;
        d.data[i + 3] = 255;
      }
    g.putImageData(d, 0, 0);
    return bristle = c;
  }
  function brushed(g, path, amount = 0.35, ang = 0, scale = 1, mode = "soft-light") {
    const p = g.createPattern(bristles(), "repeat");
    p.setTransform(new DOMMatrix().rotate(ang * 57.3).scale(scale * 1.6, scale));
    g.save();
    g.globalCompositeOperation = mode;
    g.globalAlpha = amount;
    g.fillStyle = p;
    if (path) g.fill(path);
    else g.fillRect(-4e3, -4e3, 9e3, 9e3);
    g.restore();
  }
  function gouache(g, path, col, o = {}) {
    const { ang = 0, tex = 0.4, near = [], n = 0, box = null, R = Math.random, w = 26, len = 140, a = 0.22, scale = 1 } = o;
    g.fillStyle = col;
    g.fill(path);
    if (n && box) {
      g.save();
      g.clip(path);
      g.lineCap = "round";
      for (let i = 0; i < n; i++) {
        const x = box[0] + R() * box[2], y = box[1] + R() * box[3], l = len * (0.4 + R()), t = ang + (R() - 0.5) * 0.25;
        g.strokeStyle = rgba(near[R() * near.length | 0], a * (0.4 + R() * 0.8));
        g.lineWidth = w * (0.4 + R());
        g.beginPath();
        g.moveTo(x - Math.cos(t) * l / 2, y - Math.sin(t) * l / 2);
        g.quadraticCurveTo(x + (R() - 0.5) * 14, y + (R() - 0.5) * 14, x + Math.cos(t) * l / 2, y + Math.sin(t) * l / 2);
        g.stroke();
      }
      g.restore();
    }
    brushed(g, path, tex, ang, scale);
  }

  // src/table/games/cats/paint/fur.ts
  var spare = null;
  function leaf(box, px) {
    const c = canvas(box[2] * px, box[3] * px), g = brushOf(c);
    g.setTransform(px, 0, 0, px, -box[0] * px, -box[1] * px);
    return { c, g, box, px };
  }
  function scratch(i, L, at) {
    spare ??= [0, 1].map(() => canvas(8, 8)).map((c) => ({ c, g: brushOf(c) }));
    const s = spare[i], w = L.c.width, h = L.c.height;
    if (s.c.width < w + 8 || s.c.height < h + 8) {
      s.c.width = Math.max(w + 8, s.c.width);
      s.c.height = Math.max(h + 8, s.c.height);
    }
    const g = s.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.clearRect(...at);
    g.setTransform(L.px, 0, 0, L.px, -L.box[0] * L.px, -L.box[1] * L.px);
    return s;
  }
  function part(L, poly, base, paint2, o = {}) {
    const { R = Math.random, hair = 1, flow = () => 1.4, shade = 1, rim = 1, len = 4 } = o, P = pathOf(poly), dark = lum(base) < 0.3;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of poly) {
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    const left = Math.max(0, Math.floor((x0 - 6 - L.box[0]) * L.px)), top = Math.max(0, Math.floor((y0 - 6 - L.box[1]) * L.px)), w = Math.min(L.c.width, Math.ceil((x1 + 6 - L.box[0]) * L.px)) - left, h = Math.min(L.c.height, Math.ceil((y1 + 6 - L.box[1]) * L.px)) - top;
    if (w <= 0 || h <= 0) return;
    const at = [left, top, w, h], A = scratch(0, L, at), a = A.g;
    a.fillStyle = base;
    a.fill(P);
    a.globalCompositeOperation = "source-atop";
    paint2?.(a);
    const N = (x1 - x0) * (y1 - y0) / 7 * hair;
    a.lineCap = "round";
    const hairs = [0, 1].map(() => [0, 1, 2].map(() => new Path2D()));
    for (let i = 0; i < N; i++) {
      const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), t = flow(x, y) + (R() - 0.5) * 0.5, l = len * (0.6 + R()), path = hairs[R() < (dark ? 0.72 : 0.45) ? 0 : 1][Math.floor(R() * 3)];
      path.moveTo(x, y);
      path.quadraticCurveTo(x + Math.cos(t) * l * 0.5 + (R() - 0.5), y + Math.sin(t) * l * 0.5, x + Math.cos(t + 0.15) * l, y + Math.sin(t + 0.15) * l);
    }
    hairs.forEach((widths, i) => {
      a.strokeStyle = i ? `rgba(50,30,60,${dark ? 0.2 : 0.085})` : `rgba(255,250,240,${dark ? 0.11 : 0.2})`;
      widths.forEach((path, j) => {
        a.lineWidth = 0.55 + j * 0.2;
        a.stroke(path);
      });
    });
    const band = (dx, dy, col, al, mode) => {
      const B = scratch(1, L, at), b = B.g;
      b.fillStyle = col;
      b.fill(P);
      b.globalCompositeOperation = "destination-out";
      b.translate(dx, dy);
      b.fill(P);
      a.save();
      a.setTransform(1, 0, 0, 1, 0, 0);
      a.globalCompositeOperation = mode;
      a.globalAlpha = al;
      a.drawImage(B.c, ...at, ...at);
      a.restore();
    };
    const S = o.deep || 1;
    if (shade) {
      band(-8 * S, -6 * S, "#7a6fb0", 0.3 * shade, "multiply");
      band(-4.5 * S, -3.4 * S, "#6a5a9c", 0.34 * shade, "multiply");
    }
    if (rim) {
      band(1.5, 1.7, dark ? "#9aa6d8" : "#fff6dc", (dark ? 0.5 : 0.75) * rim, "source-atop");
      if (dark) band(3.6, 4, "#7d86c0", 0.16 * rim, "source-atop");
    }
    L.g.drawImage(A.c, ...at, L.box[0] + left / L.px, L.box[1] + top / L.px, w / L.px, h / L.px);
  }
  var edge = (s) => s.fur ? [4.2 * s.fur, 5.2] : [0, 5];
  function stripe(g, pts, w, col, R, a = 0.88) {
    g.fillStyle = rgba(col, a);
    g.fill(
      pathOf(
        furry(limb(pts, (t) => w * (1 - t * 0.85) * (0.75 + 0.5 * Math.sin(t * 3.1)), 6), 0.7, 2, R, 0.3)
      )
    );
  }
  function blob(g, x, y, r, col, R) {
    const n = 9, p = Array.from({ length: n }, (_, i) => {
      const t = i / n * TAU, q = r * (0.72 + R() * 0.55);
      return [x + Math.cos(t) * q * 1.15, y + Math.sin(t) * q];
    });
    g.fillStyle = col;
    g.fill(pathOf(furry(curve(p), 1.2, 2.2, R, 0.4)));
  }

  // src/table/games/cats/paint/poses.ts
  var POSE = {
    sit: {
      box: [-70, -84, 140, 98],
      head: [0, -73, 0, 1],
      shadow: [2, -1, 40, 7],
      tail: {
        base: [27, -7],
        pts: [[24, -6], [42, -1], [54, -12], [53, -30], [60, -44]],
        w: [10, 8]
      },
      tag: [0, -47],
      body(B) {
        B.body(
          [
            [-13, -72],
            [-19, -54],
            [-22, -38],
            [-31, -23],
            [-35, -9],
            [-29, 0],
            [-10, 2],
            [12, 2],
            [30, 0],
            [36, -9],
            [32, -24],
            [23, -40],
            [18, -56],
            [12, -72]
          ],
          {
            bib: [[-9, -66], [-14, -50], [-11, -30], [-5, -16], [0, -12], [6, -17], [11, -31], [13, -50], [9, -66]],
            stripes: [[-1, -58], [1, -58], [-1, -45], [1, -45], [-1, -33], [1, -33], [-1, -21], [1, -21], [-1, -11], [1, -11]].map(([s, y], i) => [[s * (26 + (y > -34 ? 12 : 0)), y - 3], [s * 20, y + 2], [s * 11, y + 1 + i % 3]]),
            swirl: [22, -18, 13],
            badge: [17, -34, 8]
          }
        );
        B.line([[-32, -20], [-25, -26], [-18, -17], [-19, -4]], 1.1);
        B.line([[33, -20], [26, -27], [18, -18], [19, -4]], 1.1);
        B.paw(-24, -1.5, 8, 4.4);
        B.paw(25, -1.5, 8, 4.4);
        B.leg([[7, -40], [8, -18], [7.5, -3]], [12, 9.5], 1);
        B.leg([[-7, -41], [-8, -18], [-8.5, -2]], [12.5, 10], 1);
      }
    },
    loaf: {
      box: [-72, -66, 150, 80],
      head: [-23, -47, -0.03, 1],
      tag: [-23, -17],
      shadow: [2, -1, 52, 8],
      tail: {
        base: [42, -8],
        pts: [[44, -14], [52, -3], [34, 3], [12, 2.5], [-6, 1]],
        w: [11, 8],
        front: 1
      },
      body(B) {
        B.body(
          [
            [-38, -30],
            [-32, -45],
            [-14, -51],
            [8, -50],
            [30, -45],
            [44, -33],
            [49, -16],
            [44, -3],
            [30, 1],
            [-28, 1],
            [-42, -3],
            [-46, -16],
            [-42, -25]
          ],
          {
            bib: [[-36, -32], [-42, -16], [-36, -2], [-20, 0], [-10, -8], [-12, -28]],
            belly: null,
            stripes: [[-2, -50], [9, -50], [20, -48], [31, -44], [40, -36]].map(([x, y], i) => [[x, y - 2], [x + 4, y + 14], [x + 1, y + 27 + i % 2 * 5]]),
            swirl: [19, -24, 17],
            badge: [-3, -28, 10]
          }
        );
        B.line([[14, -33], [30, -36], [40, -24], [38, -8]], 1.1);
        B.line([[-8, -28], [-3, -14], [-10, -3]], 1);
        B.paw(-31, -2.5, 9, 5);
        B.paw(-15, -2, 9, 5);
      }
    },
    curl: {
      box: [-70, -64, 144, 82],
      head: [-26, -15, -0.2, 0.96],
      shadow: [0, -2, 52, 9],
      sleep: 1,
      tail: {
        base: [36, -10],
        pts: [[42, -18], [42, -4], [24, 4], [0, 4], [-20, 3], [-34, -1]],
        w: [13, 9],
        front: 1,
        still: 1
      },
      body(B) {
        B.body(
          [[-44, -18], [-40, -36], [-22, -49], [4, -52], [30, -46], [46, -30], [47, -13], [34, 0], [4, 3], [-26, 2], [-42, -4]],
          {
            bib: null,
            stripes: [[-24, -46], [-9, -50], [6, -51], [21, -48], [34, -41], [43, -29]].map(([x, y]) => [[x * 1.04, y - 2], [x * 0.8 + 1, y * 0.72 - 4], [x * 0.55 + 3, y * 0.55 - 6]]),
            swirl: [14, -24, 20],
            badge: [0, -34, 9]
          }
        );
        B.line([[-6, -30], [6, -40], [26, -36], [35, -20], [26, -7], [8, -8]], 1.2);
        B.paw(-8, -5, 9, 5);
      }
    },
    sprawl: {
      box: [-92, -60, 184, 88],
      head: [-44, -25, -0.22, 1],
      shadow: [2, 2, 62, 9],
      half: 1,
      tail: {
        base: [46, -14],
        pts: [[44, -14], [60, -12], [74, -18], [80, -30]],
        w: [10, 8]
      },
      body(B) {
        B.leg([[30, -14], [46, -5], [68, 1]], [15, 9]);
        B.leg([[-26, -12], [-46, 1], [-64, 4]], [12, 9.5]);
        B.body(
          [[-42, -14], [-40, -30], [-22, -36], [4, -32], [28, -37], [44, -29], [50, -13], [38, 0], [8, 2], [-22, 2], [-36, -3]],
          {
            belly: [[-34, -10], [-14, -14], [12, -12], [34, -12], [38, 2], [0, 5], [-34, 3]],
            stripes: [[-24, -36], [-11, -35], [2, -33], [15, -35], [28, -37], [39, -33]].map(([x, y]) => [[x, y - 2], [x + 4, y + 10], [x + 1, y + 21]]),
            swirl: [26, -20, 14],
            badge: [-13, -22, 9]
          }
        );
        B.line([[20, -24], [32, -28], [42, -18], [38, -5]], 1.1);
        B.leg([[26, -8], [38, 5], [55, 11]], [14, 9]);
        B.leg([[-24, -8], [-36, 7], [-46, 14]], [12, 9.5], 1);
      }
    },
    belly: {
      box: [-86, -72, 176, 90],
      head: [-43, -13, -2.45, 1],
      shadow: [0, 1, 58, 8],
      half: 1,
      tail: {
        base: [44, -7],
        pts: [[42, -6], [58, 0], [72, -3], [82, -12]],
        w: [10, 8]
      },
      body(B) {
        B.leg([[8, -26], [12, -44], [4, -55]], [13, 9], 0, 1);
        B.leg([[34, -20], [47, -36], [44, -52]], [16, 9.5], 0, 1);
        B.body(
          [[-36, -4], [-40, -18], [-26, -31], [0, -36], [26, -33], [44, -19], [46, -6], [30, 1], [-20, 1]],
          {
            belly: [[-34, -22], [-18, -36], [6, -40], [30, -36], [40, -22], [24, -17], [0, -20], [-20, -16]],
            bib: null,
            stripes: [[-20, 1], [-6, 2], [8, 2], [22, 2], [35, -1]].map(([x, y]) => [[x, y + 2], [x - 2, y - 9], [x + 2, y - 18]]),
            swirl: [20, -12, 11],
            badge: [-15, -10, 7]
          }
        );
        B.leg([[-20, -27], [-19, -44], [-29, -52]], [12, 9], 0, 1);
        B.leg([[22, -26], [28, -42], [20, -53]], [15, 9.5], 0, 1);
      }
    },
    stretch: {
      box: [-84, -104, 160, 118],
      head: [-37, -30, 0.12, 1],
      shadow: [-6, 0, 58, 7],
      happy: 1,
      tail: {
        base: [38, -52],
        pts: [[36, -50], [48, -62], [46, -80], [54, -94]],
        w: [10, 7.5]
      },
      body(B) {
        B.leg([[38, -38], [45, -20], [41, -2]], [18, 9.5]);
        B.leg([[-20, -18], [-46, -6], [-66, -2]], [13, 9.5]);
        B.body(
          [[-34, -12], [-33, -27], [-14, -33], [10, -42], [28, -56], [44, -52], [49, -38], [42, -25], [24, -22], [2, -12], [-18, -4], [-30, -5]],
          {
            belly: [[-24, -9], [0, -17], [24, -26], [28, -16], [-10, 0]],
            stripes: [[-12, -34], [0, -38], [12, -44], [23, -52], [36, -56]].map(([x, y]) => [[x, y - 2], [x + 5, y + 11], [x + 4, y + 22]]),
            swirl: [32, -38, 11],
            badge: [-15, -20, 8]
          }
        );
        B.leg([[31, -38], [33, -20], [28, -2]], [18, 10], 1);
        B.leg([[-24, -14], [-46, -1], [-62, 5]], [13, 10], 1);
      }
    },
    eat: {
      box: [-66, -62, 150, 78],
      head: [-34, -21, -0.34, 0.98],
      shadow: [4, -1, 46, 7],
      down: 1,
      tail: {
        base: [38, -8],
        pts: [[36, -7], [54, -2], [68, -6], [76, -18]],
        w: [10, 7.5]
      },
      body(B) {
        B.leg([[-20, -24], [-24, -12], [-27, -2]], [13, 9.5]);
        B.body(
          [[-32, -18], [-27, -36], [-10, -47], [14, -50], [34, -40], [45, -20], [42, -4], [30, 1], [-4, 1], [-22, -3]],
          {
            bib: null,
            belly: null,
            stripes: [[-8, -48], [4, -51], [16, -50], [28, -45], [38, -34]].map(([x, y]) => [[x, y - 2], [x + 3, y + 14], [x, y + 26]]),
            swirl: [22, -22, 16],
            badge: [-7, -28, 9]
          }
        );
        B.line([[6, -28], [20, -36], [33, -26], [32, -6]], 1.1);
        B.paw(20, -1.5, 11, 5);
        B.leg([[-14, -20], [-16, -10], [-19, -2]], [13, 10], 1);
      }
    },
    eatfront: {
      box: [-62, -60, 124, 74],
      head: [0, -22, 0, 1],
      shadow: [0, -1, 40, 7],
      down: 1,
      tail: {
        base: [22, -40],
        pts: [[16, -40], [30, -52], [46, -50], [54, -58]],
        w: [10, 7.5]
      },
      body(B) {
        B.body(
          [[-30, -4], [-35, -20], [-26, -40], [-8, -50], [8, -50], [26, -40], [35, -20], [30, -4], [0, 0]],
          {
            stripes: [[-1, -40], [1, -40], [-1, -28], [1, -28], [-1, -16], [1, -16]].map(([s, y]) => [[s * 34, y - 3], [s * 25, y], [s * 15, y - 4]]).concat([
              [[0, -52], [0, -44], [0, -38]]
            ]),
            swirl: [18, -30, 11],
            badge: [-20, -26, 7]
          }
        );
        B.paw(-19, -2, 8, 5);
        B.paw(19, -2, 8, 5);
      }
    },
    // held up: the longest a cat gets. Origin at the scruff, it hangs down from there
    dangle: {
      box: [-56, -34, 112, 190],
      head: [0, 15, 0, 1],
      hang: 1,
      tail: {
        base: [4, 112],
        pts: [[4, 108], [16, 126], [30, 124], [34, 108]],
        w: [10, 8]
      },
      tag: [0, 45],
      body(B) {
        B.leg([[-10, 104], [-15, 126], [-12, 145]], [17, 9]);
        B.leg([[11, 104], [16, 126], [14, 143]], [17, 9]);
        B.body(
          [
            [-12, 10],
            [-19, 26],
            [-18, 48],
            [-20, 74],
            [-22, 98],
            [-14, 114],
            [0, 117],
            [14, 114],
            [22, 98],
            [20, 74],
            [18, 48],
            [19, 26],
            [12, 10]
          ],
          {
            bib: [[-9, 20], [-13, 40], [-10, 70], [-13, 98], [0, 112], [13, 98], [10, 70], [13, 40], [9, 20]],
            belly: [[-8, 40], [-10, 70], [-13, 98], [0, 112], [13, 98], [10, 70], [8, 40]],
            stripes: [34, 46, 58, 70, 82, 94].flatMap(
              (y) => [-1, 1].map((s) => [[s * 24, y - 3], [s * 18, y + 1], [s * 10, y]])
            ),
            swirl: [10, 90, 11],
            badge: [-12, 40, 7]
          }
        );
        B.leg([[-13, 32], [-22, 50], [-18, 64]], [12, 9.5], 1);
        B.leg([[13, 32], [22, 49], [19, 62]], [12, 9.5], 1);
      }
    },
    leap: {
      box: [-108, -66, 206, 90],
      head: [47, -33, 0.06, 1],
      air: 1,
      wide: 1,
      tail: {
        base: [-44, -24],
        pts: [[-40, -22], [-60, -34], [-78, -36], [-98, -26]],
        w: [11, 8]
      },
      body(B) {
        B.leg([[-32, -16], [-54, -10], [-76, -14]], [17, 9]);
        B.leg([[32, -16], [54, -14], [76, -22]], [13, 9.5]);
        B.body(
          [[42, -12], [46, -30], [28, -42], [2, -41], [-26, -35], [-45, -25], [-46, -11], [-30, -5], [-4, -12], [22, -6]],
          {
            belly: [[34, -6], [10, -10], [-10, -14], [-34, -8], [-20, 2], [20, 2]],
            stripes: [[22, -43], [9, -43], [-5, -41], [-18, -38], [-31, -34]].map(([x, y]) => [[x, y - 2], [x - 5, y + 11], [x - 4, y + 23]]),
            swirl: [-28, -20, 11],
            badge: [22, -25, 9]
          }
        );
        B.leg([[-32, -14], [-50, 2], [-72, 8]], [18, 9.5], 1);
        B.leg([[30, -12], [52, -2], [74, -4]], [13.5, 10], 1);
      }
    }
  };

  // src/table/games/cats/paint/wear.ts
  var cloth = (R, deep = 0.3) => ({ R, hair: 0, deep });
  var line = (g, colour, width, draw) => {
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.lineCap = "round";
    g.beginPath();
    draw(g);
    g.stroke();
  };
  var collar = (g, colour, width) => line(g, colour, width, (c) => c.ellipse(0, 11, 18, 12.4, 0, 0.35, Math.PI - 0.35));
  function wearBehind(L, s, R) {
    const { g } = L;
    if (s.wear === "ruff")
      for (let i = 0; i < 15; i++) {
        const t = Math.PI * (-0.08 + 1.16 * i / 14);
        part(L, ell(Math.cos(t) * 25, 8 + Math.sin(t) * 19, 6.5, 4.6, t), "#f3ead8", null, cloth(R));
      }
    if (s.wear === "boa")
      for (let i = 0; i < 13; i++) {
        const t = Math.PI * (-0.12 + 1.24 * i / 12);
        part(L, furry(ell(Math.cos(t) * 23, 11 + Math.sin(t) * 17, 8, 6.5, t), 4, 3, R, 0.4), i % 2 ? "#d94f86" : "#ec7ba6", null, { R, hair: 1.2, deep: 0.4, len: 5 });
      }
    if (s.wear === "corona") {
      const q = g.createRadialGradient(0, -2, 20, 0, -2, 46);
      q.addColorStop(0, "rgba(255,214,92,.95)");
      q.addColorStop(0.35, "rgba(255,196,61,.5)");
      q.addColorStop(1, "rgba(255,196,61,0)");
      g.fillStyle = q;
      g.beginPath();
      g.arc(0, -2, 46, 0, TAU);
      g.fill();
    }
  }
  var crown = (L, R, y) => part(L, [[-9.5, y + 3], [-12, y - 10], [-5.6, y - 4], [0, y - 13], [5.6, y - 4], [12, y - 10], [9.5, y + 3], [0, y + 5]], "#f0c648", (c) => {
    const gem = (x, dy, r, colour) => {
      c.fillStyle = colour;
      c.beginPath();
      c.arc(x, y + dy, r, 0, TAU);
      c.fill();
    };
    gem(0, -1, 1.9, "#c93654");
    gem(-6, 0, 1.3, "#4c9bd6");
    gem(6, 0, 1.3, "#4c9bd6");
  }, cloth(R));
  function monocle(g) {
    line(g, "#7a5a2a", 3, (c) => c.arc(10, 0, 9.4, 0, TAU));
    line(g, "#f0c648", 1.9, (c) => c.arc(10, 0, 9.4, 0, TAU));
    g.fillStyle = "rgba(255,255,255,.22)";
    g.beginPath();
    g.arc(10, 0, 8.4, 0, TAU);
    g.fill();
    line(g, "#f0c648", 1.1, (c) => {
      c.moveTo(18, 5);
      c.quadraticCurveTo(25, 17, 17, 29);
    });
  }
  var knot = (L, R, x, y, r, colour, light) => {
    for (const S of [-1, 1]) part(L, curve([[x, y], [x + S * r * 0.7, y - r * 0.55], [x + S * r, y], [x + S * r * 0.7, y + r * 0.55]]), colour, null, cloth(R));
    part(L, ell(x, y, r * 0.25, r * 0.25), light, null, cloth(R, 0.2));
  };
  function wear(L, s, R) {
    const { g } = L;
    switch (s.wear) {
      case "crown":
        crown(L, R, -19);
        break;
      case "monocle":
        monocle(g);
        break;
      case "bowtie":
        for (const S of [-1, 1]) part(L, [[0, 23], [S * 13, 16.5], [S * 14.5, 23], [S * 13, 30]], "#c93654", null, cloth(R, 0.35));
        part(L, ell(0, 23, 3.4, 3.8), "#e2526c", null, cloth(R, 0.25));
        break;
      case "bow":
        knot(L, R, 15, -20, 13, "#e88aa8", "#f4aec3");
        break;
      case "pearls":
        for (let i = 0; i < 11; i++) {
          const t = Math.PI * (0.06 + 0.88 * i / 10);
          part(L, ell(Math.cos(t) * 20, 9 + Math.sin(t) * 17, 2.7, 2.7, 0, 14), "#fffaf0", null, cloth(R, 0.25));
        }
        break;
      case "gem":
        collar(g, "#6a3f86", 3.4);
        break;
      case "heart": {
        collar(g, "#2c1a22", 3);
        const y = 25;
        part(L, curve([[0, y + 8], [-8, y - 0.5], [-5, y - 5], [0, y - 2], [5, y - 5], [8, y - 0.5]]), "#e2324f", null, cloth(R));
        break;
      }
      case "scarf":
        part(L, curve([[-19, 12], [-10, 20], [0, 22.5], [10, 20], [19, 12], [19, 19], [10, 27], [0, 29], [-10, 27], [-19, 19]]), "#e0a13c", (c) => {
          c.fillStyle = "#fff1cf";
          for (let i = -3; i <= 3; i++) c.fillRect(i * 5.4 - 0.8, 8, 1.6, 26);
        }, cloth(R, 0.35));
        part(L, [[8, 24], [16, 23], [20, 40], [11, 42]], "#e0a13c", (c) => {
          c.fillStyle = "#fff1cf";
          c.fillRect(6, 35, 18, 2);
        }, cloth(R, 0.35));
        break;
      case "napkin":
        part(L, curve([[-15, 17], [0, 23], [15, 17], [17, 30], [0, 45], [-17, 30]]), "#fdf8ee", (c) => {
          c.fillStyle = "#d9425c";
          for (let i = -3; i <= 3; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) c.fillRect(i * 6 - 3, 16 + j * 6, 6, 6);
        }, cloth(R, 0.4));
        break;
      case "beret":
        part(L, curve([[-19, -13], [-22, -20], [-10, -29], [8, -30], [22, -22], [17, -14], [0, -17]]), "#a8323f", null, cloth(R, 0.5));
        part(L, ell(-9, -19, 3.4, 3.4), "#f0c648", null, cloth(R, 0.2));
        for (const S of [-1, 1]) part(L, furry(curve([[0, 10], [S * 9, 11], [S * 19, 5], [S * 17, 12], [S * 8, 17], [0, 13]]), 1.2, 2, R, 0.6), "#f6f2e8", null, { R, hair: 1, deep: 0.3 });
        break;
      case "tophat":
        part(L, curve([[-22, -15], [-10, -19], [10, -19], [22, -15], [10, -12.5], [-10, -12.5]]), "#27242f", null, cloth(R, 0.3));
        part(L, [[-12, -16], [-13.5, -40], [13.5, -40], [12, -16], [0, -14]], "#2f2b39", (c) => {
          c.fillStyle = "#b0894a";
          c.fillRect(-20, -23, 40, 5);
        }, cloth(R, 0.6));
        break;
      case "fez":
        part(L, [[-11, -16], [-8, -34], [8, -34], [11, -16], [0, -13.5]], "#3a5f9e", (c) => {
          c.fillStyle = "#f0c648";
          c.fillRect(-20, -20, 40, 2.6);
        }, cloth(R, 0.5));
        line(g, "#f0c648", 1.5, (c) => {
          c.moveTo(0, -34);
          c.quadraticCurveTo(11, -38, 14, -27);
        });
        part(L, curve([[12.6, -28], [15.6, -28], [17, -18], [11.4, -18]]), "#f0c648", null, cloth(R, 0.2));
        break;
      case "mirror":
        line(g, "#3b5a78", 3.6, (c) => {
          c.moveTo(-21, -11);
          c.quadraticCurveTo(0, -19, 21, -11);
        });
        part(L, ell(0, -18, 7, 7), "#dfeaf2", (c) => {
          c.fillStyle = "rgba(255,255,255,.9)";
          c.beginPath();
          c.ellipse(-2, -20, 3, 1.8, -0.5, 0, TAU);
          c.fill();
        }, cloth(R, 0.3));
        line(g, "#8aa2b4", 1.4, (c) => c.arc(0, -18, 7, 0, TAU));
        break;
      case "beanie":
        part(L, curve([[-21, -12], [-17, -25], [0, -31], [17, -25], [21, -12], [0, -16]]), "#2c2937", (c) => {
          c.fillStyle = rgba("#5a5570", 0.8);
          for (let i = -4; i <= 4; i++) c.fillRect(i * 4.8 - 0.6, -40, 1.2, 40);
        }, cloth(R, 0.5));
        part(L, curve([[-22, -9], [0, -14], [22, -9], [22, -14.5], [0, -20], [-22, -14.5]]), "#3b3749", null, cloth(R, 0.25));
        break;
      case "patch": {
        const strap = [[-22, -14], [4, -9], [24, 2]];
        line(g, "#1f1b28", 2.2, (c) => {
          c.moveTo(strap[0][0], strap[0][1]);
          c.quadraticCurveTo(strap[1][0], strap[1][1], strap[2][0], strap[2][1]);
        });
        g.fillStyle = "#1f1b28";
        g.fill(pathOf(curve([[3, -7], [18, -5], [17, 5], [10, 8.5], [3, 3]])));
        line(g, "rgba(255,255,255,.22)", 1, (c) => c.arc(lerp(3, 18, 0.5), 1, 5, 3.6, 5));
        break;
      }
    }
  }

  // src/table/games/cats/paint/cat.ts
  var HEADBOX = [-56, -58, 112, 104];
  function coatOn(g, s, o, R, box) {
    const f = pathOf;
    if (s.shade) {
      g.fillStyle = rgba(s.shade, 0.45);
      g.beginPath();
      g.ellipse(box[0] + box[2] * 0.62, box[1] + box[3] * 0.34, box[2] * 0.3, box[3] * 0.2, 0.1, 0, TAU);
      g.fill();
    }
    if (s.toast) {
      const q = g.createLinearGradient(0, box[1] + box[3] * 0.1, 0, box[1] + box[3] * 0.7);
      q.addColorStop(0, rgba(s.toast, 0.85));
      q.addColorStop(0.35, rgba(s.toast, 0.3));
      q.addColorStop(1, rgba(s.toast, 0));
      if (o.body) {
        g.fillStyle = q;
        g.fillRect(-120, -120, 260, 300);
      }
    }
    if (s.blots)
      for (const [c, n, r] of s.blots)
        for (let i = 0; i < n * (o.body ? 1 : 0.4); i++) blob(g, box[0] + R() * box[2], box[1] + R() * box[3], r * (0.7 + R() * 0.6), c, R);
    if (s.points && o.body) {
      const q = g.createLinearGradient(box[0] + box[2], 0, box[0] + box[2] * 0.45, 0);
      q.addColorStop(0, rgba(s.points, 0.5));
      q.addColorStop(1, rgba(s.points, 0));
      g.fillStyle = q;
      g.fillRect(-120, -120, 260, 300);
    }
    if (s.split && o.body) {
      g.fillStyle = s.split;
      const at = box[0] + box[2] * 0.5;
      g.fill(f(furry(curve([[at, box[1] - 20], [at + 3, box[1] + box[3] * 0.4], [at - 3, box[1] + box[3] * 0.7], [at + 2, box[1] + box[3] + 20], [box[0] + box[2] + 30, box[1] + box[3] + 20], [box[0] + box[2] + 30, box[1] - 20]]), 1.6, 2.6, R)));
    }
    if (s.stripe && o.stripes) for (const p of o.stripes) stripe(g, p, s.slash ? 5.2 : 6.2, s.stripe, R);
    if (s.spots)
      for (let i = 0; i < (o.body ? 34 : 6); i++) {
        g.fillStyle = rgba(s.spots, 0.7);
        g.beginPath();
        g.ellipse(box[0] + R() * box[2], box[1] + R() * box[3], 1.6 + R() * 1.4, 1.2 + R(), R() * 3, 0, TAU);
        g.fill();
      }
    if (s.belly && o.belly) {
      g.fillStyle = s.belly;
      g.fill(f(furry(curve(o.belly), 1.6 + (s.fur || 0) * 2, 3, R, 0.3)));
    }
    if (s.bib && o.bib) {
      g.fillStyle = s.bib;
      g.fill(f(furry(curve(o.bib), 1.6 + (s.fur || 0) * 2, 3, R, 0.3)));
    }
    if (s.swirl && o.swirl) {
      const [x, y, r] = o.swirl;
      const p = [];
      for (let i = 0; i <= 50; i++) {
        const t = i / 50;
        p.push([x + Math.cos(t * 13) * r * (1.5 - t * 1.4), y + Math.sin(t * 13) * r * (1.3 - t * 1.2)]);
      }
      g.fillStyle = rgba(s.swirl, 0.85);
      g.fill(f(limb(p, (t) => 5.4 - t * 2.4, 2)));
    }
    if (s.chevrons && o.badge) {
      const [x, y, r] = o.badge;
      for (let i = 0; i < 3; i++) {
        g.strokeStyle = s.chevrons;
        g.lineWidth = r * 0.3;
        g.lineJoin = "miter";
        g.lineCap = "butt";
        g.beginPath();
        g.moveTo(x - r, y + i * r * 0.55 + r * 0.5);
        g.lineTo(x, y + i * r * 0.55);
        g.lineTo(x + r, y + i * r * 0.55 + r * 0.5);
        g.stroke();
      }
    }
  }
  var bounds = (p) => {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, y] of p) {
      a = Math.min(a, x);
      b = Math.min(b, y);
      c = Math.max(c, x);
      d = Math.max(d, y);
    }
    return [a, b, c - a, d - b];
  };
  function paintBody(L, s, P) {
    const R = rng(s.id + "body"), W = s.w || 1, H = s.h || 1, [hx, hy] = P.head, X = (p) => p.map(([x, y]) => [x * W, y * (P.hang ? 1 : H)]), [amp, per] = edge(s);
    const flow = (x, y) => Math.atan2(y - hy * H + 8, (x - hx * W) * 1.1 + 0.01), ink = lum(s.coat) < 0.3 ? "rgba(170,175,220,.3)" : "rgba(60,35,70,.42)";
    const B = {
      body(line2, m) {
        const p = curve(X(line2));
        const b = bounds(p);
        const o = {
          body: true,
          stripes: m.stripes?.map(X),
          bib: m.bib && X(m.bib),
          belly: m.belly && X(m.belly),
          swirl: m.swirl && [m.swirl[0] * W, m.swirl[1] * H, m.swirl[2]],
          badge: m.badge && [m.badge[0] * W, m.badge[1] * H, m.badge[2]]
        };
        part(L, furry(p, amp, per, R, 0.8), s.coat, (g) => coatOn(g, s, o, R, b), { R, flow, len: 3.6 + (s.fur || 0) * 3 });
      },
      leg(line2, w, _front, air) {
        const p = X(line2);
        const k = (s.fur ?? 0) > 0.6 ? 1.18 : 1, q = limb(p, [w[0] * k, w[1] * k]), b = bounds(q), e = p[p.length - 1], c = s.points ? mix(s.coat, s.points, 0.75) : s.coat;
        part(
          L,
          furry(q, amp * 0.4, per * 0.8, R, 0.8),
          c,
          (g2) => {
            coatOn(g2, { ...s, chevrons: void 0, swirl: void 0, toast: void 0, bib: void 0, belly: void 0, shade: void 0, points: void 0 }, {}, R, b);
            if (s.stripe)
              for (let i = 1; i < 4; i++) {
                const m = q.mid[Math.floor(q.mid.length * (0.2 + i * 0.19))];
                g2.strokeStyle = rgba(s.stripe, 0.8);
                g2.lineWidth = 2.1;
                g2.beginPath();
                g2.moveTo(m[0] - 9, m[1] - 1.5);
                g2.quadraticCurveTo(m[0], m[1] + 2.4, m[0] + 9, m[1] - 1.5);
                g2.stroke();
              }
            const cap = (r, col) => {
              g2.fillStyle = col;
              g2.fill(pathOf(furry(ell(e[0], e[1], r, r), 1, 2.4, R)));
            };
            if (s.socks) cap(13, s.socks);
            if (s.toes) cap(6.5, s.toes);
          },
          { R, flow, hair: 0.7, deep: 0.6, len: 3.4 }
        );
        const g = L.g, d = Math.atan2(e[1] - p[p.length - 2][1], e[0] - p[p.length - 2][0]);
        g.strokeStyle = s.socks || s.toes ? "rgba(80,50,80,.45)" : ink;
        g.lineWidth = 0.8;
        g.lineCap = "round";
        if (air) {
          g.fillStyle = "#e8a0a2";
          g.beginPath();
          g.ellipse(e[0] - 0.5, e[1] - 0.5, 2.5, 2, d, 0, TAU);
          g.fill();
          for (let i = -1; i < 2; i++) {
            g.beginPath();
            g.arc(e[0] + Math.cos(d + i * 0.85) * 3.5, e[1] + Math.sin(d + i * 0.85) * 3.5, 0.95, 0, TAU);
            g.fill();
          }
        } else
          for (const k2 of [-1.7, 1.7]) {
            g.beginPath();
            g.moveTo(e[0] + Math.cos(d) * 4.4 - Math.sin(d) * k2, e[1] + Math.sin(d) * 4.4 + Math.cos(d) * k2);
            g.lineTo(e[0] + Math.cos(d) * 1.8 - Math.sin(d) * k2, e[1] + Math.sin(d) * 1.8 + Math.cos(d) * k2);
            g.stroke();
          }
      },
      paw(x0, y, a, b) {
        const x = x0 * W;
        const c = s.socks || s.toes || (s.points ? mix(s.coat, s.points, 0.75) : s.coat);
        part(L, furry(ell(x, y, a, b), amp * 0.3, per, R), c, null, { R, flow, hair: 0.6, deep: 0.35 });
        const g = L.g;
        g.strokeStyle = "rgba(70,45,75,.42)";
        g.lineWidth = 0.8;
        g.lineCap = "round";
        for (const k of [-2.2, 1.4]) {
          g.beginPath();
          g.moveTo(x + k, y + b * 0.2);
          g.lineTo(x + k - 0.3, y + b * 0.85);
          g.stroke();
        }
      },
      line(line2, w) {
        const p = X(line2);
        const g = L.g;
        g.fillStyle = ink;
        g.fill(pathOf(limb(p, (t) => w * 1.5 * Math.sin(0.25 + t * 2.7))));
      }
    };
    P.body(B);
  }
  function paintTail(L, s, P) {
    const R = rng(s.id + "tail"), W = s.w || 1, T = P.tail, k = 1 + (s.fur || 0) * 0.75, p = T.pts.map(([x, y]) => [x * (P.hang ? 1 : W), y]), q = limb(p, (t) => lerp(T.w[0], T.w[1], t) * (k + ((s.fur ?? 0) > 0.6 ? Math.sin(t * 3) * 0.35 : 0)) * (t > 0.86 ? 1 - (t - 0.86) * 2 : 1)), [amp, per] = edge(s), c = s.darktail || (s.points ? s.points : s.coat);
    part(
      L,
      furry(q, amp * 0.8 + 0.4, per * 0.9, R, 1),
      c,
      (g) => {
        if (s.stripe || s.swirl)
          for (let i = 1; i < 7; i++) {
            const m = q.mid[Math.floor(q.mid.length * (0.12 + i * 0.13))];
            if (!m) continue;
            const n = q.mid[Math.min(q.mid.length - 1, Math.floor(q.mid.length * (0.12 + i * 0.13)) + 2)], d = Math.atan2(n[1] - m[1], n[0] - m[0]) + Math.PI / 2;
            g.strokeStyle = rgba(s.stripe ?? s.swirl, 0.8);
            g.lineWidth = 3;
            g.beginPath();
            g.moveTo(m[0] - Math.cos(d) * 11, m[1] - Math.sin(d) * 11);
            g.lineTo(m[0] + Math.cos(d) * 11, m[1] + Math.sin(d) * 11);
            g.stroke();
          }
        if (s.socks || s.toast) {
          const e = p[p.length - 1];
          g.fillStyle = s.socks ?? s.toast;
          g.fill(pathOf(furry(ell(e[0], e[1], 10, 10), 1.5, 3, R)));
        }
      },
      { R, hair: 0.8, deep: 0.6, flow: () => 0.4 }
    );
  }
  function paintHead(L, s, o = {}) {
    const { eyes = "open", ears = "up", look = 0, sick = false } = o, R = rng(s.id + "head"), g = L.g, [amp, per] = edge(s), dark = lum(s.coat) < 0.3, D = s.round ? 1.05 : 1;
    const earCol = s.points || s.coat;
    wearBehind(L, s, R);
    for (const S of [-1, 1]) {
      const back = ears === "back", tw = ears === "twitch" && S > 0, tip = back ? [34, -17] : tw ? [25, -29] : [18, -36], a = back ? [8, -16] : [3.5, -15], b = back ? [21, -3] : [22.5, -4], q = (u, v, w2) => [0, 0.25, 0.5, 0.75].map((t) => [
        (1 - t) ** 2 * u[0] + 2 * t * (1 - t) * v[0] + t * t * w2[0],
        (1 - t) ** 2 * u[1] + 2 * t * (1 - t) * v[1] + t * t * w2[1]
      ]);
      const m1 = [(a[0] + tip[0]) / 2 - 1.5, (a[1] + tip[1]) / 2 - 2.5], m2 = [(tip[0] + b[0]) / 2 + 3, (tip[1] + b[1]) / 2 - 1];
      let e = [...q(a, m1, tip), ...q(tip, m2, b), b, [12, 0]];
      if (s.torn && (S > 0 || s.torn > 1)) {
        e = [
          ...q(a, m1, tip),
          tip,
          [tip[0] + 1.5, tip[1] + 7],
          [tip[0] - 3.5, tip[1] + 10],
          [tip[0] + 3.2, tip[1] + 14],
          [tip[0] + 0.5, tip[1] + 18],
          b,
          [12, 0]
        ];
      }
      e = e.map(([x, y]) => [x * S, y]);
      const col = s.eyepatch && S < 0 ? s.eyepatch : s.eyepatch2 && S > 0 ? s.eyepatch2 : s.toast || earCol;
      part(L, furry(e, amp * 0.35, per, R, 0.3), col, null, { R, hair: 0.6, deep: 0.4, flow: () => -1.6 });
      const c = [a, tip, b].reduce((u, v) => [u[0] + v[0] / 3, u[1] + v[1] / 3], [0, 0]), k = 0.58;
      g.fillStyle = dark ? "#7a5a74" : "#e9a9a4";
      g.beginPath();
      [a, tip, b].forEach(([x, y], i) => {
        const X = (c[0] + (x - c[0]) * k) * S, Y = c[1] + (y - c[1]) * k + 1.2;
        if (i) g.lineTo(X, Y);
        else g.moveTo(X, Y);
      });
      g.closePath();
      g.fill();
      g.strokeStyle = dark ? "rgba(180,170,210,.35)" : rgba(mix(s.coat, "#ffffff", 0.5), 0.9);
      g.lineWidth = 0.8;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.moveTo((a[0] + 1 + i * 1.4) * S, a[1] + i * 1.4);
        g.lineTo((a[0] + 5 + i * 1.6) * S, a[1] - 7 + i * 1.2);
        g.stroke();
      }
      if (s.tips) {
        g.strokeStyle = "#2b2028";
        g.lineCap = "round";
        for (const d of [-1.4, 0, 1.4]) {
          g.lineWidth = s.tips / 5;
          g.beginPath();
          g.moveTo(tip[0] * S, tip[1] + 2);
          g.quadraticCurveTo((tip[0] + d) * S, tip[1] - s.tips * 0.5, (tip[0] + 1.5 + d * 1.6) * S, tip[1] - s.tips);
          g.stroke();
        }
      }
    }
    const w = 23.5 * D, half = [[0, -17.5], [9.5, -17.8], [18, -12.5], [w, -2], [w + 0.4, 7], [18.5 * D, 15.5], [9, 20.5], [0, 21.8]], head = curve(mirror(half));
    part(
      L,
      furry(head, amp * 0.9, per, R, 0.7, (_x, y) => y > -8 ? 1 : 0.35),
      s.coat,
      (c) => {
        if (s.points) {
          const q = c.createRadialGradient(0, 5, 3, 0, 4, 22);
          q.addColorStop(0, s.points);
          q.addColorStop(0.55, rgba(s.points, 0.75));
          q.addColorStop(1, rgba(s.points, 0));
          c.fillStyle = q;
          c.fillRect(-60, -60, 120, 120);
        }
        if (s.toast) {
          const q = c.createLinearGradient(0, -20, 0, 2);
          q.addColorStop(0, rgba(s.toast, 0.7));
          q.addColorStop(1, rgba(s.toast, 0));
          c.fillStyle = q;
          c.fillRect(-60, -60, 120, 120);
        }
        if (s.shade) {
          c.fillStyle = rgba(s.shade, 0.4);
          c.beginPath();
          c.ellipse(0, -14, 13, 8, 0, 0, TAU);
          c.fill();
        }
        if (s.eyepatch) {
          c.fillStyle = s.eyepatch;
          c.fill(pathOf(furry(curve([[-4, -24], [-2, -8], [-5, 4], [-14, 8], [-25, 4], [-30, -16]]), 1.4, 2.4, R)));
        }
        if (s.eyepatch2) {
          c.fillStyle = s.eyepatch2;
          c.fill(pathOf(furry(curve([[6, -24], [7, -10], [13, -3], [24, -2], [30, -16]]), 1.4, 2.4, R)));
        }
        if (s.blots && !s.eyepatch2) for (let i = 0; i < 3; i++) blob(c, (R() - 0.3) * 34, -14 + R() * 26, 3 + R() * 3, s.blots[0][0], R);
        if (s.split) {
          c.fillStyle = s.split;
          c.fill(pathOf(furry(curve([[0, -30], [1.5, -8], [-1, 6], [1, 30], [40, 30], [40, -30]]), 1.2, 2.2, R)));
        }
        if (s.stripe) {
          const M = s.slash ? 3.4 : 3;
          for (const [a, b, d] of [
            [[0, -20], [0, -13], [0, -7]],
            [[-6, -20], [-5.5, -14], [-4, -8]],
            [[6, -20], [5.5, -14], [4, -8]],
            [[-25, 1], [-19, 3], [-15, 5]],
            [[25, 1], [19, 3], [15, 5]],
            [[-24, 9], [-18, 10], [-14, 10]],
            [[24, 9], [18, 10], [14, 10]],
            [[-20, -11], [-15, -9], [-12, -8]],
            [[20, -11], [15, -9], [12, -8]]
          ])
            stripe(c, [a, b, d], M, s.stripe, R);
        }
        if (s.swirl) {
          c.fillStyle = rgba(s.swirl, 0.8);
          const p = [];
          for (let i = 0; i <= 30; i++) {
            const t = i / 30;
            p.push([Math.cos(t * 9) * 7 * (1 - t * 0.85), -13 + Math.sin(t * 9) * 5 * (1 - t * 0.85)]);
          }
          c.fill(pathOf(limb(p, [2.6, 1.6], 2)));
        }
        if (s.spots)
          for (let i = 0; i < 9; i++) {
            c.fillStyle = rgba(s.spots, 0.7);
            c.beginPath();
            c.arc((R() - 0.5) * 30, -17 + R() * 10, 1.2 + R(), 0, TAU);
            c.fill();
          }
        const light = s.light || s.bib || CREAM;
        c.fillStyle = light;
        if (s.face === "blaze")
          c.fill(pathOf(furry(curve([[0, -19], [2.4, -8], [5, 2], [13, 8], [14, 17], [0, 27], [-14, 17], [-13, 8], [-5, 2], [-2.4, -8]]), 0.9, 2, R)));
        if (s.face === "muzzle") {
          c.fill(pathOf(furry(curve([[0, 1.5], [6, 4], [12, 9], [11, 17], [0, 26], [-11, 17], [-12, 9], [-6, 4]]), 1, 2, R)));
          for (const S of [-1, 1]) {
            c.globalAlpha = 0.7;
            c.beginPath();
            c.ellipse(9.5 * S, -6.5, 5, 1.7, 0.2 * S, 0, TAU);
            c.fill();
            c.globalAlpha = 1;
          }
        }
        if (s.mask) {
          c.fillStyle = s.mask;
          c.fill(pathOf(furry(curve([[-27, -7], [-12, -9.5], [0, -5], [12, -9.5], [27, -7], [26, 5], [12, 7.5], [0, 3], [-12, 7.5], [-26, 5]]), 0.7, 2, R)));
        }
        if (sick) {
          const q = c.createRadialGradient(0, 11, 2, 0, 9, 24);
          q.addColorStop(0, "rgba(142,190,70,.85)");
          q.addColorStop(1, "rgba(142,190,70,.12)");
          c.fillStyle = q;
          c.fillRect(-60, -60, 120, 120);
        }
      },
      { R, flow: (x, y) => Math.atan2(y - 3, x * 1.4 + 0.01), hair: 0.9, len: 3 + (s.fur || 0) * 2, deep: 0.75 }
    );
    const pale = s.face === "blaze" || s.face === "muzzle" ? s.light ?? s.bib ?? CREAM : mix(s.points || s.coat, "#ffffff", dark || s.points ? 0.1 : 0.3);
    for (const S of [-1, 1]) {
      g.fillStyle = pale;
      g.beginPath();
      g.ellipse(4.6 * S + look * 0.8, 10.6, 6, 4.9, 0.12 * S, 0, TAU);
      g.fill();
    }
    const E = (S) => {
      const ex = 10 * S + look * 1.6, closed = eyes === "shut" || (s.wink || s.wear === "patch") && S > 0, happy = eyes === "happy", wide = eyes === "wide" || eyes === "open" && !!s.startled;
      g.lineCap = "round";
      const lidCol = dark ? "#0f0e18" : mix(s.eyepatch && S < 0 ? s.eyepatch : s.eyepatch2 && S > 0 ? s.eyepatch2 : s.points || s.coat, "#1d1424", 0.72), pen = dark ? "#a9aed6" : lidCol;
      if (eyes === "dizzy") {
        g.strokeStyle = pen;
        g.lineWidth = 1.7;
        g.beginPath();
        for (let i = 0; i < 40; i++) {
          const t = i / 39, r = 5.6 * t;
          g.lineTo(ex + Math.cos(t * 13 * S) * r, Math.sin(t * 13) * r * 0.95);
        }
        g.stroke();
        return;
      }
      if (happy) {
        g.strokeStyle = pen;
        g.lineWidth = 1.9;
        g.beginPath();
        g.moveTo(ex - 5.4, 2);
        g.quadraticCurveTo(ex, -5.6, ex + 5.4, 2);
        g.stroke();
        return;
      }
      if (closed) {
        g.strokeStyle = pen;
        g.lineWidth = 1.8;
        g.beginPath();
        g.moveTo(ex - 5.6, -1);
        g.quadraticCurveTo(ex, 4.8, ex + 5.6, -1);
        g.stroke();
        if (s.wink) {
          g.lineWidth = 1.2;
          g.strokeStyle = "rgba(190,90,100,.9)";
          g.beginPath();
          g.moveTo(ex - 3, -9);
          g.lineTo(ex + 3.5, 8);
          g.stroke();
        }
        return;
      }
      let up = 8.6, lo = 7, tilt = s.slit || s.angry ? 2.6 : 1.2;
      const lid = eyes === "half" ? 0.55 : wide ? 0 : s.lid || (s.slit ? 0.2 : 0);
      if (wide) {
        up = 10.2;
        lo = 9;
      }
      if (s.angry && !wide) tilt = 4;
      const a = [ex - 6.3 * S, 1.6 + tilt * 0.5], b = [ex + 6.6 * S, -tilt], eye = new Path2D();
      eye.moveTo(a[0], a[1]);
      eye.bezierCurveTo(ex - 4 * S, -up, ex + 5 * S, -up - tilt * 0.5, b[0], b[1]);
      eye.bezierCurveTo(ex + 5 * S, lo - tilt * 0.3, ex - 3 * S, lo + 1, a[0], a[1]);
      g.fillStyle = lidCol;
      g.save();
      g.translate(ex, 0);
      g.scale(1.16, 1.18);
      g.translate(-ex, 0.1);
      g.fill(eye);
      g.restore();
      g.save();
      g.clip(eye);
      g.fillStyle = s.eye;
      g.fillRect(ex - 12, -14, 24, 28);
      g.fillStyle = "rgba(20,20,50,.28)";
      g.fillRect(ex - 12, -14, 24, 10.5);
      g.fillStyle = "rgba(255,255,230,.35)";
      g.beginPath();
      g.ellipse(ex, 5, 6, 3, 0, 0, TAU);
      g.fill();
      const pw = wide ? 4.1 : s.slit ? 1.25 : 2.3, px = ex + look * 2.4;
      g.fillStyle = "#15101c";
      g.beginPath();
      g.ellipse(px, 0, pw, 6.3, 0, 0, TAU);
      g.fill();
      if (lid) {
        g.fillStyle = dark ? mix(s.coat, "#8088b8", 0.18) : mix(s.eyepatch && S < 0 ? s.eyepatch : s.eyepatch2 && S > 0 ? s.eyepatch2 : s.points || s.coat, "#5a3f66", 0.18);
        g.fillRect(ex - 12, -14, 24, 8 + lid * 10);
        g.fillStyle = lidCol;
        g.fillRect(ex - 12, -6.4 + lid * 10, 24, 1.5);
      }
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(px - 1.9, -2.4 + lid * 4, 1.45, 0, TAU);
      g.fill();
      g.restore();
    };
    E(-1);
    E(1);
    if (s.scar) {
      g.strokeStyle = "#d99a9c";
      g.lineWidth = 1.3;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(-15, 8);
      g.lineTo(-8, 13);
      g.moveTo(-13.5, 12.4);
      g.lineTo(-10.5, 8.6);
      g.stroke();
    }
    const nx = look * 1.4;
    g.fillStyle = s.nose || (dark ? "#5a4a62" : "#df8f8c");
    g.beginPath();
    g.moveTo(nx - 3.3, 5.4);
    g.quadraticCurveTo(nx, 4.2, nx + 3.3, 5.4);
    g.quadraticCurveTo(nx + 2, 8.4, nx, 8.9);
    g.quadraticCurveTo(nx - 2, 8.4, nx - 3.3, 5.4);
    g.fill();
    g.strokeStyle = lum(pale) < 0.3 ? "rgba(170,170,210,.6)" : "rgba(70,40,70,.75)";
    g.lineWidth = 1.05;
    g.lineCap = "round";
    if (s.yowl && eyes !== "shut" || sick) {
      g.fillStyle = "#6b2338";
      g.beginPath();
      g.ellipse(nx, 15, 5, sick ? 3.6 : 6, 0, 0, TAU);
      g.fill();
      g.fillStyle = "#ee8f98";
      g.beginPath();
      g.ellipse(nx, sick ? 18.5 : 18, 3.4, sick ? 4.4 : 2.6, 0, 0, TAU);
      g.fill();
      if (!sick) {
        g.fillStyle = "#fff8ea";
        for (const S of [-1, 1]) {
          g.beginPath();
          g.moveTo(nx + S * 3.9, 10.6);
          g.lineTo(nx + S * 2.2, 10.2);
          g.lineTo(nx + S * 2.8, 14);
          g.fill();
        }
      }
    } else {
      g.beginPath();
      g.moveTo(nx, 8.9);
      g.lineTo(nx, 11);
      g.moveTo(nx - 6.2, 11.4);
      g.quadraticCurveTo(nx - 3.6, 15.2, nx, 11);
      g.quadraticCurveTo(nx + 3.6, 15.2, nx + 6.2, 11.4);
      g.stroke();
      if (s.tooth) {
        g.fillStyle = "#fffaf0";
        for (const S of s.tooth > 1 ? [-1, 1] : [1]) {
          g.beginPath();
          g.moveTo(nx + S * 2, 12.4);
          g.lineTo(nx + S * 4.9, 12.2);
          g.lineTo(nx + S * 3.6, 17);
          g.fill();
        }
      }
    }
    const wl = 1 * (s.whisk || 1), wc = lum(s.coat) > 0.55 && s.face !== "blaze" ? "rgba(110,85,110,.6)" : "rgba(255,252,244,.9)";
    g.strokeStyle = wc;
    for (const S of [-1, 1])
      for (let i = 0; i < 3; i++) {
        g.lineWidth = s.whisk ? 1.1 : 0.75;
        g.beginPath();
        g.moveTo(S * 9 + nx, 9.5 + i * 2.2);
        g.quadraticCurveTo(S * (19 * wl), 5 + i * 4.5 - (s.whisk ? 5 : 0), S * (30 * (wl > 1 ? 1.35 : 1)), (s.whisk ? -2 : 6) + i * (s.whisk ? 8 : 6));
        g.stroke();
      }
    wear(L, s, R);
  }
  function frameOf(key, name, mood = "up") {
    const s = coatOf(key), P = POSE[name], w = s.w ?? 1, h = P.hang ? 1 : s.h ?? 1;
    return {
      box: [P.box[0] * w - 4, P.box[1] - 8, P.box[2] * w + 8, P.box[3] + 12],
      head: [P.head[0] * w, P.head[1] * h, P.head[2], P.head[3] * (s.hs ?? 1)],
      tail: { x: P.tail.base[0] * (P.hang ? 1 : w), y: P.tail.base[1], front: !!P.tail.front, still: !!P.tail.still },
      tag: P.tag ? [P.tag[0] * w, P.tag[1] * h] : null,
      shadow: P.shadow ? [P.shadow[0] * w, P.shadow[1], P.shadow[2] * w, P.shadow[3]] : null,
      blinks: mood !== "sick" && !P.sleep && !P.down && !P.happy,
      size: s.size ?? 1,
      pose: P
    };
  }
  function paintCat(key, name, px, mood = "up") {
    const s = { ...coatOf(key), id: key }, P = POSE[name], { box } = frameOf(key, name, mood);
    const body = leaf(box, px), tail = leaf(box, px);
    paintBody(body, s, P);
    paintTail(tail, s, P);
    const face = (o) => {
      const L = leaf(HEADBOX, px);
      paintHead(L, s, o);
      return L.c;
    };
    const sick = mood === "sick", ears = mood === "up" ? "up" : "back";
    const open = face({ eyes: sick ? "dizzy" : P.wide ? "wide" : P.half ? "half" : P.happy ? "happy" : P.sleep || P.down ? "shut" : "open", ears, sick });
    const shut = P.sleep || sick || P.down || P.happy ? open : face({ eyes: "shut", ears });
    return { box, body: body.c, tail: tail.c, open, shut };
  }

  // src/table/games/cats/layout.ts
  var edgeAt = (lap, x) => lap.y + lap.amp * Math.cos((x - lap.mid) / lap.len);

  // src/table/games/cats/paint/room.ts
  var PAL = {
    wall: "#2f716c",
    wallLit: "#4b9184",
    wallDark: "#1d4a50",
    leaf: "#5da596",
    leafDark: "#245b5b",
    bird: "#e6a9a0",
    trim: "#bcd3c4",
    trimLit: "#fbf3dc",
    trimDark: "#7ea39b",
    floor: ["#83698b", "#8d7192", "#795f84", "#937899"],
    floorLine: "#4d3c5c",
    lit: ["#ffe58f", "#ffeca6", "#fbdb80", "#fff1b8"],
    litLine: "#e2a35f",
    couch: { base: "#c43f63", dark: "#8a2850", light: "#ec7c93", deep: "#6b1f45", wood: "#5a3340" },
    theirs: { base: "#5a86c9", dark: "#3c5fa0", light: "#93b6e4", deep: "#2c4680", wood: "#7a4a3a" },
    enamel: "#2f58b8",
    enamelDark: "#1f3d8c",
    brass: "#f0c758",
    brassDark: "#b07f2c",
    knit: "#4d68b8",
    knitDark: "#3a5099",
    knitPale: "#eef0ea",
    knitRed: "#e2607a",
    sick: "#8fae3a"
  };
  var quad = (...p) => pathOf(p);
  var rr = (x, y, w, h, r) => {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    return p;
  };
  function leafPath(x, y, len, wid, a) {
    const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c - v * s, y + u * s + v * c], p = new Path2D();
    p.moveTo(x, y);
    p.quadraticCurveTo(...at(len * 0.45, -wid), ...at(len, 0));
    p.quadraticCurveTo(...at(len * 0.4, wid * 0.8), x, y);
    return p;
  }
  function wallpaper(g, box, R, tone = PAL, s = 1) {
    const [x0, y0, w, h] = box, dx = 138 * s, dy = 176 * s;
    g.save();
    g.lineCap = "round";
    for (let i = -1; i * dx < w + dx; i++)
      for (let j = -1; j * dy < h + dy; j++) {
        const f = (i + j) % 2 ? 1 : -1, x = x0 + i * dx + (R() - 0.5) * 5, y = y0 + j * dy + (i % 2 ? dy / 2 : 0) + (R() - 0.5) * 5, P = (u, v) => [x + u * f * s, y + v * s];
        g.strokeStyle = rgba(tone.leaf, 0.55);
        g.lineWidth = 2.6 * s;
        g.beginPath();
        g.moveTo(...P(-10, 92));
        g.bezierCurveTo(...P(-52, 40), ...P(48, 14), ...P(4, -70));
        g.stroke();
        const leaves = [
          [-22, 62, 40, 12, -2.6],
          [-20, 58, 38, 11, -0.6],
          [-4, 34, 46, 13, -2.9],
          [4, 26, 44, 13, -0.35],
          [20, 0, 42, 12, -2.55],
          [22, -8, 40, 11, -0.2],
          [15, -34, 36, 10, -2.7],
          [14, -40, 34, 10, -0.55]
        ];
        for (const [u, v, l, q, a] of leaves) {
          const [px, py] = P(u, v), an = f > 0 ? a : Math.PI - a;
          g.fillStyle = rgba(R() < 0.35 ? tone.leafDark : tone.leaf, 0.5 + R() * 0.22);
          g.fill(leafPath(px, py, l * s, q * s, an + (R() - 0.5) * 0.12));
        }
        {
          const [px, py] = P(6, -78);
          g.fillStyle = rgba(tone.bird, 0.72);
          g.beginPath();
          g.ellipse(px, py, 13 * s, 8.6 * s, f * 0.35, 0, TAU);
          g.fill();
          g.beginPath();
          g.arc(px + 10 * f * s, py - 7 * s, 5.8 * s, 0, TAU);
          g.fill();
          g.fill(leafPath(px - 8 * f * s, py + 2 * s, 24 * s, 5 * s, f > 0 ? 2.7 : 0.44));
          g.beginPath();
          g.moveTo(px + 15 * f * s, py - 9 * s);
          g.lineTo(px + 21 * f * s, py - 6 * s);
          g.lineTo(px + 15 * f * s, py - 4.5 * s);
          g.fill();
          g.fillStyle = rgba(tone.leafDark, 0.8);
          g.fill(leafPath(px + 5 * f * s, py - 2 * s, 17 * s, 5 * s, f > 0 ? 2.85 : 0.3));
          g.beginPath();
          g.arc(px + 11 * f * s, py - 8 * s, 1.2 * s, 0, TAU);
          g.fill();
        }
        for (const [u, v] of [[34, 50], [40, 58], [30, 60], [-38, -16], [-44, -8]]) {
          const [px, py] = P(u, v);
          g.fillStyle = rgba(tone.bird, 0.55);
          g.beginPath();
          g.arc(px, py, 3.4 * s, 0, TAU);
          g.fill();
        }
      }
    g.restore();
  }
  function boards(g, L, cols, line2, R) {
    const { W, H } = L, y = L.floor, vx = L.vx, vy = L.vy, bot = H + 40, k = (bot - vy) / (y - vy), step = L.phone ? 34 : 74, X = (x) => vx + (x - vx) * k;
    const n = Math.ceil(W / step) + 2;
    for (let i = -n; i < n * 2; i++) {
      const a = i * step - W * 0.2, b = a + step, p = quad([a, y], [b, y], [X(b), bot], [X(a), bot]);
      if (X(b) < -20 && b < 0 || X(a) > W + 20 && a > W) continue;
      const c = cols[(i * 7 + 70) % cols.length];
      g.fillStyle = c;
      g.fill(p);
      const ang = Math.atan2(bot - y, X(a) - a);
      brushed(g, p, 0.5, ang, 1.2);
      g.strokeStyle = rgba(line2, 0.55);
      g.lineWidth = L.phone ? 1 : 1.8;
      g.beginPath();
      g.moveTo(a, y);
      g.lineTo(X(a), bot);
      g.stroke();
      for (let j = 0; j < 2; j++) {
        const t = (R() * 0.5 + j * 0.5) ** 1.6, Y = lerp(y, bot, t), xa = lerp(a, X(a), t), xb = lerp(b, X(b), t);
        g.beginPath();
        g.moveTo(xa, Y);
        g.lineTo(xb, Y);
        g.stroke();
      }
    }
  }
  function couch(g, x, y, w, pal, sun2 = 1) {
    const k = w / 500;
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    const R = rng(5);
    g.fillStyle = "rgba(35,20,60,.42)";
    g.beginPath();
    g.ellipse(256, -4, 268, 17, 0, 0, TAU);
    g.fill();
    for (const fx of [34, 466]) {
      gouache(
        g,
        pathOf([[fx - 11, -26], [fx + 11, -26], [fx + 7, 2], [fx - 7, 2]]),
        pal.wood,
        { tex: 0.4 }
      );
    }
    const back = pathOf(
      curve([
        [30, -40],
        [22, -150],
        [32, -212],
        [84, -238],
        [160, -226],
        [250, -252],
        [340, -226],
        [416, -238],
        [468, -212],
        [478, -150],
        [470, -40]
      ])
    );
    gouache(g, back, pal.base, {
      ang: 1.4,
      tex: 0.45,
      near: [pal.light, pal.dark, pal.base],
      n: 46,
      box: [20, -250, 460, 200],
      R,
      w: 24,
      len: 90,
      a: 0.2
    });
    g.save();
    g.clip(back);
    g.strokeStyle = rgba(pal.deep, 0.5);
    g.lineWidth = 2.2;
    const B = [];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) B.push([40 + i * 53 + (j % 2 ? 26 : 0), -206 + j * 36]);
    for (const [bx, by] of B) {
      g.beginPath();
      g.moveTo(bx, by);
      g.quadraticCurveTo(bx + 11, by + 20, bx + 26.5, by + 36);
      g.moveTo(bx, by);
      g.quadraticCurveTo(bx - 11, by + 20, bx - 26.5, by + 36);
      g.stroke();
      g.fillStyle = rgba(pal.light, 0.4);
      g.beginPath();
      g.ellipse(bx + 1, by + 17, 11, 7, 0, 0, TAU);
      g.fill();
    }
    for (const [bx, by] of B) {
      g.fillStyle = pal.deep;
      g.beginPath();
      g.arc(bx, by + 1, 4.6, 0, TAU);
      g.fill();
      g.fillStyle = pal.light;
      g.beginPath();
      g.arc(bx - 1, by - 0.5, 2.6, 0, TAU);
      g.fill();
    }
    const q = g.createLinearGradient(0, -130, 0, -90);
    q.addColorStop(0, rgba(pal.deep, 0));
    q.addColorStop(1, rgba(pal.deep, 0.75));
    g.fillStyle = q;
    g.fillRect(0, -140, 500, 60);
    g.restore();
    g.strokeStyle = rgba(pal.light, 0.95);
    g.lineWidth = 4.5;
    g.lineCap = "round";
    g.stroke(
      pathOf(
        curve([[30, -208], [84, -236], [160, -224], [250, -250], [340, -224], [416, -236], [466, -210]], false),
        false
      )
    );
    gouache(g, rr(44, -84, 412, 62, 10), pal.dark, { tex: 0.4, ang: 0.05 });
    for (let i = 0; i < 3; i++) {
      const cx = 50 + i * 134, p = pathOf(
        curve([
          [cx + 3, -106],
          [cx + 34, -115],
          [cx + 98, -115],
          [cx + 129, -106],
          [cx + 132, -84],
          [cx + 122, -70],
          [cx + 66, -67],
          [cx + 10, -70],
          [cx, -84]
        ])
      );
      gouache(g, p, mix(pal.base, pal.light, 0.22), {
        tex: 0.45,
        near: [pal.light, pal.base],
        n: 12,
        box: [cx, -115, 132, 46],
        R,
        w: 16,
        len: 80,
        a: 0.3
      });
      g.strokeStyle = rgba(pal.deep, 0.55);
      g.lineWidth = 2.2;
      g.stroke(p);
      g.strokeStyle = rgba(mix(pal.light, "#ffffff", 0.25), 0.8);
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(cx + 14, -109.5);
      g.quadraticCurveTo(cx + 66, -117.5, cx + 118, -109.5);
      g.stroke();
    }
    for (const S of [0, 1]) {
      g.save();
      if (S) {
        g.translate(500, 0);
        g.scale(-1, 1);
      }
      const p = pathOf(curve([[4, -24], [2, -104], [-10, -126], [-4, -152], [22, -164], [50, -154], [60, -132], [52, -108], [54, -24], [30, -20]]));
      gouache(g, p, S ? mix(pal.base, pal.dark, 0.35) : mix(pal.base, pal.light, 0.18 * sun2), {
        ang: 1.5,
        tex: 0.5,
        near: [pal.light, pal.dark],
        n: 14,
        box: [0, -160, 56, 140],
        R,
        w: 12,
        len: 70,
        a: 0.25
      });
      g.strokeStyle = rgba(pal.deep, 0.55);
      g.lineWidth = 2.2;
      g.stroke(p);
      g.beginPath();
      for (let i = 0; i < 34; i++) {
        const t = i / 33 * 8.2, r = 20 - t * 2.1;
        g.lineTo(25 + Math.cos(t + 2.4) * r, -133 + Math.sin(t + 2.4) * r * 0.95);
      }
      g.stroke();
      g.strokeStyle = rgba(pal.light, 0.85);
      g.lineWidth = 3.4;
      g.beginPath();
      g.arc(25, -132, 28, 3.3, 5.4);
      g.stroke();
      g.restore();
    }
    g.restore();
  }
  function outside(g, L) {
    const { x, y, w, h } = L.win, R = rng(12), k = L.k, O = L.opp;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    const sky = g.createLinearGradient(0, y, 0, y + h * 0.8);
    sky.addColorStop(0, "#9fd6dc");
    sky.addColorStop(1, "#f7f0cf");
    g.fillStyle = sky;
    g.fillRect(x, y, w, h);
    brushed(g, rr(x, y, w, h, 0), 0.3, 0.1, 2);
    const hx = O.x - 62 * k, hw = O.w + 124 * k;
    gouache(g, rr(hx, y - 20, hw, h, 0), "#f2b8a6", {
      near: ["#f8ccb8", "#e9a596", "#fbd9c2"],
      n: 60,
      box: [hx, y, hw, h],
      R,
      w: 26 * k,
      len: 160 * k,
      a: 0.3,
      tex: 0.35
    });
    g.fillStyle = "rgba(255,240,205,.5)";
    g.fillRect(hx, y - 20, 9 * k, h);
    for (const S of [0, 1]) {
      const sx = S ? O.x + O.w + 5 * k : O.x - 43 * k, p = rr(sx, O.y - 3 * k, 38 * k, O.h + 8 * k, 2);
      gouache(g, p, S ? "#3f8f8f" : "#58a9a3", { tex: 0.4 });
      g.strokeStyle = "rgba(20,60,70,.5)";
      g.lineWidth = 1.5 * k;
      for (let i = 1; i < 15; i++) {
        g.beginPath();
        g.moveTo(sx + 5 * k, O.y + i * O.h / 15);
        g.lineTo(sx + 33 * k, O.y + i * O.h / 15);
        g.stroke();
      }
    }
    gouache(g, rr(O.x - 5 * k, O.y - 5 * k, O.w + 10 * k, O.h + 10 * k, 1), "#fdf6e2", { tex: 0.2 });
    g.save();
    g.beginPath();
    g.rect(O.x, O.y, O.w, O.h);
    g.clip();
    gouache(g, rr(O.x, O.y, O.w, O.h, 0), "#e9c04e", {
      near: ["#f2d067", "#dcae3e"],
      n: 40,
      box: [O.x, O.y, O.w, O.h],
      R,
      w: 20 * k,
      len: 120 * k,
      a: 0.3,
      tex: 0.35
    });
    g.fillStyle = "rgba(255,246,205,.5)";
    for (let i = 0; i < O.w / (16 * k); i++) g.fillRect(O.x + i * 16 * k, O.y, 5 * k, O.floor - O.y);
    const sh = g.createLinearGradient(0, O.y, 0, O.y + 46 * k);
    sh.addColorStop(0, "rgba(120,70,60,.5)");
    sh.addColorStop(1, "rgba(120,70,60,0)");
    g.fillStyle = sh;
    g.fillRect(O.x, O.y, O.w, 46 * k);
    gouache(g, rr(O.x, O.floor, O.w, O.h, 0), "#a7698a", {
      near: ["#b87a98", "#94597b"],
      n: 20,
      box: [O.x, O.floor, O.w, O.h],
      R,
      w: 8 * k,
      len: 140 * k,
      a: 0.4
    });
    g.fillStyle = "#fbf0d8";
    g.fillRect(O.x, O.floor - 5 * k, O.w, 5 * k);
    {
      const [a, b, c, d] = L.foe.beam;
      g.fillStyle = "#ffe9a4";
      g.fill(quad(a, b, c, d));
      brushed(g, quad(a, b, c, d), 0.3);
    }
    couch(g, L.foe.couch.x, L.foe.couch.y, L.foe.couch.w, PAL.theirs, 0.4);
    shelf(g, L.foe.shelf.x, L.foe.shelf.y, L.foe.shelf.w, k * 0.6);
    g.restore();
    const gy = L.hedge.y + L.hedge.h * 0.4;
    gouache(g, rr(x, gy, w, h, 0), "#a9c964", {
      near: ["#c7db7c", "#8fb556", "#d9e58c"],
      n: 50,
      box: [x, gy, w, y + h - gy],
      R,
      w: 14 * k,
      len: 60 * k,
      a: 0.5,
      tex: 0.3
    });
    for (let i = 0; i < w / (22 * k); i++) {
      const X = x + R() * w, Y = gy + 26 * k + R() * (y + h - gy - 30 * k), c = ["#fff6e6", "#f07f95", "#f7cf52", "#fff6e6", "#b48ad6"][i % 5];
      g.strokeStyle = "#6d9a4c";
      g.lineWidth = 1.3 * k;
      g.beginPath();
      g.moveTo(X, Y);
      g.lineTo(X + 1, Y + 12 * k);
      g.stroke();
      g.fillStyle = c;
      for (let j = 0; j < 5; j++) {
        g.beginPath();
        g.arc(X + Math.cos(j * 1.26) * 3 * k, Y + Math.sin(j * 1.26) * 3 * k, 2.4 * k, 0, TAU);
        g.fill();
      }
    }
    const hz = g.createLinearGradient(0, y + h - 40 * k, 0, y + h);
    hz.addColorStop(0, "rgba(255,248,210,0)");
    hz.addColorStop(1, "rgba(255,248,210,.55)");
    g.fillStyle = hz;
    g.fillRect(x, y + h - 40 * k, w, 40 * k);
    g.restore();
  }
  function paintHedge(L, dpr) {
    const { win, hedge, k } = L, pad = 34 * k, w = win.w, h = hedge.h + pad;
    const c = canvas(w * dpr, h * dpr), g = brushOf(c), R = rng(21);
    g.scale(dpr, dpr);
    const bush = (bx, by, r2, tones) => {
      gouache(g, pathOf(furry(ell(bx, by, r2 * 1.16, r2 * 0.74, 0, 60), 9 * k, 13 * k, R, 0.5)), tones[2], { tex: 0.4 });
      g.fillStyle = rgba(tones[3], 0.7);
      g.fill(pathOf(furry(ell(bx + r2 * 0.16, by + r2 * 0.24, r2 * 0.9, r2 * 0.48, 0, 40), 7 * k, 11 * k, R, 0.5)));
      for (let i = 0; i < r2 * 2.6 / k; i++) {
        const a = R() * TAU, q = Math.sqrt(R()) * r2, X = bx + Math.cos(a) * q * 1.25, Y = by + Math.sin(a) * q * 0.8, l = (7 + R() * 9) * k;
        const shade = clamp((Y - by) / r2 * 0.5 + 0.5) * 0.7 + clamp((X - bx) / r2 * 0.5 + 0.5) * 0.3 + (R() - 0.5) * 0.35;
        g.fillStyle = tones[clamp(Math.floor(shade * tones.length), 0, tones.length - 1)];
        g.fill(leafPath(X, Y, l, l * 0.3, R() * TAU));
      }
    };
    const light = ["#d3e07c", "#a5c660", "#7aa850", "#558a54"], deep = ["#b9d886", "#7fb474", "#4f8f6c", "#3c7565"];
    const r = hedge.h * 0.62, n = Math.ceil(w / (r * 1.5));
    for (let i = 0; i <= n; i++) bush(w * i / n, pad * 0.7 + r * 0.8, r * (i === 0 || i === n ? 1.25 : 0.9 + R() * 0.2), i % 2 ? light : deep);
    return c;
  }
  function windowFrame(g, L) {
    const { x, y, w, h } = L.win, k = L.k, d = 17 * k;
    const wood = (p2, c, a = 0) => gouache(g, p2, c, { tex: 0.35, ang: a });
    wood(quad([x - d, y - d], [x + w + d, y - d], [x + w, y], [x, y]), "#9cbcb0");
    wood(quad([x - d, y - d], [x, y], [x, y + h], [x - d, y + h + d]), "#86a9a2", 1.57);
    wood(quad([x + w + d, y - d], [x + w, y], [x + w, y + h], [x + w + d, y + h + d]), "#fff4d2", 1.57);
    g.strokeStyle = "rgba(30,60,70,.35)";
    g.lineWidth = 1.4 * k;
    g.strokeRect(x, y, w, h);
    const s = L.sill, p = quad([x - d, y + h - 2 * k], [x + w + d, y + h - 2 * k], [s.x + s.w, s.y + s.h * 0.5], [s.x, s.y + s.h * 0.5]);
    wood(p, "#fff3cd");
    wood(rr(s.x, s.y + s.h * 0.5, s.w, s.h * 0.55, 3 * k), "#c8d9c6");
    g.fillStyle = "rgba(255,255,255,.7)";
    g.fillRect(s.x, s.y + s.h * 0.5, s.w, 2.4 * k);
    g.fillStyle = "rgba(20,45,60,.38)";
    g.fill(
      quad(
        [s.x + 14 * k, s.y + s.h * 1.05],
        [s.x + s.w, s.y + s.h * 1.05],
        [s.x + s.w - 8 * k, s.y + s.h * 1.05 + 13 * k],
        [s.x + 40 * k, s.y + s.h * 1.05 + 13 * k]
      )
    );
  }
  function plant(g, x, y, s) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.lineCap = "round";
    const f = [[-0.5, 250], [-1.05, 215], [0.1, 285], [-1.5, 160], [0.55, 220], [-0.2, 200], [-0.8, 290], [0.9, 150]];
    for (const [a, l] of f) {
      const ex = Math.sin(a) * l, ey = -60 - Math.cos(a) * l, mx = Math.sin(a * 0.5) * l * 0.5, my = -60 - l * 0.62;
      g.strokeStyle = "#2f6b4c";
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(0, -60);
      g.quadraticCurveTo(mx, my, ex, ey);
      g.stroke();
      const n = 12;
      for (let i = 3; i <= n; i++) {
        const t = i / n, X = (1 - t) ** 2 * 0 + 2 * t * (1 - t) * mx + t * t * ex, Y = (1 - t) ** 2 * -60 + 2 * t * (1 - t) * my + t * t * ey, d = Math.atan2(ey - my, ex - mx) * t + Math.atan2(my + 60, mx) * (1 - t), len = 58 * Math.sin(0.5 + t * 2.3) + 12;
        for (const S of [-1, 1]) {
          g.fillStyle = S < 0 ? ["#86c07a", "#6cb06f"][i % 2] : ["#3f8a5e", "#347653"][i % 2];
          g.fill(leafPath(X, Y, len, 7.5, d + S * 0.95));
        }
      }
    }
    const pot = pathOf([[-44, -72], [44, -72], [33, 0], [-33, 0]]);
    gouache(g, pot, "#e9e2d0", { tex: 0.4 });
    g.save();
    g.clip(pot);
    g.fillStyle = "#4d7fc0";
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.moveTo(-50 + i * 12, -46);
      g.lineTo(-44 + i * 12, -34);
      g.lineTo(-38 + i * 12, -46);
      g.lineTo(-44 + i * 12, -58);
      g.fill();
    }
    g.fillStyle = "rgba(80,60,120,.3)";
    g.fillRect(12, -80, 60, 90);
    g.restore();
    gouache(g, rr(-49, -82, 98, 15, 4), "#f6f0de", { tex: 0.3 });
    g.restore();
  }
  function shelf(g, x, y, w, k) {
    gouache(g, rr(x - w / 2, y, w, 10 * k, 2), "#e9dcc0", { tex: 0.4 });
    g.fillStyle = "rgba(15,35,50,.35)";
    g.fill(quad([x - w / 2 + 6 * k, y + 10 * k], [x + w / 2, y + 10 * k], [x + w / 2 + 10 * k, y + 22 * k], [x - w / 2 + 24 * k, y + 22 * k]));
    g.strokeStyle = "#c9b98f";
    g.lineWidth = 4 * k;
    for (const S of [-1, 1]) {
      g.beginPath();
      g.moveTo(x + S * w * 0.34, y + 10 * k);
      g.quadraticCurveTo(x + S * w * 0.34, y + 26 * k, x + S * w * 0.2, y + 10 * k);
      g.stroke();
    }
  }
  function paintRoom(L, dpr) {
    const { W, H, k } = L, c = canvas(W * dpr, H * dpr), g = c.getContext("2d");
    g.scale(dpr, dpr);
    const R = rng(41), w = L.win;
    const wall = rr(0, 0, W, L.floor, 0);
    g.fillStyle = PAL.wall;
    g.fill(wall);
    let q = g.createRadialGradient(w.x + w.w * 0.55, w.y + w.h * 0.7, w.w * 0.3, w.x + w.w * 0.55, w.y + w.h * 0.6, w.w * 1.05);
    q.addColorStop(0, rgba(PAL.wallLit, 0.95));
    q.addColorStop(0.6, rgba(PAL.wallLit, 0.1));
    q.addColorStop(1, rgba(PAL.wallDark, 0.75));
    g.fillStyle = q;
    g.fill(wall);
    wallpaper(g, [-30, L.phone ? L.sill.y - 12 : -10, W + 60, L.floor], R, PAL, L.paper);
    brushed(g, wall, 0.26, 1.5, 1.4);
    q = g.createLinearGradient(0, 0, 0, L.floor);
    q.addColorStop(0, "rgba(15,35,60,.35)");
    q.addColorStop(0.35, "rgba(15,35,60,0)");
    g.fillStyle = q;
    g.fill(wall);
    outside(g, L);
    windowFrame(g, L);
    for (const { x, y, w: cw, h: ch } of L.curtains) {
      q = g.createLinearGradient(x - cw * 0.3, 0, x + cw * 1.35, 0);
      q.addColorStop(0, "rgba(12,30,50,0)");
      q.addColorStop(0.35, "rgba(12,30,50,.42)");
      q.addColorStop(0.8, "rgba(12,30,50,.42)");
      q.addColorStop(1, "rgba(12,30,50,0)");
      g.fillStyle = q;
      g.fillRect(x - cw * 0.3, y, cw * 1.65, ch * 1.02);
    }
    const s = L.skirt;
    gouache(g, rr(-5, L.floor - s, W + 10, s, 0), "#8fb5a6", { tex: 0.35 });
    g.fillStyle = "rgba(255,250,220,.35)";
    g.fillRect(0, L.floor - s, W, 2 * k);
    g.fillStyle = "rgba(20,40,60,.35)";
    g.fillRect(0, L.floor - 3 * k, W, 3 * k);
    const fl = new Path2D();
    fl.rect(0, L.floor, W, H);
    g.save();
    g.clip(fl);
    boards(g, L, PAL.floor, PAL.floorLine, rng(2));
    q = g.createLinearGradient(0, L.floor, 0, L.floor + 60 * k);
    q.addColorStop(0, "rgba(40,20,60,.42)");
    q.addColorStop(1, "rgba(40,20,60,0)");
    g.fillStyle = q;
    g.fillRect(0, L.floor, W, 60 * k);
    g.restore();
    const [a, b, d, e] = L.you.beam, at = (u, v) => {
      const t = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], z = [lerp(e[0], d[0], u), lerp(e[1], d[1], u)];
      return [lerp(t[0], z[0], v), lerp(t[1], z[1], v)];
    };
    const panes = new Path2D();
    for (const [u0, u1] of [[0, 0.485], [0.515, 1]])
      for (const [v0, v1] of [[0, 0.4], [0.45, 1]])
        panes.addPath(quad(at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)));
    g.save();
    g.globalAlpha = 0.22;
    g.fillStyle = "#ffdc9c";
    g.fill(quad(at(-0.03, -0.02), at(1.03, -0.02), at(1.05, 1.04), at(-0.05, 1.04)));
    g.restore();
    g.save();
    g.clip(fl);
    g.clip(panes);
    boards(g, L, PAL.lit, PAL.litLine, rng(2));
    g.restore();
    g.save();
    g.globalCompositeOperation = "screen";
    q = g.createLinearGradient(0, w.y + w.h, 0, d[1]);
    q.addColorStop(0, "rgba(255,232,160,.34)");
    q.addColorStop(1, "rgba(255,232,160,.05)");
    g.fillStyle = q;
    g.fill(quad([w.x + w.w * 0.16, L.sill.y + L.sill.h], [w.x + w.w * 0.8, L.sill.y + L.sill.h], b, d, e, a));
    g.restore();
    if (L.plant) plant(g, ...L.plant);
    couch(g, L.you.couch.x, L.you.couch.y, L.you.couch.w, PAL.couch);
    shelf(g, L.you.shelf.x, L.you.shelf.y, L.you.shelf.w, k);
    q = g.createRadialGradient(W * 0.46, H * 0.42, Math.min(W, H) * 0.5, W * 0.46, H * 0.45, Math.max(W, H) * 0.68);
    q.addColorStop(0, "rgba(25,15,60,0)");
    q.addColorStop(1, "rgba(25,15,60,.42)");
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
    return c;
  }
  var FACE = ["#.....#", "##...##", "#######", "#.###.#", "#######", "###.###", ".#####."];
  var FISH = [".........", "..###...#", ".#####.##", "##.#####.", ".#####.##", "..###...#", "........."];
  var CHART = FACE.map((f, i) => f + "..." + FISH[i] + "...");
  function paintLap(L, dpr) {
    const { W, H } = L, top = L.lap.y, c = canvas(W * dpr, (H - top + 60) * dpr), g = c.getContext("2d");
    g.scale(dpr, dpr);
    g.translate(0, 60 - top);
    const R = rng(8), [sw, sh] = L.lap.stitch, edge2 = (x) => edgeAt(L.lap, x);
    const outline = new Path2D();
    outline.moveTo(-10, H + 10);
    for (let x = -10; x <= W + 10; x += 8) outline.lineTo(x, edge2(x));
    outline.lineTo(W + 10, H + 10);
    g.save();
    g.shadowColor = "rgba(25,12,55,.55)";
    g.shadowBlur = 26 * dpr;
    g.shadowOffsetY = -5 * dpr;
    g.fillStyle = PAL.knitDark;
    g.fill(outline);
    g.restore();
    g.save();
    g.clip(outline);
    const rows = Math.ceil((H - top + 40) / sh), cols = Math.ceil(W / sw) + 1;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = i * sw, y = edge2(x) + j * sh + 1;
        if (y > H + 10) continue;
        let col = PAL.knit;
        if (j < 3) col = j === 1 ? PAL.knitRed : PAL.knitPale;
        else if (j > 5 && j < 13) col = CHART[j - 6][i % 22] === "#" ? mix(PAL.knit, PAL.knitPale, 0.38) : PAL.knit;
        else if (j === 14) col = i % 2 ? PAL.knitRed : PAL.knitPale;
        else if (j === 15) col = PAL.knitRed;
        else if (j > 16) col = (i + (j % 12 < 6 ? 0 : 4)) % 8 === 0 && j % 6 === 1 ? PAL.knitPale : PAL.knit;
        const n = (R() - 0.5) * 0.16;
        col = n > 0 ? mix(col, "#ffffff", n) : mix(col, "#1f2a60", -n * 1.4);
        g.fillStyle = col;
        g.beginPath();
        g.ellipse(x - sw * 0.23, y, sw * 0.33, sh * 0.68, -0.5, 0, TAU);
        g.fill();
        g.fillStyle = mix(col, "#1c2458", 0.17);
        g.beginPath();
        g.ellipse(x + sw * 0.23, y, sw * 0.33, sh * 0.68, 0.5, 0, TAU);
        g.fill();
        g.fillStyle = "rgba(255,255,255,.16)";
        g.beginPath();
        g.ellipse(x - sw * 0.28, y - sh * 0.16, sw * 0.13, sh * 0.4, -0.5, 0, TAU);
        g.fill();
      }
    for (const [fx, fw, al] of L.lap.folds) {
      const q2 = g.createLinearGradient(fx - fw, 0, fx + fw, 0);
      q2.addColorStop(0, "rgba(20,18,70,0)");
      q2.addColorStop(0.5, `rgba(20,18,70,${al})`);
      q2.addColorStop(0.56, `rgba(255,255,255,${al * 0.3})`);
      q2.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = q2;
      g.fillRect(fx - fw, top - 60, fw * 2, H);
    }
    const q = g.createLinearGradient(0, top, 0, H);
    q.addColorStop(0, "rgba(255,240,190,.16)");
    q.addColorStop(0.35, "rgba(255,240,190,0)");
    q.addColorStop(1, "rgba(18,14,64,.5)");
    g.fillStyle = q;
    g.fillRect(0, top - 60, W, H);
    g.restore();
    return c;
  }
  function paintCurtain(w, h, px, flip) {
    const c = canvas(w * px, h * px), g = c.getContext("2d");
    g.scale(px, px);
    if (flip) {
      g.translate(w, 0);
      g.scale(-1, 1);
    }
    const n = 6;
    for (let i = 0; i < n; i++) {
      const a = i / n * w, b = (i + 1.25) / n * w, m = h * (0.972 - i % 2 * 0.014), p = new Path2D();
      p.moveTo(a, 0);
      p.lineTo(b, 0);
      p.quadraticCurveTo(b - w * 0.02, h * 0.5, b + w * 0.03, m);
      p.quadraticCurveTo((a + b) / 2, h * 1.02, a - w * 0.01, m);
      p.closePath();
      const q = g.createLinearGradient(a, 0, b, 0);
      q.addColorStop(0, "#fff6dd");
      q.addColorStop(0.45, "#fbdcc8");
      q.addColorStop(1, "#dba9b4");
      g.fillStyle = q;
      g.fill(p);
      brushed(g, p, 0.35, 1.57, 0.8);
      g.save();
      g.clip(p);
      for (let y = 12; y < h; y += w * 0.24)
        for (let j = 0; j < 2; j++) {
          g.fillStyle = "rgba(201,54,84,.62)";
          g.beginPath();
          g.ellipse(a + (b - a) * (0.28 + j * 0.5), y + (j + i % 2) * w * 0.12, w * 0.022, w * 0.03, 0, 0, TAU);
          g.fill();
        }
      g.restore();
    }
    return c;
  }

  // src/table/games/cats/paint/signs.ts
  var KIB = (() => {
    const R = rng(77);
    return Array.from({ length: 260 }, () => [R(), R(), R(), R()]);
  })();
  function kibble(g, x, y, s, i) {
    const c = ["#c98a4e", "#e0a866", "#b26f45", "#dc7f5f", "#efc37f"][i % 5];
    g.save();
    g.translate(x, y);
    g.rotate(KIB[i % 260][3] * 6.28);
    g.scale(s, s);
    g.fillStyle = "rgba(70,35,40,.55)";
    g.beginPath();
    g.ellipse(0.7, 0.9, 5.6, 3.6, 0, 0, TAU);
    g.moveTo(-3, 0);
    g.lineTo(-8.4, -3.4);
    g.lineTo(-8, 4.6);
    g.fill();
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(0, 0, 5.4, 3.3, 0, 0, TAU);
    g.moveTo(-3, 0);
    g.lineTo(-8.6, -3.6);
    g.lineTo(-8.2, 3.6);
    g.fill();
    g.fillStyle = "rgba(255,240,200,.5)";
    g.beginPath();
    g.ellipse(1, -1.2, 2.6, 1, 0, 0, TAU);
    g.fill();
    g.restore();
  }
  function bowl(g, x, y, w, fill, sick) {
    const k = w / 150;
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.fillStyle = "rgba(35,20,60,.42)";
    g.beginPath();
    g.ellipse(10, 0, 82, 13, 0, 0, TAU);
    g.fill();
    const rim = -52, m = Math.min(1.5, fill), top = m * 34;
    g.fillStyle = PAL.enamelDark;
    g.beginPath();
    g.ellipse(0, rim, 74, 15, 0, 0, TAU);
    g.fill();
    g.fillStyle = "#e9eef4";
    g.beginPath();
    g.ellipse(0, rim, 69, 12.4, 0, 0, TAU);
    g.fill();
    if (fill > 0) {
      const n = Math.round(30 + 80 * m);
      g.save();
      const pile = [];
      for (let i = 0; i < n; i++) {
        const [a, b, c] = KIB[i], r = Math.sqrt(a), th = b * TAU, px = Math.cos(th) * r * 62, h = (1 - r * r) * top;
        pile.push([px, rim + Math.sin(th) * r * 9 - h * (0.35 + c * 0.65), i]);
      }
      g.fillStyle = "#7d4a3c";
      g.beginPath();
      g.ellipse(0, rim, 65, 11, 0, 0, TAU);
      g.fill();
      g.beginPath();
      g.moveTo(-60, rim);
      g.quadraticCurveTo(-22, rim - top * 1.55, 0, rim - top * 0.96);
      g.quadraticCurveTo(22, rim - top * 1.55, 60, rim);
      g.fill();
      pile.sort((p, q) => p[1] - q[1]);
      for (const [px, py, i] of pile) kibble(g, px, py, 1, i);
      g.restore();
    }
    const body = pathOf([
      ...ell(0, rim, 74, 15, 0, 40).slice(0, 21).reverse(),
      [-74, rim],
      [-60, -6],
      ...ell(0, -7, 60, 11, 0, 40).slice(0, 21).reverse(),
      [60, -6],
      [74, rim]
    ]);
    gouache(g, body, sick ? "#6f8f35" : PAL.enamel, { tex: 0.4 });
    g.save();
    g.clip(body);
    g.fillStyle = sick ? "rgba(40,60,20,.4)" : rgba(PAL.enamelDark, 0.55);
    g.beginPath();
    g.moveTo(34, -60);
    g.quadraticCurveTo(40, -20, 20, 8);
    g.lineTo(90, 8);
    g.lineTo(90, -60);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.35)";
    g.beginPath();
    g.moveTo(-64, -44);
    g.quadraticCurveTo(-56, -14, -46, -2);
    g.lineTo(-52, -2);
    g.quadraticCurveTo(-66, -20, -70, -44);
    g.fill();
    g.restore();
    g.strokeStyle = "#f2f5f8";
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(0, rim, 73, 14.6, 0, 0.02, Math.PI - 0.02);
    g.stroke();
    g.restore();
  }
  function yarn(g, x, y, r, on) {
    g.save();
    g.translate(x, y);
    g.fillStyle = "rgba(15,10,50,.4)";
    g.beginPath();
    g.ellipse(r * 0.1, r * 0.92, r * 1.05, r * 0.24, 0, 0, TAU);
    g.fill();
    const p = new Path2D();
    p.arc(0, 0, r, 0, TAU);
    const col = on ? "#e2607a" : "#8f86a8";
    g.fillStyle = mix(col, "#2a1846", 0.3);
    g.fill(p);
    g.save();
    g.clip(p);
    g.lineCap = "round";
    for (const [a2, n] of [[0.5, 9], [-0.9, 8], [1.5, 7]]) {
      g.save();
      g.rotate(a2);
      for (let i = -n; i <= n; i++) {
        const u = i / n;
        g.strokeStyle = mix(col, i % 2 ? "#ffffff" : "#5a1d46", i % 2 ? 0.22 : 0.12);
        g.lineWidth = r * 0.13;
        g.beginPath();
        g.ellipse(0, u * r * 0.5, r * 1.02, r * 0.62, 0, Math.PI * (1.12 + 0.1 * Math.abs(u)), Math.PI * (1.88 - 0.1 * Math.abs(u)));
        g.stroke();
      }
      g.restore();
    }
    const q = g.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.1);
    q.addColorStop(0, "rgba(255,255,255,.35)");
    q.addColorStop(0.5, "rgba(255,255,255,0)");
    q.addColorStop(1, "rgba(40,10,60,.5)");
    g.fillStyle = q;
    g.fillRect(-r, -r, r * 2, r * 2);
    g.restore();
    g.strokeStyle = "rgba(25,12,55,.35)";
    g.lineWidth = r * 0.2;
    const A = new Path2D();
    A.arc(0, 0, r * 0.52, -0.2, Math.PI * 1.32, false);
    g.save();
    g.translate(r * 0.05, r * 0.07);
    g.stroke(A);
    g.restore();
    g.strokeStyle = "#fff6e4";
    g.lineWidth = r * 0.17;
    g.stroke(A);
    const a = Math.PI * 1.32, hx = Math.cos(a) * r * 0.52, hy = Math.sin(a) * r * 0.52;
    g.fillStyle = "#fff6e4";
    g.save();
    g.translate(hx, hy);
    g.rotate(a + Math.PI / 2);
    g.beginPath();
    g.moveTo(r * 0.42, 0);
    g.lineTo(-r * 0.06, -r * 0.3);
    g.lineTo(-r * 0.06, r * 0.3);
    g.fill();
    g.restore();
    g.restore();
  }
  function clock(g, x, y, r, round, on) {
    g.save();
    g.translate(x, y);
    g.fillStyle = "rgba(15,10,50,.4)";
    g.beginPath();
    g.ellipse(r * 0.1, r * 1.12, r * 1.08, r * 0.24, 0, 0, TAU);
    g.fill();
    for (const S of [-1, 1]) {
      g.save();
      g.rotate(S * 0.62);
      g.fillStyle = "#d9a93f";
      g.beginPath();
      g.arc(0, -r * 1.12, r * 0.36, Math.PI, 0);
      g.fill();
      g.fillStyle = "#f7dc86";
      g.beginPath();
      g.arc(-r * 0.06, -r * 1.14, r * 0.24, Math.PI, 0);
      g.fill();
      g.restore();
      g.save();
      g.rotate(S * 0.5);
      g.fillStyle = "#7a5a2a";
      g.fillRect(-r * 0.07, r * 0.85, r * 0.14, r * 0.35);
      g.restore();
    }
    g.fillStyle = "#7a5a2a";
    g.fillRect(-r * 0.06, -r * 1.36, r * 0.12, r * 0.4);
    const d = new Path2D();
    d.arc(0, 0, r, 0, TAU);
    gouache(g, d, on ? "#3f9c8c" : "#7d8aa0", { tex: 0.35 });
    const f = new Path2D();
    f.arc(0, 0, r * 0.83, 0, TAU);
    gouache(g, f, "#fdf6e4", { tex: 0.2 });
    const a0 = -Math.PI / 2, A = (i) => a0 + i / 10 * TAU;
    g.fillStyle = "rgba(247,207,82,.6)";
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, r * 0.8, a0, A(round));
    g.fill();
    for (let i = 0; i < 10; i++) {
      const p = A(i);
      g.fillStyle = i <= round && i ? "#c93654" : INK;
      g.beginPath();
      g.arc(Math.cos(p) * r * 0.66, Math.sin(p) * r * 0.66, i % 5 ? r * 0.055 : r * 0.095, 0, TAU);
      g.fill();
    }
    g.strokeStyle = INK;
    g.lineWidth = r * 0.1;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(-Math.cos(A(round)) * r * 0.14, -Math.sin(A(round)) * r * 0.14);
    g.lineTo(Math.cos(A(round)) * r * 0.52, Math.sin(A(round)) * r * 0.52);
    g.stroke();
    g.fillStyle = "#c93654";
    g.beginPath();
    g.arc(0, 0, r * 0.1, 0, TAU);
    g.fill();
    g.restore();
  }
  function basket(g, x, y, w, full) {
    const k = w / 170;
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.fillStyle = "rgba(15,10,50,.42)";
    g.beginPath();
    g.ellipse(6, 0, 92, 15, 0, 0, TAU);
    g.fill();
    g.fillStyle = "#6b4636";
    g.beginPath();
    g.ellipse(0, -62, 80, 20, 0, 0, TAU);
    g.fill();
    g.fillStyle = "#f2e6d0";
    g.beginPath();
    g.ellipse(0, -60, 72, 16, 0, 0, TAU);
    g.fill();
    const br = 0, back = (cx, cy, rx, ry, c, c2, flip) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(cx, cy, rx, ry + br, 0, Math.PI, 0);
      g.lineTo(cx + rx, cy + 12);
      g.lineTo(cx - rx, cy + 12);
      g.fill();
      g.strokeStyle = c2;
      g.lineWidth = 5;
      for (let i = -1; i < 2; i++) {
        g.beginPath();
        g.moveTo(cx + i * rx * 0.36, cy - (ry + br) * Math.sqrt(1 - (i * 0.36) ** 2));
        g.quadraticCurveTo(cx + i * rx * 0.36 + 4 * flip, cy - ry * 0.6, cx + i * rx * 0.38 + 2, cy - ry * 0.32);
        g.stroke();
      }
    };
    if (full) back(-26, -58, 44, 34, "#d88f4c", "#b4662d", 1);
    if (full) back(34, -58, 38, 26, "#5b5f78", "#474a62", -1);
    g.fillStyle = "#d88f4c";
    if (full) for (const S of [-1, 1]) {
      g.beginPath();
      g.moveTo(-40 + S * 15 - 7, -84 - br);
      g.lineTo(-40 + S * 18, -106 - br);
      g.lineTo(-40 + S * 15 + 9, -80 - br);
      g.fill();
    }
    const b = pathOf([
      ...ell(0, -62, 82, 20, 0, 40).slice(0, 21).reverse(),
      [-82, -62],
      [-68, -8],
      ...ell(0, -9, 68, 14, 0, 40).slice(0, 21).reverse(),
      [68, -8],
      [82, -62]
    ]);
    gouache(g, b, "#c79a62", { tex: 0.4 });
    g.save();
    g.clip(b);
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 17; i++) {
        g.fillStyle = (i + j) % 2 ? "#a87545" : "#dcb57e";
        g.beginPath();
        g.ellipse(-84 + i * 10.6, -52 + j * 9.6 + 14 * Math.sqrt(Math.max(0, 1 - ((-84 + i * 10.6) / 84) ** 2)), 6.4, 4, 0, 0, TAU);
        g.fill();
      }
    g.fillStyle = "rgba(50,25,60,.3)";
    g.fillRect(24, -90, 90, 110);
    g.restore();
    g.strokeStyle = "#e6c391";
    g.lineWidth = 7;
    g.beginPath();
    g.ellipse(0, -61, 81, 20, 0, 0.02, Math.PI - 0.02);
    g.stroke();
    g.strokeStyle = "#a87545";
    g.lineWidth = 2;
    g.setLineDash([6, 7]);
    g.beginPath();
    g.ellipse(0, -61, 81, 20, 0, 0.02, Math.PI - 0.02);
    g.stroke();
    g.setLineDash([]);
    g.save();
    g.translate(44, -18);
    g.rotate(-0.1);
    g.fillStyle = "rgba(25,12,55,.3)";
    g.fill(rr(-24, -13, 52, 31, 4));
    const p = rr(-26, -16, 52, 31, 4);
    gouache(g, p, "#fbf3dd", { tex: 0.3 });
    g.restore();
    g.restore();
  }
  function sun(g, x, y, r) {
    g.save();
    g.translate(x, y);
    g.scale(r / 50, r / 50);
    g.fillStyle = "#f7a93a";
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, l = i % 2 ? 46 : 52;
      g.beginPath();
      g.moveTo(Math.cos(a - 0.17) * 30, Math.sin(a - 0.17) * 30);
      g.lineTo(Math.cos(a) * l, Math.sin(a) * l);
      g.lineTo(Math.cos(a + 0.17) * 30, Math.sin(a + 0.17) * 30);
      g.fill();
    }
    gouache(g, pathOf(ell(0, 0, 31, 31, 0, 50)), "#ffd447", { tex: 0.4, near: ["#ffe58a", "#fbb93c"], n: 14, box: [-30, -30, 60, 60], R: rng(3), w: 8, len: 30, a: 0.35 });
    g.strokeStyle = "rgba(255,250,215,.85)";
    g.lineWidth = 4;
    g.lineCap = "round";
    g.beginPath();
    g.arc(0, 0, 23, 3.4, 4.7);
    g.stroke();
    g.restore();
  }
  function blanket(g, x, y, s) {
    const R = rng(15);
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.lineCap = "round";
    g.strokeStyle = "#3a3350";
    g.lineWidth = 11;
    g.stroke(pathOf(curve([[34, -5], [56, -2], [68, -14], [64, -32]], false), false));
    const p = pathOf(curve([
      [-52, 3],
      [-50, -22],
      [-38, -52],
      [-33, -78],
      [-33, -104],
      [-14, -92],
      [0, -95],
      [15, -92],
      [34, -105],
      [33, -78],
      [40, -50],
      [50, -22],
      [54, 3],
      [26, 7],
      [2, 4],
      [-26, 7]
    ]));
    gouache(g, p, "#e8dcc2", { tex: 0.35, near: ["#f6eedb", "#d5c4a4"], n: 22, box: [-55, -105, 112, 112], R, w: 9, len: 60, a: 0.3, ang: 1.4 });
    g.save();
    g.clip(p);
    for (let i = 0; i < 8; i++) {
      g.strokeStyle = ["#c93654", "#4d68b8", "#e9b64a"][i % 3];
      g.globalAlpha = 0.82;
      g.lineWidth = i % 3 ? 3.4 : 6;
      const yy = -96 + i * 15;
      g.beginPath();
      g.moveTo(-60, yy + 12);
      g.quadraticCurveTo(0, yy - 5, 60, yy + 12);
      g.stroke();
    }
    g.globalAlpha = 1;
    g.fillStyle = "rgba(60,35,80,.26)";
    g.fill(pathOf(curve([[12, -92], [36, -108], [58, -30], [60, 10], [22, 10], [30, -40]])));
    g.strokeStyle = "rgba(80,50,80,.4)";
    g.lineWidth = 2.4;
    for (const [a, b, c, d] of [[-18, -70, -34, 2], [8, -66, 4, 3], [24, -60, 32, 2]]) {
      g.beginPath();
      g.moveTo(a, b);
      g.quadraticCurveTo((a + c) / 2 + 5, (b + d) / 2, c, d);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = "#fbf3dd";
    g.lineWidth = 2;
    for (let i = 0; i < 17; i++) {
      const X = -50 + i * 6.4;
      g.beginPath();
      g.moveTo(X, 3 + Math.sin(i * 0.8) * 2);
      g.lineTo(X + (R() - 0.5) * 3, 11);
      g.stroke();
    }
    g.restore();
  }
  function drape(g, x, y, s) {
    const R = rng(16);
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    const p = pathOf(curve([[-54, 4], [-50, -20], [-36, -44], [-14, -40], [2, -32], [18, -41], [38, -44], [50, -20], [56, 4], [26, 8], [2, 5], [-26, 8]]));
    gouache(g, p, "#e8dcc2", { tex: 0.35, near: ["#f6eedb", "#d5c4a4"], n: 14, box: [-55, -46, 112, 54], R, w: 9, len: 50, a: 0.3, ang: 1.4 });
    g.save();
    g.clip(p);
    for (let i = 0; i < 4; i++) {
      g.strokeStyle = ["#c93654", "#4d68b8", "#e9b64a"][i % 3];
      g.globalAlpha = 0.82;
      g.lineWidth = i % 3 ? 3.4 : 6;
      g.beginPath();
      g.moveTo(-60, -34 + i * 14);
      g.quadraticCurveTo(0, -14 + i * 14, 60, -34 + i * 14);
      g.stroke();
    }
    g.restore();
    g.restore();
  }
  function dust(g, x, y, r) {
    const R = rng(31);
    g.save();
    g.translate(x, y);
    g.scale(r / 100, r / 100);
    for (const [a, l, col] of [[0.4, 96, "#3a3350"], [2.5, 92, "#d88f4c"], [4.1, 90, "#3a3350"], [5.4, 98, "#d88f4c"]]) {
      g.strokeStyle = col;
      g.lineWidth = 15;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(Math.cos(a + 0.4) * l * 0.6, Math.sin(a + 0.4) * l * 0.6, Math.cos(a) * l, Math.sin(a) * l);
      g.stroke();
    }
    for (let i = 0; i < 13; i++) {
      const a = i / 13 * TAU, q = 48 + R() * 14;
      gouache(g, pathOf(furry(ell(Math.cos(a) * q, Math.sin(a) * q * 0.82, 30, 27, 0, 30), 4, 12, R, 0.3)), i % 2 ? "#f6ecd6" : "#e6d6ba", { tex: 0.3 });
    }
    gouache(g, pathOf(ell(0, 0, 58, 48, 0, 40)), "#fbf4e2", { tex: 0.3 });
    g.strokeStyle = "#8a7a90";
    g.lineWidth = 4;
    for (const [a, b] of [[-30, -14], [16, 16], [22, -22], [-16, 20]]) {
      g.beginPath();
      for (let i = 0; i < 22; i++) g.lineTo(a + Math.cos(i * 0.62) * i * 0.7, b + Math.sin(i * 0.62) * i * 0.7);
      g.stroke();
    }
    g.fillStyle = "#e04b72";
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3 + 0.5, X = Math.cos(a) * 92, Y = Math.sin(a) * 78, S = new Path2D();
      for (let j = 0; j < 10; j++) S.lineTo(X + Math.cos(j * TAU / 10) * (j % 2 ? 4 : 11), Y + Math.sin(j * TAU / 10) * (j % 2 ? 4 : 11));
      g.fill(S);
    }
    g.restore();
  }
  var SIGN_BOX = {
    couch: [-60, -62, 120, 72],
    sunbeam: [-54, -54, 108, 108],
    bowl: [-60, -74, 120, 92],
    sick: [-60, -74, 120, 92],
    yarn: [-50, -50, 100, 100],
    "yarn-off": [-50, -50, 100, 100],
    clock: [-56, -68, 112, 124],
    "clock-off": [-56, -68, 112, 124],
    basket: [-88, -112, 176, 130],
    "basket-empty": [-88, -112, 176, 130],
    blanket: [-60, -114, 138, 130],
    drape: [-60, -52, 122, 66],
    dust: [-108, -104, 216, 208]
  };
  function paintSign(name, px, n = 0) {
    const [x, y, w, h] = SIGN_BOX[name], c = canvas(w * px, h * px), g = brushOf(c);
    g.scale(px, px);
    g.translate(-x, -y);
    if (name === "couch") couch(g, -57, 6, 114, PAL.couch);
    else if (name === "sunbeam") sun(g, 0, 0, 52);
    else if (name === "bowl" || name === "sick") bowl(g, -2, 8, 104, name === "sick" ? 1.3 : 0.75, name === "sick");
    else if (name.startsWith("yarn")) yarn(g, 0, 0, 42, name === "yarn");
    else if (name.startsWith("clock")) clock(g, 0, 0, 44, n, name === "clock");
    else if (name.startsWith("basket")) basket(g, 0, 0, 170, name === "basket");
    else if (name === "blanket") blanket(g, 0, 0, 1);
    else if (name === "drape") drape(g, 0, 0, 1);
    else dust(g, 0, 0, 100);
    return c;
  }
  var BOWL_BOX = [-92, -112, 184, 130];
  function paintBowl(px, fill, sick) {
    const [x, y, w, h] = BOWL_BOX, c = canvas(w * px, h * px), g = brushOf(c);
    g.scale(px, px);
    g.translate(-x, -y);
    bowl(g, 0, 0, 150, fill, sick);
    return c;
  }

  // src/table/games/cats/paint/jobs.ts
  function paint(job) {
    switch (job.what) {
      case "cat": {
        const { tail, body, open, shut } = paintCat(job.key, job.pose, job.px, job.mood);
        return { tail, body, open, ...shut === open ? {} : { shut } };
      }
      case "room":
        return { body: paintRoom(job.at, job.px) };
      case "hedge":
        return { body: paintHedge(job.at, job.px) };
      case "lap":
        return { body: paintLap(job.at, job.px) };
      case "curtain":
        return { body: paintCurtain(job.w, job.h, job.px, job.flip) };
      case "bowl":
        return { body: paintBowl(job.px, job.fill, job.sick) };
      case "sign":
        return { body: paintSign(job.name, job.px, job.n) };
    }
  }
  return __toCommonJS(jobs_exports);
})();
