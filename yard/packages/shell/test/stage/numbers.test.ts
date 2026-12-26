// The number of a blow: over the one it is about, wherever he is, and what was taken.

import { createElement } from "react";
import { expect, it } from "vitest";
import type { DrawnAt } from "../../src/game.ts";
import type { Effects, Item } from "../../src/stage/fx/fx.ts";
import { FxLayer } from "../../src/stage/fx/FxLayer.tsx";
import { mounted } from "../mounted.ts";
import { overPage } from "./effects.ts";
import { act } from "./fixture.ts";

const until = (p: ReturnType<typeof overPage>, done: () => boolean): void => {
  for (let i = 0; i < 200 && !done(); i++) p.clock.advance(16);
};

// Regressions: a blow that Block stopped popped "-0", and one on a figure with no plate said nothing (2026-12-21); one of nothing, that nothing
// held, had a "-0" over it (2026-12-23).
it("a blow says what it took, or what Block held of it, by the plate or the card of the one it is on, and one of nothing says nothing", () => {
  const says = (o: { readonly amount: number; readonly blocked?: boolean }, bare = false): readonly (readonly [string, number, number])[] => {
    const p = overPage();
    if (bare) {
      p.page.delete('[data-plate-of="e1"]');
      p.page.set('[data-card-zone="e1"]', { x: 100, y: 50, w: 40, h: 30 });
    }
    p.play(act("hero", "e1", o));
    until(p, () => p.numbers().length > 0 || !p.r.busy());
    return p.numbers().map((n) => [n.of, n.n, n.at.x]);
  };
  expect(says({ amount: 6 })).toEqual([["hit", 6, 900]]);
  expect(says({ amount: 4 }, true)).toEqual([["hit", 4, 120]]);
  expect(says({ amount: 0 })).toEqual([]);
  expect(says({ amount: 6, blocked: true })).toEqual([["blocked", 6, 900]]);
});

// Regression (filmed, 2026-12-24): where a figure had no room for a second number, a boss's -284 stood over the player.
it("a game's own number stands in the place of the one of that figure it covers, and beside one it does not", () => {
  const stand = (apart: number): readonly number[] => {
    const p = overPage({ numbers: { stands: 5000, place: (_, there) => ({ x: 10, y: 100 - apart * there.length, w: 40, h: 20 }) }, page: () => "fight" });
    for (const amount of [4, 3]) {
      p.play([{ e: "hurt", who: "e1", amount }]);
      until(p, () => !p.r.busy());
      p.clock.advance(16);
    }
    return p.numbers().map((n) => n.n);
  };
  expect(stand(25)).toEqual([4, 3]);
  expect(stand(0)).toEqual([3]);
});

// Regression (filmed, 2026-12-23): whoever was struck leapt back, and what he had taken hung over the empty floor.
it("a number goes along with the one it is about, and stays where he was last once he is gone", async () => {
  const number: Item = { kind: "pop", id: "n1", of: "hit", who: "e1", n: 4, at: { x: 100, y: 100 }, room: null, from: 0, until: 1000, still: false, force: 0.2, own: { r: { x: 80, y: 90, w: 40, h: 20 }, pace: 1, page: null } };
  let version = 0, tell = (): void => {}, at: DrawnAt | null = { x: 100, y: 400, w: 80 };
  const fx = { subscribe: (fn: () => void) => ((tell = fn), () => {}), getVersion: () => version, active: () => [number], factor: () => 1, timeOf: () => version } as unknown as Effects;
  const page = await mounted(createElement(FxLayer, { fx, glyphs: {}, numbers: { Draw: () => null }, drawnAt: () => at }));
  const seen = async (now: DrawnAt | null): Promise<number> => {
    await page.after(() => { [at, version] = [now, version + 1]; tell(); });
    return Number.parseFloat(String(page.styleOf("data-fx", "pop")["translate"]));
  };
  expect(await seen({ x: 500, y: 400, w: 80 })).toBeGreaterThan(300);
  expect(await seen(null)).toBeGreaterThan(300);
});

// Regression (filmed in one game, 2026-12-24): the coins he shook out of her flew past him to his empty place.
it("what one figure takes from another flies to where he stands, not to his place", async () => {
  const p = overPage();
  p.play([{ e: "mark", who: "e1", glyph: "coin", n: 3, by: "hero", pieces: 1 }]);
  const piece = p.fx.active().find((it) => it.kind === "piece")!;
  p.clock.advance(piece.until - piece.from - 1);
  const [home, out] = await Promise.all([0, -400].map(async (strays) => Number.parseFloat(String((await mounted(createElement(FxLayer, { fx: p.fx, glyphs: {}, drawnAt: () => ({ x: 0, y: 0, w: 80, strays }) }))).styleOf("data-fx", "piece")["left"]))));
  expect(home! - out!).toBeGreaterThan(390);
});
