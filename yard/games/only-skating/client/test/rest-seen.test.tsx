// A Rest on the zine's map, and the rest seen (ask beast T7-rest-seen: a rest the run went straight on from opened the
// next fight with no word of it). A Rest's stop waits on a choice (core run/map.ts `choosingAt`: its legal acts are
// `offDuty`, rest or fix), drawn on a page of its own with both choices and the gods' offer as controls; a rest taken on
// the map is seen in the run bar and the map stays the page; a heal before a fight began in the same step stands over
// that fight until it is pressed. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/rest-seen.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameEvent, GameState, Observation } from "../../../../packages/core/src/index.ts";
import { legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import type { Committed, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { renderState } from "../../../../harness/checks/page/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import type { Model, Shape, SkateObs } from "../shape.tsx";
import { offerOf } from "../shape.tsx";
import { healedBefore, slice } from "../slice.tsx";
import { route } from "../views.tsx";

type Legal = ReturnType<typeof legalActions>[number];

/** Plays a new run by the greedy player (a `prefer`red act first) to the first state `want` holds, her health kept full. */
function playTo(n: number, want: (s: GameState, o: Observation) => boolean, prefer: (l: Legal, o: Observation) => boolean = () => false): GameState {
  const r = rand(n);
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 3000; i++) {
    const o = observe(game, s);
    if (want(s, o)) return s;
    const legal = legalActions(game, s);
    const pick = legal.find((l) => prefer(l, o)) ?? greedyPolicy(r, legal, s, game);
    const out = step(game, s, pick.action, { events: false });
    if (!out.ok) break;
    s = { ...out.state, run: { ...out.state.run, hp: out.state.run.maxHp } };
  }
  throw new Error("the run never came to the state asked for");
}

const tagsWith = (markup: string, attrs: Readonly<Record<string, string>>): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => t.includes(`${k}="${v}"`)));

/** Goes on toward a Rest: travel to one where it is open. */
const toRest = (l: Legal, o: Observation): boolean => l.action.t === "travel" && o.run.map?.stops.find((s) => s.id === (l.action as { readonly stop: string }).stop)?.kind === "rest";

/** A Rest's choice, rest or fix, at the first Rest the run comes to, her health short of full so a rest heals. */
const atRest: GameState = (() => {
  const s = playTo(3, (_, o) => o.screen.view === "board" && o.legal.some((l) => l.action.t === "offDuty"), toRest);
  return { ...s, run: { ...s.run, hp: s.run.maxHp - 30 } };
})();

const offDuty = (o: Observation, what: "rest" | "study") => o.legal.find((l) => l.action.t === "offDuty" && l.action.what === what)!;

const heal = (n: number): GameEvent => ({ e: "hp", unit: { unit: "player" }, delta: n, after: 50 + n, cause: "heal" }) as GameEvent;
const started = { e: "encounterStarted" } as unknown as GameEvent;

/** A model of the page at `o`, with a rest just taken. */
const modelAt = (o: SkateObs, rest: { readonly heal: number } | null, legal: Model["legal"] = []): Model => ({ obs: o, shown: o, view: null, legal, aim: null, rest, scene: 0, shell: { settings: { motion: "lively" } } as never });
const legalOf = (o: Observation): Model["legal"] => o.legal.map((l) => ({ key: l.key as never, action: l.action }));

describe("a Rest on the map", () => {
  // Regression (T7 r1, the pages unit): the client template routed a map's Rest to the run page, which draws the map's
  // stops and nothing else, so rest and fix had no control and a player stood at the Rest with no way on.
  it("is a page of its own, with rest, fix and the gods' offer each a control", () => {
    const o = observe(game, atRest);
    expect(route(modelAt(client.engine.observe(atRest), null, legalOf(o)))).toEqual({ view: "rest" });
    expect(o.legal.filter((l) => l.action.t === "offDuty").map((l) => (l.action.t === "offDuty" ? l.action.what : "")).sort()).toEqual(["rest", "study"]);
    expect(offerOf(o).length).toBeGreaterThan(0);
    for (const size of [
      [1440, 900],
      [1024, 768],
    ] as const) {
      const html = renderState(client, atRest, size);
      for (const l of o.legal) expect(tagsWith(html, { "data-action-key": l.key as string }), `${size.join("x")}: ${l.key as string}`).toHaveLength(1);
    }
  });

  it("says what a rest gives back as the engine's step gives it", () => {
    const o = observe(game, atRest);
    const rest = offDuty(o, "rest");
    const healN = o.screen.view === "board" ? o.screen.restHeals : 0;
    expect(healN).toBeGreaterThan(0);
    const html = renderState(client, atRest, [1024, 768]);
    expect(tagsWith(html, { "data-says": "gains", "data-says-n": String(healN), "data-says-on": encodeURIComponent(rest.key as string) })).toHaveLength(1);
    const after = step(game, atRest, rest.action, { events: false });
    if (!after.ok) throw new Error("the rest was refused");
    expect(after.state.run.hp - atRest.run.hp).toBe(healN);
  });

  it("is seen in the run bar once taken, and the map stays the page", () => {
    const out = step(game, atRest, offDuty(observe(game, atRest), "rest").action, { events: false });
    if (!out.ok) throw new Error("the rest was refused");
    const o = client.engine.observe(out.state);
    const model = modelAt(o, { heal: 21 }, legalOf(o));
    expect(route(model)).toEqual({ view: "run" });
    expect(client.views.over(model)).toBeNull();
    const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: { now: () => 0, loop: () => undefined, frozen: () => true }, storage: null, replayer: createReplayer });
    store.loadFixture(out.state);
    const b = boxFor({ w: 1024, h: 768 });
    if (!b.ok) throw new Error("no box at 1024 by 768");
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(client.views.run, { box: b.box, model, send: () => undefined })));
    expect(html).toMatch(/data-region="rested"[^>]*>[\s\S]*?\+21/);
    expect(html).toContain('data-region="map"');
  });
});

describe("a rest the run went straight on from", () => {
  it("is what the step healed before its fight began, and nothing for a heal inside the fight or none", () => {
    expect(healedBefore([heal(12), started, heal(3)])).toBe(12);
    expect(healedBefore([{ block: "day", label: "", children: [heal(5), heal(2)] }, started])).toBe(7);
    expect(healedBefore([started, heal(3)])).toBeNull();
    expect(healedBefore([])).toBeNull();
  });

  // Regression (2026-12-22): once passing a card paid 2 health, the page said "You rest. Go on." after each pass.
  it("is not what passing a card paid", () => {
    const fight = client.engine.observe(playTo(7, (_, o) => o.screen.view === "encounter"));
    const reward = { ...fight, screen: { view: "reward", choice: { choice: "card", options: [], take: null, pass: { health: 2, gold: 5 } } } } as unknown as Observation;
    const passed = { key: "skipCard", action: { t: "skipCard" }, before: { ...reward, legal: [] }, after: fight, shown: [heal(2), started], lines: [], ended: null } as unknown as Parameters<NonNullable<typeof slice.onStep>>[0];
    expect(slice.onStep!(passed, slice.init()).rest).toBeNull();
  });

  it("stands over the fight the run came to, and goes when pressed", () => {
    const fight = client.engine.observe(playTo(7, (_, o) => o.screen.view === "encounter"));
    const board = { ...fight, screen: { view: "board" } } as unknown as Observation;
    const committed = { key: "travel:x", action: { t: "travel", stop: "x" }, before: { ...board, legal: [] }, after: fight, shown: [heal(12), started], lines: [], ended: null } as unknown as Committed<Shape>;
    const local = slice.onStep!(committed, slice.init());
    expect(local.rest).toEqual({ heal: 12 });
    const model = modelAt(fight, local.rest);
    expect(client.views.over(model)?.name).toBe("rested");
    const seen = slice.update(local, { t: "restSeen" }, fight);
    expect(client.views.over({ ...model, rest: seen.rest })).toBeNull();
  });
});
