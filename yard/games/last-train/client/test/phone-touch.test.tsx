// What a hand card let go does here, on the desk and on a phone, by the shell's one rule (ui/hand/plays.ts) over this
// game's ways and places. An attack is aimed, and let go anywhere but over a foe or a carriage it lies as before (the owner,
// 2026-12-24; from 2026-12-22 until then the one foe standing took it from the open ground). A carriage takes only a card let go right on it. A targeted play taken
// back by UNDO brings the fight back as it stood, the card in the hand. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/phone-touch.test.tsx

import { afterEach, describe, expect, it } from "vitest";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Model } from "../shape.tsx";
import { DROP, pageObs } from "../shape.tsx";
import { carDrop, stageDrop } from "../held.ts";
import type { Then } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { aimedOver, dropCard, spotUnder, spotsOf } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { heldAt, middleOf } from "../../../../packages/shell/src/ui/drag.ts";
import { aspectOf } from "../art.tsx";
import { needsFoe } from "../fight.tsx";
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
  // Regression (a player's tutorial, 2026-12-24): a Brace taken by its head and let go in a third of a second with the mouse
  // on an empty carriage hung with its middle under the rail, on the open ground, and was played there and spent.
  it("lies on a carriage while the mouse is on one, wherever on it it was taken, and on the ground where neither is", () => {
    const [w, h] = [236, 224];
    let [tried, ground] = [0, 0];
    for (const size of [{ w: 1024, h: 768 }, { w: 1440, h: 900 }, { w: 1728, h: 934 }])
      for (const id of FIGHTS) {
        const { model, box } = drawnAt(id, size, "desk");
        const l = layoutOfModel(model, box, aspectOf);
        if (l === null) continue;
        const on = new Map(flatcarCards(model).flatMap((f) => { const card = f.coupled ?? f.marked; return card === null ? [] : [[f.flatcar, card.name] as const]; }));
        for (const { uid: held } of presentedHand(model)?.hand ?? []) {
          const uid = held as unknown as number, lays = laysOf(model.legal, uid);
          if (lays.length === 0 || !playsOf(model.legal, uid).some((p) => p.target === null)) continue;
          for (const [kx, ky] of [[0.5, 0.04], [0.5, 0.5], [0.5, 0.96], [0.04, 0.3], [0.96, 0.3], [0.96, 0.04]] as const) {
            const hangs = { x: w * (0.5 - kx), y: h * (0.5 - ky) }, table = stageDrop(l);
            const spots = spotsOf({ ways: waysOf(model.legal, uid) }, [{ name: DROP.stage, rect: table, says: "" }, ...placesOf(l, { name: "", lays, ground: true }, on, () => "")]);
            /** What a card is over that is taken there, with the mouse at this point (drag.ts `startDrag`). */
            const over = (x: number, y: number): string | null => { const held = heldAt({ x: x + hangs.x, y: y + hangs.y, grab: { x: w / 2, y: h / 2 }, w, h }); return spotUnder(spots, l.hand, table, middleOf(held).x, middleOf(held).y, null, undefined, { x, y }); };
            for (const c of l.cars.filter((x) => lays.some((y) => y.flatcar === x.flatcar)))
              for (const [dx, dy] of [[0.5, 0.5], [0.5, 0.97], [0.06, 0.9], [0.94, 0.9], [0.5, 0.05]] as const) {
                const r = carDrop(l, c.flatcar, true), where = over(r.x + r.w * dx, r.y + r.h * dy);
                // With its middle over the hand it goes home and costs nothing, as everywhere (the owner, 2026-12-24).
                const home = r.y + r.h * dy + hangs.y >= l.hand.y;
                expect([...l.cars.map((x) => DROP.flatcar(x.flatcar)), ...(home ? [null] : [])], `${id}, ${size.w}, card ${uid} taken at ${kx}, ${ky}, the mouse at ${dx}, ${dy} of carriage ${c.flatcar}`).toContain(where);
                tried++;
              }
            // Its middle on the ground over the hand, and the mouse clear of the train.
            const { drop } = l.cars[0]!, mouse = { x: drop.x + drop.w / 2 - hangs.x, y: Math.min(l.bandTop, l.hand.y) - 6 - hangs.y };
            if (mouse.y < drop.y + drop.h + 24) continue;
            expect(over(mouse.x, mouse.y), `${id}, ${size.w}, card ${uid}, under the train`).toBe(DROP.stage);
            ground++;
          }
        }
      }
    expect(Math.min(tried, ground)).toBeGreaterThan(0);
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

  it("lies on a carriage that takes it while its middle or the finger is on that, and is played over one that is full", () => {
    let [free, full] = [0, 0];
    for (const id of FIGHTS) {
      const { model, box } = drawnAt(id, PHONES[1]!, "phone");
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
          const over = (y: number): string | null => spotUnder(spots, l.hand, table, x, middleOf(heldAt({ x, y, grab: { x: 0, y: y - tabGhost({ x, y }).y }, w: 88, h: 128 })).y, y, 44);
          for (const y of [c.chip.y, c.chip.y + c.chip.h, c.drop.y + c.drop.h + 20]) expect(over(y), `${id}, card ${uid}, carriage ${c.flatcar}, the finger at ${y}`).toBe(takes ? DROP.flatcar(c.flatcar) : DROP.stage);
          if (takes) free++;
          else full++;
        }
      }
    }
    expect(Math.min(free, full)).toBeGreaterThan(0);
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
