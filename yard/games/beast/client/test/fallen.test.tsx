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
import { fallenIn } from "../../art/fallen.ts";
import type { Floor } from "../fallen.tsx";
import { FallenSpots, fallenColumn, fallenLaid, viewerLine } from "../fallen.tsx";
import type { Fallen } from "../shape.tsx";
import { fallenFigure } from "../shape.tsx";

const YARD = join(import.meta.dirname, "../../../..");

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

const GROUND = 572;
const TALL = 300;
const box = (x: number, w: number, h: number): Rect => ({ x, y: GROUND - h, w, h });
const STANDING: readonly Rect[] = [box(430, 170, 320), box(640, 150, 220), box(820, 150, 220), box(1000, 150, 220)];
const FLOOR: Floor = { ground: GROUND, tall: TALL, right: 1400, standing: STANDING };
/** The same floor with this much of it left past the last thing. */
const withRoom = (room: number): Floor => ({ ...FLOOR, right: 1150 + room });
const person = (n: number, extra: Partial<Fallen> = {}): Fallen => ({ id: fallenFigure(n), role: "dclass", who: `D-${1000 + n}`, liked: 12, subscribed: true, ...extra });
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const upOf = (b: Rect) => (GROUND - b.y - b.h) / TALL;

describe("where the fallen lie (fallen.tsx)", () => {
  it("lays them past the last thing at the floor's end, the last at the front, each before it further up and smaller", () => {
    const boxes = fallenLaid([person(1), person(2), person(3)], FLOOR).map((p) => p.box);
    expect(boxes).toHaveLength(3);
    for (const b of boxes) {
      expect([b.x > 1150, b.x + b.w <= 1400]).toEqual([true, true]);
      for (const r of STANDING) expect(overlap(b, r)).toBe(false);
    }
    expect(upOf(boxes[2]!)).toBeCloseTo(0.02, 2);
    for (const k of [1, 2]) expect([upOf(boxes[k - 1]!) > upOf(boxes[k]!), boxes[k - 1]!.w < boxes[k]!.w]).toEqual([true, true]);
  });

  // Regression (2026-12-23, seen on a phone): up to half of a body was let lie behind a figure, and one lay across a moth's head.
  it("lays them further back and smaller where there is less room, and nobody where there is none, across no figure ever", () => {
    let was = { up: 0, w: Number.POSITIVE_INFINITY, n: 3 };
    for (let room = 240; room >= 0; room -= 4) {
      const floor = withRoom(room), boxes = fallenLaid([person(1), person(2), person(3)], floor).map((p) => p.box);
      for (const b of boxes) for (const r of STANDING) expect(overlap(b, r), `${room} px`).toBe(false);
      const front = boxes.at(-1);
      const now = { up: front === undefined ? 1 : upOf(front), w: front?.w ?? 0, n: boxes.length };
      expect([now.up >= was.up - 0.01, now.w <= was.w, now.n <= was.n], `${room} px`).toEqual([true, true, true]);
      was = now;
    }
    expect(fallenLaid([person(1)], withRoom(70)).map((p) => upOf(p.box) > 0.2)).toEqual([true]);
    expect(fallenLaid([person(1)], withRoom(30))).toEqual([]);
  });

  it("passes by what hangs over them, and nothing that stands", () => {
    const over = { x: 1200, y: GROUND - TALL, w: 200, h: 0.4 * TALL };
    expect(fallenLaid([person(1)], { ...FLOOR, standing: [...STANDING, over] })).toEqual(fallenLaid([person(1)], FLOOR));
    expect(fallenLaid([person(1)], { ...FLOOR, standing: [...STANDING, { ...over, h: TALL }] })).toEqual([]);
  });

  // Three moths gave the bodies 15% of their size (the coordinator, 2026-12-22).
  it("takes of a desk's row what the things leave, and where that is too little hardly any of their room", () => {
    const lines = 3 * 172;
    // A row with all its things want and room over: a body at its longest.
    expect(fallenColumn(TALL, 1200, lines, 800)).toBeCloseTo(0.55 * TALL + 6, 5);
    expect(fallenColumn(TALL, 1200, lines, 800, 20)).toBeCloseTo(0.55 * TALL + 26, 5);
    const full = fallenColumn(TALL, 800, lines, 800);
    expect(full).toBeLessThanOrEqual(0.09 * 800);
    expect(fallenLaid([person(1), person(2)], withRoom(full))).toHaveLength(1);
    // Too short: no column, and the things keep their whole room.
    expect(fallenColumn(TALL, 550, lines, 800)).toBe(0);
  });
});

describe("the hover over each body (LN205, LN207)", () => {
  const markup = (fallen: readonly Fallen[], placed = fallenLaid(fallen, FLOOR)) => renderToStaticMarkup(createElement(FallenSpots, { fallen, placed }));
  const attr = (html: string, name: string) => [...html.matchAll(new RegExp(`${name}="([^"]*)"`, "g"))].map((m) => m[1]!.replace(/&#x27;/g, "'").replace(/&amp;/g, "&"));

  it("is no control: it takes no press, no focus and no action key", () => {
    const html = markup([person(1)]);
    expect(html).not.toMatch(/<button|role="button"|data-action-key|data-control|tabindex="0"/);
    expect(attr(html, "aria-hidden")).toEqual(["true"]);
  });

  it("draws a hover only over a body the layout laid", () => {
    expect(attr(markup([person(1), person(2)], []), "data-fallen")).toEqual([]);
  });

  it("never says the fallen do nothing, in any badge or line the data gives (LN207)", () => {
    const said = new Set(EVERYONE.flatMap((p) => [p.who, viewerLine(p)]));
    for (const s of said) expect(s).not.toMatch(/purpose|nothing|no effect|does not|doesn't|game ?play|decorat|cosmetic|flavou?r|just for|\blore\b|extra|for show/i);
  });
});
