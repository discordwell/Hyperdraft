// What the page does with a thing's blow: the sign over it goes with it, END TURN's price goes as it lands, and it passes
// in front of what hangs on the cage. Regressions (one blow of SCP-2006's filmed, 2026-12-24): the sign stayed over an
// empty floor, "-5 HEALTH" stood under END TURN into his next hand, and the price tag and the door cards lay on its sheet.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/blow-lands.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NEW_PROFILE, newRun, seed } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { InFront } from "../fight.tsx";
import client from "../index.tsx";
import { OfferFan } from "../offer.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { encounterOf, endPaid, overCage, signGoes } from "../table.tsx";

/** A fight on the first seed whose first turn, ended as it is dealt, costs him health; and the page over it. */
function costly(form: "desk" | "phone", w: number, h: number) {
  const { box } = boxFor({ w, h }, form, form === "phone") as { box: DesignBox };
  for (let n = 1; n < 30; n++) {
    const clock = new ManualClock();
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "normal" });
    store.loadFixture(newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE }) as BeastState as Shape["state"]);
    store.settleNow();
    const legal = (of: string) => store.obs()!.legal.find((l) => l.key.startsWith(of))?.key;
    for (let i = 0; i < 6 && encounterOf(store.obs() as Model["obs"]) === null; i++) {
      const key = legal("travel:") ?? store.obs()!.legal[0]!.key;
      expect(store.send({ kind: "act", key: key as never })).toBeNull();
      store.settleNow();
    }
    const markup = (): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
    if (/HEALTH</.test(markup()) && legal("endTurn:press") !== undefined) return { store, clock, markup };
  }
  throw new Error("no seed from 1 to 29 opens on a turn that costs health to end");
}

describe.each([["desk", 1728, 934], ["phone", 844, 390]] as const)("a turn ended into a blow: %s", (form, w, h) => {
  it("has its price under END TURN until the first blow lands, and not after; and the sign goes with the one who hits", () => {
    const { store, clock, markup } = costly(form, w, h);
    expect(store.send({ kind: "act", key: "endTurn:press" as never })).toBeNull();
    const model = (): Model => store.getSnapshot().model as unknown as Model;
    const seen = { before: 0, struck: 0 };
    for (let t = 0; t < 600 && model().shown !== null; t++) {
      const page = markup(), struck = (model().told?.struck?.length ?? 0) > 0;
      expect(/HEALTH</.test(page), `${t * 25} ms in`).toBe(!struck);
      const by = model().told?.strikes;
      if (by !== undefined) expect(page.slice(page.indexOf(`data-steps-with="${by}"`)), "its sign").toMatch(new RegExp(`^data-steps-with="${by}"[^>]*>[^]{0,40}<div role="group" data-intent-of="${by}"`));
      seen[struck ? "struck" : "before"]++;
      clock.advance(25);
    }
    expect(Math.min(seen.before, seen.struck)).toBeGreaterThan(5);
  });
});

it("is paid for by the blows of an end alone, not by a thing's answer to a card", () => {
  const of = (turn: number | null) => (turn === null ? { screen: { view: "runOver" } } : { screen: { view: "encounter", turn } }) as unknown as Model["obs"];
  const at = (shown: number | null, now: number | null, struck: readonly string[]) => endPaid({ shown: shown === null ? null : of(shown), obs: of(now), told: { ran: [], burst: false, struck } } as unknown as Model);
  expect([at(2, 3, ["e1"]), at(2, null, ["e1"]), at(2, 3, []), at(2, 2, ["e1"]), at(null, 3, ["e1"])]).toEqual([true, true, false, false, false]);
});

it("has whoever strikes in front of the price tag and the door cards, and the Grey Man's dark in front of whoever strikes", () => {
  const z = (markup: string): number => Number(/z-index:(\d+)/.exec(markup)![1]);
  const store = new Store({ randomSeed: () => 1, strict: true, game: client as never, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const fan = z(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(OfferFan, { offer: { on: "cage", cards: 3 }, preview: null, boxOf: () => ({ x: 0, y: 0, w: 300, h: 200 }) }))));
  const front = (lamps: "lays" | "sunk" | "out" | null) => z(renderToStaticMarkup(createElement(InFront, { stage: { x: 0, y: 0, w: 100, h: 50 }, lamps })));
  expect([front(null) > fan, front("lays") > fan]).toEqual([true, true]);
  // Where his dark stays for a turn, what he reads stays lit.
  for (const lamps of ["sunk", "out"] as const) expect(Math.max(front(lamps), overCage(lamps).dark)).toBeLessThan(2);
  for (const lamps of ["lays", "sunk", "out"] as const) expect(overCage(lamps).dark).toBeGreaterThanOrEqual(front(lamps));
});

it("leaves the Grey Man's sign where it was while his strongest blow lands in the dark, and takes it along in his others", () => {
  const at = (told: object) => signGoes({ obs: null, shown: null, view: null, told: { ran: [], burst: false, ...told } } as unknown as Model, "e1");
  expect([at({ wipes: true }), at({ lays: true }), at({})]).toEqual([{}, { "data-steps-with": "e1" }, { "data-steps-with": "e1" }]);
});
