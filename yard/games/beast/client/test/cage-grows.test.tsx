// The open cage is as tall as what stands in it (table.tsx): it is drawn at that height from the moment something is in
// it, and low again once it is out. Regression (seen on the pages, 2026-12-24): it stood at the height it was first drawn
// at as soon as a card with bars was held or played, so its price tag hung in the air over it, on the face of who stood in it. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cage-grows.test.tsx

import { act, createElement } from "react";
import { expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { CageBars, useStanding } from "../door.tsx";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { openDocument } from "./small-dom.ts";

it.each(["full", "reduced"] as const)("is drawn as tall as it is laid out, whoever goes in and whatever is held or put up then: motion %s", async (motion) => {
  const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
  store.setSettings({ motion });
  const page = openDocument();
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(page as never);
  const drawn = async (h: number, up: number, more: number): Promise<number> => {
    const cage = createElement(CageBars, { size: { w: 200, h }, inside: [], onLands: () => {}, tight: false, burst: false, up, old: up, wall: 0, locked: false, more, onRod: () => {} });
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
    return createElement(CageBars, { size: { w: 200, h: 140 }, inside: [], onLands: () => {}, tight: false, burst: false, up: props.up, old: props.up, wall: 0, locked: false, more: 0, onRod: (step) => void rang.push(step) });
  };
  const stands = async (up: number): Promise<void> => act(async () => root.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Cage, { up }))));
  await stands(0);
  await stands(9);
  const atOnce = counted.at(-1);
  await act(async () => clock.advance(2000));
  expect({ atOnce, then: counted.at(-1), rang: rang.length }).toEqual(back ? { atOnce: 9, then: 9, rang: 0 } : { atOnce: 0, then: 9, rang: 9 });
  await act(async () => root.unmount());
});
