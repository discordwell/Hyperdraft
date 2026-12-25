// The faces of the next page's cards are set in their sizes while the page before it still stands (faces.ts; 2026-12-23, as
// asked: "the picture never stops for longer than a blink that nobody sees"). What is found so is kept by all a face is drawn
// from, so a face set ahead with one thing other than its page draws it with is work for nothing, and the page stops again.

import type { ComponentProps, ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { TextSize } from "../../../../packages/shell/src/theme/text.ts";
import type { FaceAhead } from "../../../../packages/shell/src/ui/card/FacesAhead.tsx";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { LESSON_STEPS, lessonStart } from "../../content/lesson.ts";
import { Card } from "../card.tsx";
import { engine, turnsNext } from "../engine.tsx";
import { facesOn, laidOn, raisedOn } from "../faces.ts";
import client from "../index.tsx";
import { aheadOf, firstAhead } from "../offered.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { DROP, KEY, ZONE } from "../shape.tsx";
import { encounterOf } from "../table.tsx";
import { script } from "./scripted.ts";

type Drawn = ComponentProps<typeof import("../card.tsx").Card>;
const seen = vi.hoisted(() => ({ cards: [] as unknown[], set: [] as unknown[] }));
// What the shell is told to draw: the face, with what its letters are read at.
vi.mock("../../../../packages/shell/src/ui/card/Card.tsx", async (real) => {
  const was = await real<typeof import("../../../../packages/shell/src/ui/card/Card.tsx")>();
  return { ...was, Card: (p: Drawn) => (seen.set.push(p), was.Card(p)) };
});
vi.mock("../card.tsx", async (real) => {
  const was = await real<typeof import("../card.tsx")>();
  return { ...was, Card: (p: Drawn) => (seen.cards.push(p), was.Card(p)) };
});

const saves = script(null).frames;
const save = (id: string): DelveState => structuredClone(saves.find((f) => f.id === id)!.save as DelveState);
const storeOf = (s: DelveState, text: TextSize = "normal"): Store<Shape> => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ text });
  store.loadFixture(s);
  store.settleNow();
  return store;
};
const box = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error(b.reason);
  return b.box;
};
const BOXES = [box(1440, 900, "desk"), box(1728, 934, "desk"), box(1024, 768, "desk"), box(844, 390, "phone")];

/** What a face's words are set by, whoever's the card is. */
const by = ({ face, w, h, tips, kindWord, short, reads, textLeast, windowMost, wordsClear }: FaceAhead) => ({ face: { ...face, uid: 0 }, w, h, tips, kindWord, short, reads, textLeast, windowMost, wordsClear });
const render = (store: Store<Shape>, b: DesignBox, what: ReactNode): void => {
  seen.cards.length = seen.set.length = 0;
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b }, what)));
};
/** The cards the page draws in these zones, as it draws them. */
const drawnIn = (store: Store<Shape>, b: DesignBox, zone: RegExp) => {
  render(store, b, createElement(Page, { box: b }));
  return (seen.cards as Drawn[]).filter((c) => zone.test(c.zone ?? "")).map(by);
};
const all = (faces: readonly FaceAhead[]) => faces.map(by);
/** The model of a page before: the act's map. */
const map = storeOf(save("run-elite")).getSnapshot().model;

describe("the faces set ahead", () => {
  const fights = saves.filter((f) => f.id === "fight" || /^encounter-.*(fight_17|a2_horn|a1_rock|fight_301)$/.test(f.id)).map((f) => f.id);
  const pages: readonly (readonly [id: string, zone: RegExp, hand: boolean])[] = [...fights.map((id) => [id, /^hand$/, true] as const), ["trader", /^shop$/, false], ["reward", /^reward$/, false], ["opening", /^reward$/, false]];
  it.each(pages)("of %s are the ones its page draws", (id, zone, hand) => {
    const store = storeOf(save(id)), o = store.obs()!;
    for (const b of BOXES) {
      const drawn = drawnIn(store, b, zone), at = `${id} at ${b.size.w} by ${b.size.h}`;
      // A phone's hand is tabs, whose words are not fitted.
      if (hand && b.form === "phone") expect(facesOn(map, o, b), at).toEqual([]);
      else {
        expect(drawn.length, at).toBeGreaterThan(1);
        const faces = all(facesOn(map, o, b));
        expect(hand ? faces.slice(0, drawn.length) : faces, at).toEqual(drawn);
        if (hand) expect(faces.slice(drawn.length), at).toEqual(all(raisedOn(store.getSnapshot().model, b)));
      }
    }
  });

  // As asked (2026-12-25): the cards that stand together are as much larger as the wordiest of them has room for, so one set
  // ahead without the others would be another.
  it.each(pages)("of %s are read at what its page reads them at for a player who has the text larger", (id, zone, hand) => {
    for (const text of ["large", "largest"] as const) {
      const store = storeOf(save(id), text), o = store.obs()!, before = storeOf(save("run-elite"), text).getSnapshot().model;
      for (const b of BOXES) {
        if (hand && b.form === "phone") continue;
        render(store, b, createElement(Page, { box: b }));
        const drawn = (seen.set as Drawn[]).filter((c) => zone.test(c.zone ?? "")).map(by), at = `${id} at ${b.size.w} by ${b.size.h}, ${text}`;
        render(store, b, facesOn(before, o, b).map((f, i) => createElement(Card, { key: i, ...f })));
        const ahead = (seen.set as Drawn[]).map(by);
        expect(drawn.length, at).toBeGreaterThan(1);
        expect(hand ? ahead.slice(0, drawn.length) : ahead, at).toEqual(drawn);
      }
    }
  });

  it("on the title are the hand of the lesson's first board, which START opens", () => {
    const store = storeOf(engine.starts![lessonStart(LESSON_STEPS[0]!)]!(7));
    for (const b of BOXES.slice(0, 3)) {
      const drawn = drawnIn(store, b, /^hand$/), ahead = [...firstAhead(map, b)].flatMap((x) => x?.faces ?? []);
      expect(drawn.length).toBeGreaterThan(0);
      expect(all(ahead.slice(0, drawn.length))).toEqual(drawn);
    }
  });

  it.each(fights)("of %s are its hand's too as each card comes up under the pointer", (id) => {
    const at = storeOf(save(id)), hand = encounterOf(at.obs()!.inner)!.hand.map((c) => c.uid as unknown as number);
    for (const b of BOXES.slice(0, 3)) {
      const drawn = hand.flatMap((card) => {
        const store = storeOf(save(id));
        store.send({ kind: "local", msg: { t: "aim", card } });
        return drawnIn(store, b, /^peek$/);
      });
      expect(all(raisedOn(at.getSnapshot().model, b)), `${id} at ${b.size.w} by ${b.size.h}`).toEqual(drawn);
    }
  });

  // Regression (2026-12-24): what was set ahead read the letters from the cards still in the hand, the row from all it had this
  // turn, so in a hand of ten blocks no card came up as it was set once one was laid.
  it("keep their letters in a full hand once a card of it is laid", () => {
    const s = save("encounter-delve_fight_17"), { screen } = s.inner;
    if (screen.screen !== "encounter") throw new Error("no fight");
    const { hand, unseen } = screen.enc.piles;
    hand.push(...unseen.splice(0, 10 - hand.length).map((uid) => ({ uid, paired: false })));
    const o = engine.observe(s), lay = o.legal.find((l) => l.action.t === "lay")!, laid = lay.action.t === "lay" ? lay.action.card : -1, then = engine.step(s, lay.key);
    if (!then.ok) throw new Error("not laid");
    for (const b of BOXES.slice(0, 3)) {
      const at = `${b.size.w} by ${b.size.h}`, [before, after] = [s, then.state].map((x) => drawnIn(storeOf(x), b, /^hand$/)) as [ReturnType<typeof drawnIn>, ReturnType<typeof drawnIn>];
      expect([before.length, after.length], at).toEqual([10, 9]);
      expect(new Set([...before, ...after].map((c) => JSON.stringify(c.reads))).size, at).toBe(1);
      const drawn = encounterOf(o.inner)!.hand.map((c) => c.uid as unknown as number).filter((uid) => uid !== laid).flatMap((card) => {
        const store = storeOf(then.state);
        store.send({ kind: "local", msg: { t: "aim", card } });
        return drawnIn(store, b, /^peek$/);
      });
      expect(all(raisedOn(storeOf(then.state).getSnapshot().model, b)), at).toEqual(drawn);
    }
  });

  it("are, at a turn, each card of the hand as it will lie on the first block that takes it, and the hand the Work leads to", () => {
    const store = storeOf(save("encounter-delve_fight_17")), { model } = store.getSnapshot(), o = store.obs()!, ways = turnsNext(o);
    const hand = encounterOf(o.inner)!.hand.length;
    expect(ways.filter((x) => x.card !== null)).toHaveLength(hand);
    for (const b of BOXES.slice(0, 3)) {
      const ahead = [...aheadOf(model, b)].flatMap((x) => (x !== null && "faces" in x ? all(x.faces) : []));
      for (const { card, page } of ways) {
        const then = page()!, next = storeOf(save("encounter-delve_fight_17"));
        const key = card === null ? KEY.work : o.legal.find((l) => l.action.t === "lay" && l.action.card === card)!.key;
        expect(next.press(key)).toBeNull();
        next.settleNow();
        const drawn = drawnIn(next, b, card === null ? /^hand$/ : /^block:/);
        expect(drawn.length).toBeGreaterThan(0);
        expect(all(card === null ? facesOn(model, then, b).slice(0, drawn.length) : laidOn(model, then, card, b))).toEqual(drawn);
        expect(ahead).toEqual(expect.arrayContaining(drawn));
      }
    }
  });

  // Regression (a test player, 2026-12-24): the card in the air over a block was another face of its size than the one that lies
  // there, and most of them had no room for a picture. What one lets go of is what one saw.
  it.each(fights)("of %s are, held over a block, the ones that will lie there", (id) => {
    const at = storeOf(save(id)), o = at.obs()!;
    for (const b of BOXES.slice(0, 3)) {
      let held = 0;
      for (const uid of encounterOf(o.inner)!.hand.map((c) => c.uid as unknown as number)) {
        const lay = o.legal.find((l) => l.action.t === "lay" && l.action.card === uid)?.action;
        if (lay?.t !== "lay") continue;
        drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 96, h: 134, over: DROP.block(lay.at), on: null });
        try {
          drawnIn(at, b, /./);
          const own = (seen.cards as Drawn[]).filter((c) => c.face.uid === uid), there = own.filter((c) => c.zone === ZONE.block(lay.at)), inAir = own.filter((c) => c.zone === undefined);
          expect(inAir.map(by), `${uid} of ${id} at ${b.size.w} by ${b.size.h}`).toEqual(there.map(by));
          held += inAir.length;
        } finally {
          drags.set(null);
        }
      }
      expect(held).toBeGreaterThan(1);
    }
  });

  it("find the step and the page they were looked behind for when she presses", () => {
    const s = save("encounter-delve_fight_17"), o = engine.observe(s);
    for (const way of turnsNext(o)) {
      const then = way.page(), key = way.card === null ? KEY.work : o.legal.find((l) => l.action.t === "lay" && l.action.card === way.card)!.key, r = engine.step(s, key);
      expect(r.ok && engine.observe(r.state)).toBe(then);
    }
  });
});
