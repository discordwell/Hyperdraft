// What is seen beforehand of the three cards that keep things (Twice Cooked, All Change!, Carry On): the card of the hand
// that would take each place, a carriage as it would work upgraded, one that comes back upgraded from its fire, and the
// label on a carriage that starts the next fight coupled, in the fight and on the train till the next one. What then comes is held to the engine in test/kept.test.ts. The
// fight is the start of the three (content/starts.ts `cook`). Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/kept.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { card } from "../../content/keys.ts";
import { startState } from "../../content/starts.ts";
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import { drawnTrain } from "../road.tsx";
import { landScene, stripScene } from "../scene.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { DROP, ZONE, layKey } from "../shape.tsx";
import { laysOf, playsOf } from "../table.tsx";
import { staysSaid } from "../train-said.tsx";
import { goesUp } from "../trial.tsx";
import { elements } from "./elements.ts";

const desk = boxFor({ w: 1728, h: 934 }, "desk", true);
const box = desk.ok ? desk.box : null!;
const START: LtState = { inner: startState(game, "cook", 7), seam: [] };

const hand = (s: LtState): readonly { readonly uid: number; readonly key: string }[] => {
  const { screen, run } = s.inner;
  return screen.screen === "encounter" ? screen.enc.piles.hand.map((h) => ({ uid: h.uid as number, key: run.deck[h.uid]!.card as string })) : [];
};
const cardOf = (s: LtState, name: CardKey): number => hand(s).find((h) => h.key === (card(name) as string))!.uid;
const step = (s: LtState, key: string): LtState => {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  return r.state;
};
const cars = (s: LtState) => engine.observe(s).fight!.train.flatcars;

/** The fight's page, with a card of the hand held over a place. */
function page(s: LtState, held?: { readonly uid: number; readonly over: string }) {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  const m = store.getSnapshot().model as Model;
  drags.set(null), handNow.set(null);
  if (held !== undefined) {
    const { uid, over } = held;
    const ways = [...laysOf(m.legal, uid).map((l) => ({ on: DROP.flatcar(l.flatcar), key: l.key })), ...playsOf(m.legal, uid).map((x) => ({ on: x.target === null ? DROP.stage : DROP.foe(x.target), key: x.key }))];
    drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 10, h: 10, over });
    handNow.set({ uid, by: "drag", over, key: ways.find((w) => w.on === over)?.key ?? null, marked: [] });
  }
  const drawn = elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model: m, send: sendOf(store) }))));
  const having = (name: string) => drawn.filter((e) => name in e.attrs);
  return {
    /** The small cards that lie on places their cards have not taken yet, and whose. */
    lies: () => having("data-lies").map((e) => ({ flatcar: Number(e.attrs["data-lies"]), says: e.text })),
    about: () => having("data-about").map((e) => e.attrs["data-about"]),
    stays: () => having("data-stays").map((e) => ({ goes: e.attrs["data-stays"], says: e.attrs["aria-label"] })),
    backBetter: () => having("data-gone-better").length,
    text: () => drawn.map((e) => e.text).join(" "),
  };
}
afterEach(() => (drags.set(null), handNow.set(null)));

describe("All Change! held over the ground", () => {
  it("shows each card of the hand on the place it would take, and marks every carriage that leaves", () => {
    const uid = cardOf(START, "all_change");
    const p = page(START, { uid, over: DROP.stage });
    const after = step(START, `play:${uid}`);
    const took = cars(after).filter((f) => f.card !== null).map((f) => f.flatcar);
    expect(p.lies().map((x) => x.flatcar)).toEqual(took);
    expect(p.about()).toEqual(cars(START).filter((f) => f.card !== null).map((f) => `carriage:${f.flatcar}`));
    expect(page(START).lies()).toEqual([]);
  });
});

describe("Carry On", () => {
  const labelled = (s: LtState): readonly number[] => engine.observe(s).fight!.stays?.map((x) => x.flatcar) ?? [];

  it("played, ties a label to the front carriage; coupled, to its own and the one ahead", () => {
    expect(page(START).stays()).toEqual([]);
    const uid = cardOf(START, "carry_on");
    const played = step(START, `play:${uid}`);
    expect([labelled(played), page(played).stays().map((x) => x.goes)]).toEqual([[1], ["train"]]);
    const free = cars(START).find((f) => f.card === null)!.flatcar;
    const laid = step(START, layKey({ card: uid, flatcar: free }));
    expect([labelled(laid), page(laid).stays().length]).toEqual([[free - 1, free], 2]);
    expect(page(laid).stays()[0]!.says).toBe("Luggage label. When you win, this carriage starts the next fight coupled.");
  });
});

/** The foes a blow from falling. */
const nearlyWon = (s: LtState): LtState => {
  const n = structuredClone(s) as { inner: { screen: { screen: string; enc: { enemies: { hp: number }[] } } } };
  for (const e of n.inner.screen.enc.enemies) e.hp = 1;
  return n as unknown as LtState;
};
const endTurn = (legal: readonly { readonly key: unknown }[]): string => legal.map((l) => String(l.key)).find((k) => k.startsWith("endTurn:") && !/:(hb|wo)$/.test(k))!;
/** The start's fight won, `cards` of its hand laid coupled on the first empty carriages before. */
function won(cards: readonly CardKey[]): Store<Shape> {
  let s = START;
  for (const name of cards) s = step(s, layKey({ card: cardOf(s, name), flatcar: cars(s).find((f) => f.card === null && f.laid === null)!.flatcar }));
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(nearlyWon(s));
  for (let i = 0; i < 9 && store.getSnapshot().obs!.inner.screen.view === "encounter"; i++) {
    store.send({ kind: "act", key: endTurn((store.getSnapshot().model as Model).legal) as ActionKey });
    store.settleNow();
  }
  return store;
}

// Regression (a stranger's look, 2026-12-24): between fights the train is drawn with the cards mostly on it, so four loaded
// carriages stood there when Carry On had kept none, and nothing told the two it had kept from the rest.
describe("what starts the next fight coupled, once the fight is won", () => {
  const labels = (figures: readonly { readonly id: string }[]): readonly string[] => figures.filter((f) => f.id.startsWith("label:")).map((f) => f.id);

  it("has its label on the train that won, and on the train as it goes on, which says by name what stays", () => {
    const model = won(["carry_on"]).getSnapshot().model as Model;
    const o = model.obs!;
    // The start's five carriages, and Carry On behind them: it keeps itself and the one ahead.
    expect(labels(landScene(model, box, 0)!.figures)).toEqual(["label:5", "label:6"]);
    expect(labels(stripScene(o, box, 100).figures)).toEqual(["label:5", "label:6"]);
    expect(drawnTrain(o.road!.train).labels).toEqual([5, 6]);
    expect(staysSaid(o)).toEqual(["Headbutt and Carry On start the next fight coupled."]);
  });

  it("is nothing on a train that kept nothing, however loaded it is drawn", () => {
    const model = won([]).getSnapshot().model as Model;
    const { figures } = stripScene(model.obs!, box, 100);
    expect(model.obs!.road!.train.cars.filter((c) => c.kind !== null).length).toBeGreaterThan(3);
    expect([labels(landScene(model, box, 0)!.figures), labels(figures), staysSaid(model.obs!)]).toEqual([[], [], []]);
  });

  // Regression (the same look): the start ended with its fight, so nobody who tried the card there saw what it is for.
  it("takes the start on to the next fight, which starts with it, and only then", () => {
    vi.stubGlobal("location", { search: "?trial&start=cook" });
    const [kept, none] = [won(["carry_on"]).getSnapshot().model as Model, won([]).getSnapshot().model as Model];
    expect([goesUp(kept.obs!), goesUp(none.obs!)]).toEqual([true, false]);
    vi.unstubAllGlobals();
  });
});

describe("Twice Cooked", () => {
  // The Ladles set the two at the front alight.
  it("coupled, says of each carriage a fire will take that its card comes back upgraded, and so it does", () => {
    expect(page(START).backBetter()).toBe(2);
    let s = START;
    for (let turn = 0; turn < 2; turn++) s = step(s, endTurn(engine.legal(engine.observe(s))));
    expect(hand(s).filter((h) => s.inner.run.deck[h.uid as never]!.tier > 0)).toHaveLength(2);
  });
});
