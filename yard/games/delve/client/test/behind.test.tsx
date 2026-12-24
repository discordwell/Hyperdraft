// Blows from behind on the page (2026-12-23, as asked; mechanics/course/behind.ts): each foe's plan shows two numbers, what
// comes from the front and what comes from behind, whose sum is the blow. The tag by her health is the turn played.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { FoePut, Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import client from "../index.tsx";
import { engine } from "../engine.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { bothSides, courseOf, encounterOf, figuresOf, intentLine, pastWalls } from "../table.tsx";

const BOXES = { desk: { w: 1280, h: 800 }, phone: { w: 750, h: 340 } } as const;
function render(state: DelveState, box: keyof typeof BOXES): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = boxFor(BOXES[box], box);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

const WALL: Row = [{ stands: { kind: "wall", tier: 4, health: 90 } }];
/** A Hard fight in the caves at a turn, every foe lit. */
const at = (puts: readonly FoePut[], turn: number, row: Row = WALL): DelveState => ({ inner: foeFight(puts, row, { hard: true, lit: true, before: (es) => void (es.enc.turn = turn) }).s, row: [] });
const chips = (s: DelveState) => figuresOf(engine.observe(s).inner)[1]!.intent!.chips.map((c) => [c.glyph, c.n, c.times]);
const line = (s: DelveState): string | null => {
  const o = engine.observe(s);
  return intentLine(bothSides(encounterOf(o.inner)!.enemies[0]!.intent, courseOf(o)), false);
};

describe("what comes from behind, on the page", () => {
  it("is a number of its own on a foe's plan from the second turn, and the two are the blow", () => {
    const bite = [{ key: "eel", move: "Bite" }] as const, skitter = [{ key: "crawler", move: "Skitter" }] as const;
    expect([chips(at(bite, 1)), chips(at(skitter, 1))]).toEqual([[["hit", 17, 1]], [["hit", 7, 3]]]);
    for (const turn of [2, 3]) expect([chips(at(bite, turn)), chips(at(skitter, turn))]).toEqual([[["hit", 9, 1], ["behind", 8, 1]], [["hit", 4, 3], ["behind", 3, 3]]]);
    expect(line(at(bite, 1))).toBe("Bite: it hits you for 17.");
    expect(line(at(bite, 3))).toBe("Bite: it hits you for 9. It hits you for 8 more from behind. Your walls do not stop that, your Guard does.");
    expect(line(at(skitter, 3))).toBe("Skitter: it hits you 3 times for 4. Each time it hits you for 3 more from behind. Your walls do not stop that, your Guard does.");
  });

  it("wears its own sign and never the one of a hit that reaches past walls, which is not split", () => {
    const [grab, spear] = [at([{ key: "climber", move: "Grab" }], 3), chips(at([{ key: "climber", move: "Grab" }], 3))];
    expect(spear).toEqual([["reach", 29, 1]]);
    expect(render(grab, "desk")).not.toContain("more from behind");
  });

  // Regression (2026-12-23): the sign that a blow passes walls had gone from over the head to the count under the feet.
  it("wears a blow past walls over the foe's head as one sign with its number, on the desk and on the phone", () => {
    for (const box of ["desk", "phone"] as const) {
      const page = render(at([{ key: "climber", move: "Grab" }], 3), box), head = page.slice(page.indexOf('data-head-of="e'));
      expect([...head.slice(0, head.indexOf("data-marks-of=")).matchAll(/data-chip-glyph="([^"]*)" data-chip-n="(\d+)"/g)].map((m) => [m[1], m[2]]), box).toEqual([["reach", "29"]]);
      expect(page, box).toContain("it hits you for 29. The hit passes your walls.");
    }
  });

  it("is drawn over the foe's head on the desk and on the phone, with her tag at what the turn takes", () => {
    for (const box of ["desk", "phone"] as const) {
      const [one, two] = [render(at([{ key: "eel", move: "Bite" }], 1), box), render(at([{ key: "eel", move: "Bite" }], 2), box)];
      expect([one, two].map((h) => h.includes("8 more from behind")), box).toEqual([false, true]);
      expect(two, box).toContain("62 health");
    }
  });

  it("the hole behind her says from the first turn what will come, when and how much, on the desk and on the phone", () => {
    const says = "The hole behind you. From turn 2 half of each blow comes from behind you. Walls do not stop it, Guard does.";
    for (const box of ["desk", "phone"] as const) {
      expect([1, 2, 3].map((turn) => render(at([{ key: "eel", move: "Bite" }], turn), box).includes(`aria-label="${says}"`)), box).toEqual([true, true, true]);
      expect(render({ inner: foeFight([{ key: "eel" }], WALL, { lit: true }).s, row: [] }, box), box).not.toContain("data-hole");
    }
  });

  it("a wall says what it does not take, from the first turn on", () => {
    expect([1, 2].map((turn) => pastWalls(engine.observe(at([{ key: "eel", move: "Bite" }], turn))))).toEqual([
      "From turn 2 half of each blow comes from behind you, where no wall stands.",
      "Half of each blow comes from behind you, where no wall stands.",
    ]);
  });
});
