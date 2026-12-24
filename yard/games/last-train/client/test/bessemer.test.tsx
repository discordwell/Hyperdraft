// Old Bessemer on the page: at each notch of the lever its signs show what it then does, the hits by the Cinders that notch
// drops into the pan or the burst they bring; the count on its badge is the Cinders it bursts at; and its burst is seen, the
// Cinders on their way to it and then the health it costs it.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { flat } from "../../../../packages/sim/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { card, fight } from "../../content/keys.ts";
import type { AshState } from "../../mechanics/types.ts";
import { ASH, at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { shownAhead } from "../ahead.tsx";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import { endsOf, enemyPlate } from "../table.tsx";
import type { Lever, LtState, Model, Shape } from "../shape.tsx";
import { elements } from "./elements.ts";
import { boxAt } from "./page-at.tsx";

const DESK = boxAt({ w: 1728, h: 934 }, "desk");
const KEY = { end: "endTurn", highball: "highball", wide: "wide" } as const;

/** Its fight on Hard with `cars` Braces coupled and `pan` Cinders in the pan, a turn in, so that it has their Strength. */
function furnace(pan: number, cars: number): LtState {
  const s = fightStart(game, { caseId: fight("a2_furnace"), deck: Array.from({ length: 24 }, () => ({ card: card("brace"), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty: "hard" });
  const inner = edit(s, (es, t) => {
    const on = es.enc.piles.window.splice(0, cars).map((c) => c);
    es.enc.piles.exhausted.push(...on);
    t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    t.order = [...on];
    (es.enc.mech![ASH] as unknown as AshState).pan = pan;
  }, game);
  return { inner, seam: [] };
}
function storeOf(s: LtState): Store<Shape> {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store;
}
const modelOf = (s: LtState): Model => storeOf(s).getSnapshot().model as Model;
/** The signs over it with the pointer on a notch, each with its number and how often. */
function signsAt(s: LtState, notch: Lever): readonly (readonly [glyph: string, n: number | null, times: number])[] {
  const m = modelOf(s);
  const { screen } = m.obs!.inner;
  if (screen.view !== "encounter") throw new Error("no fight");
  const said = shownAhead(m, { on: "lever", notch, turn: screen.turn }, null);
  return enemyPlate(screen.enemies[0]!, null, false, [], said).intent!.chips.map((c) => [c.glyph, c.n, c.times] as const);
}
/** What its badge says as the page is drawn. */
function badge(s: LtState): string {
  const store = storeOf(s);
  const els = elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box: DESK, model: store.getSnapshot().model as Model, send: sendOf(store) }))));
  return els.find((e) => e.attrs["data-foe-badge"] !== undefined)?.attrs["aria-label"] ?? "";
}
const step = (s: LtState, key: string) => {
  const r = client.engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r;
};

describe("Old Bessemer's signs", () => {
  it("show the hit it lands or the burst it makes, at each notch of the lever", () => {
    const seen = new Set<string>();
    for (const [pan, cars] of [[0, 3], [6, 4], [9, 1], [10, 0]] as const) {
      const s = furnace(pan, cars);
      for (const notch of ["end", "highball", "wide"] as const) {
        const key = endsOf(modelOf(s).legal)[KEY[notch]];
        if (key === null) continue;
        const signs = signsAt(s, notch);
        const events = flat(step(s, key).log as never) as readonly GameEvent[];
        const lands = events.flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
        const costs = events.flatMap((e) => (e.e === "mech" && e.ev === "bursts" ? [e.n] : []));
        const [hit, bursts] = [signs.find(([g]) => g === "attack"), signs.find(([g]) => g === "bursts")];
        const where = `${pan} in the pan, ${cars} carriages, ${notch}`;
        expect(hit === undefined ? [] : Array.from({ length: hit[2] }, () => hit[1]), where).toEqual(lands);
        expect(bursts === undefined ? [] : [bursts[1]], where).toEqual(costs);
        for (const [g] of [hit, bursts].filter((x) => x !== undefined)) seen.add(g);
      }
    }
    expect([...seen].sort()).toEqual(["attack", "bursts"]);
  });

  it("count the Cinders it bursts at now: 10, and 15 once it has", () => {
    const s = furnace(10, 0);
    expect(badge(s)).toContain("10");
    expect(badge(step(s, endsOf(modelOf(s).legal).endTurn!).state)).toContain("15");
  });
});
