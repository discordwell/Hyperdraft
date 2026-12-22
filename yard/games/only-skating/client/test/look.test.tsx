// The look (T7 r1, the look unit, 2026-12-14): the skin's inks, the glyphs, the finals and the stand-ins, held to the
// style packet (docs/yard/only-skating/style/packet-hot-rose.md) and to what the stage asks of them.
//
// - Every glyph name of the contract and every party's face is drawn, with a title.
// - Every final the art run keeps is named and drawn by the shell's own call for its name (art/names.ts `callOf`).
// - Every foe of the pack draws its idle, attack and hit (a boss its contact and defeat too) as a final or a stand-in
//   of its own, each pose its own drawing, and no two parties' stand-ins are one drawing.
// - No ink of the skin is red, orange or near black (L58; the packet: "nothing is orange, red, gold, brown or warm";
//   the art check's own bands, tools/art/check/measure.py), and the metal dead are a cool silver, never bone (LN314).
// - A fight on Act 1 or 2 stands on the dark ground (LN314), at the plate's own size so a resize never stretches it,
//   and the skin's words read against what they stand on (`screen.contrast-floor`).

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LIMITS } from "../../../../harness/targets.ts";
import { callOf, loadsFinal } from "../../../../packages/shell/src/art/names.ts";
import { skinVars } from "../../../../packages/shell/src/theme/css.ts";
import { game } from "../../content/index.ts";
import { FINAL_NAMES, HERO_ART, LIFTS, PLATE_PX, VEILED, art, darkKey, look, stage } from "../art.tsx";
import { AS, LAND_POSE, WIPE_OUT_POSE } from "../beats.tsx";
import { glyphs } from "../glyphs.tsx";
import { ART, GLYPHS, PARTY_FACES, SEVEN_TWENTY, cardSlug } from "../shape.tsx";
import { PALETTE, skins, zine } from "../skin.tsx";
import { FIGURE_IDS, partyOfFoe, standIn } from "../standins.tsx";

const FINALS_DIR = join(import.meta.dirname, "../../../../../art-runs/yard-only-skating/final/hot-rose");
const ENEMIES = game.content.enemies as Readonly<Record<string, { readonly role: string }>>;

// ---- colour, by the art check's own method (measure.py): sRGB to CIELAB D65, the hue band by HSV hue ------------------

const rgbOf = (hex: string): readonly [number, number, number] => {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (m === null) throw new Error(`not a #rrggbb ink: ${hex}`);
  const v = Number.parseInt(m[1]!, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};

function lab(hex: string): { readonly L: number; readonly a: number; readonly b: number; readonly C: number } {
  const lin = rgbOf(hex).map((c) => {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  const [r, g, b] = lin as [number, number, number];
  const xyz = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883];
  const f = xyz.map((t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116));
  const L = 116 * f[1]! - 16;
  const A = 500 * (f[0]! - f[1]!);
  const B = 200 * (f[1]! - f[2]!);
  return { L, a: A, b: B, C: Math.hypot(A, B) };
}

function hsvHue(hex: string): number {
  const [r, g, b] = rgbOf(hex).map((c) => c / 255) as [number, number, number];
  const mx = Math.max(r, g, b);
  const d = Math.max(mx - Math.min(r, g, b), 1e-9);
  const h = mx === r ? (((g - b) / d) % 6 + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60) % 360;
}

/** The art check's band names, 30 degrees each, centred on red 0, orange 30 (measure.py `band_of`). */
const BANDS = ["red", "orange", "yellow", "lime", "green", "emerald", "cyan", "azure", "blue", "violet", "magenta", "rose"] as const;
const bandOf = (hex: string): (typeof BANDS)[number] => BANDS[Math.floor(((hsvHue(hex) + 15) % 360) / 30)]!;

/** WCAG's contrast ratio, as the facts step reads `screen.contrast-floor`. */
function contrast(fg: string, bg: string): number {
  const lum = (hex: string): number => {
    const [r, g, b] = rgbOf(hex).map((c) => {
      const x = c / 255;
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Every ink the skin installs: its tokens, its game tokens and the palette. */
function skinInks(): readonly { readonly name: string; readonly ink: string }[] {
  const out: { name: string; ink: string }[] = Object.entries(PALETTE).map(([name, ink]) => ({ name: `PALETTE.${name}`, ink }));
  for (const [k, v] of Object.entries(skinVars(zine))) if (/^#[0-9a-f]{6}$/i.test(v)) out.push({ name: k, ink: v });
  return out;
}

/** The width and height a WebP file's header gives (VP8, VP8L or VP8X). */
function webpSize(path: string): { readonly w: number; readonly h: number } {
  const b = readFileSync(path);
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  if (kind === "VP8L") {
    const bits = b.readUInt32LE(21);
    return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (kind === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  throw new Error(`${path}: not a WebP header`);
}

/** A figure final's canvas: its WebP header's size. */
const webpCanvas = (path: string): { readonly w: number; readonly h: number } => webpSize(path);

/** Whether every tag in an SVG body closes in order (a body that does not is drawn blank by the browser). */
function balanced(svg: string): boolean {
  const stack: string[] = [];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
    if (m[3] === "/") continue;
    if (m[1] === "/") {
      if (stack.pop() !== m[2]) return false;
    } else stack.push(m[2]!);
  }
  return stack.length === 0;
}

describe("the glyphs", () => {
  it("draws every name of the contract and every party's face, each with a title", () => {
    for (const name of [...GLYPHS, ...PARTY_FACES]) {
      const g = glyphs[name];
      expect(g, name).toBeDefined();
      expect(g!.svg.length, name).toBeGreaterThan(20);
      expect(balanced(g!.svg), name).toBe(true);
      expect(g!.title.trim().length, name).toBeGreaterThan(0);
    }
  });

  it("draws the shell's own defaults, the four kinds and a card of none, and the look's name for Hands", () => {
    for (const name of ["unread", "left", "waits", "spin", "flip", "grind", "hands", "grab", "plain"]) expect(glyphs[name], name).toBeDefined();
  });

  it("titles each party's face by the bible's name for it", () => {
    expect(glyphs["face-conscripts"]?.title).toBe("The Levy");
  });

  // LN624: a blessing is its god's, each god's mark its kind's symbol cut as their crack. Grip is her own count (LN600).
  it("gives every god's mark and the debt the gods' light, and nothing else on the run bar", () => {
    for (const g of ["debt", "god-spin", "god-grind", "god-hands", "god-flip", "dues"]) expect(glyphs[g]!.svg, g).toContain(PALETTE.uv);
    for (const g of ["health", "gold", "deck", "map", "energy", "relic", "guard", "hit", "grip", "spin", "grind", "hands", "flip"]) expect(glyphs[g]!.svg, g).not.toContain(PALETTE.uv);
  });
});

describe("the finals", () => {
  it("names every final the art run keeps, each a file on disk", () => {
    expect(FINAL_NAMES.length).toBeGreaterThan(0);
    for (const name of FINAL_NAMES) expect(existsSync(join(FINALS_DIR, `${name}.webp`)), name).toBe(true);
  });

  it("draws each final by the shell's call for its name, from its own file", () => {
    for (const name of FINAL_NAMES) {
      const call = callOf(name, HERO_ART)!;
      const url = call.kind === "figure" ? art.figure(call.art, call.pose) : art.picture(call.key);
      expect(url, name).not.toBeNull();
      expect(loadsFinal(url!, name), `${name}: ${url}`).toBe(true);
    }
  });

  it("draws Scuff as hero and as player alike (LN331)", () => {
    expect(art.hero).toBe("player");
    for (const pose of ["idle", "attack", "hit"]) expect(art.figure("hero", pose)).toBe(art.figure(ART.hero, pose));
  });

  it("lends no final to another foe but the Unbending's to the Sentry", () => {
    expect(look.figureArt("knight")).toBe("enemy/unbending");
    for (const id of Object.keys(ENEMIES).filter((e) => e !== "knight")) expect(look.figureArt(id), id).toBe(`enemy/${id}`);
  });

  it("puts a card's picture on its face only where the art run painted that card", () => {
    const painted = Object.keys(game.content.cards).filter((c) => look.cardArt(c) !== null);
    expect(painted.sort()).toEqual(["carve", "kickflip", "ollie"]);
  });
});

describe("the figures", () => {
  it("draws every foe of the pack in each of its poses, idle first, as a final or a stand-in", () => {
    for (const id of Object.keys(ENEMIES)) {
      const key = look.figureArt(id);
      const poses = stage.poses(key);
      expect(poses[0], id).toBe("idle");
      for (const p of ["idle", "attack", "hit"]) expect(poses, id).toContain(p);
      if (ENEMIES[id]!.role === "boss") for (const p of ["contact", "defeat"]) expect(poses, id).toContain(p);
      for (const p of poses) expect(art.figure(key, p), `${id} ${p}`).not.toBeNull();
    }
  });

  it("draws each pose of a stand-in as its own drawing, never one drawing leaned", () => {
    for (const id of FIGURE_IDS) {
      const drawn = ["idle", "attack", "hit"].map((p) => standIn(`enemy/${id}`, p));
      expect(new Set(drawn).size, id).toBe(3);
    }
  });

  it("draws no two parties' stand-ins alike", () => {
    const byParty = new Map<string, string>();
    for (const id of Object.keys(ENEMIES)) {
      const party = partyOfFoe(id);
      expect(party, id).not.toBeNull();
      const svg = standIn(`enemy/${id}`, "idle")!;
      for (const [other, seen] of byParty) if (other !== party) expect(seen === svg, `${id} drawn as ${other}`).toBe(false);
      byParty.set(party!, svg);
    }
  });

  it("draws the metal dead in a cool silver, never bone (LN314 finding 4)", () => {
    const silver = lab(PALETTE.silver);
    expect(silver.b).toBeLessThan(0);
    expect(silver.C).toBeLessThan(12);
    for (const id of ["crater_attendant", "deep_attendant", "lord"]) expect(standIn(`enemy/${id}`, "idle"), id).toContain(PALETTE.silver);
  });

  it("plans a pose made in code for the 720, her pop and the beats' own poses, and a card's pose falls back to one the stage draws (style/poses.json; LN331)", () => {
    const plan = JSON.parse(readFileSync(join(import.meta.dirname, "../../style/poses.json"), "utf8")) as { readonly painted: readonly string[]; readonly code: readonly string[] };
    // The beats' own poses (the integrator, 2026-12-14: `land` and `bail` were named on her and planned nowhere, LN329).
    for (const pose of [SEVEN_TWENTY, "pop", LAND_POSE, WIPE_OUT_POSE]) expect(plan.code, pose).toContain(pose);
    for (const pose of plan.code) expect(plan.painted, pose).not.toContain(pose);
    // A card's pose is its slug, with the stage's own attack or play to fall back on (beats.tsx `AS`): a card the plan
    // has no move for yet (T4 r4's new pool; ask T4-card-poses to the look) is drawn by its fallback, never blank.
    const played = Object.entries(game.content.cards as Readonly<Record<string, { readonly type: string }>>)
      .filter(([, c]) => c.type !== "junk")
      .map(([id]) => cardSlug(id));
    expect(played.length).toBeGreaterThan(0);
    for (const fallback of [AS.trick, AS.card, AS.wipeOut]) expect(["attack", "play", "hit"], fallback).toContain(fallback);
  });

  it("raises Scuff's air off the ground, drawn by her painted pop", () => {
    expect(stage.poses(ART.hero)).toEqual(["idle", "attack", "hit", "pop", SEVEN_TWENTY]);
    for (const pose of ["pop", SEVEN_TWENTY]) expect(LIFTS[ART.hero]?.[pose], pose).toBeGreaterThan(0);
    expect(art.figure(ART.hero, "pop")).toBe(art.figure(ART.hero, "attack"));
  });

  it("draws a 720 as her pop with its four spin lines, at the scale her idle sets", () => {
    const url = art.figure(ART.hero, SEVEN_TWENTY)!;
    expect(url.startsWith("data:image/svg+xml")).toBe(true);
    const svg = decodeURIComponent(url.slice(url.indexOf(",") + 1));
    const canvas = webpCanvas(join(FINALS_DIR, "char.player.attack.webp"));
    // drawn at half its view box: the stage rasterizes a drawing at twice its size, so a unit is a pixel of her file
    const box = /width="([0-9.]+)" height="([0-9.]+)" viewBox="(-?[0-9.]+) 0 ([0-9.]+) ([0-9.]+)"/.exec(svg)!;
    expect(Number(box[2])).toBe(canvas.h / 2);
    expect(Number(box[1])).toBe(Number(box[4]) / 2);
    expect(Number(box[5])).toBe(canvas.h);
    expect(svg).toMatch(new RegExp(`<image href="data:image/webp;base64,[A-Za-z0-9+/=]{1000,}" width="${canvas.w}" height="${canvas.h}"/>`));
    // four half turns, two near and two far, each a paper line in a key edge, clear of her wheels
    const arcs = [...svg.matchAll(new RegExp(`<path d="M(-?[0-9]+) ([0-9]+)A([0-9]+) ([0-9]+) 0 0 [01] [0-9]+ [0-9]+" fill="none" stroke="${PALETTE.paper}"`, "g"))];
    expect(arcs.length).toBe(4);
    for (const a of arcs) expect(Number(a[2]) + Number(a[4])).toBeLessThan(canvas.h * 0.85);
  });
});

describe("the ground", () => {
  it("stands Act 1's and Act 2's fights and the home on the dark ground, and leaves the dome's noon bare", () => {
    for (const act of [1, 2]) expect(stage.backdrop(ART.plate(act)), `act ${act}`).toEqual({ picture: darkKey(ART.plate(act)) });
    expect(stage.backdrop(ART.home)).toEqual({ picture: darkKey(ART.home) });
    expect(stage.backdrop(ART.plate(3))).toEqual({ picture: ART.plate(3) });
  });

  it("serves the dark ground as a picture at the plate's own size, so the stage covers it and a resize never stretches it", () => {
    for (const plate of Object.keys(VEILED)) {
      const size = webpSize(join(FINALS_DIR, `${plate.replaceAll("/", ".")}.webp`));
      expect(size, plate).toEqual(PLATE_PX);
      const url = art.picture(darkKey(plate));
      expect(url, plate).not.toBeNull();
      const svg = decodeURIComponent(url!.slice(url!.indexOf(",") + 1));
      expect(svg, plate).toContain(`width="${PLATE_PX.w}" height="${PLATE_PX.h}"`);
      expect(svg, plate).toMatch(/<image href="data:image\/webp;base64,[A-Za-z0-9+/=]{1000,}"/);
      expect(svg, plate).toContain(`fill="${PALETTE.key}"`);
      // the veil starts at the place's foot, never inside the band the art check reads the place by
      expect(VEILED[plate]!, plate).toBeGreaterThan(0.38);
      expect(VEILED[plate]!, plate).toBeLessThan(0.5);
    }
    // the final itself is still drawn by its own name (the wiring check asks for it)
    expect(loadsFinal(art.picture(ART.plate(1))!, "bg.city.stair")).toBe(true);
  });

  it("rims every figure in bare paper on that ground (the skin's keyline)", () => {
    expect(zine.tokens.stage.keyline).toBe(PALETTE.paper);
    expect(contrast(PALETTE.paper, PALETTE.key)).toBeGreaterThan(7);
  });
});

describe("the inks", () => {
  it("has no ink that is red, orange or near black", () => {
    for (const { name, ink } of skinInks()) {
      const c = lab(ink);
      expect(c.L, `${name} ${ink} is near black`).toBeGreaterThanOrEqual(20);
      if (c.C >= 12) expect(["red", "orange"], `${name} ${ink} is ${bandOf(ink)}`).not.toContain(bandOf(ink));
    }
  });

  it("keeps hot rose and ultraviolet in their own bands", () => {
    expect(bandOf(PALETTE.rose)).toBe("rose");
    expect(bandOf(PALETTE.uv)).toBe("violet");
  });

  it("writes every game token under a name the stylesheet takes", () => {
    expect(() => skinVars(zine)).not.toThrow();
    expect(skinVars(zine)["--game-rose"]).toBe(PALETTE.rose);
    expect(skins.pick(null, null)).toBe(zine);
  });

  // The integrator, 2026-12-14: the offer read `--game-gods`, which the skin never wrote, so every gift drew in the
  // focus ink (rose, Scuff's) and not the gods' ultraviolet. A token a page reads and the skin lacks falls back silently.
  it("writes every game token a page of the client reads, the gods' ink ultraviolet", () => {
    const dir = join(import.meta.dirname, "..");
    const vars = skinVars(zine);
    const read = new Set<string>();
    for (const f of readdirSync(dir).filter((n) => /\.tsx?$/.test(n))) {
      for (const m of readFileSync(join(dir, f), "utf8").matchAll(/var\((--game-[a-z0-9-]+)/g)) read.add(m[1]!);
    }
    expect(read.size).toBeGreaterThan(0);
    for (const name of read) expect(vars[name], `${name} is read and never written`).toBeDefined();
    expect(vars["--game-gods"]).toBe(PALETTE.uv);
  });

  it("sets the skin's words on what they stand on above the contrast floor", () => {
    const floor = LIMITS["screen.contrast-floor"].value;
    const t = zine.tokens;
    const pairs: readonly (readonly [string, string, string])[] = [
      ["body", t.paper, t.ground],
      ["paper", t.onPaper, t.paper],
      ["ink", t.paper, t.ink],
      ["button", t.button.text, t.button.fill],
      ["hot", t.hot.text, t.hot.fill],
      ["tip", t.tip.text, t.tip.fill],
      ["chip", t.chip.text, t.chip.fill],
      ["plate", t.plate.text, t.plate.fill],
      ["card", t.card.text, t.card.fill],
      ["card back", t.card.back.text, t.card.back.fill],
      ["line", t.line, t.ground],
    ];
    for (const [name, fg, bg] of pairs) expect(contrast(fg, bg), name).toBeGreaterThanOrEqual(floor);
  });
});
