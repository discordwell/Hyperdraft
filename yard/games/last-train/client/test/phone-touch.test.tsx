// What a hand card let go does here, on the desk and on a phone, by the shell's one rule (ui/hand/plays.ts) over this
// game's ways and places. An attack is aimed, and let go anywhere but over a foe or a carriage it lies as before (the owner,
// 2026-12-24; from 2026-12-22 until then the one foe standing took it from the open ground). A carriage takes only a card let go right on it. A targeted play taken
// back by UNDO brings the fight back as it stood, the card in the hand. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/phone-touch.test.tsx

import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { Model } from "../shape.tsx";
import { DROP, pageObs } from "../shape.tsx";
import { carDrop, stageDrop } from "../held.ts";
import type { Then } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { aimedOver, dropCard, spotUnder, spotsOf } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { drags, heldAt, middleOf, reachOf } from "../../../../packages/shell/src/ui/drag.ts";
import { aspectOf } from "../art.tsx";
import { needsFoe } from "../fight.tsx";
import { handSpots } from "../layout.tsx";
import { tabGhost } from "../phone/band.tsx";
import { flatcarCards, laysOf, layoutOfModel, placesOf, playsOf, presentedHand, waysOf } from "../table.tsx";
import { PHONES, drawnAt, onPhone, redraw, scripted, tagsWith } from "./page-at.tsx";

afterEach(() => setInputKind("mouse", undefined));

const FIGHTS = scripted.filter((f) => f.id.startsWith("fight") && f.save !== null).map((f) => f.id);

/** Every hand card of every fight frame on a phone and on the desk, with what letting it go somewhere does. */
function* cards(): Generator<{ readonly id: string; readonly model: Model; readonly uid: number; readonly aims: boolean; readonly letGo: (over: string | null) => Then }> {
  for (const [size, form] of [[PHONES[1]!, "phone"], [{ w: 1440, h: 900 }, "desk"]] as const)
    for (const id of FIGHTS) {
      const { model, box } = drawnAt(id, size, form);
      const l = layoutOfModel(model, box, aspectOf);
      if (l === null) continue;
      for (const h of presentedHand(model)?.hand ?? []) {
        const uid = h.uid as unknown as number;
        const card = { ways: waysOf(model.legal, uid) }, aims = needsFoe(String(h.card), h.tier);
        const places = [{ name: DROP.stage, rect: stageDrop(l), says: "" }, ...placesOf(l, { name: "", lays: laysOf(model.legal, uid) }, new Map(), () => "")];
        const spots = spotsOf(card, places);
        yield { id: `${id} on a ${form}, card ${uid}`, model, uid, aims, letGo: (over) => dropCard(card, spots, aims ? aimedOver(spots, over) : over, { up: false, marked: [] }) };
      }
    }
}

describe("a hand card let go", () => {
  // The owner, 2026-12-24, of a card that needs a foe: let go over a foe it is the blow, and anywhere else "the card lies as
  // before". One foe alone on the page had taken it from anywhere until then.
  it("on the open ground is played where it needs no foe, and goes back where it needs one, though one stands alone", () => {
    let [needs, plain] = [0, 0];
    for (const { id, model, uid, aims, letGo } of cards()) {
      const plays = playsOf(model.legal, uid);
      if (aims) {
        if (plays.length === 1) needs++;
        expect(letGo(DROP.stage), id).toEqual({ t: "back" });
      } else if (plays.length === 1) {
        plain++;
        expect(letGo(DROP.stage), id).toEqual({ t: "play", key: plays[0]!.key });
      } else {
        const lays = laysOf(model.legal, uid).length;
        expect([plays.length, letGo(DROP.stage)], id).toEqual([0, lays > 0 ? { t: "up", marked: [] } : { t: "back" }]);
      }
    }
    expect(needs).toBeGreaterThan(0);
    expect(plain).toBeGreaterThan(0);
  });

  // The owner, 2026-12-24: "let go anywhere else, it goes home". The shell lays a card that nearly reaches a place there, by half
  // the card, where the open ground is no place for it: over the train it would have been laid from the sky.
  it("lies on no carriage it is let go beside, though it could go nowhere else", () => {
    let beside = 0;
    for (const [size, form, slip] of [[PHONES[1]!, "phone", 16], [{ w: 1440, h: 900 }, "desk", 10]] as const)
      for (const id of FIGHTS) {
        const { model, box } = drawnAt(id, size, form);
        const l = layoutOfModel(model, box, aspectOf);
        if (l === null) continue;
        for (const h of presentedHand(model)?.hand ?? []) {
          const uid = h.uid as unknown as number, lays = laysOf(model.legal, uid);
          if (lays.length === 0) continue;
          const spots = spotsOf({ ways: lays.map((x) => ({ key: x.key, at: DROP.flatcar(x.flatcar) })) }, placesOf(l, { name: "", lays }, new Map(), () => ""));
          for (const { flatcar } of l.cars) {
            if (!lays.some((x) => x.flatcar === flatcar)) continue;
            const { x, y, w } = carDrop(l, flatcar, true), over = (up: number): string | null => spotUnder(spots, l.hand, stageDrop(l), x + w / 2, y - up, null, 75);
            expect([over(slip - 1), over(slip + 1)], `${id} on a ${form}, card ${uid}, carriage ${flatcar}`).toEqual([DROP.flatcar(flatcar), DROP.stage]);
            beside++;
          }
        }
      }
    expect(beside).toBeGreaterThan(0);
  });

  it("is played at the foe or laid on the carriage it is let go over, and goes back over the hand", () => {
    for (const { id, model, uid, letGo } of cards()) {
      for (const p of playsOf(model.legal, uid)) if (p.target !== null) expect(letGo(DROP.foe(p.target)), id).toEqual({ t: "play", key: p.key });
      for (const l of laysOf(model.legal, uid)) expect(letGo(DROP.flatcar(l.flatcar)), id).toEqual({ t: "play", key: l.key });
      expect(letGo(null), id).toEqual({ t: "back" });
    }
  });
});

describe("a card the ground takes as well, dragged off the hand on the desk", () => {
  const DESK = { w: 1728, h: 934 };
  /** The cards of a fight's hand the ground and an empty carriage take, each with where it lies in the row. */
  const grounded = (model: Model, room: number) => {
    const { hand } = presentedHand(model)!, spots = handSpots(hand.length, room);
    return hand.flatMap((h, i) => {
      const uid = h.uid as unknown as number, free = laysOf(model.legal, uid).filter((x) => x.over !== true).map((x) => x.flatcar);
      return needsFoe(String(h.card), h.tier) || free.length === 0 || !playsOf(model.legal, uid).some((p) => p.target === null) ? [] : [{ uid, free, spot: spots[i]! }];
    });
  };

  // Regressions, both of one gap: a card hung from where the mouse had taken it, its middle up to half a card from the mouse.
  // (A player's tutorial, 2026-12-24): a Brace taken by its head and let go in a third of a second with the mouse on an empty
  // carriage hung with its middle on the ground under the rail, and was played there and spent. (A look at that mend, the same
  // day): one taken by its left edge was coupled on the carriage beside the one the mouse was on, 15 times in 30.
  it("comes to the mouse by its middle, and is over the carriage the mouse is on wherever on it it was taken", async () => {
    for (const name of ["requestAnimationFrame", "cancelAnimationFrame", "addEventListener", "removeEventListener"]) vi.stubGlobal(name, () => 0);
    const id = FIGHTS.find((x) => { const { model, box } = drawnAt(x, DESK, "desk"), l = layoutOfModel(model, box, aspectOf); return l !== null && l.cars.length > 2 && (grounded(model, l.hand.w)[0]?.free.length ?? 0) > 1; })!;
    const { store, model, box } = drawnAt(id, DESK, "desk"), l = layoutOfModel(model, box, aspectOf)!, { uid, free, spot } = grounded(model, l.hand.w)[0]!;
    const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
    const mouse = (x: number, y: number, timeStamp: number) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 1, clientX: x, clientY: y, timeStamp, detail: 1 });
    for (const [kx, ky] of [[0.04, 0.3], [0.5, 0.05], [0.5, 0.5], [0.96, 0.6]] as const)
      for (const flatcar of free) {
        // Everything stands at the corner of this page: the row's cards are told apart by how far along it the mouse is.
        await page.press("data-hand-card", String(uid), mouse(spot.x + spot.w * kx, spot.y + spot.h * ky, 1000));
        const { box: car } = l.cars[flatcar - 1]!, to = { x: car.x + car.w * 0.5, y: car.y + car.h * 0.5 };
        for (let i = 1; i <= 4; i++) await page.tells("pointermove", mouse(to.x - 40 * (4 - i), to.y + 90 * (4 - i), 1000 + 60 * i));
        const held = drags.get();
        expect({ uid: held?.uid, x: held?.x, y: held?.y, over: held?.over }, `${id}, taken at ${kx}, ${ky}`).toEqual({ uid, ...to, over: DROP.flatcar(flatcar) });
        await page.tells("pointercancel", mouse(to.x, to.y, 1300));
      }
  });

  // Regression (a look at the mend above, 2026-12-24): a card let go on the track, 13 or 20 px under an empty carriage, was
  // played on the ground, 6 times in 8.
  it("lies on a carriage that takes it, up to 24 px under its wheels too, and is played on the ground further down", () => {
    let tried = 0;
    for (const size of [{ w: 1024, h: 768 }, { w: 1440, h: 900 }, DESK])
      for (const id of FIGHTS) {
        const { model, box } = drawnAt(id, size, "desk");
        const l = layoutOfModel(model, box, aspectOf);
        if (l === null) continue;
        const on = new Map(flatcarCards(model).flatMap((f) => { const card = f.coupled ?? f.marked; return card === null ? [] : [[f.flatcar, card.name] as const]; }));
        for (const { uid, free } of grounded(model, l.hand.w)) {
          const table = stageDrop(l), { w, h } = { w: 236, h: 224 };
          const spots = spotsOf({ ways: waysOf(model.legal, uid) }, [{ name: DROP.stage, rect: table, says: "" }, ...placesOf(l, { name: "", lays: laysOf(model.legal, uid), ground: true }, on, () => "")]);
          /** What it is over with the mouse there (drag.ts `startDrag`). */
          const over = (x: number, y: number): string | null => { const c = middleOf(heldAt({ x, y, grab: { x: w / 2, y: h / 2 }, w, h })); return spotUnder(spots, l.hand, table, c.x, c.y, null, undefined, { x, y }); };
          for (const c of l.cars.filter((x) => free.includes(x.flatcar))) {
            const r = carDrop(l, c.flatcar, true);
            const foot = r.y + r.h;
            for (const [dx, y] of [[0.5, r.y + r.h * 0.5], [0.06, r.y + r.h * 0.9], [0.94, r.y + r.h * 0.9], [0.5, foot + 13], [0.5, foot + 23]] as const)
              expect(over(r.x + r.w * dx, y), `${id}, ${size.w}, card ${uid}, the mouse at ${dx}, ${y} of carriage ${c.flatcar}`).toBe(DROP.flatcar(c.flatcar));
            for (const y of [foot + 26, l.hand.y - 6]) expect(over(r.x + r.w / 2, y), `${id}, ${size.w}, card ${uid}, at ${y} under the train`).toBe(DROP.stage);
            tried++;
          }
        }
      }
    expect(tried).toBeGreaterThan(0);
  });
});

// The owner, 2026-12-24: the middle of what is held decides where it is, and let go anywhere else it goes home. On a phone a
// card hangs over the finger (`tabGhost`), its middle in the sky while the finger is on a carriage, which takes it then too.
describe("a card slid up before the train by a finger", () => {
  it("hangs straight over the finger that took it, wherever along its name that pressed, and clear of it", () => {
    for (const x of [12, 90, 171]) {
      const card = tabGhost({ x, y: 340 });
      expect(middleOf(card).x).toBe(x);
      expect(card.y + card.h).toBeLessThan(340);
    }
  });

  // Regressions (a player's look by finger, 2026-12-25): a Brace flicked up onto the field, or held on the foe, was coupled on the
  // empty carriage over it; and one let go with the finger on a full carriage was played.
  it("lies on a carriage that takes it while its middle or the finger is on that, goes home from a full one the finger is on, and is played from the field", () => {
    let [free, full] = [0, 0];
    for (const [id, size] of FIGHTS.flatMap((f) => PHONES.map((s) => [f, s] as const))) {
      const { model, box } = drawnAt(id, size, "phone");
      const l = layoutOfModel(model, box, aspectOf);
      if (l === null) continue;
      const on = new Map(flatcarCards(model).flatMap((f) => { const card = f.coupled ?? f.marked; return card === null ? [] : [[f.flatcar, card.name] as const]; }));
      for (const h of presentedHand(model)?.hand ?? []) {
        const uid = h.uid as unknown as number, lays = laysOf(model.legal, uid), ground = playsOf(model.legal, uid).some((p) => p.target === null);
        if (!ground || lays.length === 0) continue;
        const table = stageDrop(l);
        const spots = spotsOf({ ways: waysOf(model.legal, uid) }, [{ name: DROP.stage, rect: table, says: "" }, ...placesOf(l, { name: "", lays, ground }, on, () => "")]);
        for (const c of l.cars) {
          const takes = lays.some((x) => x.flatcar === c.flatcar), x = c.drop.x + c.drop.w / 2;
          if (l.foes.some((f) => f.box.x < x && x < f.box.x + f.box.w)) continue;
          /** Where the card is with the finger at this height (drag.ts `startDrag`). */
          const over = (y: number): string | null => {
            const card = tabGhost({ x, y });
            return spotUnder(spots, l.hand, table, x, middleOf(heldAt({ x, y, grab: { x: 0, y: y - card.y }, w: card.w, h: card.h })).y, y, reachOf(card), { x, y });
          };
          const foot = c.drop.y + c.drop.h, says = `${id}, ${size.w}, card ${uid}, carriage ${c.flatcar}`;
          for (const y of [c.chip.y, c.chip.y + c.chip.h]) {
            const spot = spots.find((s) => s.id === over(y));
            expect([spot?.name, spot?.does.t], `${says}, the finger at ${y}`).toEqual([DROP.flatcar(c.flatcar), takes ? "play" : "shut"]);
          }
          // Under the moon the train stands low, and the field under it is no more than the row of plates.
          if (l.hand.y - foot >= tabGhost({ x, y: 0 }).h) expect(over((foot + l.hand.y) / 2), `${says}, the finger half way down the field`).toBe(DROP.stage);
          if (takes) free++;
          else full++;
        }
      }
    }
    expect(Math.min(free, full)).toBeGreaterThan(0);
  });
});

// Regression (a player's look by finger, 2026-12-25): with a Headbutt picked up by a tap WIDE OPEN stood dark, as it does when it
// can't be paid, and a tap on it ended the turn.
describe("the lever with a card in the hand picked up", () => {
  it("stands to a finger as it does without one: a tap on it pulls it as the turn stands", () => {
    const notches = (markup: string) => tagsWith(markup, { "data-notch": null });
    let dims = 0;
    for (const id of FIGHTS)
      for (const kind of ["touch", "mouse"] as const) {
        const { store, model } = drawnAt(id, PHONES[1]!, "phone", kind);
        const picked = (card: number | null) => {
          store.send({ kind: "local", msg: card === null ? { t: "drop" } : { t: "aim", card } });
          return notches(redraw(store, PHONES[1]!).markup);
        };
        const free = picked(null);
        for (const { uid } of presentedHand(model)?.hand ?? []) {
          const now = picked(uid as unknown as number);
          if (kind === "touch") expect(now, `${id}, card ${uid}`).toEqual(free);
          else if (now.join() !== free.join()) dims++;
        }
      }
    expect(dims, "cards that dim a notch while a mouse is on them").toBeGreaterThan(0);
  });
});

describe("a targeted play taken back on a phone", () => {
  it("brings the fight back as it stood: the card in the hand, its foe's health, the energy", () => {
    const aimId = FIGHTS.find((x) => scripted.find((f) => f.id === x)!.tags.some((t) => t.startsWith("aim:")))!;
    for (const size of [PHONES[1]!, PHONES[3]!]) {
      const { store, model } = onPhone(aimId, size, "touch");
      const hand = presentedHand(model)!.hand;
      const uid = model.aim!;
      const play = playsOf(model.legal, uid).find((p) => p.target !== null)!;
      expect(play, "the aimed card has a foe").toBeDefined();
      const before = pageObs(model)!.inner;
      store.send({ kind: "act", key: play.key });
      store.settleNow();
      const played = redraw(store, size);
      expect(presentedHand(played.model)!.hand.map((h) => h.uid)).not.toContain(uid);
      store.send({ kind: "undo" });
      store.settleNow();
      const back = redraw(store, size);
      expect(presentedHand(back.model)!.hand.map((h) => h.uid)).toEqual(hand.map((h) => h.uid));
      expect(JSON.stringify(pageObs(back.model)!.inner.screen)).toEqual(JSON.stringify(before.screen));
      // Its tab is drawn again, named, a finger's size.
      const name = hand.find((h) => h.uid === uid)!.name;
      expect(tagsWith(back.markup, { "data-fan": "hand", "aria-label": name.replace(/'/g, "&#x27;") }).length).toBeGreaterThan(0);
    }
  });
});
