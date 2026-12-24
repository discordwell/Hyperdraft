// The sea chart an act is travelled on, painted once for each act of each run: land with its depth lines, soundings, a
// compass and its rays, and the frame. The stops and the courses between them are drawn over it (road/chart.tsx), and
// the land keeps clear of them.

export const CHART = {
  sea: "#08192e", shallow: ["#0a2039", "#0d2947", "#123455"], contour: "#2b5677", land: "#1c2b39", high: "#263848", coast: "#a9cbdc", ink: "#8fb4c9", faint: "#5d86a1",
  pale: "#dcebf2", warm: "#ffc766", glow: "255, 190, 98", night: "4, 11, 24", danger: "#f19a86",
} as const;

/** Each act's own water and land: the harbour's sea green, the choir's blue, the sound's wine dark. Shrunk to a stamp the three are still told apart. */
const WATERS: Readonly<Record<number, Partial<Record<"sea" | "contour" | "land" | "coast" | "ink" | "faint", string>> & { readonly shallow?: readonly [string, string, string] }>> = {
  1: { sea: "#06262d", shallow: ["#0a343a", "#0f454a", "#16595c"], contour: "#2f7f80", land: "#24362f", coast: "#b4e0d2", ink: "#93c7bd", faint: "#5b9891" },
  2: { sea: "#0c1a4a", shallow: ["#13245e", "#1b3076", "#253f92"], contour: "#4763b8", land: "#232c56", coast: "#bccbfb", ink: "#9db1ec", faint: "#6a80c4" },
  3: { sea: "#260c30", shallow: ["#35123f", "#471a50", "#5a2362"], contour: "#8a4488", land: "#36203a", coast: "#ecbfdc", ink: "#cf9cc4", faint: "#9a6a98" },
};

/** The act's own place names, set by hand clear of the string of lights, the title, the key and the lantern's line. */
export const PLACES: Readonly<Record<number, readonly { readonly text: string; readonly x: number; readonly y: number; readonly turn?: number }[]>> = {
  1: [{ text: "Saltgate", x: 1330, y: 104 }, { text: "The Teeth", x: 940, y: 106, turn: -2 }, { text: "Old Slip", x: 1100, y: 862 }],
  2: [{ text: "St. Brine", x: 900, y: 106 }, { text: "The Sunken Nave", x: 1196, y: 862, turn: 1 }, { text: "Bell Rock", x: 1290, y: 104 }],
  3: [{ text: "No bottom found", x: 1100, y: 862 }, { text: "The Quiet", x: 900, y: 106 }, { text: "Ice", x: 1290, y: 104 }],
};

export type Point = { readonly x: number; readonly y: number };

/** A small seeded roll in [0, 1), so a chart is the same whenever it is drawn. */
export function rolls(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

const f = (n: number): string => n.toFixed(1);
const path = (points: readonly Point[], close = true): string => `M${points.map(p => `${f(p.x)} ${f(p.y)}`).join("L")}${close ? "Z" : ""}`;

/** A coast: a line broken in the middle again and again, each break smaller. */
function rough(points: readonly Point[], roll: () => number, by: number, times: number, close = true): Point[] {
  let line = [...points];
  for (let t = 0; t < times; t++, by *= 0.55) {
    line = line.flatMap((p, i) => {
      const q = line[i + 1] ?? (close ? line[0]! : null);
      if (q === null) return [p];
      const dx = q.x - p.x, dy = q.y - p.y, long = Math.hypot(dx, dy) || 1, off = (roll() - 0.5) * by;
      return long < 5 ? [p] : [p, { x: (p.x + q.x) / 2 - (dy / long) * off, y: (p.y + q.y) / 2 + (dx / long) * off }];
    });
  }
  return line;
}

const away = (p: Point, from: readonly Point[]): number => from.reduce((least, q) => Math.min(least, Math.hypot(p.x - q.x, p.y - q.y)), Infinity);

type Ink = { readonly ink: string; readonly sea: string };
/** The act's land, each piece as its own coast: the long shores above and below, the beacon's headland, then the islands. */
export function landOf(act: number, w: number, h: number, keep: readonly Point[], beacon: Point, seed: number, roll: () => number): Point[][] {
  const land: Point[][] = [];
  // The long coasts above and below, as far out as the courses let them come.
  for (const side of [0, 1]) {
    const edge = side === 0 ? -30 : h + 30;
    const shore: Point[] = [];
    const deep = act === 3 ? 26 : act === 2 ? 52 : 74;
    for (let x = -40; x <= w + 60; x += 56) {
      const want = 34 + deep * (0.5 + 0.5 * Math.sin(x / (170 + 40 * side) + seed + side * 2.2)) + roll() * 26;
      let y = side === 0 ? want : h - want;
      while (away({ x, y }, keep) < 78 && Math.abs(y - edge) > 34) y += side === 0 ? -6 : 6;
      shore.push({ x, y });
    }
    land.push(rough([...shore, { x: w + 60, y: edge }, { x: -40, y: edge }], roll, 22, 3));
  }
  // The headland its beacon stands on.
  const b = beacon;
  land.push(rough([{ x: b.x - 74, y: b.y + 26 }, { x: b.x - 38, y: b.y - 6 }, { x: b.x + 30, y: b.y - 22 }, { x: b.x + 74, y: b.y - 74 }, { x: w + 60, y: b.y - 150 }, { x: w + 60, y: b.y + 250 }, { x: b.x + 96, y: b.y + 156 }, { x: b.x + 26, y: b.y + 92 }, { x: b.x - 46, y: b.y + 78 }], roll, 30, 4));
  // Islands, where there is water to spare.
  const isles = act === 3 ? 7 : act === 2 ? 15 : 10;
  for (let tries = 0, n = 0; tries < 900 && n < isles; tries++) {
    const at = { x: 90 + roll() * (w - 330), y: 90 + roll() * (h - 180) };
    const room = Math.min(away(at, keep) - 50, away(at, land.flat()) - 34);
    if (room < 13) continue;
    const r = Math.min(room, (act === 2 ? 26 : 46) * (0.45 + roll()));
    if (r < 9) continue;
    const long = 0.55 + roll() * 0.4, turn = roll() * Math.PI;
    land.push(rough(Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2, d = r * (0.72 + roll() * 0.28), x = Math.cos(a) * d, y = Math.sin(a) * d * long;
      return { x: at.x + x * Math.cos(turn) - y * Math.sin(turn), y: at.y + x * Math.sin(turn) + y * Math.cos(turn) };
    }), roll, r * 0.5, 3));
    n++;
  }
  return land;
}

export const landRolls = (act: number, seed: number): (() => number) => rolls(seed * 31 + act * 977);
export function chartArt(act: number, seed: number, w: number, h: number, keep: readonly Point[], beacon: Point): string {
  const roll = landRolls(act, seed), ink = { ...CHART, ...WATERS[act] }, land = landOf(act, w, h, keep, beacon, seed, roll);
  const d = land.map(l => path(l)).join("");
  const shores = land.flat();
  // Depth lines: the land's own edge drawn wide, wide over wider, so each keeps its distance from the shore.
  const wide = act === 3 ? [70, 40, 18] : [128, 78, 36];
  const bands = wide.map((s, i) => `<path d="${d}" stroke="${ink.contour}" stroke-opacity="${0.5 + i * 0.12}" stroke-width="${s + 2}"/><path d="${d}" stroke="${ink.shallow[i]}" stroke-width="${s}"/>`).join("");
  let soundings = "";
  const sounded: Point[] = [];
  for (let i = 0; i < 150; i++) {
    const p = { x: 60 + roll() * (w - 130), y: 60 + roll() * (h - 120) };
    const off = away(p, shores);
    if (away(p, keep) < 46 || off < 16 || away(p, sounded) < 34) continue;
    sounded.push(p);
    const depth = act === 3 && off > 60 ? "–" : String(Math.max(2, Math.round(off * (act === 1 ? 0.16 : act === 2 ? 0.3 : 1.1) * (0.8 + roll() * 0.4))));
    soundings += `<text x="${f(p.x)}" y="${f(p.y)}">${depth}</text>`;
  }
  // Short strokes on the high ground, and a cross or a dot where a rock lies under the water.
  let strokes = "", rocks = "";
  for (const l of land) for (let i = 0; i < l.length; i += 5) {
    const p = l[i]!, q = l[(i + 1) % l.length]!, dx = q.x - p.x, dy = q.y - p.y, long = Math.hypot(dx, dy) || 1, r = 5 + roll() * 8;
    strokes += `M${f(p.x)} ${f(p.y)}l${f((-dy / long) * r)} ${f((dx / long) * r)}`;
  }
  for (let i = 0; i < 70; i++) {
    const p = shores[Math.floor(roll() * shores.length)]!, q = { x: p.x + (roll() - 0.5) * 90, y: p.y + (roll() - 0.5) * 90 };
    if (away(q, keep) > 44) rocks += roll() < 0.5 ? `M${f(q.x - 3)} ${f(q.y)}h6m-3-3v6` : `M${f(q.x)} ${f(q.y)}h.1`;
  }
  const rose = roseAt([...keep, ...land.slice(2).flat()], w, h, roll);
  const rays = Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return `M${f(rose.x)} ${f(rose.y)}L${f(rose.x + Math.cos(a) * 2400)} ${f(rose.y + Math.sin(a) * 2400)}`; }).join("");
  const grid = [...Array.from({ length: 13 }, (_, i) => `M${f((i * w) / 12)} 0V${h}`), ...Array.from({ length: 7 }, (_, i) => `M0 ${f((i * h) / 6)}H${f(w)}`)].join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(w)} ${h}" width="${f(w)}" height="${h}"><rect width="100%" height="100%" fill="${ink.sea}"/>
    <g fill="none" stroke-linejoin="round">${bands}</g>
    <path d="${grid}" stroke="${ink.faint}" stroke-opacity=".1" fill="none"/><path d="${rays}" stroke="${ink.faint}" stroke-opacity=".13" fill="none"/>
    <path d="${d}" fill="${ink.land}" stroke="${ink.coast}" stroke-opacity=".75" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="${strokes}" stroke="${ink.ink}" stroke-opacity=".32" fill="none"/><path d="${rocks}" stroke="${ink.ink}" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    <g fill="${ink.faint}" fill-opacity=".72" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="13" text-anchor="middle">${soundings}</g>
    ${roseOf(rose, ink)}${frameOf(w, h, ink)}</svg>`;
}

/** The compass stands in the widest open water. */
function roseAt(keep: readonly Point[], w: number, h: number, roll: () => number): Point {
  let best = { x: 150, y: h - 170 }, room = -1;
  for (let i = 0; i < 260; i++) {
    const p = { x: 130 + roll() * (w - 520), y: 130 + roll() * (h - 260) }, r = away(p, keep);
    if (r > room) { room = r; best = p; }
  }
  return best;
}

function roseOf({ x, y }: Point, ink: Ink): string {
  const point = (a: number, long: number, thick: number) => `<g transform="rotate(${a})"><path d="M0 ${-long}L${thick} 0H0Z" fill="${ink.ink}"/><path d="M0 ${-long}L${-thick} 0H0Z" fill="${ink.sea}" stroke="${ink.ink}" stroke-width=".8"/></g>`;
  const ring = Array.from({ length: 72 }, (_, i) => `<path d="M0 -50v${i % 6 === 0 ? 7 : 4}" transform="rotate(${i * 5})"/>`).join("");
  return `<g transform="translate(${f(x)} ${f(y)})" opacity=".5"><g stroke="${ink.ink}" fill="none"><circle r="50"/><circle r="38" stroke-opacity=".5"/>${ring}</g>
    ${[45, 135, 225, 315].map(a => point(a, 30, 6)).join("")}${[90, 180, 270, 0].map(a => point(a, a === 0 ? 48 : 42, 7)).join("")}<path d="M0 -66l5 10h-10Z" fill="${ink.ink}"/></g>`;
}

/** The chart's frame, its scale in light and dark along its sides and its foot: its top is under the string of lights. */
function frameOf(w: number, h: number, ink: Ink): string {
  const step = 48;
  let ticks = "";
  for (let x = 14, i = 0; x < w - 14; x += step, i++) if (i % 2 === 0) ticks += `M${x} ${h - 17}H${Math.min(x + step, w - 14)}`;
  for (let y = -34, i = 0; y < h - 14; y += step, i++) if (i % 2 === 0) ticks += `M17 ${y}V${Math.min(y + step, h - 14)}M${w - 17} ${y}V${Math.min(y + step, h - 14)}`;
  return `<path d="${ticks}" stroke="${ink.ink}" stroke-opacity=".6" stroke-width="5"/><g fill="none" stroke="${ink.ink}" stroke-opacity=".6"><path d="M14 -9V${h - 14}H${f(w - 14)}V-9M20 -9V${h - 20}H${f(w - 20)}V-9"/></g>`;
}
