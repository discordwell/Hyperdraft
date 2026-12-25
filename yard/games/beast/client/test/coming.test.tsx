// A room that is not over says so before it is: who comes in when everything here is shut in, on the desk and on a phone.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/coming.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/keys.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import client from "../index.tsx";
import { DRESS, IN_CELLS_FIELD } from "../dress.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import { comingOf, sceneWith } from "../table.tsx";

function roomOf(room: string, difficulty: "regular" | "hard" = "regular"): BeastState {
  const deck = Array.from({ length: 10 }, () => ({ card: kindId("surprise"), upgraded: false }));
  return encounterState(game, { caseId: fightId(room as never), difficulty, soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 1) as BeastState;
}

function opened(state: BeastState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
  return store;
}

function drawn(room: string, w: number, h: number, form?: "phone", difficulty?: "hard", turns = 0): string {
  let s = roomOf(room, difficulty);
  for (let t = 0; t < turns; t++) {
    const r = client.engine.step(s, "endTurn:press" as never);
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  const store = opened(s);
  const b = form === undefined ? boxFor({ w, h }) : boxFor({ w, h }, form);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
}

// Regression (filmed, 2026-12-23): the counts waited on a desk and stood there all through a phone's fight.
describe("the bar over a fight", () => {
  it.each([["a desk", 1728, 934, undefined], ["a phone", 844, 390, "phone"], ["a small phone", 712, 300, "phone"]] as const)("draws none of the show's counts on %s", (_, w, h, form) => {
    const page = drawn("catcher", w, h, form);
    expect(page).not.toContain(`data-value-of="${IN_CELLS_FIELD}"`);
    expect(page.split("data-dress-waits").length - 1).toBeGreaterThan(0);
  });
});

// Regression (the first player, 2026-12-22): in the laundry, as it was then, two moths stood, the bar over the hand had two parts, and
// with both shut in a third moth came: nothing had said the room was not over.
describe("a room with more to come", () => {
  it("names who comes next where it stands in the dark, and puts no sign over it", () => {
    const page = drawn("catcher", 1728, 934);
    expect(page).toContain('data-tip="Next: SCP-3168"');
    for (const [w, h, form] of [[1728, 934, undefined], [712, 300, "phone"]] as const) {
      expect(drawn("catcher", w, h, form)).not.toContain('data-glyph="waits"');
      const { model } = opened(roomOf("catcher")).getSnapshot();
      const b = form === undefined ? boxFor({ w, h }) : boxFor({ w, h }, form);
      if (!b.ok) throw new Error("no box");
      const next = comingOf(model).map((c) => thingFigure(c.uid));
      expect(next.length).toBeGreaterThan(0);
      for (const f of sceneWith(DRESS)(model, b.box)!.figures) expect([f.id, f.dark], `${w} by ${h}`).toEqual([f.id, next.includes(f.id)]);
    }
  });

  it("gives who comes next a place of its own to tap on a phone", () => {
    expect(drawn("catcher", 712, 300, "phone")).toContain("Next: SCP-3168");
  });

  // content/hard.ts: on Hard one more stands at the door of some rooms of Acts 2 and 3 from turn one.
  it("says when one who comes in on a turn of his own does, and on the turn before shows what he first hits for by a hollow fist", () => {
    for (const [w, h, form] of [[1728, 934, undefined], [712, 300, "phone"]] as const) {
      const first = drawn("a3_dogs", w, h, form, "hard"), next = drawn("a3_dogs", w, h, form, "hard", 1);
      expect(first).toContain("Next: ");
      expect(first).toMatch(/Not in the fight yet\. \w+ comes in as turn 3 starts, or once everything here is shut in\./);
      expect(first).not.toContain("data-coming-hit");
      expect(next).toMatch(/Not in the fight yet\. \w+ comes in as your next turn starts, or once everything here is shut in\. \w+ hits for/);
      expect(next).toMatch(/data-coming-hit="[^"]+"/);
    }
    expect(drawn("a3_dogs", 1728, 934)).not.toContain("Not in the fight yet");
  });

  it("says nothing of the kind in a room that holds all it will", () => {
    for (const page of [drawn("moths", 1728, 934), drawn("moths", 712, 300, "phone")]) {
      // "Next: " alone is a thing's own next moves, too (client/table.tsx `movesAhead`).
      expect(page).not.toContain("Next: SCP-3168");
      expect(page).not.toContain("Not in the fight yet");
      expect(page).not.toContain("still to come");
    }
  });
});

