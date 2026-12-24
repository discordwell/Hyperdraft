// A fight's gold in a range (ADDENDUM-12 part 1, 2026-12-19; LN540, LN541): what a fight pays is said as its range before
// it, on every stop of the map and in the name of the travel to it, and as the real sum after it, on its reward. The last
// act's boss wins the run and pays nothing, so its stop promises nothing.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { LAST_STOP, goldBounds, makeMap } from "../../../../packages/core/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { script } from "./scripted.ts";

const frames = script(null).frames;
const frame = (id: string): DelveState => {
  const f = frames.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return f.save as DelveState;
};

const BOX = (() => {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return b.box;
})();

/** The page `s` shows, as the shell's Page draws it; with `key`, the page the press of `key` on `s` comes to. */
function pageOf(s: DelveState, key?: ActionKey): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  if (key !== undefined) {
    const refused = store.press(key);
    if (refused !== null) throw new Error(`${key} was refused: ${refused}`);
    store.settleNow();
  }
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: BOX })));
}

/** Every tooltip on a page that names gold, in its title or in its line (a stop's title is what it is, its line what it pays: 2026-12-23). */
const goldTips = (page: string): string[] => [...page.matchAll(/data-tip(?:-line)?="([^"]*gold[^"]*)"/g)].map((m) => m[1]!);

/** The board page of `s` with the map of act `act` dealt as that act opens. */
function onAct(s: DelveState, act: 1 | 2 | 3): DelveState {
  const inner = structuredClone(s.inner);
  inner.run.act = act;
  inner.run.map = makeMap(game, inner.run, act);
  return { ...s, inner };
}

describe("a fight's gold before it (LN540)", () => {
  it("is its range on every stop of the map and in every travel's name, never one number", () => {
    for (const act of [1, 2] as const) {
      const s = onAct(frame(FRAME.runElite), act);
      const o = engine.observe(s);
      const stops = o.inner.run.map!.stops;
      const paying = stops.filter((x) => (x.pays?.gold ?? 0) > 0);
      expect(paying.length, `act ${act}`).toBeGreaterThan(0);
      for (const x of paying) {
        const { min, max } = goldBounds(x.pays!.goldRange ?? x.pays!.gold);
        expect(min, x.id).toBeLessThan(max);
        expect(x.says, x.id).toMatch(new RegExp(`^${min} to ${max} gold`));
      }
      const page = pageOf(s);
      const bar = `${o.inner.run.gold} gold`;
      // The run bar's own gold aside, every tooltip that says a sum of gold says a fight's pay.
      const tips = goldTips(page).filter((t) => t !== bar && /\d/.test(t));
      expect(tips.length, `act ${act}`).toBeGreaterThan(0);
      for (const t of tips) {
        expect(t, `act ${act}`).toMatch(/\b\d+ to \d+ gold/);
        expect(t.replaceAll(/\d+ to \d+ gold/g, ""), `act ${act}`).not.toMatch(/\d+ gold/);
        expect(t).not.toMatch(/about/i);
      }
      for (const l of o.legal) {
        const name = engine.name(o, l.key);
        if (l.action.t === "inner" && l.action.action.t === "travel" && name.includes("gold")) expect(name, l.key).toMatch(/\d+ to \d+ gold/);
      }
    }
  });

  it("promises nothing at the last act's boss, which wins the run and pays nothing (rule 102)", () => {
    const s = onAct(frame(FRAME.runElite), 3);
    const stops = engine.observe(s).inner.run.map!.stops;
    const boss = stops.find((x) => x.kind === LAST_STOP)!;
    expect(boss.says).toBe("");
    expect(boss.pays?.gold ?? 0).toBe(0);
    expect(goldTips(pageOf(s)).filter((t) => t.startsWith("Boss"))).toEqual([]);
    // An earlier act's boss still pays its range.
    const first = engine.observe(onAct(frame(FRAME.runElite), 1)).inner.run.map!.stops.find((x) => x.kind === LAST_STOP)!;
    expect(first.says).toMatch(/^95 to 105 gold/);
  });
});

/** A run from `n` by the sim's greedy player through the engine's bridge, to its first fight's reward; null where it lost that fight. */
function firstReward(n: number): { readonly before: number; readonly at: DelveState; readonly key: ActionKey; readonly after: DelveState } | null {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  let s = engine.newRun({ seed: n, difficulty: "regular", variant: null }, engine.profiles.fresh);
  let before = s.inner.run.gold;
  for (let i = 0; i < 400; i++) {
    if (s.inner.screen.screen === "over") return null;
    for (const key of player.next(s) as readonly ActionKey[]) {
      const r = engine.step(s, key);
      if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
      if (s.inner.screen.screen === "encounter" && r.state.inner.screen.screen === "reward") return { before, at: s, key, after: r.state };
      s = r.state;
      if (s.inner.screen.screen !== "encounter") before = s.inner.run.gold;
    }
  }
  throw new Error("no fight was won");
}

describe("a fight's gold after it (LN540)", () => {
  it("is the real sum on its reward, inside the plain fight's range, and not the same on every run", () => {
    const paid = new Set<number>();
    const won = [1, 2, 3, 4, 5, 6, 7].flatMap((n) => { const r = firstReward(n); return r === null ? [] : [{ n, ...r }]; });
    expect(won.length).toBeGreaterThanOrEqual(4);
    for (const { n, before, at, key, after } of won) {
      const sum = after.inner.run.gold - before;
      expect(sum, `seed ${n}`).toBeGreaterThanOrEqual(10);
      expect(sum, `seed ${n}`).toBeLessThanOrEqual(20);
      const page = pageOf(at, key);
      expect(page, `seed ${n}`).toContain(`data-won-gold="${sum}"`);
      // 2026-12-24, as asked: "The gold comes out of whoever falls last": he lies there, and what flies leaves from him (won.tsx).
      expect(page, `seed ${n}`).toMatch(/data-fell="delve_\w+"/);
      paid.add(sum);
    }
    expect(paid.size).toBeGreaterThan(1);
  });
});
