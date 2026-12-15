// The fallen on a room's floor (LN203 to LN208; T7 round 10, the fallen unit, 2026-12-15): the game's data says which
// rooms hold whom (../art/fallen.ts), the same every time, most in the run's first rooms; no rule reads it; the page lays
// each body on the floor behind the fighters and draws a hover over it that says who they were and their viewer status,
// and no word of it says it does nothing. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/fallen.test.tsx

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { FALLEN_ROLES, LIKED_MOST, fallenIn } from "../../art/fallen.ts";
import { figureReach } from "../art.tsx";
import { FallenSpots, fallenFigures, fallenPlaces, viewerLine } from "../fallen.tsx";
import type { Fallen } from "../shape.tsx";
import { ART, fallenFigure } from "../shape.tsx";

const YARD = join(import.meta.dirname, "../../../..");
const REPO = join(YARD, "..");

/** The plan's rows a run fights on (the bible's: 1 the cold open, 12 the stair), and a run's fallen by row over many seeds. */
const ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12] as const;
const SEEDS = Array.from({ length: 3000 }, (_, i) => 1_000_000 + i * 7919);
const people = (seed: number): Fallen[] => ROWS.flatMap((row) => [...fallenIn(seed, 1, row, `beast_room_${row}`)]);
const EVERYONE: readonly Fallen[] = SEEDS.flatMap(people);

describe("which rooms hold whom (art/fallen.ts)", () => {
  it("gives the same people for the same run, act, row and room, and other people in other runs", () => {
    for (const seed of SEEDS.slice(0, 200)) for (const row of ROWS) expect(fallenIn(seed, 1, row, "beast_x")).toEqual(fallenIn(seed, 1, row, "beast_x"));
    const firstRooms = SEEDS.slice(0, 200).map((s) => JSON.stringify(fallenIn(s, 1, 1, "beast_open")));
    expect(new Set(firstRooms).size).toBeGreaterThan(100);
  });

  it("puts most of them in the run's first rooms, and now and then one later (LN203)", () => {
    const perRow = (row: number) => SEEDS.reduce((a, s) => a + fallenIn(s, 1, row, `beast_room_${row}`).length, 0) / SEEDS.length;
    const first = [1, 2, 3].map(perRow);
    const later = ROWS.filter((r) => r > 3).map(perRow);
    expect(Math.min(...first)).toBeGreaterThan(3 * Math.max(...later));
    // Now and then later: about one room in eight past the third.
    for (const n of later) expect(n).toBeGreaterThan(0.05);
    const share = first.reduce((a, b) => a + b, 0) / (first.reduce((a, b) => a + b, 0) + later.reduce((a, b) => a + b, 0));
    expect(share).toBeGreaterThan(0.65);
    expect(share).toBeLessThan(0.9);
    // A later act's first rooms are later rooms of the run.
    const actTwo = SEEDS.reduce((a, s) => a + fallenIn(s, 2, 1, "beast_room_1").length, 0) / SEEDS.length;
    expect(actTwo).toBeLessThan(first[0]! / 3);
  });

  it("gives each person a role, a badge, their two facts and a spot of their own", () => {
    expect(new Set(EVERYONE.map((p) => p.role))).toEqual(new Set(FALLEN_ROLES));
    for (const seed of SEEDS.slice(0, 500))
      for (const row of ROWS) {
        const room = fallenIn(seed, 1, row, "beast_y");
        expect(room.map((p) => p.id)).toEqual(room.map((_, i) => fallenFigure(i + 1)));
        expect(new Set(room.map((p) => p.who)).size).toBe(room.length);
        for (let i = 1; i < room.length; i++) expect(room[i]!.at - room[i - 1]!.at).toBeGreaterThan(0.15);
      }
    for (const p of EVERYONE) {
      expect(p.who).toMatch({ dclass: /^D-\d{4}$/, scientist: /^Dr\. [A-Z][a-z]+, [A-Z][a-z]+$/, soldier: /^(Private|Corporal|Sergeant) [A-Z][a-z]+, Night Shift$/ }[p.role]);
      expect(Number.isInteger(p.liked) && p.liked >= 0 && p.liked <= LIKED_MOST).toBe(true);
      expect(typeof p.subscribed).toBe("boolean");
      expect(p.at >= 0 && p.at <= 1).toBe(true);
    }
    expect(EVERYONE.some((p) => p.liked === 0)).toBe(true);
    expect(EVERYONE.some((p) => p.subscribed) && EVERYONE.some((p) => !p.subscribed)).toBe(true);
    expect(fallenIn(1, 2, 5, "beast_z").every((p) => p.role !== "soldier" || p.who.endsWith(", Site Security"))).toBe(true);
  });

  it("names no one on the research's belongs lists (B5.26)", () => {
    const dir = join(REPO, "docs/yard/beast/research/belongs");
    const matches = readdirSync(dir)
      .filter((f) => f.endsWith(".json"))
      .flatMap((f) => (JSON.parse(readFileSync(join(dir, f), "utf8")) as { rows: { match?: string[] }[] }).rows.flatMap((r) => r.match ?? []));
    expect(matches).toContain("d 9341");
    const plain = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
    const badges = [...new Set(EVERYONE.map((p) => plain(p.who)))];
    for (const m of matches) expect(badges.filter((b) => b.includes(plain(m))), m).toEqual([]);
  });

  it("is read by no rule: no file of the game's rules or the chassis imports it (LN206, LN208)", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((f) => {
        const p = join(dir, f);
        if (f === "node_modules") return [];
        return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : [];
      });
    const rules = [...["content", "mechanics", "bible", "players", "variants"].map((d) => join(YARD, "games/beast", d)), join(YARD, "packages/core/src"), join(YARD, "packages/sim/src")];
    const readers = rules.flatMap(files).filter((f) => /art\/fallen(\.ts)?["']/.test(readFileSync(f, "utf8")));
    expect(readers).toEqual([]);
  });
});

/** A fight's floor at 1440 by 900: the stage, the fighters' line, his height, and him, a cage and three things standing. */
const STAGE: Rect = { x: 0, y: 60, w: 1440, h: 520 };
const GROUND = 572;
const TALL = 300;
const box = (x: number, w: number, h: number): Rect => ({ x, y: GROUND - h, w, h });
const STANDING: readonly Rect[] = [box(240, 140, 300), box(430, 170, 190), box(640, 150, 220), box(820, 150, 220), box(1000, 150, 220)];
const person = (n: number, at: number, extra: Partial<Fallen> = {}): Fallen => ({ id: fallenFigure(n), role: "dclass", who: `D-${1000 + n}`, liked: 12, subscribed: true, at, ...extra });
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("the bodies on the floor (fallen.tsx)", () => {
  it("lays each inside the stage, behind the fighters' line, on no other body and clear of what stands where the floor has room", () => {
    const fallen = [person(1, 0.06), person(2, 0.5), person(3, 0.94)];
    const placed = fallenPlaces(fallen, { stage: STAGE, ground: GROUND, tall: TALL, standing: STANDING });
    expect(placed.map((p) => p.figure)).toEqual(fallen.map((p) => p.id));
    for (const { box: b } of placed) {
      expect(b.x >= STAGE.x && b.x + b.w <= STAGE.x + STAGE.w && b.y >= STAGE.y).toBe(true);
      expect(b.y + b.h).toBeLessThan(GROUND);
    }
    for (let i = 0; i < placed.length; i++) for (let j = i + 1; j < placed.length; j++) expect(overlap(placed[i]!.box, placed[j]!.box)).toBe(false);
    // Room at the left wall and at the right: those two lie clear of everyone; the middle one lies behind a thing.
    expect(STANDING.some((s) => overlap(placed[0]!.box, s))).toBe(false);
    expect(STANDING.some((s) => overlap(placed[2]!.box, s))).toBe(false);
    expect(fallenPlaces(fallen, { stage: STAGE, ground: GROUND, tall: TALL, standing: STANDING })).toEqual(placed);
  });

  it("lays a body with no room by its spot in room left elsewhere on the floor, before it lies behind anyone", () => {
    const placed = fallenPlaces([person(1, 0.06), person(2, 0.5)], { stage: STAGE, ground: GROUND, tall: TALL, standing: STANDING });
    expect(placed.map((p) => STANDING.some((s) => overlap(p.box, s)))).toEqual([false, false]);
    expect(placed[1]!.box.x).toBeGreaterThanOrEqual(1150);
  });

  it("lays every body even when the floor is full, never dropping one the room holds", () => {
    const full = [box(0, 1440, 300)];
    const placed = fallenPlaces([person(1, 0.3), person(2, 0.6)], { stage: STAGE, ground: GROUND, tall: TALL, standing: full });
    expect(placed).toHaveLength(2);
    expect(overlap(placed[0]!.box, placed[1]!.box)).toBe(false);
  });

  it("stands each as a figure down at its place, which nothing flinches: its picture by role, its feet at the place's foot, as tall as its place", () => {
    const fallen = [person(1, 0.07, { role: "scientist" }), person(2, 0.94, { role: "soldier" })];
    const placed = fallenPlaces(fallen, { stage: STAGE, ground: GROUND, tall: TALL, standing: STANDING });
    const figures = fallenFigures(fallen, { stage: STAGE, fallen: placed });
    expect(figures.map((f) => [f.id, f.art, f.kind])).toEqual([
      [fallenFigure(1), ART.fallen("scientist"), "down"],
      [fallenFigure(2), ART.fallen("soldier"), "down"],
    ]);
    figures.forEach((f, i) => {
      const b = placed[i]!.box;
      expect(f.feet).toEqual({ x: b.x + b.w / 2 - STAGE.x, y: b.y + b.h - STAGE.y });
      // The stage draws a figure as tall as its height, so the place is as long as the stand-in's reach draws the body.
      expect(f.height).toBe(b.h);
      expect(Math.abs(b.w / b.h - 2 * figureReach(f.art))).toBeLessThan(0.05);
      expect(b.w).toBeLessThan(TALL);
    });
    // A body the layout did not lay is not stood.
    expect(fallenFigures(fallen, { stage: STAGE, fallen: placed.slice(0, 1) }).map((f) => f.id)).toEqual([fallenFigure(1)]);
  });
});

describe("the hover over each body (LN205, LN207)", () => {
  const markup = (fallen: readonly Fallen[], placed = fallenPlaces(fallen, { stage: STAGE, ground: GROUND, tall: TALL, standing: STANDING })) => renderToStaticMarkup(createElement(FallenSpots, { fallen, placed }));
  const attr = (html: string, name: string) => [...html.matchAll(new RegExp(`${name}="([^"]*)"`, "g"))].map((m) => m[1]!.replace(/&#x27;/g, "'").replace(/&amp;/g, "&"));

  it("says who they were, how many of his videos they liked and whether they subscribed", () => {
    const html = markup([person(1, 0.07, { who: "Dr. Pell, Research", liked: 14, subscribed: true }), person(2, 0.94, { who: "D-4471", liked: 0, subscribed: false })]);
    expect(attr(html, "data-fallen")).toEqual([fallenFigure(1), fallenFigure(2)]);
    expect(attr(html, "data-tip")).toEqual(["Dr. Pell, Research", "D-4471"]);
    expect(attr(html, "data-tip-line")).toEqual(["They liked 14 of your videos and were a subscriber.", "They liked none of your videos and were not a subscriber."]);
  });

  it("is no control: it takes no press, no focus and no action key", () => {
    const html = markup([person(1, 0.5)]);
    expect(html).not.toMatch(/<button|role="button"|data-action-key|data-control|tabindex="0"/);
    expect(attr(html, "aria-hidden")).toEqual(["true"]);
  });

  it("draws a hover only over a body the layout laid", () => {
    expect(attr(markup([person(1, 0.07), person(2, 0.94)], []), "data-fallen")).toEqual([]);
  });

  it("never says the fallen do nothing, in any badge or line the data gives (LN207)", () => {
    const said = new Set(EVERYONE.flatMap((p) => [p.who, viewerLine(p)]));
    for (const s of said) expect(s).not.toMatch(/purpose|nothing|no effect|does not|doesn't|game ?play|decorat|cosmetic|flavou?r|just for|\blore\b|extra|for show/i);
  });
});
