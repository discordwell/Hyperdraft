// The client template on a run travelled on a map (harness/scaffold/client; core run/map.ts): what the map's run gives a
// page beyond its stops and paths, drawn. The template plays the scaffold's pack here, so each test hands its views an
// observation as a map's run gives it; the map fixture's settled plan (games/stub-plan) draws the same through the
// browser (`pnpm gfx --game stub-plan`).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Frame, GameClient, GameShape } from "../src/game.ts";
import type { Model, Shape } from "../../../harness/scaffold/client/engine.tsx";
import { StoreContext } from "../src/app/context.tsx";
import { Store } from "../src/app/store.ts";
import { ManualClock, fakeReplayer } from "./fixture/replayer.ts";
import { boxAt } from "./helpers.ts";

type Observation = Shape["obs"];

const YARD = join(import.meta.dirname, "../../..");
const template = ((await import(/* @vite-ignore */ join(YARD, "harness/scaffold/client/index.tsx"))) as { readonly default: GameClient<Shape> }).default;

function newStore(): Store<Shape> {
  const store = new Store<Shape>({ game: template, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.newRun("regular", { seed: 1, mode: "fixture" });
  return store;
}

/** The page's observation as a map's run gives it, with `scenes` playing. */
function withScenes(o: Observation, scenes: NonNullable<NonNullable<Observation["run"]["map"]>["scenes"]>): Observation {
  return { ...o, run: { ...o.run, map: { stops: [], paths: [], kinds: {}, at: null, next: [], rows: 0, hidden: 0, scenes } } };
}

/** A view of the template's, rendered over the store at 1440 by 900. */
function draw(store: Store<Shape>, model: Model, View: (p: { box: ReturnType<typeof boxAt>; model: Model; send: (i: unknown) => void }) => unknown): string {
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(View as never, { box: boxAt(1440, 900), model, send: (i: unknown) => store.send(i as never) })));
}

describe("a scene the run plays as it comes to a row of its map", () => {
  // HP's "Not built", 2026-12-10: the core played the scene and the text game said it; the template drew nothing.
  it("is drawn over the page, one picture at a time, its lines by who says them, until the player goes on", () => {
    const store = newStore();
    const base = store.getSnapshot().model;
    const scenes = [
      { id: "call", panels: [{ panel: "scene/call", lines: [{ name: "The hero", says: "Everybody back in.", narrated: true as const }] }] },
      { id: "home", panels: [{ panel: "scene/home", lines: [{ name: "The porter", says: "This is home." }] }] },
    ];
    const model: Model = { ...base, shown: withScenes(base.shown ?? base.obs!, scenes) };
    const over = template.views.over(model);
    expect(over?.name).toBe("scene:1");
    const first = draw(store, model, over!.view as never);
    expect(first).toContain("Everybody back in.");
    expect(first).not.toContain("The hero");
    expect(first).toContain('data-region="scene"');
    expect(first).toContain('data-move-on="scene"');
    // The second picture, by who says it; past the last, the page is the player's.
    const second = template.views.over({ ...model, scene: 1 });
    expect(second?.name).toBe("scene:2");
    const drawn = draw(store, { ...model, scene: 1 }, second!.view as never);
    expect(drawn).toContain("The porter");
    expect(drawn).toContain("This is home.");
    expect(template.views.over({ ...model, scene: 2 })).toBeNull();
    // What the page's facts say the run plays: each scene, every line in it.
    expect(template.facts.scenes?.(model.shown!)).toEqual([
      { id: "call", lines: ["Everybody back in."] },
      { id: "home", lines: ["This is home."] },
    ]);
  });

  it("goes on a picture at each press, and starts again with the next step's scenes", () => {
    const store = newStore();
    expect(store.getSnapshot().model.scene).toBe(0);
    store.send({ kind: "local", msg: { t: "scene" } });
    expect(store.getSnapshot().model.scene).toBe(1);
    const l = store.getSnapshot().legal.find((x) => x.action.t === "endTurn")!;
    store.send({ kind: "act", key: l.key });
    expect(store.getSnapshot().model.scene).toBe(0);
  });

  it("draws none where the run plays none", () => {
    const store = newStore();
    expect(template.views.over(store.getSnapshot().model)).toBeNull();
    expect(template.facts.scenes?.(store.getSnapshot().obs!)).toEqual([]);
  });
});

describe("a relic offered, a prize's or a harder fight's", () => {
  // HP's "Not built", 2026-12-10: the template drew each relic as a button named TAKERELIC.
  it("is drawn as what it is: its picture, its name and what it does, the button that takes it; LEAVE beside", () => {
    const store = newStore();
    const base = store.getSnapshot().model;
    const o = base.obs!;
    const options = [
      { relic: "cup", name: "Tin Cup", text: "Heal 3 after each fight." },
      { relic: "keys", name: "Ring of Keys", text: "Start each fight with 4 Block." },
    ];
    const reward = { ...o, screen: { view: "reward", choice: { choice: "prizeRelic", options } } } as unknown as Observation;
    const legal = [
      { key: "takeRelic:cup", action: { t: "takeRelic", relic: "cup" } },
      { key: "takeRelic:keys", action: { t: "takeRelic", relic: "keys" } },
      { key: "leaveRelic", action: { t: "leaveRelic" } },
    ] as unknown as Model["legal"];
    const model: Model = { ...base, obs: reward, shown: reward, legal };
    expect(template.views.route(model, base.shell)).toEqual({ view: "reward" });
    const html = draw(store, model, template.views.reward as never);
    expect(html).not.toContain("TAKERELIC");
    for (const r of options) {
      expect(html).toContain(r.name);
      expect(html).toContain(`data-offer="relic/${r.relic}"`);
      // Its words as rules text, the game's keywords marked in them as on a card (ask beast T7-trophy-keywords, harness
      // unit HT): read with the marks taken out, and a keyword's number joined to it by a space a line never breaks at
      // read as a space (ask T7-keyword-break).
      const rules = [...html.matchAll(/data-words="rules"[^>]*>(.*?)<\/span><\/button>/g)].map((m) => m[1]!.replace(/<[^>]+>/g, "").replace(/\u00a0/g, " "));
      expect(rules).toContain(r.text);
      // Each is the control that takes it (its key is legal in the page's store only; here its words say it).
      expect(html).toMatch(new RegExp(`data-tip="Take ${r.name}"[^>]*data-move-on="relic"`));
      expect(html).toContain(`data-art="relic/${r.relic}"`);
    }
    expect(html).toMatch(/data-move-on="leave"[^>]*>(?:<[^>]+>)*LEAVE/);
  });

  it("stands in the run bar once taken, its picture saying its name and what it does", () => {
    const store = newStore();
    const base = store.getSnapshot().model;
    const o = base.obs!;
    const held = { ...o, run: { ...o.run, relics: [{ relic: "cup", name: "Tin Cup", text: "Heal 3 after each fight." }] } } as unknown as Observation;
    const html = draw(store, { ...base, obs: held, shown: held }, template.views.fight as never);
    expect(html).toMatch(/data-tip="Tin Cup"[^>]*aria-label="Tin Cup"|aria-label="Tin Cup"[^>]*data-tip="Tin Cup"/);
    expect(html).toContain('data-held="relic/cup"');
  });
});

describe("a game that fills the template's dress", () => {
  // Found building a client from the template by the slice stage's recipe (HR-B, 2026-12-10): a copy that filled DRESS
  // in its dress.tsx, as the recipe says, got dressed pages and no frame: index.tsx never handed the window to the
  // shell, so no page was drawn round it, the stage was not clipped to it and the introduction stood outside it.
  it("hands its window to the shell with its dressed pages", async () => {
    // Typed here: the template's own project resolves its React, the shell's does not reach it.
    type Dressing = { readonly frame: Frame; bar(o: never): { readonly items: readonly never[] } };
    const { clientWith } = (await import(/* @vite-ignore */ join(YARD, "harness/scaffold/client/index.tsx"))) as { readonly clientWith: (dress: Dressing | null) => GameClient<Shape> };
    const dress = { frame: { window: () => ({ x: 8, y: 64, w: 1000, h: 700 }), radius: 14 }, bar: () => ({ items: [] }) };
    const dressed = clientWith(dress);
    expect(dressed.frame).toBe(dress.frame);
    expect(dressed.views).not.toBe(template.views);
    expect(clientWith(null).frame).toBeUndefined();
    expect(template.frame).toBeUndefined();
  });
});
