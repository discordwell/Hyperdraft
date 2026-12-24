// The deck's page, which the run bar's gang item opens (deck.tsx): the player chooses there which of her cards go down.
// What would break in silence: a card on the page with no way to move it, a tap that is refused with no word of why, a
// page that moves cards in a fight, and the word of who went home told wrong or told too long.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, Clock, GameShape, Send } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { fresh, id, offered } from "../../test/helpers/run.ts";
import { Water } from "../../test/helpers/water.ts";
import { FALL } from "../../mechanics/types.ts";
import { faceOf } from "../cards.tsx";
import { DECK_WORDS, huntsAhead } from "../deck.tsx";
import { GANG_DRAWER } from "../drawers.ts";
import client from "../index.tsx";
import type { PgObs, PgState, Shape } from "../shape.tsx";
import { moveKey } from "../shape.tsx";

const still: Clock = { now: () => 0, loop: () => undefined, frozen: () => true };
const enter = (s: GameState): PgState => client.engine.pack!.enter!(s) as PgState;

function storeAt(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: still, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(enter(state));
  return store;
}
const obsOf = (store: Store<Shape>): PgObs => store.obs()!;
const act = (store: Store<Shape>, key: string): void => {
  expect(store.send({ kind: "act", key: key as ActionKey }), key).toBeNull();
};

type At = readonly [w: number, h: number, form: "desk" | "phone"];
const SIZES: readonly At[] = [
  [1728, 934, "desk"],
  [1024, 768, "desk"],
  [844, 390, "phone"],
];
/** The deck's page as the drawer draws it, in plain text's own marks. */
function page(store: Store<Shape>, [w, h, form]: At = SIZES[0]!): string {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const D = client.views.drawers[GANG_DRAWER]!;
  const drawer = createElement(D, { box: b.box, model: store.getSnapshot().model, send: store.send as Send<Shape> });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, drawer))).replaceAll("&#x27;", "'");
}
const row = (markup: string, which: "home" | "down"): number[] => {
  const at = markup.split(/(?=<div data-row=")/).find((x) => x.startsWith(`<div data-row="${which}"`))!;
  return [...at.matchAll(/data-deck-card="(\d+)"/g)].map((m) => Number(m[1])).sort((a, b) => a - b);
};
const homeOf = (o: PgObs): number[] => o.deck!.cards.filter((c) => c.home).map((c) => c.uid);

/** A run's first card taken, and one of those she is asked about sent home for it (stays.tsx): the act's least goes down. */
function taken(): Store<Shape> {
  const store = storeAt(offered(fresh(game), ["lanternfish"], ["glass-shrimp"]));
  act(store, `takeCard:${id("lanternfish")}`);
  act(store, moveKey(obsOf(store).deck!.asks[0]!.uid, "home"));
  return store;
}

describe("the deck's page", () => {
  it.each(SIZES)("draws every card of hers in its row with the key that moves it, at %i by %i (%s)", (...size) => {
    const store = taken();
    const o = obsOf(store);
    const markup = page(store, size);
    const hers = o.deck!.cards.filter((c) => c.stands !== "follows");
    expect(row(markup, "home")).toEqual(homeOf(o));
    expect(row(markup, "down")).toEqual(hers.filter((c) => !c.home).map((c) => c.uid));
    for (const s of o.gang!.settings) expect(markup).toContain(`data-action-key="${s.key}"`);
    expect(markup).toMatch(new RegExp(`data-words="least"[^>]*>≥${o.deck!.least}<`));
  });

  it("moves a card and back, and lets go of none below the least", () => {
    const store = taken();
    const [home] = homeOf(obsOf(store));
    const out = obsOf(store).deck!.cards.find((c) => !c.home && c.stands === "counts")!.uid;
    expect(store.send({ kind: "act", key: moveKey(out, "home") })).not.toBeNull();
    act(store, moveKey(home!, "down"));
    expect(homeOf(obsOf(store))).toEqual([]);
    act(store, moveKey(out, "home"));
    expect(homeOf(obsOf(store))).toEqual([out]);
  });

  it("only shows in a fight", () => {
    const s = fresh(game);
    const at = step(game, s, legalActions(game, s).find((l) => l.action.t === "travel")!.action);
    if (!at.ok || at.state.screen.screen !== "encounter") throw new Error("the first stop is no fight");
    const markup = page(storeAt(at.state));
    expect(markup).toContain("data-deck-card");
    expect(markup).not.toContain("data-action-key");
  });
});

describe("the word under the bar", () => {
  it("names the card she sent home for the one taken, over a pass, until she puts it back", () => {
    const store = taken();
    const [home] = homeOf(obsOf(store));
    const sent = () => obsOf(store).deck!.sent;
    expect(sent()).toEqual([home]);
    act(store, "skipCard");
    expect(sent()).toEqual([home]);
    act(store, moveKey(home!, "down"));
    expect(sent()).toEqual([]);
  });
});

describe("a card that grows for the run", () => {
  // Regression (the player of 2026-12-22): a hunt Greenland Shark won said nothing of what it grew, and among the deck's
  // top cards it read 3/5 where in the hand it was 5/7.
  it("is told under the bar as the hunt is won, and is as big on its card in the deck", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["greenland-shark"], health: 3 });
    const shark = w.follower("greenland-shark");
    const store = storeAt(w.state);
    const strike = obsOf(store).turn!.choices[shark.id]!.find((c) => c.order.kind === "s");
    if (strike?.key != null) act(store, strike.key);
    act(store, obsOf(store).turn!.end.key!);
    expect(obsOf(store).screen.view).toBe("reward");
    expect(store.getSnapshot().model.local.went).toMatchObject({ back: [], grew: [shark.card] });
    const card = obsOf(store).run.deck.find((c) => (c.uid as number) === shark.card)!;
    expect(faceOf(card, shark.card!).head!.body).toMatchObject({ power: 5, toughness: 7, powerIs: "more", toughnessIs: "more" });
  });

  it("is as big among the deck's top cards as in the hand", () => {
    const w = new Water({ hunt: "a1-shark", hand: ["feather-star"], deck: ["greenland-shark", "krill", "krill"] });
    const uid = Number(Object.entries(w.state.run.deck).find(([, c]) => c.card === id("greenland-shark"))![0]);
    Object.assign(w.state.run.mech![FALL] as object, { grown: { [uid]: 2 } });
    w.cast("feather-star");
    const { screen } = observe(game, w.state);
    const look = screen.view === "encounter" ? screen.pending : null;
    const seen = look?.choice === "scryPlace" ? look.revealed.find((c) => (c.uid as number) === uid) : undefined;
    expect(seen!.head).toMatch(/ 5\/7 follower, grown 2$/);
    expect(faceOf(seen!, uid).head!.body).toMatchObject({ power: 5, toughness: 7 });
  });
});

describe("who comes along for the last fight", () => {
  // Regression (a stranger, 2026-12-24): three little fish hung on her line after a hunt of Act 3, "nothing told me what or why".
  it("is told under the bar as the hunt is won that brings them, and not again after the next", () => {
    const won = (kit: readonly string[]): readonly string[] => {
      const w = new Water({ hunt: "a1-shark", floor: ["greenland-shark"], health: 3 });
      Object.assign(w.state.run.mech![FALL] as object, { kit });
      Object.assign(w.state.run, { act: 3 });
      const store = storeAt(w.state);
      const strike = obsOf(store).turn!.choices[w.follower("greenland-shark").id]!.find((c) => c.order.kind === "s");
      if (strike?.key != null) act(store, strike.key);
      act(store, obsOf(store).turn!.end.key!);
      expect(obsOf(store).screen.view).toBe("reward");
      return store.getSnapshot().model.local.went?.come ?? [];
    };
    expect(won([])).toEqual(["The First Ones There"]);
    expect(won(["kit-first"])).toEqual([]);
  });
});

describe("the next hunt", () => {
  const stop = (id: string, marks?: readonly string[]) => ({ id, kind: "fight", row: 0, col: 0, ...(marks === undefined ? {} : { marks }) });
  it("is the nearest the ways open now lead to, in the map's words", () => {
    const map = { at: "a", next: ["b", "c"], stops: [stop("a", ["stingers"]), stop("b"), stop("c"), stop("d", ["an eye"]), stop("e", ["long teeth"]), stop("f", ["scavengers"])], paths: [["a", "b"], ["a", "c"], ["b", "d"], ["c", "e"], ["d", "f"]] } as unknown as Parameters<typeof huntsAhead>[0];
    expect(huntsAhead(map)).toEqual(["an eye", "long teeth"]);
    expect(huntsAhead(undefined)).toEqual([]);
  });
});
