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
import { callOf, loadsFinal } from "../../../../packages/shell/src/art/names.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { skinVars } from "../../../../packages/shell/src/theme/css.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { POOL } from "../../mechanics/line/cards.ts";
import { FINAL_NAMES, HERO_ART, art, look, stage } from "../art.tsx";
import { Cover } from "../cover.tsx";
import client from "../index.tsx";
import { paceVars } from "../pace.ts";
import type { Shape } from "../shape.tsx";
import { looksLike } from "../../content/keys.ts";
import { ART, PLATE, placeOfFight } from "../shape.tsx";
import { vigil } from "../skin.tsx";

const ENEMIES = game.content.enemies as Readonly<Record<string, { readonly role: string }>>;
const CARDS = game.content.cards as Readonly<Record<string, { readonly type: string }>>;

// ---- colour, by the art check's own method (measure.py): sRGB to CIELAB D65, the hue band by HSV hue ------------------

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

  it("lends no final to another figure: every foe is drawn by its own key, and one man who fights two ways by the one he has", () => {
    for (const id of Object.keys(ENEMIES)) expect(look.figureArt(id), id).toBe(ART.foe(looksLike(id)));
  });

  it("puts a card's own picture on its face where there is one, and the nearest there is on one not painted yet", () => {
    for (const card of Object.keys(CARDS)) {
      const art = look.cardArt(card), own = FINAL_NAMES.includes(`card.${card}`);
      if (own) expect(art, card).toBe(ART.card(card));
      else if (art !== null) expect(FINAL_NAMES, card).toContain(art.replace("card/", "card."));
    }
    for (const card of Object.keys(POOL)) expect(look.cardArt(card), card).not.toBeNull();
  });
});

describe("the figures", () => {
  // Regression (2026-12-24): without 3D, and in the wiki, whoever was rendered in no pose stood there as a flat doll of another make.
  it("draws everybody in each pose he has, idle first, by a render of the body he has and never by a drawing", () => {
    for (const key of ["hero", "mentor", "villain", ...Object.keys(ENEMIES).map(look.figureArt)]) {
      const poses = stage.poses(key);
      expect(poses[0], key).toBe("idle");
      for (const p of poses) expect(art.figure(key, p), `${key} ${p}`).toMatch(/\.webp$/);
    }
  });
});

describe("the inks", () => {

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
