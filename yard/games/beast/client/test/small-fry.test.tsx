// What the small fry's rules will do, as the fight's page draws it before he does it (fry-signs.tsx; 2026-12-24): chalk while
// a card is held, whole once it stands. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/small-fry.test.tsx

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
import { foeFight, playIn, press, viewOf } from "../../test/helpers/foe-fight.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { turnOf } from "../turn.tsx";

const SIZES = { desk: [1728, 934], phone: [844, 390] } as const;

/** The fight's page with a card of the hand held, over nothing yet, or none. */
function page(f: FoeFight, form: keyof typeof SIZES, held: number | null = null): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(f.s as Shape["state"]);
  store.settleNow();
  if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: f.hand[held]! as unknown as number } });
  const [w, h] = SIZES[form], b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** What carries an attribute: its value, and whether it is chalk. */
const signs = (markup: string, attr: string): readonly (readonly [value: string, chalk: boolean])[] =>
  [...markup.matchAll(/<[a-z][^>]*>/g)].flatMap(([tag]) => {
    const v = new RegExp(` ${attr}="([^"]*)"`).exec(tag)?.[1];
    return v === undefined ? [] : [[v, tag.includes("data-preview=")] as const];
  });

describe.each(["desk", "phone"] as const)("the small fry's signs on a %s", (form) => {
  it("the bars a house eats: what a card costs while one stands in the cage, and with the card held how many go", () => {
    const f = foeFight([{ key: "hut", in: true }, { key: "hut", in: true }, "clerk"], ["duck"], { bars: 9 });
    expect(signs(page(f, form), "data-eats-bars")).toEqual([["2", false]]);
    expect(signs(page(f, form, 0), "data-eaten")).toEqual([["2", true]]);
    expect(viewOf(playIn(f, 0)).bars).toBe(7);
  });

  it("the bars a flying one takes: half while it flies, and of the card held how many", () => {
    const f = foeFight(["scrap", "clerk"], ["put_up_bars", "duck"], { bars: 3 });
    expect(signs(page(f, form), "data-half-bars")).toEqual([["1", false]]);
    const taken = signs(page(f, form, 0), "data-stripped"), whole = foeFight(["clerk", "clerk"], ["put_up_bars"], { bars: 3 });
    expect(taken).toEqual([[String(viewOf(playIn(whole, 0)).bars - viewOf(playIn(f, 0)).bars), true]]);
  });

  it("one more gull with each card, and how many are left to come", () => {
    const f = foeFight([{ key: "gull", in: true }, "clerk"], ["duck", "duck"], { bars: 20 });
    expect(signs(page(f, form), "data-gulls-left")).toEqual([["3", false]]);
    expect(signs(page(f, form, 0), "data-brings")).toEqual([["1", true]]);
    expect(signs(page(playIn(f, 0), form), "data-gulls-left")).toEqual([["2", false]]);
  });

  it("whom one card pops, one after another, and none before it is held", () => {
    const f = foeFight([{ key: "balloons", fright: 5 }, { key: "balloons", fright: 4 }, "balloons"], ["hello"], { bars: 20 });
    expect(signs(page(f, form), "data-pops")).toEqual([]);
    const popped = playIn(f, 0).signs.flatMap((s) => (s.kind === "pops" ? [[String(s.foe), true] as const] : []));
    expect(popped.length).toBeGreaterThan(1);
    expect([...signs(page(f, form, 0), "data-pops")].sort()).toEqual([...popped].sort());
  });

  it("the pins that fall over with the card that runs the ball in", () => {
    const f = foeFight(["pin", "pin", { key: "king", fright: 13 }], ["put_up_bars"], { bars: 20 });
    const held = page(f, form, 0);
    expect(signs(held, "data-falls-over")).toEqual([[String(f.things[0]), true], [String(f.things[1]), true]]);
    // They are in no cell. Regression (looked at in the browser, 2026-12-24): the line of whoever runs in was drawn from each pin too, and a door on its plate.
    expect(Object.values(turnOf(f.game, f.s)!.previews).map((pv) => pv.shutsIn)).toEqual([[]]);
  });

  it("who runs in after his turn, by an explosion or a squad's shots, and who no longer does with a card aimed at the penguin", () => {
    const f = foeFight(["penguin", { key: "moth", fright: 4 }], ["surprise"], { bars: 20 });
    expect(signs(page(f, form), "data-runs-after")).toEqual([[String(f.things[1]), false]]);
    const g = foeFight([{ key: "hands", fright: 6 }, "scout"], ["duck"], { bars: 20 });
    expect(signs(page(g, form), "data-runs-after")).toEqual([[String(g.things[0]), false]]);
    expect(signs(page(playIn(f, 0, 0), form), "data-runs-after")).toEqual([]);
  });

  it("over the penguin he asked to wait, what it hits for next turn, as over whatever winds up", () => {
    const f = foeFight(["penguin", "moth"], ["surprise"], { bars: 20 });
    const fists = (m: string) => [...m.matchAll(/<[a-z][^>]*data-chip-glyph="winds"[^>]*>/g)].map(([tag]) => / data-chip-n="(\d+)"/.exec(tag)?.[1]);
    expect(fists(page(f, form))).toEqual([]);
    expect(fists(page(playIn(f, 0, 0), form))).toEqual(["8"]);
    expect(press(playIn(f, 0, 0)).lost).toBe(press(f).lost - 5);
  });

  it("whose head an aimed card goes over", () => {
    const f = foeFight(["suit", "clerk"], ["surprise"], { bars: 20 });
    expect(signs(page(f, form), "data-aim-over")).toEqual([]);
    expect(signs(page(f, form, 0), "data-aim-over").map(([uid]) => uid)).toEqual([String(f.things[0])]);
  });
});
