// The art unit's tests (the early slice, 2026-12-14; contract.md section 8): every final of the kept style is reached
// by the shell's call for its name and draws its own file; each figure's poses, a card's pose drawing its car at work;
// every figure's measured size; the three logos; a stand-in of every kind in the packet's palette; the glyphs; the
// skin's colours by role (nothing near black, nothing orange, raspberry the Devil's alone, rarity in no paint) and its
// contrast; no colour literal outside the skin; the title page; the sizes and screens tools; the packet's mends
// (LN279); a car's words and the seams' busts as the painter gets them (G1 r3). Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/art.test.tsx --maxWorkers 2

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape, Skin } from "../../../../packages/shell/src/game.ts";
import { KEY, SAVE_REFUSED, introScreens, storageKey } from "../../../../packages/shell/src/game.ts";
import { REGULAR_UNDO } from "../../../../packages/shell/src/app/starts.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { callOf, loadsFinal } from "../../../../packages/shell/src/art/names.ts";
import { backdropSource } from "../../../../packages/shell/src/stage/place.ts";
import type { Frame } from "../../../../packages/shell/gfx/frames.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import type { Line } from "../../../../packages/core/src/index.ts";
import { readPacket } from "../../../../tools/art/packets.ts";
import { artPaths, catalogFor, loadGame } from "../../../../tools/art/catalog.ts";
import { isSkip, skipAs } from "../../../../tools/art/jobs.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { HIRED, drawnAs } from "../../content/keys.ts";
import CAPS from "../rail/caps.json" with { type: "json" };
import type { CardData } from "../../mechanics/types.ts";
import { PAINTS, TRAIN } from "../../mechanics/types.ts";
import { FINAL_DIR, readSizesFile, sizeFaults, sizesFile, webpSize } from "../../art/sizes.ts";
import { readGrown } from "../../art/grown.ts";
import { FRAMES, SCREENS, jobsOf, missingScreens } from "../../art/screens.ts";
import { FINAL_NAMES, HERO_ART, LOGO, aspectOf, art, figureUrl, finalUrl, hasOwnCar, paintedId, sentShare, stage, standInKind } from "../art.tsx";
import { SHELL_GLYPHS, glyphs } from "../glyphs.tsx";
import { INTRO } from "../intro.ts";
import type { Staging } from "../staged.tsx";
import { MOUTHS } from "../scenes.tsx";
import { panelKey } from "../pages.tsx";
import { STOP_SCENES } from "../../content/seams.ts";
import { signs } from "../../wiki/signs.ts";
import { Front, PAINTED_LOW, painted, shownOf } from "../staged.tsx";
import { client } from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { GLYPHS } from "../shape.tsx";
import { SIZES } from "../sizes.tsx";
import { ALL_INKS, INK, NIGHT, PAINT, RARITY, nightLine, skins } from "../skin.tsx";
import { START_LINK } from "../start.tsx";
import { MARK_TIPS, TITLE_LINE } from "../title.tsx";
import { redraw } from "./page-at.tsx";

const YARD = join(import.meta.dirname, "../../../..");
const CLIENT = join(import.meta.dirname, "..");
const MANIFEST = readManifest("last-train");
/** The kept style's finals, as the manifest names them. */
const FINALS_DIR = join(MANIFEST.root, MANIFEST.art?.run ?? "", "final", MANIFEST.art?.style ?? "");
const STAND_IN_BOX = { w: 240, h: 480 } as const;
const ENEMIES = Object.keys(game.content.enemies);
const CARDS = game.content.cards as Readonly<Record<string, { readonly name: string; readonly mech?: Readonly<Record<string, unknown>> }>>;
/** The junk cards, which the train carries on a bare flatcar. */
const JUNK: readonly string[] = ["cinder", "ear_tag", "boxcar"];
/** The cards the train carries as a car (every card but the junk ones, a hired foe's, which stands on the bare flatcar itself, hired.ts, and a bottle, which is never coupled). */
const CAR_KINDS = Object.keys(CARDS).filter((k) => { const data = CARDS[k]!.mech?.[TRAIN] as CardData | undefined; return data !== undefined && data.bottle !== true && !JUNK.includes(k) && k !== HIRED; });

/** The file a URL of the client's names, as vitest serves it: a file URL, or vite's `/@fs/` path. */
function fileOf(url: string): string {
  if (url.startsWith("/@fs/")) return decodeURIComponent(url.slice("/@fs".length).split("?")[0]!);
  return decodeURIComponent(new URL(url).pathname);
}
/** Whether a URL is the final `name`'s file in the kept style's folder. */
const isFinal = (url: string | null, name: string): boolean => url !== null && loadsFinal(url, name) && fileOf(url) === join(FINALS_DIR, `${name}.webp`);

const coloursIn = (svg: string): string[] => [...svg.matchAll(/#[0-9A-Fa-f]{6}\b/g)].map((m) => m[0].toUpperCase());

// ---- colour, as the art check measures it (tools/art/check/measure.py) -------------------------------------------

type RGB = readonly [number, number, number];
const rgbOf = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as RGB;
function lab(hex: string): { readonly L: number; readonly C: number } {
  const [r, g, b] = rgbOf(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as unknown as RGB;
  const xyz = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883];
  const f = xyz.map((t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116));
  return { L: 116 * f[1]! - 16, C: Math.hypot(500 * (f[0]! - f[1]!), 200 * (f[1]! - f[2]!)) };
}
function hue(hex: string): number {
  const [r, g, b] = rgbOf(hex);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (d === 0) return 0;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
const redOrOrange = (hex: string): boolean => {
  const { L, C } = lab(hex);
  const h = hue(hex);
  return C >= 20 && L >= 20 && (h >= 345 || h < 45);
};
const nearBlack = (hex: string): boolean => lab(hex).L < 20;

// ---- a skin's contrast (packages/shell/test/contrast.test.ts, which a T7 copies for its own skin) -------------------

const lin = (v: number): number => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const lum = (c: RGB): number => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a: string, b: string): number => {
  const [x, y] = [lum(rgbOf(a)), lum(rgbOf(b))].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};
function contrastFaults(skin: Skin): string[] {
  const t = skin.tokens;
  const pairs: readonly [string, string, string, number][] = [
    ["paper on ink", t.paper, t.ink, 4.5],
    ["paper on the ground", t.paper, t.ground, 4.5],
    ["text on paper", t.onPaper, t.paper, 4.5],
    ["hot", t.hot.text, t.hot.fill, 3],
    ["button", t.button.text, t.button.fill, 4.5],
    ["tooltip", t.tip.text, t.tip.fill, 4.5],
    ["chip", t.chip.text, t.chip.fill, 4.5],
    ["plate", t.plate.text, t.plate.fill, 4.5],
    ["health numbers", t.plate.text, t.plate.back, 4.5],
    ["card text", t.card.text, t.card.fill, 4.5],
    ["card back's mark", t.card.back.text, t.card.back.fill, 3],
    ["focus ring on the ground", t.focus, t.ground, 3],
    ...Object.entries(t.plate.health).map(([k, v]) => [`${k}'s health on its trough`, v, t.plate.trough, 1.5] as [string, string, string, number]),
  ];
  return pairs.flatMap(([what, a, b, least]) => (ratio(a, b) < least ? [`${skin.id} ${what}: ${ratio(a, b).toFixed(2)} < ${least}`] : []));
}

/** Every colour a skin's tokens hold, each with where it is. */
function tokenColours(s: Skin): readonly (readonly [string, string])[] {
  const out: [string, string][] = [];
  const walk = (at: string, v: unknown): void => {
    if (typeof v === "string" && /^#[0-9A-Fa-f]{6}$/.test(v)) out.push([at, v.toUpperCase()]);
    else if (typeof v === "object" && v !== null) for (const [k, x] of Object.entries(v)) walk(at === "" ? k : `${at}.${k}`, x);
  };
  walk("tokens", s.tokens);
  walk("game", s.game);
  return out;
}

// ---- the tests ----------------------------------------------------------------------------------------------------

describe("the finals", () => {
  it("serves every final of the kept style, each reached by the shell's call for its name and drawing its own file (screen.wired)", () => {
    const kept = readdirSync(FINALS_DIR).filter((f) => f.endsWith(".webp")).map((f) => f.replace(/\.webp$/, "")).sort();
    expect(kept.length).toBeGreaterThan(150);
    expect([...FINAL_NAMES]).toEqual(kept);
    expect(art.hero).toBe("player");
    for (const name of kept) {
      const call = callOf(name, art.hero ?? null);
      expect(call, name).not.toBeNull();
      const url = call!.kind === "figure" ? art.figure(call!.art, call!.pose) : art.picture(call!.key);
      expect(isFinal(url, name), `${name} drew ${url}`).toBe(true);
    }
  });

  // LN305, LN308, LN312, LN375: the three logos wired by name.
  it("draws the three logos from their finals by name", () => {
    expect(isFinal(art.picture(LOGO.title), "logo.last_train")).toBe(true);
    expect(isFinal(art.picture(LOGO.railway), "logo.cowtrain")).toBe(true);
    expect(isFinal(art.picture(LOGO.authority), "logo.cowtrans")).toBe(true);
  });

  it("stands each act's fight on its place's picture, through the shell's own reading of the stage table", () => {
    for (const [key, name] of [["bg/low_country/line", "bg.low_country.line"], ["bg/steerworks/flats", "bg.steerworks.flats"], ["bg/over_the_moon/trestles", "bg.over_the_moon.trestles"]] as const) {
      const s = backdropSource(stage, art, key, { w: 1440, h: 900 });
      expect(s.kind, key).toBe("picture");
      expect(isFinal(s.kind === "picture" ? s.url : null, name), key).toBe(true);
    }
  });

  /** Never painted: it is missing, and the page draws its stand-in. */
  const ASKED = new Set(["card.boxcar"]);
  /** Whether the page draws the picture where it is painted, and nothing under its name where it is only asked for. */
  const placed = (name: string, url: string | null): boolean => (FINAL_NAMES.includes(name) ? isFinal(url, name) : ASKED.has(name));

  it("gives every card of the pack its picture, and every card the train carries its car at rest, and at work where that is painted", () => {
    // A hired foe's card has the picture of the card that hired it.
    expect(art.picture(`card/${HIRED}`)).toBe(art.picture("card/youre_hired"));
    const own = Object.keys(CARDS).filter((k) => k !== HIRED);
    for (const kind of own) expect(placed(`card.${kind}`, art.picture(`card/${kind}`)), kind).toBe(true);
    expect(CAR_KINDS.length).toBeGreaterThanOrEqual(39);
    for (const kind of CAR_KINDS) {
      expect(placed(`char.car_${kind}.idle`, art.figure(`car_${kind}`, "idle")), kind).toBe(true);
      if (FINAL_NAMES.includes(`char.car_${kind}.attack`)) expect(isFinal(art.figure(`car_${kind}`, "attack"), `char.car_${kind}.attack`), kind).toBe(true);
    }
    const pictures = own.flatMap((kind) => art.picture(`card/${kind}`) ?? []);
    expect(new Set(pictures).size).toBe(pictures.length);
  });

  it("draws a carriage not painted at work as it stands at rest, and one not painted at all as the bare carriage", () => {
    for (const kind of CAR_KINDS)
      if (!FINAL_NAMES.includes(`char.car_${kind}.attack`)) expect(art.figure(`car_${kind}`, "attack"), kind).toBe(art.figure(hasOwnCar(kind) ? `car_${kind}` : "car_empty", "idle"));
  });

  it("has a cap that fits every foe, for whoever You're Hired puts on the train", () => {
    expect(Object.keys(game.content.enemies).map(drawnAs).filter((k) => !(k in CAPS))).toEqual([]);
  });

  it("gives every fitting of the pack its picture", () => {
    for (const id of Object.keys(game.content.relics)) expect(placed(`relic.${id}`, art.picture(`relic/${id}`)), id).toBe(true);
  });
});

describe("the figures", () => {
  it("draws Daisy as hero and as player, and every foe of the pack, in its idle, attack and hit; one painted at rest alone stands so in all three", () => {
    for (const key of ["hero", "player"]) for (const pose of ["idle", "attack", "hit"]) expect(isFinal(art.figure(key, pose), `char.player.${pose}`), `${key} ${pose}`).toBe(true);
    for (const id of ENEMIES) {
      const own = (pose: string): boolean => FINAL_NAMES.includes(`char.${drawnAs(id)}.${pose}`);
      // His blow and his hit are painted from his rest and go in together (art/take-in.ts): never one of them beside another's.
      expect([own("idle"), own("attack")], id).toEqual([true, own("hit")]);
      for (const pose of ["idle", "attack", "hit"]) expect(isFinal(art.figure(`enemy/${id}`, pose), `char.${drawnAs(id)}.${own(pose) ? pose : "idle"}`), `${id} ${pose}`).toBe(true);
    }
  });

  it("draws the train's own figures by their bare ids", () => {
    for (const id of ["engine", "car_empty", "car_caboose", "car_coal_shovel"]) expect(isFinal(art.figure(id, "idle"), `char.${id}.idle`), id).toBe(true);
    expect(isFinal(art.figure("enemy/engine", "idle"), "char.engine.idle")).toBe(true);
  });

  // LN330: a pose beat whose pose is the acting card's kind comes before each attack; the figure at work draws its attack.
  it("draws a figure in a card's pose at work, and in a pose it has no picture of in its idle", () => {
    expect(isFinal(figureUrl("car_steam_hammer", "steam_hammer"), "char.car_steam_hammer.attack")).toBe(true);
    expect(isFinal(figureUrl("hero", "coal_shovel"), "char.player.attack")).toBe(true);
    // the engine and the caboose have no picture at work, and no car a hit
    expect(isFinal(figureUrl("engine", "coal_shovel"), "char.engine.idle")).toBe(true);
    expect(isFinal(figureUrl("car_caboose", "attack"), "char.car_caboose.idle")).toBe(true);
    expect(isFinal(figureUrl("car_coal_shovel", "hit"), "char.car_coal_shovel.idle")).toBe(true);
    expect(isFinal(figureUrl("enemy/yard_bull", "contact"), "char.yard_bull.idle")).toBe(true);
    // a figure with no final at all is the stage's stand-in
    expect(figureUrl("enemy/nobody_at_all", "idle")).toBeNull();
    expect(figureUrl("car_nothing", "idle")).toBeNull();
    expect(figureUrl("bg/low_country/line", "idle")).toBeNull();
  });

  it("plays each figure's painted poses, idle first, and a stand-in's three", () => {
    expect(stage.poses("hero")).toEqual(["idle", "attack", "hit"]);
    expect(stage.poses("enemy/yard_bull")).toEqual(["idle", "attack", "hit"]);
    expect(stage.poses("engine")).toEqual(["idle"]);
    expect(stage.poses("car_steam_hammer")).toEqual(["idle", "attack"]);
    expect(stage.poses("enemy/nobody_at_all")).toEqual(["idle", "attack", "hit"]);
    for (const id of ENEMIES) expect(stage.poses(`enemy/${id}`)[0], id).toBe("idle");
  });

  // LN328, LN342, LN368: no Theatre is merged, so the stage table names no renderer and the 2D stage draws.
  it("names no renderer, flashes a struck figure toward white fire, leaves the beaten behind, stands each place as a picture on its rail", () => {
    expect("renderer" in stage).toBe(false);
    expect(stage.looks("enemy/devil")).toMatchObject({ hit: "flash", defeat: "slides", enters: "slides" });
    expect(stage.looks("enemy/devil").leaps).toBeUndefined();
    // On wheels it never leaves its rail to strike.
    for (const id of ["hangman", "hook_car", "slag_ladle", "town_model", "company_town"]) expect(stage.looks(`enemy/${id}`).leaps, id).toBeUndefined();
    // A blow painted with its burst in it is seen from its contact on; a dog's leap is his whole way there.
    expect(stage.looks("enemy/yard_bull").bursts).toBeGreaterThan(0);
    expect(stage.looks("enemy/heeler").bursts).toBeUndefined();
    expect(stage.looks("enemy/yard_bull")).toMatchObject({ defeat: "tumbles" });
    // The train is there already, running, and the shell draws no oval under it.
    for (const id of ["engine", "car_steam_hammer", "car_caboose", "player"]) expect(stage.looks(id)).toMatchObject({ enters: "stands", floor: false });
    expect(stage.backdrop("bg/steerworks/flats")).toEqual({ picture: "bg/steerworks/flats", holds: 0.39 });
    expect(stage.pool).toBeNull();
    expect(redOrOrange(nightLine.tokens.stage.flash)).toBe(false);
  });
});

describe("the measured sizes", () => {
  it("holds every char.* final at its file's size, and the box its alpha fills inside it", () => {
    expect(sizeFaults(SIZES)).toEqual([]);
    const idles = FINAL_NAMES.filter((n) => /^char\.[^.]+\.idle$/.test(n));
    expect(idles.length).toBeGreaterThan(50);
    for (const name of idles) expect(SIZES[name], name).toBeDefined();
    for (const [name, s] of Object.entries(SIZES)) {
      const [l, t, r, b] = s.box;
      expect(l >= 0 && t >= 0 && r <= s.w && b <= s.h && r > l && b > t, name).toBe(true);
    }
  });

  it("is the file the generator writes, never edited by hand", () => {
    expect(readFileSync(join(CLIENT, "sizes.tsx"), "utf8")).toBe(sizesFile(SIZES));
    expect(readSizesFile(sizesFile(SIZES))).toEqual(SIZES);
    expect(FINAL_DIR).toBe(FINALS_DIR);
  });

  // The early slice's decision (2026-12-14): a figure's aspect is its idle's alpha box, as the stage sizes a picture by
  // it. Codex's cars stand on a 1152 by 630 canvas with room round them: the file's own aspect (1.83 for the rivet gun)
  // laid the car out at 1.83 where it is drawn 2.14 wide for its height, 17% past its slot.
  it("gives each figure the aspect of its idle's alpha box, so a car is one slot long", () => {
    for (const name of FINAL_NAMES.filter((n) => /^char\.[^.]+\.idle$/.test(n))) {
      const id = name.split(".")[1]!;
      const [l, t, r, b] = SIZES[name]!.box;
      const key = id === HERO_ART ? "hero" : `enemy/${id}`;
      expect(aspectOf(key), name).toBeCloseTo((r - l) / (b - t), 6);
    }
    expect(aspectOf("player")).toBe(aspectOf("hero"));
    expect(aspectOf("car_rivet_gun")).toBe(aspectOf("enemy/car_rivet_gun"));
    // a figure with no final takes its stand-in's box: a car is long, a foe tall
    expect(aspectOf("car_nothing")).toBeGreaterThan(2);
    expect(aspectOf("enemy/nobody_at_all")).toBeLessThan(1);
  });

  it("reads a WebP's width and height from each of its three headers", () => {
    const riff = (chunk: string, body: readonly number[]): Uint8Array => {
      const b = new Uint8Array(40);
      b.set([..."RIFF"].map((c) => c.charCodeAt(0)), 0);
      b.set([..."WEBP"].map((c) => c.charCodeAt(0)), 8);
      b.set([...chunk].map((c) => c.charCodeAt(0)), 12);
      b.set(body, 20);
      return b;
    };
    // VP8X: the canvas less one, 24 bits each, at 24 and 27
    expect(webpSize(riff("VP8X", [0, 0, 0, 0, 0x7f, 0x04, 0, 0xd8, 0x01, 0]))).toEqual({ w: 1152, h: 473 });
    // VP8: the frame tag, the start code, 14 bits each
    expect(webpSize(riff("VP8 ", [0, 0, 0, 0x9d, 0x01, 0x2a, 0xd2, 0x03, 0x9f, 0x01]))).toEqual({ w: 978, h: 415 });
    // VP8L: the signature, then 14 bits of width less one and 14 of height less one
    const w = 640 - 1;
    const h = 480 - 1;
    const bits = (w | (h << 14)) >>> 0;
    expect(webpSize(riff("VP8L", [0x2f, bits & 255, (bits >>> 8) & 255, (bits >>> 16) & 255, (bits >>> 24) & 255]))).toEqual({ w: 640, h: 480 });
    expect(webpSize(new Uint8Array(40))).toBeNull();
    // and every final of the folder reads
    for (const f of readdirSync(FINALS_DIR).filter((x) => x.endsWith(".webp"))) expect(webpSize(readFileSync(join(FINALS_DIR, f))), f).not.toBeNull();
  });
});

describe("the stand-ins", () => {
  const SAMPLES: readonly (readonly [string, string])[] = [
    ["hero", "cow"],
    ["player", "cow"],
    ["enemy/nobody_at_all", "foe"],
    ["enemy/yard_bull", "foe"],
    ["engine", "engine"],
    ["car_coal_shovel", "car"],
    ["car_nothing", "car"],
    ["car_empty", "empty"],
    ["car_caboose", "caboose"],
    ["char/hangman/idle", "foe"],
    ["bg/low_country/line", "place"],
    ["bg/nowhere/at_all", "place"],
    ["card/steam_hammer", "card"],
    ["panel/intro_road", "panel"],
    ["scene/back_car", "panel"],
    ["relic/cab_lantern", "fitting"],
    ["logo/last_train", "logo"],
    ["logo/cowtrans", "logo"],
    ["something/else", "missing"],
  ];

  it("draws a stand-in of its own kind for every kind of key, in the skin's inks alone, the same for a key every time", () => {
    for (const [key, kind] of SAMPLES) {
      expect(standInKind(key), key).toBe(kind);
      const svg = art.standIn(key)(STAND_IN_BOX);
      expect(svg, key).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="240" height="480" /);
      expect(svg, key).toMatch(/<(path|rect|circle)\b/);
      expect(coloursIn(svg).filter((c) => !ALL_INKS.has(c)), key).toEqual([]);
      expect(art.standIn(key)(STAND_IN_BOX), key).toBe(svg);
    }
    const kinds = new Map<string, string>();
    for (const [key, kind] of SAMPLES) if (!kinds.has(kind)) kinds.set(kind, art.standIn(key)(STAND_IN_BOX));
    expect(new Set(kinds.values()).size).toBe(kinds.size);
  });

  it("gives no two foes the same stand-in, but twins, and paints a car's machine in its card's paint", () => {
    const foes = ENEMIES.filter((id) => drawnAs(id) === id).map((id) => art.standIn(`enemy/${id}`)(STAND_IN_BOX));
    expect(new Set(foes).size).toBe(foes.length);
    const paint = (CARDS["coal_shovel"]!.mech![TRAIN] as CardData).paint;
    expect(coloursIn(art.standIn("car_coal_shovel")(STAND_IN_BOX))).toContain(PAINT[paint].toUpperCase());
  });

  it("puts each act's place's rail on row 0.39 of its stand-in", () => {
    const svg = art.standIn("bg/steerworks/flats")({ w: 1000, h: 1000 });
    expect(svg).toContain("M0 394H1000");
  });
});

describe("the glyphs", () => {
  it("draws every glyph the client names and the shell draws by its own, each its own picture with its own name in words", () => {
    const names = [...GLYPHS, ...SHELL_GLYPHS];
    expect(Object.keys(glyphs).sort()).toEqual([...names].sort());
    for (const name of names) {
      const g = glyphs[name]!;
      expect(g.svg, name).toMatch(/<(path|circle|rect)\b/);
      // In the ink of the words beside it, but for money, had or taken: that is her card, in its own paint (the owner, 2026-12-23).
      if (name !== "gold" && name !== "rob") expect(g.svg, name).not.toMatch(/#[0-9A-Fa-f]{3,6}\b/);
      expect(g.title, name).toMatch(/^[A-Z][a-z]+( ([a-z]+|Heat|Cinders|Block|Highball))*$/);
    }
    expect(new Set(names.map((n) => glyphs[n]!.svg)).size).toBe(names.length);
    expect(new Set(names.map((n) => glyphs[n]!.title)).size).toBe(names.length);
  });

  // This game's foes hide their intent in the smoke (mechanics/train/foes.ts `smoked`), and the shell draws the unread
  // stamp by its own glyph name: without it the stamp printed a question mark.
  it("draws the shell's unread stamp as the smoke", () => {
    expect(SHELL_GLYPHS).toContain("unread");
    expect(glyphs["unread"]?.title).toBe("In the smoke");
  });

  // Regression (2026-12-25): the luggage label was still in the wiki, with the rule it stood for, after Carry On had another.
  it("draws every sign the wiki lists", () => {
    expect(signs.map((s) => s.sign).filter((s) => !(s in glyphs))).toEqual([]);
  });

  // LN276 (T2 referee finding 4): "Boss" named both the Devil and the chart's last stop.
  it("names the act's last stop by the line's end, never as the Devil's word", () => {
    expect(glyphs.last.title).toBe("End of the line");
    expect(Object.values(glyphs).map((g) => g.title)).not.toContain("Boss");
  });
});

describe("the skin", () => {
  it("is one skin, night-line, and its text reads on its fills", () => {
    expect(skins.skins.map((s) => s.id)).toEqual(["night-line"]);
    expect(skins.pick(null, null)).toBe(nightLine);
    expect(contrastFaults(nightLine)).toEqual([]);
  });

  // Packet section 1: nothing near black, nothing orange (LN9's measure, as the art check reads a colour).
  it("holds no ink near black and none orange or red", () => {
    const all = [...ALL_INKS, ...tokenColours(nightLine).map(([, c]) => c)];
    expect(all.filter(nearBlack)).toEqual([]);
    expect(all.filter(redOrOrange)).toEqual([]);
  });

  it("gives the paints their tokens, ash Codex's smoke lilac (LN375)", () => {
    for (const p of PAINTS) expect(nightLine.game[`paint-${p}`], p).toBe(PAINT[p]);
    expect(PAINT.ash.slice(1).toUpperCase()).toBe("BCA2FA");
    expect(new Set(Object.values(PAINT)).size).toBe(PAINTS.length);
  });

  // T6 referee finding 7 (LN279): lemon and jade each meant two things on one card.
  it("marks a card's rarity in inks that are no paint and not the Devil's raspberry", () => {
    const paints = new Set(Object.values(PAINT).map((c) => c.toUpperCase()));
    const rarity = nightLine.tokens.card.rarity;
    for (const r of ["uncommon", "rare"] as const) {
      expect(paints.has(rarity[r].toUpperCase()), r).toBe(false);
      expect(rarity[r], r).not.toBe(INK.raspberry);
      for (const p of Object.values(PAINT)) expect(Math.abs(hue(rarity[r]) - hue(p)) > 15 || lab(rarity[r]).C < 15, `${r} near ${p}`).toBe(true);
    }
    expect(rarity.uncommon).not.toBe(rarity.rare);
    expect(RARITY.rare).toBe(rarity.rare);
  });

  // Packet section 1: raspberry is the Devil's: his side's health and his own token, nothing of Daisy's.
  it("keeps raspberry for the Devil's side alone", () => {
    const at = tokenColours(nightLine).filter(([, c]) => c === INK.raspberry.toUpperCase()).map(([k]) => k).sort();
    expect(at).toEqual(["game.devil", "game.ink-raspberry", "tokens.plate.health.boss", "tokens.plate.health.enemy"]);
    expect(nightLine.tokens.plate.health["hero"]).not.toBe(INK.raspberry);
  });

  // Regression (G1 r1, art.screens, LN411): the page round the window and the hand's band were the panels' deep plum,
  // a strong violet beside Act 1's violet sky, and held 54% to 61% of a fight's strong colour, so every fight screen of
  // Acts 1 and 3 held 3.2 to 3.6 hues. They are the cab's iron: no strong colour (C* under 20), the hue the art check
  // counts left to the night, the train and the cast.
  it("draws the page round the window and the hand's band in the cab's iron, with no strong colour", () => {
    const strong = (hex: string): boolean => lab(hex).C >= 20 && lab(hex).L >= 20;
    expect(nightLine.tokens.ground).toBe(INK.slateDeep);
    expect(nightLine.game["band"]).toBe(INK.slateDeep);
    expect(nightLine.game["cab-wall"]).toBe(nightLine.tokens.ground);
    for (const k of ["ground", "band"]) expect(strong(k === "ground" ? nightLine.tokens.ground : nightLine.game["band"]!), k).toBe(false);
    expect(strong(INK.plumDeep), "the panels stay deep plum").toBe(true);
  });

  // Regression (G1 r1, art.outline): with no keyline 41 figures of the composed fights lost their edge on their ground
  // (a pale coyote on Act 3's ash grass, the flatcars on its canyon rim); a plum keyline made it 142, since it sits on
  // the figures' own plum line; a pale steel one, 22.
  it("edges every figure on the stage in pale steel, lighter than the plum line the pictures carry", () => {
    const keyline = nightLine.tokens.stage.keyline;
    expect(keyline).toBe(INK.steel);
    expect(lab(keyline!).L - lab(INK.plum).L).toBeGreaterThan(40);
  });

  it("gives each act its own night and the chart its inks", () => {
    expect(new Set(Object.values(NIGHT).map((n) => n.sky)).size).toBe(3);
    for (const k of ["chart-paper", "chart-ink", "soot", "lamp", "shut", "night", "night-1", "night-2", "night-3", "moon", "band", "ring", "gauge", "needle", "whistle", "heat", "drag", "cinder", "devil"]) expect(nightLine.game[k], k).toMatch(/^#[0-9A-F]{6}$/);
  });

  // The colour lint (packages/shell/test/theme.test.ts), on this client's folder: every colour lives in the skin.
  it("keeps every colour literal of the client in its skin file", () => {
    const COLOUR = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])|\brgba?\(|\bhsla?\(/;
    const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      if (f === "node_modules" || f === "dist") return [];
      return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(f) ? [p] : [];
    });
    const bad = files(CLIENT)
      .map((f) => relative(YARD, f))
      .filter((rel) => !/(^|\/)skin[^/]*\.tsx?$/.test(rel) && !/(^|\/)skin\//.test(rel))
      .flatMap((rel) => readFileSync(join(YARD, rel), "utf8").split("\n").flatMap((line, i) => (COLOUR.test(line) ? [`${rel}:${i + 1}: ${line.trim()}`] : [])));
    expect(bad).toEqual([]);
  });
});

describe("the story's paintings", () => {
  // Regression (2026-12-22, the live build at his window and on a phone): the window cut them, the Devil's lifted hat on
  // the desk, Clinker in half on a phone. They fill the page, and are cut where nobody who speaks stands.
  it("fill the page, with everyone who speaks in them in sight", () => {
    const front = (s: Staging): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: { game: { art } } as unknown as Store<GameShape> }, createElement(Front, { s })));
    const scenes = readdirSync(FINALS_DIR).filter((f) => /^panel\.(a[1-3]_|act3_).*\.webp$/.test(f)).map((f) => painted(`panel/${f.slice("panel.".length, -".webp".length)}`));
    expect(scenes.length).toBeGreaterThanOrEqual(10);
    for (const s of scenes) expect(front(s), s.picture).toContain("width:max(100cqw");
    for (const [picture, who] of Object.entries(MOUTHS))
      for (const [w, h] of [[1665, 864], [1024, 732], [1800, 764], [844, 342], [712, 252], [932, 382]] as const) {
        const seen = shownOf({ w, h }, PAINTED_LOW[picture] ?? 0.5);
        for (const [id, { at: [x, y] }] of Object.entries(who).flatMap(([id, m]) => [m].flat().map((one) => [id, one] as const))) {
          const at = [(x - seen.from) / seen.w, (y - seen.top) / seen.h];
          for (const a of at) expect(a, `${id} in ${picture} at ${w} by ${h}`).toBeGreaterThan(0.02);
          for (const a of at) expect(a, `${id} in ${picture} at ${w} by ${h}`).toBeLessThan(0.98);
        }
      }
  });

  // Said over the open land (content/seams.ts `ON_THE_LAND`), a line has its speaker's name on it instead.
  it("have a mouth for everyone the story has speaking in one", () => {
    const played = [...game.content.acts.flatMap((a) => [...(a.closing ?? []), ...(a.opening ?? [])]), ...(game.content.map?.scenes ?? []).filter((x) => STOP_SCENES[x.id] === undefined).flatMap((x) => x.panels)].flat();
    const without = played.flatMap((p) => (Array.isArray(p.says) ? p.says : []).some((l: Line) => l.narrated !== true) ? [panelKey(p.panel)] : []).filter((picture) => picture.startsWith("panel/") && picture !== "panel/home_cab" && MOUTHS[picture] === undefined);
    expect([...new Set(without)]).toEqual([]);
  });
});

describe("the introduction's paintings", () => {
  // Regression (2026-12-22, the live build at his window): the first one is wider than the plate, and its frame cut the first cow's tail off.
  it("each stand in a frame of their own shape", () => {
    for (const x of introScreens(INTRO)) {
      const size = webpSize(readFileSync(join(FINALS_DIR, `${x.picture!.replace("/", ".")}.webp`)))!;
      expect(x.aspect ?? 1672 / 941, x.picture!).toBeCloseTo(size.w / size.h, 2);
    }
  });
});

describe("the title page", () => {
  /** The title of a browser that keeps `kept` as its save, or (`saved`) a run left at its start. */
  const render = (of: { readonly saved?: true; readonly kept?: string; readonly credits?: NonNullable<(typeof client.words)["credits"]> } = {}): string => {
    const storage = memoryStore();
    const store = (): Store<Shape> => new Store<Shape>({ randomSeed: () => 1, strict: true, game: { ...client, words: { ...client.words, credits: of.credits ?? [] } }, clock: new ManualClock(), storage, replayer: fakeReplayer });
    if (of.saved) store().newRun("regular", { seed: 1 });
    if (of.kept !== undefined) storage.setItem(storageKey(client.ns, KEY.save), of.kept);
    return redraw(store(), { w: 1440, h: 900 }, "desk").markup;
  };

  // LN311, LN312, LN313: the title is Last Train, drawn as its logo; LN305, LN308: the railway's and the authority's marks.
  it("draws the logo as the title, the pitch's line under it, and the railway's and the authority's marks", () => {
    const html = render();
    expect(html).toMatch(/<img src="[^"]*logo\.last_train[^"]*" alt="Last Train" draggable="false" data-art="logo\/last_train" data-art-status="real"/);
    expect(TITLE_LINE).toBe(story.strings?.find((s) => s.path === "title/line")?.text);
    expect(TITLE_LINE).toBe("You stole a locomotive from the Devil. He's noticed.");
    expect(html).toContain(TITLE_LINE.replace("'", "&#x27;"));
    for (const [name, alt] of [["cowtrain", "CowTrain"], ["cowtrans", "CowTrans"]] as const) {
      expect(html).toContain(`data-logo="${name}"`);
      expect(html).toMatch(new RegExp(`<img src="[^"]*logo\\.${name}[^"]*" alt="${alt}"[^>]*data-art="logo/${name}" data-art-status="real"`));
    }
    for (const key of ["land/1-sky", "page/moon", "char/devil/idle", "char/engine/idle", "page/menu_car", "page/menu_car_hard", "page/menu_car_small"]) expect(html).toContain(`data-art="${key}" data-art-status="real"`);
    for (const t of Object.values(MARK_TIPS)) expect(t.line.split(" ").length).toBeLessThanOrEqual(18);
  });

  it("offers the shell's title controls, CONTINUE only for a save this build loads and CREDITS only for a game with credits", () => {
    const fresh = render();
    for (const c of ["new-regular", "new-hard", "lesson", "settings"]) expect(fresh).toContain(`data-control="${c}"`);
    expect(fresh).not.toContain('data-control="continue"');
    expect(fresh).not.toContain('data-control="credits"');
    expect(render({ saved: true })).toContain('data-control="continue"');
    expect(render({ credits: client.words.credits! })).toContain('data-control="credits"');
    const stale = render({ kept: "no save" });
    expect(stale).toContain(SAVE_REFUSED.unread.replaceAll("'", "&#x27;"));
    expect(stale).not.toContain("Save not loaded");
    // The page's words: the pitch's line, the Slag Run's link, the controls' words and the owner's clause under REGULAR; the rest is pictures and their tooltips.
    const words = fresh.replace(/<style[^>]*>.*?<\/style>/gs, " ").replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").split(/\s+/).filter((w) => w !== "");
    expect(words.join(" ")).toBe(`${TITLE_LINE} ${START_LINK} SETTINGS WIKI REGULAR ${REGULAR_UNDO} HARD TUTORIAL`);
  });
});

describe("the screens tool", () => {
  const frame = (id: string, tags: readonly string[]): Frame => ({ id, tags: [...tags], save: null }) as unknown as Frame;

  it("composes each compose:<name> frame, each screen it lacks from the first frame with its tags, and each intro screen", () => {
    const frames = [
      frame("title", []),
      frame("intro", ["page:board", "intro", "intro-screen:1"]),
      frame("intro-2", ["page:board", "intro", "intro-screen:2"]),
      frame("run-0", ["page:board"]),
      frame("fight-deck", ["page:fight", "case:a1_gate", "act:1", "drawer:deck"]),
      frame("fight", ["page:fight", "case:a1_gate", "act:1"]),
      frame("fight-2", ["page:fight", "case:a2_works", "act:2"]),
      frame("long", ["page:fight", "act:3", "compose:over-the-moon"]),
      frame("water", ["page:board", "rest:4"]),
    ];
    const jobs = jobsOf(frames, [], [], null).map((j) => `${j.kind} ${j.name} ${j.frame.id}`);
    expect(jobs).toEqual(["screen over-the-moon long", "screen low-country fight", "screen steerworks fight-2", "screen chart run-0", "screen home water", "scene intro-1 intro", "scene intro-2 intro-2"]);
    expect(missingScreens(frames)).toEqual([]);
    expect(missingScreens(frames.filter((f) => !f.tags.includes("act:2")))).toEqual([expect.stringMatching(/^screen steerworks:/)]);
    expect(Object.keys(SCREENS)).toEqual(["low-country", "steerworks", "over-the-moon", "chart", "home"]);
  });

  // Regression (G1 r1, LN411): each act's first frame opens one foe with no car coupled; Act 1's held 3.72 to 3.79
  // hues, under the accepted screens' least, and Act 3's coyotes were over the figure band's line at every width.
  it("composes each fight's screen from the frame FRAMES names, before the first frame with its tags", () => {
    const frames = [
      frame("fight", ["page:fight", "case:a1_gate", "act:1"]),
      frame("fight-aboard", ["page:fight", "case:a1_inspector", "act:1"]),
      frame(FRAMES["low-country"]!, ["page:fight", "case:a1_inspector", "act:1"]),
      frame("fight-3", ["page:fight", "case:a2_town", "act:2"]),
      frame(FRAMES["steerworks"]!, ["page:fight", "case:a2_gang", "act:2"]),
      frame("encounter-a3_coyotes", ["page:fight", "case:a3_coyotes", "act:3"]),
      frame(FRAMES["over-the-moon"]!, ["page:fight", "case:a3_ties", "act:3"]),
    ];
    const fights = jobsOf(frames, [], [], null).map((j) => `${j.name} ${j.frame.id}`);
    expect(fights).toEqual([`low-country ${FRAMES["low-country"]}`, `steerworks ${FRAMES["steerworks"]}`, `over-the-moon ${FRAMES["over-the-moon"]}`]);
    // A build without the named frame falls back to the first frame with the screen's tags.
    expect(jobsOf(frames.filter((f) => f.id !== FRAMES["low-country"]), [], [], null)[0]).toMatchObject({ name: "low-country", frame: { id: "fight" } });
  });
});

describe("the style packet's mends (LN279), in the copy the catalog reads (G1)", () => {
  /** The packet's words, each run of white space one space, so a phrase reads across its lines. */
  const packet = readFileSync(join(YARD, "games/last-train/style/packet-night-line.md"), "utf8").replace(/\s+/g, " ");

  it("still reads as the art tool reads it", () => {
    expect(() => readPacket(join(YARD, "games/last-train/style/packet-night-line.md"), "night-line")).not.toThrow();
  });

  it("runs the chart from the bottom right to the top left, marks rarity in no paint, names ash, ten flatcars, one foe height and the renderer slot", () => {
    expect(packet).not.toContain("bottom left to the boss at the top right");
    expect(packet).toContain("from the yards at the bottom right to the boss at the top left");
    expect(packet).not.toContain("steel, jade, lemon. A coupling");
    expect(packet).toContain("in inks that are none of the five paints and not raspberry");
    expect(packet).toContain("ash (smoke lilac,");
    expect(packet).toContain(PAINT.ash.toUpperCase());
    expect(packet).toContain("Up to ten flatcars and the caboose fit");
    expect(packet).toContain("Every foe is drawn at one height");
    expect(packet).toContain("`renderer` slot");
    expect(packet.startsWith("# Last Train: the style packet")).toBe(true);
  });
});

describe("a car with no picture of its own (verifier r2 finding 8)", () => {
  it("draws the bare flatcar's final, sized and posed as it, for every card the game can lay that the art run paints no car for", () => {
    const bare = Object.keys(CARDS).filter((k) => !FINAL_NAMES.includes(`char.car_${k}.idle`) && !CAR_KINDS.includes(k));
    expect(bare.length).toBeGreaterThan(0);
    for (const k of bare) {
      expect(paintedId(`car_${k}`), k).toBe("car_empty");
      for (const pose of ["idle", "attack", "hit", k]) expect(isFinal(figureUrl(`car_${k}`, pose), "char.car_empty.idle"), `${k} ${pose}`).toBe(true);
      expect(aspectOf(`car_${k}`), k).toBe(aspectOf("car_empty"));
      expect(stage.poses(`car_${k}`), k).toEqual(stage.poses("car_empty"));
    }
    // A car of a card the game does not know is no figure at all.
    expect(figureUrl("car_nothing", "idle")).toBeNull();
  });
});

describe("the seams' people, as the painter gets them (G1 r3)", () => {
  // G1 r3 (2026-12-20): the art tables had no words for Buck and Clinker, so `bust.ox` and `bust.stoker` waited for words
  // in every handoff and the art check's coverage failed on both each round.
  // A person the rules add (Bright, who speaks in the row scene a2-late) gets words only from the art tables, which the
  // gameplay lane cannot write: until the graphics lane writes them he waits for words, the art handoff lists him, and
  // the art check's coverage (`art.coverage`, a gate at G3, J1 and F1) holds his picture (A1 r3, ask A1-bright-bust).
  it("gives Buck and Clinker a bust to paint, Clinker's from his figure, and every other person of the pack a bust or a wait for words", async () => {
    const style = MANIFEST.art!.style!;
    const { cat, tables } = catalogFor(await loadGame(MANIFEST), style, artPaths(MANIFEST, style));
    const hasBust = (id: string): boolean => cat.jobs.some((j) => j.file === `bust.${id}.png`);
    const people = Object.keys(game.content.people);
    expect(people).toEqual(expect.arrayContaining(["ox", "stoker"]));
    for (const id of ["ox", "stoker"]) expect(hasBust(id), id).toBe(true);
    for (const id of people.filter((p) => !hasBust(p))) {
      const wait = tables.pictures.find((p) => p.key === `bust/${id}`);
      expect(wait !== undefined && isSkip(wait) && skipAs(wait) === "waiting", id).toBe(true);
    }
    expect(cat.jobs.find((j) => j.file === "bust.stoker.png")?.refs?.some((r) => r.endsWith("char.stoker.idle.png"))).toBe(true);
  });
});

describe("a car's words, as the painter gets them (G1 r3)", () => {
  // G1 r3 (2026-12-20): the words of every car on the bare flatcar asked for "the rail along the top of the flatcar's
  // sides", a rail the flatcar does not have, and all 44 of Codex's pictures of them came with a bar floating over the
  // deck and a slit of background under it (Headbutt's car lost its outline on Over the Moon's pale rim). The cars
  // painted whole in a strong paint carried the cast's chroma over the references' band.
  const jobs = async (): Promise<readonly { readonly file: string; readonly prompt: string; readonly refs?: readonly string[] }[]> => {
    const style = MANIFEST.art!.style!;
    return catalogFor(await loadGame(MANIFEST), style, artPaths(MANIFEST, style)).cat.jobs;
  };
  const carOf = (file: string): string | null => /^char\.car_(\w+)\.(?:idle|attack)\.\w+$/.exec(file)?.[1] ?? null;

  it("asks every car painted from the bare flatcar to rest on its deck, and names no rail the flatcar lacks", async () => {
    const onFlatcar = (await jobs()).filter((j) => carOf(j.file) !== null && (j.refs ?? []).some((r) => r.endsWith("char.car_empty.idle.png")));
    expect(onFlatcar.length).toBeGreaterThan(20);
    // A junk card's dead car carries a load and no machine.
    const junk = (file: string): boolean => (game.content.cards as Readonly<Record<string, { readonly type: string }>>)[carOf(file)!]?.type === "junk";
    for (const j of onFlatcar) {
      expect(j.prompt, j.file).not.toMatch(/rail along the top/);
      if (!junk(j.file)) expect(j.prompt, j.file).toContain("The machine rests on the flatcar's deck, its foot flat on the planks with no gap under it");
    }
  });

  // Wide open's nine cards and those of the painter's rows (art/grown.json) whose carriage has no `coat` are painted
  // whole, their pictures measured within the cast's band (2026-12-22): a mean chroma of 15.7 a car, and 28 at the most, beside the banded cars' 20.
  const ENAMELLED: readonly string[] = ["buckshot", "cow_tipping", "cowhand", "kerosene", "kitchen_car", "powder_car", "trip_hammer", "well_done", ...Object.entries(readGrown().cards).flatMap(([id, c]) => (c.car !== undefined && c.coat === undefined ? [id] : []))];

  it("keeps a strong paint to a band: no other part of the car is painted in it", async () => {
    const colour = { lemon: "yellow", azure: "blue", jade: "green", ash: "lilac", pink: "pink" } as const;
    const strong = (await jobs()).flatMap((j) => {
      const card = carOf(j.file);
      const paint = card === null ? undefined : (CARDS[card]?.mech?.[TRAIN] as CardData | undefined)?.paint;
      return paint === undefined || paint === "bone" || ENAMELLED.includes(card!) ? [] : [{ ...j, word: colour[paint] }];
    });
    // Fewer with every carriage painted again.
    expect(strong.length).toBeGreaterThan(0);
    for (const j of strong) expect(j.prompt, j.file).toMatch(new RegExp(`(?:no other part of the car is painted|the rest of the car is not) ${j.word}\\b`));
  });
});

describe("a figure's picture as the page is sent it", () => {
  // Regression (2026-12-22): the page was sent the locomotive at three quarters of its painting, and its wheels, laid out
  // in the painting's px, were drawn a third larger than it, below the rail.
  it("is measured against the painting it was made from, in every pose drawn", () => {
    for (const [key, pose, name] of [["engine", "idle", "char.engine.idle"], ["engine", "hit", "char.engine.idle"], ["car_ram", "ram", "char.car_ram.attack"], ["yard_bull", "attack", "char.yard_bull.attack"]] as const) expect([key, pose, sentShare(key, pose, SIZES[name]!.w * 0.75)]).toEqual([key, pose, 0.75]);
    expect(sentShare("no such figure", "idle", 300)).toBe(1);
  });
});
