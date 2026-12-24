// What stands on LAND's strip in every fight, at every size of the page.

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
import { FIGHT_KEYS } from "../../content/keys.ts";
import { edit, lineIn } from "../../test/helpers/fight.ts";
import { lineFor, spotFight, unhurt } from "../../test/helpers/spots.ts";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import { PhoneFight } from "../phone/fight.tsx";
import type { End, Shape } from "../shape.tsx";
import { FIG } from "../shape.tsx";
import { turnOf } from "../turn.tsx";

function drawn(state: GameState, w: number, h: number): string {
  const phone = h < 500, b = boxFor({ w, h }, phone ? "phone" : "desk");
  if (!b.ok) throw new Error(`${w} by ${h} has no box`);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(phone ? PhoneFight : Fight, { model: store.getSnapshot().model, send: () => undefined, box: b.box } as never)));
}
const begins = (e: End): number | undefined => e.bill.parts.find((p) => p.why === "energy")?.n;

describe("the energy falls have taken of her next turn", () => {
  // Regression (2026-12-24, two who had beaten the Prizefighter): RIDE ON showed it and LAND, whose strip had no room for it, did not, so that riding alone seemed to cost it.
  it.each([[1728, 934], [1024, 768], [844, 390]] as const)("is on every LAND it is true of, as on RIDE ON, at %d by %d in every fight", (w, h) => {
    for (const key of FIGHT_KEYS) {
      const s = edit(game, lineFor(unhurt(spotFight(key)), 3), (es) => void (lineIn(game, es.state).next.energy = -2)), html = drawn(s, w, h), ends = turnOf(s)!.ends.filter((e) => e.kind !== "ride");
      expect(ends.length, key).toBeGreaterThan(0);
      for (const e of ends) {
        const strip = new RegExp(`<button[^>]*data-land="${e.kind === "thing" ? "thing" : FIG.foe(e.foe!)}".*?</button>`, "s").exec(html)?.[0] ?? "";
        expect(/data-part="energy" data-part-n="(\d+)"/.exec(strip)?.[1], `${key}, ${e.key}`).toBe(begins(e)?.toString());
      }
    }
  }, 60_000);
});
