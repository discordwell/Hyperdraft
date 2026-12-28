// The owner, 2026-12-24, of every game where something is carried: "we should show highlights of the acceptable
// positions". The rule over every card of many fights: what is marked takes it, what would refuse it is not marked; a
// card taken at any corner lies where its middle is; and the numbers the page shows with it there are those it leaves.

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { CardUid, CardView } from "@yard/core";
import { noir } from "@yard/content-noir";
import { answerKey } from "../../src/encounter/answer.ts";
import { dragOf, drop, hitTest, reachOf, startPress } from "../../src/encounter/drag.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import type { Places } from "../../src/encounter/places.ts";
import { ROOM, SLOT, boxAt, manAt, placesOf, stepAt, thenOf } from "../../src/encounter/places.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { assets, enc, frameAt, phoneFrame, render, tagsWith } from "./helpers.ts";
import { shown } from "../shared/stands.ts";

/** Fights of every kind of place: men, a barred one, boxes of this turn and the next, steps side by side, an optional one. */
const FIGHTS = ["the_undertaker", "glass_plates", "the_raid_wagon_act2", "the_wake_for_augie_sloane", "twelve_dollars_and_a_watch", "last_call_at_the_gilded_bell", "somebodys_been_in_her_room", "yes_or_no", "five_chairs"];
const CARDS = ["jab", "duck", "snoop", "sweet_talk", "low_blow", "shot_of_rye", "haymaker", "weed_out", "case_file", "roundhouse"];

/** Who owes him one: his card is carried as a hand's is. */
const FAVORS = ["kid_donnelly", "mr_plumb", "sparrow_quinn"];

function open(id: string, seed: number): Store {
  const state = firstTurnState(noir, id, { seed, day: 8, cards: [...CARDS, ...CARDS], favors: FAVORS.slice(seed - 1, seed + 1) });
  // Two on top of the draw pile that he has seen: the front one can be spent from there.
  if (state.screen.screen === "encounter") state.screen.enc.piles.window.push(...state.screen.enc.piles.unseen.splice(0, 2));
  return shown(state).store;
}
const model = (store: Store) => encounterModel(store.getSnapshot(), frameAt(1728, 934), store.game.content)!;
const landing = (store: Store, step: string) => {
  const { spend, sent } = store.getSnapshot().staging;
  return store.currentSession()!.plan(spend, false, sent)!.landing.steps.reduce((n, x) => n + (x.step === step ? x.adds : 0), 0);
};
const ended = (store: Store) => {
  const { spend, sent } = store.getSnapshot().staging;
  const p = store.currentSession()!.plan(spend, false, sent)!;
  return { lost: p.lost, closes: p.closes, falls: p.falls, landing: p.landing, foes: p.foes };
};

/** All he can pick up: the hand, who owes him one, and the front one of those he has seen where it can be spent. */
const things = (store: Store): readonly Pick<CardView, "uid" | "name" | "symbols">[] => {
  const { hand, rack = [], window } = enc(store);
  return [...hand, ...rack.map((f) => f.card), ...window.slice(0, 1).filter((c) => store.spendable().has(c.uid as CardUid))];
};

const HAND = { x: 700, y: 700, w: 150, h: 210 };
const each = (fn: (store: () => Store, uid: CardUid, of: string) => void) => {
  FIGHTS.forEach((id, i) => {
    const seed = 1 + (i % 2), first = open(id, seed);
    for (const card of things(first)) fn(() => open(id, seed), card.uid as CardUid, `${card.name} in ${id}`);
  });
};

// Where a place stands on the page is read from the page, and there is none here.
beforeAll(async () => {
  vi.stubGlobal("document", { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} });
  await assets();
});
afterAll(() => void vi.unstubAllGlobals());

describe("a card in his hand", () => {
  it("finds a mark on every place that takes it and on none that would refuse it, carried or raised, on a desk and on a phone", () => {
    each((fresh, uid, of) => {
      const store = fresh();
      const [s, m] = [store.currentSession()!, model(store)];
      const legal = s.obs().legal.map((l) => l.action);
      const men = legal.flatMap((a) => (a.t === "play" && a.card === uid && a.target !== null ? [a.target as number] : []));
      const room = legal.some((a) => a.t === "play" && a.card === uid && a.target === null);
      const boxes = enc(store).enemies.flatMap((e) => [false, true].flatMap((ahead) => (s.isLegal(answerKey(e.uid, uid, ahead)) && !(m.idle?.has(e.uid) === true && !ahead) ? [boxAt(e.uid, ahead)] : [])));
      const steps = enc(store).beats.flatMap((b) => b.steps).filter((x) => {
        const [one, before] = [fresh(), landing(store, x.key)];
        one.stage(uid, x.key);
        return one.getSnapshot().staging.spend.includes(uid) && x.goals.some((g) => g.goal === "symbols" && (things(store).find((h) => h.uid === uid)!.symbols.some((y) => y === "wild" || g.accepts.includes(y)))) && landing(one, x.key) > before;
      });
      const places = placesOf(store, m, uid);
      expect([...places.keys()].filter((k) => k === ROOM || k.startsWith("step:") || k.startsWith("box:")).sort(), of).toEqual([...(room ? [ROOM] : []), ...boxes, ...steps.map((x) => stepAt(x.key))].sort());
      expect(men.every((x) => places.has(manAt(x))), of).toBe(true);
      expect(places.has(SLOT), of).toBe(store.spendable().has(uid));

      const marked = (markup: string) => ({
        men: tagsWith(markup, {}).flatMap((t) => /data-aim-ring="(\d+)"/.exec(t)?.[1] ?? []).sort(),
        room: tagsWith(markup, { "data-zone": "play" }).length > 0,
        boxes: tagsWith(markup, { "data-answer-takes": "true" }).map((t) => `${/data-answer-of="(\d+)"/.exec(t)![1]}${t.includes("data-answer-later") ? ":ahead" : ""}`).sort(),
        steps: tagsWith(markup, { "data-lit": "true" }).flatMap((t) => /data-step-key="([^"]+)"/.exec(t)?.[1] ?? []).sort(),
        slot: tagsWith(markup, { "data-lit": "true" }).filter((t) => t.includes("data-slot=")).length,
      });
      const right = {
        men: [...places.keys()].flatMap((k) => (k.startsWith("man:") ? [k.slice(4)] : [])).sort(),
        room,
        boxes: boxes.map((b) => b.slice(4)).sort(),
        steps: steps.map((x) => x.key as string).sort(),
        slot: places.has(SLOT) ? 1 : 0,
      };
      {
        const frame = uid % 2 === 0 ? frameAt(1728, 934) : phoneFrame();
        dragOf(store).set({ uid, from: "hand", x: 800, y: 500, took: HAND, home: HAND, zone: null, target: null });
        expect(marked(render(store, frame)), `${of}, carried`).toEqual(right);
        dragOf(store).set(null);
        store.select(uid);
        expect(marked(render(store, frame)), `${of}, raised`).toEqual(right);
        store.select(uid);
      }
      expect(marked(render(store)), of).toEqual({ men: [], room: false, boxes: [], steps: [], slot: 0 });
    });
  });

  // Regression (a player by thumb, 2026-12-28): a Loaf of Bread let go on "Over the wall" went back to the hand, three times.
  it("goes to the step whose deed it does by being spent, carried there or raised, and that step says how far it has come", () => {
    const fresh = () => open("bread_over_the_wall", 1);
    const store = fresh();
    const loaf = enc(store).hand.find((c) => c.symbols.length === 0 && store.spendable().has(c.uid as CardUid))!.uid as CardUid;
    const step = enc(store).beats[0]!.steps[0]!.key;
    const spot = placesOf(store, model(store), loaf).get(stepAt(step));
    expect(spot).toBeDefined();
    expect(drop(store, model(store), { uid: loaf, from: "hand", x: 0, y: 0, ...spot!.goes })).toBe("staged");
    const { spend, sent } = store.getSnapshot().staging;
    expect(store.currentSession()!.plan(spend, false, sent)!.landing.deeds).toContainEqual({ step, times: 1 });
    const raised = fresh();
    raised.select(loaf);
    expect(tagsWith(render(raised, phoneFrame()), { "data-lit": "true" }).filter((t) => t.includes(`data-step-key="${step}"`))).toHaveLength(1);
  });

  it("shows with it in a place the turn's end as it is once it is let go there", () => {
    let said = 0;
    each((fresh, uid, of) => {
      const store = fresh();
      for (const [name, spot] of placesOf(store, model(store), uid) as Places) {
        const one = fresh();
        const then = thenOf(one, model(one), { uid, ...spot.goes })!;
        const went = drop(one, model(one), { uid, from: "hand", x: 0, y: 0, ...spot.goes });
        expect(went, `${of} on ${name}`).toBe(name === SLOT || name.startsWith("step:") ? "staged" : "played");
        one.timeline.finish();
        if (one.getSnapshot().obs!.screen.view !== "encounter") {
          expect(then.over, `${of} on ${name}`).toBe(true);
          continue;
        }
        expect(one.getSnapshot().staging.spend, `${of} on ${name}`).toEqual(then.spend);
        if (then.plan === null) continue;
        said++;
        const { lost, closes, falls, landing: lands, foes } = then.plan;
        expect({ lost, closes, falls, landing: lands, foes }, `${of} on ${name}`).toEqual(ended(one));
      }
    });
    expect(said).toBeGreaterThan(50);
  });

  // Regressions (players, 2026-12-23 and 24): a wild let go on the man who waited for a lens was played as Block; a rye on the
  // man under a towel was drunk; and one held over somebody who only stands by sprang back.
  it("let go over a man, on his figure or his plate, goes to him where he takes it, and else to the room where it is for nobody", () => {
    const went = new Map<string, number>();
    for (const id of FIGHTS) for (const seed of [1, 2]) {
      const store = open(id, seed), m = model(store), s = store.currentSession()!;
      const legal = s.obs().legal.map((l) => l.action);
      for (const { uid, name } of things(store) as readonly { uid: CardUid; name: string }[]) {
        const plays = legal.flatMap((a) => (a.t === "play" && a.card === uid ? [a.target as number | null] : []));
        const room = plays.includes(null) ? { zone: "play", target: null } : { zone: null, target: null };
        const places = placesOf(store, m, uid);
        const over = (p: { x: number; y: number; w: number; h: number }) => hitTest(m, places, p.x + p.w / 2, p.y + p.h / 2);
        enc(store).enemies.forEach((e, i) => {
          const answers = (["answer", "ahead"] as const).find((z) => s.isLegal(answerKey(e.uid, uid, z === "ahead")) && !(z === "answer" && m.idle?.has(e.uid) === true));
          const right = plays.includes(e.uid) ? { zone: "play", target: e.uid } : answers !== undefined ? { zone: answers, target: e.uid } : room;
          for (const at of [m.layout.enemySlots[i]!, m.layout.enemyPlates[i]!]) expect(over(at), `${name} over ${e.name} ${e.uid} in ${id}`).toEqual(right);
          went.set(`${right.zone} ${right.target === null ? "" : "him"}`, 1 + (went.get(`${right.zone} ${right.target === null ? "" : "him"}`) ?? 0));
        });
        // Who only stands by; but near enough to a man counts for him.
        const apart = m.extras.filter(({ box }) => m.layout.enemySlots.every((he) => Math.abs(box.x + box.w / 2 - he.x - he.w / 2) > he.w / 2 + reachOf(m)));
        for (const e of apart) expect(over(e.box), `${name} over ${e.key} in ${id}`).toEqual(room);
        expect(over(m.layout.endTurn), `${name} over END TURN in ${id}`).toEqual({ zone: null, target: null });
      }
    }
    expect([...went.keys()].sort()).toEqual(["ahead him", "answer him", "null ", "play ", "play him"]);
  });

  it("shows held over the room the Block he will have", () => {
    const store = open("the_undertaker", 1);
    const duck = enc(store).hand.find((h) => h.card === "duck")!.uid as CardUid;
    dragOf(store).set({ uid: duck, from: "hand", x: 700, y: 300, took: HAND, home: HAND, zone: "play", target: null });
    const said = tagsWith(render(store), { "data-block-preview": "5" }).length;
    dragOf(store).set(null);
    drop(store, model(store), { uid: duck, from: "hand", x: 700, y: 300, zone: "play", target: null });
    store.timeline.finish();
    expect([said, enc(store).block]).toEqual([1, 5]);
  });

  it("taken out of its slot goes back into that one, which is the one marked", () => {
    const store = open("the_undertaker", 1);
    const [one, two] = [...store.spendable()] as [CardUid, CardUid];
    store.stage(one);
    store.stage(two);
    const lit = (uid: CardUid) => {
      dragOf(store).set({ uid, from: "clip", x: 800, y: 500, took: HAND, home: HAND, zone: null, target: null });
      return tagsWith(render(store), { "data-lit": "true" }).flatMap((t) => /data-slot="(\d)"/.exec(t)?.[1] ?? []);
    };
    expect([lit(one), lit(two)]).toEqual([["0"], ["1"]]);
  });
});

// Regression (2026-12-24): the pointer decided the place, so a card taken at its foot and brought over a man was let go
// under him, and one taken at its head on the floor behind him.
describe("a card taken by a corner", () => {
  const g = globalThis as { window?: unknown };
  it("comes with its middle to the pointer, and lies where its middle is", () => {
    const was = g.window;
    const win = new EventTarget();
    g.window = win;
    try {
      const store = open("somebodys_been_in_her_room", 1);
      const m = model(store);
      const jab = enc(store).hand.find((h) => h.card === "jab")!.uid as CardUid;
      const he = enc(store).enemies[0]!.uid;
      const card = m.layout.handCards[enc(store).hand.findIndex((h) => h.uid === jab)]!;
      const over = { x: m.layout.enemySlots[0]!.x + 30, y: m.layout.enemySlots[0]!.y + 60 };
      const near = { x: m.layout.enemySlots[0]!.x - reachOf(m) + 6, y: over.y };
      const beside = { x: m.layout.enemySlots[0]!.x - reachOf(m) - 30, y: over.y };
      for (const [x, y] of [[4, 4], [card.w - 4, 4], [4, card.h - 4], [card.w - 4, card.h - 4]] as const) {
        const event = (type: string, p: { x: number; y: number }) => Object.assign(new Event(type), { pointerId: 1, clientX: p.x, clientY: p.y, button: 0, isPrimary: true, pointerType: "mouse" });
        startPress(store, () => model(store), jab, "hand", event("pointerdown", { x: card.x + x, y: card.y + y }) as PointerEvent, card);
        win.dispatchEvent(event("pointermove", beside));
        expect(dragOf(store).get()).toMatchObject({ ...beside, zone: null, target: null });
        // A near miss counts: half the card lies on him.
        for (const on of [near, over]) {
          win.dispatchEvent(event("pointermove", on));
          expect(dragOf(store).get()).toMatchObject({ ...on, zone: "play", target: he });
        }
        win.dispatchEvent(event("pointermove", beside));
        win.dispatchEvent(event("pointerup", beside));
        // Beside him it goes home, though nobody else is there, and nothing is spent.
        expect(dragOf(store).getBack()?.uid).toBe(jab);
        expect(enc(store).hand.some((h) => h.uid === jab)).toBe(true);
      }
    } finally {
      g.window = was;
    }
  });
});
