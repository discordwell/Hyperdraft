// The open cage is as tall as what stands in it (table.tsx): it is drawn at that height from the moment something is in
// it, and low again once it is out. Regression (seen on the pages, 2026-12-24): it stood at the height it was first drawn
// at as soon as a card with bars was held or played, so its price tag hung in the air over it, on the face of who stood in it. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cage-grows.test.tsx

import { act, createElement } from "react";
import { expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import type { Rect } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { CageBars, useStanding } from "../door.tsx";
import type { Shape } from "../engine.tsx";
import { useSetsOut } from "../fight.tsx";
import client from "../index.tsx";
import { cageDrawn } from "../skin/cage-back.ts";
import { openDocument } from "./small-dom.ts";

it.each(["full", "reduced"] as const)("is drawn as tall as it is laid out, whoever goes in and whatever is held or put up then: motion %s", async (motion) => {
  const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
  store.setSettings({ motion });
  const page = openDocument();
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(page as never);
  const drawn = async (h: number, up: number, more: number): Promise<number> => {
    const cage = createElement(CageBars, { size: { w: 200, h }, inside: [], onLands: () => {}, tight: false, burst: false, up, old: up, wall: 0, more, onRod: () => {} });
    await act(async () => root.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, cage)));
    await act(async () => clock.advance(2000));
    const bars = page.having("aria-hidden")[0] as unknown as { readonly innerHTML: string };
    return Number(/viewBox="0 0 200 (\d+)"/.exec(bars.innerHTML)?.[1]);
  };
  expect(await drawn(70, 6, 0), "empty").toBe(70);
  expect(await drawn(140, 6, 0), "something runs in").toBe(140);
  expect(await drawn(140, 6, 4), "a card with bars is held").toBe(140);
  expect(await drawn(140, 10, 0), "and played").toBe(140);
  expect(await drawn(70, 10, 0), "it is out").toBe(70);
  await act(async () => root.unmount());
});

// Regression (heard at the way back's list, 2026-12-24): gone forward again to a fight with bars up, nine of them dropped
// in and rang, where a page one goes to stands finished and silent (ShellState.back). Out again they still go as they went.
it.each([false, true])("bars drop in one after another as they are put up, and stand at once and silent on a page gone to: gone to %s", async (back) => {
  // A clock that runs: on a held one everything stands as it ends up.
  const clock = Object.assign(new ManualClock(), { frozen: () => false }), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
  // As the store has it once one has gone (`goes`), and until the next step.
  (store as unknown as { back: boolean }).back = back;
  store.setSettings({ motion: "full", speed: "normal" });
  const page = openDocument();
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(page as never), rang: number[] = [], counted: number[] = [];
  const Cage = (props: { readonly up: number }) => {
    counted.push(useStanding(props.up));
    return createElement(CageBars, { size: { w: 200, h: 140 }, inside: [], onLands: () => {}, tight: false, burst: false, up: props.up, old: props.up, wall: 0, more: 0, onRod: (step) => void rang.push(step) });
  };
  const stands = async (up: number): Promise<void> => act(async () => root.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Cage, { up }))));
  await stands(0);
  await stands(9);
  const atOnce = counted.at(-1);
  await act(async () => clock.advance(2000));
  expect({ atOnce, then: counted.at(-1), rang: rang.length }).toEqual(back ? { atOnce: 9, then: 9, rang: 0 } : { atOnce: 0, then: 9, rang: 9 });
  await act(async () => root.unmount());
});

it("tells the stage where its bars stand behind whoever is in it, while the cage is to be seen", async () => {
  const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
  const page = openDocument();
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(page as never), on = { x: 400, y: 380, stage: { w: 1700, h: 580 } };
  const stands = async (up: number, more: number, there: boolean) => {
    const cage = createElement(CageBars, { size: { w: 200, h: 140 }, inside: [], onLands: () => {}, tight: false, burst: false, up, old: up, wall: 0, more, on: there ? on : null, onRod: () => {} });
    await act(async () => root.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, cage)));
    await act(async () => clock.advance(2000));
    return cageDrawn();
  };
  expect(await stands(20, 0, true)).toMatchObject({ ...on, size: { w: 200, h: 140 }, bars: { up: 20 }, moved: [0, 0] });
  expect(await stands(20, 5, true), "a card with bars is held").toMatchObject({ bars: { up: 20, more: 5 } });
  expect(await stands(25, 0, true), "and played").toMatchObject({ bars: { up: 25, more: 0 } });
  expect(await stands(25, 0, false), "a cell just shut stands in its place").toBeNull();
  await stands(25, 0, true);
  await act(async () => root.unmount());
  expect(cageDrawn(), "the page is gone").toBeNull();
});

// Regression (filmed, 2026-12-24): as the Grey Man set out for it across the room the cage was half as tall again in one frame.
it("goes up to the head of a taller one while he is on his way in, and is at it before he is there", async () => {
  const clock = Object.assign(new ManualClock(), { frozen: () => false }), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
  store.setSettings({ motion: "full", speed: "normal" });
  const page = openDocument();
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(page as never), on = { x: 400, y: 380, stage: { w: 1700, h: 580 } };
  const stands = (h: number) => act(async () => root.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(CageBars, { size: { w: 200, h }, inside: [], onLands: () => {}, tight: false, burst: false, up: 6, old: 6, wall: 0, more: 0, on, onRod: () => {} }))));
  const tall = (): number => cageDrawn()!.size.h;
  const goes = async (): Promise<readonly number[]> => {
    const seen = [tall()];
    for (let t = 0; t < 400; t += 20) {
      await act(async () => clock.advance(20));
      seen.push(tall());
    }
    return seen;
  };
  await stands(202);
  await act(async () => clock.advance(1000));
  for (const [from, to] of [[202, 332], [332, 202]] as const) {
    await stands(to);
    const seen = await goes();
    expect(seen[0], `from ${from}`).toBeCloseTo(from, 0);
    expect(seen.at(-1)).toBe(to);
    expect(Math.max(...seen.slice(1).map((h, i) => Math.abs(h - seen[i]!))), "never much in one frame").toBeLessThan(25);
  }
  await act(async () => root.unmount());
});

// Regression (filmed, 2026-12-24): the door shut on O-5's guard, and the cage round him was half as tall in one frame, for with nobody in it any more it is laid out low.
it("has a cell set out as tall as the cage stood when the door shut on whom it holds", async () => {
  const page = openDocument();
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(page as never), from: (Rect | null)[] = [];
  const Cells = (props: { readonly cells: readonly string[]; readonly cage: Rect }) => {
    const sets = useSetsOut(props.cells, props.cage);
    from.push(props.cells.length === 0 ? null : sets(props.cells.at(-1)!));
    return null;
  };
  const drawn = (cells: readonly string[], cage: Rect) => act(async () => root.render(createElement(Cells, { cells, cage })));
  const low = { x: 340, y: 416, w: 259, h: 202 }, tall = { x: 340, y: 286, w: 259, h: 332 }, elsewhere = { x: 200, y: 300, w: 180, h: 140 };
  await drawn([], low);
  await drawn([], tall);
  await drawn(["e2"], low);
  await drawn(["e2"], low);
  expect(from.slice(2), "and it is so until it stands in its place").toEqual([tall, tall]);
  await drawn(["e2", "e3"], low);
  expect(from.at(-1), "the next one, of somebody low").toEqual(low);
  await drawn(["e2"], elsewhere);
  expect(from.at(-1), "on a page laid out anew").toEqual(elsewhere);
  await act(async () => root.unmount());
});
