// What is begun and has not happened is not counted: with a card up that still asks, or an ink that wants a card, a colour or a
// place, END TURN and the turn's sum say what the turn comes to without it, YOU WIN stands in pencil, and the first press on END
// TURN says so and ends nothing. Regression (a stranger, 2026-12-24, on a boss's sixth turn): four cards lay in the ink and YOU
// WIN stood there, the ink asked whose places its ghosts take and nobody saw it; END TURN gave all four back without a word,
// and every strike landed. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/unmade.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { Water } from "../../test/helpers/water.ts";
import { live } from "../board/live.ts";
import { engine } from "../engine.tsx";
import { Fight, fightKeys } from "../fight.tsx";
import client from "../index.tsx";
import { namesOf, placesAsked } from "../play.ts";
import type { InkCard, PgState, Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { ASKING, busyTurn, fallView, holding } from "./held.ts";

beforeEach(() => vi.stubGlobal("requestAnimationFrame", () => 0));
afterEach(() => (handNow.set(null), vi.unstubAllGlobals()));

function storeOf(s: PgState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}
const SIZES = [{ w: 1728, h: 934 }, { w: 844, h: 390 }] as const;
function drawn(store: Store<Shape>, size: (typeof SIZES)[number] = SIZES[0]): string {
  const b = boxFor(size, size.w < 1000 ? "phone" : "desk");
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: store.getSnapshot().model, send: () => null, box: b.box })));
}
/** What the turn is said to come to: by END TURN, and by the sum over it. */
const said = (html: string) => ({ sum: /data-verdict="(wins|dies)" role/.exec(html)?.[1] ?? null, button: /data-control="end-turn"[\s\S]*?<\/button>|data-control="end-turn"[\s\S]*?data-words="end-turn"[\s\S]*?<\/span>/.exec(html)?.[0].replace(/id="[^"]*"/g, "") ?? null, pencil: /data-pencil="(\w*)"/.exec(html)?.[1] ?? null });
/** END TURN by its key, and whether the turn ended. */
function press(store: Store<Shape>): boolean {
  let ended = false;
  fightKeys!({ key: "e", ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent, store.getSnapshot().model, (x) => (x.kind === "act" ? void (ended = true) : store.send(x)) as never);
  return ended;
}
const stateOf = (w: Water): PgState => ({ inner: w.state, draft: NO_DRAFT, spending: false });
const up = (store: Store<Shape>, uid: number, marked: readonly string[] = []): void => {
  store.send({ kind: "local", msg: { t: "hand", card: uid } });
  handNow.set({ uid, by: "up", over: null, key: null, marked });
};

describe("a card that is up and still asks", () => {
  const start = busyTurn(engine);
  it.each(ASKING)("%s changes nothing END TURN says, and the first press on it ends nothing", (id) => {
    for (const tier of [0, 1]) {
      const { s, uid } = holding(start, id, tier);
      const rest = said(drawn(storeOf(s)));
      expect(rest.button, "the page has END TURN").not.toBeNull();
      const names = namesOf(fallView(engine, s).hand.find((x) => x.card === uid)!);
      for (const marked of names.length === 0 ? [[]] : [[], [names[0]!]]) {
        const store = storeOf(s);
        up(store, uid, marked);
        const { sum, button } = said(drawn(store));
        expect({ sum, button }, `${id} with ${marked.length} named`).toEqual({ sum: rest.sum, button: rest.button });
        if (marked.length === 0) continue;
        expect(press(store), "the first press").toBe(false);
        expect(store.getSnapshot().model.local.hand, "it is still up").toBe(uid);
        expect(drawn(store)).toContain("not played yet.");
        expect(press(store), "the second").toBe(true);
        handNow.set(null);
      }
      handNow.set(null);
    }
  });
});

describe("a card that is up and was told nothing", () => {
  it("is only read, unless it was let go in the open water: then END TURN says it has not been played", () => {
    const s = stateOf(new Water({ hunt: "a1-shark", hand: ["nip"] }));
    const { card } = mechOf(engine.observe(s))!.fall.hand[0]!;
    for (const tried of [null, card]) {
      const store = storeOf(s);
      up(store, card);
      live.tried = tried;
      expect(press(store)).toBe(tried === null);
      expect(drawn(store).includes("Nip is not played yet.")).toBe(tried !== null);
      expect(live.tried).toBe(tried);
      handNow.set(null);
    }
    live.tried = null;
  });
});

describe("an ink that still wants something", () => {
  /** The shark falls to one Heat; her floor is full; this ink takes two. */
  const s = stateOf(new Water({ hunt: "a1-shark", health: 2, hand: ["nip", "scraps", "krill"], floor: ["grouper", "grouper", "grouper", "grouper", "grouper", "grouper"], fight: { inks: 1 } }));
  const fall = mechOf(engine.observe(s))!.fall;
  const [nip] = fall.hand.map((h) => h.card);
  const open = fall.hand.find((h) => h.card !== nip && h.clouds.length === 0)!.card;
  const STATES: readonly (readonly [string, readonly InkCard[]])[] = [
    ["a card", [{ card: nip!, colour: "heat" }]],
    ["a colour", [{ card: nip!, colour: "heat" }, { card: open }]],
    ["a place for its ghost", [{ card: nip!, colour: "heat" }, { card: open, colour: "drift" }]],
  ];

  it("is these three", () => {
    expect(fall.ink.takes).toBe(2);
    expect(placesAsked(fall, STATES[2]![1]).more).toBeGreaterThan(0);
  });

  it.each(STATES)("wants %s: the sum is the turn's without it, and END TURN gives nothing back unsaid", (_, arms) => {
    for (const size of SIZES) {
      const rest = said(drawn(storeOf(s), size));
      const store = storeOf(s);
      store.send({ kind: "local", msg: { t: "arms", arms } });
      const seen = said(drawn(store, size));
      expect({ sum: seen.sum, button: seen.button }).toEqual({ sum: rest.sum, button: rest.button });
      expect(press(store), "the first press").toBe(false);
      expect(store.getSnapshot().model.local.arms, "all of it lies there still").toEqual(arms);
      const html = drawn(store, size);
      expect(html).toContain("The ink is not made yet.");
      expect(html).toContain("END ANYWAY");
      expect(press(store), "the second").toBe(true);
      expect(store.getSnapshot().model.local.arms).toEqual([]);
    }
  });

  it("asks again, once it has been told more", () => {
    const store = storeOf(s);
    store.send({ kind: "local", msg: { t: "arms", arms: STATES[1]![1] } });
    expect(press(store)).toBe(false);
    store.send({ kind: "local", msg: { t: "arms", arms: STATES[2]![1] } });
    expect(press(store)).toBe(false);
  });

  it("asks whose place its ghost takes in words, where it is", () => {
    const store = storeOf(s);
    store.send({ kind: "local", msg: { t: "arms", arms: STATES[2]![1] } });
    for (const size of SIZES) expect(drawn(store, size)).toContain("WHOSE PLACE DOES THE GHOST TAKE?");
  });
});
