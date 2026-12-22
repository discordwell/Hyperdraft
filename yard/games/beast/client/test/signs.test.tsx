// The things' own rules as the fight's page draws them (signs.tsx; 2026-12-22): each sign stands where it happens, drawn
// from the fight itself, and what a card held would make is what the play then makes. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/signs.test.tsx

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
import { foeFight, lineOf, playIn, press } from "../../test/helpers/foe-fight.ts";
import client from "../index.tsx";
import { turnOf } from "../turn.tsx";
import { landsOn } from "../signs.tsx";
import type { Shape } from "../shape.tsx";

/** The fight's page, with a card of the hand held (its place in it as it was given) or none. */
function page(f: FoeFight, held: number | null = null, w = 1728, h = 934): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(f.s as Shape["state"]);
  store.settleNow();
  if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: f.hand[held]! as unknown as number } });
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** The tags that carry an attribute, each as its value and whether it is drawn as what the card held would make. */
const tagged = (markup: string, attr: string): readonly { readonly v: string; readonly then: boolean; readonly tag: string }[] =>
  [...markup.matchAll(/<[a-z][^>]*>/g)].flatMap(([tag]) => {
    const v = new RegExp(` ${attr}="([^"]*)"`).exec(tag)?.[1];
    return v === undefined ? [] : [{ v, then: tag.includes("data-preview="), tag }];
  });
const drawn = (markup: string, attr: string) => tagged(markup, attr).map(({ v, then }) => ({ v, then }));

describe("a thing kept out of the cage by another", () => {
  // Hello, Everybody! frightens all of them 2, and its noise 2 more.
  const f = foeFight([{ key: "head", fright: 5 }, { key: "clerk", fright: 13 }, { key: "clerk", fright: 9 }], ["hello"], { bars: 14 });

  it("has its hand up from its nerve on, and one the card held brings there has it up fainter", () => {
    expect(drawn(page(f), "data-hand-up")).toEqual([{ v: String(f.things[1]), then: false }]);
    expect(drawn(page(f, 0), "data-hand-up")).toEqual([{ v: String(f.things[1]), then: false }, { v: String(f.things[2]), then: true }]);
    const g = playIn(f, 0);
    expect(drawn(page(g), "data-hand-up").map((x) => x.v)).toEqual([1, 2].map((i) => String(f.things[i])));
    expect([1, 2].map((i) => lineOf(g, i).keptBy)).toEqual(["Head of the Table", "Head of the Table"]);
  });

  it("goes into the cage behind the one it waited for, drawn before the play", () => {
    const near = foeFight([{ key: "head", fright: 22 }, { key: "clerk", fright: 13 }], ["hello"], { bars: 14 });
    expect(page(near)).not.toContain("data-goes");
    expect(page(near, 0)).toContain("data-goes");
    expect([0, 1].map((i) => lineOf(playIn(near, 0), i).inCage)).toEqual([true, true]);
  });

  // Regression (2026-12-22): its plate said "-1 more Fright to break".
  it("names no Fright left to an exact break once its nerve is gone", () => {
    expect(page(f)).not.toMatch(/-\d+ more Fright to break/);
  });
});

describe("the Thing in the White Room's day", () => {
  it("stands over it: tomorrow from the card held on, then his next card", () => {
    const f = foeFight([{ key: "white", fright: 11 }], ["surprise"], { bars: 20 });
    expect(drawn(page(f), "data-due")).toEqual([]);
    expect(drawn(page(f, 0), "data-due")).toEqual([{ v: "tomorrow", then: true }]);
    const g = playIn(f, 0, 0);
    expect(drawn(page(g), "data-due")).toEqual([{ v: "tomorrow", then: false }]);
    // It waits by its own rule, so it holds no hand up for another.
    expect(drawn(page(g), "data-hand-up")).toEqual([]);
    expect(drawn(page(press(g).after), "data-due")).toEqual([{ v: "next", then: false }]);
  });
});

describe("the Quiet Thing's hush", () => {
  const eats = (markup: string) => tagged(markup, "data-hushed").map(({ v, tag }) => ({ side: v, n: / data-eats="(\d+)"/.exec(tag)?.[1] ?? null }));

  it("stands on its side of the bars, and says what it would eat of the card held, whoever that is aimed at", () => {
    const out = foeFight(["quiet", "specimen", { key: "specimen", in: true }], ["hello", "surprise", "duck"], { bars: 12 });
    expect(eats(page(out))).toEqual([{ side: "loose", n: null }]);
    expect(eats(page(out, 0))).toEqual([{ side: "loose", n: "2" }]);
    // Surprise! can go to two things, and none is pointed at.
    expect(eats(page(out, 1))).toEqual([{ side: "loose", n: "1" }]);
    expect(eats(page(out, 2))).toEqual([{ side: "loose", n: null }]);
    expect(playIn(out, 0).signs).toMatchObject([{ kind: "eatsOutside", n: 2 }]);
    const inside = foeFight([{ key: "quiet", in: true }, "specimen"], ["hello"], { bars: 12 });
    expect(eats(page(inside, 0))).toEqual([{ side: "cage", n: "2" }]);
    expect(playIn(inside, 0).signs).toMatchObject([{ kind: "eatsInside", n: 2 }]);
  });
});

describe("the Gatehouse Guard's step", () => {
  it("bends the aim to him, and the card lands there; an aim at a guard goes straight", () => {
    const f = foeFight(["gate_guard", "kennel_dog", "gate_guard"], ["surprise"], { bars: 12 });
    const plays = turnOf(f.game, f.s)!.previews;
    const at = (i: number) => landsOn(plays[`play:${f.hand[0]}:e${f.things[i]}`] ?? null);
    expect([0, 1, 2].map(at)).toEqual([null, { from: f.things[1], to: f.things[0] }, null]);
    const g = playIn(f, 0, 1);
    // Surprise! is 5 and a noise of 1: all of it on him, the noise alone on the rest.
    expect([0, 1, 2].map((i) => lineOf(g, i).fright)).toEqual([6, 1, 1]);
  });
});
