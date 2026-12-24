// Who stands in the paintings of the road (client/road/skin/pictures/cast.ts): each is drawn once for its painting by
// `node export-panels.mjs cast`, and a painting changed without that has nobody in it, or somebody in another's light.

import { readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { entries } from "../../wiki/entries.ts";
import { events } from "../../wiki/events.ts";
import { COVES } from "../asleep.ts";
import client from "../index.tsx";
import CAST from "../pictures/cast.json";
import { endsOf, lostTo } from "../road/ending.tsx";
import { pictureOf } from "../road/place.tsx";
import { before, castIn, fileOf } from "../road/skin/pictures/cast.ts";
import { paintings, picture } from "../road/skin/pictures/index.ts";
import { livesOf } from "../road/skin/pictures/lives.ts";
import type { Sprite } from "../skin/figures.ts";

const files = new URL("../pictures/cast/", import.meta.url);
const all = paintings.map(([id, act]) => ({ id, act, svg: picture(id, act) }));

describe("who stands in the paintings", () => {
  it("has each of them drawn, small enough to come with the page", () => {
    const missing: string[] = [], heavy: string[] = [];
    for (const { id, act, svg } of all) castIn(svg)?.figures.forEach((figure, i) => {
      const file = fileOf(`${id}-${act}`, figure, i), at = new URL(`${file}.webp`, files), entry = (CAST as Record<string, unknown>)[file];
      if (entry === undefined || statSync(at, { throwIfNoEntry: false }) === undefined) missing.push(file);
      // One seen from near by, or from over him with his wings spread, fills the picture and may weigh more.
      else if (readFileSync(at).length > (figure.eye === undefined ? 84_000 : 160_000)) heavy.push(file);
    });
    expect({ missing, heavy }).toEqual({ missing: [], heavy: [] });
  });

  it("puts Pip in every choice in the dark water, both ways through a cove's night, and on both last pages", () => {
    const stands = (id: string) => all.filter((p) => p.id.split(":")[0] === id).map(({ svg }) => (castIn(svg)?.figures ?? []).filter((f) => f.who === "pip").map((f) => f.when ?? f.stance));
    expect(stands("cove")).toEqual([["asleep", "awake"], ["asleep", "awake"], ["asleep", "awake"]]);
    expect(new Set(stands("won").flat())).toEqual(new Set(["lifts"]));
    expect(new Set(stands("lost").flat())).toEqual(new Set(["fallen"]));
    const dark = all.filter(({ id }) => !["cove", "shop", "trader", "traderLit", "traderFire", "sea", "wreck", "mark"].includes(id) && !/^(won|lost)/.test(id));
    expect(dark.length).toBeGreaterThan(15);
    // From the bottom of the shark's sea he is only his light.
    const unseen = dark.filter(({ svg }) => !castIn(svg)?.figures.some((f) => f.who === "pip"));
    expect(unseen.map(({ id }) => id)).toEqual(["shark"]);
    expect(unseen.map(({ svg }) => livesOf(svg)?.pip?.lamp)).not.toContain(undefined);
  });

  it("lets a cove's night close in on Pip and his lantern, and open again on where he is by day", () => {
    const sprites = CAST as unknown as Readonly<Record<string, Sprite>>;
    for (const { id, act, svg } of all.filter((p) => p.id === "cove")) castIn(svg)!.figures.forEach((figure, i) => {
      const { box: [l, t, w, h], face, flame } = sprites[fileOf(`${id}-${act}`, figure, i)]!, { lamp, day } = COVES[`${id}-${act}`]!;
      const off = ([x, y]: readonly [number, number], from: { readonly x: number; readonly y: number }) => Math.hypot(figure.x + (l + x * w) * figure.h - from.x, figure.y + (t + y * h) * figure.h - from.y);
      // The light is 190 px round before it goes, and clear in its middle alone.
      if (figure.when === "asleep") expect(Math.max(off(face, lamp), off(flame, lamp)), `act ${act}`).toBeLessThan(110);
      else expect(off(face, day), `act ${act}`).toBeLessThan(60);
    });
  });

  it("stands every foe of the crossing over Pip on the last page, behind him, and the Whale for what is inside it", () => {
    for (const foe of Object.keys(game.content.enemies)) {
      expect(lostTo(foe)).toBe(`lost:${foe}`);
      const who = castIn(picture(lostTo(foe), 3))!.figures.map((f) => f.who);
      expect(who).toEqual([/_(rib|heart)$/.test(foe) ? "moth_3_whale" : foe, "pip"]);
    }
    expect([lostTo(null), lostTo("nobody")]).toEqual(["lost", "lost"]);
  });

  // Regression (a film of a run's end, 2026-12-23): the last page stood empty for four seconds. The chart painted the page
  // of a run lost to nobody, and every foe has one of its own.
  it("needs no paint of its own for the foe on the last page, and the fight asks for every page it may end on", () => {
    const paint = (svg: string) => svg.replace(/<metadata id="cast">.*?<\/metadata>/, "").replace(/<!--cast \d+-->/g, "");
    for (const act of [1, 2, 3] as const) for (const foe of Object.keys(game.content.enemies)) {
      expect(paint(picture(lostTo(foe), act)) === paint(picture("lost", act)), `${foe} in act ${act}`).toBe(true);
      const page = pictureOf(lostTo(foe), act);
      expect(page.paint?.key).toBe(pictureOf("lost", act).key);
      expect(endsOf(["nobody", foe], act, false).map((p) => p.key)).toContain(page.key);
    }
    expect(endsOf([], 3, true).map((p) => p.key)).toContain(pictureOf("won", 3).key);
  });

  it("shows every foe on its page in the wiki as it stands in the sea", () => {
    const { stills, key } = client.wiki!.foes!;
    expect(Object.keys(game.content.enemies).filter((foe) => stills!.of(key(foe)) === "none")).toEqual([]);
  });

  it("shows every event in the wiki as the place it is met in, and every act's foes before its own sea", () => {
    const pictures = [...events.map((v) => v.pic!), ...entries.say!.acts!.map((a) => a.ground!)];
    expect(pictures.filter((key) => !/\.webp/.test(client.art.picture(key) ?? ""))).toEqual([]);
  });

  it("lays over a figure only what is painted after it", () => {
    const svg = `<svg viewBox="0 0 9 9" preserveAspectRatio="none"><defs></defs><rect id="behind"/><!--cast 0--><!--cast 1--><rect id="hull"/></svg>`;
    expect(before(svg, 0, [1, 2, 3, 4])).toContain("hull");
    expect(before(svg, 0, [1, 2, 3, 4])).not.toContain("behind");
    expect(before(svg.replace('<rect id="hull"/>', ""), 1, [1, 2, 3, 4])).toBeNull();
  });
});
