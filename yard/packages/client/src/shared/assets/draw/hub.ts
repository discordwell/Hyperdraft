// Stand-ins for the pictures between cases (office-and-city.md §10.1), drawn in code from the city's own outlines
// until the art run's paintings land: Harrow's map in its five colour families, each act's lights, Augie's office with
// every hotspot's thing where the painting will put it, the window by act, the office's props and the silhouettes
// behind the door's glass, the opening's four panels, the shop counters and the library. Each keeps the composition
// the painter is given, flat and quiet, so the screens can be built and checked against it.

import { noirCity } from "@yard/content-noir";
import { STANDIN_INKS as P } from "../../theme/standin-inks.ts";
import type { CityDistrict, Poly } from "@yard/content-noir";

/** Each district's colour family (§3.1): a ground, a roof, a light. */
const FAMILY: Readonly<Record<CityDistrict, readonly [string, string, string]>> = {
  flats: [P.flatsGround, P.flatsRoof, P.flatsLight],
  narrows: [P.narrowsGround, P.narrowsRoof, P.narrowsLight],
  lantern_row: [P.rowGround, P.brass, P.rowLight],
  cut: [P.ochre, P.cutRoof, P.cutLight],
  crown_hill: [P.hillGround, P.hillRoof, P.gaslight],
};

const svg = (w: number, h: number, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const pts = (p: Poly, w: number, h: number) => p.map(([x, y]) => `${(x * w).toFixed(1)},${(y * h).toFixed(1)}`).join(" ");

/** A tiny deterministic random for scattering roofs and windows. */
function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function inPoly(x: number, y: number, poly: Poly): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!;
    const [xj, yj] = poly[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Harrow from over the lake at dusk (map/harrow): sky, the districts' masses, the landmarks, open water along the bottom. */
function mapSvg(): string {
  const W = 1600;
  const H = 1000;
  const out: string[] = [
    `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.skyHigh}"/><stop offset="1" stop-color="${P.mapPaper}"/></linearGradient></defs>`,
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>`,
    `<rect y="${0.86 * H}" width="${W}" height="${0.14 * H}" fill="${P.slate}"/>`,
  ];
  const r = rng(7);
  for (const [id, d] of Object.entries(noirCity.districts) as [CityDistrict, (typeof noirCity.districts)[CityDistrict]][]) {
    const [ground, roof] = FAMILY[id];
    out.push(`<polygon points="${pts(d.poly, W, H)}" fill="${ground}" stroke="${P.ink}" stroke-width="3" stroke-linejoin="round"/>`);
    // Blocks: flat masses scattered inside the outline, the Hill's sparser and paler.
    const n = id === "crown_hill" ? 26 : 60;
    for (let i = 0; i < n * 4 && n > 0; i++) {
      const x = r();
      const y = r();
      if (!inPoly(x, y, d.poly)) continue;
      const bw = id === "crown_hill" ? 26 : 14 + r() * 18;
      const bh = id === "crown_hill" ? 16 : 10 + r() * 14;
      out.push(`<rect x="${(x * W - bw / 2).toFixed(1)}" y="${(y * H - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="${roof}" opacity="0.85"/>`);
    }
  }
  const L = (x: number, y: number) => `${x * W},${y * H}`;
  // The Kessler Viaduct, the Crown Line trench, Pier Nine, City Hall's tower, the Athenaeum's dome.
  out.push(`<polyline points="${L(0.04, 0.4)} ${L(0.13, 0.36)} ${L(0.26, 0.34)} ${L(0.4, 0.33)}" fill="none" stroke="${P.ink}" stroke-width="9"/>`);
  out.push(`<polyline points="${L(0.58, 0.84)} ${L(0.66, 0.66)} ${L(0.74, 0.48)} ${L(0.79, 0.37)}" fill="none" stroke="${P.trench}" stroke-width="22" stroke-linecap="round"/>`);
  out.push(`<rect x="${0.3 * W}" y="${0.76 * H}" width="${0.012 * W}" height="${0.12 * H}" fill="${P.timber}"/>`);
  out.push(`<rect x="${0.795 * W}" y="${0.06 * H}" width="${0.012 * W}" height="${0.07 * H}" fill="${P.cream}" stroke="${P.ink}" stroke-width="2"/>`);
  out.push(`<circle cx="${0.91 * W}" cy="${0.21 * H}" r="${0.018 * W}" fill="${P.dome}" stroke="${P.ink}" stroke-width="2"/>`);
  out.push(`<circle cx="${0.33 * W}" cy="${0.19 * H}" r="${0.022 * W}" fill="${P.gasholder}" stroke="${P.ink}" stroke-width="2"/>`);
  return svg(W, H, out.join(""));
}

/** Each act's lights over the map (map/lights.N), on a clear ground. */
function lightsSvg(act: number): string {
  const W = 1600;
  const H = 1000;
  const r = rng(act * 31);
  const lit: CityDistrict[] = act === 1 ? ["flats"] : act === 2 ? ["lantern_row", "cut"] : ["crown_hill"];
  const out: string[] = [];
  for (const id of lit) {
    const d = noirCity.districts[id];
    const light = FAMILY[id][2];
    for (let i = 0; i < 240; i++) {
      const x = r();
      const y = r();
      if (!inPoly(x, y, d.poly)) continue;
      out.push(`<circle cx="${(x * W).toFixed(1)}" cy="${(y * H).toFixed(1)}" r="${act === 3 ? 3.5 : 2.5}" fill="${light}"/>`);
    }
  }
  return svg(W, H, out.join(""));
}

const box = (p: Poly, W: number, H: number) => {
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  const x = Math.min(...xs) * W;
  const y = Math.min(...ys) * H;
  return { x, y, w: Math.max(...xs) * W - x, h: Math.max(...ys) * H - y };
};

/** Augie's office from behind his chair (office/base): every thing at its hotspot, the window's glass left clear. */
function officeSvg(): string {
  const W = 1440;
  const H = 900;
  const t = noirCity.office.things;
  const b = (k: keyof typeof t) => box(t[k], W, H);
  const R = (k: keyof typeof t, fill: string, extra = "") => {
    const q = b(k);
    return `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" fill="${fill}" stroke="${P.ink}" stroke-width="3" ${extra}/>`;
  };
  const door = b("door");
  const win = b("window");
  const out = [
    `<path d="M0 0 H${W} V${H} H0 Z M${win.x} ${win.y} v${win.h} h${win.w} v${-win.h} Z" fill="${P.wallpaper}" fill-rule="evenodd"/>`,
    `<rect y="${0.58 * H}" width="${W}" height="${0.42 * H}" fill="${P.floor}"/>`,
    // The desk across the foreground.
    `<rect x="${0.15 * W}" y="${0.62 * H}" width="${0.6 * W}" height="${0.38 * H}" fill="${P.desk}" stroke="${P.ink}" stroke-width="3"/>`,
    R("door", P.door),
    `<rect x="${door.x + door.w * 0.12}" y="${door.y + door.h * 0.06}" width="${door.w * 0.76}" height="${door.h * 0.42}" fill="${P.frost}" opacity="0.9"/>`,
    // The lettering is drawn over the glass in code (Office.tsx DoorGlass), on the painting as on this.
    R("wall_map", P.mapPaper),
    R("calendar", P.cream),
    // The window's panes left clear, as the painting's are: the act's view is drawn behind the office.
    R("window", "none"),
    R("cot", P.cot),
    R("lamp_books", P.books),
    `<path d="M${b("lamp_books").x + 10} ${b("lamp_books").y + 40} h${b("lamp_books").w - 20} l-18 -30 h${-(b("lamp_books").w - 56)} z" fill="${P.lampGreen}"/>`,
    R("deck", P.cream),
    // The blotter, where Ida's carbon lies in Acts 1 and 2 (Office.tsx's prop) and the kit's pieces in Act 3.
    R("blotter", P.lampGreen),
    R("notebook", P.page),
    R("case_file", P.manila),
    R("telephone", P.ink),
    R("letter_slot", P.brass),
  ];
  return svg(W, H, out.join(""));
}

/** The view through the window by act (office/window.N). */
function windowSvg(act: number): string {
  const W = 400;
  const H = 500;
  const sky = act === 1 ? [P.dusk, P.duskHigh] : [P.nightHigh, P.nightLow];
  const out = [
    `<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[0]}"/></linearGradient></defs>`,
    `<rect width="${W}" height="${H}" fill="url(#w)"/>`,
    `<path d="M0 ${H * 0.72} h60 v-40 h50 v60 h70 v-80 h40 v50 h90 v-30 h90 v${H} H0z" fill="${P.charcoal}"/>`,
    `<path d="M300 ${H * 0.2} h60 v40 h-60z" fill="${P.timber}"/>`,
  ];
  if (act === 2) for (let i = 0; i < 40; i++) out.push(`<line x1="${(i * 37) % W}" y1="${(i * 53) % H}" x2="${((i * 37) % W) - 8}" y2="${((i * 53) % H) + 40}" stroke="${P.rain}" stroke-width="1.5" opacity="0.7"/>`);
  if (act === 2) out.push(`<rect x="120" y="${H * 0.8}" width="140" height="40" fill="${P.black}"/><circle cx="130" cy="${H * 0.83}" r="4" fill="${P.lemon}"/><circle cx="250" cy="${H * 0.83}" r="4" fill="${P.lemon}"/>`);
  if (act === 3) out.push(`<rect x="196" y="${H * 0.3}" width="8" height="${H * 0.7}" fill="${P.ink}"/><circle cx="200" cy="${H * 0.3}" r="18" fill="${P.gaslight}"/>`);
  return svg(W, H, out.join(""));
}

/**
 * Pour Night's note (Her Mark 4b, W11; act2.pictures.md: no portrait, the note in its lead card's corner in a miner's
 * block capitals, legible): a sheet torn from a ruled pad, flat, its rules left blank for the words set in code
 * (set-words.ts). A stand-in until the art run paints `office/prop/note.pour_night`; the painted note is crumpled and
 * already scribbled on. 600 x 512, the painted note's size: the sheet 500 x 452 about (300, 256), turned -4 degrees.
 */
function noteSheetSvg(): string {
  const rules = Array.from({ length: 9 }, (_, i) => 96 + i * 46).map((y) => `<path d="M50 ${y} h500" stroke="${P.rain}" stroke-width="3"/>`).join("");
  const torn = Array.from({ length: 26 }, (_, i) => `${50 + i * 20} ${30 + ((i * 7) % 3) * 3}`).join(" L");
  return svg(600, 512, `<g transform="rotate(-4 300 256)"><path d="M${torn} L550 482 L50 482 Z" fill="${P.cream}" stroke="${P.ink}" stroke-width="3" stroke-linejoin="round"/>${rules}<path d="M110 34 V482" stroke="${P.red}" stroke-width="3"/><path d="M300 34 V482" stroke="${P.page}" stroke-width="4" opacity="0.8"/></g>`);
}

type Box4 = readonly [number, number, number, number];

/**
 * Crate ends drawn into a painting that lacks them (Her Mark 4c, item 5: Down Number Nine's walt_home close), an SVG
 * fragment in the painting's pixels: each crate's planks in a darker frame, iron corners, and its stencil's blank left
 * clean for the words set in code (set-words.ts). Warm wood dimmed toward the mine's light, so the crates sit in the
 * picture and their blanks still read. A stand-in until the art run repaints the close with the crates in it.
 */
export function crateEndsSvg(crates: readonly { readonly end: Box4; readonly panel: Box4 }[]): string {
  const out: string[] = [];
  const last = crates.at(-1);
  if (last !== undefined) out.push(`<ellipse cx="${last.end[0] + last.end[2] / 2}" cy="${last.end[1] + last.end[3]}" rx="${last.end[2] * 0.56}" ry="12" fill="${P.black}" opacity="0.45"/>`);
  for (const { end: [x, y, w, h], panel: [px, py, pw, ph] } of crates) {
    const rail = 22;
    out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${P.desk}" stroke="${P.ink}" stroke-width="5"/>`);
    for (let k = 1; k < 4; k++) out.push(`<path d="M${x} ${y + (h * k) / 4} h${w}" stroke="${P.trench}" stroke-width="3" opacity="0.7"/>`);
    out.push(`<rect x="${x}" y="${y}" width="${rail}" height="${h}" fill="${P.timber}" stroke="${P.ink}" stroke-width="3"/><rect x="${x + w - rail}" y="${y}" width="${rail}" height="${h}" fill="${P.timber}" stroke="${P.ink}" stroke-width="3"/>`);
    out.push(`<rect x="${x}" y="${y}" width="${w}" height="${rail - 6}" fill="${P.timber}" stroke="${P.ink}" stroke-width="3"/><rect x="${x}" y="${y + h - rail + 6}" width="${w}" height="${rail - 6}" fill="${P.timber}" stroke="${P.ink}" stroke-width="3"/>`);
    for (const [cx, cy] of [[x, y], [x + w - 30, y], [x, y + h - 30], [x + w - 30, y + h - 30]] as const) out.push(`<rect x="${cx}" y="${cy}" width="30" height="30" fill="${P.charcoal}" stroke="${P.ink}" stroke-width="2"/><circle cx="${cx + 15}" cy="${cy + 15}" r="4" fill="${P.grey}"/>`);
    // The mine's teal light over the wood, not over the blank.
    out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${P.narrowsGround}" opacity="0.35"/>`);
    out.push(`<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${P.page}" stroke="${P.ink}" stroke-width="2" opacity="0.92"/>`);
  }
  return out.join("");
}

/** A small office prop or a silhouette behind the door's glass. */
function propSvg(id: string): string {
  if (id === "note.pour_night") return noteSheetSvg();
  const out: string[] = [];
  if (id === "note") out.push(`<path d="M10 30 L90 20 L95 70 L15 80z" fill="${P.cream}" stroke="${P.ink}" stroke-width="3"/>`);
  else if (id === "tag") out.push(`<path d="M20 20 h60 l15 20 v40 h-75z" fill="${P.manila}" stroke="${P.ink}" stroke-width="3"/><circle cx="82" cy="40" r="5" fill="${P.ink}"/>`);
  else if (id === "paper") out.push(`<rect x="10" y="25" width="80" height="55" fill="${P.page}" stroke="${P.ink}" stroke-width="3"/><rect x="18" y="32" width="64" height="8" fill="${P.ink}"/>`);
  // Ida's carbon, folded in thirds, in her half-open handkerchief.
  else if (id === "blotter") out.push(`<path d="M6 60 Q10 30 34 26 L66 22 Q92 26 94 56 Q90 84 52 86 Q14 86 6 60z" fill="${P.linen}" stroke="${P.ink}" stroke-width="3"/><rect x="26" y="34" width="48" height="40" fill="${P.carbon}" stroke="${P.ink}" stroke-width="2" transform="rotate(-4 50 54)"/><path d="M27 47 h47 M27 60 h47" stroke="${P.ink}" stroke-width="1" opacity="0.5" transform="rotate(-4 50 54)"/>`);
  else if (id === "chalk") out.push(`<circle cx="50" cy="50" r="30" fill="none" stroke="${P.lemon}" stroke-width="6"/><path d="M28 50 h44 M50 28 v44" stroke="${P.lemon}" stroke-width="6"/>`);
  else out.push(`<ellipse cx="50" cy="32" rx="16" ry="18" fill="${P.silhouette}" opacity="0.6"/><path d="M22 100 Q22 54 50 52 Q78 54 78 100z" fill="${P.silhouette}" opacity="0.6"/>`);
  return svg(100, 100, out.join(""));
}

/** One of the opening's four panels (panel/intro/*), framed as a picture with its motif, until it is painted. */
function introPanelSvg(id: string): string {
  const W = 1672;
  const H = 941;
  const ground: Readonly<Record<string, readonly [string, string]>> = {
    city: [P.skyHigh, P.charcoal],
    desk: [P.lampGreen, P.desk],
    dot: [P.page, P.ochre],
    stove: [P.plum, P.prussian],
  };
  const [a, c] = ground[id] ?? [P.slate, P.charcoal];
  const motif: Readonly<Record<string, string>> = {
    city: `<path d="M0 640 h1672 v301 H0z" fill="${P.slate}"/><path d="M120 640 v-160 h80 v-60 h120 v220 h60 v-300 h90 v300 h400 v-180 h140 v180 h300 v-120 h150 v120" fill="${P.charcoal}"/><path d="M100 470 Q836 300 1572 470" fill="none" stroke="${P.ink}" stroke-width="24"/>`,
    // Ida's carbon opened flat in her handkerchief, folded in thirds; its middle third left blank for the words set in code.
    desk: `<path d="M440 560 Q470 360 700 340 L980 330 Q1230 360 1240 600 Q1220 860 840 880 Q480 880 440 560z" fill="${P.linen}" stroke="${P.ink}" stroke-width="8"/><rect x="640" y="460" width="440" height="350" fill="${P.carbon}" stroke="${P.ink}" stroke-width="6"/><path d="M640 577 h440 M640 693 h440" stroke="${P.ink}" stroke-width="3" opacity="0.45"/>`,
    dot: `<rect x="560" y="140" width="560" height="680" fill="${P.cream}" stroke="${P.ink}" stroke-width="8"/><circle cx="840" cy="380" r="110" fill="${P.red}"/><rect x="700" y="500" width="280" height="300" fill="${P.ochre}"/>`,
    // October 1921 on the Ragman's stove: a form on a board, a gray glove holding a black pen out across it from the right.
    stove: `<rect x="260" y="360" width="1160" height="460" fill="${P.cream}" stroke="${P.ink}" stroke-width="8"/><path d="M1120 400 q120 -30 220 10 l60 120 q-40 60 -150 50 l-140 -20 q-40 -40 10 -160z" fill="${P.glove}" stroke="${P.ink}" stroke-width="6"/><rect x="700" y="438" width="460" height="26" rx="10" fill="${P.black}" transform="rotate(-4 930 451)"/><path d="M700 451 l-40 4 l40 8z" fill="${P.brass}"/>`,
  };
  return svg(W, H, `<rect width="${W}" height="${H}" fill="${a}"/><rect y="${H * 0.62}" width="${W}" height="${H * 0.38}" fill="${c}" opacity="0.5"/>${motif[id] ?? ""}`);
}

/** A room behind a counter: the shop's counter painted empty across the bottom third, shelves behind. */
function roomSvg(id: string): string {
  const W = 1672;
  const H = 941;
  const look: Readonly<Record<string, readonly [string, string, string]>> = {
    pawnshop: [P.wallpaper, P.desk, P.frost],
    gilded_bell: [P.barWall, P.barWood, P.brass],
    library: [P.stacks, P.floor, P.grey],
  };
  const [wall, wood, shelf] = look[id] ?? [P.slate, P.floor, P.grey];
  const out = [`<rect width="${W}" height="${H}" fill="${wall}"/>`];
  for (let row = 0; row < 3; row++) {
    const y = 120 + row * 150;
    out.push(`<rect x="120" y="${y + 100}" width="${W - 240}" height="14" fill="${wood}"/>`);
    for (let i = 0; i < 14; i++) out.push(`<rect x="${150 + i * 100}" y="${y + 40 + ((i * 17 + row * 11) % 30)}" width="${40 + ((i * 13) % 30)}" height="${60 - ((i * 17 + row * 11) % 30)}" fill="${shelf}" opacity="0.8"/>`);
  }
  if (id === "pawnshop") for (let i = 0; i < 3; i++) out.push(`<circle cx="${W - 220 + i * 50}" cy="${90 + (i % 2) * 40}" r="24" fill="${P.manila}" stroke="${P.ink}" stroke-width="4"/>`);
  if (id === "gilded_bell") out.push(`<path d="M${W - 260} 160 q60 -110 120 0 v40 h-120z" fill="${P.brass}" stroke="${P.ink}" stroke-width="5"/>`);
  if (id === "library") out.push(`<rect x="${W / 2 - 220}" y="${H * 0.58}" width="440" height="40" fill="${wood}"/><path d="M${W / 2 - 30} ${H * 0.48} h60 l20 40 h-100z" fill="${P.lampGreen}"/>`);
  out.push(`<rect y="${H * 0.66}" width="${W}" height="${H * 0.34}" fill="${wood}" stroke="${P.ink}" stroke-width="6"/>`);
  out.push(`<rect y="${H * 0.66}" width="${W}" height="18" fill="${id === "pawnshop" ? P.frost : P.barTop}"/>`);
  return svg(W, H, out.join(""));
}

/** The stand-in for a picture between cases, by its catalog id (`map/harrow` is `map.harrow`'s row's id `harrow`). */
export function hubSvg(key: string): string | null {
  if (key === "map/harrow") return mapSvg();
  const lights = /^map\/lights\.(\d)$/.exec(key);
  if (lights !== null) return lightsSvg(Number(lights[1]));
  if (key === "office/base") return officeSvg();
  const win = /^office\/window\.(\d)(\.[a-z]+)?$/.exec(key);
  if (win !== null) return windowSvg(Number(win[1]));
  if (key.startsWith("office/prop/")) return propSvg(key.slice("office/prop/".length));
  if (key.startsWith("office/glass/")) return propSvg("glass");
  if (key.startsWith("panel/intro/")) return introPanelSvg(key.slice("panel/intro/".length));
  if (key === "shop/pawnshop" || key === "shop/gilded_bell") return roomSvg(key.slice("shop/".length));
  if (key === "dayoff/library") return roomSvg("library");
  // A day off's close (W4) as a plain room until its painting is synced.
  if (key.startsWith("dayoff/")) return roomSvg(key.slice("dayoff/".length));
  return null;
}

/** Every picture between cases (§10.1) the catalog lists, by key. */
export const HUB_ART: readonly string[] = [
  "map/harrow",
  "map/lights.1",
  "map/lights.2",
  "map/lights.3",
  "office/base",
  "office/window.1",
  "office/window.2",
  "office/window.3",
  "office/prop/note",
  "office/prop/tag",
  "office/prop/paper",
  "office/prop/chalk",
  "office/prop/blotter",
  "office/glass/ida",
  "office/glass/tuesday",
  "office/glass/cobbler",
  "office/glass/kowalczyk",
  "panel/intro/city",
  "panel/intro/desk",
  "panel/intro/dot",
  "panel/intro/stove",
  "shop/pawnshop",
  "shop/gilded_bell",
  "dayoff/library",
  // The words build (BUILD-WORDS W4, 2026-12-09; painted by W13, yard/notes/words-art-report.md): the office's arrivals
  // and the act's days as pictures, and each day off's close with no words.
  "office/window.3.lamps",
  "office/prop/chalk_cage",
  "office/prop/sal_card",
  "office/prop/pawn_ticket",
  "office/prop/glove",
  "office/prop/handbill",
  "office/prop/landing_lamp",
  "office/glass/road_kid",
  "office/glass/super",
  "office/glass/motorman",
  // Her Mark 4b (W13): Nell Pacek behind the door's glass in her husband's pit coat, bringing Down Number Nine and the
  // Steward's Report (act2.pictures.md line 9), and Pour Night's note in its lead card's corner (W11): stand-ins until the
  // art run paints them.
  "office/glass/nell",
  "office/prop/note.pour_night",
  "dayoff/desk",
  "dayoff/cot",
  "dayoff/counter",
  "dayoff/counter.nailed",
  "dayoff/study.a2",
  "dayoff/rest.a2",
  "dayoff/shop.a2",
  "dayoff/study.a3",
  "dayoff/rest.a3",
  "dayoff/shop.a3",
];
