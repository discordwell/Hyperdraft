// A wave to come stands whole in the picture (trunk check B, defect 2, 2026-12-07): the Glass Plates' told wave of
// three, side by side about its stair door at x 0.97, stood its third figure past the screen's right edge at every
// size (at 1024 by 768 only 22 px of it showed, and G4's clipping gate failed).

import { describe, expect, it } from "vitest";
import type { CaseId, EnemyId, Mark } from "@yard/core";
import { GLASS_PLATES, noir } from "@yard/content-noir";
import { encounterLayout } from "../../src/shared/layout/encounter.ts";
import { figureCounts } from "../../src/shared/layout/figures.ts";
import { frameFor } from "../../src/shared/layout/screens.ts";
import type { Standing } from "../../src/stage/scene.ts";
import { standersOf } from "../../src/stage/scene.ts";
import { assets } from "../encounter/helpers.ts";

/** The size grid the screen checks read (harness/targets.ts SIZE_GRID). */
const SIZES = [
  { w: 1024, h: 768 },
  { w: 1280, h: 720 },
  { w: 1440, h: 900 },
  { w: 1920, h: 1080 },
  { w: 2560, h: 1440 },
];

/** About half a painted figure's width as a share of its height (scene.ts HALF_W). */
const HALF_W = 0.22;

const content = noir.content;
const kase = content.cases[GLASS_PLATES as CaseId]!;
const door = kase.place.ways[0]!.at;
const who = [
  { enemy: "bootlegger" as EnemyId, name: "Bootlegger", count: 1, said: "1 Bootlegger" },
  { enemy: "torpedo" as EnemyId, name: "Torpedo", count: 1, said: "1 Torpedo" },
  { enemy: "goon" as EnemyId, name: "Goon", count: 1, said: "1 Goon" },
];

function standing(told: boolean, at: Mark): Standing {
  return {
    place: kase.place,
    people: [],
    waiting: told ? [] : who.map((a) => ({ wave: 1, enemy: a.enemy, name: a.name, cast: null, at, due: false })),
    tell: told ? { wave: 1, arrivals: who, upTo: null, onIn: [], text: "", at } : null,
    room: { at: null, arrivals: [] },
  };
}

describe("a wave to come", () => {
  for (const told of [true, false]) {
    it(`${told ? "told" : "waiting"}, three at a spot by the picture's right edge, stands whole inside the picture at every size`, async () => {
      await assets();
      for (const size of SIZES) {
        const fit = frameFor(size);
        if (!fit.ok) throw new Error(`no frame at ${size.w} by ${size.h}`);
        const layout = encounterLayout(fit.frame, { ...figureCounts(content, GLASS_PLATES, ["torpedo"]), hand: 5, spendSlots: 2, augie: 0.3, pose: "idle" });
        const { waiting } = standersOf(layout, standing(told, door), content, GLASS_PLATES);
        expect(waiting.map((w) => w.id).sort(), `${size.w}`).toEqual(["bootlegger", "goon", "torpedo"]);
        for (const w of waiting) {
          if (w.clip !== null) continue;
          expect(w.feet.x - HALF_W * w.height, `${w.id} at ${size.w}`).toBeGreaterThanOrEqual(layout.picture.x - 0.5);
          expect(w.feet.x + HALF_W * w.height, `${w.id} at ${size.w}`).toBeLessThanOrEqual(layout.picture.x + layout.picture.w + 0.5);
        }
        // Still side by side, in the order they came.
        const xs = waiting.map((w) => w.feet.x);
        expect([...xs].sort((a, b) => a - b), `${size.w}`).toEqual(xs);
      }
    });
  }

  it("by the left edge, moves in too", async () => {
    await assets();
    const fit = frameFor({ w: 1024, h: 768 });
    if (!fit.ok) throw new Error("no frame");
    const layout = encounterLayout(fit.frame, { ...figureCounts(content, GLASS_PLATES, ["torpedo"]), hand: 5, spendSlots: 2, augie: 0.6, pose: "idle" });
    const { waiting } = standersOf(layout, standing(false, 0.02), content, GLASS_PLATES);
    for (const w of waiting) expect(w.feet.x - HALF_W * w.height, w.id).toBeGreaterThanOrEqual(layout.picture.x - 0.5);
  });
});

// Her Mark 4c (W13; the split's ruling 14): the Forty-First, a Guest from Below under that name, waits on the choir's
// risers as his own painting (`person.forty_first`) and fights as his kind. Regression: standing him as the person
// changed the waiting figure's enemy id to the figure's, and the fight screen threw «unknown enemy forty_first» reading
// his moves, a blank screen.
describe("the Forty-First waiting", () => {
  it("stands as his painting while his wave waits, his id still his kind's", async () => {
    const choir = content.cases["the_athenaeum_choir" as CaseId]!;
    const real = { "person.forty_first": "person.forty_first.webp" };
    const { initAssets } = await import("../../src/shared/assets/resolve.ts");
    await initAssets(content, async () => ({ style: "B", source: "test", real, standins: {} }));
    const fit = frameFor({ w: 1440, h: 900 });
    if (!fit.ok) throw new Error("no frame");
    const layout = encounterLayout(fit.frame, { ...figureCounts(content, choir.id, []), hand: 5, spendSlots: 2, augie: 0.3, pose: "idle" });
    const wait: Standing = { place: choir.place, people: [], waiting: [{ wave: 0, enemy: "guest_from_below" as EnemyId, name: "Guest from Below", cast: "the Forty-First", at: { x: 0.85, lift: 0.2 }, due: false }], tell: null, room: { at: null, arrivals: [] } };
    const [w] = standersOf(layout, wait, content, choir.id).waiting;
    expect(w).toMatchObject({ id: "guest_from_below", drawn: "forty_first", cast: "the Forty-First" });
    // Unpainted, he waits as his kind.
    await assets();
    expect(standersOf(layout, wait, content, choir.id).waiting[0]!.drawn).toBeUndefined();
  });
});
