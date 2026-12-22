// The gang between fights (screens.json "Deck view"): the drawer the run bar opens says the sources the deck brings into a
// fight, which follow it (mechanics/fall/button.ts), over the deck by card.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, legalActions, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Clock, GameShape, Send } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { STOP } from "../../content/keys.ts";
import { GANG_DRAWER } from "../gang.tsx";
import client from "../index.tsx";
import type { PgObs, PgState, Shape } from "../shape.tsx";
import { sizesOf } from "../table.tsx";

const still: Clock = { now: () => 0, loop: () => undefined, frozen: () => true };

/** The client's state holding a pack's state (the engine's `pack.enter`: the draft proposed). */
function enter(s: GameState): PgState {
  const e = client.engine.pack?.enter;
  if (e === undefined) throw new Error("the engine enters no pack state");
  return e(s) as PgState;
}

/** A run of the first seed from 7 whose map has the kind, just come to the first stop of it. */
function atStop(kind: string): GameState {
  for (let n = 7; n < 40; n++) {
    const s = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" }));
    const map = s.run.map!;
    const to = map.stops.filter((x) => x.kind === kind).sort((a, b) => a.row - b.row)[0];
    const from = to === undefined ? undefined : map.stops.find((x) => x.to.includes(to.id));
    if (to === undefined || from === undefined) continue;
    Object.assign(map, { at: from.id, taken: [from.id] });
    Object.assign(s, { screen: { screen: "board" } });
    Object.assign(s.run, { day: from.row + 2, gold: 300 });
    const go = legalActions(game, s).find((l) => l.action.t === "travel" && l.action.stop === to.id);
    const r = go === undefined ? null : step(game, s, go.action);
    if (r !== null && r.ok) return r.state;
  }
  throw new Error(`no seed comes to a ${kind}`);
}

function storeAt(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: still, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(enter(state));
  return store;
}

/** The page drawn at a window's size, and the drawer open over it, as the shell's App lays them. */
function draw(store: Store<Shape>, size: readonly [number, number], form: "desk" | "phone" = "desk"): string {
  const b = boxFor({ w: size[0], h: size[1] }, form);
  if (!b.ok) throw new Error(`no box at ${size[0]} by ${size[1]}`);
  const snap = store.getSnapshot();
  const D = snap.shell.drawer === null ? undefined : client.views.drawers[snap.shell.drawer];
  const drawer = D === undefined ? null : createElement(D, { box: b.box, model: snap.model, send: store.send as Send<Shape> });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box }), drawer));
}

const obsOf = (store: Store<Shape>): PgObs => store.obs()!;
const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
/** Each opening tag that carries `name="value"`. */
const tagsWith = (markup: string, name: string, value: string): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => unescape(m[0])).filter((t) => t.includes(` ${name}="${value}"`));

describe("the gang between fights", () => {
  it("says the sources the deck brings in the module's words over its cards, nothing of them set by hand, and the page under it draws none", () => {
    const store = storeAt(atStop(STOP.shop));
    const { sources } = obsOf(store).gang!;
    expect(sources).not.toBe("");
    expect(unescape(draw(store, [1440, 900]))).not.toContain(sources);
    store.send({ kind: "drawer", open: GANG_DRAWER });
    const markup = unescape(draw(store, [1440, 900]));
    const drawer = markup.slice(markup.indexOf('data-region="gang-drawer"'));
    expect(drawer).toContain(sources);
    expect(drawer.indexOf(sources)).toBeLessThan(drawer.indexOf('data-zone="deck"'));
  });

  it("draws the deck's faces in the drawer no smaller than the hand's on a desk, where a source's words fit", () => {
    // Regression (the slice's integrator, 2026-12-20): at 96 by 134 Glow Source's words ran past its face (fill.spec).
    const store = storeAt(atStop(STOP.shop));
    store.send({ kind: "drawer", open: GANG_DRAWER });
    const b = boxFor({ w: 1024, h: 768 }, "desk");
    if (!b.ok) throw new Error("no desk box at 1024 by 768");
    const hand = sizesOf(b.box).card;
    const faces = tagsWith(draw(store, [1024, 768]), "data-card-zone", "deck");
    expect(faces.length).toBeGreaterThan(0);
    for (const t of faces) {
      const w = Number(/width:(\d+)px/.exec(t)?.[1]);
      const h = Number(/height:(\d+)px/.exec(t)?.[1]);
      expect(w, t).toBeGreaterThanOrEqual(hand.w);
      expect(h, t).toBeGreaterThanOrEqual(hand.h);
    }
  });
});
