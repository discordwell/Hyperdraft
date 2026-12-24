// An Unknown's picture answers the way she takes (client/answers.ts): every way that is offered has an answer drawn and told;
// it stands on the page of a way that ended the Unknown, lit, and not once he has gone back or where nothing moves. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/answers.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, legalActions, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, Settings } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { STOP } from "../../content/keys.ts";
import { UNKNOWN_WAYS, built } from "../../mechanics/fall/gang.ts";
import { deeds } from "../../skin/unknowns/deeds.ts";
import { unknownAlive } from "../../skin/unknowns/index.ts";
import client from "../index.tsx";
import type { PgObs, PgState, Shape } from "../shape.tsx";
import { unknownNow } from "../stops.tsx";

describe("each way of an Unknown", () => {
  // The boat is dealt to nobody, and no card is taken out of a deck whose cards can stay at home.
  const offered = Object.entries(UNKNOWN_WAYS).filter(([piece]) => piece !== "a1-boat").flatMap(([piece, ways]) => ways.flatMap((w, i) => (built(w) && w.gain.get !== "out" ? [{ piece, i }] : [])));
  it.each(offered)("$piece, $i, is answered in its picture within a second, and heard", ({ piece, i }) => {
    expect(unknownAlive(piece, "lively")!.html).toContain(`[data-deed="${i}"]`);
    expect(unknownAlive(piece, "light")!.html).toContain(`[data-deed="${i}"]`);
    expect(deeds[piece]?.[i]?.ms).toBeLessThanOrEqual(1000);
    expect(deeds[piece]![i]!.heard.length).toBeGreaterThan(0);
  });
});

/** A run that has just come to an Unknown one of whose ways is all there is to it, and that way's key. */
function atOne(): { readonly state: PgState; readonly key: string } {
  for (let n = 7; n < 60; n++) {
    const s = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" })), map = s.run.map!;
    const to = map.stops.find((x) => x.kind === STOP.unknown), from = to && map.stops.find((x) => x.to.includes(to.id));
    if (to === undefined || from === undefined) continue;
    Object.assign(map, { at: from.id, taken: [from.id] });
    Object.assign(s, { screen: { screen: "board" } });
    Object.assign(s.run, { day: from.row + 2, gold: 300, hp: s.run.maxHp - 20 });
    const go = legalActions(game, s).find((l) => l.action.t === "travel" && l.action.stop === to.id), r = go && step(game, s, go.action);
    if (!r?.ok) continue;
    const state = client.engine.pack!.enter!(r.state as GameState) as PgState;
    const way = unknownNow(client.engine.observe(state) as PgObs)?.ways.find((w) => w.sign?.gives.what === "catch" || w.sign?.gives.what === "health");
    if (way !== undefined) return { state, key: way.key as string };
  }
  throw new Error("no such Unknown");
}

const BOX = boxFor({ w: 1728, h: 934 }, "desk");
/** The page once she has taken it, before and after he has gone back. */
function taken(set: Partial<Settings>): { readonly page: string; readonly back: string } {
  const { state, key } = atOne();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings(set);
  store.loadFixture(state);
  store.settleNow();
  const draw = (): string => (BOX.ok ? renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: BOX.box }))) : "");
  expect(store.press(key as never)).toBeNull();
  store.settleNow();
  const page = draw();
  expect(store.send({ kind: "undo" })).toBeNull();
  store.settleNow();
  return { page, back: draw() };
}

describe("the slope after a way that was all", () => {
  it("has the picture over it, answering, and not once he has gone back", () => {
    const { page, back } = taken({});
    expect(page).toContain('data-region="run"');
    expect(page).toContain('data-region="deed"');
    expect(back).toContain('data-control="way"');
    expect(back).not.toContain('data-region="deed"');
  });
  it("is there at once where nothing moves", () => {
    expect(taken({ speed: "instant" }).page).not.toContain('data-region="deed"');
  });
});
