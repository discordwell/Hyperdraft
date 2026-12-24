// What a page does with her, her health and her belt while a step is told. Each case is one a filmed run showed wrong
// (2026-12-24): two of her at the flattened cottage, health gone before its wound, a keepsake gone from the belt it had
// just reached, an act's hearts still uncounted as she left.

import type { ReactNode } from "react";
import { createElement, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { engine } from "../engine.tsx";
import { Frame } from "../frame/frame.tsx";
import { Herself, hersIn } from "../frame/herself.tsx";
import client from "../index.tsx";
import { COSTS, STAYS } from "../place-times.ts";
import type { DelveObs, Model, Shape } from "../shape.tsx";
import { HerPlate } from "../slabs.tsx";
import { OUT, TAKE } from "../taken.tsx";
import { choiceKey, eventAt } from "./event-at.ts";

vi.mock("../painted.tsx", async (real) => ({ ...(await real<typeof import("../painted.tsx")>()), Cells: () => null }));
beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const SIZE = { w: 1440, h: 778 } as const;

/** `draw` of a value on a page that stays, as a step changes it, at Normal with motion. */
async function told<T>(first: T, draw: (x: T) => ReactNode) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "normal", motion: "lively" });
  let now: (x: T) => void = () => {};
  const Held = () => {
    const [x, set] = useState(first);
    now = (next) => set(next);
    return draw(x);
  };
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Held)));
  const all = () => ["div", "span"].flatMap((kind) => page.of(kind));
  return {
    turns: (x: T) => page.after(() => now(x)),
    passes: (ms: number) => page.after(() => vi.advanceTimersByTimeAsync(ms)),
    health: () => Number(/health (\d+) of/i.exec(all().map((a) => a["aria-label"] ?? "").join("\n"))?.[1]),
    has: (attr: string, value: string) => all().some((a) => a[attr] === value),
    relics: () => all().flatMap((a) => a["data-relic"] ?? []),
  };
}

describe("at the flattened cottage's anvil", () => {
  const s = eventAt("cottage", { act: 1, hp: 53 }), before = engine.observe(s), r = engine.step(s, choiceKey(before, 0)!);
  if (!r.ok) throw new Error("the anvil cannot be dug out");
  const after = engine.observe(r.state), lost = before.inner.run.hp - after.inner.run.hp;
  const at = (x: Partial<Model>) => x as Model;
  const page = () => told(at({ obs: before }), (model) => createElement(Herself, { model, hers: hersIn({ size: SIZE, form: "desk" }), phone: false }));

  it("she is on her rock or at the heap, never both", async () => {
    const it = await page();
    expect(it.has("data-wren", "")).toBe(true);
    await it.turns(at({ obs: after, shown: before, dug: "anvil" }));
    expect(it.has("data-wren", "out")).toBe(true);
    await it.turns(at({ obs: after, dug: "anvil" }));
    await it.passes(STAYS.ms - 10);
    expect(it.has("data-wren", "out")).toBe(true);
    await it.passes(20);
    expect(it.has("data-wren", "")).toBe(true);
  });

  it("her health goes with the wound over her, not before it", async () => {
    expect(lost).toBeGreaterThan(0);
    const it = await page();
    await it.turns(at({ obs: after, shown: before, dug: "anvil" }));
    await it.turns(at({ obs: after, dug: "anvil" }));
    await it.passes(COSTS.anvil - 10);
    expect(it.health()).toBe(before.inner.run.hp);
    await it.passes(20);
    expect(it.health()).toBe(after.inner.run.hp);
  });
});

it("a keepsake hangs on her belt from when it lands there, with the page it was taken on still standing", async () => {
  const before = engine.observe(eventAt("cottage", { act: 1 })), run = before.inner.run, sun = { relic: "delve_sun_stone", name: "Sun-stone", text: "Each fight starts with a light." };
  const after = { ...before, inner: { ...before.inner, run: { ...run, relics: [...run.relics, sun] } } } as unknown as DelveObs;
  const it = await told({ obs: before, raised: null } as Model, (model) => createElement(Frame, { model, send: () => undefined, size: SIZE }));
  const had = it.relics();
  await it.turns({ obs: after, shown: before, raised: null, took: { cards: [], relic: sun.relic } } as unknown as Model);
  await it.passes(TAKE.ms - 10);
  expect(it.relics()).toEqual(had);
  await it.passes(20);
  expect(it.relics()).toEqual([...had, sun.relic]);
  await it.turns({ obs: after, raised: null } as Model);
  expect(it.relics()).toEqual([...had, sun.relic]);
});

it.each([[1, 1], [4, 1], [30, 5]])("the %i health an act's end gives is counted on her plate by %i as its hearts land, all of it before the page goes", async (n, by) => {
  const it = await told(0, (gives) => createElement(HerPlate, { r: { x: 0, y: 0, w: 200, h: 34 }, hp: 40, most: 70, healed: 0, gives }));
  const said = [it.health()];
  await it.turns(n);
  for (let ms = 5; ms < OUT; ms += 5) {
    await it.passes(5);
    if (it.health() !== said.at(-1)) said.push(it.health());
  }
  expect(said).toEqual(Array.from({ length: n / by + 1 }, (_, i) => 40 + i * by));
});
