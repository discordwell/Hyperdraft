// "A LOST RUN REWINDS: the picture stops at the blow that felled him, the tape runs back through this run's stops in two
// seconds and halts at the first cage, and SHOOT IT AGAIN goes on from there." (Asked for in these words, 2026-12-23;
// rewind.tsx, run-tape.ts.)
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/rewind.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape, MotionSetting, Speed } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { type TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { CAGE } from "../../mechanics/types.ts";
import { look } from "../art.tsx";
import client from "../index.tsx";
import { stageScene } from "../room-behind.tsx";
import { tapeTimes } from "../run-tape.ts";
import type { BeastObs, KeptPlan, Shape } from "../shape.tsx";
import { HERO } from "../shape.tsx";
import { endingLines, route } from "../views.tsx";
import { script } from "./scripted.ts";

const DESK = boxOf(1728, 934), PHONE = boxOf(844, 390, "phone");
function boxOf(w: number, h: number, form: "desk" | "phone" = "desk"): DesignBox {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
}
const frames = script(null).frames;
/** A frame's run, with one cell in his block. */
function saved(id: string): GameState {
  const state = structuredClone(frames.find((x) => x.id === id)!.save) as GameState;
  const mech = { ...state.run.mech, [CAGE]: { ...(state.run.mech?.[CAGE] as object), cells: [{ heads: 1, kinds: ["beast_moth"], classes: [], row: 1, hundred: false }] } } as NonNullable<typeof state.run.mech>;
  return { ...state, run: { ...state.run, mech } };
}

/** A fight's state played on, with one health left, until something fells him. */
function fell(state: GameState, settings: { readonly speed: Speed; readonly motion?: MotionSetting } = { speed: "normal", motion: "full" }): Store<Shape> {
  state.run.hp = 1;
  const store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings(settings);
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  for (let i = 0; i < 20 && store.obs()!.screen.view === "encounter"; i++) {
    const legal = store.obs()!.legal, end = legal.find((l) => l.key === "endTurn:press") ?? legal[0]!;
    expect(store.send({ kind: "act", key: end.key as never })).toBeNull();
    store.settleNow();
  }
  expect(store.obs()!.screen).toMatchObject({ view: "over", result: "lost" });
  return store;
}
const modelOf = (store: Store<Shape>) => store.getSnapshot().model;
const pageOf = (store: Store<Shape>, box = DESK): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
const controls = (markup: string): readonly string[] => [...markup.slice(markup.indexOf('data-region="scene"')).matchAll(/data-control="([^"]+)"/g)].map((x) => x[1]!);

const stop = (row: number, kind: string, name?: string, been: "taken" | "passed" = "taken") => ({ id: `${row}${been}`, kind, row, col: 0, been, ...(name === undefined ? {} : { name }) });
const plan = (act: number, ...stops: ReturnType<typeof stop>[]): KeptPlan => ({ act, map: { stops, paths: [], kinds: {}, at: null } });

describe("how the tape runs", () => {
  it("takes two seconds for a whole run at Normal, less for a short one, and a third of that at Fast", () => {
    expect(tapeTimes(34, "normal").runs).toBe(2000);
    expect(tapeTimes(3, "normal").runs).toBeLessThan(1000);
    for (const n of [0, 3, 34]) expect(tapeTimes(n, "fast").runs).toBeCloseTo(tapeTimes(n, "normal").runs / 3);
  });
});

describe("a lost run's ending", () => {
  const LOST = "encounter-beast_a3_dogs";

  // Regression (2026-12-24): at the largest text the last lines of his report lay under the ways on, at every size of page.
  const picturesOf = (box: typeof DESK) => {
    const store = fell(saved(LOST), { speed: "instant" });
    return (text: TextSize) => {
      store.setSettings({ text });
      const page = pageOf(store, box);
      return { page, h: Number(/data-region="scene-picture" style="[^"]*height:([\d.]+)px/.exec(page)![1]) };
    };
  };

  // Regression (2026-12-23): a run opens in one of three rooms, and every tape halted in the one a player's first run opens
  // in. SHOOT IT AGAIN then goes on in the next of them.
  for (const [name, box] of [["desk", DESK], ["phone", PHONE]] as const)
    it(`halts in the very room that run opened in: ${name}`, () => {
      const { coldOpens } = game.content.acts[0], rooms = new Set<string>();
      for (const room of coldOpens) {
        const profile = { ...NEW_PROFILE, runsPlayed: 1, coldOpensSeen: coldOpens.filter((c) => c !== room) };
        const run = client.engine.newRun({ seed: 7, difficulty: "regular", variant: null }, profile);
        expect(run.screen).toMatchObject({ screen: "encounter", enc: { caseId: room } });
        const store = fell(structuredClone(run) as GameState, { speed: "instant" });
        const { quiet, ...halted } = stageScene(modelOf(store), box, "ending")!;
        expect(quiet).toEqual({ alive: [HERO] });
        store.loadFixture(run);
        const opens = stageScene(modelOf(store), box)!;
        // He is alone there: who runs in, who waits and who lies dead on the floor is another in every run. And he sits on that floor, till the next run has him up.
        expect(JSON.parse(JSON.stringify({ ...opens, figures: opens.figures.filter((f) => f.id === HERO), won: "sits" }))).toEqual(JSON.parse(JSON.stringify(halted)));
        rooms.add(halted.backdrop);
      }
      expect(rooms.size).toBe(coldOpens.length);
    });

  it("halts there in a later act too, by the plan of the first", () => {
    const m = modelOf(fell(saved(LOST), { speed: "instant" })), { coldOpens } = game.content.acts[0];
    const halts = (first: string) => stageScene({ ...m, plans: [plan(1, stop(0, "open", first))] }, DESK, "ending")!.backdrop;
    expect(coldOpens.map((c) => halts(game.content.cases[c]!.name))).toEqual(coldOpens.map((c) => look.backdrop(c)));
  });

  it("says every word it said and has every way on it had, on both its pages, at the desk and on a phone", () => {
    for (const box of [DESK, PHONE]) {
      const store = fell(saved(LOST));
      const page = pageOf(store, box);
      for (const l of endingLines(false)) expect(page).toContain(l.text);
      expect(controls(page)).toEqual(["ending-continue", "again"]);
      expect(store.send({ kind: "local", msg: { t: "scene" } })).toBeNull();
      const next = controls(pageOf(store, box));
      expect(next.at(-1)).toBe("again");
      expect(next).toContain("to-title");
    }
  });

  // As asked, 2026-12-23: a press on the place where SHOOT IT AGAIN is about to stand counts from the blow that felled him on, and never before it.
  it("offers SHOOT IT AGAIN from the blow that felled him on", () => {
    const store = fell(saved(LOST)), m = modelOf(store), ahead = client.views.ahead!, health = (hp: number) => ({ ...m, view: { ...m.view!, hp } });
    expect(ahead(health(1))).toBeNull();
    expect(ahead(health(0))).toBe("again");
    expect(ahead(m)).toBe("again");
    for (const box of [DESK, PHONE]) expect(controls(pageOf(store, box))).toContain("again");
    expect(ahead({ ...health(0), lost: null }), "a run that goes on").toBeNull();
  });

  it("leaves a won run's ending alone", () => {
    const m = modelOf(fell(saved(LOST)));
    const won = { ...m, lost: null, obs: { ...m.obs!, screen: { ...m.obs!.screen, result: "won" } } as BeastObs, shown: { ...m.shown!, screen: { ...m.shown!.screen, result: "won" } } as BeastObs };
    expect(route(won)).toEqual({ view: "ending" });
    expect(stageScene(won, DESK, "ending")).toBeNull();
  });
});
