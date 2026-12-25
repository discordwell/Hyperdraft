// SCP-173 on the page (its-eye.ts), the owner's ruling of 2026-12-25 (BRIEF 5.162): the third card in a row that isn't aimed at
// it brings one very hard blow. The promise: nobody loses it without having seen it before the card was let go, on a desk and
// on a phone, and what stands there is what it costs. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/its-eye.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, lineOf, playIn } from "../../test/helpers/foe-fight.ts";
import { read } from "../../test/helpers/cage-fixture.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import { turnOf } from "../turn.tsx";

const HAND = ["put_up_bars", "put_up_bars", "duck", "surprise", "hello", "put_up_bars"] as const, DUCK = 2, SURPRISE = 3;
/** The page with a card of the hand held, or none. */
function page(f: FoeFight, [w, h]: readonly [number, number], held: number | null = null): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }), box = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!box.ok) throw new Error("no box");
  store.setSettings({ speed: "instant" });
  store.loadFixture(f.s as Shape["state"]);
  store.settleNow();
  if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: f.hand[held]! as unknown as number } });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: box.box })));
}
/** The signs over its head, each its glyph and its number. */
const signs = (markup: string, f: FoeFight): readonly string[] =>
  (markup.split(`data-intent-of="${thingFigure(f.things[0]!)}"`)[1] ?? "").split("data-intent-of=")[0]!.split(" data-chip-glyph=").slice(1).map((chip) => `${/^"([a-z]+)"/i.exec(chip)![1]} ${/data-chip-n="(\d+)"/.exec(chip)?.[1]}`);
/** What each card says it brings down on him, left to right; none of one that brings nothing. */
const brings = (markup: string): readonly number[] => [...markup.matchAll(/ data-brings="(\d+)"/g)].map((m) => Number(m[1]));

describe.each([["a desk", 1728, 934], ["a phone", 844, 390]] as const)("SCP-173 on %s", (_, w, h) => {
  const size = [w, h] as const, f = foeFight(["scp_173", "tapper"], [...HAND]), hit = lineOf(f, 0).foe!.snaps!;
  const once = playIn(f, 0), brink = playIn(once, 1), ducked = read(playIn(f, DUCK).s, f.game).enc.player.block;

  it("shows how many cards it still lets pass, and its fist once the next one moves it", () => {
    expect([f, once, brink].map((g) => [signs(page(g, size), g), brings(page(g, size))])).toEqual([
      [["lets 2"], []],
      [["lets 1"], []],
      [[`hit ${hit}`], [hit - ducked, hit, hit]],
    ]);
  });

  it("says before each card is let go what that card then costs, and costs nothing over SCP-173 itself", () => {
    const { previews } = turnOf(brink.game, brink.s)!, health = brink.s.run.hp;
    const plays = Object.keys(previews).filter((k) => k.startsWith("play:"));
    expect(plays.length).toBeGreaterThan(4);
    for (const [i] of HAND.entries()) for (const on of [null, 0, 1]) {
      const key = `play:${f.hand[i]}${on === null ? "" : `:e${f.things[on]}`}`, pv = previews[key];
      if (pv === undefined) continue;
      const then = playIn(brink, i, on);
      expect([pv.hp, health - (pv.strikes?.left ?? 0)], key).toEqual([then.s.run.hp, then.s.run.hp]);
      expect([pv.strikes === undefined, pv.things[String(f.things[0])]!.lets], key).toEqual([on === 0, lineOf(then, 0).foe!.lets]);
    }
    // Its fist goes where a card is held that can be aimed at it, and stays where one is held that can't.
    expect([SURPRISE, DUCK].map((i) => signs(page(brink, size, i), f))).toEqual([["lets 2"], [`hit ${hit}`]]);
  });

  it("says so where it would end the run", () => {
    const last = playIn(playIn(foeFight(["scp_173", "tapper"], [...HAND], { hp: 9 }), 0), 1);
    expect(brings(page(last, size)).length).toBe(3);
  });
});
