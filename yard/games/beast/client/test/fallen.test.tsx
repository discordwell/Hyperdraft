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
import type { Floor } from "../fallen.tsx";
import { FallenSpots, ROWS_UP, SEEN_LEAST, fallenCarried, fallenColumn, fallenFigures, fallenLaid, fallenPlaces, fallenShares, viewerLine } from "../fallen.tsx";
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

/** A fight's floor at 1440 by 900: the stage, the fighters' line, his height, him and three things standing, and the open cage. */
const STAGE: Rect = { x: 0, y: 60, w: 1440, h: 520 };
const GROUND = 572;
const TALL = 300;
const box = (x: number, w: number, h: number): Rect => ({ x, y: GROUND - h, w, h });
const STANDING: readonly Rect[] = [box(240, 140, 300), box(640, 150, 220), box(820, 150, 220), box(1000, 150, 220)];
const CAGE = box(430, 170, 320);
const FLOOR: Floor = { stage: STAGE, ground: GROUND, tall: TALL, standing: STANDING, cage: CAGE };
const person = (n: number, at: number, extra: Partial<Fallen> = {}): Fallen => ({ id: fallenFigure(n), role: "dclass", who: `D-${1000 + n}`, liked: 12, subscribed: true, at, ...extra });
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** The share of a body's box that what stands covers. */
const covered = (b: Rect, standing: readonly Rect[]) => standing.reduce((a, r) => a + Math.max(0, Math.min(b.x + b.w, r.x + r.w) - Math.max(b.x, r.x)) * Math.max(0, Math.min(b.y + b.h, r.y + r.h) - Math.max(b.y, r.y)), 0) / (b.w * b.h);
const upOf = (b: Rect) => (GROUND - b.y - b.h) / TALL;

describe("the desk's column of the fallen (fallen.tsx)", () => {
  it("lays each at the row's far end on the front of the floor, one behind another, each showing at least half of itself", () => {
    const placed = fallenLaid([person(1, 0.1), person(2, 0.5), person(3, 0.9)], FLOOR, { right: 1400, w: 180 });
    expect(placed.map((p) => p.figure)).toEqual([1, 2, 3].map(fallenFigure));
    const boxes = placed.map((p) => p.box);
    for (const b of boxes) expect([b.x >= 1400 - 180, b.x + b.w <= 1400]).toEqual([true, true]);
    // The last at his feet's line, drawn over the ones behind it.
    expect(upOf(boxes[2]!)).toBeCloseTo(0.02, 2);
    boxes.forEach((b, i) => expect(covered(b, boxes.slice(i + 1).slice(0, 1))).toBeLessThanOrEqual(1 - SEEN_LEAST));
  });

  // Three moths gave the bodies 15% of their size (the coordinator, 2026-12-22).
  it("takes what the things leave, and where that is too little hardly any of their room, the bodies' legs behind the last of them", () => {
    const lines = 3 * 172;
    // A row with all its things want and room over: a body at its longest.
    expect(fallenColumn(TALL, 1200, lines, 800)).toBeCloseTo(0.55 * TALL + 12, 5);
    const full = fallenColumn(TALL, 800, lines, 800);
    expect(full).toBeGreaterThan(0);
    expect(full).toBeLessThanOrEqual(0.08 * 800);
    const laid = fallenLaid([person(1, 0.2), person(2, 0.5), person(3, 0.8)], FLOOR, { right: 1400, w: full });
    expect(laid).toHaveLength(3);
    for (const { box: b } of laid) {
      expect(b.x + b.w).toBeLessThanOrEqual(1400);
      expect(b.x + b.w / 2).toBeGreaterThanOrEqual(1400 - full - 1);
    }
    // Too short: no column, and the things keep their whole room.
    expect(fallenColumn(TALL, 550, lines, 800)).toBe(0);
    expect(fallenLaid([person(1, 0.5)], FLOOR, { right: 1400, w: 0 })).toEqual([]);
  });
});

describe("the bodies on a phone's floor (fallen.tsx)", () => {
  it("lays each inside the stage, behind the fighters' line, on no other body, out of the open cage and clear of what stands where the floor has room", () => {
    const fallen = [person(1, 0.06), person(2, 0.5), person(3, 0.94)];
    const placed = fallenPlaces(fallen, FLOOR);
    for (const { box: b } of placed) {
      expect(b.x >= STAGE.x && b.x + b.w <= STAGE.x + STAGE.w && b.y >= STAGE.y).toBe(true);
      expect(b.y + b.h).toBeLessThan(GROUND);
      expect(overlap(b, CAGE)).toBe(false);
    }
    for (let i = 0; i < placed.length; i++) for (let j = i + 1; j < placed.length; j++) expect(overlap(placed[i]!.box, placed[j]!.box)).toBe(false);
    // Room at the left wall and at the right, at the front: those two lie there, clear of everyone, at the front row.
    const [left, right] = [placed.find((p) => p.figure === fallenFigure(1))!, placed.find((p) => p.figure === fallenFigure(3))!];
    for (const p of [left, right]) {
      expect(covered(p.box, STANDING)).toBe(0);
      expect(upOf(p.box)).toBeCloseTo(ROWS_UP[0]!, 2);
    }
    expect(left.box.x + left.box.w).toBeLessThanOrEqual(240);
    expect(right.box.x).toBeGreaterThanOrEqual(1150);
    expect(fallenPlaces(fallen, FLOOR)).toEqual(placed);
  });

  it("lays a body with no room at the front further up the floor and smaller, clear of the short things, before it lies behind anyone", () => {
    // A row of low things across the floor, him at the left: the front is full, the floor over their heads is not.
    const low = [box(0, 300, 300), box(300, 1140, 60)];
    const [p] = fallenPlaces([person(1, 0.6)], { ...FLOOR, standing: low, cage: box(300, 1, 1) });
    expect(p).toBeDefined();
    expect(covered(p!.box, low)).toBe(0);
    expect(upOf(p!.box)).toBeGreaterThan(ROWS_UP[0]!);
    expect(p!.box.y + p!.box.h).toBeLessThanOrEqual(GROUND - 60);
    const [front] = fallenPlaces([person(1, 0.95)], FLOOR);
    expect(p!.box.w).toBeLessThan(front!.box.w);
  });

  // Regression (the verifier, T7 r10, 2026-12-15): on a full floor every body was laid at the place it covered least,
  // so bodies lay inside the open cage, where a person reads as caged, and under the moths, where no pointer found them
  // (LN208: "a thing on the stage a pointer can rest on"; the packet, section 18: "clear of ... the open cage").
  it("never lays a body in the open cage, nor where fighters hide more than half of it: a body with no such place is not laid in this room", () => {
    const fallen = [person(1, 0.3), person(2, 0.6)];
    expect(fallenPlaces(fallen, { ...FLOOR, standing: [box(0, 1440, 300)] })).toEqual([]);
    // The only floor left is the open cage's.
    const aroundCage = [box(0, 430, 300), box(600, 840, 300)];
    expect(fallenPlaces(fallen, { ...FLOOR, standing: aroundCage })).toEqual([]);
    // A floor with room only behind the things: each laid shows at least the share a pointer rests on.
    const tight = [box(0, 430, 300), box(600, 160, 220), box(900, 160, 220), box(1200, 240, 220)];
    const placed = fallenPlaces(fallen, { ...FLOOR, standing: tight });
    expect(placed.length).toBeGreaterThan(0);
    for (const p of placed) {
      expect(overlap(p.box, CAGE)).toBe(false);
      expect(covered(p.box, tight)).toBeLessThanOrEqual(1 - SEEN_LEAST + 1e-9);
    }
  });

  it("carries the bodies to another window's floor at their share and depth, moved out of the open cage there", () => {
    const placed = fallenPlaces([person(1, 0.06), person(2, 0.94)], FLOOR);
    const shares = fallenShares(placed, FLOOR);
    expect(fallenCarried([person(1, 0.06), person(2, 0.94)], FLOOR, shares)).toEqual(placed);
    // On a floor whose cage stands where the first body lay, it lies beside the cage, as far up the floor.
    const moved = fallenCarried([person(1, 0.06)], { ...FLOOR, cage: box(40, 160, 320) }, shares);
    expect(overlap(moved[0]!.box, box(40, 160, 320))).toBe(false);
    expect(moved[0]!.box.y).toBe(placed[0]!.box.y);
    // A body the reference floor did not lay is laid on none.
    expect(fallenCarried([person(3, 0.5)], FLOOR, shares)).toEqual([]);
  });

  it("stands each as a figure down at its place, which nothing flinches: its picture by role, its feet at the place's foot, as tall as its place", () => {
    const fallen = [person(1, 0.07, { role: "scientist" }), person(2, 0.94, { role: "soldier" })];
    const placed = fallenPlaces(fallen, FLOOR);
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
  const markup = (fallen: readonly Fallen[], placed = fallenPlaces(fallen, FLOOR)) => renderToStaticMarkup(createElement(FallenSpots, { fallen, placed }));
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
