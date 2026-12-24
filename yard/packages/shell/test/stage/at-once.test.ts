// A figure whose looks say it goes `at once` (game.ts `StageTable.looks`; Beast's SCP-1471, 2026-12-24) stands in its new
// place, at its new size, on the frame the scene has it there; any other is on its way for a while. From yard/:
//   node_modules/.bin/vitest run --config packages/shell/vitest.config.ts test/stage/at-once.test.ts

import { expect, it } from "vitest";
import type { StageFigure } from "../../src/game.ts";
import { Director } from "../../src/stage/director.ts";

const figure = (x: number, y: number, height: number): StageFigure => ({ id: "e1", art: "blob", faces: "left", feet: { x, y }, height, weight: "medium", kind: "fighter", dark: false });

/** Where it is drawn, and how tall, `ms` after the scene has it in its second place. */
function seen(goes: { readonly goes?: "at once" }, ms: number, idles = false): readonly number[] {
  const d = new Director({ poses: () => ["idle"], looks: () => ({ hit: "own", defeat: "stays", ...goes }), pictured: () => true });
  const place = (f: StageFigure, t: number) => d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f] }, t);
  place(figure(1000, 300, 100), 0);
  place(figure(600, 700, 400), 5000);
  const r = d.rigs.get("e1")!, s = d.sampleOf(r, 5000 + ms, { now: 5000 + ms, reduced: false, scale: 1, idles, level: "lively" });
  return [s.x, s.y, s.sy * r.height, s.rotation, s.body?.rise ?? 0].map((v) => Math.round(v * 1000) / 1000 + 0);
}

it("is in its new place at once, and is as still there as a picture", () => {
  for (const ms of [0, 16, 200, 700, 3000]) expect(seen({ goes: "at once" }, ms, true), `${ms} ms on`).toEqual([600, 700, 400, 0, 0]);
  const [x, y, tall] = seen({}, 200);
  expect(x).toBeGreaterThan(600);
  expect(y).toBeLessThan(700);
  expect(tall).toBeLessThan(400);
  expect(seen({}, 3000).slice(0, 3)).toEqual([600, 700, 400]);
  expect(seen({}, 3000, true)[4], "any other breathes").not.toBe(0);
});

it("stands as straight and as tall as ever once it is down, from the start or as it is defeated", () => {
  const stands = (goes: { readonly goes?: "at once" }, falls: boolean): readonly number[] => {
    const d = new Director({ poses: () => ["idle"], looks: () => ({ hit: "own", defeat: "stays", ...goes }), pictured: () => false });
    const place = (kind: StageFigure["kind"], t: number) => d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [{ ...figure(600, 700, 400), kind }] }, t);
    place(falls ? "fighter" : "down", 0);
    if (falls) d.beat({ beat: "defeat", who: "e1", how: "fall", weight: "boss" }, 1000, 0);
    const s = d.sampleOf(d.rigs.get("e1")!, 6000, { now: 6000, reduced: false, scale: 1, idles: false, level: "lively" });
    return [s.skew, s.sx, s.sy];
  };
  for (const falls of [false, true]) {
    expect(Math.abs(stands({}, falls)[0]!)).toBeGreaterThan(0.1);
    expect(stands({ goes: "at once" }, falls).map((x) => x + 0)).toEqual([0, 1, 1]);
  }
});

it("ends a move of its own as it goes: that was made where it stood", () => {
  const d = new Director({ poses: () => ["idle"], looks: () => ({ hit: "own", defeat: "stays", goes: "at once" }), pictured: () => true, plays: () => true });
  const place = (f: StageFigure, t: number) => d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f] }, t);
  place(figure(1000, 300, 100), 0);
  d.beat({ beat: "pose", who: "e1", pose: "nods", ms: 1000 }, 5000, 0);
  const moving = (t: number) => d.actAt(d.rigs.get("e1")!, t) !== null;
  expect([moving(5400), (place(figure(1000, 300, 100), 5400), moving(5410))]).toEqual([true, true]);
  place(figure(600, 700, 400), 5500);
  expect(moving(5510)).toBe(false);
});

it("is gone on the frame the scene has it no more, and back on the one it has it again", () => {
  const alpha = (goes: { readonly goes?: "at once" }, t: number): number => {
    const d = new Director({ poses: () => ["idle"], looks: () => ({ hit: "own", defeat: "stays", ...goes }), pictured: () => true });
    const place = (figures: readonly StageFigure[], at: number) => d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures }, at);
    const it = { ...figure(600, 700, 400), kind: "down" as const };
    place([it], 0);
    if (t >= 5000) place([], 5000);
    if (t >= 5500) place([it], 5500);
    return d.sampleOf(d.rigs.get("e1")!, t, { now: t, reduced: false, scale: 1, idles: false, level: "lively" }).alpha;
  };
  expect([4990, 5000, 5490, 5500].map((t) => alpha({ goes: "at once" }, t))).toEqual([1, 0, 0, 1]);
  expect(alpha({}, 5100), "any other fades").toBeGreaterThan(0);
});
