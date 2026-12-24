// A move that hits twice, once by words that count something and once by a number of its own.

import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { flat } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { card, fight, foe } from "../../content/keys.ts";
import { at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { shownAhead } from "../ahead.tsx";
import { client } from "../index.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { endsOf, enemyPlate } from "../table.tsx";

const modelOf = (s: LtState): Model => {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store.getSnapshot().model as Model;
};

describe("the Notice Man's bill", () => {
  // Regression (a stranger's look, 2026-12-24): his second blow showed the number of the first, 9 and 9 where 9 and 4 landed.
  it("shows each of its two hits at the number it lands for", () => {
    const start = fightStart(game, { caseId: fight("a1_notice"), deck: Array.from({ length: 24 }, () => ({ card: card("cinder"), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty: "hard" });
    const step = (s: LtState) => {
      const r = client.engine.step(s, endsOf(modelOf(s).legal).endTurn!);
      if (!r.ok) throw new Error(r.reason);
      return r;
    };
    const billed = step({ inner: start, seam: [] }).state;
    const s: LtState = { ...billed, inner: edit(billed.inner, (es, t) => {
      const on = es.enc.piles.unseen.splice(0, 3);
      es.enc.piles.exhausted.push(...on);
      t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
      t.order = [...on];
    }, game) };
    const m = modelOf(s);
    const { screen } = m.obs!.inner;
    if (screen.view !== "encounter") throw new Error("no fight");
    const he = screen.enemies.find((e) => e.enemy === foe("notice_imp"))!;
    const signs = enemyPlate(he, null, false, [], shownAhead(m, { on: "lever", notch: "end", turn: screen.turn }, null)).intent!.chips.flatMap((c) => (c.n === null ? [] : [c.n]));
    const lands = (flat(step(s).log as never) as readonly GameEvent[]).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
    expect(lands.length).toBe(2);
    expect(lands[0]).not.toBe(lands[1]);
    // His hits come first; what else the move does stands after them.
    expect(signs.slice(0, 2)).toEqual(lands);
  });
});
