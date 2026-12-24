// The look in the played client (T7 r1, the look unit, 2026-12-14; brought to the kept look `vigil` by T7 r5's look unit,
// 2026-12-20): the skin's inks, the glyphs, the finals, the stage and the stand-ins, held to the style packet
// (docs/yard/only-skating/style/packet-vigil.md) and to what the stage asks of them.
//
// - The stage's renderer is the look's Theatre (LN369, LN527); no picture of the retired style is named.
// - Every glyph name of the contract and every party's face is drawn, with a title; each kind of trick is the look's one
//   symbol in its one ink, a skate spot's shape the symbol of the kind it helps, each god's mark the look's (LN617, LN624).
// - Every final the art run keeps is drawn by the shell's own call for its name; every foe of the pack draws its idle,
//   attack and hit as a final or a stand-in; Scuff is drawn by her finals whatever gods her key carries.
// - The 2D stage draws a final for every card she can play.
// - No ink is red but a foe's health, the war's rose and the gods' violet keep their roles, and the words read against what they stand on.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LIMITS } from "../../../../harness/targets.ts";
import { callOf, loadsFinal } from "../../../../packages/shell/src/art/names.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { KEY, storageKey } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { skinVars } from "../../../../packages/shell/src/theme/css.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { SHAPE_KIND } from "../../mechanics/types.ts";
import { FINAL_NAMES, HERO_ART, KIND_POSE, LIFTS, STYLE, art, canvasOf, finalIdOf, look, poseOfCard, stage } from "../art.tsx";
import { AS, LAND_POSE, WIPE_OUT_POSE } from "../beats.tsx";
import { Cover } from "../cover.tsx";
import { glyphs } from "../glyphs.tsx";
import client from "../index.tsx";
import { paceVars } from "../pace.ts";
import type { Shape } from "../shape.tsx";
import { looksLike } from "../../content/keys.ts";
import { ART, GLYPHS, KINDS, PARTY_FACES, PLATE, SEVEN_TWENTY, cardSlug, heroArt, placeOfFight } from "../shape.tsx";
import { FIGURE_INKS, KIND_INK, PALETTE, skins, vigil } from "../skin.tsx";
import { Theatre } from "../skin/theatre.tsx";
import { godMark, icons } from "../skin/ui.ts";
import { SPANS } from "../spans.ts";
import { FIGURE_IDS, partyOfFoe, standIn } from "../standins.tsx";

const FINALS_DIR = join(import.meta.dirname, `../../../../../art-runs/yard-only-skating/final/${STYLE}`);
const ENEMIES = game.content.enemies as Readonly<Record<string, { readonly role: string }>>;
const CARDS = game.content.cards as Readonly<Record<string, { readonly type: string }>>;

// ---- colour, by the art check's own method (measure.py): sRGB to CIELAB D65, the hue band by HSV hue ------------------

const rgbOf = (hex: string): readonly [number, number, number] => {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (m === null) throw new Error(`not a #rrggbb ink: ${hex}`);
  const v = Number.parseInt(m[1]!, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};

function lab(hex: string): { readonly L: number; readonly C: number } {
  const lin = rgbOf(hex).map((c) => {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  const [r, g, b] = lin as [number, number, number];
  const xyz = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883];
  const f = xyz.map((t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116));
  const A = 500 * (f[0]! - f[1]!);
  const B = 200 * (f[1]! - f[2]!);
  return { L: 116 * f[1]! - 16, C: Math.hypot(A, B) };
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

/** Every ink the skin installs on the page: its tokens, its game tokens and the palette. */
function skinInks(): readonly { readonly name: string; readonly ink: string }[] {
  const out: { name: string; ink: string }[] = Object.entries(PALETTE).map(([name, ink]) => ({ name: `PALETTE.${name}`, ink }));
  for (const [k, v] of Object.entries(skinVars(vigil))) if (/^#[0-9a-f]{6}$/i.test(v)) out.push({ name: k, ink: v });
  return out;
}

/** The width and height a WebP file's header gives (VP8, VP8L or VP8X). */
function webpSize(path: string): readonly [number, number] {
  const b = readFileSync(path);
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === "VP8L") {
    const bits = b.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  throw new Error(`${path}: not a WebP header`);
}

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

describe("the title", () => {
  const store = (storage: KeyValueStore | null) => new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), replayer: fakeReplayer, storage });
  const title = (s: Store<Shape>): string => {
    s.toTitle();
    s.settleNow();
    const fit = boxFor({ w: 1440, h: 900 });
    if (!fit.ok) throw new Error("no box at 1440 by 900");
    const page = createElement(Cover, { box: fit.box, model: s.getSnapshot().model, send: () => {} });
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: s as unknown as Store<GameShape> }, page));
  };

  // Regression (2026-12-22): after a won run CONTINUE came first, and all it did was play the ending again.
  it("puts a new run over CONTINUE once the saved run is won, and under it while the run goes on", () => {
    const storage = memoryStore();
    store(storage).newRun("regular", { seed: 1 });
    const going = title(store(storage));
    const first = (html: string) => /data-control="(new-run|continue)"/.exec(html)?.[1];
    expect(first(going)).toBe("continue");
    const at = storageKey(client.ns, KEY.save);
    const env = JSON.parse(storage.data.get(at)!);
    storage.data.set(at, JSON.stringify({ ...env, state: { ...env.state, screen: { screen: "over", result: "won" } }, won: true }));
    const won = title(store(storage));
    expect(won).toContain('data-control="continue"');
    expect(first(won)).toBe("new-run");
  });

  // Regression (2026-12-22): a browser with no 3D had the box of a missing picture where Scuff rides, her final named by
  // a key the table has none under.
  it("has the city's plate and her own final under the 3D, and nobody in her place until it comes", () => {
    const html = title(store(null));
    const keys = [...html.matchAll(/data-art="([^"]+)"/g)].map((m) => m[1]!);
    expect(keys).toHaveLength(2);
    for (const key of keys) expect(art.picture(key), key).not.toBeNull();
    expect(art.standIn(keys[1]!)({ w: 400, h: 400 })).not.toContain("<path");
  });

  // Regression (2026-12-23): the hand that came up with her was a gray box with a line through it until its picture came.
  it("never shows the missing picture's box for a picture that is on its way", () => {
    const size = { w: 400, h: 400 }, box = art.standIn("char/nobody/idle")(size).slice(-60);
    for (const name of FINAL_NAMES) expect(art.standIn(name.replaceAll(".", "/"))(size).endsWith(box), name).toBe(false);
  });
});

describe("the stage", () => {
  it("is the look's Theatre, with the 2D stage as its fallback (LN369, LN527)", async () => {
    const part = stage.renderer?.part;
    await part?.want();
    expect(part?.now().it).toMatchObject({ Theatre });
    expect(STYLE).toBe("vigil");
  });

  it("names no picture of the retired style", () => {
    for (const name of FINAL_NAMES) expect(existsSync(join(FINALS_DIR, `${name}.webp`)), name).toBe(true);
    const urls = [...FINAL_NAMES.map((n) => callOf(n, HERO_ART)!).map((c) => (c.kind === "figure" ? art.figure(c.art, c.pose) : art.picture(c.key)))];
    for (const url of urls) expect(url ?? "", url ?? "").not.toContain("hot-rose");
  });

  it("stands every fight on its place's plate, a vigil final, the Theatre's world chosen by the same key", () => {
    for (const act of [1, 2, 3, 4]) {
      const plate = ART.plate(act);
      expect(plate).toBe(PLATE[placeOfFight(act, "")]);
      expect(stage.backdrop(plate), `act ${act}`).toEqual({ picture: plate });
      expect(loadsFinal(art.picture(plate)!, plate.replaceAll("/", ".")), plate).toBe(true);
    }
    for (const c of Object.keys(game.content.cases)) {
      const act = (game.content.cases as Readonly<Record<string, { readonly act: number }>>)[c]!.act;
      expect(look.backdrop(c, act), c).toBe(ART.plate(act, c));
      expect(art.picture(ART.plate(act, c)), `${c}, on a page with no 3D`).not.toBeNull();
    }
  });
});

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
    for (const name of ["unread", "left", "spin", "flip", "grind", "hands", "grab", "plain"]) expect(glyphs[name], name).toBeDefined();
    expect(glyphs["grab"]!.svg).toBe(glyphs["hands"]!.svg);
  });

  it("titles each party's face by the bible's name for it", () => {
    expect(glyphs["face-conscripts"]?.title).toBe("The Levy");
  });

  // LN617: one symbol and one ink a kind, the look's own (packet sections 1 and 14), the same as the composed screens'.
  it("draws each kind of trick as the look's symbol in its one ink", () => {
    for (const k of KINDS) {
      const svg = glyphs[k]!.svg;
      expect(svg, k).toContain(`d="${icons[k]}"`);
      expect(svg, k).toContain(`fill="${KIND_INK[k]}"`);
    }
    expect(new Set(KINDS.map((k) => KIND_INK[k])).size).toBe(4);
  });

  // Regression (T6 r5's referee, finding 5; LN638): the look's stand-in spots marked a Ramp with spin's arrow and a Floor
  // with Hands, where the pack's ramp helps flip and its floor spin. A spot is drawn as the symbol of the kind it helps.
  it("draws a skate spot's shape as the symbol of the kind the pack says it helps", () => {
    for (const [shape, kind] of Object.entries(SHAPE_KIND)) expect(glyphs[shape]!.svg, shape).toBe(glyphs[kind]!.svg);
    expect(glyphs["ramp"]!.svg).toBe(glyphs["flip"]!.svg);
    expect(glyphs["floor"]!.svg).toBe(glyphs["spin"]!.svg);
  });

  // LN624: a blessing is its god's, each god's mark the look's own (its kind's symbol cut as their crack).
  it("gives each god the look's mark, and the gods' violet to their marks, a debt and Dues alone", () => {
    for (const k of KINDS) expect(glyphs[`god-${k}`]!.svg, k).toContain(godMark(k));
    for (const g of ["debt", "god-spin", "god-grind", "god-hands", "god-flip", "dues"]) expect(glyphs[g]!.svg, g).toContain(PALETTE.violet);
    for (const g of ["health", "gold", "deck", "map", "energy", "relic", "guard", "hit", "grip", "spin", "grind", "hands", "flip", "ride", "closing"]) expect(glyphs[g]!.svg, g).not.toContain(PALETTE.violet);
  });

  it("draws Scuff's health in her verdigris, never the war's rose", () => {
    expect(glyphs["health"]!.svg).toContain(PALETTE.verdigris);
    for (const [name, g] of Object.entries(glyphs)) expect(g.svg, name).not.toContain(PALETTE.rose);
  });
});

describe("the finals", () => {
  it("draws each final by the shell's call for its name, from its own file", () => {
    expect(FINAL_NAMES.length).toBeGreaterThan(70);
    for (const name of FINAL_NAMES) {
      const call = callOf(name, HERO_ART)!;
      const url = call.kind === "figure" ? art.figure(call.art, call.pose) : art.picture(call.key);
      expect(url, name).not.toBeNull();
      expect(loadsFinal(url!, name), `${name}: ${url}`).toBe(true);
    }
  });

  // Regression (T7 r5): the fight names Scuff `player~<gods>` (shape.tsx `heroArt`), which no final and no stand-in
  // answered, so the 2D stage drew nothing for her once she held a blessing.
  it("draws Scuff as hero, as player and with any gods on her key alike (LN331)", () => {
    expect(art.hero).toBe("player");
    for (const pose of ["idle", "attack", "hit", "pop", "spin"]) {
      const her = art.figure(ART.hero, pose);
      expect(her, pose).not.toBeNull();
      expect(art.figure("hero", pose), pose).toBe(her);
      expect(art.figure(heroArt(["spin", "hands"]), pose), pose).toBe(her);
      expect(art.figure(heroArt([...KINDS]), pose), pose).toBe(her);
    }
    expect(stage.poses(heroArt(["grind"]))).toEqual(stage.poses(ART.hero));
  });

  // Regression (T7 r5): the pack names Velvet `velvet` and its Bailiffs by their god, and the art run renders `villain`
  // and one `bailiff`, so each drew a stand-in in the played fight.
  it("draws the figures the pack names by ids of their own by the finals of the figure each is", () => {
    expect(finalIdOf("enemy/velvet")).toBe("villain");
    expect(loadsFinal(art.figure("enemy/velvet", "idle")!, "char.villain.idle")).toBe(true);
    for (const id of ["bailiff_spin", "bailiff_grind", "bailiff_hands", "bailiff_flip", "rails_bailiff"]) expect(loadsFinal(art.figure(ART.foe(id), "idle")!, "char.bailiff.idle"), id).toBe(true);
  });

  it("lends no final to another figure: every foe is drawn by its own key, and one man who fights two ways by the one he has", () => {
    for (const id of Object.keys(ENEMIES)) expect(look.figureArt(id), id).toBe(ART.foe(looksLike(id)));
  });

  it("puts a card's picture on its face only where the art run rendered that card", () => {
    const rendered = Object.keys(CARDS).filter((c) => look.cardArt(c) !== null);
    expect(rendered.sort()).toEqual(FINAL_NAMES.filter((n) => n.startsWith("card.")).map((n) => n.slice(5)).sort());
  });

  // A final rendered again since spans.ts was written: run games/only-skating/art/spans/measure.mjs.
  it("knows each final figure's canvas as its file's header gives it", () => {
    const ids = [...new Set(FINAL_NAMES.filter((n) => n.startsWith("char.")).map((n) => n.split(".")[1]!))];
    for (const id of ids) {
      const file = join(FINALS_DIR, `char.${id}.idle.webp`);
      if (!existsSync(file)) continue;
      expect(canvasOf(id), id).toEqual(webpSize(file));
    }
  });
});

describe("the figures", () => {
  it("draws every foe of the pack in each of its poses, idle first, as a final or a stand-in", () => {
    for (const id of Object.keys(ENEMIES)) {
      const key = look.figureArt(id);
      const poses = stage.poses(key);
      expect(poses[0], id).toBe("idle");
      for (const p of ["idle", "attack", "hit"]) expect(poses, id).toContain(p);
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
      const svg = standIn(look.figureArt(id), "idle")!;
      for (const [other, seen] of byParty) if (other !== party) expect(seen === svg, `${id} drawn as ${other}`).toBe(false);
      byParty.set(party!, svg);
    }
  });

  // Packet section 1: a dark shape against the war light, a thin rose rim along its back edge, and nobody wears rose.
  it("draws every stand-in figure dark, rimmed in the war's rose along its back", () => {
    for (const id of FIGURE_IDS) {
      const svg = standIn(`enemy/${id}`, "idle")!;
      expect(svg, id).toContain(`.rim *{fill:${FIGURE_INKS.rose};stroke:${FIGURE_INKS.rose}}`);
      expect(lab(FIGURE_INKS.key).L, "the line").toBeLessThan(10);
    }
    // Scuff's parka is verdigris and Wheels's shawl sulphur: no stand-in's cloth is the light's ink.
    expect(standIn("hero", "idle")).toContain(FIGURE_INKS.verdigris);
  });

  // LN520, LN524: what the metal dead hold is a weapon of its kind, never a household thing.
  it("arms the Attendants' stand-in with a staff whose blade is lit cold white, never a broom", () => {
    for (const id of ["attendant"]) for (const pose of ["idle", "attack", "hit"]) expect(standIn(`enemy/${id}`, pose), `${id} ${pose}`).toContain(FIGURE_INKS.ice);
  });

  // Regression (T7 r5): the stage stands each pose on its own alpha's foot, and the look renders her air on one feet
  // line in one window, so her pop, spin and grab stood on the floor until each was lifted by how far it is off it.
  it("lifts Scuff's air poses off the floor by how far the look drew them over her feet", () => {
    const lifts = LIFTS[ART.hero]!;
    for (const p of ["pop", "spin", "grab"]) expect(lifts[p], p).toBeGreaterThan(0.05);
    expect(lifts[SEVEN_TWENTY]).toBe(lifts["spin"]);
    expect(LIFTS["hero"]).toBe(lifts);
    expect(lifts["idle"]).toBeUndefined();
    expect(SPANS[HERO_ART]!.lifts).toEqual(Object.fromEntries(Object.entries(lifts)));
  });
});

describe("the pose plan", () => {
  type Plan = { readonly painted: readonly string[]; readonly code: readonly string[] };
  const plan = JSON.parse(readFileSync(join(import.meta.dirname, "../../style/poses.json"), "utf8")) as Plan;

  it("plans a pose made in code for the 720, her pop and the beats' own poses (LN331)", () => {
    for (const pose of [SEVEN_TWENTY, "pop", LAND_POSE, WIPE_OUT_POSE]) expect(plan.code, pose).toContain(pose);
    for (const pose of plan.code) expect(plan.painted, pose).not.toContain(pose);
  });

  it("draws a final for every card she can play on the 2D stage, by its kind of trick (its trick on the 3D stage: vigil.test.tsx)", () => {
    const played = Object.entries(CARDS).filter(([, c]) => c.type !== "junk").map(([id]) => cardSlug(id));
    expect(played.length).toBeGreaterThan(50);
    const hers = stage.poses(ART.hero);
    for (const slug of played) {
      expect(hers, slug).toContain(poseOfCard(slug));
    }
    expect(poseOfCard("five_forty")).toBe(KIND_POSE.spin);
    expect(poseOfCard("fifty_fifty")).toBe(KIND_POSE.grind);
    expect(poseOfCard("melon")).toBe(KIND_POSE.hands);
    expect(poseOfCard("brace")).toBe(KIND_POSE.play);
    for (const fallback of [AS.trick, AS.card, AS.wipeOut]) expect(["attack", "play", "hit"], fallback).toContain(fallback);
  });
});

describe("the inks", () => {
  // The war's light is rose, never orange (packet section 1); the one red is a foe's health, to be seen on the stone from an
  // arm's length (2026-12-23); the warm inks are small: the grind's amber, the Grip
  // plate, the interface's dull brass trim and the bone of its letters.
  it("has no red ink but a foe's health, and orange is the grind's amber, the Grip plate, the brass trim, the bone letters, and the cream and bare wood of what is stuck on", () => {
    const orange = new Set<string>([PALETTE.grind, PALETTE.gripPlate, PALETTE.gripEdge, PALETTE.brass, PALETTE.brassDeep, PALETTE.bone, PALETTE.boneDim, PALETTE.tape, PALETTE.maple]);
    for (const { name, ink } of skinInks()) {
      const c = lab(ink);
      if (c.C < 12) continue;
      if (ink === vigil.tokens.plate.health["enemy"]) continue;
      expect(bandOf(ink), `${name} ${ink}`).not.toBe("red");
      if (bandOf(ink) === "orange") expect(orange.has(ink), `${name} ${ink} is orange`).toBe(true);
    }
  });

  it("keeps the war's rose, Scuff's verdigris and the gods' violet in their own bands", () => {
    expect(bandOf(PALETTE.rose)).toBe("rose");
    expect(bandOf(PALETTE.violet)).toBe("violet");
    expect(["emerald", "cyan"]).toContain(bandOf(PALETTE.verdigris));
    expect(vigil.tokens.focus).toBe(PALETTE.verdigris);
    expect(skinVars(vigil)["--game-gods"]).toBe(PALETTE.violet);
  });

  it("writes every game token under a name the stylesheet takes, the one skin picked", () => {
    expect(() => skinVars(vigil)).not.toThrow();
    expect(skinVars(vigil)["--game-bone"]).toBe(PALETTE.bone);
    expect(skins.pick(null, null)).toBe(vigil);
  });

  // The integrator, 2026-12-14: the offer read `--game-gods`, which the skin never wrote, so every gift drew in the
  // focus ink. A token a page reads and the skin lacks falls back silently.
  it("writes every game token a page of the client reads", () => {
    const dirs = [join(import.meta.dirname, ".."), join(import.meta.dirname, "../phone")].filter(existsSync);
    const vars = skinVars(vigil);
    const read = new Set<string>();
    for (const dir of dirs)
      for (const f of readdirSync(dir).filter((n) => /\.tsx?$/.test(n))) {
        for (const m of readFileSync(join(dir, f), "utf8").matchAll(/var\((--game-[a-z0-9-]+)/g)) read.add(m[1]!);
      }
    expect(read.size).toBeGreaterThan(0);
    for (const name of read) expect(vars[name], `${name} is read and never written`).toBeDefined();
  });

  it("sets the skin's words on what they stand on above the contrast floor", () => {
    const floor = LIMITS["screen.contrast-floor"].value;
    const t = vigil.tokens;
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
      ["brass on the page", PALETTE.brass, t.ground],
      ["pearl on a card", PALETTE.pearl, t.card.fill],
      ["the gods' words on their plate", PALETTE.violet, PALETTE.godsGround],
      ["the gods' words on the page", skinVars(vigil)["--game-gods-say"]!, t.ground],
      ["a kind on slate", KIND_INK.flip, PALETTE.slate],
    ];
    for (const [name, fg, bg] of pairs) expect(contrast(fg, bg), name).toBeGreaterThanOrEqual(floor);
  });
});

// Regression (2026-12-23): fourteen borders and outlines asked for a stroke by a name nobody sets, and the page drew none of them.
describe("the sheet", () => {
  it("is asked only for what it, the shell or the game's own pages set", () => {
    const sources = (dir: string): string => readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !/(^|\/)test\//.test(f)).map((f) => readFileSync(join(dir, f), "utf8")).join("\n");
    const client = sources(join(import.meta.dirname, "..")), shell = sources(join(import.meta.dirname, "../../../../packages/shell/src"));
    const set = new Set([...Object.keys(skinVars(vigil)), ...Object.keys(paceVars({ speed: "normal", motion: "full" })), ...[...`${client}\n${shell}`.matchAll(/["'`](--[a-z0-9-]+)["'`]|(--[a-z0-9-]+)\s*:/g)].map((x) => (x[1] ?? x[2])!)]);
    expect([...new Set([...client.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((x) => x[1]!))].filter((v) => !set.has(v))).toEqual([]);
  });
});
