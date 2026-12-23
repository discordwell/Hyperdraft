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
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import { hadTheGuide } from "../lesson/had.ts";
import { lesson, waters } from "../lesson/waters.ts";
import type { PgState, Shape } from "../shape.tsx";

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
  it("ends each water by whatever is left open in it, and only a wrong end kills her", () => {
    const ends: Record<string, string[]> = {};
    for (const w of waters()) {
      const seen = new Set<string>();
      const walk = (s: PgState, done: readonly ActionKey[]): void => {
        const now = lesson.at(engine.observe(s))!;
        if (played(w, now)) {
          const { good } = told(w, now);
          expect(now.obs.run.hp > 0, done.join()).toBe(good);
          seen.add(`${done.filter((k) => !END.test(k)).at(-1)} ${good ? "right" : "wrong"}`);
          return;
        }
        const open = engine.legal(now.obs).filter((l) => opens(w, now, lesson.order(l.key)!));
        expect(open, done.join()).not.toHaveLength(0);
        for (const l of open) {
          if (done.includes(l.key)) continue;
          const r = engine.step(s, l.key);
          if (!r.ok) throw new Error(r.reason);
          walk(r.state, [...done, l.key]);
        }
      };
      walk(w.state.from!, []);
      ends[w.over] = [...seen].sort();
    }
    expect(ends).toEqual({
      Strike: ["order:1:s right"],
      Guard: ["order:1:g>h right", "order:1:s wrong"],
      Cards: ["play:2 right"],
      Ink: ["mech:fall:ink:c1 right", "play:1 wrong"],
    });
  });

  it("asks a water again after a wrong move, goes on after a right one, and gives the run back", async () => {
    const at = begun();
    const way = async (sees: RegExp, ...keys: RegExp[]) => {
      expect(at.html()).toMatch(sees);
      for (const k of keys) await at.does(k);
      const { good } = at.said()!;
      at.on();
      return good;
    };
    const STRIKE = /data-drop="place:s"/, GUARD = /data-drop="place:g/, CARD = /data-hand-card="\d+"/, INK = /data-region="ink"/;
    expect(await way(STRIKE, /:s$/, END)).toBe(true);
    expect(await way(GUARD, /:s$/, END)).toBe(false);
    expect(await way(GUARD, /:g>h$/, END)).toBe(true);
    expect(await way(CARD, /^play:/, /^play:/)).toBe(true);
    expect(await way(INK, /^play:/, END)).toBe(false);
    expect(await way(INK, /:ink:/, END)).toBe(true);
    expect(at.said()).toBeNull();
    expect(at.store.obs()).toEqual(engine.observe(at.run));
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
