import { chart, type Kind, kinds, type Stop } from "./chart.ts";
import { heading } from "./hud.ts";
import { type Brush, spot } from "./water.ts";
import { at, dot, ink, lime, paper, path, rule, ticket, word } from "./print.ts";
import { keepsake } from "./keepsakes.ts";
import { design } from "./tableaux.ts";

function stop(c: Brush, name: Kind, x: number, y: number, r: number, shut = false, family = 0) {
  at(c, x, y, r / 34);
  const p = shut ? "#686871" : paper, l = shut ? "#66656b" : lime;
  if (name === "Fight" || name === "Hard fight") {
    const hard = name === "Hard fight";
    if (hard) {
      dot(c, 0, 0, 32, ink, 2, p);
      dot(c, 0, 0, 27, "", 1.45, p);
    } else {
      path(c, "M-40 14L-26 -12L-15 -21L12 -25L26 -12L41 14L14 19L1 16L-17 19Z", ink, 1);
      path(c, "M-38 10L-25 -15L10 -26L34 -8L15 -17L-14 -14Z", shut ? "#686871" : "#9c9da0", 1.5);
    }
    for (const s of [-1, 1]) {
      at(c, 0, 1, hard ? 1.15 : 1);
      c.scale(s, 1);
      path(c, "M2 6Q7 -3 21 -3Q12 12 2 6", l, 0);
      dot(c, 10.5, 3, 2.45, ink);
      c.restore();
    }
    // The family mark occupies the lintel over the eyes.
    if (family === 0) {
      path(c, "M-17 -4L-7 -14L0 -16L-9 -5Z", shut ? "#8a7377" : "#c9333c", 0);
      path(c, "M-7 -4L3 -14L10 -16L1 -5ZM5 -4L14 -14L19 -15L11 -5Z", p, 0);
    } else if (family === 1) {
      path(c, "M-13 -11Q-7 -24 12 -12H-13M-9 -12Q-3 -8 -8 -4M0 -12Q6 -9 0 -4M9 -12Q15 -8 10 -5", "", 2.6, p);
    } else path(c, "M-15 -14H-7L-10 -4ZM-5 -14H4L0 -5ZM7 -14H15L10 -4Z", p, 0);
  }
  if (name === "Unknown") {
    if (!shut) spot(c, 0, 0, 43, "#aeec4eaf");
    for (let j = 0; j < 12; j++) {
      c.rotate(.524);
      rule(c, 0, 12, 0, j % 2 === 0 ? 26 : 19, 2, ink);
    }
    dot(c, 0, 0, 9, l, 2.4);
    dot(c, -2, -2, 3, p);
  }
  if (name === "Shop" || name === "Rest" || name === "Treasure") {
    path(c, "M-36 15L-22 4Q-8 2 6 -1L31 8L38 16L22 21H-23Z", p, 2);
    for (let j = 0; j < 12; j++) rule(c, j * 4 - 24, 13, j * 4 - 28, 18, .93);
  }
  if (name === "Rest") {
    path(c, "M-34 10L-26 -9L-17 -18L0 -23L19 -19L33 -1L38 11Z", p, 2);
    path(c, "M-26 11L-12 -8L6 -11L27 11Z", ink, 1);
    if (!shut) spot(c, 0, 6, 26, "#b6f03cdc");
    path(c, "M-15 8Q2 1 16 9Z", l, 1);
    for (let j = 0; j < 6; j++) rule(c, -25 + j * 4, -7 - j * 2, -18 + j * 4, -11 - j * 2);
  }
  if (name === "Shop") {
    for (const k of [-1, 1]) {
      at(c, 13 * k, k * 4 - 6, .8, -.08 * k);
      c.scale(k, 1);
      path(c, "M-2 1C4 -24 33 -8 29 7Q28 13 19 14L24 8C23 3 15 -3 -2 1Z", p, 2);
      path(
        c,
        "M-2 -4Q-14 -27 -24 -19M-3 -6Q-15 -17 -21 -9M14 -11L11 -1L6 7M21 -8L17 0L11 9M26 -4L22 5M29 2L24 8",
        "",
        1.55,
      );
      dot(c, 4, -5, 2.7);
      c.restore();
    }
  }
  if (name === "Treasure") {
    path(c, "M-20 8V-11A20 18 0 0 1 20 -11V8Z", p, 2);
    path(c, "M-13 6V-10A13 13 0 0 1 13 -10V6Z", ink, 1);
    if (!shut) { for (let j = -1; j <= 1; j++) keepsake(c, "Shell", j * 15, 7 + j * j * 5, 23); }
  }
  if (name === "Boss") {
    path(c, "M-43 -2L-12 -4L1 -7L12 -21L9 -6L30 -1L40 -10L36 0L40 10L30 2L6 6L8 13L0 6L-11 3Z", ink, 1.3);
  }
  c.restore();
}

// Follow the seam, then drop through a fissure to the next shelf.
function channel(c: Brush, site: Stop, next: Stop) {
  const { x, y } = site, dx = next.x - x, dy = next.y - y;
  const taken = site.taken && next.taken, dark = site.shut || next.shut;
  const bend = dx < 0 ? -1 : 1;
  const knots = [[0, 0], [.17, .28], [.56, .48], [.69, .71], [1, 1]];
  const pts = knots.map(([u, v], i) => [x + dx * u! + (i % 2 ? 9 * bend : 0), y + v! * dy] as const);
  const d = "M" + pts.map((a) => a.join(" ")).join(" L");
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  path(c, d, "", dark ? 5.6 : taken ? 10 : site.here ? 7 : 5.5, dark || taken ? "#44424b" : "#55535b9a");
  if (!dark) {
    path(c, d, "", taken ? 4 : site.here ? 4.8 : 3.24, taken ? "#85b24b" : site.here ? "#faf6ed" : "#e6e1dcc9");
    if (taken) {
      for (let j = 0; j < pts.length - 1; j++) {
        const [u, v] = pts[j]!, [a, b] = pts[j + 1]!, n = Math.ceil(Math.hypot(a - u, b - v) / 16);
        for (let m = 0; m < n; m++) {
          const x0 = u + (a - u) * m / n, y0 = v + (b - v) * m / n;
          spot(c, x0, y0, 24, "#b6f03cd8");
          dot(c, x0, y0, 5.6, lime, 1.22);
          dot(c, x0, y0, 2.43, "#f4ffc0");
        }
      }
    }
  }
  c.restore();
}
export function run(c: Brush) {
  const { width: w, height: h } = c.canvas;
  const sx = w / 1920, sy = h / 1080, k = Math.min(1.13 * sx, sy);
  c.save();
  c.scale(sx, sy);
  // Sunlight stops at the last overhang. The whale is lost below it.
  const g = c.createLinearGradient(0, 676, 0, 1080);
  g.addColorStop(0, "#39384200");
  g.addColorStop(.59, "#39384247");
  g.addColorStop(1, "#39384287");
  c.fillStyle = g;
  c.fillRect(0, 676, 1920, 404);
  chart.forEach((row, index) =>
    row.forEach((site) => {
      for (const i of site.exits) channel(c, site, chart[index + 1]![i]!);
    })
  );
  c.restore();
  for (const site of chart.flat()) {
    const { x, y, kind, shut, family } = site;
    if (site.here || kind === "Boss") {
      spot(c, x * sx, y * sy, (site.here ? 89 : 177) * k, site.here ? "#adff38e5" : "#e0e7bfac");
      continue;
    }
    if (site.choice) spot(c, x * sx, y * sy, 57 * k, "#f8f6edbb");
    stop(c, kind, x * sx, y * sy, (kind === "Hard fight" ? 34 : site.choice ? 36 : 32) * k, shut, family);
  }
}
export function routeKey(c: Brush) {
  const d = design(c.canvas.width, c.canvas.height);
  at(c, d.left, d.top, d.scale);
  heading(c, "route", d.width);
  const u = Math.min(1, d.width / 1220);
  at(c, d.width * .879, d.height * .474, u);
  ticket(c, 206, 421, paper, 16, 2.7);

  word(c, "The slope", 0, -171, 28);
  rule(c, -72, -145, 72, -145);
  dot(c, 0, -145, 3);
  kinds.forEach((v, i) => {
    stop(c, v, -57, i * 46 - 114, 21);
    word(c, v, 28, i * 46 - 114, 18.5, "normal");
  });
  c.restore();
  c.restore();
}
