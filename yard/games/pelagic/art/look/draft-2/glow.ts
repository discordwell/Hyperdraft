import { random } from "./forms.ts";
import { type Brush, canvas, type Place, type Spark, theme } from "./water.ts";

// The tip of a light, its lime body, the green fringe scattered in the water.
export function plume(c: Brush, x: number, y: number, radius: number, core: number, mat = false) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, core > .012 ? "#fcffcb" : "#c0f34ddd");
  g.addColorStop(core, "#f5ffb9ed");
  g.addColorStop(.083, "#b6f03cca");
  g.addColorStop(.245, "#a8ed38a1");
  g.addColorStop(.4, "#94de3564");
  g.addColorStop(.57, mat ? "#6dc45445" : "#63c25a45");
  g.addColorStop(1, "#63c25a00");
  c.fillStyle = g;
  c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}
export function plankton(place: Place, w: number, h: number) {
  const rand = random(8617), dots: Spark[] = [], white = theme(place).white;
  const plain = place === "bottom" || place === "boss";
  for (let i = 0; i < (white ? place === "canyon" ? 2140 : 1070 : plain ? 740 : 220); i++) {
    const y = place === "canyon" ? 1 - rand() ** 1.64 : rand(), x = rand();
    if (place === "canyon" && (x < .19 + y * .21 || x > .96 - y * .21) && rand() < .9) continue;
    if (!white && y > .4 && y < .78 && rand() < .74) continue;
    const size = white
      ? place === "canyon" ? (.71 + rand() ** 5 * 3.16) * (1.19 - .64 * y) : .74 + rand() ** 7 * 5.7
      : .43 + rand() ** 3 * 2;
    const lit = plain && y > .17 && y < .46 && rand() < .64;
    dots.push([x * w, y * h, size * h / 940, white && i % 7 ? .37 + .62 * rand() : lit ? .89 : 0]);
  }
  return dots;
}
export function snow(c: Brush, dots: Spark[], t: number, place: Place) {
  const h = c.canvas.height, dark = theme(place).white, canyon = place === "canyon";
  for (const [x, y, r, s] of dots) {
    const b = (y + t * (3 + r * 4)) % h, a = x + Math.sin(y + t) * 3;
    c.fillStyle = "#faf7eaa0";
    if (s) {
      const q = b / h, soft = dark && !canyon && q > .374 && q < .845;
      c.globalAlpha = (soft ? .78 : 1) * s * (.89 + .11 * Math.sin(t * 1.56 + x));
      if (dark) {
        const depth = canyon ? 1.2 - .69 * q : 1;
        plume(c, a, b, (canyon ? 8.7 : soft ? 6.6 : 6.3) * r * depth, r > .003 * h ? .042 : .003);
        if (soft) continue;
        c.fillStyle = r < .003 * h ? "#b6f03c" : "#f6ffb6";
      } else c.fillStyle = "#ceff6d";
    }
    c.globalAlpha = s || 1;
    c.beginPath();
    c.ellipse(a, b, r * .77, r, 1.2, 0, 6.284);
    c.fill();
  }
  c.globalAlpha = 1;
}
// Cache fixed emitters at quarter resolution. A single blended layer pulses over the plate.
export function glowLayer(w: number, h: number, place: Place, fixed: Spark[], solo = false) {
  const layer = canvas(Math.ceil(w / 4), Math.ceil(h / 4)), veil = canvas(layer.canvas.width, layer.canvas.height);
  const plain = place === "bottom" || place === "boss";
  function bloom(c: Brush, points: Spark[], moving = false) {
    c.save();
    c.scale(.25, .25);
    for (const [x, y, r, s] of points) {
      if (!s || !r || (place === "blue" && s <= .38)) continue;
      const size = r / h;
      const radius = Math.min(
        size > .015 ? .235 * h : h * (plain ? .078 : .097),
        r * (plain && !moving ? 14.25 : place === "blue" ? 15.35 : 11.4) * s,
      );
      c.globalAlpha = Math.min(1, s * (size < .002 ? .6 : plain && !moving ? .49 : 1));
      plume(c, x, y, radius, size > .014 ? .067 : size > .003 ? .033 : .004, plain);
    }
    // Pinpoints on colonies sit in front of their overlapping pools of scattered light.
    if (!moving) {
      for (const [x, y, r, s] of points) {
        if (r < .00045 * h || (place === "blue" && s <= .38)) continue;
        c.globalAlpha = Math.min(1, s);
        c.fillStyle = r > .002 * h ? "#fbffc1" : "#cdff53";
        c.beginPath();
        // Separate the warm beads on the bells from the shared green haze.
        const bead = place === "sparks" && s === .94;
        c.arc(x, y, Math.max(1.8, r * (bead ? 1.27 : .64)), 0, 6.284);
        c.fill();
      }
    }
    c.restore();
  }
  bloom(layer, fixed);
  return {
    canvas: veil.canvas,
    pulse(t: number, lights: Spark[]) {
      if (!lights.length) {
        // A static school pulses as one. Reuse the composed bitmap while
        // the browser modulates its opacity over the live snow.
        if (t === 0) veil.drawImage(layer.canvas, 0, 0);
        veil.canvas.style.opacity = String(.94 + .06 * Math.cos(t * 2));
        return;
      }
      veil.clearRect(0, 0, veil.canvas.width, veil.canvas.height);
      veil.globalAlpha = .94 + .06 * Math.cos(t * 2);
      veil.drawImage(layer.canvas, 0, 0);
      bloom(veil, lights, true);
      if (solo && lights.length) {
        // Taper the transparent spill to nothing before a specimen cutout ends.
        veil.save();
        veil.globalCompositeOperation = "destination-in";
        const { width, height } = veil.canvas;
        for (const [endX, endY] of [[width, 0], [0, height]] as const) {
          const envelope = veil.createLinearGradient(0, 0, endX, endY);
          envelope.addColorStop(0, "#ffffff00");
          envelope.addColorStop(.048, "#ffffff");
          envelope.addColorStop(.952, "#ffffff");
          envelope.addColorStop(1, "#ffffff00");
          veil.fillStyle = envelope;
          veil.fillRect(0, 0, width, height);
        }
        veil.restore();
        veil.canvas.style.opacity = "0.42";
      }
    },
  };
}

// Taper the rays in small, unequal bundles like the starbursts in
// luminous fish plates. At fighting height leave just the palest strokes.
function burst(c: Brush, x: number, y: number, inner: number, length: number, alpha: number) {
  const rand = random(812);
  c.save();
  c.translate(x, y);
  c.globalAlpha = alpha;
  const n = Math.min(139, Math.ceil(17 + length * .79));
  for (let i = 0; i < n; i++) {
    const u = 6.283 * (i + .51 * rand()) / n, a = Math.cos(u), b = Math.sin(u);
    const r = inner * (.87 + rand() * .32), d = inner + length * (.14 + .86 * rand() ** 2);
    const width = Math.max(.32, Math.min(1.53, length * .029)) * (.5 + rand());
    c.beginPath();
    c.moveTo(a * r - b * width, b * r + a * width);
    c.lineTo(a * d, b * d);
    c.lineTo(a * r + b * width, b * r - a * width);
    c.fillStyle = i % 5 ? "#fbffda" : "#bded5c";
    c.fill();
  }
  c.restore();
}

export function radiance(c: Brush, points: Spark[], place: Place, behind: boolean, specimen = false) {
  const h = c.canvas.height;
  c.save();
  for (const [x, y, r, s] of points) {
    const faint = y > h * .393 && y < h * .824 && !specimen;
    if (place === "blue" && s <= .38) {
      if (behind) {
        if (s === .38) {
          c.globalAlpha = .47;
          plume(c, x - r * 6, y + r * 2, Math.min(.126 * h, r * 32), .005);
        } else if (s === .24) {
          c.globalAlpha = .14;
          plume(c, x, y + r, Math.min(.11 * h, r * 32), .003);
        }
      } else {
        if (s === .38 && r > h * .0013) burst(c, x, y, r, Math.min(h * .082, r * 10.6), faint ? .18 : .79);
        c.globalAlpha = .49;
        plume(c, x, y, r * 3.4, .093);
        c.globalAlpha = 1;
        c.beginPath();
        c.arc(x, y, Math.max(r * .59, .56), 0, 6.284);
        c.fillStyle = "#f8ffc3";
        c.fill();
      }
    } else if (!behind) {
      if (place === "sparks" && s === .94) burst(c, x, y, r, 9.5 * r, .63);
      if ((s === 1.42 || place === "canyon") && r > h * .011) {
        burst(c, x, y, r * .94, Math.min(3.16 * r, .91 * x - r), .94);
      }
    }
  }
  c.restore();
}
