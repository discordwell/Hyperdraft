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
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { DelveSound } from "../../audio/cues.ts";
import { fightsIn } from "../../content/act2/fights.ts";
import { BREATH } from "../../content/act2/foes.ts";
import { TIMES, blastOf } from "../../mechanics/course/foes/toad.ts";
import type { Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { doingOf, gasNow } from "../foe-looks.ts";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";

const ROOM = fightsIn("boss").find((f) => f.foes.includes("toad"))!.id;
/** What the blast strikes her for, by the blocks its gas lies over; the toad takes `TIMES` as much. */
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
  return { html, flames, clouds, /** The number of its breath over its head; null with none there. */ breath: over === undefined ? null : Number(over), of: (name: string) => clouds.filter((x) => x === name).length, glyphs: [...html.matchAll(/data-glyph="blast"/g)].length };
}

type Box = { readonly top: number; readonly h: number };
/** How high each cloud over her blocks stands and reaches, from the left. */
const boxesOf = (html: string): readonly Box[] => [...html.matchAll(/data-gas="lies" aria-hidden="true" style="([^"]*)"/g)].map(([, css]) => ({ top: Number(/top:([-\d.]+)px/.exec(css!)![1]), h: Number(/height:([-\d.]+)px/.exec(css!)![1]) }));

describe.each(["desk", "phone"] as const)("The Gas Toad's gas on a %s", (form) => {
  it("says what the blast would do to her and to it, and which blocks it takes next", () => {
    const p = page(fight(2, ["wall"]), form);
    expect(p.flames).toEqual([["her", HER[2], false], ["toad", TIMES * HER[2], false]]);
    expect([p.of("lies"), p.of("next") > 0, p.of("lit"), p.of("her-next")]).toEqual([2, true, 0, 0]);
    expect(p.breath).toBe(BREATH[1] * 2);
  });

  it("is whole once a card of the row laid sets it off, that card is lit, and the breath over the toad's head is gone", () => {
    const p = page(fight(2, ["wall", null, null, "drive"]), form);
    expect([p.flames, p.of("lit")]).toEqual([[["her", HER[2], true], ["toad", TIMES * HER[2], true]], 1]);
    expect(p.breath).toBeNull();
  });

  it("says what is left of it once a light laid burns a block", () => {
    expect(page(fight(3, [null, null, "lamp"]), form).flames).toEqual([["her", HER[2], false], ["toad", TIMES * HER[2], false]]);
  });

  it("with one block left lies thin over Wren too, with what it will hit her for next turn, unless this Work sets it off", () => {
    const p = page(fight(4, ["wall"]), form);
    expect([p.flames, p.of("her-next")]).toEqual([[["later", HER[5], false], ["her", HER[4], false], ["toad", TIMES * HER[4], false]], 1]);
    const q = page(fight(4, [null, "drive"]), form);
    expect([q.flames, q.of("her-next")]).toEqual([[["her", HER[4], true], ["toad", TIMES * HER[4], true]], 0]);
  });

  // As asked (2026-12-25): what it will do stands on the page a turn before.
  it.each([false, true])("left alone, takes the blocks the page showed and goes off by itself for the number the page showed a turn before (hard: %s)", (hard) => {
    const f = foeFight([{ key: "toad" }], [], { hard, room: ROOM, before: (es) => void (es.run.hp = es.run.maxHp = 999) });
    let s: DelveState = { inner: f.s, row: [] }, told: unknown = null;
    for (let turn = 1; told === null; turn++) {
      const p = page(s, form), r = engine.step(s, KEY.work);
      if (!r.ok || turn > 9) throw new Error("it never goes off");
      told = p.flames.find(([whose]) => whose === "later")?.[1] ?? null;
      s = r.state;
      const after = page(s, form);
      expect(after.of("lies")).toBe(p.of("lies") + p.of("next"));
      if (told !== null) expect([after.flames.find(([whose]) => whose === "her"), after.of("her")]).toEqual([["her", told, true], 1]);
    }
    const went = engine.step(s, KEY.work);
    expect(went.ok && s.inner.run.hp - went.state.inner.run.hp).toBe(told);
  });

  it("over every block lies over Wren and goes off this turn, whatever she lays", () => {
    for (const row of [["wall"], ["drive"]] as Row[]) {
      const p = page(fight(5, row), form);
      expect([p.flames, p.of("her")]).toEqual([[["her", HER[5], true], ["toad", TIMES * HER[5], true]], 1]);
      // What its own gas takes from it is told by its flame: its plate said that her walls hit it back for it.
      expect(engine.observe(fight(5, row)).turn!.after.foes[0]!.back).toEqual([]);
    }
  });

  // As asked (2026-12-24): "let the gas lie lower where something stands (up to about half the block's height), so that the wall's top stands out of it".
  it("lies lower where a wall stands, whose top is out of it", () => {
    const clouds = boxesOf(page(fight(3, [null, null, null, { stands: { kind: "wall", health: 20 } }]), form).html), [free, walled, last] = clouds as [Box, Box, Box];
    expect(clouds).toHaveLength(3);
    expect([free.top, free.h]).toEqual([last.top, last.h]);
    expect(walled.top + walled.h).toBeCloseTo(free.top + free.h, 1);
    expect(walled.h / free.h).toBeGreaterThan(0.4);
    expect(walled.h / free.h).toBeLessThan(0.6);
  });

  // As told (2026-12-24): "when it lets out what it still holds, that is seen and heard and hits nobody: no flame catches it, no number flies. It is over."
  it("goes up off her blocks once the toad is felled, with no flame and no block it takes next", () => {
    const s = fight(3, ["drive"]), up = page(s, form);
    if (s.inner.screen.screen === "encounter") s.inner.screen.enc.enemies[0]!.hp = 0;
    const p = page(s, form);
    expect([up.flames.length > 0, up.html.includes("data-gas-lifts")]).toEqual([true, false]);
    expect([p.flames, p.of("lies"), p.of("next"), p.html.includes("data-gas-lifts")]).toEqual([[], 3, 0, true]);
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

// As asked (2026-12-24): "The breath, the gas spreading one block, the blast: each needs its sound". That the blast is the loudest is loudness.test.tsx's.
describe("The Gas Toad's fight, heard", () => {
  /** The sounds of the step Work makes of a fight, each with when it is heard, and when each of the two is struck. */
  const work = (s: DelveState) => {
    const r = engine.step(s, KEY.work);
    if (!r.ok) throw new Error(r.reason);
    const [before, after] = [engine.observe(s), engine.observe(r.state)];
    const laid = layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine: { fold: engine.fold }, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal").cues;
    const all = laid.flatMap((c) => c.beats.map((b) => ({ at: c.at, b })));
    return {
      heard: (sound: DelveSound) => all.flatMap(({ at, b }) => (b.beat === "sound" && b.sound === sound ? [{ at: at + (b.after ?? 0), rate: b.rate ?? 1 }] : [])),
      struck: (who: string) => all.flatMap(({ at, b }) => (b.beat === "hit" && b.who.startsWith(who) ? [at] : [])),
    };
  };
  it("draws its breath before the breath reaches her, and puffs as its gas spreads after it", () => {
    const { heard, struck } = work(fight(2, [null])), [breath, puff] = heard("wind.breath");
    expect(heard("wind.breath")).toHaveLength(2);
    expect(heard("wind.boss")).toEqual([]);
    expect(breath!.at).toBeLessThan(struck("hero")[0]!);
    expect(puff!.at).toBeGreaterThan(struck("hero")[0]!);
    expect(breath!.rate).toBeLessThan(puff!.rate);
  });
  it.each([["a card of hers", fight(2, [null, null, null, "drive"])], ["itself", fight(5, [null])]])("goes off by %s as the blast strikes the toad", (_, s) => {
    const { heard, struck } = work(s);
    expect(heard("course.toppled").map((x) => x.at)).toEqual([struck("e")[0]]);
  });
  it("burns off a block with a rush of fire as a light is lit there", () => {
    expect(work(fight(3, [null, null, "lamp"])).heard("night.burn")).toHaveLength(1);
  });
});
