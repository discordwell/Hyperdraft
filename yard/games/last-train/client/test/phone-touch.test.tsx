// What a hand card let go does here, on the desk and on a phone, by the shell's one rule (ui/hand/plays.ts) over this
// game's ways and places. Regression (LN503, and the owner again on 2026-12-22): an attack let go on the open ground
// with one foe standing sprang back to the hand. A carriage takes only a card let go right on it. A targeted play taken
// back by UNDO brings the fight back as it stood, the card in the hand. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/phone-touch.test.tsx

import { afterEach, describe, expect, it } from "vitest";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Model } from "../shape.tsx";
import { DROP, pageObs } from "../shape.tsx";
import type { Then } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { dropCard, spotsOf } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { aspectOf } from "../art.tsx";
import { laysOf, layoutOfModel, placesOf, playsOf, presentedHand, stageDrop, waysOf } from "../table.tsx";
import { PHONES, drawnAt, onPhone, redraw, scripted, tagsWith } from "./page-at.tsx";

afterEach(() => setInputKind("mouse", undefined));

const FIGHTS = scripted.filter((f) => f.id.startsWith("fight") && f.save !== null).map((f) => f.id);

/** Every hand card of every fight frame on a phone and on the desk, with what letting it go somewhere does. */
function* cards(): Generator<{ readonly id: string; readonly model: Model; readonly uid: number; readonly letGo: (over: string | null) => Then }> {
  for (const [size, form] of [[PHONES[1]!, "phone"], [{ w: 1440, h: 900 }, "desk"]] as const)
    for (const id of FIGHTS) {
      const { model, box } = drawnAt(id, size, form);
      const l = layoutOfModel(model, box, aspectOf);
      if (l === null) continue;
      for (const h of presentedHand(model)?.hand ?? []) {
        const uid = h.uid as unknown as number;
        const card = { ways: waysOf(model.legal, uid) };
        const places = [{ name: DROP.stage, rect: stageDrop(l), says: "" }, ...placesOf(l, { name: "", lays: laysOf(model.legal, uid) }, new Map(), () => "")];
        yield { id: `${id} on a ${form}, card ${uid}`, model, uid, letGo: (over) => dropCard(card, spotsOf(card, places), over, { up: false, marked: [] }) };
      }
    }
}

describe("a hand card let go", () => {
  it("on the open ground is played where it has one way to be played, carriages or none, and stays up where it has several", () => {
    let [sole, several] = [0, 0];
    for (const { id, model, uid, letGo } of cards()) {
      const plays = playsOf(model.legal, uid);
      if (plays.length === 1) {
        if (plays[0]!.target !== null) sole++;
        expect(letGo(DROP.stage), id).toEqual({ t: "play", key: plays[0]!.key });
      } else {
        if (plays.length > 1) several++;
        expect(letGo(DROP.stage), id).toEqual(plays.length + laysOf(model.legal, uid).length > 0 ? { t: "up", marked: [] } : { t: "back" });
      }
    }
    expect(sole).toBeGreaterThan(0);
    expect(several).toBeGreaterThan(0);
  });

  it("is played at the foe or laid on the carriage it is let go over, and goes back over the hand", () => {
    for (const { id, model, uid, letGo } of cards()) {
      for (const p of playsOf(model.legal, uid)) if (p.target !== null) expect(letGo(DROP.foe(p.target)), id).toEqual({ t: "play", key: p.key });
      for (const l of laysOf(model.legal, uid)) expect(letGo(DROP.flatcar(l.flatcar)), id).toEqual({ t: "play", key: l.key });
      expect(letGo(null), id).toEqual({ t: "back" });
    }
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
