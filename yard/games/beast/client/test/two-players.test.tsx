// What two players by mouse were told that was not so (2026-12-25), each as the page says it now. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/two-players.test.tsx

import { expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { edit } from "../../test/helpers/cage-fixture.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, playIn, press, viewOf } from "../../test/helpers/foe-fight.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { cameOf } from "../offer.tsx";
import type { BeastObs, BeastState, Model, Shape } from "../shape.tsx";
import { lostBy, thingFigure } from "../shape.tsx";
import { intentOf, nthsOf } from "../table.tsx";

const seen = (f: FoeFight): BeastObs => engine.observe(f.s as unknown as BeastState) as BeastObs;
/** The signs over the first thing, as the page draws them. */
function over(f: FoeFight) {
  const { screen } = observe(f.game, f.s);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  const x = viewOf(f).things.find((t) => t.uid === f.things[0])!;
  return intentOf(screen.enemies.find((e) => (e.uid as number) === x.uid)!, false, game, [], lostBy(x))?.chips ?? [];
}

it("a prize on a thing that winds up takes its turn and leaves the blow it said, which then lands", () => {
  const held = playIn(foeFight([{ key: "hut", move: "Scratch at the Floor" }], ["prize"]), 0, 0), said = over(held).find((c) => c.glyph === "winds")?.n;
  expect(said).toBeGreaterThan(0);
  expect(over(press(held).after).filter((c) => c.glyph === "hit").map((c) => (c.n ?? 0) * c.times)).toEqual([said]);
});

it("the sum on the won page is what the purse gained, with what the lizards gave back in it", () => {
  const f = foeFight([{ key: "lizard", in: true }], [], { bars: 20 });
  const fed: FoeFight = { ...f, s: edit(f.s, (_es, c) => void Object.assign(c.foes![f.things[0]!]!, { ate: { money: 4, push: 4 } }), f.game) };
  const { after } = press(fed), { paid } = seen(after);
  const sum = paid!.pay + (paid!.tier?.n ?? 0) + (paid!.extra ?? []).reduce((n, x) => n + x.n, 0);
  expect(paid!.extra?.map((x) => x.n)).toContain(8);
  expect(sum).toBe(after.s.run.gold - fed.s.run.gold);
});

it("each of several houses is the same house in the fight and in its cell on the won page", () => {
  const f = foeFight([{ key: "hut", in: true }, { key: "hut", in: true }, { key: "hut", in: true }], [], { bars: 60 });
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.loadFixture(f.s as Shape["state"]);
  store.settleNow();
  const nths = nthsOf(store.getSnapshot().model as Model);
  expect(cameOf(seen(press(f).after))).toEqual([f.things.map((uid) => nths.get(thingFigure(uid)))]);
});
