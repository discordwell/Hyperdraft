import type { Brush } from "./water.ts";

export const ink = "#383641", paper = "#eeeae0", lime = "#b6f03c", pearl = "#c7c5ce", shade = "#87838e";
export const serif = '"Bitstream Charter","Liberation Serif","DejaVu Serif",serif';
export function at(c: Brush, x: number, y: number, scale = 1, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  c.lineCap = "round";
  c.lineJoin = "round";
}
export function word(
  c: Brush,
  s: string,
  x: number,
  y: number,
  size: number,
  font = "bold",
  color = ink,
  width = 1960,
) {
  c.save();
  c.fillStyle = color;
  c.font = font + " " + size + "px " + serif;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(s, x, y + size * .047, width);
  c.restore();
}
export function path(c: Brush, d: string, fill = "", weight = 1, color = ink) {
  const p = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (weight) {
    c.lineWidth = weight;
    c.strokeStyle = color;
    c.stroke(p);
  }
}
export function dot(c: Brush, x: number, y: number, r: number, fill = ink, weight = 0, color = ink) {
  c.beginPath();
  c.arc(x, y, r, 0, 6.284);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (weight) {
    c.strokeStyle = color;
    c.lineWidth = weight;
    c.stroke();
  }
}
export function rule(c: Brush, x: number, y: number, toX: number, toY: number, w = 1, color = ink) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(toX, toY);
  c.lineWidth = w;
  c.strokeStyle = color;
  c.stroke();
}
export function ticket(c: Brush, w: number, h: number, fill = paper, trim = 7, weight = 2) {
  const x = w / 2, y = h / 2, a = trim;
  path(c, `M${-x + a} ${-y}H${x - a}l${a} ${a}V${y - a}l${-a} ${a}H${-x + a}l${-a} ${-a}V${-y + a}Z`, fill, weight);
}
export function rings(c: Brush, r: number, count: number, color = ink) {
  for (let j = 0; j < count; j++) {
    const a = 6.283 * j / count, b = r - (j % 4 === 0 ? 6 : 3);
    rule(c, Math.cos(a) * b, Math.sin(a) * b, Math.cos(a) * r, Math.sin(a) * r, j % 4 === 0 ? 1.5 : .8, color);
  }
}
export function whorl(c: Brush, x: number, y: number, r: number) {
  at(c, x, y, r / 40);
  const spiral = (a: number) => [2.8 * Math.exp(.21 * a) * Math.cos(a), 2.8 * Math.exp(.21 * a) * Math.sin(a)] as const;
  c.beginPath();
  for (let a = 0; a <= 12.57; a += .026) c.lineTo(...spiral(a));
  c.strokeStyle = ink;
  c.lineWidth = 1.8;
  c.stroke();
  for (let j = 0; j < 56; j++) {
    const a = 12.55 - j * .148, [u, v] = spiral(a), [x1, y1] = spiral(a - 6.19);
    c.beginPath();
    c.moveTo(u, v);
    c.quadraticCurveTo(.79 * u - .26 * v, .79 * v + .26 * u, x1, y1);
    c.lineWidth = j % 4 === 0 ? 1.38 : .56;
    c.stroke();
  }
  c.restore();
}

export type Source = "Glow" | "Drift" | "Heat";
export type Intent = "Strike" | "Guard" | "Rise" | "Sting" | "Unknown";
export type Status = "Stung" | "Slimed" | "Inked" | "Hidden" | "Cold" | "Warm" | "Resting";
type Mark = Source | Intent | Status | "Block" | "Heart" | "Catch";
export function symbol(c: Brush, name: Mark, x: number, y: number, size: number, col = ink) {
  at(c, x, y, size / 40);
  const cut = (d: string, w = 2.6) => path(c, d, "", w, col), fill = (d: string) => path(c, d, col, 0);
  switch (name) {
    case "Glow":
      dot(c, 0, 0, 8, col);
      for (let j = 0; j < 10; j++) {
        const t = j * .628;
        dot(c, 15 * Math.sin(t), 15 * Math.cos(t), j % 2 ? 2 : 2.72, col);
      }
      break;
    case "Drift":
      for (
        const [a, b, r] of [[-10, -9, 4.4], [5, -12, 2], [10, 1, 4], [0, -1, 2.6], [-6, 8, 2.9], [2, 16, 2]] as const
      ) {
        dot(c, a, b, r, col);
        rule(c, a, b, a + 2, b - 5, 1, col);
      }
      break;
    case "Warm":
    case "Heat":
      for (let j = -1; j <= 1; j++) {
        at(c, j * 10, j === 0 ? 0 : 2, j === 0 ? 1 : .81);
        fill("M-2 18C9 8 -12 -3 4 -18C-3 -4 14 3 -2 18");
        c.restore();
      }
      break;
    case "Strike":
      fill("M-16 -12Q0 -20 14 -12Q10 8 -11 18Q-2 4 -6 -7L-16 -8Z");
      cut("M-13 -3Q-12 2 -17 11M15 0L3 15", 2);
      break;
    case "Guard":
      cut("M0 16C-10 8 -22 0 -14 -9Q0 -22 14 -9C22 0 10 8 0 16ZM0 -13V14M-9 -9L0 14L9 -9");
      break;
    case "Rise":
      fill("M-16 4L0 -14L16 4L0 -5ZM-16 15L0 -3L16 15L0 6Z");
      break;
    case "Stung":
    case "Sting":
      cut("M-14 -13C-7 -21 8 -8 0 0C-8 8 1 13 14 13M-13 -6L-9 -14L-3 -18M-8 1L0 4L5 -1M4 17L14 13L9 5");
      break;
    case "Unknown":
    case "Hidden":
      cut("M-16 -4Q0 12 16 -4M-12 0L-17 6M-6 4L-8 11M0 5V12M6 4L8 11M12 0L17 6");
      if (name === "Hidden") {
        cut("M-16 -4Q0 -14 16 -4");
        dot(c, 0, -3, 5, col);
      }
      break;
    case "Slimed":
      fill("M-2 -18C-3 -7 -16 3 -10 11C-3 23 13 14 11 5Q10 -2 -2 -18");
      break;
    case "Inked":
      for (let i = 0; i < 6; i++) dot(c, 9 * Math.sin(i * 2.4), 7 * Math.cos(i * 2.4), 8 - i * .5, col);
      dot(c, 12, -13, 2, col);
      break;
    case "Cold":
      // A curled, shivering body, with a tremor on either side.
      cut("M6 -6C-7 -21 -16 7 -2 10Q10 12 6 0Q2 -5 -2 1", 4.4);
      cut("M-15 -11L-19 -4L-15 1L-18 8M15 -8L19 -2L15 3L18 10", 2.9);
      break;
    case "Block":
      cut("M0 -16Q8 -10 15 -11C14 5 10 12 0 17C-10 12 -14 5 -15 -11Q-8 -10 0 -16Z");
      break;
    case "Heart":
      fill("M0 16C-32 -7 -10 -23 0 -10C11 -23 32 -7 0 16");
      break;
    case "Catch":
      fill("M-18 -8L-9 -2Q4 -15 18 -1Q4 13 -9 2L-18 9Z");
      dot(c, 9, -2, 2, paper);
      break;
    case "Resting":
      cut("M-16 4Q0 15 16 4M-13 11Q0 22 13 11");
      dot(c, 0, 1, 4, col);
      break;
  }
  c.restore();
}
export function source(c: Brush, s: Source, x: number, y: number, d: number, ready: boolean) {
  at(c, x, y, d / 48);
  dot(c, 0, 0, 23, paper, 1.7);
  dot(c, 0, 0, 20, ink);
  symbol(c, s, 0, 0, 40, ready ? lime : "#95919c");
  c.restore();
}
export function intent(c: Brush, s: Intent, n: number, x: number, y: number, scale = 1) {
  at(c, x, y, scale);
  ticket(c, 73, 38, paper, 9, 1.8);
  path(c, "M-6 19L0 25L6 19", ink, 1);
  symbol(c, s, -15, -1, 31);
  word(c, String(n), 14, 0, 23);
  c.restore();
}
export function chip(c: Brush, s: Status, x: number, y: number, d = 25) {
  at(c, x, y, d / 30);
  dot(c, 0, 0, 15, s === "Resting" ? ink : paper, 1.4);
  symbol(c, s, 0, 0, 24, s === "Resting" ? pearl : ink);
  c.restore();
}
