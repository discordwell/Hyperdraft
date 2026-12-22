// The paper of the chart: the depths of real water in flat tints with a line between them, soundings, and a rose.

import { dealt, seedOf } from "./shapes.ts";

const PAPERS = [
  { tints: ["#e9e2d2", "#cfd8cb", "#b3c9c0", "#9bb8b1", "#86a7a2"], line: [74, 110, 106], ink: "#33524f" },
  { tints: ["#ddd6cb", "#bcc4be", "#9cb0ad", "#829b9c", "#6d878b"], line: [58, 84, 90], ink: "#22393f" },
  { tints: ["#d9cbc6", "#b9aaac", "#998f99", "#7d7888", "#676476"], line: [70, 48, 66], ink: "#35202f" },
] as const;

/** Draws the chart of an act over a canvas of `w` by `h` CSS pixels. */
export function drawSea(canvas: HTMLCanvasElement, w: number, h: number, act: number, key: string, font: number): void {
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");
  if (g === null) return;
  const paper = PAPERS[(act - 1) % PAPERS.length] ?? PAPERS[0];
  const seed = seedOf(key);
  const lat = new Float32Array(4096);
  const r = dealt(key);
  for (let i = 0; i < 4096; i++) lat[i] = r();
  const at = (x: number, y: number): number => {
    const [xi, yi] = [Math.floor(x), Math.floor(y)];
    let [fx, fy] = [x - xi, y - yi];
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    const v = (a: number, b: number): number => lat[((a & 63) + ((b & 63) << 6)) & 4095] as number;
    const [a, b, c, d] = [v(xi, yi), v(xi + 1, yi), v(xi, yi + 1), v(xi + 1, yi + 1)];
    return a + (b - a) * fx + (c + (d - c) * fx - a - (b - a) * fx) * fy;
  };
  const unit = Math.max(w, h * 1.8) / 5.2;
  const off = seed % 40;
  const depth = (x: number, y: number): number => {
    const [u, v] = [x / unit + off, (y / unit) * 1.25 + off];
    const bend = at(u * 1.3 + 9, v * 1.3) * 0.9;
    return at(u + bend, v + bend * 0.6) * 0.62 + at(u * 2.3 + 7, v * 2.3) * 0.26 + at(u * 5.1, v * 5.1 + 3) * 0.12;
  };
  const tints = paper.tints.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number]);
  const img = g.createImageData(w, h);
  const rows = new Float32Array(w);
  for (let y = 0; y < h; y++) {
    let left = 0;
    for (let x = 0; x < w; x++) {
      const d = Math.min(0.999, Math.max(0, (depth(x, y) - 0.27) / 0.46)) * tints.length;
      const band = Math.floor(d);
      const [cr, cg, cb] = tints[band] as [number, number, number];
      const up = rows[x] as number;
      const edge = x > 0 && y > 0 && (band !== Math.floor(left) || band !== Math.floor(up));
      const k = edge ? 0.42 : 0;
      const wash = (d - band) * -7;
      const i = (y * w + x) * 4;
      img.data[i] = cr + wash + (paper.line[0] - cr) * k;
      img.data[i + 1] = cg + wash + (paper.line[1] - cg) * k;
      img.data[i + 2] = cb + wash + (paper.line[2] - cb) * k;
      img.data[i + 3] = 255;
      left = d;
      rows[x] = d;
    }
  }
  g.putImageData(img, 0, 0);
  // Soundings; none under the bar and the sentence at the head of the chart.
  g.fillStyle = paper.ink;
  g.textAlign = "center";
  g.font = `italic ${font}px "Averia Serif", serif`;
  const step = font * 7.5;
  for (let y = step * 0.7; y < h; y += step) for (let x = step * 0.6; x < w; x += step) {
    const [px, py] = [x + (r() - 0.5) * step * 0.8, y + (r() - 0.5) * step * 0.8];
    if (py < font * 9.5) continue;
    g.globalAlpha = 0.34;
    g.fillText(String(Math.round(3 + (Math.max(0, depth(px, py) - 0.2) * 150) ** 1.12)), px, py);
  }
  // Lines of bearing from a rose in the corner.
  const [cx, cy, R] = [w * 0.07, h * 0.78, Math.min(w, h) * 0.1];
  g.strokeStyle = paper.ink;
  g.lineWidth = 1;
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    g.globalAlpha = i % 2 === 0 ? 0.13 : 0.07;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    g.lineTo(cx + Math.cos(a) * w * 1.2, cy + Math.sin(a) * w * 1.2);
    g.stroke();
  }
  g.globalAlpha = 0.4;
  for (const q of [1, 0.93, 0.6]) {
    g.beginPath();
    g.arc(cx, cy, R * q, 0, 7);
    g.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const long = i % 4 === 0 ? 0.92 : i % 2 === 0 ? 0.6 : 0.4;
    for (const side of [1, -1]) {
      g.globalAlpha = side === 1 ? 0.5 : 0.2;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a + side * 0.2) * R * 0.16, cy + Math.sin(a + side * 0.2) * R * 0.16);
      g.lineTo(cx + Math.cos(a) * R * long, cy + Math.sin(a) * R * long);
      g.fill();
    }
  }
  g.globalAlpha = 1;
}
