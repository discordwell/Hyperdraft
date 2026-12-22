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
import type { EnemyView } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { act } from "../../test/helpers/cage-fixture.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, lineOf, playIn, press, viewOf } from "../../test/helpers/foe-fight.ts";
import { game as pack } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { keyOf } from "../../mechanics/cage/foes/index.ts";
import client from "../index.tsx";
import { turnOf } from "../turn.tsx";
import { landsOn } from "../signs.tsx";
import { holdsPrize, intentOf, signAfter } from "../table.tsx";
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
    // Surprise! is 5 and a noise of 1, which the dog makes 2: all of it on him, the noise alone on the rest.
    expect([0, 1, 2].map((i) => lineOf(g, i).fright)).toEqual([7, 2, 2]);
  });
});

// Regression (the fresh player, 2026-12-22): under the Grey Man every second card takes one from the hand, and nothing on
// him or on the hand said that the next card was the one that costs.
describe("a field's price of the next card", () => {
  const price = (markup: string): readonly string[] => [...markup.matchAll(/<[a-z][^>]*data-chip-glyph="discard"[^>]*>/g)].map(([tag]) => / data-chip-n="(\d+)"/.exec(tag)?.[1] ?? "none");
  const taken = (f: FoeFight, g: FoeFight): number => [f, g].map((x) => (x.s.screen.screen === "encounter" ? x.s.screen.enc.piles.hand.length : Number.NaN)).reduce((a, b) => a - b) - 1;

  it("stands on the Grey Man's sign from his first card of the turn to his second, with a card held too", () => {
    const f = foeFight(["grey"], ["duck", "duck", "duck", "duck"], { bars: 12 });
    expect([price(page(f)), price(page(f, 0))]).toEqual([[], []]);
    const g = playIn(f, 0);
    expect(taken(f, g)).toBe(0);
    expect([price(page(g)), price(page(g, 1))]).toEqual([["1"], ["1"]]);
    const h = playIn(g, 1);
    expect(taken(g, h)).toBe(1);
    expect(price(page(h))).toEqual([]);
  });

  it("stands on SCP-3125's sign with every card, and not over a last card, which costs none", () => {
    const f = foeFight(["scp_3125"], ["duck", "duck"], { bars: 12 });
    expect([price(page(f)), price(page(f, 0))]).toEqual([["1"], ["1"]]);
    const last = foeFight(["scp_3125"], ["duck"], { bars: 12 });
    expect([price(page(last)), price(page(last, 0))]).toEqual([[], []]);
  });
});

// Regression (the fresh player, 2026-12-22, on the build of 018a6b393): with a card held over SCP-173 its hit for 14
// stood as it was, and the play then made it "Skips its move"; SCP-096's hits went up with the look and nothing said so.
describe("the sign over a thing while a card is held", () => {
  // A look, a noise at all of them, Block and Quiet, bars, a prize, a mark that softens hits.
  const HAND: readonly KindKey[] = ["surprise", "hello", "duck", "put_up_bars", "free_samples", "selfie"];
  const enemies = (f: FoeFight, s = f.s): readonly EnemyView[] => {
    const { screen } = observe(f.game, s);
    return screen.view === "encounter" ? screen.enemies : [];
  };
  const chips = (e: EnemyView, prized: boolean) => intentOf(e, false, pack, [], prized)?.chips.map(({ glyph, n, times }) => ({ glyph, n, times })) ?? null;

  /** Each play whose signs, as the page draws them with the card held, are not the signs after it. A hidden move stays hidden while held. */
  function lies(f: FoeFight): string[] {
    const { previews } = turnOf(f.game, f.s)!;
    const [cage, now] = [viewOf(f), enemies(f)];
    return Object.entries(previews).flatMap(([key, pv]) => {
      const s = act(f.s, key, f.game).state;
      const [cageThen, then] = [viewOf({ ...f, s }), enemies(f, s)];
      return now.flatMap((e) => {
        const [a, x, y] = [then.find((t) => t.uid === e.uid), ...[cage, cageThen].map((c) => c.things.find((t) => t.uid === (e.uid as number)))] as const;
        if (a === undefined || x === undefined || y === undefined || y.inCage !== x.inCage || e.intentHidden === true) return [];
        const sign = signAfter(e, pv.things[String(e.uid)]?.move, holdsPrize(x));
        const [held, after] = [chips(sign.enemy, sign.prized), chips(a, holdsPrize(y))].map((c) => JSON.stringify(c));
        return held === after ? [] : [`${key} on ${e.name}: ${held}, then ${after}`];
      });
    });
  }

  it.each([...new Set(Object.keys(pack.content.enemies).map(keyOf))])("says what it says after the play: %s", (key) => {
    const f = foeFight([{ key, fright: 3 }, "clerk", { key: "chair", in: true }], HAND, { bars: 60, pile: [...HAND, ...HAND] });
    expect(lies(f)).toEqual([]);
    expect(lies(press(f).after)).toEqual([]);
  }, 60_000);
});
