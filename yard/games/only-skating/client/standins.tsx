// What the slice draws in code where the art run has no picture, in the stand-in inks of the skin (skin.tsx `FIGURE_INKS`),
// the same for a key every time: a plate is its act's place over the dark ground; a card is its trick; a board part is its
// letters. A story's picture has none: its frame stays dark until it is here. Nor has anybody: each has a render of the
// body he has on the stage (art.tsx), and stood here as a flat doll of another make until 2026-12-24.
//
// `standIn(art)` returns an SVG with a view box and no size: art.tsx sizes it for the page.

import { hashId } from "../../../packages/shell/src/art/seed.ts";
import { game } from "../content/index.ts";
import { FIGURE_INKS as P } from "./skin.tsx";
import { symbols } from "./skin/flat.ts";
import { HAND } from "./skin/hand.ts";

// ---- the kit --------------------------------------------------------------------------------------------------------

const n = (v: number): string => String(Math.round(v * 100) / 100);
const K = P.key;
/** The key line's weight, in a drawing's own units. */
const LW = 3.4;

const pts = (xs: readonly (readonly [number, number])[]): string => xs.map(([x, y]) => `${n(x)},${n(y)}`).join(" ");
const poly = (xs: readonly (readonly [number, number])[], fill: string, w = LW): string => `<polygon points="${pts(xs)}" fill="${fill}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round"/>`;
const path = (d: string, fill: string, w = LW, extra = ""): string => `<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
const circle = (cx: number, cy: number, r: number, fill: string, w = LW): string => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}" stroke="${K}" stroke-width="${w}"/>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, lw = LW, r = 0): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}" stroke="${K}" stroke-width="${lw}" stroke-linejoin="round"/>`;
/** A flat area with no line round it (a shade, a light). */
const flat = (xs: readonly (readonly [number, number])[], fill: string): string => `<polygon points="${pts(xs)}" fill="${fill}"/>`;
/** A rail: the key line round a thick stroke of its ink. */
function limb(xs: readonly (readonly [number, number])[], ink: string, w: number): string {
  const d = `M${xs.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}`;
  return `<path d="${d}" fill="none" stroke="${K}" stroke-width="${n(w + 2 * LW)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${ink}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const stroke = (d: string, ink: string, w: number): string => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const at = (x: number, y: number, a: number, body: string, s = 1): string => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})${s === 1 ? "" : ` scale(${n(s)})`}">${body}</g>`;

const pictureSvg = (w: number, h: number, body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;

/** Who is called by a name and is no foe of a fight. */
const BY_NAME: ReadonlySet<string> = new Set(["player", "mentor", "villain"]);

/** The figure an art key names (`hero`, `player`, `player~<gods>`, `enemy/<id>`, `person/<id>`, `char/<id>`), or null. */
export function figureId(art: string): string | null {
  // Scuff's keys: `hero`, `player`, and `player~<gods>` with the gods whose blessings she holds (shape.tsx `heroArt`).
  if (art === "hero" || /^(?:hero|player)~/.test(art)) return "player";
  const m = /^(?:enemy|person|char)\/([a-z0-9_]+)$/.exec(art);
  if (m !== null) return m[1]!;
  return BY_NAME.has(art) || art in game.content.enemies ? art : null;
}

// ---- the places ---------------------------------------------------------------------------------------------------------

/** An act's place, drawn across the top of a w by h page (`top` its foot), in the act's own inks. */
function skyline(act: number, w: number, top: number, seed: string): string {
  const h = hashId(seed);
  let out = "";
  if (act === 2) {
    // The front: a low cloud lit cold from beneath (packet section 4), signal smoke, a broken flyover, wire, a wreck, the far pot.
    out += `<rect width="${w}" height="${n(top)}" fill="${P.haze}"/>`;
    out += path(`M${n(w * 0.3)} ${n(top * 0.35)}q${n(w * 0.06)} ${n(-top * 0.25)} ${n(w * 0.14)} ${n(-top * 0.12)}q${n(w * 0.08)} ${n(-top * 0.2)} ${n(w * 0.16)} 0q${n(w * 0.08)} ${n(top * 0.05)} ${n(w * 0.06)} ${n(top * 0.2)}q${n(-w * 0.18)} ${n(top * 0.12)} ${n(-w * 0.36)} ${n(-top * 0.08)}z`, P.lemon, 2);
    out += rect(w * 0.04, top * 0.42, w * 0.3, top * 0.1, P.concrete2, 3) + rect(w * 0.08, top * 0.52, w * 0.03, top * 0.48, P.concrete2, 3) + rect(w * 0.24, top * 0.52, w * 0.03, top * 0.48, P.concrete2, 3);
    out += path(`M${n(w * 0.58)} ${n(top * 0.98)}l${n(w * 0.03)} ${n(-top * 0.22)}h${n(w * 0.16)}l${n(w * 0.04)} ${n(top * 0.22)}z`, P.verdigris, 3) + rect(w * 0.64, top * 0.66, w * 0.07, top * 0.1, P.verdigris, 3) + stroke(`M${n(w * 0.64)} ${n(top * 0.7)}h${n(-w * 0.08)}`, K, 5);
    out += path(`M${n(w * 0.84)} ${n(top * 0.9)}q0 ${n(-top * 0.4)} ${n(w * 0.06)} ${n(-top * 0.4)}q${n(w * 0.06)} 0 ${n(w * 0.06)} ${n(top * 0.4)}z`, P.slate, 3);
    for (let i = 0; i < 6; i++) out += circle(w * (0.36 + i * 0.035), top * 0.92, top * 0.04, "none", 2);
    out += `<rect y="${n(top * 0.98)}" width="${w}" height="${n(top * 0.04)}" fill="${K}"/>`;
  } else if (act === 3) {
    // The dome: pale ribs, slivers of azure noon, exhibits on plinths, a plum rope on lemon posts.
    out += `<rect width="${w}" height="${n(top)}" fill="${P.concrete}"/>`;
    for (let i = 0; i < 5; i++) out += rect(w * (0.08 + i * 0.2), 0, w * 0.04, top * 0.7, P.azure, 0);
    out += stroke(`M0 ${n(top * 0.72)}H${w}`, K, 3);
    out += path(`M${n(w * 0.06)} ${n(top * 0.92)}v${n(-top * 0.16)}h${n(w * 0.05)}v${n(-top * 0.06)}h${n(w * 0.05)}v${n(-top * 0.06)}h${n(w * 0.05)}v${n(top * 0.28)}z`, P.concrete2, 3);
    out += rect(w * 0.6, top * 0.74, w * 0.22, top * 0.18, P.cyan, 3);
    for (let i = 0; i < 9; i++) out += rect(w * (0.05 + i * 0.11), top * 0.8, w * 0.012, top * 0.18, P.lemon, 2);
    out += stroke(Array.from({ length: 8 }, (_, i) => `M${n(w * (0.056 + i * 0.11))} ${n(top * 0.82)}q${n(w * 0.055)} ${n(top * 0.1)} ${n(w * 0.11)} 0`).join(""), P.plum, 5);
  } else if (act >= 4) {
    // The Last Park in the dark: the dust sheet's folds over it, a ramp, a stair set and a bowl in white concrete nobody
    // has touched, and the four gods' signs lit in dark light, one over each.
    out += `<rect width="${w}" height="${n(top)}" fill="${P.key}"/>`;
    const folds = 14;
    for (let i = 0; i < folds; i++) out += flat([[(w * i) / folds, 0], [(w * (i + 0.62)) / folds, 0], [(w * (i + 0.5)) / folds, top * (0.5 + 0.1 * ((h >>> i) % 3))], [(w * (i + 0.12)) / folds, top * 0.46]], P.slate);
    out += path(`M${n(w * 0.04)} ${n(top * 0.96)}q${n(w * 0.16)} 0 ${n(w * 0.17)} ${n(-top * 0.5)}h${n(w * 0.05)}v${n(top * 0.5)}z`, P.concrete, 3);
    out += path(`M${n(w * 0.34)} ${n(top * 0.96)}v${n(-top * 0.36)}h${n(w * 0.05)}v${n(top * 0.12)}h${n(w * 0.03)}v${n(top * 0.12)}h${n(w * 0.03)}v${n(top * 0.12)}z`, P.concrete2, 3) + stroke(`M${n(w * 0.36)} ${n(top * 0.42)}l${n(w * 0.12)} ${n(top * 0.36)}`, P.paper, 5);
    out += path(`M${n(w * 0.56)} ${n(top * 0.6)}h${n(w * 0.38)}q${n(-w * 0.02)} ${n(top * 0.36)} ${n(-w * 0.19)} ${n(top * 0.36)}t${n(-w * 0.19)} ${n(-top * 0.36)}z`, P.concrete, 3);
    const lit = (k: keyof typeof symbols, x: number): string => at(w * x, top * 0.26, 0, `<path fill-rule="evenodd" d="${symbols[k]}" fill="${P.uv}" transform="scale(${n(top / 90)})"/>`);
    out += lit("spin", 0.13) + lit("grind", 0.4) + lit("flip", 0.62) + lit("hands", 0.86);
    out += `<rect y="${n(top * 0.96)}" width="${w}" height="${n(top * 0.04)}" fill="${K}"/>`;
  } else out += cathedralCity(w, top, h);
  return out;
}

/**
 * Act 1's place, the cathedral city (LN314 finding 3): a cold cobalt haze and a paper searchlight over a crowd of slender
 * spires in pale stone, each with its tall verdigris needle, and the cathedral in their middle, its two towers either
 * side of a rose window over a pointed door; two bell towers with lemon windows; the old wall along the foot. The
 * squat towers it was drawn with before read as a row of houses once the run page's band flattened them (the T7
 * verifier's finding 12, 2026-12-15). Drawn at its own height, never scaled flat.
 */
function cathedralCity(w: number, top: number, seed: number): string {
  let out = `<rect width="${w}" height="${n(top)}" fill="${P.cobalt}"/>`;
  out += flat([[w * 0.55, 0], [w * 0.6, 0], [w * 0.24, top * 0.7], [w * 0.2, top * 0.64]], P.paper);
  const foot = top * 0.86;
  // A spire: a slender stone shaft, a lemon lancet, a verdigris needle three widths tall.
  const spire = (cx: number, sw: number, sh: number): string =>
    rect(cx - sw / 2, foot - sh, sw, sh, P.concrete, 2.4) + poly([[cx - sw / 2 - 1, foot - sh], [cx, foot - sh - sw * 3.2], [cx + sw / 2 + 1, foot - sh]], P.verdigris, 2.4) + path(`M${n(cx - sw * 0.18)} ${n(foot - sh * 0.45)}v${n(-sh * 0.22)}q${n(sw * 0.18)} ${n(-sw * 0.4)} ${n(sw * 0.36)} 0v${n(sh * 0.22)}z`, P.lemon, 1.6);
  const count = Math.max(10, Math.round(w / 70));
  for (let i = 0; i < count; i++) {
    const cx = w * ((i + 0.5) / count) + (((seed >>> i % 24) % 9) - 4) * w * 0.002;
    if (Math.abs(cx - w * 0.5) < w * 0.11) continue;
    const sw = Math.max(8, w * (0.011 + ((seed >>> (i + 3) % 24) % 4) * 0.003));
    out += spire(cx, sw, top * (0.3 + ((seed >>> (i + 7) % 24) % 5) * 0.06));
  }
  // Two bell towers, square, a dome of verdigris each.
  for (const x of [0.3, 0.71]) {
    const bw = w * 0.034;
    const bh = top * 0.5;
    const cx = w * x;
    out += rect(cx - bw / 2, foot - bh, bw, bh, P.concrete2, 2.4) + path(`M${n(cx - bw / 2)} ${n(foot - bh)}q${n(bw / 2)} ${n(-bw * 0.9)} ${n(bw)} 0z`, P.verdigris, 2.4) + path(`M${n(cx - bw * 0.22)} ${n(foot - bh * 0.6)}v${n(-bh * 0.22)}q${n(bw * 0.22)} ${n(-bw * 0.3)} ${n(bw * 0.44)} 0v${n(bh * 0.22)}z`, P.lemon, 1.6);
  }
  // The cathedral: two towers either side of the nave's gable, its rose window and its door.
  const c = w * 0.5;
  const nave = w * 0.12;
  const tw = w * 0.024;
  const rose = Math.min(nave * 0.2, top * 0.12);
  out += spire(c - nave / 2 - tw / 2, tw, top * 0.74) + spire(c + nave / 2 + tw / 2, tw, top * 0.74);
  out += poly([[c - nave / 2, foot], [c - nave / 2, foot - top * 0.42], [c, foot - top * 0.66], [c + nave / 2, foot - top * 0.42], [c + nave / 2, foot]], P.concrete, 2.6);
  out += circle(c, foot - top * 0.4, rose, P.lemon, 2.4) + stroke(`M${n(c - rose)} ${n(foot - top * 0.4)}h${n(2 * rose)}M${n(c)} ${n(foot - top * 0.4 - rose)}v${n(2 * rose)}`, K, 1.6);
  out += path(`M${n(c - nave * 0.1)} ${n(foot)}v${n(-top * 0.12)}q${n(nave * 0.1)} ${n(-top * 0.1)} ${n(nave * 0.2)} 0v${n(top * 0.12)}z`, P.keyDeep, 2);
  // The old wall along the foot, its battlements.
  out += rect(0, foot, w, top - foot, P.concrete2, 2.4);
  const merlons = Math.max(12, Math.round(w / 64));
  for (let i = 0; i < merlons; i++) out += rect((i + 0.2) * (w / merlons), foot - top * 0.04, (w / merlons) * 0.5, top * 0.04, P.concrete2, 1.6);
  return out;
}

/** A plate: the place in its top four tenths, the dark ground under it (LN314), a long level line where the figures stand. */
function plate(act: number, seed: string): string {
  const w = 1600;
  const h = 900;
  const top = h * 0.4;
  return pictureSvg(w, h, skyline(act, w, top, seed) + `<rect y="${n(top)}" width="${w}" height="${n(h - top)}" fill="${P.key}"/>` + stroke(`M0 ${n(h * 0.72)}H${w}`, P.pencil, 3));
}

/**
 * DON'T, written across the foot of a gods' gift `px` across, over the fingers that hold it out (offer.tsx), in the hand
 * the opening's page warns her in (skin/hand.ts): lettering that is the picture's, drawn into it, so no reader takes it
 * for words on the page. Regression (T7 r5, the cold read: the gift's DON'T read as words, three readers of three would
 * cut it, and ran into the tile's words, "DON'Tthe Kick More").
 */
export function dont(px: number): string {
  let x = 0;
  const letters = [..."DON'T"].map((ch, i) => {
    const [advance, d] = HAND[ch]!, at = x;
    x += advance + 5;
    return `<path d="${d}" transform="translate(${at} ${[1, 3, 0, 1, -1][i]!})"/>`;
  });
  const k = (px * 0.82) / x;
  const word = (ink: string, width: number, more = ""): string => `<g fill="none" stroke="${ink}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${more}>${letters.join("")}</g>`;
  return pictureSvg(px, px, `<g transform="translate(${n(px * 0.1)} ${n(px * 0.96 - 45 * k)}) rotate(-7) scale(${n(k)}) skewX(-9)">${word(P.key, 15, ' opacity="0.9"')}${word(P.uv, 10, ' opacity="0.7"')}${word(P.chalk, 6)}</g>`);
}

/** A card's picture: the mark of its trick's kind over the act's inks. She comes with the picture. */
function cardPicture(id: string): string {
  const w = 400;
  const h = 200;
  const line = (game.content.cards as Readonly<Record<string, { readonly mech?: { readonly line?: { readonly kind?: string | null; readonly symbols?: readonly [Readonly<Record<string, number>>, unknown] } } }>>)[id]?.mech?.line;
  const kind = line?.kind ?? null;
  const half = line?.symbols?.[0]["spin"] ?? 0;
  const sky = `<rect width="${w}" height="${h}" fill="${P.cobalt}"/><rect y="${h * 0.7}" width="${w}" height="${h * 0.3}" fill="${P.key}"/>`;
  let mark = "";
  if (kind === "grind") mark = limb([[w * 0.15, h * 0.66], [w * 0.85, h * 0.6]], P.concrete, 5);
  else if (kind === "flip") mark = stroke(`M${n(w * 0.38)} ${n(h * 0.75)}q${n(w * 0.12)} 24 ${n(w * 0.24)} 0`, P.paper, 4) + stroke(`M${n(w * 0.6)} ${n(h * 0.68)}l8 8l-10 4`, P.paper, 4);
  else if (kind === "spin") for (let i = 0; i < Math.max(1, half); i++) mark += stroke(`M${n(w * 0.5 - 50 - i * 12)} ${n(h * 0.4)}a${n(54 + i * 12)} ${n(26 + i * 6)} 0 0 0 ${n(108 + i * 24)} 0`, P.paper, 3);
  else if (kind === null && line !== undefined) mark = path(`M${n(w * 0.2)} ${n(h * 0.92)}v-20h40v-20h40v-20h40v60z`, P.concrete2, 3);
  else mark = circle(w * 0.78, h * 0.3, 26, P.paper, 3);
  return pictureSvg(w, h, sky + mark);
}

/** A part whose picture has not come: its name's first letters on a round sticker. Each has its own (skin/partshots.ts). */
function partPicture(id: string): string {
  const letters = id.split("_").map((w) => w.charAt(0).toUpperCase()).join("").slice(0, 3);
  return pictureSvg(100, 100, circle(50, 50, 40, P.concrete) + `<text x="50" y="62" text-anchor="middle" font-family="Arial Narrow, Arial, sans-serif" font-weight="700" font-size="34" fill="${P.chalk}">${letters}</text>`);
}

/** Anything else: a framed paper box with a diagonal, so a missing picture is plain to see. */
const missing = (): string => pictureSvg(160, 90, rect(2, 2, 156, 86, P.paper2, 2) + stroke("M2 2L158 88", K, 1.5));

/** A key's act: a plate's place, a case's act, the act a key names (`act2`, `a3-`), else 1. */
function actOf(key: string): number {
  if (key.startsWith("bg/front")) return 2;
  if (key.startsWith("bg/dome")) return 3;
  const c = /^bg\/case\/([a-z0-9_]+)$/.exec(key);
  if (c !== null) return (game.content.cases as Readonly<Record<string, { readonly act: number }>>)[c[1]!]?.act ?? 1;
  const m = /(?:act|a)([1-4])(?![0-9])/.exec(key);
  return m === null ? 1 : Number(m[1]);
}

/** The drawing for an art key; null for one it does not draw: a story's picture, and whoever is a figure. */
export const standIn = (art: string): string | null => {
  if (art.startsWith("bg/")) return plate(actOf(art), art);
  if (art.startsWith("card/")) return cardPicture(art.slice("card/".length));
  if (art.startsWith("relic/")) return partPicture(art.slice("relic/".length));
  return null;
};

/** The drawing for any key: its stand-in, else the missing box. */
export const standInOrMissing = (art: string): string => standIn(art) ?? missing();
