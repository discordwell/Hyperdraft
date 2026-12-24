// The start of the three cards that keep something back (test/again.test.ts), as the fight's page shows and says it: a foe
// that joined the train (You're Hired), on his carriage and on its small card, and a hand that is not drawn. Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts client/test/hired.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { startState } from "../../content/starts.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { art, aspectOf } from "../art.tsx";
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import { hiredBox } from "../hired-face.tsx";
import { hiredOn } from "../hired.ts";
import { client } from "../index.tsx";
import CAPS from "../rail/caps.json" with { type: "json" };
import type { LtState, Model, Shape } from "../shape.tsx";
import { ART, ZONE } from "../shape.tsx";
import type { El } from "./elements.ts";
import { elements } from "./elements.ts";
import { boxAt } from "./page-at.tsx";

/** The start of the three cards, one foe of them nearly down, and hired. */
function hired(): { readonly s: LtState; readonly flatcar: number; readonly uid: number; readonly foe: string } {
  const inner = edit(startState(game, "hired", 7), (es) => void (es.enc.enemies[0]!.hp = 1), game);
  const s: LtState = { inner, seam: [] };
  for (const { key } of engine.legal(engine.observe(s))) {
    const uid = Number(/^play:(\d+):e/.exec(String(key))?.[1]);
    if (s.inner.run.deck[uid as never]?.card !== ("youre_hired" as never)) continue;
    const r = engine.step(s, key as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    const train = engine.observe(r.state).fight?.train;
    const joined = Object.entries(train?.hired ?? {})[0];
    if (train !== undefined && joined !== undefined) return { s: r.state, uid: Number(joined[0]), foe: joined[1].key, flatcar: train.flatcars.find((f) => f.card?.uid === Number(joined[0]))!.flatcar };
  }
  throw new Error("nobody could be hired");
}

/** The fight's page at a desk. */
function page(s: LtState): readonly El[] {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box: boxAt({ w: 1728, h: 934 }, "desk"), model: store.getSnapshot().model as Model, send: sendOf(store) }))));
}

describe("a hand that is not drawn", () => {
  // Regression (a stranger's look, 2026-12-24): with a Déjà Moo coupled every later hand was gone too, and the sign said next turn.
  it("has the sign for every turn where each later turn goes without it, and the hourglass where the next one alone does", () => {
    const inner = startState(game, "hired", 7);
    const uid = Object.values(inner.run.deck).find((c) => String(c.card) === "look_no_hooves" && (inner.screen.screen === "encounter" && inner.screen.enc.piles.hand.some((h) => h.uid === c.uid)))!.uid;
    const sign = (s: LtState) => page(s).filter((e) => e.attrs["data-starts"] === "no-hand").map((e) => [e.attrs["data-ever"] !== undefined, e.attrs["aria-label"]]);
    const played = (s: GameState): LtState => {
      const r = engine.step({ inner: s, seam: [] }, `play:${uid}` as ActionKey);
      if (!r.ok) throw new Error(r.reason);
      return r.state;
    };
    expect(sign({ inner, seam: [] })).toEqual([]);
    expect(sign(played(inner))).toEqual([[true, "You draw no hand next turn. After it carriage 1 does the same each turn, unless you Highball. Cards your train draws still come."]]);
    const alone = edit(inner, (_es, t) => void delete t.cars["1"], game);
    expect(sign(played(alone))).toEqual([[false, "You draw no hand next turn. Cards your train draws still come."]]);
  });
});

describe("a hired foe", () => {
  // Regressions (a stranger's look, 2026-12-24): pointed at, the man himself said nothing; and his small card had the
  // picture of You're Hired, as that card's own carriage has.
  it("says when he is pointed at what his carriage says, and has his own face on its small card", () => {
    const { s, uid, flatcar, foe } = hired();
    const els = page(s);
    const said = els.filter((e) => e.attrs["data-carriage-said"] === String(flatcar));
    expect(said).toHaveLength(2);
    expect(said[0]!.attrs["data-tip-line"]).toBe(said[1]!.attrs["data-tip-line"]);
    expect(said[0]!.attrs["data-tip-line"]).not.toBe("");
    const chip = els.find((e) => e.attrs["data-card-zone"] === ZONE.car(flatcar) && e.attrs["data-card-uid"] === String(uid))!;
    const within = (e: (typeof els)[number]): boolean => e === chip || (e.parent !== null && within(e.parent));
    expect(els.filter((e) => within(e)).flatMap((e) => (e.attrs["data-hired-face"] === undefined ? [] : [e.attrs["data-hired-face"]]))).toEqual([foe]);
  });

  // Regression (2026-12-24): those that had faced Daisy from the left of her were turned about, and the cap was not.
  it("stands as it was painted, whichever way that is, for its cap is set on it so", () => {
    const car = { box: { x: 100, y: 300, w: 200, h: 80 }, feet: { x: 200, y: 380 }, chip: { x: 150, y: 280, w: 100, h: 40 } };
    const l = { cars: [car], engine: { x: 0, y: 100, width: 300, height: 260 }, bar: { x: 0, y: 0, w: 1700, h: 40 }, rail: 380 } as unknown as Parameters<typeof hiredOn>[1];
    for (const foe of Object.keys(CAPS)) {
      const [man, cap] = hiredOn([{ flatcar: 1, foe }], l, aspectOf, "desk");
      expect([foe, art.drawnFacing?.(ART.foe(foe), "idle") ?? man!.faces, cap!.faces]).toEqual([foe, man!.faces, man!.faces]);
      const [at, feet] = [hiredBox(1, foe, l as never, "desk")!, man!.feet.x];
      expect(at.x <= feet && feet <= at.x + at.w, `${foe}: its feet are in its box`).toBe(true);
    }
  });
});
