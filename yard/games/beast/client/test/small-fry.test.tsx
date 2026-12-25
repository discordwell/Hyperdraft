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
import { saysOf } from "../../mechanics/cage/foes/index.ts";
import { edit } from "../../test/helpers/cage-fixture.ts";
import { foeFight, playIn, press, viewOf } from "../../test/helpers/foe-fight.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { nthOfKind } from "../offer.tsx";
import { backIn, payTip } from "../pay.tsx";
import { thingFigure } from "../shape.tsx";
import { turnOf } from "../turn.tsx";
import { asWho } from "../who.ts";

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

  // Regression (played, 2026-12-24): with one of these in the cage Hammer Down knocks every bar down, and the sign still said half.
  it("that none goes up at all, where Hammer Down is there and somebody is in the cage", () => {
    const f = foeFight(["gate_guard", { key: "scrap", in: true }, "scrap"], ["put_up_bars", "duck"], { bars: 3 });
    expect([signs(page(f, form), "data-no-bars"), signs(page(f, form), "data-half-bars")]).toEqual([[[String(f.things[0]), false]], []]);
    expect(viewOf(playIn(f, 0)).bars).toBe(3);
    expect(signs(page(foeFight(["gate_guard", "scrap"], ["duck"]), form), "data-half-bars")).toEqual([["1", false]]);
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

  /** The chips of the sign over each thing of the row: what each is, and its number. */
  const over = (m: string, f: FoeFight): readonly (readonly string[])[] => {
    const rows = [...m.matchAll(/data-intent-of="([^"]*)"/g)].map((x) => ({ who: x[1]!, at: x.index }));
    return f.things.map((uid) => {
      const i = rows.findIndex((x) => x.who === thingFigure(uid));
      return i < 0 ? [] : [...m.slice(rows[i]!.at, rows[i + 1]?.at).matchAll(/data-chip-glyph="([^"]*)"[^>]*?data-chip-n="(\d+)"/g)].map(([, glyph, n]) => `${glyph} ${n}`);
    });
  };

  // Regression (played, 2026-12-24): both squads said they would shoot the man in front, whom the first one's shots break; and with him in a cage
  // that was going to burst the squad showed a fist with 0, and then shot him for 5.
  it("over a tiny squad, whom it will shoot once its turn comes, and never a fist with 0", () => {
    const f = foeFight([{ key: "hands", fright: 6 }, "scout", "scout"]);
    expect(press(f).signs.map((x) => [x.kind, x.foe])).toEqual([["shoots", f.things[1]]]);
    const [, first, second] = over(page(f, form), f);
    expect(first).toEqual(["scare 5"]);
    expect(second!.some((c) => c.startsWith("scare") || c === "hit 0")).toBe(false);
    const g = foeFight([{ key: "hands", in: true }, "scout"]);
    expect(press(g)).toMatchObject({ does: "burst", signs: [{ kind: "shoots", foe: g.things[1] }] });
    expect(over(page(g, form), g)[1]).toEqual(["scare 5"]);
  });

  // Regression (played, 2026-12-24): the gull a card had just brought stood in a cage that burst with a full fist, and never hit.
  it("over a gull that has just come, a dashed fist: it hits next turn", () => {
    const f = playIn(foeFight([{ key: "gull", in: true }, "clerk"], ["duck", "duck"], { bars: 0 }), 0);
    const came = viewOf(f).things.at(-1)!.uid, m = page(f, form), all = { ...f, things: [came] };
    expect(over(m, all)[0]!.map((c) => c.split(" ")[0])).toEqual(["winds"]);
  });

  // Regression (played, 2026-12-24): what a lizard takes and what it gives back were one yellow chip, what it had eaten stood nowhere, and the cage's sum left it out.
  it("on a lizard, what it takes next and what it gives back, two chips, and that in the cage's sum", () => {
    const ate = (inCage: boolean): FoeFight => {
      const f = foeFight(["lizard", "clerk"], [], { bars: 12, hp: 200 }), g = { ...f, s: press(f).after.s };
      return inCage ? { ...g, s: edit(g.s, (_es, c) => void ((c.inCage = [f.things[0]!]), (c.bars = 12)), g.game) } : g;
    };
    const loose = page(ate(false), form), caged = page(ate(true), form);
    expect([signs(loose, "data-gives-back").map(([n]) => n), loose.includes(">−2<")]).toEqual([["4"], true]);
    expect([signs(caged, "data-gives-back").map(([n]) => n), signs(caged, "data-gives-back-in"), caged.includes(">−2<")]).toEqual([["4"], [["4", false]], false]);
    const cage = viewOf(ate(true));
    expect(payTip(cage.pays, backIn(cage)).title).toBe("This cage pays 5");
  });
});

// Regression (played, 2026-12-24): "Everything else finds he."
it("a cat in a suit is said as a man and a cat", () => {
  const said = asWho("SCP-4723", saysOf("beast_a2_suit", false)!);
  expect(said).toBe("A card you aim at the man goes over the cat. Everything else finds the cat.");
});

// Regression (played, 2026-12-24): three animals of balloons were shut in, and the page of what they paid showed one of them three times.
it("several of one kind shut in are as many pictures", () => {
  const shut = [["a", "b"], ["a"], ["b", "a"]];
  expect(shut.map((c, k) => c.map((_, i) => nthOfKind(shut, k, i)))).toEqual([[0, 0], [1], [1, 2]]);
});
