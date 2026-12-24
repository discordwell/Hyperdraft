// What whoever steps in next shuts out, on the page: before the landing that lets him in the cards he will hit say so, "not
// yet", and at LAND that it is so (shut-out.tsx). The rules' own half of it is test/arrives.test.ts.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/shut-out.test.tsx

import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentType } from "react";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { edit, fightOf } from "../../test/helpers/fight.ts";
import { plantHand } from "../../test/helpers/fixture.ts";
import { tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { Fight as DeskFight, lineChips } from "../fight.tsx";
import client from "../index.tsx";
import { PhoneFight } from "../phone/fight.tsx";
import type { Shape, SkateObs } from "../shape.tsx";
import { mechOf } from "../shape.tsx";

const HAND: readonly CardKey[] = ["three_sixty", "five_o"];
const plaza = (parts: readonly "cargo_shorts"[], spent = 0): GameState => {
  const s = tricksFor(plantHand(game, unhurt(fightOf(game, fight("a3-ledges"), [...STARTER, ...HAND], { difficulty: "hard", act: 3, hp: 60, parts })), HAND), [[600, "spin"], [600, "spin"], [600, "grind"]]);
  return edit(game, s, (es) => { const p = es.enc.piles; if (spent > 0) p.discard.push(...p.unseen.splice(0), ...p.window.splice(0)); });
};
const FORMS = [["desk", DeskFight, { w: 1728, h: 934 }], ["phone", PhoneFight, { w: 844, h: 390 }]] as const;
async function page(form: "desk" | "phone", size: { readonly w: number; readonly h: number }, Page: unknown, state: GameState) {
  for (const listens of ["addEventListener", "removeEventListener"]) vi.stubGlobal(listens, () => undefined);
  const got = boxFor(size, form);
  if (!got.ok) throw new Error("draws no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  const at = createElement(Page as ComponentType<ViewProps<Shape>>, { box: got.box, model: store.getSnapshot().model, send: (msg) => store.send(msg) });
  return mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: got.box }, at)));
}
afterEach(() => vi.unstubAllGlobals());

describe.each(FORMS)("a man who ropes spins off steps in next (%s)", (form, Page, size) => {
  it("her piles and the card that stays say it before, and at LAND that it is so", async () => {
    const on = await page(form, size, Page, plaza(["cargo_shorts"]));
    const marks = () => on.of("span").filter((x) => x["data-next-turn"] !== undefined).map((x) => x["data-next-turn"]);
    const tags = () => on.of("span").filter((x) => x["data-shuts"] !== undefined).map((x) => [Number(x["data-shuts"]) > 0, x["data-sure"] !== undefined]);
    expect([marks(), tags()]).toEqual([["may"], [[true, false]]]);
    expect(on.of("div").some((x) => x["data-roped"] !== undefined)).toBe(false);
    if (form === "phone") return;
    await on.point("data-land", on.of("button").find((x) => x["data-land"] !== undefined)!["data-land"]!);
    expect([marks(), tags()]).toEqual([["will"], [[true, true]]]);
    expect(on.of("div").filter((x) => x["data-roped"] !== undefined).length).toBe(1);
    expect(on.of("span").some((x) => x["data-comes"] !== undefined)).toBe(true);
  });

  it("the cards she lets go of say nothing, and what is shuffled in again does", async () => {
    const on = await page(form, size, Page, plaza([], 99));
    expect(on.of("span").filter((x) => x["data-next-turn"] !== undefined)).toEqual([]);
    expect(on.of("span").filter((x) => x["data-shuts"] !== undefined).length).toBe(1);
  });
});

it("the trick he would hang on the wall says so on the line, and nowhere once another is the best", () => {
  const S = unhurt(fightOf(game, fight("a3-hook"), STARTER, { difficulty: "hard", act: 3, hp: 60 }));
  const loses = (points: readonly number[]) => {
    const s = tricksFor(S, points.map((n) => [n, "spin"] as const)), o = client.engine.observe(s as Shape["state"]) as SkateObs;
    return lineChips(mechOf(o)!.line, o).map((c) => c.loses?.glyph ?? null);
  };
  expect(loses([90, 120, 90])).toEqual([null, "framed", null]);
  expect(loses([90, 120, 150])).toEqual([null, null, "framed"]);
});
