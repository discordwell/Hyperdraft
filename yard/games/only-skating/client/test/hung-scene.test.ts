// The four pieces as they are drawn over the pool (skin/spots/hung.ts), without a picture: where each is, moment by moment.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/hung-scene.test.ts

import { act, createElement } from "react";
import { Group } from "three";
import { afterAll, beforeEach, expect, it, vi } from "vitest";
import type { EncounterView } from "../../../../packages/core/src/index.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { HAULS, LOOSE } from "../../mechanics/line/spots-bosses.ts";
import { edit, fightOf, lineIn } from "../../test/helpers/fight.ts";
import { PIECES } from "../hung-at.ts";
import client from "../index.tsx";
import { type Model, SET, type Shape, mechOf, pageObs } from "../shape.tsx";
import { HOURS } from "../skin/hours.ts";
import { type Kit, kit, standSet } from "../skin/spot.ts";
import hung from "../skin/spots/hung.ts";
import { SpotMoves } from "../spot-board.tsx";
import { spotOf } from "../spots.ts";
import { layoutFor } from "../table.tsx";
import { blankCanvas } from "./canvas.ts";

const paper = (): void => void vi.stubGlobal("document", { createElement: () => blankCanvas() });
beforeEach(paper);
afterAll(() => void vi.unstubAllGlobals());

/** His collection, and where the bowl and the stairs are now. */
function stood() {
  const { hero, floor, perches } = spotOf("hung") as unknown as Parameters<typeof kit>[2];
  const k = kit(new Group(), "hung", { hero, floor, perches } as Parameters<typeof kit>[2], 836).k, body = watched(k), play = hung.build(k).play!;
  return { play: (name: string, t: number) => play[name]!(t), bowl: () => body(PIECES.spin.hangs.x), stairs: () => body(PIECES.hands.hangs.x) };
}
/** Where the piece is now that was hung at `x`. */
function watched(k: Kit) {
  const pins = new Map<object, { readonly of: number; readonly z: number; at: { x: number; y: number } }>(), { pin, move } = k;
  k.pin = (x, y, z) => { const g = pin(x, y, z); pins.set(g, { of: x, z, at: { x, y } }); return g; };
  k.move = (g, at) => { pins.get(g)!.at = { x: at.x, y: at.y }; move(g, at); };
  return (x: number) => [...pins.values()].find((p) => p.of === x && p.z === 3.3)!.at;
}

/** Regression (2026-12-24): as he got up, the stairs over her stood at their old place in one picture and never came down on her. */
it("a piece he lets go of comes down on her while the others still swing on their chains", () => {
  const [alone, along] = [stood(), stood()];
  for (const s of [alone, along]) { s.play("fall-spin", 1); s.play("loose-hands", 1); }
  const down = along.bowl();
  for (let t = 0; t <= 1; t += 0.05) along.play(HAULS, t * 0.55);
  expect(along.bowl().y).toBeLessThan(down.y - 0.2);
  for (let t = 0.02; t <= 1; t += 0.02) {
    for (const s of [alone, along]) s.play("fall-hands", t);
    along.play(HAULS, Math.min(1, 0.55 + t * 0.9));
    expect(along.stairs(), `at ${t.toFixed(2)}`).toEqual(alone.stairs());
  }
  expect(along.bowl().y).toBeCloseTo(PIECES.spin.hangs.y, 2);
});

/** The record says at once that they hang again: the chains go on swinging. */
it("what is hauled up is where the chain has it, whatever the page says of the pool meanwhile", () => {
  const [held, let_] = [stood(), stood()];
  for (const s of [held, let_]) { s.play("fall-spin", 1); s.play(HAULS, 0.01); s.play(HAULS, 0.4); }
  let_.play("fall-spin", 0);
  expect(let_.bowl()).toEqual(held.bowl());
});

/** Where the bowl is that hangs over her, every 200 ms from her ride on, on a page and a stage that draw a picture every so many ms. */
async function comesDown(frame: number) {
  paper();
  const sized = boxFor({ w: 1728, h: 934 }, "desk");
  if (!sized.ok) throw new Error("no box");
  const { box } = sized, clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
  store.loadFixture(edit(game, fightOf(game, fight("a3-collection"), ["brace"], { hp: 200 }), (es) => { lineIn(game, es.state).spot.trick!.on = [LOOSE, 0, 0, 0]; }) as Shape["state"]);
  store.settleNow();
  let bowl = (): { x: number; y: number } => ({ x: 0, y: 0 });
  const set = standSet(new Group(), { ...hung, build: (k) => { const body = watched(k); bowl = () => body(PIECES.spin.hangs.x); return hung.build(k); } }, "hung", SET.hung, HOURS[spotOf("hung").hour] ?? HOURS["rain-first-light"]!, "asked", true);
  set.fit(box.size.w / 440);
  function Page() {
    const m = useSnap().model as unknown as Model, o = pageObs(m)!, l = layoutFor(box, o.screen as EncounterView);
    return createElement(SpotMoves, { trick: mechOf(o)!.line.spot.trick!, turn: 1, lit: false, next: mechOf(m.obs)?.line.spot.trick ?? null, paid: m.paid ?? null, landed: null, guard: null, live: {}, l });
  }
  await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page)));
  const goes = async (ms: number): Promise<void> => {
    for (let t = 0; t < ms; t += frame) {
      await act(async () => clock.advance(frame));
      set.animate(clock.now() / 1000);
    }
  };
  await goes(400);
  await act(async () => void store.press("endTurn:ride"));
  const at: { x: number; y: number }[] = [];
  while (at.length < 20) { await goes(200); at.push(bowl()); }
  return at;
}
/** Regression (filmed, 2026-12-25): the blow was timed by its cue and the piece by when the page had been written after it, so she was hit for 15 while it still hung over her. */
it("is as far down as it is due by then, however seldom the page is drawn", async () => {
  const [often, seldom] = [await comesDown(10), await comesDown(200)];
  // It comes off its chain, and lies in the pool in the end.
  expect(often.at(-1)!.y).toBeGreaterThan(often[0]!.y + 0.2);
  for (const [i, at] of seldom.entries()) expect(Math.hypot(at.x - often[i]!.x, at.y - often[i]!.y), `${(i + 1) * 200} ms: ${JSON.stringify([at, often[i]])}`).toBeLessThan(0.03);
});
