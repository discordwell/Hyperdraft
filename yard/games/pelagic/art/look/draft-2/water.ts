import { random } from "./forms.ts";
export type Place = "blue" | "sparks" | "bottom" | "boss" | "shelf" | "canyon" | "route";
export type Theme = { wash: string[]; mist: number[]; white: boolean };
export function theme(place: Place): Theme {
  const white = place === "sparks" || place === "canyon";
  if (white) return { white, wash: ["#645f70", "#554f60", "#433f4d"], mist: [87, 81, 98] };
  if (place === "bottom" || place === "boss") {
    return { white, wash: ["#6f6a79", "#938c9a", "#bbb4be"], mist: [146, 140, 155] };
  }
  if (place === "shelf") return { white, wash: ["#f2f1e6", "#c6d0c7", "#474f50"], mist: [186, 192, 181] };
  return { white, wash: ["#b4bfb6", "#929e95", "#5e6862"], mist: [153, 165, 155] };
}
export type Brush = CanvasRenderingContext2D;
export function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d")!;
}
export function spot(c: Brush, x: number, y: number, r: number, col: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, col.slice(0, 7) + "00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export function water(c: Brush, place: Place) {
  const { width: w, height: h } = c.canvas, { wash, white } = theme(place), rand = random(713);
  const plain = place === "bottom" || place === "boss";
  const grad = c.createLinearGradient(0, 0, 0, h);
  wash.forEach((a, i) => grad.addColorStop(i * .5, a));
  if (place === "shelf") grad.addColorStop(.696, "#8a9890");
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);
  spot(c, w * .55, h * .33, w * .56, white ? "#aba1ba32" : plain ? "#d1c9d62f" : "#eeeece44");
  c.save();
  c.scale(w / 1920, h / 1080);
  if (!white && !plain) {
    // Fan the sun into bundles of individually ruled lines.
    for (let j = 0; j < 21; j++) {
      const x = rand() * 2350 - 410, k = (x - 1410) * .41 - 283;
      const n = 8 + rand() ** 2 * 110;
      const beam = c.createLinearGradient(0, 0, 0, 680 + rand() * 311);
      beam.addColorStop(0, j % 5 === 0 ? "#5b626132" : "#faf9e873");
      beam.addColorStop(
        .48,
        place === "shelf" ? j % 5 === 0 ? "#49555335" : "#ffffec70" : j % 5 === 0 ? "#5b626109" : "#fefbe912",
      );
      beam.addColorStop(1, "#eeefdc00");
      c.strokeStyle = beam;
      for (let i = 0; i < n; i++) {
        const a = i * 2.5 + rand();
        c.lineWidth = rand() ** 3 * 3.2 + .45;
        c.beginPath();
        c.moveTo(x + a, 0);
        c.lineTo(x + a * 1.28 + k, 1011);
        c.stroke();
      }
    }
    for (let i = 0; i < 610; i++) {
      const x = rand() * 2050 - 115, y = rand() ** 2 * 211;
      c.strokeStyle = i % 3 ? "#fffeec61" : "#53595838";
      c.lineWidth = .35 + rand() * 1.1;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 38, y + rand() * 5, x + rand() * 185, y - 5 * rand());
      c.stroke();
    }
  }
  // Wavy parallel water lines. They break off into little burrs at the edges.
  for (let j = 0; j < 274; j++) {
    const y = j * 4.2, quiet = y > 394 && y < 900;
    if (quiet && j % 3) continue;
    c.lineWidth = .57 + rand() * .63;
    c.strokeStyle = white ? "#c0b6d6" : j % 4 ? "#44454e" : "#edeae4";
    c.globalAlpha = quiet ? .048 : rand() * .16 + .064;
    c.beginPath();
    for (let x = -50; x < 1990; x += 11) {
      const a = y + Math.sin(x * .008 + y * .01) * 2 + Math.sin(.03 * x - y * .013) * .73 + rand() * .57;
      if (rand() < .128) c.moveTo(x, a);
      else c.lineTo(x, a);
    }
    c.stroke();
  }
  c.globalAlpha = 1;
  if (white) {
    for (let j = 0; j < 18; j++) {
      const x = rand() * 2080, y = rand() * 880;
      spot(c, x, y, 84 + rand() * 285, j % 2 ? "#b9afce13" : "#443f531b");
    }
  }
  if (plain) {
    for (let j = 0; j < 6; j++) {
      const y = 355 + j * 63, depth = j * .13;
      c.fillStyle = ["#98929f", "#a39ba9", "#a9a2ae", "#afa9b6", "#b6afbd", "#c1b9c4"][j]!;
      c.beginPath();
      c.moveTo(-15, 1150);
      for (let x = -15; x <= 1960; x += 10) {
        c.lineTo(x, y + 19 * Math.sin(.006 * x + j * 2) + 24 * Math.cos(.003 * x + j) + rand() * 3);
      }
      c.lineTo(2000, 1150);
      c.fill();
      for (let k = 0; k < 310; k++) {
        const x = rand() * 1990 - 40, b = y + 49 + rand() * 151;
        c.fillStyle = k % 3 ? "#49455319" : "#fffdf631";
        c.fillRect(x, b, 2 + rand() * (9 + 61 * depth), .52 + rand());
      }
    }
  }
  if (plain) {
    // Long ripples in the silt, near enough to see the paired cuts.
    for (let i = 0; i < 752; i++) {
      const x = rand() * 2040 - 120, y = 455 + rand() * 654;
      const len = rand() ** 3 * 182 + 7;
      const strength = y < 890 ? .061 : .184;
      c.globalAlpha = strength * (.28 + rand() * .72);
      for (let j = 0; j < 2; j++) {
        c.beginPath();
        c.strokeStyle = j ? "#faf5ed" : "#555461";
        c.lineWidth = 1 + rand();
        c.moveTo(x, y + j * 2);
        c.quadraticCurveTo(x + len * .41, y + rand() * 5 + j * 2, x + len, y - 2 + j * 2);
        c.stroke();
      }
    }
  }
  c.restore();
  const data = c.getImageData(0, 0, w, h), a = data.data;
  for (let i = 0; i < a.length; i += 4) {
    const delta = (rand() + rand() - 1) * 6;
    for (let j = 0; j < 3; j++) a[i + j] = a[i + j]! + delta;
  }
  c.putImageData(data, 0, 0);
}
export type Spark = [number, number, number, number];

// Sediment in the foreground veils the bottom of each rib and the whale.
// The contact shadow ends beneath a broken lip of powder.
export function silt(c: Brush, x: number, y: number, width: number, depth: number) {
  const rand = random(7134);
  c.save();
  c.translate(x, y);
  c.scale(width / 1000, depth / 90);
  c.save();
  c.scale(1, .079);
  spot(c, 0, -112, 598, "#433e54a5");
  c.restore();
  c.beginPath();
  c.moveTo(-618, 90);
  for (let j = -61; j <= 61; j++) {
    c.lineTo(j * 10, 4 * Math.sin(j * .43) + rand() * 6 + 3 * Math.sin(j * .237));
  }
  c.lineTo(618, 90);
  c.save();
  c.clip();
  const fade = c.createLinearGradient(-610, 0, 610, 0);
  fade.addColorStop(0, "#aea8b400");
  fade.addColorStop(.079, "#aea8b4");
  fade.addColorStop(.92, "#aea8b4");
  fade.addColorStop(1, "#aea8b400");
  c.fillStyle = fade;
  c.fillRect(-610, -9, 1220, 58);
  for (let j = 49; j < 88; j++) {
    c.globalAlpha = (88 - j) / 39;
    c.fillRect(-610, j, 1220, 1.12);
  }
  c.restore();
  for (let j = 0; j < 57; j++) {
    const u = (rand() - .5) * 1020;
    c.save();
    c.translate(u, rand() * 35 - 31);
    c.scale(1, .24 + rand() * .38);
    spot(c, 0, 0, 26 + rand() * 97, j % 4 ? "#c6bfc94a" : "#9791a250");
    c.restore();
    c.fillStyle = j % 3 ? "#e6e2ec4b" : "#655f751d";
    c.fillRect(u, rand() * 39, 3 + rand() * 48, .7 + rand());
  }
  c.restore();
}
