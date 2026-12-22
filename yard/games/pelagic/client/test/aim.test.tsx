// A card played on what it is for, by both gestures (LN2061c; the contract's 3.2 and 3.3): every card of the pack that
// names something, or that may come young, is played by a drag onto it and by a press on the card and then one on it,
// through client/play.ts, as the page does it; and while it is up, all it can name is ringed and nothing else is. Each
// card is put in the hand of a turn with fish, kin, sources and a spent pile, with mana to pay it. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/aim.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { engine } from "../engine.tsx";
import { Fight, pressCard } from "../fight.tsx";
import client from "../index.tsx";
import type { Dropped } from "../play.ts";
import { dropOn, dropsFor, keyOver, namesOf, playKey, taken } from "../play.ts";
import type { HandHeld, PgState, Shape } from "../shape.tsx";
import { DROP } from "../shape.tsx";
import { ASKING, busyTurn, fallView, holding, playsToTry } from "./held.ts";

const start = busyTurn(engine);

/** The page with the card picked up by a press. */
function drawnHeld(s: PgState, uid: number): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  store.send({ kind: "local", msg: pressCard(null, uid) });
  const m = store.getSnapshot().model;
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => null, box: b.box })));
}

describe("a card that names something", () => {
  it("is in the pack, and the turn it is tried on has fish, a source and a spent pile", () => {
    const f = fallView(engine, start);
    expect(ASKING.length).toBeGreaterThan(10);
    expect([f.followers.length, f.sources.length, f.kin.length].every((n) => n > 0)).toBe(true);
  });

  for (const id of ASKING)
    for (const tier of [0, 1])
      it(`${id}${tier > 0 ? ", practised," : ""} is played on it by a drag and by presses, with the numbers of that play`, () => {
        const { s, uid } = holding(start, id, tier);
        const t = engine.observe(s).turn!;
        const view = fallView(engine, s).hand.find((x) => x.card === uid)!;
        const keys = playsToTry(engine, s, view, playKey);
        expect(keys.length, "it has a play").toBeGreaterThan(0);
        for (const key of keys)
          for (const by of ["drag", "press"] as const) {
            let was: HandHeld | null = by === "press" ? taken(uid) : null;
            let d: Dropped = { do: "back" };
            const drops = dropsFor(view, key, by);
            for (const [i, drop] of drops.entries()) {
              if (i === drops.length - 1) expect(keyOver(t, view, was, drop), `${key} is what the page says over ${drop}`).toBe(key);
              d = dropOn(t, view, was, drop);
              if (d.do === "hold") was = d.held;
            }
            expect(d, `${key} by ${by}: ${drops.join(", ")}`).toEqual({ do: "act", key });
          }
      });

  it("rings all it can name while it is up, and nothing else in the water or among the sources", () => {
    for (const id of ASKING) {
      const { s, uid } = holding(start, id);
      const view = fallView(engine, s).hand.find((x) => x.card === uid)!;
      const html = drawnHeld(s, uid);
      const names = new Set(namesOf(view));
      const f = fallView(engine, s);
      for (const drop of [...f.followers.map((x) => DROP.follower(x.id)), ...f.kin.map((k) => DROP.foe(k.uid)), ...f.sources.map((x) => DROP.source(x.card))])
        expect(new RegExp(`data-drop="${drop}" data-(?:aimed|named)=""`).test(html), `${id}: ${drop} is ringed`).toBe(names.has(drop));
      for (const uid2 of view.aims.cards.filter((c) => !f.hand.some((x) => x.card === c))) expect(html, `${id}: the spent card ${uid2} stands in the open row`).toContain(`data-drop="${DROP.card(uid2)}"`);
    }
  });
});

describe("a source", () => {
  it("is laid by letting it go on the water, over the mana or on a source that lies there", () => {
    // Regression (2026-12-22): over the mana, where a player carries it first, it went back to the hand without a word.
    const h = fallView(engine, start).hand.find((x) => x.kind === "source")!;
    const { s, uid } = { s: start, uid: h.card };
    const t = engine.observe(s).turn!;
    const lays = { do: "act", key: `play:${uid}` };
    for (const drop of [DROP.stage, DROP.pool, DROP.source(fallView(engine, s).sources[0]!.card)]) expect(dropOn(t, h, null, drop), drop).toEqual(lays);
    const other = fallView(engine, s).hand.find((x) => x.kind === "follower")!;
    expect(dropOn(t, other, null, DROP.pool)).toEqual({ do: "back" });
  });
});
