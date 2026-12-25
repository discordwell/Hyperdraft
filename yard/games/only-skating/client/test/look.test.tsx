// The look in the played client (skin/, art.tsx): every picture the page asks for by a name is there, by the name it is
// asked for, and so is every ink and stroke. One that is missing falls back silently.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { callOf, loadsFinal } from "../../../../packages/shell/src/art/names.ts";
import { skinVars } from "../../../../packages/shell/src/theme/css.ts";
import { game } from "../../content/index.ts";
import { looksLike } from "../../content/keys.ts";
import { POOL } from "../../mechanics/line/cards.ts";
import { FINAL_NAMES, HERO_ART, art, look, stage } from "../art.tsx";
import { Cover } from "../cover.tsx";
import { paceVars } from "../pace.ts";
import { ART } from "../shape.tsx";
import { vigil } from "../skin.tsx";
import { boxAt, elements, markup, storeAt } from "./page.tsx";

const SIZE = { w: 400, h: 400 };

// Regressions: a browser with no 3D had the box of a missing picture where Scuff rides, her final named by a key the table
// has none under (2026-12-22); the hand that came up with her was a gray box with a line through it until its picture came (2026-12-23).
it("the title has the city's plate and her own final under the 3D, and nowhere the box of a missing picture for one that is on its way", () => {
  const store = storeAt(null), box = boxAt("desk");
  store.toTitle();
  const keys = elements(markup(store, box, <Cover box={box} model={store.getSnapshot().model} send={() => {}} />)).flatMap((e) => e.attrs["data-art"] ?? []);
  expect([keys.length, keys.filter((key) => art.picture(key) === null)]).toEqual([2, []]);
  const missing = art.standIn("char/nobody/idle")(SIZE).slice(-60);
  expect(FINAL_NAMES.filter((name) => art.standIn(name.replaceAll(".", "/"))(SIZE).endsWith(missing))).toEqual([]);
});

it("every final is drawn by the shell's call for its name, from its own file, and every fight stands on its place's plate", () => {
  const drawn = (name: string): string | null => ((call) => (call.kind === "figure" ? art.figure(call.art, call.pose) : art.picture(call.key)))(callOf(name, HERO_ART)!);
  expect(FINAL_NAMES.length).toBeGreaterThan(70);
  expect(FINAL_NAMES.filter((name) => !loadsFinal(drawn(name) ?? "", name))).toEqual([]);
  const plates = Object.entries(game.content.cases as Readonly<Record<string, { readonly act: number }>>).map(([id, { act }]) => [look.backdrop(id as never, act), ART.plate(act, id)] as const);
  expect(plates.filter(([asked, plate]) => asked !== plate || art.picture(plate) === null)).toEqual([]);
});

// Regression (2026-12-24): without 3D, and in the wiki, whoever was rendered in no pose stood there as a flat doll of another make.
it("every foe is drawn by his own key, in each pose he has by a render of the body he has, and every card by its own picture or the nearest there is", () => {
  const foes = Object.keys(game.content.enemies);
  expect(foes.filter((id) => look.figureArt(id as never) !== ART.foe(looksLike(id)))).toEqual([]);
  for (const key of ["hero", "mentor", "villain", ...foes.map((id) => look.figureArt(id as never))]) {
    const poses = stage.poses(key);
    expect([poses[0], poses.filter((p) => !/\.webp$/.test(art.figure(key, p) ?? ""))], key).toEqual(["idle", []]);
  }
  for (const card of Object.keys(game.content.cards)) {
    const is = look.cardArt(card as never), own = FINAL_NAMES.includes(`card.${card}`);
    expect(own ? is === ART.card(card) : is === null ? !(card in POOL) : FINAL_NAMES.includes(is.replace("card/", "card.")), card).toBe(true);
  }
});

// Regressions: the offer read `--game-gods`, which the skin never wrote, so every gift drew in the focus ink (2026-12-14);
// fourteen borders and outlines asked for a stroke by a name nobody sets, and the page drew none of them (2026-12-23).
it("every ink and stroke a page of the client reads is set by the skin, the shell or the client itself", () => {
  const sources = (dir: string): string => readdirSync(join(import.meta.dirname, dir), { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !/(^|\/)test\//.test(f)).map((f) => readFileSync(join(import.meta.dirname, dir, f), "utf8")).join("\n");
  const ours = sources(".."), sets = `${ours}\n${sources("../../../../packages/shell/src")}`, skin = Object.keys(skinVars(vigil));
  const set = new Set([...skin, ...Object.keys(paceVars({ speed: "normal", motion: "full" })), ...[...sets.matchAll(/["'`](--[a-z0-9-]+)["'`]|(--[a-z0-9-]+)\s*:/g)].map((x) => (x[1] ?? x[2])!)]);
  const reads = [...new Set([...ours.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((x) => x[1]!))];
  expect(reads.length).toBeGreaterThan(50);
  expect(reads.filter((name) => !(name.startsWith("--game-") ? skin.includes(name) : set.has(name)))).toEqual([]);
});
