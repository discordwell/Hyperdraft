// The Gas Toad on the page (2026-12-24, as asked): what the blast does to her and to the toad stand as two flames at their
// plates, whole once this Work sets it off, and a turn before it goes off by itself the gas lies over Wren with its number.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { fightsIn } from "../../content/act2/fights.ts";
import { BREATH } from "../../content/act2/foes.ts";
import { blastOf } from "../../mechanics/course/foes/toad.ts";
import type { Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { engine } from "../engine.tsx";
import { doingOf, gasNow } from "../foe-looks.ts";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";

const ROOM = fightsIn("boss").find((f) => f.foes.includes("toad"))!.id;
/** What the blast strikes her for, by the blocks its gas lies over; the toad takes twice that. */
const HER = [0, 1, 2, 3, 4, 5].map((n) => blastOf(true, n)) as [number, number, number, number, number, number];
const BOXES = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;

/** The toad on Hard with its gas over the last `n` of her five blocks, and the row of the hand's cards laid. */
function fight(n: number, row: Row): DelveState {
  const f = foeFight([{ key: "toad" }], row, { hard: true, room: ROOM, before: (es, c) => void (c.foes![es.enc.enemies[0]!.uid]!.gas = Array.from({ length: n }, (_, i) => c.len - n + i)) });
  let s: DelveState = { inner: f.s, row: [] };
  for (const pair of f.payload.split(",").filter(Boolean)) {
    const [uid, at] = pair.split("@").map(Number) as [number, number];
    const r = engine.step(s, KEY.lay(uid, at));
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  return s;
}

/** What the page says of the gas: each flame as [whose, its number, whether it is whole], and each cloud by its name. */
function page(state: DelveState, form: keyof typeof BOXES) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = boxFor(BOXES[form], form);
  if (!b.ok) throw new Error("no box");
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  const flames = [...html.matchAll(/data-blast="([^"]*)" data-blast-n="([^"]*)"( data-sure)?/g)].map((m) => [m[1], Number(m[2]), m[3] !== undefined]);
  const clouds = [...html.matchAll(/data-gas="([^"]*)"/g)].map((m) => m[1]);
  const over = /Breathe Out: it hits you for (\d+)/.exec(html)?.[1];
  return { flames, clouds, /** The number of its breath over its head; null with none there. */ breath: over === undefined ? null : Number(over), of: (name: string) => clouds.filter((x) => x === name).length, glyphs: [...html.matchAll(/data-glyph="blast"/g)].length };
}

describe.each(["desk", "phone"] as const)("The Gas Toad's gas on a %s", (form) => {
  it("says what the blast would do to her and to it, and which block it takes next", () => {
    const p = page(fight(2, ["wall"]), form);
    expect(p.flames).toEqual([["her", HER[2], false], ["toad", 2 * HER[2], false]]);
    expect([p.of("lies"), p.of("next"), p.of("lit"), p.of("her-next")]).toEqual([2, 1, 0, 0]);
    expect(p.breath).toBe(BREATH[1] * 2);
  });

  it("is whole once a card of the row laid sets it off, that card is lit, and the breath over the toad's head is gone", () => {
    const p = page(fight(2, ["wall", null, null, "drive"]), form);
    expect([p.flames, p.of("lit")]).toEqual([[["her", HER[2], true], ["toad", 2 * HER[2], true]], 1]);
    expect(p.breath).toBeNull();
  });

  it("says what is left of it once a light laid burns a block", () => {
    expect(page(fight(3, [null, null, "lamp"]), form).flames).toEqual([["her", HER[2], false], ["toad", 2 * HER[2], false]]);
  });

  it("with one block left lies thin over Wren too, with what it will hit her for next turn, unless this Work sets it off", () => {
    const p = page(fight(4, ["wall"]), form);
    expect([p.flames, p.of("her-next")]).toEqual([[["later", HER[5], false], ["her", HER[4], false], ["toad", 2 * HER[4], false]], 1]);
    const q = page(fight(4, [null, "drive"]), form);
    expect([q.flames, q.of("her-next")]).toEqual([[["her", HER[4], true], ["toad", 2 * HER[4], true]], 0]);
  });

  it("over every block lies over Wren and goes off this turn, whatever she lays", () => {
    for (const row of [["wall"], ["drive"]] as Row[]) {
      const p = page(fight(5, row), form);
      expect([p.flames, p.of("her")]).toEqual([[["her", HER[5], true], ["toad", 2 * HER[5], true]], 1]);
      // What its own gas takes from it is told by its flame: its plate said that her walls hit it back for it.
      expect(engine.observe(fight(5, row)).turn!.after.foes[0]!.back).toEqual([]);
    }
  });

  it("has no flame while the air is clear", () => {
    expect(page(fight(0, ["wall"]), form).flames).toEqual([]);
  });
});

describe("The Gas Toad's figure", () => {
  const foe = { uid: 2, ask: "toad", gas: [3, 4] } as unknown as NonNullable<Parameters<typeof doingOf>[0]> & Parameters<typeof gasNow>[0];
  const told = (...signs: (readonly [string, number])[]) => ({ done: signs.map(([kind, block]) => ({ foe: 2, kind, on: { block } })) }) as unknown as Parameters<typeof doingOf>[1];
  it("holds a block of gas in its sack for each it lies over, as far as the replay has come", () => {
    expect([doingOf(foe, told()), doingOf(foe, told(["spreads", 2])), doingOf(foe, told(["burns", 3])), doingOf(foe, told(["sparks", 4])), doingOf(foe, told(["sparks", 4], ["spreads", 4]))]).toEqual(["gas-2", "gas-3", "gas-1", null, "gas-1"]);
  });
});
