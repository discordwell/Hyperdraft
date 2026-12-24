// What a hand card let go does here, on the desk and on a phone, by the shell's one rule (ui/hand/plays.ts) over this
// game's ways and places. An attack is aimed, and let go anywhere but over a foe or a carriage it lies as before (the owner,
// 2026-12-24; from 2026-12-22 until then the one foe standing took it from the open ground). A carriage takes only a card let go right on it. A targeted play taken
// back by UNDO brings the fight back as it stood, the card in the hand. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/phone-touch.test.tsx

import { afterEach, describe, expect, it } from "vitest";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Model } from "../shape.tsx";
import { DROP, pageObs } from "../shape.tsx";
import type { Then } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { aimedOver, dropCard, spotsOf } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { aspectOf } from "../art.tsx";
import { needsFoe } from "../fight.tsx";
import { laysOf, layoutOfModel, placesOf, playsOf, presentedHand, stageDrop, waysOf } from "../table.tsx";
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
        const places = [{ name: DROP.stage, rect: stageDrop(l), says: "" }, ...placesOf(l, { name: "", lays: laysOf(model.legal, uid), aims }, new Map(), () => "")];
        const spots = spotsOf(card, places);
        yield { id: `${id} on a ${form}, card ${uid}`, model, uid, aims, letGo: (over) => dropCard(card, spots, aims ? aimedOver(spots, over) : over, { up: false, marked: [] }) };
      }
    }
}

describe("a hand card let go", () => {
  // The owner, 2026-12-24, of a card that needs a foe: let go over a foe it is the blow, and anywhere else "the card lies as
  // before". One foe alone on the page had taken it from anywhere until then.
  it("on the open ground is played where it needs no foe and has one way to be played, stays up where it can only be laid, and goes back where it needs a foe", () => {
    let [needs, laid] = [0, 0];
    for (const { id, model, uid, aims, letGo } of cards()) {
      const plays = playsOf(model.legal, uid);
      if (aims) {
        if (plays.length === 1) needs++;
        expect(letGo(DROP.stage), id).toEqual({ t: "back" });
      } else if (plays.length === 1) {
        expect(letGo(DROP.stage), id).toEqual({ t: "play", key: plays[0]!.key });
      } else {
        const lays = laysOf(model.legal, uid).length;
        if (lays > 0) laid++;
        expect([plays.length, letGo(DROP.stage)], id).toEqual([0, lays > 0 ? { t: "up", marked: [] } : { t: "back" }]);
      }
    }
    expect(needs).toBeGreaterThan(0);
    expect(laid).toBeGreaterThan(0);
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
