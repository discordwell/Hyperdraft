// What is seen of the three cards that move others (Twice Cooked, All Change!, Carry On): the card of the hand that would
// take each place, a carriage as it would work upgraded, one that comes back upgraded from its fire, and where the cards
// that a fight starts with coupled come from. What then comes is held to the engine in test/kept.test.ts. The fight is the
// start of the three (content/starts.ts `cook`). Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/kept.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { card } from "../../content/keys.ts";
import { startState } from "../../content/starts.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { stripScene } from "../scene.tsx";
import { ART, DROP, ZONE } from "../shape.tsx";
import { laysOf, playsOf } from "../table.tsx";
import { TRIAL_STARTS } from "../trial.tsx";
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

/** The fight's page, with a card of the hand held over a place, or with cards still on their way from their pile. */
function page(s: LtState, held?: { readonly uid: number; readonly over: string }, coming: readonly number[] = []) {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  const m = store.getSnapshot().model as Model;
  drags.set(null), handNow.set(null);
  vi.spyOn(store.fx, "flying").mockImplementation((uid) => coming.includes(uid));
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
    /** The coupled cards whose small face is seen on the train. */
    onTrain: () => having("data-card-uid").filter((e) => e.attrs["data-card-zone"]!.startsWith(ZONE.car(0).slice(0, -1)) && !e.parent!.attrs["style"]!.includes("visibility:hidden")).map((e) => Number(e.attrs["data-card-uid"])),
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

describe("Carry On, as a fight starts", () => {
  /** The start's fight opened, and every card that goes from one place to another as it does. */
  function opening() {
    const s = TRIAL_STARTS["cook"]!(7), before = engine.observe(s);
    const r = engine.step(s, engine.legal(before)[0]!.key);
    if (!r.ok) throw new Error(r.reason);
    const after = engine.observe(r.state);
    const { cues: laid } = layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal");
    return { state: r.state, before, after, flights: laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "card" ? [{ uid: b.uid as number, from: b.from, to: b.to, at: c.at }] : []))) };
  }

  it("has it and the card ahead of it fly from the draw pile to their carriages before the hand is drawn", () => {
    const { state, flights } = opening();
    const own = cars(state).find((f) => f.card !== null && state.inner.run.deck[f.card.uid as never]!.card === card("carry_on"))!;
    const ahead = cars(state).find((f) => f.flatcar === own.flatcar - 1)!;
    const come = flights.filter((c) => c.to === ZONE.car(own.flatcar) || c.to === ZONE.car(ahead.flatcar));
    expect(come.map((c) => [c.uid, c.from]).sort()).toEqual([[own.card!.uid, ZONE.draw], [ahead.card!.uid, ZONE.draw]].sort());
    const drawn = flights.filter((c) => c.to === ZONE.hand);
    expect(drawn.length).toBeGreaterThanOrEqual(5);
    expect(Math.max(...come.map((c) => c.at))).toBeLessThan(Math.min(...drawn.map((c) => c.at)));
    // Each is seen once: on its carriage only when its copy has landed there.
    const uids = come.map((c) => c.uid);
    expect(page(state).onTrain()).toEqual(expect.arrayContaining(uids));
    expect(page(state, undefined, uids).onTrain().filter((uid) => uids.includes(uid))).toEqual([]);
  });

  it("has her come to it over the chart with nothing of theirs on her carriages yet", () => {
    const { before, after } = opening();
    const cars = stripScene(before, box, 0, after).figures.filter((f) => /^car:\d+$/.test(f.id));
    expect(cars.length).toBeGreaterThan(5);
    expect(new Set(cars.map((f) => f.art))).toEqual(new Set([ART.flat]));
  });
});

const endTurn = (legal: readonly { readonly key: unknown }[]): string => legal.map((l) => String(l.key)).find((k) => k.startsWith("endTurn:") && !/:(hb|wo)$/.test(k))!;

describe("Twice Cooked", () => {
  // The Ladles set the two at the front alight.
  it("coupled, says of each carriage a fire will take that its card comes back upgraded, and so it does", () => {
    expect(page(START).backBetter()).toBe(2);
    let s = START;
    for (let turn = 0; turn < 2; turn++) s = step(s, endTurn(engine.legal(engine.observe(s))));
    expect(hand(s).filter((h) => s.inner.run.deck[h.uid as never]!.tier > 0)).toHaveLength(2);
  });
});
