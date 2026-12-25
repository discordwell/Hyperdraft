// A page he leaves, while the step that leaves it is told: the page stands there still, and the run is on the next one.
// Every page of a stop and of a reward, by every kind of step off it, on a desk and on a phone.
//
// Regression (2026-12-23, both seen): as he went into a fight, the fight's actions stood over the plan as buttons, eleven
// reading PLAY; and with every action taken off such a page the Rest room had no bay left to paint, so MAKE THREE CARDS
// BETTER threw and the whole page was gone. A painting is made in an effect, which markup never runs, so it is made here
// as its page is drawn.

import type { ReactElement } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Action, GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, gameForRun, legalAction, legalActions, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, DesignBox, GameShape, Replayer, ReplayerDeps } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import type { BeastObs, BeastState, Model, Shape } from "../shape.tsx";
import type { Brush, Pen } from "../skin/brush.ts";
import { STOPS, stopBeats } from "../stops.ts";
import { route } from "../views.tsx";

/** A pen that draws nowhere: any call of it, or of what it makes, is taken. */
const nowhere: unknown = new Proxy(function () {}, { get: (_, name) => (name === Symbol.toPrimitive ? () => 0 : nowhere), apply: () => nowhere, construct: () => nowhere as object, set: () => true });
vi.stubGlobal("Path2D", nowhere);
vi.mock("../skin/painted.tsx", async () => {
  const { brush, DEEP_CELLS } = await vi.importActual<typeof import("../skin/brush.ts")>("../skin/brush.ts");
  return { Painted: (p: { readonly draw: (b: Brush, pen: Pen) => void }) => (p.draw(brush(nowhere as Pen, DEEP_CELLS), nowhere as Pen), null) };
});

/** A step in the middle of its telling, for good: the page has not come to its cut. */
function telling<G extends GameShape>(deps: ReplayerDeps<G>): Replayer<G> {
  let tells = false;
  return { ...fakeReplayer(deps), play: () => void (tells = true), busy: () => tells };
}

const obsOf = (s: GameState): BeastObs => client.engine.observe(s as BeastState);

/** The page a step is taken on, and what the step does. */
function kindOf(o: BeastObs, a: Action): string {
  const s = o.screen;
  const page = s.view === "reward" ? s.choice.choice : s.view === "study" ? (s.does ?? "upgrade") : s.view;
  return `${page}: ${a.t === "offDuty" ? a.what : a.t}`;
}

/** Every kind of step off a page between fights in the quick bot's runs of these seeds, healed at each step so they go on to the end: the first state it is taken from. */
function stepsOf(seeds: number): ReadonlyMap<string, { readonly state: GameState; readonly key: ActionKey }> {
  const found = new Map<string, { readonly state: GameState; readonly key: ActionKey }>();
  for (let n = 1; n <= seeds; n++) {
    const luck = rand(3);
    let s: GameState = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
    for (let i = 0; i < 4000 && s.screen.screen !== "over"; i++) {
      const g = gameForRun(game, s.run);
      if (s.screen.screen !== "encounter") {
        const o = obsOf(s);
        // The painted scene he is asked on has buttons of its own.
        if (o.run.onward === undefined) for (const l of o.legal) if (!found.has(kindOf(o, l.action))) found.set(kindOf(o, l.action), { state: s, key: l.key as unknown as ActionKey });
      }
      const r = step(g, s, greedyPolicy(luck, legalActions(g, s), s, g).action);
      if (!r.ok) throw new Error(`seed ${n}: the bot was refused`);
      s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
    }
  }
  return found;
}

const STEPS = stepsOf(8);

const FORMS = [[1728, 934], [844, 390]] as const;
function boxAt(w: number, h: number): DesignBox {
  const b = h < 500 ? boxFor({ w, h }, "phone") : boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box as DesignBox;
}

function storeOf(state: GameState, replayer: typeof telling): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer });
  store.loadFixture(structuredClone(state) as BeastState);
  return store;
}

const pageOf = (store: Store<Shape>, w: number, h: number): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(w, h) })));

describe("a page that leaves", () => {
  it("is each page of a stop and of a reward", () => {
    expect([...STEPS.keys()]).toEqual(expect.arrayContaining(["board: rest", "board: study", "board: travel", "card: takeCard", "card: skipCard", "prizeRelic: takeRelic", "eliteRelic: takeRelic", "bossRelic: leaveRelic", "fence: buyCard", "fence: buyRelic", "fence: removeCard", "fence: leaveFence", "upgrade: upgrade", "upgrade: finishStudy", "remove: removeCard"]));
  });

  it.each([...STEPS])("keeps its own controls and is drawn whole, %s", (_, { state, key }) => {
    const store = storeOf(state, telling);
    const draw = (page: (box: DesignBox) => ReactElement) =>
      FORMS.map(([w, h]) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, page(boxAt(w, h)))));
    const controls = () => FORMS.map(([w, h]) => [...pageOf(store, w, h).matchAll(/<button[^>]* data-action-key="([^"]*)"/g)].map((m) => m[1]!));
    const here = store.getSnapshot().model as Model, stood = controls();
    expect(stood.every((x) => x.length > 0)).toBe(true);
    expect(store.press(key)).toBeNull();
    const next = store.getSnapshot();
    expect(next.shown, "the page he leaves still stands").toBe(here.obs);
    expect(controls(), "it keeps its own controls and has none of the next page's").toEqual(stood);
    // What it puts over the page does not go by itself with the page. Regression (seen, 2026-12-23): GO ON stood over the
    // Rest room for the 0.3 s his sleep was told, and nobody could press it.
    const over = (s: Store<Shape>): string | null => client.views.over(s.getSnapshot().model as Model)?.name ?? null;
    const told = over(store), after = storeOf(state, fakeReplayer);
    expect(after.press(key)).toBeNull();
    after.settleNow();
    expect([null, over(after)]).toContain(told);
    // Whatever it is given to offer, the page he leaves is drawn.
    const at = route(here), { views } = client;
    const View = (at.view === "service" ? views.services[at.service] : views[at.view]) as Parameters<typeof createElement>[0];
    for (const legal of [[], here.legal, next.legal])
      for (const markup of draw((box) => createElement(View, { model: { ...(next.model as Model), shown: here.obs, legal }, send: () => {}, box } as never))) expect(markup.length).toBeGreaterThan(500);
  });
});

// As asked, 2026-12-23: he lies down, his health rises where it stands and one can read by how much, the room goes dark, and
// the plan comes by itself; a press on the way goes on at once.
describe("his sleep", () => {
  const { state, key } = STEPS.get("board: rest")!;
  const at = (hp: number): GameState => ({ ...state, run: { ...state.run, hp } });

  it("says in the Rest room what it healed, with nothing to press for it, and the plan comes by itself", () => {
    for (const [w, h] of FORMS) {
      const store = storeOf(at(20), telling);
      expect(store.press(key)).toBeNull();
      const { model, obs } = store.getSnapshot();
      const heals = obs!.run.hp - 20;
      expect(heals).toBeGreaterThan(0);
      expect(pageOf(store, w, h)).toContain(`data-heals="${heals}"`);
      expect([route(model as Model).view, client.views.over(model as Model)]).toEqual(["rest", null]);
      const after = storeOf(at(20), fakeReplayer);
      after.press(key);
      after.settleNow();
      expect([route(after.getSnapshot().model as Model).view, client.views.over(after.getSnapshot().model as Model)]).toEqual(["run", null]);
    }
  });

  it("is told by the step's own replay, so a press ends it: longer where there is a number to read, and not at all where nothing moves", () => {
    const long = (hp: number, level: "lively" | "off"): number | null => {
      const g = gameForRun(game, state.run), was = at(hp), r = step(g, was, legalAction(g, was, key as string)!.action, { events: true });
      if (!r.ok) throw new Error("he could not sleep");
      const told = cuesOf(r.events as never).map((cue) => stopBeats(cue as never, { before: obsOf(was), obs: obsOf(r.state), level }));
      if (told.every((x) => x === null)) return null;
      const beats = told.flatMap((x) => x ?? []);
      expect(beats).toContainEqual({ beat: "pace", rate: 1, press: "ends" });
      return beats.reduce((ms, b) => ms + (b.beat === "hold" ? b.ms : 0), 0);
    };
    const { lies, darkens, dark } = STOPS.sleeps;
    expect([long(20, "lively"), long(state.run.maxHp, "lively"), long(20, "off")]).toEqual([darkens + dark, lies + dark, null]);
  });
});
