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
import type { BeastState, Shape } from "../shape.tsx";

function drawn(room: string, w: number, h: number, form?: "phone"): string {
  const deck = Array.from({ length: 10 }, () => ({ card: kindId("surprise"), upgraded: false }));
  const state = encounterState(game, { caseId: fightId(room as never), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 1);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
  const b = form === undefined ? boxFor({ w, h }) : boxFor({ w, h }, form);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
}

// Regression (the first player, 2026-12-22): in the laundry two moths stood, the bar over the hand had two parts, and
// with both shut in a third moth came: nothing had said the room was not over.
describe("a room with more to come", () => {
  it("names who comes next where it stands, and gives it a dark part of the bar", () => {
    const page = drawn("laundry", 1728, 934);
    expect(page).toContain('data-tip="Next: Hall Moth"');
    expect(page).toMatch(/data-chapters-coming="1"/);
    expect(page).toMatch(/data-room-bar[^>]*data-tip-line="[^"]*1 still to come|data-tip-line="[^"]*1 still to come[^"]*"[^>]*data-room-bar/);
  });

  it("gives who comes next a place of its own to tap on a phone", () => {
    expect(drawn("laundry", 712, 300, "phone")).toContain("Next: Hall Moth");
  });

  it("says nothing of the kind in a room that holds all it will", () => {
    for (const page of [drawn("moths", 1728, 934), drawn("moths", 712, 300, "phone")]) {
      expect(page).not.toContain("Next: ");
      expect(page).not.toContain("still to come");
    }
  });
});
