// The Deep Pool on the page (mechanics/line/deep-pool.ts; docs/yard/only-skating/bosses.md): the place's sign while a turn plays.
//
// Regression (2026-12-24, somebody new to it, four fights): all through a ride it said ×1 with the wall and the lamp at ×2.
//
// From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/deep-pool.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { depthAt } from "../../mechanics/line/deep-pool.ts";
import { endTurn } from "../../test/helpers/fight.ts";
import { spotFight, unhurt } from "../../test/helpers/spots.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { play, rest } from "../spot-play.ts";
import { PlaceSign } from "../spot-sign.tsx";
import { encounterOf, layoutFor } from "../table.tsx";

const start = (): GameState => unhurt(spotFight("a3-deep"));
const ride = (s: GameState): GameState => endTurn(game, s, "ride").state;

describe("the sign of the Deep Pool", () => {
  const box = ((b) => (b.ok ? b.box : null))(boxFor({ w: 1728, h: 934 }, "desk"))!;
  /** What the sign says with a fight at rest in this state, or with a turn of it playing. */
  const said = (s: GameState, plays: boolean): string => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }), o = engine.observe(s);
    const sign = createElement(PlaceSign, { line: mechOf(o)!.line, place: "The Deep Pool", lit: false, price: null, paid: null, box, l: layoutFor(box, encounterOf(o)!), fresh: false, plays, card: () => null });
    return /×\d+/.exec(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, sign)).replace(/<[^>]*>/g, " "))![0];
  };
  it("turns with the wall and the lamp while a turn plays, and at rest has her step", () => {
    const s = start();
    try {
      for (const down of [0, 1, 2, 5]) {
        play("deep", depthAt(down));
        expect([said(s, true), said(s, false)]).toEqual([`×${down + 1}`, "×1"]);
      }
    } finally {
      rest();
    }
    expect(said(ride(s), true)).toBe("×2");
  });
});
