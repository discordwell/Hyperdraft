// The first lesson (lesson/waters.ts), played through the shell's own store as a player plays it: every order it leaves
// open ends its water, the wrong ones are seen to be wrong and asked again, and what the page points at is drawn. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/lesson.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NEW_PROFILE } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { opens, played, told } from "../../../../packages/shell/src/lesson/lead.ts";
import { lessonKey, playLesson } from "../../../../packages/shell/src/lesson/play.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { guideKey } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { boardOf, sameHunt } from "../board/board.ts";
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import { hadTheGuide } from "../lesson/had.ts";
import { leadsOn } from "../lesson/look.tsx";
import { lesson, waters } from "../lesson/waters.ts";
import type { PgState, Shape } from "../shape.tsx";
import { modelOf } from "./told.ts";

/** The lesson on a page, over a run that waits; `strict`, so a turn whose telling is not what came of it throws. */
function begun() {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  const run = engine.newRun({ seed: 7, difficulty: "regular", variant: null }, NEW_PROFILE as Shape["profile"]);
  store.loadFixture(run);
  playLesson(store as unknown as Store<GameShape>);
  const box = boxFor({ w: 1728, h: 934 }, "desk");
  if (!box.ok) throw new Error("no box");
  const said = () => store.lesson();
  return {
    said,
    run,
    store,
    /** Presses the open key that fits, and waits for what is said of it. */
    async does(key: RegExp) {
      const now = lesson.at(store.obs()!)!;
      const step = lesson.steps()[said()!.at]!;
      const l = engine.legal(store.obs()!).find((x) => key.test(x.key as string) && opens(step, now, lesson.order(x.key)!));
      if (l === undefined) throw new Error(`${key} is not open: ${said()!.text}`);
      store.send({ kind: "act", key: l.key });
      store.settleNow();
      await new Promise((r) => setTimeout(r, 0));
    },
    on: () => said()!.buttons.find((b) => b.is === "on")!.go(),
    html: () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box.box }, createElement(Fight, { ...store.getSnapshot(), send: store.send, box: box.box } as never)))),
  };
}

const END = /^endTurn:/;

describe("the first lesson", () => {
  it("ends each step by whatever is left open in it, and only a wrong end kills her", () => {
    const ends: Record<string, string[]> = {};
    for (const w of waters()) {
      const [seen, met] = [new Set<string>(), new Set<string>()];
      const walk = (s: PgState, done: readonly ActionKey[], was = s): void => {
        const now = lesson.at(engine.observe(s))!;
        if (played(w, now)) {
          const { good } = told(w, now);
          expect(now.obs.run.hp > 0, done.join()).toBe(good);
          const orders = (w.then.length === 0 ? s : was).draft!.orders.map((o) => `${o.follower}:${o.kind}`).sort();
          seen.add(good !== true ? "wrong" : [...done.filter((k) => k.includes(":ink:")).slice(-1).map((k) => k.replace(/.*:ink:c\d+/, "ink ")), ...orders].join(" "));
          return;
        }
        // However often a fish is sent about, a turn is what it is told as it ends.
        const id = JSON.stringify([s.inner.screen, s.draft]);
        if (met.has(id)) return;
        met.add(id);
        // The squids are all alike: each of hers tries to guard but one of them, and no two the same.
        const kin = boardOf(modelOf(s))!.kin.map((k) => k.uid);
        const open = engine.legal(now.obs).filter((l) => opens(w, now, lesson.order(l.key)!)).filter((l) => {
          const g = /^order:(\d+):g>(\d+)$/.exec(l.key);
          return g === null || kin[Number(g[1]) - 1] === Number(g[2]);
        });
        expect(open, done.join()).not.toHaveLength(0);
        for (const l of open) {
          const r = engine.step(s, l.key);
          if (!r.ok) throw new Error(r.reason);
          walk(r.state, [...done, l.key], s);
        }
      };
      walk(w.state.from!, []);
      ends[w.over] = [...seen].sort();
    }
    expect(ends).toEqual({
      Strike: ["1:s"],
      Guard: ["1:g", "wrong"],
      Feed: ["1:e"],
      Cards: ["1:e"],
      // Glow holds the squids off, and it takes them both; heat leaves the hunter to Bosun alone; a ghost more is not enough.
      Ink: ["ink g 1:s 2:s", "ink h 1:s", "ink h 1:s 2:e", "ink h 1:s 2:s", "ink h 1:s 2:w", "wrong"],
    });
  });

  it("points at what is still to be done, and at END TURN only where that is right", () => {
    for (const w of waters()) {
      let s = w.state.from!;
      const said: string[] = [];
      for (;;) {
        const now = lesson.at(engine.observe(s))!;
        const next = played(w, now) ? null : w.move(now);
        if (next === null || next === "end") {
          expect(next === "end" || w.over === "Feed", `${w.over}: ${said.join()}`).toBe(true);
          break;
        }
        said.push(next.to);
        const to = { strike: /^order:\d+:s$/, guard: /:g>/, food: /:e$/, water: /^play:/, maren: /:ink:/ }[next.to];
        const who = next.take === "card" ? "" : `order:${next.take.follower}:`;
        const l = engine.legal(now.obs).find((x) => x.key.startsWith(who) && to.test(x.key) && opens(w, now, lesson.order(x.key)!));
        const r = engine.step(s, l!.key);
        if (!r.ok) throw new Error(r.reason);
        s = r.state;
      }
      const end = engine.legal(engine.observe(s)).find((l) => END.test(l.key));
      const r = w.then.length === 0 ? null : engine.step(s, end!.key);
      if (r?.ok === true) expect(told(w, lesson.at(engine.observe(r.state))!).good, w.over).toBe(true);
    }
  });

  it("goes on in the hunt it is in, and only a new water is another hunt", () => {
    const boards = waters().map((w) => boardOf(modelOf(w.state.from!))!);
    expect(waters().slice(1).map((w, i) => [w.over, sameHunt(boards[i]!, boards[i + 1]!)])).toEqual(waters().slice(1).map((w) => [w.over, w.goesOn === true]));
  });

  it("asks a step again after a wrong move, goes on after a right one, and gives the run back", async () => {
    const at = begun();
    const way = async (sees: RegExp, ...keys: RegExp[]) => {
      expect(at.html()).toMatch(sees);
      for (const k of keys) await at.does(k);
      const { good } = at.said()!;
      at.on();
      return good;
    };
    const STRIKE = /data-drop="place:s"/, GUARD = /data-drop="place:g/, FOOD = /data-drop="place:e"/, CARD = /data-hand-card="\d+"/, INK = /data-region="ink"/;
    expect(await way(STRIKE, /:s$/, END)).toBe(true);
    expect(await way(GUARD, /:s$/, END)).toBe(false);
    expect(await way(GUARD, /:g>2$/, END)).toBe(true);
    expect(await way(FOOD, /:e$/)).toBe(true);
    expect(await way(CARD, /^play:/, /^play:/, END)).toBe(true);
    expect(await way(INK, /:ink:c\d+d$/, END)).toBe(false);
    expect(await way(INK, /:ink:c\d+g$/, /^order:1:s$/, /^order:2:s$/, END)).toBe(true);
    expect(at.said()).toBeNull();
    expect(at.store.obs()).toEqual(engine.observe(at.run));
  });

  it("leads from the title to the page where a run begins, and to the title where one is under way", () => {
    const kept = new Map<string, string>();
    const storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
    const after = (): string => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: createReplayer });
      const page = store as unknown as Store<GameShape>;
      playLesson(page);
      const off = leadsOn(page);
      store.lesson()!.buttons.find((b) => b.is === "skip")!.go();
      off();
      return store.getSnapshot().shell.screen;
    };
    expect(after()).toBe("newRun");
    new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: createReplayer }).newRun("regular", { intro: false });
    expect(after()).toBe("title");
  });

  it("is not for one who had the guide it took the place of", () => {
    const kept = new Map([[guideKey(client.ns), "3"]]);
    const storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
    hadTheGuide(client.ns, () => storage);
    expect([...kept.keys()]).toEqual([lessonKey(client.ns)]);
    kept.clear();
    hadTheGuide(client.ns, () => storage);
    expect(kept.size).toBe(0);
  });
});
