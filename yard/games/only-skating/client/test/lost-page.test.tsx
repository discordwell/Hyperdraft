// The page after a run lost (end.tsx): what it says of her run, who waits in the next one (next-up.tsx), and the whole road
// behind its map (road.tsx). From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/lost-page.test.tsx

import type { FunctionComponent } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, newRun, seed } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { RunLogBox } from "../../../../packages/shell/src/session/runlog.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import type { Best } from "../counted.ts";
import type { Walked } from "../diary.ts";
import { NEW_DIARY, diaryAfter } from "../diary.ts";
import { Dark, Keeps, footLay } from "../end.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { mapRoom } from "../map-over.tsx";
import { cornerSizes, underCorner } from "../margins.ts";
import { NextUp } from "../next-up.tsx";
import { sheetOf } from "../paper-map.tsx";
import { roadLay } from "../road.tsx";
import type { Shape, SkateState } from "../shape.tsx";
import { bossFoe } from "../stop-figure.tsx";
import type { Laid } from "../stood.ts";

/** Every page the tests know. */
const SIZES = [[1024, 768], [1280, 800], [1440, 900], [1728, 934], [1800, 900], [844, 390], [712, 300]] as const;
const boxOf = (w: number, h: number): DesignBox => {
  const fit = boxFor({ w, h }, h < 500 ? "phone" : "desk", h >= 500);
  if (!fit.ok) throw new Error(`${w} by ${h}: ${fit.reason}`);
  return fit.box;
};
const scripted = client.frames.scripted();
const LOST = scripted.find((f) => f.id === "ending-lost")!.save as SkateState;
/** Who stands at the end of a run's first act. */
const act1 = (state: GameState): CaseId => state.run.deal!.places[1]!.boss!;
/** A run that fell in `act`, with this written down of it. */
const fell = (act: number, best: Best | null, walked: readonly Walked[] = []): SkateState => ({ ...LOST, run: { ...LOST.run, act: act as 1 }, diary: { ...NEW_DIARY, best, walked } });
function storeOf(state: SkateState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return store;
}
const on = <P extends object>(store: Store<Shape>, box: DesignBox, what: FunctionComponent<P>, props: P) =>
  createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(what, props)));
const words = (html: string): string => html.replace(/<style.*?<\/style>/gs, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

describe("the page after a run lost", () => {
  const best: Best = { deals: 41_865, on: "The Receiver", of: 9000 };
  // Regression (a player's evening on Hard, 2026-12-24): a run lost at its last fight was told no number at all, and one won had its biggest landing large.
  it.each(SIZES)("says how much she landed, in every act and at %d by %d, and nothing of it where she never did", (w, h) => {
    const box = boxOf(w, h);
    for (const act of [1, 2, 3, 4]) {
      const page = renderToStaticMarkup(on(storeOf(fell(act, best)), box, Page, { box }));
      expect(words(page), `act ${act}`).toMatch(/You lost .*Your biggest landing: 41,865 on the Receiver/);
      expect(page.match(/data-region="biggest-landing"/g)).toHaveLength(1);
      expect(renderToStaticMarkup(on(storeOf(fell(act, null)), box, Page, { box }))).not.toContain("biggest-landing");
    }
  });
});

describe("the light on them", () => {
  // Regression (filmed, 2026-12-25): it ran by the browser's time and the picture under it by the page's, and as the page opened it lay on
  // the ground beside her and beside whoever had felled her.
  it("lies on her wherever the stage has drawn the picture on its way nearer, and moves by nothing else", async () => {
    const store = storeOf(LOST), box = boxOf(1728, 934), { w } = box.size, at = { feet: { x: 170, y: 400 }, height: 100 }, seen = { feet: { x: 195, y: 460 }, height: 115 }, part = { x: 5, y: 156, w: w / 2.2, h: box.size.h / 2.2 };
    let draws: (on: number) => void = () => expect.unreachable("nobody follows the stage");
    store.stageApi = { ready: async () => undefined, draw() {}, probe: () => expect.unreachable("nobody asks"), drawn: (does) => ((draws = does), () => {}) };
    const page = await mounted(on(store, box, Dark, { at: { her: at, him: null, part, last: { her: { ...seen, thrown: 0 }, him: null } } as unknown as Laid, box, now: true }));
    /** Where the light has her: on the page, and how large. */
    const lit = (): readonly number[] => {
      const { transform, animation } = page.styles("data-region")[0]!, [x, y, scale] = String(transform).match(/-?[\d.]+(?:e-?\d+)?/g)!.map(Number) as [number, number, number];
      expect(animation).toBeUndefined();
      return [(at.feet.x - part.x) * 2.2 * scale + x, (at.feet.y - part.y) * 2.2 * scale + y, at.height * 2.2 * scale];
    };
    const is = (what: readonly number[], x: number, y: number, high: number) => [x, y, high].forEach((n, i) => expect(what[i]).toBeCloseTo(n, 3));
    is(lit(), seen.feet.x, seen.feet.y, seen.height);
    draws(0.5);
    const half = lit();
    expect(half[2]).toBeGreaterThan(seen.height);
    expect(half[2]).toBeLessThan(2.2 * at.height);
    draws(1);
    is(lit(), (at.feet.x - part.x) * 2.2, (at.feet.y - part.y) * 2.2, 2.2 * at.height);
  });
});

describe("KEEP THIS RUN", () => {
  /** A run on Hard ridden to its end on a page that records it. */
  function ridden(): Store<Shape> {
    const storage = memoryStore(), runlog = new RunLogBox({ ns: client.ns, storage, url: null, transport: { post: () => Promise.resolve(200), beacon: () => true }, commit: null, now: () => 1, randomId: () => "0000-kept-0001", enabled: true });
    const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: fakeReplayer, runlog });
    store.setSettings({ speed: "instant" });
    store.newRun("hard", { seed: 3, intro: false });
    for (let i = 0; i < 60 && store.obs()!.screen.view !== "over"; i++) {
      store.settleNow();
      clock.advance(1_000);
      expect(store.press("endTurn:ride")).toBeNull();
    }
    store.settleNow();
    return store;
  }

  it("keeps the run at one press, and is then the way to its page", async () => {
    const store = ridden(), box = boxOf(1728, 934), page = await mounted(on(store, box, Keeps, { as: "lost", box }));
    expect(store.shelf.runs()).toEqual([]);
    await page.point("data-control", "keep-run");
    await page.click();
    const [run] = store.shelf.runs();
    expect(run).toMatchObject({ result: "lost", difficulty: "hard" });
    await page.point("data-control", "kept-open");
    await page.click();
    expect(store.getSnapshot().shell.drawer).toBe(`kept:${run!.runId}`);
  });

  it.each(SIZES)("lies clear of the page's words and of the corner's signs at %d by %d, on every last page", (w, h) => {
    const store = ridden(), box = boxOf(w, h), phone = box.form === "phone", corner = cornerSizes(box.size.w, phone);
    for (const as of ["lost", "beside", "won", "deals"] as const) {
      const style = /data-region="keeps" style="([^"]*)"/.exec(renderToStaticMarkup(on(store, box, Keeps, { as, box })))![1]!, px = (of: string): number => Number(new RegExp(`(?:^|;)${of}:([\\d.]+)(?:px)?(?:;|$)`).exec(style)?.[1] ?? NaN);
      const right = Number.isNaN(px("right")) ? px("left") + px("width") : box.size.w - px("right");
      expect(right, as).toBeLessThan(corner.x);
      // Boards laid out begin at the page's top, beside it; everything else begins under it.
      if (as === "deals") expect(right).toBeLessThan(box.size.w * 0.335);
      else expect(px("top") + px("height"), as).toBeLessThanOrEqual(underCorner(box.size.w, phone));
    }
  });
});

describe("whoever waits in the next run", () => {
  it.each(SIZES)("has room on the kerb at %d by %d, between her board and the ways on, with UNDO there too", (w, h) => {
    for (const lost of [true, false]) {
      const box = boxOf(w, h), { board, ways, edge } = footLay(box, lost);
      expect(board + ways + 2 * edge).toBeLessThanOrEqual(box.size.w);
      expect(board).toBeGreaterThanOrEqual(280);
    }
  });

  it("is on the page of a run lost, and is the one of the run that begins", async () => {
    const store = storeOf(LOST), box = boxOf(1728, 934);
    const page = await mounted(on(store, box, NextUp, { box, difficulty: "hard" }));
    const shown = page.of("span").filter((k) => k["data-region"] === "next-up").map((k) => k["data-case"]);
    store.newRun("hard", { intro: false });
    expect(shown).toEqual([store.obs()!.run.map!.stops.find((s) => s.kind === LAST_STOP)!.case]);
  });

  // What the page promises by showing him: the next run is another one.
  it("is never the one she has just fallen to, or gone past", () => {
    const bosses = new Set<CaseId>();
    for (let n = 1; n <= 60; n++) {
      const was = newRun(game, { seed: seed(n), difficulty: "hard", profile: NEW_PROFILE }), him = act1(was);
      const lost: GameState = { ...was, run: { ...was.run, closed: [him], lastEncounter: { case: him } as never }, screen: { screen: "over", result: "lost" } as never };
      const next = act1(newRun(game, { seed: seed(n + 900), difficulty: "hard", profile: engine.profiles.afterRun(NEW_PROFILE, lost as never, "lost") as never }));
      expect(next).not.toBe(him);
      expect(bossFoe(next), next).not.toBeNull();
      bosses.add(him);
    }
    expect(bosses.size).toBe(3);
  });
});

describe("the whole road behind the map of a run that has ended", () => {
  const stops = (act: number, n: number): Walked => ({ act, stops: Array.from({ length: n }, (_, i) => ({ id: `${act}:${i}`, kind: i === n - 1 ? LAST_STOP : "fight" })) });

  // Regression (the same evening): the map of a run lost in the Last Park had two stops on it, of the thirty she had come.
  it("is every act she came through, in order, each as she left it", () => {
    const run = newRun(game, { seed: seed(3), difficulty: "hard", profile: NEW_PROFILE }), at = (row: number) => run.run.map!.stops.filter((s) => s.row === row)[0]!.id;
    const first = { ...run, run: { ...run.run, map: { ...run.run.map!, at: at(2), path: [at(0), at(1), at(2)] } } } as GameState;
    const before = engine.observe(first as never), after = engine.observe({ ...first, run: { ...first.run, act: 2 } } as never);
    const step = (a: typeof before, b: typeof before) => diaryAfter({ key: "x", before: a, after: b, shown: [], chance: undefined } as never, NEW_DIARY).walked;
    expect(step(before, before)).toEqual([]);
    const walked = step(before, after)!;
    expect(walked.map((w) => w.act)).toEqual([1]);
    expect(walked[0]!.stops.at(-1)!.id).toBe(at(2));
  });

  it.each(SIZES)("has room for four acts of eleven stops at %d by %d, nobody on another's feet, under the signs at the corner or off the paper", (w, h) => {
    const phone = h < 500, room = mapRoom(boxOf(w, h)), sheet = sheetOf(room.w, room.h, phone), top = underCorner(room.w, phone) - sheet.y;
    for (const acts of [[stops(1, 11), stops(2, 3)], [stops(1, 11), stops(2, 11), stops(3, 11), stops(4, 2)]]) {
      const { lines, stop } = roadLay(acts, sheet.w, sheet.h, top, phone);
      expect(stop).toBeGreaterThan(phone ? 14 : 34);
      lines.forEach((l, i) => {
        l.stops.forEach((s, k) => {
          expect(s.x + s.size / 2).toBeLessThanOrEqual(sheet.w);
          if (k > 0) expect(s.x - l.stops[k - 1]!.x).toBeGreaterThanOrEqual(s.size);
        });
        // His head is under the signs at the corner, or under the line of whoever stands over him.
        const head = l.y - 1.5 * Math.max(...l.stops.map((s) => s.size));
        expect(head).toBeGreaterThanOrEqual(i === 0 ? top : lines[i - 1]!.y);
      });
      expect(lines.at(-1)!.y + stop * 0.3).toBeLessThanOrEqual(sheet.h);
    }
  });
});
